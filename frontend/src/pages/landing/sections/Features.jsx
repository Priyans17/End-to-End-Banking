
import { CreditCard, Globe, Landmark, Lock, MessageCircle, ShoppingBag, Wifi, Zap } from 'lucide-react'

const features = [
  { icon: Landmark, title: 'Core Banking', desc: 'Real-time balance, transfers, and a searchable transaction history you can export.', color: '#3b82f6' },
  { icon: CreditCard, title: 'Cards', desc: 'View, freeze, create and delete your cards, with your card number hidden until you choose to show it.', color: '#6366f1' },
  { icon: ShoppingBag, title: 'Shop', desc: 'Browse premium watches, wallets and specs, pay from your balance or by card, and download your receipt.', color: '#10b981' },
  { icon: MessageCircle, title: 'Chat', desc: 'Message other customers directly from your dashboard.', color: '#f59e0b' },
  { icon: Lock, title: 'Bank-Grade Security', desc: 'Password re-confirmation on every transfer keeps your money safe.', color: '#ef4444' },
  { icon: Zap, title: 'Instant Payments', desc: 'Send money to other customers instantly, confirmed with your password, or pay by card through Stripe.', color: '#8b5cf6' },
  { icon: Globe, title: 'Region & Currency', desc: 'See your detected region, currency, calling code and timezone at a glance.', color: '#0ea5e9' },
  { icon: Wifi, title: 'Network Check', desc: 'Check your connection quality before you make a payment.', color: '#14b8a6' },
]

export default function Features() {
  return (
    <section id="features" style={{ padding: '80px 24px', background: 'var(--bs-surface)' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 52 }}>
          <h2 style={{ fontSize: 'clamp(24px,3.5vw,40px)', fontWeight: 800, color: 'var(--bs-text)', letterSpacing: '-0.5px', marginBottom: 12 }}>
            Everything you need to manage your finances
          </h2>
          <p style={{ fontSize: 16, color: 'var(--bs-muted)', maxWidth: 500, margin: '0 auto' }}>
            A complete suite of financial tools designed for individuals and businesses worldwide.
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 20 }}>
          {features.map(({ icon: Icon, title, desc, color }) => (
            <div key={title} style={{ padding: 24, borderRadius: 10, border: '1px solid var(--bs-border)', background: 'var(--bs-surface-alt)', transition: 'box-shadow 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.07)'}
              onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}>
              <div style={{ width: 40, height: 40, background: `color-mix(in srgb, ${color} 14%, transparent)`, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
                <Icon size={20} color={color} />
              </div>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--bs-text)', marginBottom: 6 }}>{title}</h3>
              <p style={{ fontSize: 13, color: 'var(--bs-muted)', lineHeight: 1.6 }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
