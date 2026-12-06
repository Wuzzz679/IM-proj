import { useState } from 'react'
import { useStore } from '../store.jsx'
import { Field, PageHead, cap } from '../components/ui.jsx'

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
      
      <form className="panel" style={{ maxWidth: '600px' }} onSubmit={submit}>
        {msg?.bad && <div className="err" role="alert">{msg.bad}</div>}
        {msg?.ok && <div className="ok-note" role="status">{msg.ok}</div>}
        
        <Field label="Full name">
          <input required value={f.fullName} onChange={set('fullName')} />
        </Field>
        
        <Field label="Email address">
          <input type="email" required value={f.email} onChange={set('email')} />
        </Field>
        
        <Field label="Phone">
          <input value={f.phone} onChange={set('phone')} />
        </Field>
        
        {user.role === 'member' && (
          <Field label="Fitness goal">
            <input value={f.goal} onChange={set('goal')} placeholder="e.g. Lose 4 kg before summer" />
          </Field>
        )}
        
        <h3 style={{ marginTop: '30px', marginBottom: '20px', paddingBottom: '10px', borderBottom: '2px solid var(--accent-red)' }}>
          Change password
        </h3>
        
        <div className="row">
          <Field label="New password" hint="Leave blank to keep your current one.">
            <input type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} autoComplete="new-password" />
          </Field>
          <Field label="Confirm new password">
            <input type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} autoComplete="new-password" />
          </Field>
        </div>
        
        <button className="btn" type="submit" style={{ marginTop: '10px' }}>Save changes</button>
      </form>
    </>
  )
}