import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { Field } from '../components/ui.jsx'

// --- Inline Styles for BEEFIT Theme ---
const s = {
  authContainer: { display: 'flex', minHeight: '100vh', backgroundColor: '#1a1a1a' },
  heroSection: {
    flex: 1, backgroundColor: '#1a1a1a', color: 'white', padding: '60px',
    display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative'
  },
  brand: { fontSize: '28px', fontWeight: '900', letterSpacing: '2px', marginBottom: '40px' },
  heroTitle: { fontSize: '48px', fontWeight: '900', lineHeight: '1.1', marginBottom: '20px' },
  heroHighlight: { color: '#ff0000' }, // Red accent
  heroSub: { fontSize: '18px', color: '#aaa', maxWidth: '400px' },
  formSection: {
    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '40px', backgroundColor: '#d9d9d9' // Light gray background
  },
  navTop: { position: 'absolute', top: '20px', right: '40px', display: 'flex', gap: '15px' },
  navBtn: {
    backgroundColor: '#ff0000', color: 'white', textDecoration: 'none',
    padding: '8px 20px', borderRadius: '20px', fontSize: '14px', fontWeight: 'bold'
  },
  card: {
    backgroundColor: '#ff0000', padding: '40px', borderRadius: '15px',
    width: '100%', maxWidth: '400px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)'
  },
  cardHeader: {
    backgroundColor: '#000', color: 'white', textAlign: 'center',
    padding: '12px', borderRadius: '8px', marginBottom: '25px', fontSize: '18px', fontWeight: 'bold'
  },
  inputGroup: { marginBottom: '15px' },
  label: { display: 'block', fontSize: '13px', fontWeight: '600', color: '#000', marginBottom: '5px' },
  input: {
    width: '100%', padding: '12px', borderRadius: '8px', border: 'none',
    backgroundColor: '#d9d9d9', fontSize: '14px', color: '#1a1a1a', outline: 'none'
  },
  submitBtn: {
    width: '100%', backgroundColor: '#000', color: 'white', padding: '14px',
    borderRadius: '8px', border: 'none', fontWeight: 'bold', fontSize: '16px',
    cursor: 'pointer', marginTop: '10px'
  },
  footerText: { textAlign: 'center', marginTop: '20px', fontSize: '13px', color: '#000' },
  link: { color: '#000', fontWeight: 'bold', textDecoration: 'underline' },
  demoBox: { marginTop: '20px', padding: '10px', backgroundColor: 'rgba(0,0,0,0.1)', borderRadius: '8px', fontSize: '12px' },
  demoBtn: {
    display: 'block', width: '100%', textAlign: 'left', background: 'none', border: 'none',
    color: '#000', padding: '5px 0', cursor: 'pointer', fontWeight: '600'
  },
  err: { backgroundColor: '#fff', color: '#d93025', padding: '10px', borderRadius: '8px', marginBottom: '15px', fontSize: '13px', fontWeight: 'bold' }
}

function Hero() {
  return (
    <section style={s.heroSection}>
      <div style={s.brand}>BEEFIT</div>
      <div>
        <h1 style={s.heroTitle}>
          BUILD YOUR <br />
          BODY <br />
          <span style={s.heroHighlight}>STRONGER</span>
        </h1>
        <p style={s.heroSub}>ACHIEVE YOUR FITNESS GOALS. Track workouts, order gear, and manage your gym life.</p>
      </div>
    </section>
  )
}

export function Login() {
  const { login } = useStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const submit = (e) => {
    e.preventDefault()
    const r = login(email, password)
    if (!r.ok) setError(r.error)
  }
  const demo = (e, p) => { setEmail(e); setPassword(p); setError('') }
  
  return (
    <div style={s.authContainer}>
      <Hero />
      <div style={s.formSection}>
        <div style={s.navTop}>
          <Link to="/login" style={s.navBtn}>HOME</Link>
          <Link to="/register" style={s.navBtn}>ABOUT US</Link>
          <Link to="/register" style={s.navBtn}>CONTACTS</Link>
        </div>
        
        <form style={s.card} onSubmit={submit}>
          <div style={s.cardHeader}>Welcome Back!!</div>
          {error && <div style={s.err} role="alert">{error}</div>}
          
          <div style={s.inputGroup}>
            <label style={s.label}>Email</label>
            <input style={s.input} type="email" placeholder="Enter Email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </div>
          
          <div style={s.inputGroup}>
            <label style={s.label}>Password</label>
            <input style={s.input} type="password" placeholder="Password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '15px', color: '#000', fontSize: '13px', fontWeight: '600' }}>
            <input type="checkbox" id="remember" style={{ accentColor: '#000' }} />
            <label htmlFor="remember">Remember me</label>
          </div>
          
          <button style={s.submitBtn} type="submit">LOG IN</button>
          
          <p style={s.footerText}>
            Don't have an account? <Link to="/register" style={s.link}>SignUp</Link>
          </p>
          
          <div style={s.demoBox}>
            <b style={{ display: 'block', marginBottom: '5px', color: '#000' }}>Demo (click to fill):</b>
            <button style={s.demoBtn} type="button" onClick={() => demo('member@beefit.com', 'member123')}>Member: member@beefit.com</button>
            <button style={s.demoBtn} type="button" onClick={() => demo('staff@beefit.com', 'staff123')}>Staff: staff@beefit.com</button>
            <button style={s.demoBtn} type="button" onClick={() => demo('admin@beefit.com', 'admin123')}>Admin: admin@beefit.com</button>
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
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  
  const submit = (e) => {
    e.preventDefault()
    if (f.password.length < 6) return setError('Use a password with at least 6 characters.')
    if (f.password !== f.confirm) return setError('The two passwords do not match.')
    const r = register(f)
    if (!r.ok) setError(r.error)
  }
  
  return (
    <div style={s.authContainer}>
      <Hero />
      <div style={s.formSection}>
        <div style={s.navTop}>
          <Link to="/login" style={s.navBtn}>HOME</Link>
          <Link to="/login" style={s.navBtn}>CONTACTS</Link>
          <Link to="/login" style={s.navBtn}>ABOUT US</Link>
        </div>
        
        <form style={s.card} onSubmit={submit}>
          <div style={s.cardHeader}>Welcome</div>
          {error && <div style={s.err} role="alert">{error}</div>}
          
          <div style={s.inputGroup}>
            <label style={s.label}>Name</label>
            <input style={s.input} placeholder="Enter Name" required value={f.fullName} onChange={set('fullName')} autoComplete="name" />
          </div>
          
          <div style={s.inputGroup}>
            <label style={s.label}>Email</label>
            <input style={s.input} type="email" placeholder="Enter Email" required value={f.email} onChange={set('email')} autoComplete="email" />
          </div>
          
          <div style={s.inputGroup}>
            <label style={s.label}>Password</label>
            <input style={s.input} type="password" placeholder="Password" required value={f.password} onChange={set('password')} autoComplete="new-password" />
          </div>
          
          <div style={s.inputGroup}>
            <label style={s.label}>Confirm Password</label>
            <input style={s.input} type="password" placeholder="Confirm Password" required value={f.confirm} onChange={set('confirm')} autoComplete="new-password" />
          </div>
          
          <button style={s.submitBtn} type="submit">SignUp</button>
          
          <p style={s.footerText}>
            Already have an account? <Link to="/login" style={s.link}>Login</Link>
          </p>
        </form>
      </div>
    </div>
  )
}