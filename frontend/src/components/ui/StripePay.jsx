import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js'
import { loadStripe } from '@stripe/stripe-js'
import { useEffect, useMemo, useState } from 'react'
import { BSColors } from '../../constants/theme'
import { api } from '../../lib/api'
import { Button, Spinner } from './ui'

// Web counterpart of the app's Stripe PaymentSheet: creates a PaymentIntent on the server and
// shows the Stripe Payment Element. `onPaid(paymentIntentId)` runs once Stripe confirms the payment.

function PayForm({ onPaid, onError, label }) {
    const stripe = useStripe()
    const elements = useElements()
    const [busy, setBusy] = useState(false)

    const submit = async (e) => {
        e.preventDefault()
        if (!stripe || !elements) return
        setBusy(true)
        const { error, paymentIntent } = await stripe.confirmPayment({ elements, redirect: 'if_required' })
        setBusy(false)
        if (error) { onError(error.message); return }
        if (paymentIntent?.status === 'succeeded') onPaid(paymentIntent.id)
        else onError(`Payment not completed (${paymentIntent?.status || 'unknown'}).`)
    }

    return (
        <form onSubmit={submit} data-testid="stripe-form">
            <PaymentElement />
            <Button type="submit" data-testid="stripe-pay-btn" loading={busy} disabled={!stripe} style={{ width: '100%', marginTop: 16 }}>
                {busy ? 'Processing...' : label}
            </Button>
        </form>
    )
}

export default function StripePay({ amount, customerName, label = 'Pay now', onPaid, onError }) {
    const [clientSecret, setClientSecret] = useState(null)
    const [publishableKey, setPublishableKey] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let alive = true
        api.createPaymentIntent(amount, customerName)
            .then((r) => { if (alive) { setClientSecret(r.clientSecret); setPublishableKey(r.publishableKey || import.meta.env.VITE_STRIPE_PK) } })
            .catch((err) => onError(err.message || 'Could not connect to payment server.'))
            .finally(() => alive && setLoading(false))
        return () => { alive = false }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [amount, customerName])

    const stripePromise = useMemo(() => (publishableKey ? loadStripe(publishableKey) : null), [publishableKey])

    if (loading) return <Spinner />
    if (!clientSecret || !stripePromise) return <p style={{ color: BSColors.errorDark, fontSize: 13 }}>Payment form unavailable.</p>
    return (
        <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: 'stripe' } }}>
            <PayForm onPaid={onPaid} onError={onError} label={label} />
        </Elements>
    )
}
