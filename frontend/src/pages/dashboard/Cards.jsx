import { CreditCard, Eye, EyeOff, Gauge, Plus, Snowflake, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Button, Field, Modal, PageHeader, Spinner } from '../../components/ui/ui'
import { cardStyle, inputStyle } from '../../constants/styles'
import { BSColors, CARD_THEMES, themeFor } from '../../constants/theme'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../lib/api'

const CARD_TYPES = [{ label: 'Visa', value: 'visa' }, { label: 'Mastercard', value: 'mastercard' }, { label: 'Amex', value: 'amex' }]
const NETWORK_NAMES = { visa: 'Visa', mastercard: 'Mastercard', amex: 'American Express', discover: 'Discover' }

function CardDisplay({ card }) {
    const [show, setShow] = useState(false)
    const theme = themeFor(card.color)
    const groups = card.number.split(' ')
    const lastFour = groups[groups.length - 1]
    return (
        <div data-testid="card-display" style={{ position: 'relative', overflow: 'hidden', background: theme.bg, color: theme.text, borderRadius: 18, padding: 24, maxWidth: 420, minHeight: 210, border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 12px 32px rgba(2,6,23,0.25)' }}>
            <div style={{ position: 'absolute', right: -40, top: -40, width: 160, height: 160, borderRadius: '50%', background: theme.circle }} />
            {card.frozen && (
                <div data-testid="card-frozen-overlay" style={{ position: 'absolute', inset: 0, background: 'rgba(15,23,42,0.6)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 2 }}>
                    <Snowflake size={28} color="white" /><div style={{ fontWeight: 700, marginTop: 4 }}>Card Frozen</div>
                </div>
            )}
            <div style={{ fontSize: 12, letterSpacing: 1, color: theme.label }}>{card.label.toUpperCase()}</div>
            <div style={{ fontSize: 20, fontWeight: 800, marginTop: 4 }}>{NETWORK_NAMES[card.cardType] || 'Card'}</div>
            <button type="button" data-testid="toggle-card-number" aria-label={show ? 'Hide card number' : 'Show card number'} onClick={() => setShow(!show)} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, margin: '26px 0', fontSize: 20, fontWeight: 700, letterSpacing: 2, fontFamily: 'inherit', padding: 0 }}>
                <span data-testid="card-number">{show ? groups.slice(0, -1).join('  ') : '****  ****  ****'} {lastFour}</span>
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div><div style={{ fontSize: 10, color: theme.label }}>CARD HOLDER</div><div style={{ fontWeight: 700, fontSize: 14 }}>{card.holder}</div></div>
                <div style={{ textAlign: 'right' }}><div style={{ fontSize: 10, color: theme.label }}>EXPIRES</div><div style={{ fontWeight: 700, fontSize: 14 }}>{card.expiry}</div></div>
            </div>
        </div>
    )
}

const formatExpiry = (v) => {
    const d = v.replace(/\D/g, '').slice(0, 4)
    return d.length >= 3 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}

export default function Cards() {
    const { user } = useAuth()
    const holderDefault = user?.fullName?.toUpperCase() || ''
    const [cards, setCards] = useState([])
    const [selected, setSelected] = useState(null)
    const [loading, setLoading] = useState(true)
    const [showCreate, setShowCreate] = useState(false)
    const [detail, setDetail] = useState(null)
    const [form, setForm] = useState({ label: '', holder: holderDefault, expiry: '', cardType: 'visa', color: 'slate' })
    const [formError, setFormError] = useState('')

    const load = () =>
        api.getCards()
            .then((r) => { setCards(r.cards || []); setSelected((s) => s || r.cards?.[0]?.id || null) })
            .catch((e) => toast.error(e.message))
            .finally(() => setLoading(false))
    useEffect(() => { load() }, [])

    const active = cards.find((c) => c.id === selected) || cards[0]
    const replace = (card) => setCards((cs) => cs.map((c) => (c.id === card.id ? card : c)))

    const toggleFreeze = async () => {
        try { const { card } = await api.updateCard(active.id, { frozen: !active.frozen }); replace(card); toast.success(card.frozen ? 'Card frozen' : 'Card unfrozen') }
        catch (e) { toast.error(e.message) }
    }

    const deleteCard = async () => {
        if (cards.length <= 1) { toast.error('You must have at least one card.'); return }
        if (!window.confirm(`Delete "${active.label}"?`)) return
        try {
            await api.deleteCard(active.id)
            const remaining = cards.filter((c) => c.id !== active.id)
            setCards(remaining); setSelected(remaining[0]?.id)
            toast.success('Card deleted')
        } catch (e) { toast.error(e.message) }
    }

    const createCard = async (e) => {
        e.preventDefault()
        if (!form.label.trim()) { setFormError('Please enter a card label.'); return }
        if (!/^\d{2}\/\d{2}$/.test(form.expiry)) { setFormError('Expiry must be MM/YY format.'); return }
        const number = Array.from({ length: 4 }, () => Math.floor(1000 + Math.random() * 9000).toString()).join(' ')
        try {
            const { card } = await api.createCard({ label: form.label.trim(), number, holder: (form.holder.trim() || holderDefault).toUpperCase(), expiry: form.expiry, color: form.color, cardType: form.cardType })
            setCards((cs) => [...cs, card]); setSelected(card.id); setShowCreate(false)
            setForm({ label: '', holder: holderDefault, expiry: '', cardType: 'visa', color: 'slate' }); setFormError('')
            toast.success('Card created')
        } catch (err) { setFormError(err.message) }
    }

    if (loading) return <Spinner />

    const actions = active && [
        { id: 'freeze', label: active.frozen ? 'Unfreeze' : 'Freeze', icon: Snowflake, onClick: toggleFreeze, color: active.frozen ? BSColors.primary : BSColors.darkGray },
        { id: 'details', label: 'Details', icon: Eye, onClick: () => setDetail('details'), color: BSColors.darkGray },
        { id: 'limits', label: 'Limits', icon: Gauge, onClick: () => setDetail('limits'), color: BSColors.darkGray },
        { id: 'delete', label: 'Delete', icon: Trash2, onClick: deleteCard, color: BSColors.errorDark },
    ]

    return (
        <div>
            <PageHeader title="My Cards" action={<Button data-testid="add-card-btn" onClick={() => setShowCreate(true)}><Plus size={16} /> New Card</Button>} />
            {!active ? <p>No cards yet.</p> : (
                <>
                    <CardDisplay card={active} />
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', margin: '16px 0' }}>
                        {cards.map((c) => (
                            <button key={c.id} data-testid={`card-chip-${c.id}`} onClick={() => setSelected(c.id)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px', borderRadius: 20, border: `1.5px solid ${active.id === c.id ? themeFor(c.color).bg : BSColors.mediumGray}`, background: active.id === c.id ? themeFor(c.color).bg : BSColors.surface, color: active.id === c.id ? 'white' : BSColors.textSecondary, fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'Urbanist,sans-serif' }}>
                                <CreditCard size={14} /> {c.label}
                            </button>
                        ))}
                    </div>
                    <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
                        {actions.map(({ id, label, icon: Icon, onClick, color }) => (
                            <button key={id} data-testid={`${id}-btn`} onClick={onClick} style={{ ...cardStyle, padding: '12px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, cursor: 'pointer', color, fontWeight: 600, fontSize: 13, fontFamily: 'Urbanist,sans-serif' }}>
                                <Icon size={20} /> {label}
                            </button>
                        ))}
                    </div>
                    <div style={{ ...cardStyle, maxWidth: 420 }}>
                        {[['Card Type', (NETWORK_NAMES[active.cardType] || active.cardType)], ['Daily Limit', '$5,000.00'], ['Monthly Limit', '$50,000.00']].map(([k, v]) => (
                            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: `1px solid ${BSColors.lightGray}`, fontSize: 14 }}><span style={{ color: BSColors.darkGray }}>{k}</span><strong>{v}</strong></div>
                        ))}
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', fontSize: 14 }}>
                            <span style={{ color: BSColors.darkGray }}>Status</span>
                            <strong data-testid="card-status" style={{ color: active.frozen ? BSColors.primary : BSColors.successDark }}>{active.frozen ? 'Frozen' : 'Active'}</strong>
                        </div>
                    </div>
                </>
            )}

            {detail === 'details' && (
                <Modal title="Card Details" testId="card-details-modal" onClose={() => setDetail(null)}>
                    <p>Number: {active.number}</p><p>Expiry: {active.expiry}</p><p>CVV: •••</p>
                    <Button variant="secondary" onClick={() => setDetail(null)} style={{ marginTop: 16, width: '100%' }}>Close</Button>
                </Modal>
            )}
            {detail === 'limits' && (
                <Modal title="Limits" testId="card-limits-modal" onClose={() => setDetail(null)}>
                    <p>Daily: $5,000</p><p>Monthly: $50,000</p>
                    <Button variant="secondary" onClick={() => setDetail(null)} style={{ marginTop: 16, width: '100%' }}>Close</Button>
                </Modal>
            )}

            {showCreate && (
                <Modal title="Create New Card" testId="create-card-modal" onClose={() => setShowCreate(false)}>
                    <form onSubmit={createCard} noValidate>
                        <Field label="Card Label"><input data-testid="card-label-input" style={inputStyle} placeholder="e.g. Travel Card" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} /></Field>
                        <Field label="Card Holder Name"><input data-testid="card-holder-input" style={{ ...inputStyle, textTransform: 'uppercase' }} placeholder="Name on card" value={form.holder} onChange={(e) => setForm({ ...form, holder: e.target.value })} /></Field>
                        <Field label="Expiry (MM/YY)"><input data-testid="card-expiry-input" style={inputStyle} placeholder="12/28" inputMode="numeric" maxLength={5} value={form.expiry} onChange={(e) => setForm({ ...form, expiry: formatExpiry(e.target.value) })} /></Field>
                        <Field label="Card Type">
                            <div style={{ display: 'flex', gap: 8 }}>
                                {CARD_TYPES.map((t) => (
                                    <button type="button" key={t.value} data-testid={`card-type-${t.value}`} onClick={() => setForm({ ...form, cardType: t.value })} style={{ flex: 1, padding: 9, borderRadius: 8, border: `1px solid ${form.cardType === t.value ? BSColors.primary : BSColors.mediumGray}`, background: form.cardType === t.value ? BSColors.primaryBg : BSColors.surface, color: form.cardType === t.value ? BSColors.primary : BSColors.textSecondary, fontWeight: 600, cursor: 'pointer', fontFamily: 'Urbanist,sans-serif' }}>{t.label}</button>
                                ))}
                            </div>
                        </Field>
                        <Field label="Card Color">
                            <div style={{ display: 'flex', gap: 10 }}>
                                {Object.entries(CARD_THEMES).map(([key, t]) => (
                                    <button type="button" key={key} aria-label={`Color ${key}`} data-testid={`card-color-${key}`} onClick={() => setForm({ ...form, color: key })} style={{ width: 32, height: 32, borderRadius: '50%', background: t.bg, border: form.color === key ? `3px solid ${BSColors.primaryLight}` : '3px solid transparent', cursor: 'pointer' }} />
                                ))}
                            </div>
                        </Field>
                        {formError && <p data-testid="card-form-error" role="alert" style={{ color: BSColors.errorDark, fontSize: 13, marginBottom: 10 }}>{formError}</p>}
                        <div style={{ display: 'flex', gap: 10 }}>
                            <Button type="button" variant="secondary" onClick={() => setShowCreate(false)} style={{ flex: 1 }}>Cancel</Button>
                            <Button type="submit" data-testid="create-card-submit" style={{ flex: 1 }}>Create Card</Button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    )
}
