import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export default function Hero() {
  return (
    <section style={{ minHeight: '88vh', background: 'var(--bs-landing-hero)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 24px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: '15%', left: '8%', width: 320, height: 320, background: 'radial-gradient(circle,rgba(99,102,241,0.08),transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '15%', right: '8%', width: 280, height: 280, background: 'radial-gradient(circle,rgba(30,58,138,0.07),transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />

      <div style={{ maxWidth: 720, position: 'relative', zIndex: 1 }}>
        <h1 style={{ fontSize: 'clamp(28px,5.5vw,64px)', fontWeight: 800, lineHeight: 1.1, color: 'var(--bs-text)', letterSpacing: '-1.5px', marginBottom: 20 }}>
          Your Complete{' '}
          <span style={{ background: 'linear-gradient(135deg,var(--bs-primary),var(--bs-accent))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Financial Platform
          </span>
        </h1>

        <p style={{ fontSize: 'clamp(14px,2vw,17px)', color: 'var(--bs-muted)', lineHeight: 1.7, marginBottom: 36, maxWidth: 560, margin: '0 auto 36px' }}>
          Banking, cards, transfers and a premium shop — one account on the web and in the app.
        </p>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/register" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 24px', background: 'var(--bs-primary)', color: '#fff', borderRadius: 8, textDecoration: 'none', fontWeight: 600, fontSize: 15, boxShadow: '0 2px 8px rgba(30,58,138,0.25)' }}>
            Open an Account <ArrowRight size={16} />
          </Link>
          <a href="#features" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 24px', background: 'var(--bs-surface)', color: 'var(--bs-text-2)', borderRadius: 8, textDecoration: 'none', fontWeight: 600, fontSize: 15, border: '1px solid var(--bs-border)' }}>
            Learn More
          </a>
        </div>

        <div style={{ display: 'flex', gap: 'clamp(16px,4vw,40px)', justifyContent: 'center', marginTop: 56, flexWrap: 'wrap' }}>
          {[{ val: '$50,000', label: 'Starting Balance' }, { val: '2', label: 'Platforms, One Account' }, { val: '24/7', label: 'Access' }].map(s => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 'clamp(18px,3vw,26px)', fontWeight: 800, color: 'var(--bs-primary)' }}>{s.val}</div>
              <div style={{ fontSize: 12, color: 'var(--bs-muted)', fontWeight: 500, marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}