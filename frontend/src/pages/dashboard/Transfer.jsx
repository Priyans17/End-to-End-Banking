import { ArrowRight, CheckCircle2, CreditCard, Download, Search, Send, ShieldCheck, Users } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { Link, useSearchParams } from 'react-router-dom'
import PasswordConfirmModal from '../../components/ui/PasswordConfirmModal'
import { Avatar, Button, EmptyState, Field, Modal, PageHeader, Spinner } from '../../components/ui/ui'
import { cardStyle, chipStyle, inputStyle } from '../../constants/styles'
import { BSColors, fmtMoney } from '../../constants/theme'
import { useAuth } from '../../context/AuthContext'
import { useBank } from '../../context/BankContext'
import { api } from '../../lib/api'
import { transactionReceiptPdf } from '../../lib/pdf'
import { validateAmount } from '../../utils/validation'

const QUICK = [50, 100, 250, 500, 1000]
const MAX_NOTE = 60

export default function Transfer() {
    const { user } = useAuth()
    const [params] = useSearchParams()
    const preselect = params.get('to')
    const { balance, refresh, canAfford } = useBank()
    const [recipients, setRecipients] = useState([])
    const [loadingUsers, setLoadingUsers] = useState(true)
    const [query, setQuery] = useState('')
    const [selected, setSelected] = useState(null)
    const [amount, setAmount] = useState('')
    const [remarks, setRemarks] = useState('')
    const [error, setError] = useState('')
    const [showAuth, setShowAuth] = useState(false)
    const [sending, setSending] = useState(false)
    const [done, setDone] = useState(null)

    useEffect(() => {
        api.getUsers().then((r) => {
            const list = r.users || []
            setRecipients(list)
            // Pre-select a recipient passed as ?to=<id> (e.g. from Chat's “Send money”).
            if (preselect && list.some((u) => String(u.id) === preselect)) setSelected(list.find((u) => String(u.id) === preselect).id)
        }).catch(() => { }).finally(() => setLoadingUsers(false))
    }, [preselect])

    const recipient = recipients.find((r) => r.id === selected)
    const visible = useMemo(() => {
        const q = query.trim().toLowerCase()
        return q ? recipients.filter((r) => `${r.name} ${r.account || ''} ${r.email || ''}`.toLowerCase().includes(q)) : recipients
    }, [recipients, query])

    const amt = parseFloat(amount) || 0
    const after = balance - amt

    const onAmount = (v) => {
        // Digits and one decimal point, max two decimals.
        const clean = v.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1')
        const [i, d] = clean.split('.')
        setAmount(d !== undefined ? `${i}.${d.slice(0, 2)}` : i)
        setError('')
    }

    const start = () => {
        if (!recipient) { setError('Please select a recipient.'); return }
        const amountError = validateAmount(amount)
        if (amountError) { setError(amountError); return }
        if (!canAfford(amt)) { setError(`Insufficient balance. Available: ${fmtMoney(balance)}`); return }
        setError('')
        setShowAuth(true)
    }

    const execute = async () => {
        setShowAuth(false); setSending(true)
        try {
            const res = await api.transfer(recipient.name, amt, remarks || undefined, recipient.id)
            await refresh()
            setDone({ amount: amt, name: recipient.name, ref: res.transaction?.referenceId, tx: res.transaction })
        } catch (err) {
            setError(err.message || 'Transaction could not be completed. Please try again.')
        } finally { setSending(false) }
    }

    const reset = () => { setDone(null); setSelected(null); setAmount(''); setRemarks(''); setQuery('') }

    return (
        <div>
            <PageHeader title="Transfer" subtitle={`Available balance: ${fmtMoney(balance)}`}
                action={<Link to="/dashboard/payment" data-testid="goto-card-payment" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: BSColors.primary, fontWeight: 700, fontSize: 14, textDecoration: 'none', padding: '10px 0' }}><CreditCard size={15} /> Pay by card instead</Link>} />

            <div className="transfer-grid">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
                    {/* Step 1: recipient */}
                    <div style={cardStyle}>
                        <StepTitle n={1} title="Choose recipient" />
                        <div style={{ position: 'relative', marginBottom: 10 }}>
                            <Search size={15} color={BSColors.darkGray} style={{ position: 'absolute', left: 12, top: 12 }} />
                            <input data-testid="recipient-search" aria-label="Search recipients" placeholder="Search by name or account" value={query} onChange={(e) => setQuery(e.target.value)} style={{ ...inputStyle, paddingLeft: 34 }} />
                        </div>
                        {loadingUsers ? <Spinner rows={3} /> : recipients.length === 0 ? (
                            <EmptyState icon={Users} title="No other users found" text="Invite friends to sign up!" />
                        ) : visible.length === 0 ? (
                            <p style={{ textAlign: 'center', color: BSColors.darkGray, fontSize: 13, padding: 16 }}>No recipients match “{query}”.</p>
                        ) : (
                            <div data-testid="recipient-list" style={{ maxHeight: 300, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6, paddingRight: 2 }}>
                                {visible.map((r) => {
                                    const on = selected === r.id
                                    return (
                                        <button key={r.id} type="button" data-testid={`recipient-${r.id}`} aria-pressed={on} onClick={() => { setSelected(r.id); setError('') }}
                                            style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: '10px 12px', borderRadius: 12, cursor: 'pointer', textAlign: 'left', fontFamily: 'Urbanist,sans-serif', color: BSColors.textPrimary, border: `1.5px solid ${on ? BSColors.primary : BSColors.mediumGray}`, background: on ? BSColors.primaryBg : BSColors.surface }}>
                                            <Avatar name={r.name} size={38} />
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div className="one-line" title={r.name} style={{ fontWeight: 700, fontSize: 14 }}>{r.name}</div>
                                                <div className="one-line" style={{ fontSize: 12, color: BSColors.darkGray }}>{r.account}</div>
                                            </div>
                                            {on && <CheckCircle2 size={20} color={BSColors.primary} style={{ flexShrink: 0 }} />}
                                        </button>
                                    )
                                })}
                            </div>
                        )}
                    </div>

                    {/* Step 2: amount */}
                    <div style={cardStyle}>
                        <StepTitle n={2} title="Enter amount" />
                        <div style={{ display: 'flex', alignItems: 'center', border: `1.5px solid ${error && !amt ? BSColors.errorDark : BSColors.mediumGray}`, borderRadius: 12, padding: '4px 14px', background: BSColors.surface }}>
                            <span style={{ fontSize: 24, fontWeight: 800, color: BSColors.darkGray }}>$</span>
                            <input data-testid="amount-input" aria-label="Amount" inputMode="decimal" placeholder="0.00" value={amount} onChange={(e) => onAmount(e.target.value)} style={{ ...inputStyle, border: 'none', fontSize: 26, fontWeight: 800, background: 'transparent', padding: '8px 8px' }} />
                        </div>
                        <div className="chip-row" style={{ display: 'flex', gap: 8, marginTop: 10, overflowX: 'auto', paddingBottom: 2 }}>
                            {QUICK.map((q) => <button key={q} type="button" data-testid={`quick-amount-${q}`} onClick={() => { setAmount(String(q)); setError('') }} style={chipStyle(amt === q)}>${q.toLocaleString()}</button>)}
                        </div>
                        <div style={{ marginTop: 16 }}>
                            <Field label="Remarks (optional)" htmlFor="remarks-input" hint={`${remarks.length}/${MAX_NOTE}`}>
                                <input id="remarks-input" data-testid="remarks-input" maxLength={MAX_NOTE} style={inputStyle} placeholder="e.g. Dinner split, rent" value={remarks} onChange={(e) => setRemarks(e.target.value)} />
                            </Field>
                        </div>
                    </div>
                </div>

                {/* Summary */}
                <div style={{ ...cardStyle, position: 'sticky', top: 84 }} data-testid="transfer-summary">
                    <StepTitle n={3} title="Review & send" />
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12, background: BSColors.surfaceAlt, border: `1px solid ${BSColors.lightGray}`, marginBottom: 14 }}>
                        <Avatar name={user?.fullName} url={user?.avatarUrl} size={34} />
                        <ArrowRight size={16} color={BSColors.darkGray} style={{ flexShrink: 0 }} />
                        {recipient ? <Avatar name={recipient.name} size={34} /> : <div style={{ width: 34, height: 34, borderRadius: '50%', border: `2px dashed ${BSColors.mediumGray}`, flexShrink: 0 }} />}
                        <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 12, color: BSColors.darkGray }}>Sending to</div>
                            <div className="one-line" data-testid="summary-recipient" style={{ fontWeight: 700 }}>{recipient?.name || 'Select a recipient'}</div>
                        </div>
                    </div>
                    {[['Amount', fmtMoney(amt), 'summary-amount'], ['Transfer fee', 'Free', 'summary-fee'], ['Balance after', fmtMoney(after), 'summary-after']].map(([k, v, id]) => (
                        <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: 14 }}>
                            <span style={{ color: BSColors.darkGray }}>{k}</span>
                            <strong data-testid={id} style={{ color: id === 'summary-after' && after < 0 ? BSColors.errorDark : id === 'summary-fee' ? BSColors.successDark : undefined }}>{v}</strong>
                        </div>
                    ))}
                    <div style={{ borderTop: `1px solid ${BSColors.lightGray}`, margin: '6px 0 14px' }} />
                    {error && <p data-testid="send-error" role="alert" style={{ color: BSColors.errorDark, background: BSColors.errorBg, border: `1px solid ${BSColors.errorBorder}`, borderRadius: 8, padding: '8px 10px', fontSize: 13, marginBottom: 12 }}>{error}</p>}
                    <Button data-testid="send-btn" size="lg" loading={sending} onClick={start} style={{ width: '100%' }}><Send size={16} /> {sending ? 'Sending...' : amt > 0 ? `Send ${fmtMoney(amt)}` : 'Send Money'}</Button>
                    <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 12, color: BSColors.darkGray, marginTop: 10 }}><ShieldCheck size={13} /> Protected by password confirmation</p>
                </div>
            </div>

            {showAuth && <PasswordConfirmModal amount={fmtMoney(amt)} description={`to ${recipient?.name}`} onSuccess={execute} onCancel={() => setShowAuth(false)} />}

            {done && (
                <Modal title="Transfer Successful" testId="transfer-success" onClose={reset}
                    footer={<>
                        {done.tx && <Button variant="secondary" data-testid="success-receipt" onClick={() => { transactionReceiptPdf(done.tx, user); toast.success('Receipt downloaded') }} style={{ flex: 1 }}><Download size={15} /> Receipt</Button>}
                        <Button data-testid="done-btn" onClick={reset} style={{ flex: 1 }}>Done</Button>
                    </>}>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ width: 72, height: 72, borderRadius: '50%', background: BSColors.successBg, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
                            <CheckCircle2 size={40} color={BSColors.successDark} />
                        </div>
                        <p style={{ fontSize: 28, fontWeight: 800, margin: '4px 0' }} data-testid="success-amount">{fmtMoney(done.amount)}</p>
                        <p className="one-line" style={{ color: BSColors.darkGray }}>sent to <strong style={{ color: BSColors.textPrimary }}>{done.name}</strong></p>
                        <p style={{ fontSize: 12, color: BSColors.darkGray, marginTop: 8 }}>Ref: <span data-testid="success-ref" style={{ fontFamily: 'ui-monospace, Menlo, monospace' }}>{done.ref}</span></p>
                    </div>
                </Modal>
            )}
        </div>
    )
}

function StepTitle({ n, title }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <span style={{ width: 24, height: 24, borderRadius: '50%', background: BSColors.primaryBg, color: BSColors.primary, fontSize: 12, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{n}</span>
            <span style={{ fontWeight: 800, fontSize: 15 }}>{title}</span>
        </div>
    )
}
