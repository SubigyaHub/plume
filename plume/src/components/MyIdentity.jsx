import React, { useState, useEffect, useCallback } from 'react'
import { useContract } from '../hooks/useContract.js'
import TxStatus from './TxStatus.jsx'

export default function MyIdentity({ signer, address }) {
  const contract = useContract(signer)

  // Identity state fetched from chain
  const [identity, setIdentity] = useState(null)  // { registered, credentialHash, credentialValid }
  const [loading, setLoading] = useState(false)

  // Tx state for registerIdentity
  const [regStatus, setRegStatus] = useState(null)
  const [regMsg, setRegMsg]       = useState('')

  // Tx state for revokeCredential
  const [revStatus, setRevStatus] = useState(null)
  const [revMsg, setRevMsg]       = useState('')

  const fetchIdentity = useCallback(async () => {
    if (!contract || !address) return
    try {
      setLoading(true)
      const [registered, credentialHash, credentialValid] = await contract.getIdentity(address)
      setIdentity({ registered, credentialHash, credentialValid })
    } catch (err) {
      console.error('getIdentity failed:', err)
    } finally {
      setLoading(false)
    }
  }, [contract, address])

  useEffect(() => {
    fetchIdentity()
  }, [fetchIdentity])

  async function handleRegister() {
    if (!contract) return
    setRegStatus('pending')
    setRegMsg('Waiting for confirmation…')
    try {
      const tx = await contract.registerIdentity()
      await tx.wait()
      setRegStatus('success')
      setRegMsg('Identity registered.')
      fetchIdentity()
    } catch (err) {
      setRegStatus('error')
      setRegMsg(err.reason || err.message || 'Transaction failed.')
    }
  }

  async function handleRevoke() {
    if (!contract) return
    setRevStatus('pending')
    setRevMsg('Waiting for confirmation…')
    try {
      const tx = await contract.revokeCredential()
      await tx.wait()
      setRevStatus('success')
      setRevMsg('Credential revoked.')
      fetchIdentity()
    } catch (err) {
      setRevStatus('error')
      setRevMsg(err.reason || err.message || 'Transaction failed.')
    }
  }

  function credentialLabel() {
    if (!identity || !identity.registered) return null
    if (identity.credentialValid) return <span className="tag tag--valid">valid</span>
    if (identity.credentialHash !== '0x0000000000000000000000000000000000000000000000000000000000000000') {
      return <span className="tag tag--revoked">revoked</span>
    }
    return <span className="tag tag--none">none</span>
  }

  if (!address) {
    return (
      <div className="card">
        <p className="muted">Connect your wallet to view your identity.</p>
      </div>
    )
  }

  return (
    <div className="card">
      <h2 className="card__title">My Identity</h2>

      <div className="identity-status">
        <div className="identity-status__row">
          <span className="identity-status__label">Registration</span>
          {loading
            ? <span className="muted">Loading…</span>
            : identity
              ? identity.registered
                ? <span className="tag tag--valid">registered</span>
                : <span className="tag tag--none">not registered</span>
              : <span className="muted">—</span>
          }
        </div>

        <div className="identity-status__row">
          <span className="identity-status__label">Credential</span>
          {loading
            ? <span className="muted">Loading…</span>
            : credentialLabel() ?? <span className="muted">—</span>
          }
        </div>
      </div>

      <div className="action-group">
        {(!identity || !identity.registered) && (
          <>
            <button
              className="btn btn--primary"
              onClick={handleRegister}
              disabled={regStatus === 'pending'}
            >
              {regStatus === 'pending' ? 'Registering…' : 'Register identity'}
            </button>
            <TxStatus status={regStatus} message={regMsg} />
          </>
        )}

        {identity?.registered && identity?.credentialValid && (
          <>
            <button
              className="btn btn--danger"
              onClick={handleRevoke}
              disabled={revStatus === 'pending'}
            >
              {revStatus === 'pending' ? 'Revoking…' : 'Revoke my credential'}
            </button>
            <TxStatus status={revStatus} message={revMsg} />
          </>
        )}

        {identity?.registered && !identity?.credentialValid && (
          <p className="muted" style={{ marginTop: '0.5rem' }}>
            Your identity is registered. Waiting for the issuer to assign a credential.
          </p>
        )}
      </div>
    </div>
  )
}
