import { createContext, useContext, useEffect, useState } from 'react'

// Frontend-only data layer. Everything is saved in localStorage so the UI is fully
// usable without a backend. Replace the functions below with API calls to Node/MySQL later.
const DB_KEY = 'beefit_db_v1'
const SESSION_KEY = 'beefit_session_v1'

const uid = (p) => p + Math.random().toString(36).slice(2, 9)
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString()
}
const dateOnly = (iso) => iso.slice(0, 10)

export const STATUSES = ['pending', 'preparing', 'ready', 'completed']

function seed() {
  const services = [
    { id: 's1', name: 'Monthly Membership', category: 'Membership', price: 1200, description: 'Unlimited gym access for 30 days, including locker use during your session.', available: true },
    { id: 's2', name: 'Walk-in Day Pass', category: 'Membership', price: 100, description: 'One-day access to the gym floor.', available: true },
    { id: 's3', name: 'Personal Training (1 session)', category: 'Training', price: 500, description: 'One hour with a certified trainer. Includes a short form check and a plan.', available: true },
    { id: 's4', name: 'Personal Training (10 sessions)', category: 'Training', price: 4500, description: 'Ten one-hour sessions, valid for 3 months.', available: true },
    { id: 's5', name: 'Zumba Class Pass', category: 'Classes', price: 150, description: 'Single entry to any Zumba class this week.', available: true },
    { id: 's6', name: 'Boxing Class Pass', category: 'Classes', price: 200, description: 'Single entry to a group boxing class. Gloves can be rented at the desk.', available: true },
    { id: 's7', name: 'Whey Protein 1kg', category: 'Products', price: 1800, description: 'Chocolate flavor. Pick up at the front desk.', available: true },
    { id: 's8', name: 'Beefit Shirt', category: 'Products', price: 450, description: 'Dry-fit training shirt, sizes S to XL.', available: true },
    { id: 's9', name: 'Locker Rental (monthly)', category: 'Membership', price: 200, description: 'A personal locker for 30 days.', available: false },
  ]
  const users = [
    { id: 'u1', fullName: 'Gym Admin', email: 'admin@beefit.com', password: 'admin123', role: 'admin', phone: '0917 000 0001', goal: '', active: true, createdAt: daysAgo(120) },
    { id: 'u2', fullName: 'Front Desk Staff', email: 'staff@beefit.com', password: 'staff123', role: 'staff', phone: '0917 000 0002', goal: '', active: true, createdAt: daysAgo(100) },
    { id: 'u3', fullName: 'Mika Reyes', email: 'member@beefit.com', password: 'member123', role: 'member', phone: '0917 000 0003', goal: 'Lose 4 kg before summer', active: true, createdAt: daysAgo(60) },
    { id: 'u4', fullName: 'Paolo Santos', email: 'paolo@example.com', password: 'member123', role: 'member', phone: '', goal: 'Build strength', active: true, createdAt: daysAgo(35) },
    { id: 'u5', fullName: 'Ana Villanueva', email: 'ana@example.com', password: 'member123', role: 'member', phone: '', goal: '', active: false, createdAt: daysAgo(10) },
  ]
  const w = [82, 81.6, 81.1, 80.4, 80.2, 79.5, 79.1, 78.6]
  const progress = w.map((weight, i) => ({
    id: uid('p'), userId: 'u3', date: dateOnly(daysAgo((w.length - 1 - i) * 7)), weight, minutes: [40, 45, 50, 45, 60, 55, 60, 65][i],
  }))
  progress.push(
    { id: uid('p'), userId: 'u4', date: dateOnly(daysAgo(14)), weight: 70, minutes: 50 },
    { id: uid('p'), userId: 'u4', date: dateOnly(daysAgo(3)), weight: 70.8, minutes: 60 },
  )
  const line = (id, qty) => {
    const s = services.find((x) => x.id === id)
    return { serviceId: id, name: s.name, price: s.price, qty }
  }
  const mk = (n, userId, items, status, method, paid) => ({
    id: uid('o'), number: 1000 + n, userId, items, status, method, paid, createdAt: daysAgo(n), total: items.reduce((t, i) => t + i.price * i.qty, 0),
  })
  const orders = [
    mk(1, 'u3', [line('s7', 1)], 'pending', 'Cash on pickup', false),
    mk(2, 'u4', [line('s5', 2)], 'ready', 'Pay at gym', false),
    mk(4, 'u3', [line('s1', 1), line('s8', 1)], 'completed', 'Pay at gym', true),
    mk(6, 'u4', [line('s3', 1)], 'completed', 'Cash on pickup', true),
    mk(9, 'u3', [line('s6', 1)], 'completed', 'Pay at gym', true),
    mk(13, 'u4', [line('s1', 1)], 'completed', 'Pay at gym', true),
    mk(20, 'u3', [line('s4', 1)], 'cancelled', 'Pay at gym', false),
  ]
  return { users, services, progress, orders }
}

