import React from 'react'
import { useActivity } from '../context/ActivityContext.jsx'
import { EXPLORER_BASE_URL } from '../config.js'

const TYPE_LABELS = {
  register: 'Identity Registered',
  issue:    'Credential Issued',
  revoke:   'Credential Revoked',
  verify:   'Credential Verified',
}

export default function ActivityLog() {
  const { log } = useActivity()

  return (
    <div className="view">
      <h1 className="view__title">Activity Log</h1>
      <p className="view__sub">
        On-chain transactions performed during this session. In a production app
        this would be built by querying contract events from the chain.
      </p>

      {log.length === 0 ? (
        <div className="card card--empty">
          <p className="muted">No activity yet. Register an identity or issue a credential to see entries here.</p>
        </div>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Action</th>
              <th>Detail</th>
              <th>Timestamp</th>
              <th>Tx Hash</th>
            </tr>
          </thead>
          <tbody>
            {log.map(entry => (
              <tr key={entry.id}>
                <td>{TYPE_LABELS[entry.type] ?? entry.type}</td>
                <td className="muted">{entry.detail || '—'}</td>
                <td>{new Date(entry.timestamp).toLocaleString()}</td>
                <td>
                  {entry.txHash ? (
                    <a
                      href={`${EXPLORER_BASE_URL}/tx/${entry.txHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link"
                    >
                      {entry.txHash.slice(0,10)}…
                    </a>
                  ) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
