import { useState } from 'react'
import { getTokenInfo, isValidSolanaAddress, TokenInfo } from '../utils/solana'
import './TokenLookup.css'

function TokenLookup() {
  const [mintAddress, setMintAddress] = useState('')
  const [tokenInfo, setTokenInfo] = useState<TokenInfo | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Clear previous results
    setError(null)
    setTokenInfo(null)

    // Validate address
    if (!mintAddress.trim()) {
      setError('Please enter a mint address')
      return
    }

    if (!isValidSolanaAddress(mintAddress.trim())) {
      setError('Invalid Solana address format')
      return
    }

    setLoading(true)

    try {
      const info = await getTokenInfo(mintAddress.trim())
      setTokenInfo(info)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch token information')
    } finally {
      setLoading(false)
    }
  }

  const handleExampleClick = (address: string) => {
    setMintAddress(address)
    setError(null)
    setTokenInfo(null)
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="token-lookup">
      <form onSubmit={handleSubmit} className="lookup-form">
        <div className="input-group">
          <input
            type="text"
            value={mintAddress}
            onChange={(e) => setMintAddress(e.target.value)}
            placeholder="Enter SPL token mint address (e.g., EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v)"
            className="mint-input"
            disabled={loading}
          />
          <button type="submit" className="lookup-button" disabled={loading}>
            {loading ? 'Searching...' : 'Lookup Token'}
          </button>
        </div>
      </form>

      <div className="example-tokens">
        <p className="example-label">Quick Examples</p>
        <div className="example-buttons">
          <button
            className="example-button"
            onClick={() => handleExampleClick('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v')}
            disabled={loading}
          >
            USDC
          </button>
          <button
            className="example-button"
            onClick={() => handleExampleClick('So11111111111111111111111111111111111111112')}
            disabled={loading}
          >
            Wrapped SOL
          </button>
          <button
            className="example-button"
            onClick={() => handleExampleClick('Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB')}
            disabled={loading}
          >
            USDT
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message">
          <svg className="error-icon" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <p>{error}</p>
        </div>
      )}

      {loading && (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Fetching comprehensive token data from Solana blockchain...</p>
        </div>
      )}

      {tokenInfo && !loading && (
        <div className="token-info-card">
          {/* Token Header */}
          <div className="token-header">
            {tokenInfo.logoURI ? (
              <div className="token-logo-container">
                <img
                  src={tokenInfo.logoURI}
                  alt={`${tokenInfo.name} logo`}
                  className="token-logo"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none'
                  }}
                />
              </div>
            ) : (
              <div className="token-logo-container">
                <div className="token-logo" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold' }}>
                  {tokenInfo.symbol.slice(0, 2)}
                </div>
              </div>
            )}
            <div className="token-title">
              <h2>{tokenInfo.name}</h2>
              <div className="token-symbol">{tokenInfo.symbol}</div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="token-stats-grid">
            <div className="stat-item">
              <div className="stat-label">
                <svg className="stat-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
                Decimals
              </div>
              <div className="stat-value">{tokenInfo.decimals}</div>
            </div>

            <div className="stat-item">
              <div className="stat-label">
                <svg className="stat-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                Total Supply
              </div>
              <div className="stat-value">{tokenInfo.supply}</div>
            </div>

            <div className="stat-item">
              <div className="stat-label">
                <svg className="stat-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                Holders
              </div>
              <div className="stat-value">
                {tokenInfo.holderCount === -1
                  ? 'N/A'
                  : tokenInfo.holderCount.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Token Details */}
          <div className="token-details">
            <div className="detail-section">
              <h3 className="detail-section-title">
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Token Information
              </h3>

              <div className="detail-row">
                <span className="detail-label">Full Mint Address</span>
              </div>
              <div className="mint-address-full" onClick={() => copyToClipboard(tokenInfo.mintAddress)}>
                <span>{tokenInfo.mintAddress}</span>
                <button className="copy-button" onClick={(e) => {
                  e.stopPropagation()
                  copyToClipboard(tokenInfo.mintAddress)
                }}>
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>
          </div>

          {/* Token Actions */}
          <div className="token-actions">
            <a
              href={`https://solscan.io/token/${tokenInfo.mintAddress}`}
              target="_blank"
              rel="noopener noreferrer"
              className="explorer-link"
            >
              <svg className="external-icon" viewBox="0 0 20 20" fill="currentColor">
                <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                <path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" />
              </svg>
              Solscan Explorer
            </a>
            <a
              href={`https://explorer.solana.com/address/${tokenInfo.mintAddress}`}
              target="_blank"
              rel="noopener noreferrer"
              className="explorer-link"
            >
              <svg className="external-icon" viewBox="0 0 20 20" fill="currentColor">
                <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                <path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" />
              </svg>
              Solana Explorer
            </a>
          </div>
        </div>
      )}
    </div>
  )
}

export default TokenLookup
