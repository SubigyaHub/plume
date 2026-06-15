import React, { useState } from 'react'
import { useWallet } from './hooks/useWallet.js'
import WalletBar from './components/WalletBar.jsx'
import MyIdentity from './components/MyIdentity.jsx'
import IssuerPanel from './components/IssuerPanel.jsx'
import Verify from './components/Verify.jsx'

const TABS = [
  { id: 'identity', label: 'My Identity' },
  { id: 'issuer',   label: 'Issuer Panel' },
  { id: 'verify',   label: 'Verify' },
]

export default function App() {
  const { address, provider, signer, error, connecting, connect, disconnect } = useWallet()
  const [activeTab, setActiveTab] = useState('identity')

  return (
    <div className="app">
      <WalletBar
        address={address}
        connecting={connecting}
        error={error}
        onConnect={connect}
        onDisconnect={disconnect}
      />

      <main className="main">
        <nav className="tab-nav" role="tablist">
          {TABS.map(tab => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`tab-nav__item ${activeTab === tab.id ? 'tab-nav__item--active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="tab-content">
          {activeTab === 'identity' && (
            <MyIdentity signer={signer} address={address} />
          )}
          {activeTab === 'issuer' && (
            <IssuerPanel signer={signer} address={address} />
          )}
          {activeTab === 'verify' && (
            <Verify provider={provider} />
          )}
        </div>
      </main>

      <footer className="footer">
        <span>Plume — classroom demo · not for production use</span>
      </footer>
    </div>
  )
}
