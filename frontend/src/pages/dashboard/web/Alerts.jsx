import { AlertTriangle, Bell, CheckCircle2, Info, Loader2, MessageSquare, PanelBottom, Printer, ShieldAlert, Trash2, XCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Badge, Button, IconBadge, Modal, PageHeader } from '../../../components/ui/ui'
import { cardStyle } from '../../../constants/styles'
import { BSColors } from '../../../constants/theme'

const stamp = () => new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })

function Group({ title, desc, children }) {
    return (
        <div style={cardStyle}>
            <div style={{ fontWeight: 800, fontSize: 15 }}>{title}</div>
            <p style={{ fontSize: 13, color: BSColors.darkGray, marginBottom: 14 }}>{desc}</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 8 }}>{children}</div>
        </div>
    )
}

function Action({ icon: Icon, label, color, onClick, testId }) {
    return (
        <button type="button" data-testid={testId} onClick={onClick} className="hover-lift"
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '11px 12px', borderRadius: 10, border: `1px solid ${BSColors.mediumGray}`, background: BSColors.surface, color: BSColors.textPrimary, cursor: 'pointer', fontFamily: 'Urbanist,sans-serif', fontWeight: 700, fontSize: 13, textAlign: 'left' }}>
            <Icon size={16} color={color} style={{ flexShrink: 0 }} /> <span className="one-line">{label}</span>
        </button>
    )
}

