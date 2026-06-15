import React, { useState, useEffect } from 'react'
import Modal from './Modal.jsx'

export default function Onboarding() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!localStorage.getItem('plume-onboarded')) {
      setOpen(true)
    }
  }, [])

  function dismiss() {
    localStorage.setItem('plume-onboarded', '1')
    setOpen(false)
  }

  return (
    <Modal open={open} onClose={dismiss} title="Welcome to Plume">
      <div className="onboarding">
        <p className="onboarding__lead">
          Plume is a decentralized identity registry. Your identity lives on the
          blockchain — no central database, no single point of failure.
        </p>

        <div className="onboarding__section">
          <h3>What is a DID?</h3>
          <p>A Decentralized Identifier (DID) is a string — like
          <code>did:plume:alice</code> — permanently linked to your wallet
          address on-chain. You own it. No company can revoke it.</p>
        </div>

        <div className="onboarding__section">
          <h3>What is a Verifiable Credential?</h3>
          <p>A credential is proof that a trusted issuer has verified something
          about you (e.g., "KYC passed"). Only a cryptographic hash of the
          credential is stored on-chain — your personal data stays off-chain.</p>
        </div>

        <div className="onboarding__section">
          <h3>What is the AI Risk Check?</h3>
          <p>Before issuing a credential, Plume runs a mock AI fraud-risk score
          (0–100). In a real system this would call an ML model or a KYC API.
          Scores above 65 require the issuer to manually override before
          proceeding.</p>
        </div>

        <button className="btn btn--primary" onClick={dismiss} style={{ marginTop: '1.5rem' }}>
          Got it — open Plume
        </button>
      </div>
    </Modal>
  )
}
