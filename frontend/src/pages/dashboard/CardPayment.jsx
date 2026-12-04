import { CheckCircle2, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import StripePay from '../../components/ui/StripePay'
import { Avatar, Button, EmptyState, Field, Modal, PageHeader, Spinner } from '../../components/ui/ui'
import { cardStyle, inputStyle } from '../../constants/styles'
import { BSColors, fmtMoney } from '../../constants/theme'
import { useBank } from '../../context/BankContext'
import { api } from '../../lib/api'
import { validateAmount } from '../../utils/validation'

// Card payment through Stripe — no password step, exactly like the app's Stripe flow.
export default function CardPayment() {
    const { balance, refresh, canAfford } = useBank()
    const [recipients, setRecipients] = useState([])
    const [loadingUsers, setLoadingUsers] = useState(true)
    const [selected, setSelected] = useState(null)
    const [amount, setAmount] = useState('')
    const [desc, setDesc] = useState('')
    const [error, setError] = useState('')
    const [ready, setReady] = useState(false)
    const [done, setDone] = useState(null)

    useEffect(() => {
        api.getUsers().then((r) => setRecipients(r.users)).catch(() => { }).finally(() => setLoadingUsers(false))
    }, [])

    const recipient = recipients.find((r) => r.id === selected)

    const prepare = () => {
        if (!recipient) { setError('Please select a recipient.'); return }
        const amountError = validateAmount(amount)
        if (amountError) { setError(amountError); return }
        if (parseFloat(amount) < 0.5) { setError('Minimum payment is $0.50'); return }
        if (!canAfford(parseFloat(amount))) { setError(`Insufficient balance. Available: ${fmtMoney(balance)}`); return }
        setError('')
        setReady(true)
    }

    const onPaid = async (paymentIntentId) => {
        const amt = parseFloat(amount)
        try {
            const v = await api.verifyPayment(paymentIntentId)
            if (!v.verified) throw new Error('Payment could not be verified.')
            await api.recordPayment(amt, desc || undefined)
            await refresh()
            setDone({ amount: amt, name: recipient.name })
            setReady(false)
        } catch (err) { setError(err.message); toast.error(err.message) }
    }

    const reset = () => { setDone(null); setSelected(null); setAmount(''); setDesc(''); setReady(false) }

    return (
        <div style={{ maxWidth: 640 }}>
            <PageHeader title="Card Payment" subtitle={`Available balance: ${fmtMoney(balance)}`} />
            <div style={cardStyle}>
                <Field label="Send To">
                    {loadingUsers ? <Spinner size={24} /> : recipients.length === 0 ? (
                        <EmptyState icon={Users} title="No other users found" />
                    ) : recipients.map((r) => (
                        <button key={r.id} type="button" data-testid={`recipient-${r.id}`} aria-pressed={selected === r.id} disabled={ready}
                            onClick={() => { setSelected(r.id); setError(''); setReady(false) }}
                            style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: 12, marginBottom: 8, borderRadius: 10, cursor: 'pointer', textAlign: 'left', fontFamily: 'Urbanist,sans-serif', border: `1.5px solid ${selected === r.id ? BSColors.primary : BSColors.mediumGray}`, background: selected === r.id ? BSColors.primaryBg : BSColors.surface }}>
                            <Avatar name={r.name} size={38} />
                            <div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: 14 }}>{r.name}</div><div style={{ fontSize: 12, color: BSColors.darkGray }}>{r.account}</div></div>
                        </button>
                    ))}
                </Field>
                <Field label="Amount">
                    <input data-testid="amount-input" aria-label="Amount" inputMode="decimal" placeholder="0.00" disabled={ready} value={amount} onChange={(e) => { setAmount(e.target.value); setError('') }} style={inputStyle} />
                </Field>
                <Field label="Description (optional)"><input data-testid="pay-desc-input" style={inputStyle} disabled={ready} placeholder="What's it for?" value={desc} onChange={(e) => setDesc(e.target.value)} /></Field>
                {error && <p data-testid="pay-error" role="alert" style={{ color: BSColors.errorDark, fontSize: 13, marginBottom: 12 }}>{error}</p>}
                {!ready ? (
                    <Button data-testid="prepare-payment-btn" onClick={prepare} style={{ width: '100%' }}>Continue to payment</Button>
                ) : (
                    <>
                        <StripePay amount={parseFloat(amount)} customerName={recipient?.name} label={`Pay ${fmtMoney(parseFloat(amount))}`} onPaid={onPaid} onError={(m) => setError(`Transaction could not be completed. ${m}`)} />
                        <Button variant="ghost" onClick={() => setReady(false)} style={{ width: '100%', marginTop: 8 }}>Change details</Button>
                    </>
                )}
            </div>
            {done && (
                <Modal title="Payment Successful!" testId="payment-success" onClose={reset}>
                    <div style={{ textAlign: 'center' }}>
                        <CheckCircle2 size={56} color={BSColors.successDark} />
                        <p style={{ marginTop: 10 }}>{fmtMoney(done.amount)} sent to {done.name} via card.</p>
                    </div>
                    <Button data-testid="done-btn" onClick={reset} style={{ width: '100%', marginTop: 16 }}>Done</Button>
                </Modal>
            )}
        </div>
    )
}
