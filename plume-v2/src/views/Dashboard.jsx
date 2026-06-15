import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWallet }   from '../context/WalletContext.jsx'
import { CREDENTIAL_TYPES } from '../config.js'
import CredentialTag from '../components/CredentialTag.jsx'

function short(addr) { return addr ? `${addr.slice(0,6)}…${addr.slice(-4)}` : '' }

export default function Dashboard() {
  const { address, contract } = useWallet()
  const navigate = useNavigate()

  const [identity, setIdentity] = useState(null)
  const [loading,  setLoading]  = useState(false)

  // Mock credential list — in production, built from on-chain events
  const [credentials] = useState([
    {
      id: 1,
      type: 'kyc',
      issueDate: '2024-11-01',
      expiryDate: '2025-11-01',
      status: 'valid',
    },
  ])

  useEffect(() => {
    if (!contract || !address) return
    setLoading(true)
    contract.getIdentity(address)
      .then(([did, hash, valid, registered]) =>
        setIdentity({ did, hash, valid, registered })
      )
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [contract, address])

  function credLabel(type) {
    return CREDENTIAL_TYPES.find(c => c.value === type)?.label ?? type
  }

  if (!address) {
    return (
      <div className="view">
        <h1 className="view__title">Dashboard</h1>
        <div className="card card--empty">
          <p>Connect your wallet to view your identity dashboard.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="view">
      <h1 className="view__title">Dashboard</h1>

      {/* Identity summary */}
      <div className="card">
        <div className="card__row">
          <span className="card__key">Address</span>
          <code>{short(address)}</code>
        </div>
        <div className="card__row">
          <span className="card__key">DID</span>
          <span>{loading ? '…' : identity?.registered ? identity.did : <span className="muted">not registered</span>}</span>
        </div>
        <div className="card__row">
          <span className="card__key">Registration</span>
          {loading
            ? <span className="muted">Loading…</span>
            : identity?.registered
              ? <CredentialTag status="valid" />
              : <CredentialTag status="none" />
          }
        </div>
      </div>

      {/* Quick actions */}
      <div className="quick-actions">
        <button className="btn btn--primary" onClick={() => navigate('/identity')}>
          {identity?.registered ? 'Manage Identity' : 'Register Identity'}
        </button>
        <button className="btn btn--outline" onClick={() => navigate('/identity')}>
          View Proof
        </button>
        <button className="btn btn--outline" onClick={() => navigate('/verify')}>
          Verify Address
        </button>
      </div>

      {/* Credentials list */}
      <h2 className="section-title">Credentials</h2>
      {credentials.length === 0 ? (
        <div className="card card--empty">
          <p className="muted">No credentials issued yet.</p>
        </div>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Issued</th>
              <th>Expires</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {credentials.map(c => (
              <tr key={c.id}>
                <td>{credLabel(c.type)}</td>
                <td>{c.issueDate}</td>
                <td>{c.expiryDate ?? '—'}</td>
                <td><CredentialTag status={c.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
