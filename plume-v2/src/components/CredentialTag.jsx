import React from 'react'

// status: 'valid' | 'revoked' | 'expired' | 'none'
export default function CredentialTag({ status }) {
  return <span className={`ctag ctag--${status}`}>{status}</span>
}
