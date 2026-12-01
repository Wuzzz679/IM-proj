import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore, STATUSES } from '../store.jsx'
import LineChart from '../components/LineChart.jsx'
import { Badge, Empty, Field, PageHead, fmtDate, money } from '../components/ui.jsx'

const short = (iso) => new Date(iso).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })
const today = () => new Date().toISOString().slice(0, 10)

// Reusable inline styles for BEEFIT
const s = {
  panel: { backgroundColor: '#ffffff', borderRadius: '15px', padding: '24px', marginBottom: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  statCard: (color) => ({
    flex: 1, minWidth: '180px', backgroundColor: '#ffffff', padding: '20px', borderRadius: '15px',
    borderLeft: `5px solid ${color}`, boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
  }),
  statLabel: { fontSize: '13px', color: '#666', fontWeight: '600', textTransform: 'uppercase' },
  statValue: { fontSize: '28px', fontWeight: '900', color: '#1a1a1a', marginTop: '5px' },
  h2: { fontSize: '20px', fontWeight: '800', color: '#1a1a1a', marginBottom: '20px', marginTop: 0 },
  input: { padding: '10px 14px', borderRadius: '8px', border: 'none', backgroundColor: '#d9d9d9', color: '#1a1a1a', fontSize: '14px', outline: 'none', width: '100%' },
  label: { fontSize: '13px', fontWeight: '700', color: '#1a1a1a', marginBottom: '4px', display: 'block' },
  btn: { backgroundColor: '#ff0000', color: '#fff', padding: '10px 20px', borderRadius: '8px', border: 'none', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'none', display: 'inline-block' },
  btnGhost: { backgroundColor: 'transparent', color: '#1a1a1a', padding: '8px 16px', borderRadius: '8px', border: '1px solid #ccc', fontWeight: '600', cursor: 'pointer' },
  btnDanger: { backgroundColor: '#fce8e6', color: '#d93025', padding: '8px 16px', borderRadius: '8px', border: 'none', fontWeight: '600', cursor: 'pointer' },
  chip: (on) => ({
    padding: '8px 16px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px',
    backgroundColor: on ? '#ff0000' : '#1a1a1a', color: '#ffffff', transition: '0.2s', marginRight: '8px', marginBottom: '8px'
  }),
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '14px' },
  th: { textAlign: 'left', padding: '12px 10px', color: '#666', borderBottom: '2px solid #eee', fontWeight: '600' },
  td: { padding: '14px 10px', color: '#1a1a1a', borderBottom: '1px solid #f0f0f0' },
  muted: { fontSize: '13px', color: '#888' },
  cartLine: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #eee' },
  qtyBtn: { background: '#f1f3f4', border: 'none', borderRadius: '4px', width: '28px', height: '28px', cursor: 'pointer', fontWeight: 'bold' },
  svcCard: { backgroundColor: '#ffffff', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', gap: '10px' }
}

function useMyProgress() {
  const { db, user } = useStore()
  return useMemo(() => db.progress.filter((p) => p.userId === user.id).sort((a, b) => a.date.localeCompare(b.date)), [db.progress, user.id])
}

export function Dashboard() {
  const { db, user } = useStore()
  const navigate = useNavigate()
  const mine = useMyProgress()
  const openOrders = db.orders.filter((o) => o.userId === user.id && ['pending', 'preparing', 'ready'].includes(o.status))
  const monthKey = today().slice(0, 7)
  const monthMin = mine.filter((p) => p.date.startsWith(monthKey)).reduce((t, p) => t + Number(p.minutes), 0)
  const first = mine[0], last = mine[mine.length - 1]
  const change = first && last ? (last.weight - first.weight).toFixed(1) : null

  return (
    <>
      <PageHead title={`Hi, ${user.fullName.split(' ')[0]}`} sub={user.goal ? `Your goal: ${user.goal}` : 'Set a goal in your profile so it shows up here.'}>
        <button onClick={() => navigate('/progress')} style={s.btn}>Log today's workout</button>
      </PageHead>
      
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '20px' }}>
        <div style={s.statCard('#1a1a1a')}><span style={s.statLabel}>Current weight</span><div style={s.statValue}>{last ? `${last.weight} kg` : '—'}</div></div>
        <div style={s.statCard(change !== null && change < 0 ? '#1e8e3e' : '#ff0000')}><span style={s.statLabel}>Change since first log</span><div style={s.statValue}>{change === null ? '—' : `${change > 0 ? '+' : ''}${change} kg`}</div></div>
        <div style={s.statCard('#ff0000')}><span style={s.statLabel}>Workout minutes this month</span><div style={s.statValue}>{monthMin}</div></div>
        <div style={s.statCard('#666')}><span style={s.statLabel}>Orders in progress</span><div style={s.statValue}>{openOrders.length}</div></div>
      </div>

      <div style={s.panel}>
        <h2 style={s.h2}>Weight over time</h2>
        {mine.length ? <LineChart data={mine.map((p) => ({ label: short(p.date), value: Number(p.weight) }))} unit=" kg" /> : (
          <Empty title="No progress logged yet"><Link to="/progress" style={{ color: '#ff0000', fontWeight: 'bold' }}>Add your first entry</Link> to see your chart.</Empty>
        )}
      </div>
    </>
  )
}

