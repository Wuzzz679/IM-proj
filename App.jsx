import { Navigate, Route, Routes } from 'react-router-dom'
import { useStore } from './store.jsx'
import Layout from './components/Layout.jsx'
import { Login, Register } from './pages/Auth.jsx'
import { Dashboard, Progress, Services, MyOrders } from './pages/Member.jsx'
import { Profile } from './pages/Profile.jsx'
import { StaffOrders, StaffServices } from './pages/Staff.jsx'
import { Reports, Users } from './pages/Admin.jsx'

// Define the default landing page for each role
const home = (role) => ({ 
  member: '/', 
  staff: '/staff/orders', 
  admin: '/admin/reports' 
}[role] || '/login')

function Guard({ roles, children }) {
  const { user } = useStore()
  
  // If not logged in, go to login
  if (!user) return <Navigate to="/login" replace />
  
  // If logged in but doesn't have the required role, redirect to their home
  if (!roles.includes(user.role)) return <Navigate to={home(user.role)} replace />
  
  return children
}

export default function App() {
  const { user } = useStore()
  const allRoles = ['member', 'staff', 'admin']
  
  return (
    <Routes>
      {/* Public Routes - Redirect to dashboard if already logged in */}
      <Route path="/login" element={user ? <Navigate to={home(user.role)} replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to={home(user.role)} replace /> : <Register />} />
      
      {/* Protected Routes - Wrapped in Layout (Sidebar + Topbar) */}
      <Route element={user ? <Layout /> : <Navigate to="/login" replace />}>
        {/* Member Routes */}
        <Route path="/" element={<Guard roles={['member']}><Dashboard /></Guard>} />
        <Route path="/progress" element={<Guard roles={['member']}><Progress /></Guard>} />
        <Route path="/services" element={<Guard roles={['member']}><Services /></Guard>} />
        <Route path="/orders" element={<Guard roles={['member']}><MyOrders /></Guard>} />
        
        {/* Shared Routes (Profile) */}
        <Route path="/profile" element={<Guard roles={allRoles}><Profile /></Guard>} />
        
        {/* Staff & Admin Routes */}
        <Route path="/staff/orders" element={<Guard roles={['staff', 'admin']}><StaffOrders /></Guard>} />
        <Route path="/staff/services" element={<Guard roles={['staff', 'admin']}><StaffServices /></Guard>} />
        
        {/* Admin Only Routes */}
        <Route path="/admin/reports" element={<Guard roles={['admin']}><Reports /></Guard>} />
        <Route path="/admin/users" element={<Guard roles={['admin']}><Users /></Guard>} />
      </Route>
      
      {/* Catch-all - Redirect to home or login */}
      <Route path="*" element={<Navigate to={user ? home(user.role) : "/login"} replace />} />
    </Routes>
  )
}