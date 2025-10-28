import TokenLookup from './components/TokenLookup'
import './App.css'

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-badge">
          Connected to Solana Mainnet
        </div>
        <h1>SPL Token Lookup</h1>
        <p className="subtitle">
          Professional token information explorer for the Solana blockchain.
          Get comprehensive data on any SPL token instantly.
        </p>
      </header>
      <main className="app-main">
        <TokenLookup />
      </main>
      <footer className="app-footer">
        <p>
          Powered by <a href="https://www.helius.dev/" target="_blank" rel="noopener noreferrer">Helius RPC</a> •
          Built on <a href="https://solana.com/" target="_blank" rel="noopener noreferrer">Solana</a> •
          Open Source
        </p>
      </footer>
    </div>
  )
}

export default App
