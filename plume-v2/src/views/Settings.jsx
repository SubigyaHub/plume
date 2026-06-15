import React, { useState } from 'react'
import { useTheme }  from '../context/ThemeContext.jsx'
import { useToast }  from '../context/ToastContext.jsx'
import { CONTRACT_ADDRESS, CONTRACT_ABI, NETWORKS } from '../config.js'

export default function Settings() {
  const { dark, toggle } = useTheme()
  const { addToast }     = useToast()
  const [network, setNetwork] = useState('sepolia')

  function copyText(text, label) {
    navigator.clipboard.writeText(text)
      .then(() => addToast(`${label} copied.`, 'success'))
      .catch(() => addToast('Copy failed.', 'error'))
  }

  return (
    <div className="view">
      <h1 className="view__title">Settings</h1>

      {/* Theme */}
      <div className="card">
        <h2 className="card__title">Appearance</h2>
        <div className="card__row">
          <span className="card__key">Theme</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span className="muted">{dark ? 'Dark' : 'Light'}</span>
            <button className="btn btn--outline btn--sm" onClick={toggle}>
              Switch to {dark ? 'light' : 'dark'} mode
            </button>
          </div>
        </div>
      </div>

      {/* Network */}
      <div className="card">
        <h2 className="card__title">Network</h2>
        <p className="muted" style={{ marginBottom: '1rem' }}>
          Select the network your contract is deployed on. This changes the
          block explorer links in the Activity Log.
        </p>
        <div className="field-group" style={{ maxWidth: 280 }}>
          <label className="field-label">Active network</label>
          <select
            className="field-input"
            value={network}
            onChange={e => setNetwork(e.target.value)}
          >
            {Object.entries(NETWORKS).map(([key, val]) => (
              <option key={key} value={key}>{val.name}</option>
            ))}
          </select>
        </div>
        <div className="card__row" style={{ marginTop: '0.5rem' }}>
          <span className="card__key">Chain ID</span>
          <code>{NETWORKS[network].chainId}</code>
        </div>
        <div className="card__row">
          <span className="card__key">Explorer</span>
          <a href={NETWORKS[network].explorerBase} target="_blank" rel="noopener noreferrer" className="link">
            {NETWORKS[network].explorerBase}
          </a>
        </div>
      </div>

      {/* Contract info */}
      <div className="card">
        <h2 className="card__title">Contract</h2>
        <div className="card__row">
          <span className="card__key">Address</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
            <code style={{ wordBreak: 'break-all' }}>{CONTRACT_ADDRESS}</code>
            <button className="btn btn--ghost btn--xs" onClick={() => copyText(CONTRACT_ADDRESS, 'Address')}>
              Copy
            </button>
          </div>
        </div>
        <div className="card__row" style={{ alignItems: 'flex-start' }}>
          <span className="card__key" style={{ paddingTop: '0.2rem' }}>ABI</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
            <textarea
              className="field-input"
              readOnly
              rows={5}
              value={JSON.stringify(CONTRACT_ABI, null, 2)}
              style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: '0.75rem', resize: 'vertical' }}
            />
            <button
              className="btn btn--ghost btn--sm"
              style={{ alignSelf: 'flex-start' }}
              onClick={() => copyText(JSON.stringify(CONTRACT_ABI, null, 2), 'ABI')}
            >
              Copy ABI
            </button>
          </div>
        </div>
      </div>

      {/* Reset onboarding */}
      <div className="card">
        <h2 className="card__title">Onboarding</h2>
        <button
          className="btn btn--outline btn--sm"
          onClick={() => { localStorage.removeItem('plume-onboarded'); addToast('Reload the page to see the onboarding screen.', 'info') }}
        >
          Reset onboarding modal
        </button>
      </div>
    </div>
  )
}
