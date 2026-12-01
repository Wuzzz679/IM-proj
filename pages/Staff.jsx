import { useState } from 'react'
import { useStore, STATUSES } from '../store.jsx'
import { Badge, Empty, Field, Modal, PageHead, fmtDate, money } from '../components/ui.jsx'

// Reusable Inline Styles
const s = {
  panel: { backgroundColor: '#ffffff', borderRadius: '15px', padding: '24px', marginBottom: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' },
  chip: (on) => ({
    padding: '8px 16px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px',
    backgroundColor: on ? '#ff0000' : '#1a1a1a', color: '#ffffff', transition: '0.2s', marginRight: '8px', marginBottom: '8px'
  }),
  btn: { backgroundColor: '#ff0000', color: '#fff', padding: '10px 20px', borderRadius: '8px', border: 'none', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'none' },
  btnGhost: { backgroundColor: 'transparent', color: '#1a1a1a', padding: '8px 16px', borderRadius: '8px', border: '1px solid #ccc', fontWeight: '600', cursor: 'pointer' },
  btnDanger: { backgroundColor: '#fce8e6', color: '#d93025', padding: '8px 16px', borderRadius: '8px', border: 'none', fontWeight: '600', cursor: 'pointer' },
  input: { padding: '10px 14px', borderRadius: '8px', border: 'none', backgroundColor: '#d9d9d9', color: '#1a1a1a', fontSize: '14px', outline: 'none', width: '100%' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '14px' },
  th: { textAlign: 'left', padding: '12px 10px', color: '#666', borderBottom: '2px solid #eee', fontWeight: '600' },
  td: { padding: '14px 10px', color: '#1a1a1a', borderBottom: '1px solid #f0f0f0' },
  muted: { fontSize: '13px', color: '#888' },
  cartLine: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #eee' },
  orderHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' },
  h3: { fontSize: '18px', fontWeight: '800', color: '#1a1a1a', margin: 0 }
}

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
      
      <div style={{ marginBottom: '20px' }}>
        {filters.map((f) => (
          <button key={f} style={s.chip(filter === f)} onClick={() => setFilter(f)}>
            {f[0].toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {orders.length === 0 ? (
        <div style={s.panel}><Empty title="No orders here">Orders in this status will show up as members place them.</Empty></div>
      ) : orders.map((o) => {
        const next = STATUSES[STATUSES.indexOf(o.status) + 1]
        const closed = o.status === 'completed' || o.status === 'cancelled'
        return (
          <div key={o.id} style={s.panel}>
            <header style={s.orderHeader}>
              <h3 style={s.h3}>#{o.number} · {nameOf(o.userId)} <span style={{ ...s.muted, fontWeight: 400 }}>· {fmtDate(o.createdAt)}</span></h3>
              <div style={{ display: 'flex', gap: '8px' }}><Badge kind={o.status} /><Badge kind={o.paid ? 'paid' : 'unpaid'} /></div>
            </header>
            
            {o.items.map((i) => (
              <div key={i.serviceId} style={s.cartLine}>
                <span style={{ color: '#1a1a1a' }}>{i.qty} × {i.name}</span>
                <span style={{ fontWeight: 'bold', color: '#1a1a1a' }}>{money(i.price * i.qty)}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px 0', fontWeight: '900', fontSize: '18px', color: '#1a1a1a' }}>
              <span>{o.method}</span><span>{money(o.total)}</span>
            </div>
            
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '10px' }}>
              {next && (
                <button style={s.btn} onClick={() => {
                  if (next === 'completed' && !o.paid && !confirm('This order is not marked as paid. Complete it anyway?')) return
                  updateOrder(o.id, { status: next })
                }}>Mark as {next}</button>
              )}
              {o.status !== 'cancelled' && (
                <button style={s.btnGhost} onClick={() => updateOrder(o.id, { paid: !o.paid })}>
                  {o.paid ? 'Mark as unpaid' : 'Record payment received'}
                </button>
              )}
              {!closed && (
                <button style={s.btnDanger} onClick={() => confirm(`Cancel order #${o.number}?`) && updateOrder(o.id, { status: 'cancelled' })}>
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
        <button style={s.btn} onClick={() => setEdit({ ...blank })}>Add service</button>
      </PageHead>
      
      <div style={s.panel}>
        <div style={{ overflowX: 'auto' }}>
          <table style={s.table}>
            <thead>
              <tr><th style={s.th}>Name</th><th style={s.th}>Category</th><th style={{ ...s.th, textAlign: 'right' }}>Price</th><th style={s.th}>Status</th><th style={s.th} /></tr>
            </thead>
            <tbody>
              {db.services.map((svc) => (
                <tr key={svc.id}>
                  <td style={s.td}><b>{svc.name}</b><div style={s.muted}>{svc.description}</div></td>
                  <td style={s.td}>{svc.category}</td>
                  <td style={{ ...s.td, textAlign: 'right', fontWeight: 'bold' }}>{money(svc.price)}</td>
                  <td style={s.td}>
                    <button 
                      style={{ ...s.chip(svc.available), margin: 0, padding: '6px 12px', fontSize: '12px' }} 
                      onClick={() => saveService({ id: svc.id, available: !svc.available })}
                    >
                      {svc.available ? 'Available' : 'Hidden'}
                    </button>
                  </td>
                  <td style={s.td}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button style={s.btnGhost} onClick={() => setEdit({ ...svc })}>Edit</button>
                      <button style={s.btnDanger} onClick={() => confirm(`Remove "${svc.name}" from the catalog?`) && deleteService(svc.id)}>Remove</button>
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
            {error && <div style={{ backgroundColor: '#fce8e6', color: '#d93025', padding: '10px', borderRadius: '8px', marginBottom: '15px', fontSize: '13px' }} role="alert">{error}</div>}
            
            <Field label="Name"><input style={s.input} required value={edit.name} onChange={set('name')} /></Field>
            
            <div style={{ display: 'flex', gap: '15px' }}>
              <div style={{ flex: 1 }}>
                <Field label="Category">
                  <input style={s.input} required list="cats" value={edit.category} onChange={set('category')} />
                  <datalist id="cats">{cats.map((c) => <option key={c} value={c} />)}</datalist>
                </Field>
              </div>
              <div style={{ flex: 1 }}>
                <Field label="Price (₱)"><input style={s.input} type="number" min="0" step="1" required value={edit.price} onChange={set('price')} /></Field>
              </div>
            </div>
            
            <Field label="Description">
              <textarea style={{ ...s.input, resize: 'vertical' }} rows="3" value={edit.description} onChange={set('description')} />
            </Field>
            
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', color: '#1a1a1a', fontWeight: '600' }}>
              <input type="checkbox" style={{ width: '18px', height: '18px', accentColor: '#ff0000' }} checked={edit.available} onChange={(e) => setEdit({ ...edit, available: e.target.checked })} /> 
              Available to members
            </label>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" style={s.btnGhost} onClick={() => setEdit(null)}>Cancel</button>
              <button style={s.btn} type="submit">Save service</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}