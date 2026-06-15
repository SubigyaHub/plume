import React, { useState } from 'react'
import { ethers } from 'ethers'
import { useWallet } from '../context/WalletContext.jsx'
import { useToast }  from '../context/ToastContext.jsx'
import CredentialTag from '../components/CredentialTag.jsx'

const MAX_RECENT = 5

export default function Verify() {
  const { provider, contract } = useWallet()
  const { addToast } = useToast()

  const [lookup,   setLookup]   = useState('')
  const [result,   setResult]   = useState(null)   // { valid, address }
  const [loading,  setLoading]  = useState(false)
  const [recent,   setRecent]   = useState([])
  const [showDrop, setShowDrop] = useState(false)

  async function handleVerify(addr) {
    const target = addr || lookup
    if (!ethers.isAddress(target)) {
      addToast('Enter a valid Ethereum address.', 'error'); return
    }
    if (!contract) {
      addToast('Connect your wallet or ensure the contract address is set.', 'error'); return
    }
    setLoading(true); setResult(null)
    try {
      const valid = await contract.hasValidCredential(target)
      setResult({ valid, address: target })
      setRecent(r => {
        const next = [target, ...r.filter(x => x !== target)].slice(0, MAX_RECENT)
        return next
      })
    } catch (err) {
      addToast(err.reason || err.message || 'Read failed.', 'error')
    } finally {
      setLoading(false)
    }
  }

  function pickRecent(addr) {
    setLookup(addr); setShowDrop(false)
  }

  return (
    <div className="view">
      <h1 className="view__title">Verify</h1>
      <p className="view__sub">
        Check whether any address holds a valid credential. This is a read-only
        call — no wallet connection required.
      </p>

      <div className="card">
        <div className="field-group" style={{ position: 'relative' }}>
          <label className="field-label">Address to verify</label>
          <input
            className="field-input"
            placeholder="0x…"
            value={lookup}
            onChange={e => { setLookup(e.target.value); setResult(null) }}
            onFocus={() => setShowDrop(recent.length > 0)}
            onBlur={() => setTimeout(() => setShowDrop(false), 150)}
          />
          {showDrop && (
            <ul className="recent-drop">
              {recent.map(addr => (
                <li key={addr} className="recent-drop__item" onClick={() => pickRecent(addr)}>
                  <code>{addr.slice(0,10)}…{addr.slice(-6)}</code>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="action-group">
          <button
            className="btn btn--primary"
            onClick={() => handleVerify()}
            disabled={loading || !lookup}
          >
            {loading ? 'Checking…' : 'Check credential'}
          </button>
        </div>

        {result && (
          <div className={`verify-result ${result.valid ? 'verify-result--pass' : 'verify-result--fail'}`}>
            <div className="verify-result__verdict">
              {result.valid ? 'Valid credential' : 'No valid credential'}
            </div>
            <div className="verify-result__rows">
              <div className="card__row">
                <span className="card__key">Address</span>
                <code>{result.address.slice(0,10)}…{result.address.slice(-6)}</code>
              </div>
              <div className="card__row">
                <span className="card__key">Status</span>
                <CredentialTag status={result.valid ? 'valid' : 'none'} />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h2 className="card__title">Scan a QR code</h2>
        <p className="muted">
          If you have a Plume proof QR code (generated from the My Identity view),
          scan it with your device camera. The address will be auto-filled above.
          <br /><br />
          <em>QR scanning requires a device camera and a production build served
          over HTTPS. In this demo, paste the address manually.</em>
        </p>
      </div>
    </div>
  )
}
