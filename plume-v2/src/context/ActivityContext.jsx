import React, { createContext, useContext, useState, useCallback } from 'react'

// Lightweight in-memory activity log.
// In a production app this would be built by querying on-chain events.
const ActivityContext = createContext()

export function ActivityProvider({ children }) {
  const [log, setLog] = useState([])

  const addEntry = useCallback((type, txHash, detail = '') => {
    setLog(prev => [{
      id:        Date.now(),
      type,       // 'register' | 'issue' | 'revoke' | 'verify'
      txHash,
      detail,
      timestamp: new Date().toISOString(),
    }, ...prev])
  }, [])

  return (
    <ActivityContext.Provider value={{ log, addEntry }}>
      {children}
    </ActivityContext.Provider>
  )
}

export const useActivity = () => useContext(ActivityContext)
