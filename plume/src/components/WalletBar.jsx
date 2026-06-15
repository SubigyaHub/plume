import React from 'react'

function shortAddr(addr) {
  return addr ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : ''
}

export default function WalletBar({ address, connecting, error, onConnect, onDisconnect }) {
  return (
    <header className="wallet-bar">
      <div className="wallet-bar__brand">
        <span className="brand-serif">Plume</span>
        <span className="brand-sub">Identity Registry</span>
      </div>

      <div className="wallet-bar__right">
        {error && <span className="wallet-bar__error">{error}</span>}
        {address ? (
          <div className="wallet-bar__connected">
            <span className="wallet-bar__address" title={address}>{shortAddr(address)}</span>
            <button className="btn btn--ghost btn--sm" onClick={onDisconnect}>Disconnect</button>
          </div>
        ) : (
          <button className="btn btn--primary" onClick={onConnect} disabled={connecting}>
            {connecting ? 'Connecting…' : 'Connect Wallet'}
          </button>
        )}
      </div>
    </header>
  )
}
