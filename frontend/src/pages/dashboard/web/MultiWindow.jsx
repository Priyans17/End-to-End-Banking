import { AppWindow, ArrowLeft, ArrowRight, ArrowUpToLine, Copy, ExternalLink, Frame, Hash, Link2, Radio, RefreshCw, Send } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { Badge, Button, IconBadge, PageHeader } from '../../../components/ui/ui'
import { cardStyle, inputStyle } from '../../../constants/styles'
import { BSColors } from '../../../constants/theme'

const CHANNEL = 'bstack-bank-demo'
const TAB_ID = Math.random().toString(36).slice(2, 6).toUpperCase()

// Self-contained page for the iframe test: its own input, button and result text.
const IFRAME_DOC = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>
body{font-family:system-ui,sans-serif;margin:0;padding:16px;background:#f8fafc;color:#0f172a}
h3{margin:0 0 8px;font-size:15px}input,button{font:inherit;padding:8px 10px;border-radius:8px;border:1px solid #cbd5e1}
button{background:#1e3a8a;color:#fff;border:none;cursor:pointer;margin-left:6px}#out{margin-top:10px;font-weight:600;color:#059669}
</style></head><body><h3>Embedded payment widget (iframe)</h3>
<input id="amt" data-testid="iframe-amount" placeholder="Amount" inputmode="decimal"><button id="go" data-testid="iframe-pay">Pay</button>
<div id="out" data-testid="iframe-result"></div>
<script>document.getElementById('go').onclick=function(){var v=document.getElementById('amt').value||'0';document.getElementById('out').textContent='Paid $'+v+' inside the iframe';parent.postMessage({type:'iframe-pay',amount:v},'*')}</script>
</body></html>`

function Row({ icon, title, desc, children, testId }) {
  return (
    <div data-testid={testId} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: `1px solid ${BSColors.lightGray}`, flexWrap: 'wrap' }}>
      <IconBadge icon={icon} color={BSColors.primary} size={34} />
      <div style={{ flex: '1 1 180px', minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: 14 }}>{title}</div>
        <div style={{ fontSize: 12, color: BSColors.darkGray }}>{desc}</div>
      </div>
      {children}
    </div>
  )
}

export default function MultiWindow() {
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [iframeMsg, setIframeMsg] = useState(null)
  const [popup, setPopup] = useState(null)
  const [hash, setHash] = useState(window.location.hash)
  const chan = useRef(null)

  // Cross-tab messaging with BroadcastChannel (falls back to the storage event).
  useEffect(() => {
    const onMsg = (m) => setMessages((l) => [{ ...m, t: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) }, ...l].slice(0, 8))
    if ('BroadcastChannel' in window) {
      chan.current = new BroadcastChannel(CHANNEL)
      chan.current.onmessage = (e) => onMsg(e.data)
    }
    const onStorage = (e) => { if (e.key === CHANNEL && e.newValue && !chan.current) onMsg(JSON.parse(e.newValue)) }
    const onWinMsg = (e) => { if (e.data?.type === 'iframe-pay') setIframeMsg(`Parent page received: $${e.data.amount}`) }
    const onHash = () => setHash(window.location.hash)
    window.addEventListener('storage', onStorage)
    window.addEventListener('message', onWinMsg)
    window.addEventListener('hashchange', onHash)
    return () => {
      chan.current?.close(); chan.current = null
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('message', onWinMsg)
      window.removeEventListener('hashchange', onHash)
    }
  }, [])

  const broadcast = () => {
    const text = draft.trim() || 'Hello from another tab 👋'
    const m = { from: TAB_ID, text }
    if (chan.current) chan.current.postMessage(m)
    else localStorage.setItem(CHANNEL, JSON.stringify({ ...m, n: Date.now() }))
    setDraft('')
    toast.success('Sent to other open tabs')
  }

  const openPopup = () => {
    const w = window.open(`${window.location.origin}/dashboard/currency`, 'bstack-popup', 'width=480,height=720')
    if (!w) { toast.error('Popup was blocked by the browser'); return }
    setPopup(w); toast.success('Popup opened')
  }
  const closePopup = () => { popup?.close(); setPopup(null) }

  const copyUrl = () => navigator.clipboard?.writeText(window.location.href).then(() => toast.success('URL copied')).catch(() => toast.error('Clipboard unavailable'))

  return (
    <div>
      <PageHeader title="Tabs & Windows" subtitle="New tabs, popups, cross-tab messages, iframes and browser history" />
      <div className="info-grid" style={{ alignItems: 'start' }}>
        <div style={cardStyle}>
          <strong>Windows & tabs</strong>
          <Row icon={ExternalLink} title="Open in new tab" desc="Opens the Transactions page in a new tab" testId="mw-new-tab">
            <Button size="sm" data-testid="open-new-tab" onClick={() => window.open(`${window.location.origin}/dashboard/transactions`, '_blank', 'noopener')}>Open</Button>
          </Row>
          <Row icon={Link2} title="Link with target=_blank" desc="A normal link that opens a new tab" testId="mw-link">
            <a href="https://www.browserstack.com" target="_blank" rel="noreferrer" data-testid="external-link" style={{ color: BSColors.primary, fontWeight: 700, fontSize: 14 }}>browserstack.com ↗</a>
          </Row>
          <Row icon={AppWindow} title="Popup window" desc="480×720 window you can switch to and close" testId="mw-popup">
            {popup && !popup.closed
              ? <Button size="sm" variant="secondary" data-testid="close-popup" onClick={closePopup}>Close popup</Button>
              : <Button size="sm" data-testid="open-popup" onClick={openPopup}>Open popup</Button>}
          </Row>
          <Row icon={Copy} title="Copy page URL" desc="Writes the current URL to the clipboard" testId="mw-copy">
            <Button size="sm" variant="secondary" data-testid="copy-url" onClick={copyUrl}>Copy</Button>
          </Row>
        </div>

        <div style={cardStyle}>
          <strong>Navigation & history</strong>
          <Row icon={ArrowLeft} title="Back / Forward" desc="Browser history navigation" testId="mw-history">
            <div style={{ display: 'flex', gap: 6 }}>
              <Button size="sm" variant="secondary" data-testid="nav-back" aria-label="Back" onClick={() => window.history.back()}><ArrowLeft size={14} /></Button>
              <Button size="sm" variant="secondary" data-testid="nav-forward" aria-label="Forward" onClick={() => window.history.forward()}><ArrowRight size={14} /></Button>
            </div>
          </Row>
          <Row icon={RefreshCw} title="Reload page" desc="Full page reload — your session is kept" testId="mw-reload">
            <Button size="sm" variant="secondary" data-testid="reload-page" onClick={() => window.location.reload()}>Reload</Button>
          </Row>
          <Row icon={Hash} title="URL hash" desc={`Current: ${hash || '(none)'}`} testId="mw-hash">
            <div style={{ display: 'flex', gap: 6 }}>
              {['#section-a', '#section-b'].map((h) => <Button key={h} size="sm" variant={hash === h ? 'primary' : 'secondary'} data-testid={`hash-${h.slice(1)}`} onClick={() => { window.location.hash = h }}>{h}</Button>)}
            </div>
          </Row>
          <Row icon={ArrowUpToLine} title="Scroll to top" desc="Smooth scroll inside the page" testId="mw-scroll">
            <Button size="sm" variant="secondary" data-testid="scroll-top" onClick={() => { document.querySelector('main')?.scrollTo({ top: 0, behavior: 'smooth' }); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Scroll</Button>
          </Row>
        </div>

        <div style={cardStyle} data-testid="tab-sync">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}><IconBadge icon={Radio} color={BSColors.purple} size={32} /><strong>Cross-tab messages</strong><Badge tone="neutral" testId="tab-id">Tab {TAB_ID}</Badge></div>
          <p style={{ fontSize: 13, color: BSColors.darkGray, marginBottom: 12 }}>Open this page in a second tab, then send a message — it appears there instantly.</p>
          <div style={{ display: 'flex', gap: 8 }}>
            <input data-testid="tab-message-input" aria-label="Message to other tabs" value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && broadcast()} placeholder="Type a message" style={inputStyle} />
            <Button data-testid="tab-message-send" onClick={broadcast} aria-label="Send to other tabs"><Send size={15} /></Button>
          </div>
          <div data-testid="tab-messages" style={{ marginTop: 12 }}>
            {messages.length === 0 ? <p style={{ fontSize: 13, color: BSColors.darkGray }}>No messages received yet.</p> : messages.map((m, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '6px 0', fontSize: 13, borderBottom: i < messages.length - 1 ? `1px solid ${BSColors.lightGray}` : 'none' }}>
                <Badge tone="primary">Tab {m.from}</Badge><span className="one-line" style={{ flex: 1 }}>{m.text}</span><span style={{ color: BSColors.darkGray, fontSize: 11 }}>{m.t}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={cardStyle} data-testid="iframe-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}><IconBadge icon={Frame} color={BSColors.infoDark} size={32} /><strong>Embedded iframe</strong></div>
          <p style={{ fontSize: 13, color: BSColors.darkGray, marginBottom: 12 }}>Switch into the frame, enter an amount and pay. The frame messages this page.</p>
          <iframe title="Embedded payment widget" data-testid="demo-iframe" srcDoc={IFRAME_DOC} sandbox="allow-scripts allow-forms" style={{ width: '100%', height: 170, border: `1px solid ${BSColors.mediumGray}`, borderRadius: 10, background: '#f8fafc' }} />
          {iframeMsg && <p data-testid="iframe-parent-result" style={{ fontSize: 13, fontWeight: 700, color: BSColors.successDark, marginTop: 8 }}>{iframeMsg}</p>}
        </div>
      </div>
    </div>
  )
}
