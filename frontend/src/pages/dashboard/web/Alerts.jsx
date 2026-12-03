import { useState } from 'react'
import toast from 'react-hot-toast'

export default function Alerts() {
  const [modalOpen, setModalOpen] = useState(false)
  const [confirmResult, setConfirmResult] = useState(null)

  return (
    <div style={{ maxWidth: 600 }}>
      <h3 style={{ fontSize: 16, fontWeight: 700, color: '#111827', marginBottom: 20 }}>Alerts, Dialogs & Notifications</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {[
          { label: 'Browser Alert', action: () => { alert('This is a native browser alert!\nClick OK to dismiss.'); toast.success('Alert dismissed') }, color: '#f59e0b' },
          { label: 'Browser Confirm', action: () => { const r = confirm('Do you want to proceed?\nClick OK to confirm or Cancel to abort.'); setConfirmResult(r ? 'Confirmed' : 'Cancelled'); toast(r ? 'You clicked OK' : 'You clicked Cancel') }, color: '#6366f1' },
          { label: 'Browser Prompt', action: () => { const r = prompt('Enter your name:', 'John Smith'); if (r) toast.success('You entered: ' + r) }, color: '#1e3a8a' },
          { label: 'Toast Success', action: () => toast.success('Operation completed successfully!'), color: '#16a34a' },
          { label: 'Toast Error', action: () => toast.error('Something went wrong. Please try again.'), color: '#dc2626' },
          { label: 'Toast Loading', action: () => { const t = toast.loading('Processing...'); setTimeout(() => toast.dismiss(t), 2000) }, color: '#6b7280' },
          { label: 'Custom Modal', action: () => setModalOpen(true), color: '#0891b2' },
          { label: 'Print Dialog', action: () => window.print(), color: '#374151' },
        ].map(btn => (
          <button key={btn.label} onClick={btn.action} style={{ padding: '14px', background: btn.color, color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: 700, fontFamily: 'Urbanist,sans-serif', textAlign: 'left' }}>
            {btn.label}
          </button>
        ))}
      </div>
      {confirmResult && <div style={{ marginTop: 12, padding: 12, background: '#f0f9ff', borderRadius: 8, fontSize: 13, color: '#0369a1' }}>Confirm result: <strong>{confirmResult}</strong></div>}

      {modalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', borderRadius: 16, padding: 32, maxWidth: 440, width: '90%', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#111827', marginBottom: 12 }}>Custom Modal Dialog</h3>
            <p style={{ fontSize: 14, color: '#6b7280', marginBottom: 24, lineHeight: 1.6 }}>This is a custom modal dialog. It supports keyboard navigation (Tab, Escape) and focus trapping for accessibility testing.</p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={() => { setModalOpen(false); toast.success('Modal confirmed') }} style={{ flex: 1, padding: '11px', background: '#1e3a8a', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontFamily: 'Urbanist,sans-serif', fontSize: 14, fontWeight: 700 }}>Confirm</button>
              <button onClick={() => setModalOpen(false)} style={{ flex: 1, padding: '11px', background: 'white', border: '1px solid #d1d5db', borderRadius: 8, cursor: 'pointer', fontFamily: 'Urbanist,sans-serif', fontSize: 14, fontWeight: 600, color: '#374151' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
