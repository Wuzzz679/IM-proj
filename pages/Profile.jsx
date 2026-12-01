import { useState } from 'react'
import { useStore } from '../store.jsx'
import { Field, PageHead, cap } from '../components/ui.jsx'

// Inline styles for BEEFIT Theme
const s = {
  panel: { 
    backgroundColor: '#ffffff', 
    borderRadius: '15px', 
    padding: '30px', 
    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
    maxWidth: '560px'
  },
  input: { 
    padding: '12px 14px', 
    borderRadius: '8px', 
    border: 'none', 
    backgroundColor: '#d9d9d9', 
    color: '#1a1a1a', 
    fontSize: '14px', 
    outline: 'none', 
    width: '100%' 
  },
  row: { display: 'flex', gap: '20px', flexWrap: 'wrap' },
  h3: { 
    fontSize: '18px', 
    fontWeight: '800', 
    color: '#1a1a1a', 
    margin: '30px 0 20px 0', 
    paddingBottom: '10px', 
    borderBottom: '2px solid #ff0000' 
  },
  btn: { 
    backgroundColor: '#ff0000', 
    color: '#fff', 
    padding: '12px 24px', 
    borderRadius: '8px', 
    border: 'none', 
    fontWeight: 'bold', 
    fontSize: '15px',
    cursor: 'pointer',
    width: '100%',
    marginTop: '10px'
  },
  err: { 
    backgroundColor: '#fce8e6', 
    color: '#d93025', 
    padding: '12px', 
    borderRadius: '8px', 
    marginBottom: '20px', 
    fontSize: '14px', 
    fontWeight: '600' 
  },
  ok: { 
    backgroundColor: '#e6f4ea', 
    color: '#1e8e3e', 
    padding: '12px', 
    borderRadius: '8px', 
    marginBottom: '20px', 
    fontSize: '14px', 
    fontWeight: '600' 
  }
}

export function Profile() {
  const { user, saveUser } = useStore()
  const [f, setF] = useState({ fullName: user.fullName, email: user.email, phone: user.phone || '', goal: user.goal || '' })
  const [pw, setPw] = useState({ next: '', confirm: '' })
  const [msg, setMsg] = useState(null)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  
  const submit = (e) => {
    e.preventDefault()
    const patch = { id: user.id, ...f }
    if (pw.next) {
      if (pw.next.length < 6) return setMsg({ bad: 'Use a password with at least 6 characters.' })
      if (pw.next !== pw.confirm) return setMsg({ bad: 'The two passwords do not match.' })
      patch.password = pw.next
    }
    const r = saveUser(patch)
    if (!r.ok) return setMsg({ bad: r.error })
    setPw({ next: '', confirm: '' })
    setMsg({ ok: 'Profile saved successfully.' })
  }
  
  return (
    <>
      <PageHead title="Profile" sub={`${cap(user.role)} account`} />
      <form style={s.panel} onSubmit={submit}>
        {msg?.bad && <div style={s.err} role="alert">{msg.bad}</div>}
        {msg?.ok && <div style={s.ok} role="status">{msg.ok}</div>}
        
        <Field label="Full name">
          <input style={s.input} required value={f.fullName} onChange={set('fullName')} />
        </Field>
        
        <Field label="Email address">
          <input style={s.input} type="email" required value={f.email} onChange={set('email')} />
        </Field>
        
        <Field label="Phone">
          <input style={s.input} value={f.phone} onChange={set('phone')} />
        </Field>
        
        {user.role === 'member' && (
          <Field label="Fitness goal">
            <input style={s.input} value={f.goal} onChange={set('goal')} placeholder="e.g. Lose 4 kg before summer" />
          </Field>
        )}
        
        <h3 style={s.h3}>Change password</h3>
        <div style={s.row}>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <Field label="New password" hint="Leave blank to keep your current one.">
              <input style={s.input} type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} autoComplete="new-password" />
            </Field>
          </div>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <Field label="Confirm new password">
              <input style={s.input} type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} autoComplete="new-password" />
            </Field>
          </div>
        </div>
        
        <button style={s.btn} type="submit">Save changes</button>
      </form>
    </>
  )
}