export function Progress() {
  const { addProgress, deleteProgress } = useStore()
  const mine = useMyProgress()
  const [f, setF] = useState({ date: today(), weight: '', minutes: '' })
  const [metric, setMetric] = useState('weight')
  const [error, setError] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  
  const submit = (e) => {
    e.preventDefault()
    if (+f.weight <= 0 || +f.minutes <= 0) return setError('Weight and workout duration must be greater than 0.')
    if (f.date > today()) return setError('The date cannot be in the future.')
    addProgress({ date: f.date, weight: +f.weight, minutes: +f.minutes })
    setF({ ...f, weight: '', minutes: '' })
    setError('')
  }
  
  const data = mine.map((p) => ({ label: short(p.date), value: Number(metric === 'weight' ? p.weight : p.minutes) }))
  
  return (
    <>
      <PageHead title="My progress" sub="Log each session. Your chart updates right away." />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div style={s.panel}>
          <div style={{ marginBottom: '15px' }}>
            <button style={s.chip(metric === 'weight')} onClick={() => setMetric('weight')}>Weight (kg)</button>
            <button style={s.chip(metric === 'minutes')} onClick={() => setMetric('minutes')}>Workout minutes</button>
          </div>
          {data.length ? <LineChart data={data} unit={metric === 'weight' ? ' kg' : ' min'} /> : <Empty title="Nothing to chart yet">Add an entry using the form.</Empty>}
        </div>
        
        <form style={s.panel} onSubmit={submit}>
          <h2 style={s.h2}>Add entry</h2>
          {error && <div style={{ backgroundColor: '#fce8e6', color: '#d93025', padding: '10px', borderRadius: '8px', marginBottom: '15px', fontSize: '13px' }} role="alert">{error}</div>}
          <Field label="Date"><input style={s.input} type="date" required max={today()} value={f.date} onChange={set('date')} /></Field>
          <Field label="Weight (kg)"><input style={s.input} type="number" step="0.1" min="1" required value={f.weight} onChange={set('weight')} /></Field>
          <Field label="Workout duration (minutes)"><input style={s.input} type="number" min="1" required value={f.minutes} onChange={set('minutes')} /></Field>
          <button style={{ ...s.btn, width: '100%', marginTop: '10px' }} type="submit">Save entry</button>
        </form>
      </div>
      
      <div style={s.panel}>
        <h2 style={s.h2}>History</h2>
        {mine.length === 0 ? <Empty title="No entries yet" /> : (
          <div style={{ overflowX: 'auto' }}>
            <table style={s.table}>
              <thead><tr><th style={s.th}>Date</th><th style={{ ...s.th, textAlign: 'right' }}>Weight (kg)</th><th style={{ ...s.th, textAlign: 'right' }}>Workout (min)</th><th style={s.th} /></tr></thead>
              <tbody>
                {[...mine].reverse().map((p) => (
                  <tr key={p.id}>
                    <td style={s.td}>{fmtDate(p.date)}</td><td style={{ ...s.td, textAlign: 'right' }}>{p.weight}</td><td style={{ ...s.td, textAlign: 'right' }}>{p.minutes}</td>
                    <td style={{ ...s.td, textAlign: 'right' }}><button style={s.btnDanger} onClick={() => confirm('Delete this entry?') && deleteProgress(p.id)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}

export function Services() {
  const { db, placeOrder } = useStore()
  const nav = useNavigate()
  const [cat, setCat] = useState('All')
  const [cart, setCart] = useState([])
  const [method, setMethod] = useState('Pay at gym')
  const cats = ['All', ...new Set(db.services.map((svc) => svc.category))]
  const list = db.services.filter((svc) => cat === 'All' || svc.category === cat)
  const qtyOf = (id) => cart.find((c) => c.serviceId === id)?.qty || 0
  const setQty = (id, q) => setCart((c) => (q <= 0 ? c.filter((x) => x.serviceId !== id) : c.some((x) => x.serviceId === id) ? c.map((x) => (x.serviceId === id ? { ...x, qty: q } : x)) : [...c, { serviceId: id, qty: q }]))
  const total = cart.reduce((t, c) => t + db.services.find((svc) => svc.id === c.serviceId).price * c.qty, 0)
  const submit = () => { placeOrder(cart, method); nav('/orders') }
  
  return (
    <>
      <PageHead title="Services" sub="Order online, then pay at the front desk when you pick up." />
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px', alignItems: 'start' }}>
        <div>
          <div style={{ marginBottom: '20px' }}>{cats.map((c) => <button key={c} style={s.chip(cat === c)} onClick={() => setCat(c)}>{c}</button>)}</div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}>
            {list.map((svc) => (
              <div key={svc.id} style={{ ...s.svcCard, opacity: svc.available ? 1 : 0.6 }}>
                <Badge>{svc.category}</Badge>
                <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#1a1a1a', margin: 0 }}>{svc.name}</h3>
                <p style={{ ...s.muted, flex: 1 }}>{svc.description}</p>
                <div style={{ fontSize: '20px', fontWeight: '900', color: '#1a1a1a' }}>{money(svc.price)}</div>
                {svc.available
                  ? <button style={s.btn} onClick={() => setQty(svc.id, qtyOf(svc.id) + 1)}>{qtyOf(svc.id) ? `In order (${qtyOf(svc.id)}) · add one more` : 'Add to order'}</button>
                  : <span style={{ ...s.muted, fontWeight: 'bold' }}>Not available right now</span>}
              </div>
            ))}
          </div>
        </div>
        
        <aside style={{ ...s.panel, position: 'sticky', top: '20px' }}>
          <h2 style={s.h2}>Your order</h2>
          {cart.length === 0 ? <Empty title="Nothing added yet">Pick a service to start an order.</Empty> : (
            <>
              {cart.map((c) => {
                const svc = db.services.find((x) => x.id === c.serviceId)
                return (
                  <div key={c.serviceId} style={s.cartLine}>
                    <div><b style={{ color: '#1a1a1a' }}>{svc.name}</b><div style={s.muted}>{money(svc.price)} each</div></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <button style={s.qtyBtn} aria-label={`Remove one ${svc.name}`} onClick={() => setQty(c.serviceId, c.qty - 1)}>−</button>
                      <span style={{ fontWeight: 'bold' }}>{c.qty}</span>
                      <button style={s.qtyBtn} aria-label={`Add one ${svc.name}`} onClick={() => setQty(c.serviceId, c.qty + 1)}>+</button>
                    </div>
                  </div>
                )
              })}
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '20px 0', fontSize: '20px', fontWeight: '900', color: '#1a1a1a' }}><span>Total</span><span>{money(total)}</span></div>
              
              <Field label="How will you pay?" hint="Payment is recorded by staff. No online payment.">
                <select style={s.input} value={method} onChange={(e) => setMethod(e.target.value)}>
                  <option>Pay at gym</option><option>Cash on pickup</option>
                </select>
              </Field>
              <button style={{ ...s.btn, width: '100%', marginTop: '10px' }} onClick={submit}>Place order</button>
            </>
          )}
        </aside>
      </div>
    </>
  )
}

export function MyOrders() {
  const { db, user, updateOrder } = useStore()
  const mine = db.orders.filter((o) => o.userId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  
  return (
    <>
      <PageHead title="My orders" sub="Staff update the status as your order moves along." />
      {mine.length === 0 ? <div style={s.panel}><Empty title="No orders yet"><Link to="/services" style={{ color: '#ff0000', fontWeight: 'bold' }}>Browse services</Link></Empty></div> : mine.map((o) => {
        const idx = STATUSES.indexOf(o.status)
        return (
          <div key={o.id} style={{ ...s.panel, marginBottom: '20px' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#1a1a1a', margin: 0 }}>Order #{o.number} <span style={{ ...s.muted, fontWeight: '400', fontSize: '14px' }}>· {fmtDate(o.createdAt)}</span></h3>
              <div style={{ display: 'flex', gap: '8px' }}><Badge kind={o.status} /><Badge kind={o.paid ? 'paid' : 'unpaid'} /></div>
            </header>
            
            <div style={{ display: 'flex', gap: '5px', marginBottom: '20px' }}>
              {STATUSES.map((status, i) => (
                <div key={status} style={{ 
                  flex: 1, height: '6px', borderRadius: '3px', 
                  backgroundColor: o.status !== 'cancelled' && i <= idx ? '#ff0000' : (o.status === 'cancelled' ? '#fce8e6' : '#eee')
                }} />
              ))}
            </div>

            {o.items.map((i) => <div key={i.serviceId} style={s.cartLine}><span style={{ color: '#1a1a1a' }}>{i.qty} × {i.name}</span><span style={{ fontWeight: 'bold', color: '#1a1a1a' }}>{money(i.price * i.qty)}</span></div>)}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '15px', fontWeight: '900', fontSize: '18px', color: '#1a1a1a' }}><span>{o.method}</span><span>{money(o.total)}</span></div>
            
            {o.status === 'pending' && <button style={{ ...s.btnDanger, marginTop: '15px' }} onClick={() => confirm('Cancel this order?') && updateOrder(o.id, { status: 'cancelled' })}>Cancel order</button>}
          </div>
        )
      })}
    </>
  )
}