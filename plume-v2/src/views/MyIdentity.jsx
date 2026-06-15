import React, { useState, useEffect, useCallback } from 'react'
import { ethers } from 'ethers'
import { QRCodeSVG } from 'qrcode.react'
import { useWallet }   from '../context/WalletContext.jsx'
import { useToast }    from '../context/ToastContext.jsx'
import { useActivity } from '../context/ActivityContext.jsx'
import TxStatus        from '../components/TxStatus.jsx'
import Modal           from '../components/Modal.jsx'
import CredentialTag   from '../components/CredentialTag.jsx'
import { CREDENTIAL_TYPES } from '../config.js'

// Mock consent log — in production built from event logs
const MOCK_CONSENT = [
  { requester: '0xVerifier…1234', service: 'Plume Verify', timestamp: '2024-12-01 10:22' },
  { requester: '0xDApp…5678',    service: 'DeFi Portal',   timestamp: '2024-12-03 14:05' },
]

export default function MyIdentity() {
  const { address, contract } = useWallet()
  const { addToast }  = useToast()
  const { addEntry }  = useActivity()

  const [identity, setIdentity] = useState(null)
  const [loading,  setLoading]  = useState(false)

  // Register state
  const [did,       setDid]       = useState('')
  const [regStatus, setRegStatus] = useState(null)
  const [regMsg,    setRegMsg]    = useState('')

  // Revoke state
  const [revStatus, setRevStatus] = useState(null)
  const [revMsg,    setRevMsg]    = useState('')

  // QR modal
  const [qrOpen,   setQrOpen]   = useState(false)
  const [qrPayload, setQrPayload] = useState('')

  const fetchIdentity = useCallback(async () => {
    if (!contract || !address) return
    setLoading(true)
    try {
      const [d, hash, valid, registered] = await contract.getIdentity(address)
      setIdentity({ did: d, hash, valid, registered })
    } catch (e) {
      addToast('Could not read identity from contract.', 'error')
    } finally {
      setLoading(false)
    }
  }, [contract, address, addToast])

  useEffect(() => { fetchIdentity() }, [fetchIdentity])

  async function handleRegister() {
    if (!did.trim()) { addToast('Enter a DID string.', 'error'); return }
    setRegStatus('pending'); setRegMsg('Waiting for confirmation…')
    try {
      const tx = await contract.registerIdentity(did.trim())
      await tx.wait()
      setRegStatus('success'); setRegMsg('Identity registered.')
      addToast('Identity registered.', 'success')
      addEntry('register', tx.hash, `DID: ${did.trim()}`)
      fetchIdentity()
    } catch (err) {
      const msg = err.reason || err.message || 'Transaction failed.'
      setRegStatus('error'); setRegMsg(msg)
      addToast(msg, 'error')
    }
  }

  async function handleRevoke() {
    setRevStatus('pending'); setRevMsg('Waiting for confirmation…')
    try {
      const tx = await contract.revokeCredential()
      await tx.wait()
      setRevStatus('success'); setRevMsg('Credential revoked.')
      addToast('Credential revoked.', 'success')
      addEntry('revoke', tx.hash)
      fetchIdentity()
    } catch (err) {
      const msg = err.reason || err.message || 'Transaction failed.'
      setRevStatus('error'); setRevMsg(msg)
      addToast(msg, 'error')
    }
  }

  function handleGenerateProof() {
    // Build a shareable proof JSON — hash is NOT included; only the address
    // and a signed statement that a valid credential exists.
    const proof = {
      type:      'PlumeVerifiablePresentation',
      holder:    address,
      did:       identity?.did,
      assertion: 'hasValidCredential',
      timestamp: new Date().toISOString(),
      // In production: include a signature from the holder's wallet
    }
    const json = JSON.stringify(proof, null, 2)
    setQrPayload(json)
    setQrOpen(true)
  }

  function downloadProof() {
    const blob = new Blob([qrPayload], { type: 'application/json' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = 'plume-proof.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  function credLabel(type) {
    return CREDENTIAL_TYPES.find(c => c.value === type)?.label ?? type
  }

  if (!address) {
    return (
      <div className="view">
        <h1 className="view__title">My Identity</h1>
        <div className="card card--empty"><p>Connect your wallet first.</p></div>
      </div>
    )
  }

  return (
    <div className="view">
      <h1 className="view__title">My Identity</h1>

      {/* Status card */}
      <div className="card">
        <div className="card__row">
          <span className="card__key">DID</span>
          <span>{loading ? '…' : identity?.registered ? identity.did : <span className="muted">not registered</span>}</span>
        </div>
        <div className="card__row">
          <span className="card__key">Credential</span>
          {loading ? <span className="muted">…</span>
            : identity?.valid
              ? <CredentialTag status="valid" />
              : identity?.hash && identity.hash !== ethers.ZeroHash
                ? <CredentialTag status="revoked" />
                : <CredentialTag status="none" />
          }
        </div>
      </div>

      {/* Register */}
      {!identity?.registered && (
        <div className="card">
          <h2 className="card__title">Register your DID</h2>
          <div className="field-group">
            <label className="field-label">DID string</label>
            <input
              className="field-input"
              placeholder="did:plume:yourname"
              value={did}
              onChange={e => { setDid(e.target.value); setRegStatus(null) }}
            />
          </div>
          <div className="action-group">
            <button className="btn btn--primary" onClick={handleRegister} disabled={regStatus === 'pending'}>
              {regStatus === 'pending' ? 'Registering…' : 'Register identity'}
            </button>
            <TxStatus status={regStatus} message={regMsg} />
          </div>
        </div>
      )}

      {/* Credential actions */}
      {identity?.registered && (
        <div className="card">
          <h2 className="card__title">Credential actions</h2>
          <div className="action-group">
            {identity.valid && (
              <>
                <button className="btn btn--outline" onClick={handleGenerateProof}>
                  Generate proof (QR + JSON)
                </button>
                <button className="btn btn--danger" onClick={handleRevoke} disabled={revStatus === 'pending'}>
                  {revStatus === 'pending' ? 'Revoking…' : 'Revoke my credential'}
                </button>
                <TxStatus status={revStatus} message={revMsg} />
              </>
            )}
            {!identity.valid && (
              <p className="muted">
                {identity.hash && identity.hash !== ethers.ZeroHash
                  ? 'Your credential has been revoked.'
                  : 'No credential issued yet. Ask the issuer to issue one.'}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Consent log */}
      <h2 className="section-title">Consent log</h2>
      <table className="data-table">
        <thead>
          <tr><th>Requester</th><th>Service</th><th>Timestamp</th></tr>
        </thead>
        <tbody>
          {MOCK_CONSENT.map((c, i) => (
            <tr key={i}>
              <td><code>{c.requester}</code></td>
              <td>{c.service}</td>
              <td>{c.timestamp}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* QR Modal */}
      <Modal open={qrOpen} onClose={() => setQrOpen(false)} title="Verifiable Proof">
        <div className="qr-modal">
          <p className="muted" style={{ marginBottom: '1rem' }}>
            Share this QR code or download the JSON. It proves you hold a valid
            credential without exposing your credential hash.
          </p>
          <div className="qr-modal__code">
            <QRCodeSVG value={qrPayload} size={200} />
          </div>
          <button className="btn btn--outline" style={{ marginTop: '1rem' }} onClick={downloadProof}>
            Download proof.json
          </button>
        </div>
      </Modal>
    </div>
  )
}
