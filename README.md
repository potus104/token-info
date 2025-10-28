# SPL Token Lookup

A simple, elegant tool to look up and display information about any SPL token on the Solana blockchain by its mint address.

## Features

- **Token Information Lookup**: Search any SPL token by its mint address
- **Comprehensive Data Display**:
  - Token name and symbol
  - Token decimals
  - Total supply
  - Current holder count
  - Token logo (if available)
- **Multiple Data Sources**: Fetches metadata from Metaplex and Jupiter token list
- **Direct Explorer Links**: Quick access to Solscan and Solana Explorer
- **Modern UI**: Clean, responsive design with loading states and error handling
- **Example Tokens**: Pre-loaded examples (USDC, SOL, USDT) for quick testing

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Blockchain**: Solana Web3.js + SPL Token
- **Styling**: Custom CSS with modern design patterns

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn package manager

## Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd token-info
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Then edit `.env` and add your Helius API key (or the app will use the default one):
```env
VITE_HELIUS_API_KEY=your-helius-api-key-here
```

## Development

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

**Note:** If you see any errors about Buffer not being defined, make sure you've run `npm install` to get the required polyfills.

## Build

Create a production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Usage

1. **Enter a Mint Address**: Paste any SPL token mint address into the input field
2. **Click Lookup**: The app will fetch and display token information
3. **Try Examples**: Use the pre-loaded example buttons (USDC, SOL, USDT) to test functionality
4. **View on Explorer**: Click the explorer links to view detailed information on Solscan or Solana Explorer

### Example Mint Addresses

- **USDC**: `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`
- **SOL (Wrapped)**: `So11111111111111111111111111111111111111112`
- **USDT**: `Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB`

## Project Structure

```
token-info/
├── public/
│   └── solana-logo.svg          # Favicon
├── src/
│   ├── components/
│   │   ├── TokenLookup.tsx      # Main lookup component
│   │   └── TokenLookup.css      # Component styles
│   ├── utils/
│   │   └── solana.ts            # Solana blockchain utilities
│   ├── App.tsx                  # Root component
│   ├── App.css                  # App styles
│   ├── main.tsx                 # Entry point
│   └── index.css                # Global styles
├── index.html                   # HTML template
├── package.json                 # Dependencies
├── tsconfig.json                # TypeScript config
├── vite.config.ts               # Vite config
└── README.md                    # This file
```

## Key Features Explained

### Data Sources

The app uses multiple data sources to ensure comprehensive token information:

1. **Metaplex Metadata**: Primary source for on-chain token metadata
2. **Jupiter Token List**: Fallback for token information and logos
3. **Helius RPC**: High-performance Solana RPC endpoint for direct blockchain queries (supply, holder data, etc.)

### Holder Count

The holder count is calculated by:
1. Querying all token accounts for the specified mint
2. Filtering accounts with non-zero balances
3. Counting the remaining accounts

Note: This operation can be slow for tokens with many holders.

### Error Handling

The app includes comprehensive error handling:
- Invalid address format validation
- Network error handling
- Graceful fallbacks for missing metadata
- User-friendly error messages

## Deployment

### Vercel

1. Push your code to GitHub
2. Import the project in Vercel
3. Vercel will auto-detect Vite and configure build settings
4. Deploy!

### Netlify

1. Build the project: `npm run build`
2. Deploy the `dist` folder to Netlify
3. Configure build command: `npm run build`
4. Configure publish directory: `dist`

### GitHub Pages

1. Update `vite.config.ts` with base path:
```typescript
export default defineConfig({
  base: '/your-repo-name/',
  // ... other config
})
```

2. Build and deploy:
```bash
npm run build
npx gh-pages -d dist
```

## Performance Considerations

- **RPC Provider**: Uses Helius RPC for high performance and generous rate limits
- **Holder Count**: Can be slow for tokens with many holders (optimized with Helius)
- **Caching**: Consider implementing caching for frequently queried tokens

## Improvements & Future Features

- [ ] Add RPC endpoint configuration
- [ ] Implement caching layer
- [ ] Add price information from DEX aggregators
- [ ] Display token transactions history
- [ ] Add wallet integration
- [ ] Support for NFT collections
- [ ] Export token data to CSV/JSON
- [ ] Dark/light theme toggle

## Troubleshooting

### Issue: "Failed to fetch token information"

- **Solution**: Check if the mint address is valid and exists on Solana mainnet
- **Solution**: Verify your internet connection
- **Solution**: If issues persist, the Helius RPC might be temporarily unavailable - try again later

### Issue: Holder count shows "Unable to fetch"

- **Solution**: This can happen for tokens with extremely high holder counts (query timeout)
- **Solution**: The token might have too many holders to query efficiently

### Issue: Token logo not displaying

- **Solution**: Not all tokens have associated metadata with logos
- **Solution**: Check if the metadata URI is accessible

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for any purpose.

## Acknowledgments

- Built with [Solana Web3.js](https://solana-labs.github.io/solana-web3.js/)
- RPC powered by [Helius](https://www.helius.dev/)
- Metadata via [Metaplex](https://www.metaplex.com/)
- Token data from [Jupiter](https://jup.ag/)
- Icons from [Heroicons](https://heroicons.com/)

## Support

For issues, questions, or suggestions, please open an issue on GitHub.

---

Built with React, TypeScript, and Solana Web3.js
