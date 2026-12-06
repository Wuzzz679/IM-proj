import { useState } from 'react'
import { useStore, STATUSES } from '../store.jsx'
import { Badge, Empty, Field, Modal, PageHead, fmtDate, money } from '../components/ui.jsx'

export function StaffOrders() {
  const { db, updateOrder } = useStore()
  const [filter, setFilter] = useState('active')
  const nameOf = (id) => db.users.find((u) => u.id === id)?.fullName || 'Deleted member'
  const orders = [...db.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).filter((o) =>
    filter === 'all' ? true : filter === 'active' ? ['pending', 'preparing', 'ready'].includes(o.status) : o.status === filter)
  const filters = ['active', ...STATUSES, 'cancelled', 'all']
  
  return (
    <>
      <PageHead title="Orders" sub="Move each order forward and record payment when the member pays at the desk." />
      
      <div className="chip-row">
        {filters.map((f) => (
          <button key={f} className={`chip ${filter === f ? 'on' : ''}`} onClick={() => setFilter(f)}>
            {f[0].toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="panel">
          <Empty title="No orders here">Orders in this status will show up as members place them.</Empty>
        </div>
      ) : orders.map((o) => {
        const next = STATUSES[STATUSES.indexOf(o.status) + 1]
        const closed = o.status === 'completed' || o.status === 'cancelled'
        
        return (
          <div key={o.id} className="order-card">
            <header>
              <h3>#{o.number} · {nameOf(o.userId)} <span className="muted" style={{ fontWeight: 400, fontSize: '14px' }}>· {fmtDate(o.createdAt)}</span></h3>
              <div style={{ display: 'flex', gap: '8px' }}>
                <Badge kind={o.status} />
                <Badge kind={o.paid ? 'paid' : 'unpaid'} />
              </div>
            </header>
            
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
            
            <div className="actions" style={{ marginTop: '10px' }}>
              {next && (
                <button className="btn" onClick={() => {
                  if (next === 'completed' && !o.paid && !confirm('This order is not marked as paid. Complete it anyway?')) return
                  updateOrder(o.id, { status: next })
                }}>
                  Mark as {next}
                </button>
              )}
              {o.status !== 'cancelled' && (
                <button className="btn ghost" onClick={() => updateOrder(o.id, { paid: !o.paid })}>
                  {o.paid ? 'Mark as unpaid' : 'Record payment received'}
                </button>
              )}
              {!closed && (
                <button className="btn danger" onClick={() => confirm(`Cancel order #${o.number}?`) && updateOrder(o.id, { status: 'cancelled' })}>
                  Cancel order
                </button>
              )}
            </div>
          </div>
        )
      })}
    </>
  )
}

const blank = { name: '', category: 'Membership', price: '', description: '', available: true }

export function StaffServices() {
  const { db, saveService, deleteService } = useStore()
  const [edit, setEdit] = useState(null)
  const [error, setError] = useState('')
  const set = (k) => (e) => setEdit({ ...edit, [k]: e.target.value })
  
  const submit = (e) => {
    e.preventDefault()
    if (+edit.price < 0 || edit.price === '') return setError('Enter a price of 0 or more.')
    saveService({ ...edit, price: +edit.price })
    setEdit(null); setError('')
  }
  const cats = [...new Set(['Membership', 'Training', 'Classes', 'Products', ...db.services.map((s) => s.category)])]
  
  return (
    <>
      <PageHead title="Manage services" sub="Changes show up in the member catalog right away.">
        <button className="btn" onClick={() => setEdit({ ...blank })}>Add service</button>
      </PageHead>
      
      <div className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th className="num">Price</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {db.services.map((svc) => (
                <tr key={svc.id}>
                  <td>
                    <b>{svc.name}</b>
                    <div className="muted">{svc.description}</div>
                  </td>
                  <td>{svc.category}</td>
                  <td className="num">{money(svc.price)}</td>
                  <td>
                    <button 
                      className={`badge ${svc.available ? 'ready' : 'cancelled'}`} 
                      onClick={() => saveService({ id: svc.id, available: !svc.available })}
                      style={{ cursor: 'pointer', border: 'none' }}
                      title="Click to toggle availability"
                    >
                      {svc.available ? 'Available' : 'Hidden'}
                    </button>
                  </td>
                  <td>
                    <div className="actions" style={{ justifyContent: 'flex-end' }}>
                      <button className="btn ghost sm" onClick={() => setEdit({ ...svc })}>Edit</button>
                      <button className="btn danger sm" onClick={() => confirm(`Remove "${svc.name}" from the catalog?`) && deleteService(svc.id)}>Remove</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      {edit && (
        <Modal title={edit.id ? 'Edit service' : 'Add service'} onClose={() => { setEdit(null); setError('') }}>
          <form onSubmit={submit}>
            {error && <div className="err" role="alert">{error}</div>}
            
            <Field label="Name">
              <input required value={edit.name} onChange={set('name')} />
            </Field>
            
            <div className="row">
              <Field label="Category">
                <input required list="cats" value={edit.category} onChange={set('category')} />
                <datalist id="cats">{cats.map((c) => <option key={c} value={c} />)}</datalist>
              </Field>
              <Field label="Price (₱)">
                <input type="number" min="0" step="1" required value={edit.price} onChange={set('price')} />
              </Field>
            </div>
            
            <Field label="Description">
              <textarea rows="3" value={edit.description} onChange={set('description')} style={{ resize: 'vertical' }} />
            </Field>
            
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', cursor: 'pointer' }}>
              <input 
                type="checkbox" 
                style={{ width: '18px', height: '18px', accentColor: 'var(--accent-red)' }} 
                checked={edit.available} 
                onChange={(e) => setEdit({ ...edit, available: e.target.checked })} 
              /> 
              <span style={{ fontWeight: '600' }}>Available to members</span>
            </label>
            
            <div className="row end">
              <button type="button" className="btn ghost" onClick={() => setEdit(null)}>Cancel</button>
              <button className="btn" type="submit">Save service</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}