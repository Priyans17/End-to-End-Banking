import { ExternalLink } from 'lucide-react'
import toast from 'react-hot-toast'

export default function MultiWindow() {
  return (
    <div style={{ maxWidth: 600 }}>
      <h3 style={{ fontSize: 16, fontWeight: 700, color: '#111827', marginBottom: 20 }}>Multi-Window & Navigation</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {[
          { label: 'Open New Tab', action: () => window.open('https://example.com', '_blank'), desc: 'Opens example.com in a new browser tab' },
          { label: 'Open New Window', action: () => window.open('https://example.com', '_blank', 'width=800,height=600'), desc: 'Opens a popup window (800x600)' },
          { label: 'Open Aura in New Tab', action: () => window.open(window.location.origin, '_blank'), desc: 'Opens this app in a new tab' },
          { label: 'Navigate Back', action: () => window.history.back(), desc: 'Browser back navigation' },
          { label: 'Navigate Forward', action: () => window.history.forward(), desc: 'Browser forward navigation' },
          { label: 'Reload Page', action: () => window.location.reload(), desc: 'Hard reload current page' },
          { label: 'Copy URL to Clipboard', action: () => { navigator.clipboard.writeText(window.location.href); toast.success('URL copied!') }, desc: 'Copies current page URL' },
        ].map(btn => (
          <div key={btn.label} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', background: '#f9fafb', borderRadius: 8, border: '1px solid #e5e7eb' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>{btn.label}</div>
              <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>{btn.desc}</div>
            </div>
            <button onClick={btn.action} style={{ padding: '8px 16px', background: '#1e3a8a', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontWeight: 600, fontFamily: 'Urbanist,sans-serif', display: 'flex', alignItems: 'center', gap: 6 }}>
              <ExternalLink size={12} /> Run
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
