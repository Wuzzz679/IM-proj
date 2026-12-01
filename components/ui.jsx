import { useEffect } from 'react'

export const money = (n) => '₱' + Number(n || 0).toLocaleString('en-PH', { minimumFractionDigits: 0, maximumFractionDigits: 2 })
export const fmtDate = (iso) => new Date(iso).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)

export function PageHead({ title, sub, children }) {
  return (
    <div className="page-head" style={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'flex-start',
      marginBottom: '24px',
      color: '#1a1a1a' // Dark text for the light gray main background
    }}>
      <div>
        <h1 style={{ 
          fontSize: '28px', 
          fontWeight: '800', 
          margin: '0 0 8px 0',
          color: '#1a1a1a'
        }}>
          {title}
        </h1>
        {sub && <p style={{ 
          margin: 0, 
          color: '#666', 
          fontSize: '15px' 
        }}>{sub}</p>}
      </div>
      {children && <div style={{ display: 'flex', gap: '10px' }}>{children}</div>}
    </div>
  )
}

export function Field({ label, hint, children }) {
  return (
    <div className="field" style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      gap: '6px', 
      marginBottom: '16px' 
    }}>
      <label style={{ 
        fontSize: '14px', 
        fontWeight: '600', 
        color: '#1a1a1a' 
      }}>
        {label}
      </label>
      {children}
      {hint && <small style={{ 
        color: '#888', 
        fontSize: '12px' 
      }}>{hint}</small>}
    </div>
  )
}

export function Empty({ title, children }) {
  return (
    <div className="empty" style={{ 
      padding: '40px', 
      textAlign: 'center', 
      backgroundColor: '#ffffff', 
      borderRadius: '15px',
      color: '#666',
      border: '1px dashed #ccc'
    }}>
      <b style={{ display: 'block', fontSize: '18px', color: '#1a1a1a', marginBottom: '8px' }}>
        {title}
      </b>
      {children}
    </div>
  )
}

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  
  return (
    <div className="scrim" 
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.7)', // Darker scrim
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1000
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}
        style={{
          backgroundColor: '#ffffff',
          padding: '30px',
          borderRadius: '15px',
          width: '100%',
          maxWidth: '500px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}
      >
        <h2 style={{ 
          margin: '0 0 20px 0', 
          color: '#1a1a1a', 
          fontSize: '22px',
          borderBottom: '2px solid #ff0000', // Red accent line
          paddingBottom: '10px'
        }}>
          {title}
        </h2>
        {children}
      </div>
    </div>
  )
}

export const Badge = ({ kind, children }) => {
  // Automatically color badges based on the 'kind' prop, using BEEFIT colors
  const getBadgeStyle = (k) => {
    switch (k) {
      case 'success': return { backgroundColor: '#e6f4ea', color: '#1e8e3e' };
      case 'warning': return { backgroundColor: '#fef7e0', color: '#b06000' };
      case 'danger': return { backgroundColor: '#fce8e6', color: '#d93025' };
      case 'info': return { backgroundColor: '#e8f0fe', color: '#1a73e8' };
      case 'red': return { backgroundColor: '#ff0000', color: '#ffffff' }; // BEEFIT primary
      default: return { backgroundColor: '#f1f3f4', color: '#3c4043' };
    }
  };

  const baseStyle = {
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '700',
    display: 'inline-block',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    ...getBadgeStyle(kind)
  };

  return <span className={`badge ${kind || ''}`} style={baseStyle}>{children ?? cap(kind)}</span>
}

export function downloadCsv(filename, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const csv = rows.map((r) => r.map(esc).join(',')).join('\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  a.download = filename
  a.click()
  URL.revokeObjectURL(a.href)
}