import { useMemo, useState } from 'react'
import { useStore } from '../store.jsx'
import { Badge, Empty, Field, Modal, PageHead, cap, downloadCsv, fmtDate, money } from '../components/ui.jsx'

const iso = (d) => d.toISOString().slice(0, 10)

export function Reports() {
  const { db } = useStore()
  const [tab, setTab] = useState('sales')
  const [from, setFrom] = useState(() => { const d = new Date(); d.setDate(d.getDate() - 29); return iso(d) })
  const [to, setTo] = useState(() => iso(new Date()))
  const nameOf = (id) => db.users.find((u) => u.id === id)?.fullName || 'Deleted member'
  const inRange = (d) => d.slice(0, 10) >= from && d.slice(0, 10) <= to
  const orders = useMemo(() => db.orders.filter((o) => inRange(o.createdAt)), [db.orders, from, to])
  const sold = orders.filter((o) => o.status === 'completed' && o.paid)
  const revenue = sold.reduce((t, o) => t + o.total, 0)

  const byDay = useMemo(() => {
    const m = {}
    sold.forEach((o) => { const k = o.createdAt.slice(0, 10); m[k] = (m[k] || 0) + o.total })
    return Object.entries(m).sort()
  }, [sold])
  const maxDay = Math.max(1, ...byDay.map(([, v]) => v))
  const top = useMemo(() => {
    const m = {}
    sold.forEach((o) => o.items.forEach((i) => { m[i.name] = m[i.name] || { qty: 0, total: 0 }; m[i.name].qty += i.qty; m[i.name].total += i.price * i.qty }))
    return Object.entries(m).sort((a, b) => b[1].total - a[1].total)
  }, [sold])
  const members = db.users.filter((u) => u.role === 'member')
  const memberRows = members.map((m) => {
    const logs = db.progress.filter((p) => p.userId === m.id).sort((a, b) => a.date.localeCompare(b.date))
    return { m, logs: logs.length, weight: logs.length ? logs[logs.length - 1].weight : '', orders: db.orders.filter((o) => o.userId === m.id).length }
  })
  const statusCount = ['pending', 'preparing', 'ready', 'completed', 'cancelled'].map((s) => [s, orders.filter((o) => o.status === s).length])

  const exportCsv = () => {
    if (tab === 'sales') downloadCsv(`sales_${from}_${to}.csv`, [['Order #', 'Date', 'Member', 'Payment', 'Total'], ...sold.map((o) => [o.number, iso(new Date(o.createdAt)), nameOf(o.userId), o.method, o.total])])
    if (tab === 'orders') downloadCsv(`orders_${from}_${to}.csv`, [['Order #', 'Date', 'Member', 'Status', 'Paid', 'Total'], ...orders.map((o) => [o.number, iso(new Date(o.createdAt)), nameOf(o.userId), o.status, o.paid ? 'Yes' : 'No', o.total])])
    if (tab === 'members') downloadCsv('members.csv', [['Name', 'Email', 'Status', 'Joined', 'Progress logs', 'Latest weight (kg)', 'Orders'], ...memberRows.map(({ m, logs, weight, orders: n }) => [m.fullName, m.email, m.active ? 'Active' : 'Inactive', iso(new Date(m.createdAt)), logs, weight, n])])
  }

  return (
    <>
      <PageHead title="Reports" sub="Sales count only orders that are completed and paid.">
        <button className="btn" onClick={exportCsv}>Download CSV</button>
      </PageHead>
      
      <div className="panel">
        <div className="row">
          <Field label="From"><input type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} /></Field>
          <Field label="To"><input type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} /></Field>
        </div>
      </div>

      <div className="chip-row">
        {[['sales', 'Sales'], ['orders', 'Orders'], ['members', 'Members']].map(([k, l]) => (
          <button key={k} className={`chip ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {tab === 'sales' && (
        <>
          <div className="stats">
            <div className="stat">
              <span>Revenue</span>
              <b>{money(revenue)}</b>
            </div>
            <div className="stat" style={{ borderLeftColor: '#111' }}>
              <span>Paid orders</span>
              <b>{sold.length}</b>
            </div>
            <div className="stat" style={{ borderLeftColor: 'var(--text-muted)' }}>
              <span>Average order</span>
              <b>{money(sold.length ? Math.round(revenue / sold.length) : 0)}</b>
            </div>
          </div>
          
          <div className="panel">
            <h2>Revenue by day</h2>
            {byDay.length === 0 ? <Empty title="No paid orders in this range">Try a wider date range.</Empty> : (
              <>
                <div className="bars">
                  {byDay.map(([d, v]) => (
                    <div key={d} className="bar" style={{ height: `${(v / maxDay) * 100}%` }} title={`${fmtDate(d)}: ${money(v)}`} />
                  ))}
                </div>
                <div className="bar-labels">
                  {byDay.map(([d]) => <span key={d}>{new Date(d).getDate()}</span>)}
                </div>
              </>
            )}
          </div>
          
          <div className="panel">
            <h2>Best sellers</h2>
            {top.length === 0 ? <Empty title="No sales yet" /> : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Service</th><th className="num">Sold</th><th className="num">Revenue</th></tr>
                  </thead>
                  <tbody>
                    {top.map(([n, v]) => (
                      <tr key={n}>
                        <td>{n}</td>
                        <td className="num">{v.qty}</td>
                        <td className="num">{money(v.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {tab === 'orders' && (
        <>
          <div className="stats">
            {statusCount.map(([status, n]) => (
              <div key={status} className="stat" style={{ borderLeftColor: 'transparent', borderTop: '4px solid var(--accent-red)' }}>
                <span>{cap(status)}</span>
                <b>{n}</b>
              </div>
            ))}
          </div>
          
          <div className="panel">
            <h2>Order history</h2>
            {orders.length === 0 ? <Empty title="No orders in this range" /> : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>#</th><th>Date</th><th>Member</th><th>Status</th><th>Payment</th><th className="num">Total</th></tr>
                  </thead>
                  <tbody>
                    {orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((o) => (
                      <tr key={o.id}>
                        <td>{o.number}</td>
                        <td>{fmtDate(o.createdAt)}</td>
                        <td><b>{nameOf(o.userId)}</b></td>
                        <td><Badge kind={o.status} /></td>
                        <td><Badge kind={o.paid ? 'paid' : 'unpaid'} /></td>
                        <td className="num">{money(o.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {tab === 'members' && (
        <>
          <div className="stats">
            <div className="stat" style={{ borderLeftColor: '#111' }}>
              <span>Total members</span>
              <b>{members.length}</b>
            </div>
            <div className="stat good">
              <span>Active</span>
              <b>{members.filter((m) => m.active).length}</b>
            </div>
            <div className="stat">
              <span>Joined in range</span>
              <b>{members.filter((m) => inRange(m.createdAt)).length}</b>
            </div>
          </div>
          
          <div className="panel">
            <h2>Member activity</h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Member</th><th>Status</th><th>Joined</th><th className="num">Progress logs</th><th className="num">Latest weight</th><th className="num">Orders</th></tr>
                </thead>
                <tbody>
                  {memberRows.map(({ m, logs, weight, orders: n }) => (
                    <tr key={m.id}>
                      <td><b>{m.fullName}</b><div className="muted">{m.email}</div></td>
                      <td>{m.active ? <Badge kind="ready">Active</Badge> : <Badge kind="cancelled">Inactive</Badge>}</td>
                      <td>{fmtDate(m.createdAt)}</td>
                      <td className="num">{logs}</td>
                      <td className="num">{weight ? `${weight} kg` : '—'}</td>
                      <td className="num">{n}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </>
  )
}

export function Users() {
  const { db, user, saveUser, deleteUser, resetDemo } = useStore()
  const [role, setRole] = useState('all')
  const [q, setQ] = useState('')
  const [edit, setEdit] = useState(null)
  const [error, setError] = useState('')
  const list = db.users.filter((u) => (role === 'all' || u.role === role) && (u.fullName + u.email).toLowerCase().includes(q.toLowerCase()))
  const set = (k) => (e) => setEdit({ ...edit, [k]: e.target.value })
  
  const submit = (e) => {
    e.preventDefault()
    if (!edit.id && edit.password.length < 6) return setError('Use a password with at least 6 characters.')
    const patch = { ...edit }
    if (edit.id && !edit.password) delete patch.password
    const r = saveUser(patch)
    if (!r.ok) return setError(r.error)
    setEdit(null); setError('')
  }
  
  return (
    <>
      <PageHead title="Users" sub="Manage staff and member accounts and what each can access.">
        <button className="btn" onClick={() => setEdit({ fullName: '', email: '', password: '', role: 'member', phone: '', goal: '', active: true })}>Add user</button>
      </PageHead>
      
      <div className="panel">
        <div className="row" style={{ marginBottom: '20px' }}>
          <div style={{ flex: '2 1 220px' }}>
             <input placeholder="Search by name or email" aria-label="Search users" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div style={{ flex: '1 1 140px' }}>
            <select aria-label="Filter by role" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="all">All roles</option>
              <option value="member">Members</option>
              <option value="staff">Staff</option>
              <option value="admin">Admins</option>
            </select>
          </div>
        </div>
        
        {list.length === 0 ? <Empty title="No users match">Change the search or role filter.</Empty> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Name</th><th>Role</th><th>Status</th><th>Joined</th><th></th></tr>
              </thead>
              <tbody>
                {list.map((u) => (
                  <tr key={u.id}>
                    <td><b>{u.fullName}</b><div className="muted">{u.email}</div></td>
                    <td><Badge kind={u.role} /></td>
                    <td>{u.active ? <Badge kind="ready">Active</Badge> : <Badge kind="cancelled">Deactivated</Badge>}</td>
                    <td>{fmtDate(u.createdAt)}</td>
                    <td>
                      <div className="actions" style={{ justifyContent: 'flex-end' }}>
                        <button className="btn ghost sm" onClick={() => setEdit({ ...u, password: '' })}>Edit</button>
                        {u.id !== user.id && (
                          <>
                            <button className="btn ghost sm" onClick={() => saveUser({ id: u.id, email: u.email, active: !u.active })}>
                              {u.active ? 'Deactivate' : 'Reactivate'}
                            </button>
                            <button className="btn danger sm" onClick={() => confirm(`Delete ${u.fullName}? Their progress logs are deleted too.`) && deleteUser(u.id)}>Delete</button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      
      <p className="muted" style={{ marginTop: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        Demo data lives in this browser only. 
        <button className="btn ghost sm" onClick={() => confirm('Reset all demo data and log out?') && resetDemo()}>Reset demo data</button>
      </p>
      
      {edit && (
        <Modal title={edit.id ? 'Edit user' : 'Add user'} onClose={() => { setEdit(null); setError('') }}>
          <form onSubmit={submit}>
            {error && <div className="err" role="alert">{error}</div>}
            
            <Field label="Full name">
              <input required value={edit.fullName} onChange={set('fullName')} />
            </Field>
            <Field label="Email address">
              <input type="email" required value={edit.email} onChange={set('email')} />
            </Field>
            <Field label={edit.id ? 'New password' : 'Password'} hint={edit.id ? 'Leave blank to keep the current password.' : 'At least 6 characters.'}>
              <input type="password" value={edit.password} onChange={set('password')} autoComplete="new-password" />
            </Field>
            
            <div className="row">
              <Field label="Role">
                <select value={edit.role} disabled={edit.id === user.id} onChange={set('role')}>
                  <option value="member">Member</option>
                  <option value="staff">Staff</option>
                  <option value="admin">Admin</option>
                </select>
              </Field>
              <Field label="Phone">
                <input value={edit.phone} onChange={set('phone')} />
              </Field>
            </div>
            
            <div className="row end">
              <button type="button" className="btn ghost" onClick={() => setEdit(null)}>Cancel</button>
              <button className="btn" type="submit">Save user</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}