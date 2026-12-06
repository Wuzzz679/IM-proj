import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store.jsx'

function Hero() {
  return (
    <section className="auth-hero">
      <div className="brand">BEEFIT</div>
      <div>
        <h1>
          BUILD YOUR <br />
          BODY <br />
          <span>STRONGER</span>
        </h1>
        <p>ACHIEVE YOUR FITNESS GOALS. Track workouts, order gear, and manage your gym life.</p>
      </div>
    </section>
  )
}

export function Login() {
  const { login } = useStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    const r = login(email, password)
    if (!r.ok) setError(r.error)
  }
  
  const demo = (e, p) => { 
    setEmail(e); 
    setPassword(p); 
    setError('') 
  }
  
  return (
    <div className="auth">
      <Hero />
      <div className="auth-form">
        
        {/* Top Navigation Pills */}
        <div style={{ position: 'absolute', top: '20px', right: '40px', display: 'flex', gap: '10px' }}>
          <Link to="/login" className="btn sm">HOME</Link>
          <Link to="/register" className="btn sm ghost">ABOUT US</Link>
          <Link to="/register" className="btn sm ghost">CONTACTS</Link>
        </div>

        <form className="auth-card" onSubmit={submit}>
          <div className="card-header">Welcome Back</div>
          {error && <div className="err" role="alert">{error}</div>}
          
          <div className="floating-group">
            <input 
              type="email" 
              placeholder=" " 
              required 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              autoComplete="email" 
            />
            <label>Email Address</label>
          </div>
          
          <div className="floating-group">
            <input 
              type={showPassword ? "text" : "password"} 
              placeholder=" " 
              required 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              autoComplete="current-password" 
            />
            <label>Password</label>
            <button 
              type="button" 
              className="password-toggle" 
              onClick={() => setShowPassword(!showPassword)}
              title={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
              )}
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>
            <input type="checkbox" id="remember" style={{ width: '16px', height: '16px', accentColor: 'var(--accent-red)' }} />
            <label htmlFor="remember" style={{ cursor: 'pointer' }}>Remember me</label>
          </div>
          
          <button className="btn" type="submit" style={{ width: '100%' }}>LOG IN</button>
          
          <p className="switch">
            Don't have an account? <Link to="/register">Sign Up</Link>
          </p>
          
          <div className="demo">
            <b style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Demo Accounts (click to fill)</b>
            
            <button type="button" onClick={() => demo('member@beefit.com', 'member123')}>
              Member <span>member@beefit.com</span>
            </button>
            <button type="button" onClick={() => demo('staff@beefit.com', 'staff123')}>
              Staff <span>staff@beefit.com</span>
            </button>
            <button type="button" onClick={() => demo('admin@beefit.com', 'admin123')}>
              Admin <span>admin@beefit.com</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function Register() {
  const { register } = useStore()
  const [f, setF] = useState({ fullName: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  
  const submit = (e) => {
    e.preventDefault()
    if (f.password.length < 6) return setError('Use a password with at least 6 characters.')
    if (f.password !== f.confirm) return setError('The two passwords do not match.')
    const r = register(f)
    if (!r.ok) setError(r.error)
  }
  
  return (
    <div className="auth">
      <Hero />
      <div className="auth-form">
        
        {/* Top Navigation Pills */}
        <div style={{ position: 'absolute', top: '20px', right: '40px', display: 'flex', gap: '10px' }}>
          <Link to="/login" className="btn sm ghost">HOME</Link>
          <Link to="/login" className="btn sm ghost">CONTACTS</Link>
          <Link to="/login" className="btn sm ghost">ABOUT US</Link>
        </div>

        <form className="auth-card" onSubmit={submit}>
          <div className="card-header">Create Account</div>
          {error && <div className="err" role="alert">{error}</div>}
          
          <div className="floating-group">
            <input placeholder=" " required value={f.fullName} onChange={set('fullName')} autoComplete="name" />
            <label>Full Name</label>
          </div>
          
          <div className="floating-group">
            <input type="email" placeholder=" " required value={f.email} onChange={set('email')} autoComplete="email" />
            <label>Email Address</label>
          </div>
          
          <div className="floating-group">
            <input 
              type={showPassword ? "text" : "password"} 
              placeholder=" " 
              required 
              value={f.password} 
              onChange={set('password')} 
              autoComplete="new-password" 
            />
            <label>Password</label>
            <button 
              type="button" 
              className="password-toggle" 
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
              )}
            </button>
          </div>
          
          <div className="floating-group">
            <input 
              type={showPassword ? "text" : "password"} 
              placeholder=" " 
              required 
              value={f.confirm} 
              onChange={set('confirm')} 
              autoComplete="new-password" 
            />
            <label>Confirm Password</label>
          </div>
          
          <button className="btn" type="submit" style={{ width: '100%' }}>SIGN UP</button>
          
          <p className="switch">
            Already have an account? <Link to="/login">Log In</Link>
          </p>
        </form>
      </div>
    </div>
  )
}