function load() {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return seed()
}

const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

export function StoreProvider({ children }) {
  const [db, setDb] = useState(load)
  const [sessionId, setSessionId] = useState(() => localStorage.getItem(SESSION_KEY))

  useEffect(() => {
    try { localStorage.setItem(DB_KEY, JSON.stringify(db)) } catch {}
  }, [db])

  const user = db.users.find((u) => u.id === sessionId && u.active) || null
  const startSession = (id) => { localStorage.setItem(SESSION_KEY, id); setSessionId(id) }

  const actions = {
    login(email, password) {
      const u = db.users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase())
      if (!u || u.password !== password) return { ok: false, error: 'Email or password is incorrect.' }
      if (!u.active) return { ok: false, error: 'This account is deactivated. Ask the front desk to reactivate it.' }
      startSession(u.id)
      return { ok: true }
    },
    logout() { localStorage.removeItem(SESSION_KEY); setSessionId(null) },
    register({ fullName, email, password }) {
      if (db.users.some((x) => x.email.toLowerCase() === email.trim().toLowerCase()))
        return { ok: false, error: 'That email already has an account. Try logging in instead.' }
      const u = { id: uid('u'), fullName: fullName.trim(), email: email.trim(), password, role: 'member', phone: '', goal: '', active: true, createdAt: new Date().toISOString() }
      setDb((d) => ({ ...d, users: [...d.users, u] }))
      startSession(u.id)
      return { ok: true }
    },
    saveUser(u) {
      if (db.users.some((x) => x.id !== u.id && x.email.toLowerCase() === u.email.trim().toLowerCase()))
        return { ok: false, error: 'Another account already uses that email.' }
      setDb((d) => u.id
        ? { ...d, users: d.users.map((x) => (x.id === u.id ? { ...x, ...u } : x)) }
        : { ...d, users: [...d.users, { ...u, id: uid('u'), createdAt: new Date().toISOString() }] })
      return { ok: true }
    },
    deleteUser(id) {
      setDb((d) => ({ ...d, users: d.users.filter((x) => x.id !== id), progress: d.progress.filter((p) => p.userId !== id) }))
    },
    addProgress(entry) { setDb((d) => ({ ...d, progress: [...d.progress, { ...entry, id: uid('p'), userId: user.id }] })) },
    deleteProgress(id) { setDb((d) => ({ ...d, progress: d.progress.filter((p) => p.id !== id) })) },
    saveService(s) {
      setDb((d) => s.id
        ? { ...d, services: d.services.map((x) => (x.id === s.id ? { ...x, ...s } : x)) }
        : { ...d, services: [...d.services, { ...s, id: uid('s') }] })
    },
    deleteService(id) { setDb((d) => ({ ...d, services: d.services.filter((x) => x.id !== id) })) },
    placeOrder(cart, method) {
      const items = cart.map((c) => {
        const s = db.services.find((x) => x.id === c.serviceId)
        return { serviceId: s.id, name: s.name, price: s.price, qty: c.qty }
      })
      const number = Math.max(1000, ...db.orders.map((o) => o.number)) + 1
      const order = { id: uid('o'), number, userId: user.id, items, status: 'pending', method, paid: false, createdAt: new Date().toISOString(), total: items.reduce((t, i) => t + i.price * i.qty, 0) }
      setDb((d) => ({ ...d, orders: [order, ...d.orders] }))
      return order
    },
    updateOrder(id, patch) { setDb((d) => ({ ...d, orders: d.orders.map((o) => (o.id === id ? { ...o, ...patch } : o)) })) },
    resetDemo() { const s = seed(); setDb(s); localStorage.removeItem(SESSION_KEY); setSessionId(null) },
  }

  return <Ctx.Provider value={{ db, user, ...actions }}>{children}</Ctx.Provider>
}
