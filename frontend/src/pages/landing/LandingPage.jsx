import Navbar from '../../components/layout/Navbar'
import Hero from './sections/Hero'
import Features from './sections/Features'

export default function LandingPage() {
  return (
    <div style={{ fontFamily: 'Urbanist,sans-serif', background: 'var(--bs-surface)', color: 'var(--bs-text)', minHeight: '100vh' }}>
      <Navbar />
      <main>
        <Hero />
        <Features />
      </main>
    </div>
  )
}
