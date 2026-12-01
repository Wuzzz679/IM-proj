import { NavLink, Outlet } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { cap } from './ui.jsx'

// Only routes that exist in App.jsx
const NAV = {
  member: [
    ['/', 'Dashboard'], 
    ['/progress', 'My Progress'], 
    ['/services', 'Services'], 
    ['/orders', 'My Orders'], 
    ['/profile', 'Profile'], 
  ],
  staff: [['/staff/orders', 'Orders'], ['/staff/services', 'Manage services'], ['/profile', 'Profile']],
  admin: [['/admin/reports', 'Reports'], ['/admin/users', 'Users'], ['/staff/orders', 'Orders'], ['/staff/services', 'Manage services'], ['/profile', 'Profile']],
}

export default function Layout() {
  const { user, logout } = useStore()
  const currentRole = user?.role || 'member'; 

  return (
    <div className="shell">
      <aside className="side">
        <div className="brand">BEEFIT</div>
        
        <nav className="nav" aria-label="Main">
          {NAV[currentRole].map(([to, label]) => (
            <NavLink key={to} to={to} end>{label}</NavLink>
          ))}
        </nav>
        
        <div className="who">
          <div>
            <b>{user?.fullName || 'User Name'}</b>
            <span>{cap(currentRole)}</span>
          </div>
          <button className="btn ghost sm" onClick={logout}>Log out</button>
        </div>
      </aside>

      <main className="main">
        <header className="top-bar">
          <div className="top-icons">
            <button className="icon-btn" title="Logout" onClick={logout}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
            </button>
            <button className="icon-btn" title="Support">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"></path><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path></svg>
            </button>
            <button className="icon-btn" title="Profile">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
            </button>
          </div>
        </header>

        <div className="main-content">
          <Outlet />
        </div>
      </main>
    </div>
  )
}