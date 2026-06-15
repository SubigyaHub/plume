import React from 'react'
import { useWallet } from '../context/WalletContext.jsx'
import { useTheme }  from '../context/ThemeContext.jsx'

function short(addr) { return addr ? `${addr.slice(0,6)}…${addr.slice(-4)}` : '' }

export default function Header() {
  const { address, balance, network, connecting, error, connect, disconnect } = useWallet()
  const { dark, toggle } = useTheme()

  return (
    <header className="header">
      <div className="header__brand">
        <span className="brand-serif">Plume</span>
        <span className="brand-tag">Identity Registry</span>
      </div>

      <div className="header__right">
        <button className="theme-toggle" onClick={toggle} title="Toggle theme">
          {dark ? '☀' : '◐'}
        </button>

        {error && <span className="header__error">{error}</span>}

        {address ? (
          <div className="wallet-pill">
            <div className="wallet-pill__info">
              <span className="wallet-pill__addr" title={address}>{short(address)}</span>
              <span className="wallet-pill__meta">{balance} ETH · {network}</span>
            </div>
            <button className="btn btn--ghost btn--xs" onClick={disconnect}>✕</button>
          </div>
        ) : (
          <button className="btn btn--primary btn--sm" onClick={connect} disabled={connecting}>
            {connecting ? 'Connecting…' : 'Connect Wallet'}
          </button>
        )}
      </div>
    </header>
  )
}
