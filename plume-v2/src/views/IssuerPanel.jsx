import React, { useState } from 'react'
import { ethers } from 'ethers'
import { useWallet }   from '../context/WalletContext.jsx'
import { useToast }    from '../context/ToastContext.jsx'
import { useActivity } from '../context/ActivityContext.jsx'
import TxStatus        from '../components/TxStatus.jsx'
import CredentialTag   from '../components/CredentialTag.jsx'
import { CREDENTIAL_TYPES, RISK_THRESHOLD } from '../config.js'

// Mock issuance history — in production, built from CredentialIssued events
const INITIAL_HISTORY = [
  { address: '0xUser…aaaa', type: 'kyc',    issued: '2024-11-01', status: 'valid'   },
  { address: '0xUser…bbbb', type: 'age18',  issued: '2024-10-15', status: 'revoked' },
]

function mockRiskScore() {
  return Math.floor(Math.random() * 101) // 0–100
}

export default function IssuerPanel() {
  const { address, contract } = useWallet()
  const { addToast }  = useToast()
  const { addEntry }  = useActivity()

  const [recipient,   setRecipient]   = useState('')
  const [credType,    setCredType]    = useState(CREDENTIAL_TYPES[0].value)
  const [expiry,      setExpiry]      = useState('')
  const [riskScore,   setRiskScore]   = useState(null)
  const [riskChecked, setRiskChecked] = useState(false)
  const [override,    setOverride]    = useState(false)
  const [txStatus,    setTxStatus]    = useState(null)
  const [txMsg,       setTxMsg]       = useState('')
  const [history,     setHistory]     = useState(INITIAL_HISTORY)
  const [search,      setSearch]      = useState('')

  function runRiskCheck() {
    if (!ethers.isAddress(recipient)) {
      addToast('Enter a valid address first.', 'error'); return
    }
    const score = mockRiskScore()
    setRiskScore(score)
    setRiskChecked(true)
    setOverride(false)
  }

  async function handleIssue() {
    if (!ethers.isAddress(recipient)) {
      addToast('Invalid address.', 'error'); return
    }
    if (!riskChecked) {
      addToast('Run the AI risk check first.', 'error'); return
    }
    if (riskScore > RISK_THRESHOLD && !override) {
      addToast('Risk score too high. Enable manual override to proceed.', 'error'); return
    }

    // Build a deterministic credential hash from type + recipient + timestamp
    const credentialHash = ethers.keccak256(
      ethers.toUtf8Bytes(`plume:${credType}:${recipient.toLowerCase()}:${Date.now()}`)
    )

    setTxStatus('pending'); setTxMsg('Waiting for confirmation…')
    try {
      const tx = await contract.issueCredential(recipient, credentialHash)
      await tx.wait()
      setTxStatus('success')
      setTxMsg(`Credential issued to ${recipient.slice(0,6)}…${recipient.slice(-4)}.`)
      addToast('Credential issued.', 'success')
      addEntry('issue', tx.hash, `${credType} → ${recipient.slice(0,6)}…`)
      setHistory(h => [
        { address: recipient, type: credType, issued: new Date().toISOString().slice(0,10), status: 'valid' },
        ...h,
      ])
      setRecipient(''); setRiskScore(null); setRiskChecked(false)
    } catch (err) {
      const msg = err.reason || err.message || 'Transaction failed.'
      setTxStatus('error'); setTxMsg(msg)
      addToast(msg, 'error')
    }
  }

  function handleRevoke(addr) {
    setHistory(h => h.map(r => r.address === addr ? { ...r, status: 'revoked' } : r))
    addToast(`Revoked credential for ${addr.slice(0,8)}…`, 'info')
  }

  function credLabel(v) {
    return CREDENTIAL_TYPES.find(c => c.value === v)?.label ?? v
  }

  const filtered = history.filter(r =>
    r.address.toLowerCase().includes(search.toLowerCase()) ||
    credLabel(r.type).toLowerCase().includes(search.toLowerCase())
  )

  const riskHigh = riskScore !== null && riskScore > RISK_THRESHOLD

  if (!address) {
    return (
      <div className="view">
        <h1 className="view__title">Issuer Panel</h1>
        <div className="card card--empty"><p>Connect your wallet first.</p></div>
      </div>
    )
  }

  return (
    <div className="view">
      <h1 className="view__title">Issuer Panel</h1>
      <p className="view__sub">
        Only the address that deployed the contract can issue credentials.
        Connected as <code>{address.slice(0,6)}…{address.slice(-4)}</code>.
      </p>

      {/* Issue form */}
      <div className="card">
        <h2 className="card__title">Issue a credential</h2>

        <div className="field-group">
          <label className="field-label">Recipient address</label>
          <input
            className="field-input"
            placeholder="0x…"
            value={recipient}
            onChange={e => { setRecipient(e.target.value); setRiskChecked(false); setRiskScore(null) }}
          />
        </div>

        <div className="field-row">
          <div className="field-group" style={{ flex: 1 }}>
            <label className="field-label">Credential type</label>
            <select className="field-input" value={credType} onChange={e => setCredType(e.target.value)}>
              {CREDENTIAL_TYPES.map(c => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>
          <div className="field-group" style={{ flex: 1 }}>
            <label className="field-label">Expiry date (optional)</label>
            <input
              className="field-input"
              type="date"
              value={expiry}
              onChange={e => setExpiry(e.target.value)}
            />
          </div>
        </div>

        {/* AI Risk Check */}
        <div className="risk-panel">
          <div className="risk-panel__header">
            <span className="risk-panel__title">AI Risk Check</span>
            <button className="btn btn--outline btn--sm" onClick={runRiskCheck}>
              Run check
            </button>
          </div>

          {riskScore !== null && (
            <div className={`risk-result ${riskHigh ? 'risk-result--high' : 'risk-result--low'}`}>
              <div className="risk-result__score">
                <span className="risk-result__num">{riskScore}</span>
                <span className="risk-result__label">/ 100</span>
              </div>
              <div className="risk-result__verdict">
                {riskHigh
                  ? <><strong>High risk.</strong> Score exceeds threshold ({RISK_THRESHOLD}). Manual override required.</>
                  : <><strong>Low risk.</strong> Score is within acceptable range.</>
                }
              </div>
              {riskHigh && (
                <label className="risk-override">
                  <input
                    type="checkbox"
                    checked={override}
                    onChange={e => setOverride(e.target.checked)}
                  />
                  I acknowledge the risk and want to proceed manually.
                </label>
              )}
            </div>
          )}
        </div>

        <div className="action-group" style={{ marginTop: '1rem' }}>
          <button
            className="btn btn--primary"
            onClick={handleIssue}
            disabled={txStatus === 'pending' || !recipient || !riskChecked || (riskHigh && !override)}
          >
            {txStatus === 'pending' ? 'Issuing…' : 'Issue credential'}
          </button>
          <TxStatus status={txStatus} message={txMsg} />
        </div>
      </div>

      {/* Issuance history */}
      <h2 className="section-title">Issuance history</h2>
      <div className="field-group" style={{ maxWidth: 300, marginBottom: '1rem' }}>
        <input
          className="field-input"
          placeholder="Search address or type…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>
      <table className="data-table">
        <thead>
          <tr><th>Address</th><th>Type</th><th>Issued</th><th>Status</th><th>Action</th></tr>
        </thead>
        <tbody>
          {filtered.map((r, i) => (
            <tr key={i}>
              <td><code>{r.address}</code></td>
              <td>{credLabel(r.type)}</td>
              <td>{r.issued}</td>
              <td><CredentialTag status={r.status} /></td>
              <td>
                {r.status === 'valid' && (
                  <button className="btn btn--danger btn--xs" onClick={() => handleRevoke(r.address)}>
                    Revoke
                  </button>
                )}
              </td>
            </tr>
          ))}
          {filtered.length === 0 && (
            <tr><td colSpan={5} className="muted" style={{ textAlign: 'center' }}>No results.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
