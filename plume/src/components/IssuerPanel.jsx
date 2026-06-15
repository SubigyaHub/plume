import React, { useState } from 'react'
import { ethers } from 'ethers'
import { useContract } from '../hooks/useContract.js'
import TxStatus from './TxStatus.jsx'

export default function IssuerPanel({ signer, address }) {
  const contract = useContract(signer)

  const [subject, setSubject]   = useState('')
  const [txStatus, setTxStatus] = useState(null)
  const [txMsg, setTxMsg]       = useState('')

  async function handleIssue() {
    if (!contract) return
    if (!ethers.isAddress(subject)) {
      setTxStatus('error')
      setTxMsg('Enter a valid Ethereum address.')
      return
    }

    // Derive a deterministic credential hash from the subject address + timestamp.
    // In a real app this would come from an off-chain credential document.
    const credentialHash = ethers.keccak256(
      ethers.toUtf8Bytes(`plume:credential:${subject.toLowerCase()}:${Date.now()}`)
    )

    setTxStatus('pending')
    setTxMsg('Waiting for confirmation…')
    try {
      const tx = await contract.issueCredential(subject, credentialHash)
      await tx.wait()
      setTxStatus('success')
      setTxMsg(`Credential issued to ${subject.slice(0, 6)}…${subject.slice(-4)}.`)
      setSubject('')
    } catch (err) {
      setTxStatus('error')
      setTxMsg(err.reason || err.message || 'Transaction failed.')
    }
  }

  if (!address) {
    return (
      <div className="card">
        <p className="muted">Connect your wallet to use the issuer panel.</p>
      </div>
    )
  }

  return (
    <div className="card">
      <h2 className="card__title">Issuer Panel</h2>
      <p className="card__sub">
        Only the address that deployed the contract can issue credentials.
        Your connected address: <code>{address}</code>
      </p>

      <div className="field-group">
        <label className="field-label" htmlFor="subject-input">
          Recipient address
        </label>
        <input
          id="subject-input"
          className="field-input"
          type="text"
          placeholder="0x…"
          value={subject}
          onChange={e => { setSubject(e.target.value); setTxStatus(null) }}
        />
      </div>

      <div className="action-group">
        <button
          className="btn btn--primary"
          onClick={handleIssue}
          disabled={txStatus === 'pending' || !subject}
        >
          {txStatus === 'pending' ? 'Issuing…' : 'Issue credential'}
        </button>
        <TxStatus status={txStatus} message={txMsg} />
      </div>
    </div>
  )
}
