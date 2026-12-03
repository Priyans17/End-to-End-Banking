import { CheckCircle2, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PasswordConfirmModal from '../../components/ui/PasswordConfirmModal'
import { Avatar, Button, EmptyState, Field, Modal, PageHeader, Spinner } from '../../components/ui/ui'
import { cardStyle, inputStyle } from '../../constants/styles'
import { BSColors, fmtMoney } from '../../constants/theme'
import { useBank } from '../../context/BankContext'
import { api } from '../../lib/api'
import { validateAmount } from '../../utils/validation'

const QUICK = [50, 100, 250, 500]

export default function Transfer() {
    const { balance, refresh, canAfford } = useBank()
    const [recipients, setRecipients] = useState([])
    const [loadingUsers, setLoadingUsers] = useState(true)
    const [selected, setSelected] = useState(null)
    const [amount, setAmount] = useState('')
    const [remarks, setRemarks] = useState('')
    const [error, setError] = useState('')
    const [showAuth, setShowAuth] = useState(false)
    const [done, setDone] = useState(null)

    useEffect(() => {
        api.getUsers().then((r) => setRecipients(r.users)).catch(() => { }).finally(() => setLoadingUsers(false))
    }, [])

    const recipient = recipients.find((r) => r.id === selected)

    const start = () => {
        if (!recipient) { setError('Please select a recipient.'); return }
        const amountError = validateAmount(amount)
        if (amountError) { setError(amountError); return }
        if (!canAfford(parseFloat(amount))) { setError(`Insufficient balance. Available: ${fmtMoney(balance)}`); return }
        setError('')
        setShowAuth(true)
    }

    const execute = async () => {
        setShowAuth(false)
        const amt = parseFloat(amount)
        try {
            const res = await api.transfer(recipient.name, amt, remarks || undefined, recipient.id)
            await refresh()
            setDone({ amount: amt.toFixed(2), name: recipient.name, ref: res.transaction.referenceId })
        } catch (err) {
            setError(err.message || 'Transaction could not be completed. Please try again.')
        }
    }

    const reset = () => { setDone(null); setSelected(null); setAmount(''); setRemarks('') }

    return (
        <div style={{ maxWidth: 640 }}>
            <PageHeader title="Transfer" subtitle={`Available balance: ${fmtMoney(balance)}`} action={<Link to="/dashboard/payment" data-testid="goto-card-payment" style={{ color: BSColors.primary, fontWeight: 600, fontSize: 14, textDecoration: 'none' }}>Pay by card instead →</Link>} />
            <div style={cardStyle}>
                <Field label="Send To">
                    {loadingUsers ? <Spinner size={24} /> : recipients.length === 0 ? (
                        <EmptyState icon={Users} title="No other users found" text="Invite friends to sign up!" />
                    ) : recipients.map((r) => (
                        <button key={r.id} type="button" data-testid={`recipient-${r.id}`} aria-pressed={selected === r.id} onClick={() => { setSelected(r.id); setError('') }}
                            style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: 12, marginBottom: 8, borderRadius: 10, cursor: 'pointer', textAlign: 'left', fontFamily: 'Urbanist,sans-serif', border: `1.5px solid ${selected === r.id ? BSColors.primary : BSColors.mediumGray}`, background: selected === r.id ? BSColors.primaryBg : 'white' }}>
                            <Avatar name={r.name} size={38} />
                            <div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: 14 }}>{r.name}</div><div style={{ fontSize: 12, color: BSColors.darkGray }}>{r.account}</div></div>
                            {selected === r.id && <CheckCircle2 size={20} color={BSColors.primary} />}
                        </button>
                    ))}
                </Field>
                <Field label="Amount">
                    <div style={{ display: 'flex', alignItems: 'center', border: `1px solid ${BSColors.mediumGray}`, borderRadius: 8, padding: '0 12px' }}>
                        <span style={{ fontSize: 20, fontWeight: 700, color: BSColors.darkGray }}>$</span>
                        <input data-testid="amount-input" aria-label="Amount" inputMode="decimal" placeholder="0.00" value={amount} onChange={(e) => { setAmount(e.target.value); setError('') }} style={{ ...inputStyle, border: 'none', fontSize: 22, fontWeight: 700 }} />
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                        {QUICK.map((q) => <button key={q} type="button" data-testid={`quick-amount-${q}`} onClick={() => { setAmount(String(q)); setError('') }} style={{ padding: '6px 14px', borderRadius: 16, border: `1px solid ${BSColors.mediumGray}`, background: 'white', cursor: 'pointer', fontWeight: 600, fontSize: 13, fontFamily: 'Urbanist,sans-serif' }}>${q}</button>)}
                    </div>
                </Field>
                <Field label="Remarks (optional)"><input data-testid="remarks-input" style={inputStyle} placeholder="What's it for?" value={remarks} onChange={(e) => setRemarks(e.target.value)} /></Field>
                {error && <p data-testid="send-error" role="alert" style={{ color: BSColors.errorDark, fontSize: 13, marginBottom: 12 }}>{error}</p>}
                <Button data-testid="send-btn" onClick={start} style={{ width: '100%' }}>Send Money</Button>
            </div>

            {showAuth && <PasswordConfirmModal amount={fmtMoney(parseFloat(amount))} description={`to ${recipient?.name}`} onSuccess={execute} onCancel={() => setShowAuth(false)} />}

            {done && (
                <Modal title="Transfer Successful" testId="transfer-success" onClose={reset}>
                    <div style={{ textAlign: 'center' }}>
                        <CheckCircle2 size={56} color={BSColors.successDark} />
                        <p style={{ fontSize: 26, fontWeight: 800, margin: '8px 0' }} data-testid="success-amount">{fmtMoney(done.amount)}</p>
                        <p style={{ color: BSColors.darkGray }}>sent to {done.name}</p>
                        <p style={{ fontSize: 12, color: BSColors.darkGray, marginTop: 6 }}>Ref: <span data-testid="success-ref">{done.ref}</span></p>
                    </div>
                    <Button data-testid="done-btn" onClick={reset} style={{ width: '100%', marginTop: 16 }}>Done</Button>
                </Modal>
            )}
        </div>
    )
}
