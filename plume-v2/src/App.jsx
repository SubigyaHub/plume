import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Header     from './components/Header.jsx'
import Sidebar    from './components/Sidebar.jsx'
import Onboarding from './components/Onboarding.jsx'
import Dashboard  from './views/Dashboard.jsx'
import MyIdentity from './views/MyIdentity.jsx'
import IssuerPanel from './views/IssuerPanel.jsx'
import Verify     from './views/Verify.jsx'
import ActivityLog from './views/ActivityLog.jsx'
import Settings   from './views/Settings.jsx'

export default function App() {
  return (
    <div className="app-shell">
      <Onboarding />
      <Header />
      <div className="app-body">
        <Sidebar />
        <main className="content">
          <Routes>
            <Route path="/"         element={<Dashboard />}  />
            <Route path="/identity" element={<MyIdentity />} />
            <Route path="/issuer"   element={<IssuerPanel />} />
            <Route path="/verify"   element={<Verify />}     />
            <Route path="/activity" element={<ActivityLog />} />
            <Route path="/settings" element={<Settings />}   />
          </Routes>
        </main>
      </div>
      <footer className="footer">
        Plume — classroom demo · not for production use
      </footer>
    </div>
  )
}
