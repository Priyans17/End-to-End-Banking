import Navbar from '../../components/layout/Navbar'
import Hero from './sections/Hero'
import Features from './sections/Features'

export default function LandingPage() {
  return (
    <div data-theme="light" style={{ fontFamily: 'Urbanist,sans-serif', background: '#ffffff', color: '#0f172a' }}>
      <Navbar />
      <main>
        <Hero />
        <Features />
      </main>
    </div>
  )
}
