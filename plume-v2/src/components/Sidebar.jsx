import React from 'react'
import { NavLink } from 'react-router-dom'

const NAV = [
  { to: '/',            label: 'Dashboard',    icon: '⊞' },
  { to: '/identity',    label: 'My Identity',  icon: '◈' },
  { to: '/issuer',      label: 'Issuer Panel', icon: '✦' },
  { to: '/verify',      label: 'Verify',       icon: '◎' },
  { to: '/activity',    label: 'Activity Log', icon: '≡' },
  { to: '/settings',    label: 'Settings',     icon: '⚙' },
]

export default function Sidebar() {
  return (
    <nav className="sidebar">
      <ul className="sidebar__list">
        {NAV.map(item => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
              }
            >
              <span className="sidebar__icon">{item.icon}</span>
              <span className="sidebar__label">{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
