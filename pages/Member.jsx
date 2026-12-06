import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore, STATUSES } from '../store.jsx'
import LineChart from '../components/LineChart.jsx'
import { Badge, Empty, Field, PageHead, fmtDate, money } from '../components/ui.jsx'

const short = (iso) => new Date(iso).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })
const today = () => new Date().toISOString().slice(0, 10)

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
        <button onClick={() => navigate('/progress')} className="btn">Log today's workout</button>
      </PageHead>
      
      <div className="stats">
        <div className="stat" style={{ borderLeftColor: '#111' }}>
          <span>Current weight</span>
          <b>{last ? `${last.weight} kg` : '—'}</b>
        </div>
        <div className="stat" style={{ borderLeftColor: change !== null && change < 0 ? '#10b981' : 'var(--accent-red)' }}>
          <span>Change since first log</span>
          <b>{change === null ? '—' : `${change > 0 ? '+' : ''}${change} kg`}</b>
        </div>
        <div className="stat">
          <span>Workout minutes this month</span>
          <b>{monthMin}</b>
        </div>
        <div className="stat" style={{ borderLeftColor: 'var(--text-muted)' }}>
          <span>Orders in progress</span>
          <b>{openOrders.length}</b>
        </div>
      </div>

      <div className="panel">
        <h2>Weight over time</h2>
        {mine.length ? <LineChart data={mine.map((p) => ({ label: short(p.date), value: Number(p.weight) }))} unit=" kg" /> : (
          <Empty title="No progress logged yet"><Link to="/progress">Add your first entry</Link> to see your chart.</Empty>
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
      
      <div className="g2 grid">
        <div className="panel">
          <div className="chip-row" style={{ marginTop: '20px' }}>
            <button className={`chip ${metric === 'weight' ? 'on' : ''}`} onClick={() => setMetric('weight')}>Weight (kg)</button>
            <button className={`chip ${metric === 'minutes' ? 'on' : ''}`} onClick={() => setMetric('minutes')}>Workout minutes</button>
          </div>
          {data.length ? <LineChart data={data} unit={metric === 'weight' ? ' kg' : ' min'} /> : <Empty title="Nothing to chart yet">Add an entry using the form.</Empty>}
        </div>
        
        <form className="panel" onSubmit={submit}>
          <h2>Add entry</h2>
          {error && <div className="err" role="alert">{error}</div>}
          
          <Field label="Date">
            <input type="date" required max={today()} value={f.date} onChange={set('date')} />
          </Field>
          <Field label="Weight (kg)">
            <input type="number" step="0.1" min="1" required value={f.weight} onChange={set('weight')} />
          </Field>
          <Field label="Workout duration (minutes)">
            <input type="number" min="1" required value={f.minutes} onChange={set('minutes')} />
          </Field>
          
          <button className="btn" style={{ width: '100%', marginTop: '10px' }} type="submit">Save entry</button>
        </form>
      </div>
      
      <div className="panel">
        <h2>History</h2>
        {mine.length === 0 ? <Empty title="No entries yet" /> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th className="num">Weight (kg)</th>
                  <th className="num">Workout (min)</th>
                  <th style={{ width: '80px' }}></th>
                </tr>
              </thead>
              <tbody>
                {[...mine].reverse().map((p) => (
                  <tr key={p.id}>
                    <td>{fmtDate(p.date)}</td>
                    <td className="num">{p.weight}</td>
                    <td className="num">{p.minutes}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn danger sm" onClick={() => confirm('Delete this entry?') && deleteProgress(p.id)}>Delete</button>
                    </td>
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
      
      <div className="g2 grid" style={{ alignItems: 'start' }}>
        <div>
          <div className="chip-row">
            {cats.map((c) => (
              <button key={c} className={`chip ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{c}</button>
            ))}
          </div>
          
          <div className="g-auto grid">
            {list.map((svc) => (
              <div key={svc.id} className={`svc ${svc.available ? '' : 'off'}`}>
                <Badge>{svc.category}</Badge>
                <h3>{svc.name}</h3>
                <p>{svc.description}</p>
                <div className="price">{money(svc.price)}</div>
                {svc.available
                  ? <button className="btn" onClick={() => setQty(svc.id, qtyOf(svc.id) + 1)}>
                      {qtyOf(svc.id) ? `In order (${qtyOf(svc.id)}) · add one more` : 'Add to order'}
                    </button>
                  : <span className="muted" style={{ fontWeight: 'bold', marginTop: '10px' }}>Not available right now</span>}
              </div>
            ))}
          </div>
        </div>
        
        <aside className="panel" style={{ position: 'sticky', top: '20px' }}>
          <h2>Your order</h2>
          {cart.length === 0 ? <Empty title="Nothing added yet">Pick a service to start an order.</Empty> : (
            <>
              {cart.map((c) => {
                const svc = db.services.find((x) => x.id === c.serviceId)
                return (
                  <div key={c.serviceId} className="cart-line">
                    <div>
                      <b>{svc.name}</b>
                      <div className="muted">{money(svc.price)} each</div>
                    </div>
                    <div className="qty">
                      <button aria-label={`Remove one ${svc.name}`} onClick={() => setQty(c.serviceId, c.qty - 1)}>−</button>
                      <span style={{ fontWeight: 'bold' }}>{c.qty}</span>
                      <button aria-label={`Add one ${svc.name}`} onClick={() => setQty(c.serviceId, c.qty + 1)}>+</button>
                    </div>
                  </div>
                )
              })}
              
              <div className="total">
                <span>Total</span>
                <span>{money(total)}</span>
              </div>
              
              <Field label="How will you pay?" hint="Payment is recorded by staff. No online payment.">
                <select value={method} onChange={(e) => setMethod(e.target.value)}>
                  <option>Pay at gym</option>
                  <option>Cash on pickup</option>
                </select>
              </Field>
              
              <button className="btn" style={{ width: '100%', marginTop: '10px' }} onClick={submit}>Place order</button>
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
      
      {mine.length === 0 ? (
        <div className="panel">
          <Empty title="No orders yet">
            <Link to="/services">Browse services</Link>
          </Empty>
        </div>
      ) : mine.map((o) => {
        const idx = STATUSES.indexOf(o.status)
        return (
          <div key={o.id} className="order-card">
            <header>
              <h3>Order #{o.number} <span className="muted" style={{ fontWeight: '400', fontSize: '14px' }}>· {fmtDate(o.createdAt)}</span></h3>
              <div style={{ display: 'flex', gap: '8px' }}>
                <Badge kind={o.status} />
                <Badge kind={o.paid ? 'paid' : 'unpaid'} />
              </div>
            </header>
            
            <div className="steps">
              {STATUSES.map((status, i) => (
                <div key={status} className={o.status === 'cancelled' ? 'cancelled' : (i <= idx ? 'done' : '')} />
              ))}
            </div>

            {o.items.map((i) => (
              <div key={i.serviceId} className="cart-line">
                <span>{i.qty} × {i.name}</span>
                <span style={{ fontWeight: 'bold' }}>{money(i.price * i.qty)}</span>
              </div>
            ))}
            
            <div className="total">
              <span>{o.method}</span>
              <span>{money(o.total)}</span>
            </div>
            
            {o.status === 'pending' && (
              <button className="btn danger" style={{ marginTop: '15px' }} onClick={() => confirm('Cancel this order?') && updateOrder(o.id, { status: 'cancelled' })}>
                Cancel order
              </button>
            )}
          </div>
        )
      })}
    </>
  )
}