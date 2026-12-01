import { useMemo, useState } from 'react'
import { useStore } from '../store.jsx'
import { Badge, Empty, Field, Modal, PageHead, cap, downloadCsv, fmtDate, money } from '../components/ui.jsx'

const iso = (d) => d.toISOString().slice(0, 10)

// Reusable styles for the BEEFIT theme
const s = {
  panel: { backgroundColor: '#ffffff', borderRadius: '15px', padding: '24px', marginBottom: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  row: { display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-end' },
  input: { padding: '10px 14px', borderRadius: '8px', border: 'none', backgroundColor: '#d9d9d9', color: '#1a1a1a', fontSize: '14px', outline: 'none', width: '100%' },
  label: { fontSize: '13px', fontWeight: '700', color: '#1a1a1a', marginBottom: '4px', display: 'block' },
  h2: { fontSize: '18px', fontWeight: '800', color: '#1a1a1a', marginBottom: '16px', marginTop: 0 },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '14px' },
  th: { textAlign: 'left', padding: '12px 10px', color: '#666', borderBottom: '2px solid #eee', fontWeight: '600' },
  td: { padding: '14px 10px', color: '#1a1a1a', borderBottom: '1px solid #f0f0f0' },
  chip: (on) => ({
    padding: '8px 20px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px',
    backgroundColor: on ? '#ff0000' : '#1a1a1a', color: '#ffffff', transition: '0.2s'
  }),
  btn: { backgroundColor: '#ff0000', color: '#fff', padding: '10px 20px', borderRadius: '8px', border: 'none', fontWeight: 'bold', cursor: 'pointer' },
  btnGhost: { backgroundColor: 'transparent', color: '#1a1a1a', padding: '8px 16px', borderRadius: '8px', border: '1px solid #ccc', fontWeight: '600', cursor: 'pointer' },
  btnDanger: { backgroundColor: '#fce8e6', color: '#d93025', padding: '8px 16px', borderRadius: '8px', border: 'none', fontWeight: '600', cursor: 'pointer' },
  statCard: (color) => ({
    flex: 1, minWidth: '150px', backgroundColor: '#ffffff', padding: '20px', borderRadius: '15px',
    borderLeft: `5px solid ${color}`, boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
  }),
  statLabel: { fontSize: '13px', color: '#666', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' },
  statValue: { fontSize: '24px', fontWeight: '900', color: '#1a1a1a', marginTop: '4px' },
  muted: { fontSize: '12px', color: '#888' }
}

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
        <button style={s.btn} onClick={exportCsv}>Download CSV</button>
      </PageHead>
      
      <div style={s.panel}>
        <div style={s.row}>
          <Field label="From"><input style={s.input} type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} /></Field>
          <Field label="To"><input style={s.input} type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} /></Field>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        {[['sales', 'Sales'], ['orders', 'Orders'], ['members', 'Members']].map(([k, l]) => (
          <button key={k} style={s.chip(tab === k)} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {tab === 'sales' && (
        <>
          <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', flexWrap: 'wrap' }}>
            <div style={s.statCard('#ff0000')}><span style={s.statLabel}>Revenue</span><div style={s.statValue}>{money(revenue)}</div></div>
            <div style={s.statCard('#1a1a1a')}><span style={s.statLabel}>Paid orders</span><div style={s.statValue}>{sold.length}</div></div>
            <div style={s.statCard('#666')}><span style={s.statLabel}>Average order</span><div style={s.statValue}>{money(sold.length ? Math.round(revenue / sold.length) : 0)}</div></div>
          </div>
          <div style={s.panel}>
            <h2 style={s.h2}>Revenue by day</h2>
            {byDay.length === 0 ? <Empty title="No paid orders in this range">Try a wider date range.</Empty> : (
              <>
                <div className="bars" style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', height: '150px', paddingBottom: '10px' }}>
                  {byDay.map(([d, v]) => (
                    <div key={d} className="bar" style={{ flex: 1, height: `${(v / maxDay) * 100}%`, backgroundColor: '#ff0000', borderRadius: '4px 4px 0 0', minHeight: '4px' }} title={`${fmtDate(d)}: ${money(v)}`} />
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '6px', justifyContent: 'space-between', ...s.muted }}>
                  {byDay.map(([d]) => <span key={d} style={{ flex: 1, textAlign: 'center' }}>{new Date(d).getDate()}</span>)}
                </div>
              </>
            )}
          </div>
          <div style={s.panel}>
            <h2 style={s.h2}>Best sellers</h2>
            {top.length === 0 ? <Empty title="No sales yet" /> : (
              <div style={{ overflowX: 'auto' }}><table style={s.table}>
                <thead><tr><th style={s.th}>Service</th><th style={{ ...s.th, textAlign: 'right' }}>Sold</th><th style={{ ...s.th, textAlign: 'right' }}>Revenue</th></tr></thead>
                <tbody>{top.map(([n, v]) => <tr key={n}><td style={s.td}>{n}</td><td style={{ ...s.td, textAlign: 'right' }}>{v.qty}</td><td style={{ ...s.td, textAlign: 'right', fontWeight: 'bold' }}>{money(v.total)}</td></tr>)}</tbody>
              </table></div>
            )}
          </div>
        </>
      )}

      {tab === 'orders' && (
        <>
          <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', flexWrap: 'wrap' }}>
            {statusCount.map(([status, n]) => (
              <div key={status} style={{ ...s.statCard('#1a1a1a'), minWidth: '100px', padding: '15px', borderLeft: 'none', borderTop: '4px solid #ff0000' }}>
                <span style={s.statLabel}>{cap(status)}</span>
                <div style={{ ...s.statValue, fontSize: '20px' }}>{n}</div>
              </div>
            ))}
          </div>
          <div style={s.panel}>
            <h2 style={s.h2}>Order history</h2>
            {orders.length === 0 ? <Empty title="No orders in this range" /> : (
              <div style={{ overflowX: 'auto' }}><table style={s.table}>
                <thead><tr><th style={s.th}>#</th><th style={s.th}>Date</th><th style={s.th}>Member</th><th style={s.th}>Status</th><th style={s.th}>Payment</th><th style={{ ...s.th, textAlign: 'right' }}>Total</th></tr></thead>
                <tbody>{orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((o) => (
                  <tr key={o.id}><td style={s.td}>{o.number}</td><td style={s.td}>{fmtDate(o.createdAt)}</td><td style={s.td}><b>{nameOf(o.userId)}</b></td><td style={s.td}><Badge kind={o.status} /></td><td style={s.td}><Badge kind={o.paid ? 'paid' : 'unpaid'} /></td><td style={{ ...s.td, textAlign: 'right', fontWeight: 'bold' }}>{money(o.total)}</td></tr>
                ))}</tbody>
              </table></div>
            )}
          </div>
        </>
      )}

      {tab === 'members' && (
        <>
          <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', flexWrap: 'wrap' }}>
            <div style={s.statCard('#1a1a1a')}><span style={s.statLabel}>Total members</span><div style={s.statValue}>{members.length}</div></div>
            <div style={s.statCard('#1e8e3e')}><span style={s.statLabel}>Active</span><div style={s.statValue}>{members.filter((m) => m.active).length}</div></div>
            <div style={s.statCard('#ff0000')}><span style={s.statLabel}>Joined in range</span><div style={s.statValue}>{members.filter((m) => inRange(m.createdAt)).length}</div></div>
          </div>
          <div style={s.panel}>
            <h2 style={s.h2}>Member activity</h2>
            <div style={{ overflowX: 'auto' }}><table style={s.table}>
              <thead><tr><th style={s.th}>Member</th><th style={s.th}>Status</th><th style={s.th}>Joined</th><th style={{ ...s.th, textAlign: 'right' }}>Progress logs</th><th style={{ ...s.th, textAlign: 'right' }}>Latest weight</th><th style={{ ...s.th, textAlign: 'right' }}>Orders</th></tr></thead>
              <tbody>{memberRows.map(({ m, logs, weight, orders: n }) => (
                <tr key={m.id}><td style={s.td}><b>{m.fullName}</b><div style={s.muted}>{m.email}</div></td><td style={s.td}>{m.active ? <Badge kind="success">Active</Badge> : <Badge kind="danger">Inactive</Badge>}</td><td style={s.td}>{fmtDate(m.createdAt)}</td><td style={{ ...s.td, textAlign: 'right' }}>{logs}</td><td style={{ ...s.td, textAlign: 'right' }}>{weight ? `${weight} kg` : '—'}</td><td style={{ ...s.td, textAlign: 'right' }}>{n}</td></tr>
              ))}</tbody>
            </table></div>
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
        <button style={s.btn} onClick={() => setEdit({ fullName: '', email: '', password: '', role: 'member', phone: '', goal: '', active: true })}>Add user</button>
      </PageHead>
      
      <div style={s.panel}>
        <div style={{ ...s.row, marginBottom: '20px' }}>
          <div style={{ flex: '2 1 220px' }}>
             <input style={s.input} placeholder="Search by name or email" aria-label="Search users" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div style={{ flex: '1 1 140px' }}>
            <select style={s.input} aria-label="Filter by role" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="all">All roles</option><option value="member">Members</option><option value="staff">Staff</option><option value="admin">Admins</option>
            </select>
          </div>
        </div>
        
        {list.length === 0 ? <Empty title="No users match">Change the search or role filter.</Empty> : (
          <div style={{ overflowX: 'auto' }}><table style={s.table}>
            <thead><tr><th style={s.th}>Name</th><th style={s.th}>Role</th><th style={s.th}>Status</th><th style={s.th}>Joined</th><th style={s.th} /></tr></thead>
            <tbody>{list.map((u) => (
              <tr key={u.id}>
                <td style={s.td}><b>{u.fullName}</b><div style={s.muted}>{u.email}</div></td>
                <td style={s.td}><Badge kind={u.role} /></td>
                <td style={s.td}>{u.active ? <Badge kind="success">Active</Badge> : <Badge kind="danger">Deactivated</Badge>}</td>
                <td style={s.td}>{fmtDate(u.createdAt)}</td>
                <td style={s.td}><div style={{ display: 'flex', gap: '8px' }}>
                  <button style={s.btnGhost} onClick={() => setEdit({ ...u, password: '' })}>Edit</button>
                  {u.id !== user.id && <>
                    <button style={s.btnGhost} onClick={() => saveUser({ id: u.id, email: u.email, active: !u.active })}>{u.active ? 'Deactivate' : 'Reactivate'}</button>
                    <button style={s.btnDanger} onClick={() => confirm(`Delete ${u.fullName}? Their progress logs are deleted too.`) && deleteUser(u.id)}>Delete</button>
                  </>}
                </div></td>
              </tr>
            ))}</tbody>
          </table></div>
        )}
      </div>
      
      <p style={{ ...s.muted, marginTop: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        Demo data lives in this browser only. 
        <button style={s.btnGhost} onClick={() => confirm('Reset all demo data and log out?') && resetDemo()}>Reset demo data</button>
      </p>
      
      {edit && (
        <Modal title={edit.id ? 'Edit user' : 'Add user'} onClose={() => { setEdit(null); setError('') }}>
          <form onSubmit={submit}>
            {error && <div style={{ backgroundColor: '#fce8e6', color: '#d93025', padding: '10px', borderRadius: '8px', marginBottom: '15px', fontSize: '14px' }} role="alert">{error}</div>}
            <Field label="Full name"><input style={s.input} required value={edit.fullName} onChange={set('fullName')} /></Field>
            <Field label="Email address"><input style={s.input} type="email" required value={edit.email} onChange={set('email')} /></Field>
            <Field label={edit.id ? 'New password' : 'Password'} hint={edit.id ? 'Leave blank to keep the current password.' : 'At least 6 characters.'}>
              <input style={s.input} type="password" value={edit.password} onChange={set('password')} autoComplete="new-password" />
            </Field>
            <div style={s.row}>
              <div style={{ flex: 1 }}>
                <Field label="Role"><select style={s.input} value={edit.role} disabled={edit.id === user.id} onChange={set('role')}><option value="member">Member</option><option value="staff">Staff</option><option value="admin">Admin</option></select></Field>
              </div>
              <div style={{ flex: 1 }}>
                <Field label="Phone"><input style={s.input} value={edit.phone} onChange={set('phone')} /></Field>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
              <button type="button" style={s.btnGhost} onClick={() => setEdit(null)}>Cancel</button>
              <button style={s.btn} type="submit">Save user</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}