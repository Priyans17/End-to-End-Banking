import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PasswordConfirmModal from '../../components/ui/PasswordConfirmModal'
import ProductArt from '../../components/ui/ProductArt'
import StripePay from '../../components/ui/StripePay'
import { productById } from '../../constants/products'
import { Button, EmptyState, Modal, PageHeader } from '../../components/ui/ui'
import { cardStyle } from '../../constants/styles'
import { BSColors, fmtMoney } from '../../constants/theme'
import { useBank } from '../../context/BankContext'
import { api } from '../../lib/api'

// Cart + checkout in one page: pay from the account balance (password re-entry, like the app's
// biometric step) or by card through Stripe (no extra step).
export default function CartPage() {
  const { cart, cartTotal, cartCount, setQty, removeFromCart, clearCart, balance, canAfford, refresh } = useBank()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [showAuth, setShowAuth] = useState(false)
  const [payTab, setPayTab] = useState('balance') // 'balance' | 'card' — card payment shows inline, not in a popup
  const [busy, setBusy] = useState(false)
  const [warning, setWarning] = useState(null)

  const items = cart.map(({ product, qty }) => ({ id: product.id, name: product.name, price: product.price, qty }))
  const description = `Shop: ${cart.map((i) => i.product.name).join(', ')}`

  const placeOrder = async () => {
    const { order } = await api.placeOrder(items, cartTotal, description)
    clearCart()
    refresh()
    navigate(`/dashboard/orders/${order.id}/receipt`)
  }

  const payWithBalance = () => {
    if (cartCount === 0) return
    if (!canAfford(cartTotal)) { setError(`Insufficient balance. Available: ${fmtMoney(balance)}`); return }
    setError(''); setShowAuth(true)
  }

  const executeBalance = async () => {
    setShowAuth(false); setBusy(true); setError('')
    try { await placeOrder() } catch (err) { setError(err.message || 'Checkout failed. Please try again.') } finally { setBusy(false) }
  }

  const onCardPaid = async () => {
    setPayTab('balance')
    try {
      await placeOrder()
    } catch {
      // The card was charged but the order could not be saved: record the payment so the money is accounted for.
      await api.recordPayment(cartTotal, description).catch(() => { })
      clearCart(); refresh()
      setWarning(`${fmtMoney(cartTotal)} was paid, but we could not create your order receipt. Please contact support with your payment confirmation.`)
    }
  }

  if (cartCount === 0 && !warning) {
    return (
      <div>
        <PageHeader title="Your Cart" />
        <div style={cardStyle}>
          <EmptyState icon={ShoppingBag} title="Your cart is empty" text="Add something from the shop." />
          <div style={{ textAlign: 'center' }}><Link to="/dashboard/shop" data-testid="continue-shopping" style={{ color: BSColors.primary, fontWeight: 700, textDecoration: 'none' }}>Browse the shop →</Link></div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 760 }}>
      <PageHeader title="Your Cart" subtitle={`${cartCount} item${cartCount === 1 ? '' : 's'}`} />
      <div style={{ ...cardStyle, marginBottom: 16 }}>
        {cart.map(({ product, qty }) => (
          <div key={product.id} data-testid={`cart-item-${product.id}`} style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 12, padding: '12px 0', borderBottom: `1px solid ${BSColors.lightGray}` }}>
            <Link to={`/dashboard/shop/${product.id}`} style={{ width: 64, flexShrink: 0 }}><ProductArt product={productById(product.id) || product} height={64} radius={12} iconSize={22} showBrand={false} /></Link>
            <div style={{ flex: '1 1 140px', minWidth: 0 }}>
              <div className="one-line" style={{ fontWeight: 700 }}>{product.name}</div>
              <div style={{ fontSize: 13, color: BSColors.darkGray }}>{fmtMoney(product.price, 0)} each</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button aria-label={`Decrease ${product.name}`} data-testid={`dec-${product.id}`} onClick={() => setQty(product.id, qty - 1)} style={{ width: 28, height: 28, borderRadius: 8, border: `1px solid ${BSColors.mediumGray}`, background: BSColors.surface, cursor: 'pointer' }}><Minus size={13} /></button>
              <span data-testid={`qty-${product.id}`} style={{ minWidth: 20, textAlign: 'center', fontWeight: 700 }}>{qty}</span>
              <button aria-label={`Increase ${product.name}`} data-testid={`inc-${product.id}`} onClick={() => setQty(product.id, qty + 1)} style={{ width: 28, height: 28, borderRadius: 8, border: `1px solid ${BSColors.mediumGray}`, background: BSColors.surface, cursor: 'pointer' }}><Plus size={13} /></button>
            </div>
            <div className="cart-line-total" style={{ width: 80, textAlign: 'right', fontWeight: 800 }}>{fmtMoney(product.price * qty, 0)}</div>
            <button aria-label={`Remove ${product.name}`} data-testid={`remove-${product.id}`} onClick={() => removeFromCart(product.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: BSColors.errorDark }}><Trash2 size={17} /></button>
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 14, fontSize: 18, fontWeight: 800 }}>
          <span>Total</span><span data-testid="cart-total">{fmtMoney(cartTotal)}</span>
        </div>
      </div>

      {error && <p data-testid="checkout-error" role="alert" style={{ color: BSColors.errorDark, fontSize: 13, marginBottom: 12 }}>{error}</p>}
      <div style={cardStyle}>
        <div role="tablist" aria-label="Payment method" style={{ display: 'flex', gap: 4, borderBottom: `1px solid ${BSColors.mediumGray}`, marginBottom: 16 }}>
          {[['balance', 'Pay from balance', 'pay-balance-tab'], ['card', 'Pay by card', 'pay-card-tab']].map(([id, label, testId]) => (
            <button key={id} type="button" role="tab" aria-selected={payTab === id} data-testid={testId} disabled={busy}
              onClick={() => { setError(''); setPayTab(id) }}
              style={{ padding: '10px 16px', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Urbanist,sans-serif', fontSize: 14, fontWeight: 700, color: payTab === id ? BSColors.primary : BSColors.darkGray, borderBottom: `2px solid ${payTab === id ? BSColors.primary : 'transparent'}`, marginBottom: -1 }}>
              {label}
            </button>
          ))}
        </div>
        {payTab === 'balance' ? (
          <Button data-testid="pay-balance-btn" loading={busy} onClick={payWithBalance} style={{ width: '100%' }}>Pay {fmtMoney(cartTotal)} from balance</Button>
        ) : (
          <div data-testid="card-checkout-panel">
            <StripePay amount={cartTotal} customerName="Shop Customer" label={`Pay ${fmtMoney(cartTotal)}`} onPaid={onCardPaid} onError={setError} />
          </div>
        )}
      </div>

      {showAuth && <PasswordConfirmModal amount={fmtMoney(cartTotal)} description="Shop order" onSuccess={executeBalance} onCancel={() => setShowAuth(false)} />}
      {warning && (
        <Modal title="Payment received" testId="payment-warning" onClose={() => { setWarning(null); navigate('/dashboard/shop') }}>
          <div style={{ textAlign: 'center' }}><CheckCircle2 size={44} color={BSColors.warningDark} /><p style={{ marginTop: 10 }}>{warning}</p></div>
          <Button onClick={() => { setWarning(null); navigate('/dashboard/shop') }} style={{ width: '100%', marginTop: 16 }}>OK</Button>
        </Modal>
      )}
    </div>
  )
}