export default function Alerts() {
    const [log, setLog] = useState([])
    const [modal, setModal] = useState(null) // 'confirm' | 'delete' | 'sheet' | 'session'
    const [banner, setBanner] = useState(null)
    const [guard, setGuard] = useState(false)
    const [countdown, setCountdown] = useState(30)

    const record = (what, result) => setLog((l) => [{ t: stamp(), what, result }, ...l].slice(0, 10))

    // "Leave site?" browser dialog when the guard is on.
    useEffect(() => {
        if (!guard) return
        const h = (e) => { e.preventDefault(); e.returnValue = '' }
        window.addEventListener('beforeunload', h)
        return () => window.removeEventListener('beforeunload', h)
    }, [guard])

    // Session-timeout countdown modal.
    useEffect(() => {
        if (modal !== 'session') return
        const t = setInterval(() => setCountdown((c) => (c <= 1 ? (clearInterval(t), 0) : c - 1)), 1000)
        return () => clearInterval(t)
    }, [modal])

    const nativeAlert = () => { window.alert('Your session will expire in 5 minutes.'); record('Native alert', 'Dismissed') }
    const nativeConfirm = () => { const r = window.confirm('Do you want to cancel this scheduled payment?'); record('Native confirm', r ? 'OK' : 'Cancel'); toast(r ? 'You chose OK' : 'You chose Cancel') }
    const nativePrompt = () => { const r = window.prompt('Enter a nickname for this payee:', 'Rent'); record('Native prompt', r === null ? 'Cancelled' : `“${r}”`); if (r) toast.success(`Saved nickname “${r}”`) }

    const promiseToast = () => {
        const p = new Promise((res, rej) => setTimeout(() => (Math.random() > 0.3 ? res() : rej()), 1800))
        toast.promise(p, { loading: 'Processing payment...', success: 'Payment approved', error: 'Payment declined' })
        p.then(() => record('Promise toast', 'Success')).catch(() => record('Promise toast', 'Error'))
    }
    const undoToast = () => {
        record('Undo toast', 'Shown')
        toast((t) => (
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                Payee deleted
                <button data-testid="toast-undo" onClick={() => { toast.dismiss(t.id); toast.success('Restored'); record('Undo toast', 'Undo clicked') }} style={{ border: 'none', background: '#1e3a8a', color: '#fff', borderRadius: 6, padding: '4px 10px', fontWeight: 700, cursor: 'pointer' }}>Undo</button>
            </span>
        ), { duration: 5000 })
    }

    return (
        <div>
            <PageHeader title="Alerts & Dialogs" subtitle="Native browser dialogs, toasts, modals and banners — each result is logged below" />

            {banner && (
                <div data-testid={`banner-${banner}`} role="status" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 12, marginBottom: 16, fontSize: 14, fontWeight: 600,
                    background: banner === 'info' ? BSColors.infoBg : banner === 'warning' ? BSColors.warningBg : BSColors.errorBg,
                    color: banner === 'info' ? BSColors.infoDark : banner === 'warning' ? BSColors.warningDark : BSColors.errorDark }}>
                    {banner === 'info' ? <Info size={18} /> : banner === 'warning' ? <AlertTriangle size={18} /> : <ShieldAlert size={18} />}
                    <span style={{ flex: 1 }}>{banner === 'info' ? 'Scheduled maintenance on Sunday, 02:00–04:00.' : banner === 'warning' ? 'Your card expires next month. Order a replacement.' : 'Unusual sign-in detected from a new device.'}</span>
                    <button data-testid="banner-close" aria-label="Dismiss banner" onClick={() => setBanner(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', display: 'flex' }}><XCircle size={18} /></button>
                </div>
            )}

            <div className="info-grid">
                <Group title="Native browser dialogs" desc="Blocking dialogs drawn by the browser itself (alert, confirm, prompt).">
                    <Action testId="native-alert" icon={Bell} color={BSColors.warningDark} label="Alert" onClick={nativeAlert} />
                    <Action testId="native-confirm" icon={MessageSquare} color={BSColors.primary} label="Confirm" onClick={nativeConfirm} />
                    <Action testId="native-prompt" icon={MessageSquare} color={BSColors.purple} label="Prompt" onClick={nativePrompt} />
                    <Action testId="native-print" icon={Printer} color={BSColors.textSecondary} label="Print dialog" onClick={() => { record('Print dialog', 'Opened'); window.print() }} />
                </Group>

                <Group title="Toast notifications" desc="Non-blocking messages that disappear on their own.">
                    <Action testId="toast-success" icon={CheckCircle2} color={BSColors.successDark} label="Success" onClick={() => { toast.success('Transfer completed'); record('Success toast', 'Shown') }} />
                    <Action testId="toast-error" icon={XCircle} color={BSColors.errorDark} label="Error" onClick={() => { toast.error('Card declined. Try another card.'); record('Error toast', 'Shown') }} />
                    <Action testId="toast-loading" icon={Loader2} color={BSColors.darkGray} label="Loading" onClick={() => { const t = toast.loading('Syncing...'); setTimeout(() => { toast.success('Synced', { id: t }) }, 2000); record('Loading toast', 'Shown') }} />
                    <Action testId="toast-promise" icon={Loader2} color={BSColors.primary} label="Async result" onClick={promiseToast} />
                    <Action testId="toast-undo-trigger" icon={Trash2} color={BSColors.errorDark} label="With undo" onClick={undoToast} />
                </Group>

                <Group title="In-app modals" desc="Custom dialogs: focusable, close with Esc or the backdrop.">
                    <Action testId="modal-confirm" icon={CheckCircle2} color={BSColors.primary} label="Confirm payment" onClick={() => setModal('confirm')} />
                    <Action testId="modal-delete" icon={Trash2} color={BSColors.errorDark} label="Destructive" onClick={() => setModal('delete')} />
                    <Action testId="modal-sheet" icon={PanelBottom} color={BSColors.purple} label="Bottom sheet" onClick={() => setModal('sheet')} />
                    <Action testId="modal-session" icon={AlertTriangle} color={BSColors.warningDark} label="Session timeout" onClick={() => { setCountdown(30); setModal('session') }} />
                </Group>

                <Group title="Banners & page guards" desc="Inline banners and the browser's “Leave site?” guard.">
                    <Action testId="banner-info-btn" icon={Info} color={BSColors.infoDark} label="Info banner" onClick={() => { setBanner('info'); record('Banner', 'Info') }} />
                    <Action testId="banner-warning-btn" icon={AlertTriangle} color={BSColors.warningDark} label="Warning banner" onClick={() => { setBanner('warning'); record('Banner', 'Warning') }} />
                    <Action testId="banner-error-btn" icon={ShieldAlert} color={BSColors.errorDark} label="Security banner" onClick={() => { setBanner('error'); record('Banner', 'Security') }} />
                    <Action testId="leave-guard" icon={ShieldAlert} color={guard ? BSColors.successDark : BSColors.darkGray} label={guard ? 'Leave guard: ON' : 'Leave guard: OFF'} onClick={() => { setGuard(!guard); record('Leave guard', !guard ? 'Enabled' : 'Disabled'); toast(!guard ? 'Reload or close the tab to see the dialog' : 'Leave guard disabled') }} />
                </Group>
            </div>

            <div style={{ ...cardStyle, marginTop: 16 }} data-testid="dialog-log">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}><IconBadge icon={MessageSquare} color={BSColors.primary} size={32} /><strong>Result log</strong></div>
                {log.length === 0 ? <p style={{ fontSize: 13, color: BSColors.darkGray }}>Trigger any dialog above — its result appears here.</p> : log.map((e, i) => (
                    <div key={i} data-testid={i === 0 ? 'dialog-last-result' : undefined} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '8px 0', borderBottom: i < log.length - 1 ? `1px solid ${BSColors.lightGray}` : 'none', fontSize: 13 }}>
                        <span style={{ color: BSColors.darkGray, fontVariantNumeric: 'tabular-nums' }}>{e.t}</span>
                        <span className="one-line" style={{ flex: 1 }}>{e.what}</span>
                        <Badge tone="neutral">{e.result}</Badge>
                    </div>
                ))}
            </div>

            {modal === 'confirm' && (
                <Modal title="Confirm payment" testId="custom-modal" onClose={() => { setModal(null); record('Confirm modal', 'Closed') }}
                    footer={<>
                        <Button variant="secondary" data-testid="custom-modal-cancel" onClick={() => { setModal(null); record('Confirm modal', 'Cancelled') }} style={{ flex: 1 }}>Cancel</Button>
                        <Button data-testid="custom-modal-confirm" onClick={() => { setModal(null); toast.success('Payment confirmed'); record('Confirm modal', 'Confirmed') }} style={{ flex: 1 }}>Pay $120.00</Button>
                    </>}>
                    <p style={{ fontSize: 14, color: BSColors.textSecondary }}>Pay <strong>$120.00</strong> to <strong>City Power & Light</strong> from your checking account?</p>
                </Modal>
            )}
            {modal === 'delete' && (
                <Modal title="Delete payee?" testId="delete-modal" onClose={() => setModal(null)}
                    footer={<>
                        <Button variant="secondary" data-testid="delete-modal-cancel" onClick={() => { setModal(null); record('Destructive modal', 'Kept') }} style={{ flex: 1 }}>Keep</Button>
                        <Button variant="danger" data-testid="delete-modal-confirm" onClick={() => { setModal(null); toast.success('Payee deleted'); record('Destructive modal', 'Deleted') }} style={{ flex: 1 }}>Delete</Button>
                    </>}>
                    <p style={{ fontSize: 14, color: BSColors.textSecondary }}>“Alex Johnson” will be removed from your saved payees. This can’t be undone.</p>
                </Modal>
            )}
            {modal === 'session' && (
                <Modal title="Are you still there?" testId="session-modal" onClose={() => setModal(null)}
                    footer={<>
                        <Button variant="secondary" data-testid="session-signout" onClick={() => { setModal(null); record('Session modal', 'Sign out chosen') }} style={{ flex: 1 }}>Sign out</Button>
                        <Button data-testid="session-stay" onClick={() => { setModal(null); toast.success('Session extended'); record('Session modal', 'Stayed signed in') }} style={{ flex: 1 }}>Stay signed in</Button>
                    </>}>
                    <p style={{ fontSize: 14, color: BSColors.textSecondary }}>For your security you’ll be signed out in <strong data-testid="session-countdown">{countdown}s</strong>.</p>
                </Modal>
            )}
            {modal === 'sheet' && (
                <div onClick={() => setModal(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(2,6,23,0.55)', zIndex: 200, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                    <div data-testid="bottom-sheet" role="dialog" aria-label="Choose an action" onClick={(e) => e.stopPropagation()} style={{ background: BSColors.surface, color: BSColors.textPrimary, width: '100%', maxWidth: 520, borderRadius: '18px 18px 0 0', padding: '10px 16px 24px', animation: 'pageFade .25s ease-out' }}>
                        <div style={{ width: 40, height: 4, borderRadius: 2, background: BSColors.mediumGray, margin: '0 auto 14px' }} />
                        <div style={{ fontWeight: 800, marginBottom: 8 }}>Choose an action</div>
                        {['Send money', 'Request money', 'Split a bill', 'Pay a bill'].map((a) => (
                            <button key={a} data-testid={`sheet-${a.toLowerCase().replace(/\s+/g, '-')}`} className="row-hover" onClick={() => { setModal(null); toast(a); record('Bottom sheet', a) }}
                                style={{ display: 'block', width: '100%', textAlign: 'left', padding: '14px 8px', border: 'none', borderBottom: `1px solid ${BSColors.lightGray}`, background: 'transparent', color: BSColors.textPrimary, fontSize: 15, fontWeight: 600, fontFamily: 'Urbanist,sans-serif' }}>{a}</button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
