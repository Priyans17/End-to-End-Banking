
import { ChevronDown } from 'lucide-react'
import { useState } from 'react'

const faqs = [
  { q: 'Is BStack Bank available internationally?', a: 'This is a demo banking platform. You can see your detected region and currency from the Region page.' },
  { q: 'How is my data protected?', a: 'Passwords are hashed, sessions use signed tokens, and every transfer asks you to confirm your password.' },
  { q: 'What payment methods are supported?', a: 'You can pay from your account balance, or by card through Stripe.' },
  { q: 'Is my data shared with the mobile app?', a: 'Yes. The website and the mobile app use the same account, so your balance, cards, orders and messages are the same on both.' },
  { q: 'How much money do I start with?', a: 'New accounts start with a $50,000 demo balance, a default card and a welcome transaction.' },
]

export default function FAQ() {
  const [open, setOpen] = useState(null)
  return (
    <section id="faq" style={{ padding: '80px 24px', background: 'white' }}>
      <div style={{ maxWidth: 680, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 52 }}>
          <h2 style={{ fontSize: 'clamp(24px,3.5vw,40px)', fontWeight: 800, color: '#111827', letterSpacing: '-0.5px', marginBottom: 12 }}>Frequently Asked Questions</h2>
          <p style={{ fontSize: 16, color: '#6b7280' }}>Everything you need to know about BStack Bank</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {faqs.map((faq, i) => (
            <div key={i} style={{ border: '1px solid #e5e7eb', borderRadius: 8, overflow: 'hidden' }}>
              <button onClick={() => setOpen(open === i ? null : i)} style={{ width: '100%', padding: '16px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: open === i ? '#f9fafb' : 'white', border: 'none', cursor: 'pointer', fontFamily: 'Urbanist,sans-serif', fontSize: 14, fontWeight: 600, color: '#111827', textAlign: 'left' }}>
                {faq.q}
                <ChevronDown size={16} color="#6b7280" style={{ transform: open === i ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', flexShrink: 0 }} />
              </button>
              {open === i && <div style={{ padding: '0 18px 16px', fontSize: 14, color: '#6b7280', lineHeight: 1.7 }}>{faq.a}</div>}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
