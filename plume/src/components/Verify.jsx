import React, { useState } from 'react'
import { ethers } from 'ethers'
import { useContract } from '../hooks/useContract.js'

export default function Verify({ provider }) {
  // Use provider (read-only) so anyone can verify without a signer
  const contract = useContract(provider)

  const [lookup, setLookup]     = useState('')
  const [result, setResult]     = useState(null)   // true | false
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState(null)

  async function handleVerify() {
    if (!contract) return
    if (!ethers.isAddress(lookup)) {
      setError('Enter a valid Ethereum address.')
      return
    }
    setError(null)
    setResult(null)
    setLoading(true)
    try {
      const valid = await contract.hasValidCredential(lookup)
      setResult(valid)
    } catch (err) {
      setError(err.reason || err.message || 'Read failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <h2 className="card__title">Verify</h2>
      <p className="card__sub">
        Check whether any address currently holds a valid credential.
        No wallet connection required.
      </p>

      <div className="field-group">
        <label className="field-label" htmlFor="verify-input">
          Address to look up
        </label>
        <input
          id="verify-input"
          className="field-input"
          type="text"
          placeholder="0x…"
          value={lookup}
          onChange={e => { setLookup(e.target.value); setResult(null); setError(null) }}
        />
      </div>

      <div className="action-group">
        <button
          className="btn btn--primary"
          onClick={handleVerify}
          disabled={loading || !lookup}
        >
          {loading ? 'Checking…' : 'Check credential'}
        </button>

        {error && (
          <div className="tx-status tx-status--error">
            <span className="tx-status__label">Error</span>
            <span className="tx-status__msg">{error}</span>
          </div>
        )}

        {result !== null && !error && (
          <div className="verify-result">
            <span className="verify-result__label">Result for </span>
            <code>{lookup.slice(0, 6)}…{lookup.slice(-4)}</code>
            <span className="verify-result__status">
              {result
                ? <span className="tag tag--valid">valid credential</span>
                : <span className="tag tag--none">no valid credential</span>
              }
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
