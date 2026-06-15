import React from 'react'

// status: 'pending' | 'success' | 'error' | null
// message: string
export default function TxStatus({ status, message }) {
  if (!status) return null

  const labels = {
    pending: 'Pending',
    success: 'Confirmed',
    error: 'Error',
  }

  return (
    <div className={`tx-status tx-status--${status}`}>
      <span className="tx-status__label">{labels[status]}</span>
      {message && <span className="tx-status__msg">{message}</span>}
    </div>
  )
}
