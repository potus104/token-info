import { Connection, PublicKey } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID, getMint } from '@solana/spl-token';
import { Buffer } from 'buffer';

// Solana RPC endpoint - using Helius for better performance
const HELIUS_API_KEY = import.meta.env.VITE_HELIUS_API_KEY || 'c855a17c-d641-4f3c-8f2e-1c5bf2e3fbf1';
const SOLANA_RPC_ENDPOINT = import.meta.env.VITE_SOLANA_RPC_ENDPOINT || `https://mainnet.helius-rpc.com/?api-key=${HELIUS_API_KEY}`;

export interface TokenMetadata {
  name: string;
  symbol: string;
  uri?: string;
  logoURI?: string;
}

export interface TokenInfo {
  mintAddress: string;
  name: string;
  symbol: string;
  decimals: number;
  supply: string;
  holderCount: number;
  logoURI?: string;
  isValid: boolean;
}

// Create Solana connection
export const connection = new Connection(SOLANA_RPC_ENDPOINT, 'confirmed');

/**
 * Fetch token metadata from Metaplex
 */
async function fetchMetaplexMetadata(mintAddress: PublicKey): Promise<TokenMetadata | null> {
  try {
    // Metaplex metadata program ID
    const METADATA_PROGRAM_ID = new PublicKey('metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s');

    // Derive metadata account PDA
    const [metadataPDA] = PublicKey.findProgramAddressSync(
      [
        Buffer.from('metadata'),
        METADATA_PROGRAM_ID.toBuffer(),
        mintAddress.toBuffer(),
      ],
      METADATA_PROGRAM_ID
    );

    const accountInfo = await withTimeout(
      connection.getAccountInfo(metadataPDA),
      5000 // 5 second timeout
    );

    if (!accountInfo) {
      return null;
    }

    // Parse metadata (simplified - in production use @metaplex-foundation/mpl-token-metadata)
    const data = Buffer.from(accountInfo.data);

    // Basic parsing - name is at offset 65
    let offset = 65;
    const nameLength = data.readUInt32LE(offset);
    offset += 4;
    const name = data.slice(offset, offset + nameLength).toString('utf8').replace(/\0/g, '');
    offset += nameLength;

    const symbolLength = data.readUInt32LE(offset);
    offset += 4;
    const symbol = data.slice(offset, offset + symbolLength).toString('utf8').replace(/\0/g, '');
    offset += symbolLength;

    const uriLength = data.readUInt32LE(offset);
    offset += 4;
    const uri = data.slice(offset, offset + uriLength).toString('utf8').replace(/\0/g, '');

    // Fetch off-chain metadata
    let logoURI = undefined;
    if (uri && uri.startsWith('http')) {
      try {
        const response = await withTimeout(fetch(uri), 3000); // 3 second timeout
        const json = await response.json();
        logoURI = json.image;
      } catch (e) {
        console.error('Error fetching off-chain metadata:', e);
      }
    }

    return {
      name: name || 'Unknown',
      symbol: symbol || 'UNKNOWN',
      uri,
      logoURI
    };
  } catch (error) {
    console.error('Error fetching Metaplex metadata:', error);
    return null;
  }
}

/**
 * Fetch token metadata from Jupiter token list (fallback)
 */
async function fetchJupiterMetadata(mintAddress: string): Promise<TokenMetadata | null> {
  try {
    const response = await withTimeout(
      fetch('https://token.jup.ag/strict'),
      5000 // 5 second timeout
    );
    const tokens = await response.json();
    const token = tokens.find((t: any) => t.address === mintAddress);

    if (token) {
      return {
        name: token.name,
        symbol: token.symbol,
        logoURI: token.logoURI
      };
    }
  } catch (error) {
    console.error('Error fetching Jupiter metadata:', error);
  }
  return null;
}

/**
 * Timeout wrapper for promises
 */
function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error('Operation timed out')), timeoutMs)
    ),
  ]);
}

/**
 * Get token holder count (approximate)
 */
async function getHolderCount(mintAddress: PublicKey): Promise<number> {
  try {
    // Add 10 second timeout for holder count query
    const tokenAccounts = await withTimeout(
      connection.getProgramAccounts(
        TOKEN_PROGRAM_ID,
        {
          filters: [
            {
              dataSize: 165, // Size of token account
            },
            {
              memcmp: {
                offset: 0, // Mint address offset
                bytes: mintAddress.toBase58(),
              },
            },
          ],
        }
      ),
      10000 // 10 second timeout
    );

    // Filter out accounts with 0 balance
    const nonZeroAccounts = tokenAccounts.filter(account => {
      const data = Buffer.from(account.account.data);
      const amount = data.readBigUInt64LE(64);
      return amount > 0n;
    });

    return nonZeroAccounts.length;
  } catch (error) {
    console.error('Error getting holder count:', error);
    // Return -1 to indicate error
    return -1;
  }
}

/**
 * Main function to get complete token information
 */
export async function getTokenInfo(mintAddressString: string): Promise<TokenInfo> {
  try {
    // Validate and create PublicKey
    const mintAddress = new PublicKey(mintAddressString);

    // Fetch mint info with timeout
    const mintInfo = await withTimeout(
      getMint(connection, mintAddress),
      10000 // 10 second timeout
    );

    // Fetch metadata from multiple sources (with timeout for each)
    let metadata: TokenMetadata | null = null;

    try {
      metadata = await fetchMetaplexMetadata(mintAddress);
    } catch (e) {
      console.log('Metaplex metadata fetch failed, trying Jupiter...');
    }

    if (!metadata) {
      try {
        metadata = await fetchJupiterMetadata(mintAddressString);
      } catch (e) {
        console.log('Jupiter metadata fetch failed');
      }
    }

    // Calculate supply
    const supply = (Number(mintInfo.supply) / Math.pow(10, mintInfo.decimals)).toLocaleString('en-US', {
      maximumFractionDigits: mintInfo.decimals
    });

    // Get holder count in parallel (with timeout already built in)
    // Don't await it immediately - let it run in background
    const holderCountPromise = getHolderCount(mintAddress);

    // Wait for holder count with an additional timeout wrapper
    let holderCount = -1;
    try {
      holderCount = await withTimeout(holderCountPromise, 12000); // 12 second total timeout
    } catch (e) {
      console.log('Holder count fetch timed out or failed');
      holderCount = -1;
    }

    return {
      mintAddress: mintAddressString,
      name: metadata?.name || 'Unknown Token',
      symbol: metadata?.symbol || 'UNKNOWN',
      decimals: mintInfo.decimals,
      supply: supply,
      holderCount: holderCount,
      logoURI: metadata?.logoURI,
      isValid: true
    };
  } catch (error) {
    console.error('Error fetching token info:', error);
    throw new Error('Invalid mint address or unable to fetch token information');
  }
}

/**
 * Validate if a string is a valid Solana address
 */
export function isValidSolanaAddress(address: string): boolean {
  try {
    new PublicKey(address);
    return true;
  } catch {
    return false;
  }
}
