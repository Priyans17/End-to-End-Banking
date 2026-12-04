import { Menu, Moon, Sun, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, logout } = useAuth()
  const { theme, toggle } = useTheme()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 50, background: 'var(--bs-nav-bg)', backdropFilter: 'blur(8px)', borderBottom: '1px solid var(--bs-border)' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 60 }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
          <img src="/browserstack-logo.svg" alt="BrowserStack" width={30} height={30} />
          <span style={{ fontFamily: 'Urbanist,sans-serif', fontWeight: 800, fontSize: 18, color: 'var(--bs-text)' }}>BStack Bank</span>
        </Link>

        {/* Desktop nav links */}
        <nav className="navbar-links" style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <a href="#features" style={{ color: 'var(--bs-muted)', textDecoration: 'none', fontWeight: 500, fontSize: 14 }}>Features</a>
        </nav>

        {/* Desktop auth buttons */}
        <div className="navbar-actions" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button type="button" data-testid="landing-theme-toggle" onClick={toggle} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} title={theme === 'dark' ? 'Light mode' : 'Dark mode'} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 34, height: 34, borderRadius: 8, border: '1px solid var(--bs-border)', background: 'transparent', color: 'var(--bs-muted)', cursor: 'pointer' }}>
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          {user ? (
            <>
              <Link to="/dashboard" style={{ padding: '7px 16px', borderRadius: 6, background: 'var(--bs-primary)', color: '#fff', textDecoration: 'none', fontWeight: 600, fontSize: 13 }}>Dashboard</Link>
              <button onClick={handleLogout} style={{ padding: '7px 16px', borderRadius: 6, border: '1px solid var(--bs-border)', background: 'transparent', color: 'var(--bs-muted)', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'Urbanist,sans-serif' }}>Sign Out</button>
            </>
          ) : (
            <>
              <Link to="/login" style={{ color: 'var(--bs-muted)', textDecoration: 'none', fontWeight: 600, fontSize: 13, padding: '7px 14px' }}>Sign In</Link>
              <Link to="/register" style={{ padding: '7px 16px', borderRadius: 6, background: 'var(--bs-primary)', color: '#fff', textDecoration: 'none', fontWeight: 700, fontSize: 13 }}>Get Started</Link>
            </>
          )}
        </div>

        {/* Mobile: theme toggle + hamburger */}
        <div className="navbar-mobile-menu" style={{ display: 'none', alignItems: 'center', gap: 6 }}>
          <button type="button" data-testid="landing-theme-toggle-mobile" onClick={toggle} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} title={theme === 'dark' ? 'Light mode' : 'Dark mode'} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 34, height: 34, borderRadius: 8, border: '1px solid var(--bs-border)', background: 'transparent', color: 'var(--bs-muted)', cursor: 'pointer' }}>
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        <button
          data-testid="landing-menu-toggle"
          onClick={() => setMobileOpen(!mobileOpen)}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--bs-text-2)', padding: 4 }}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {mobileOpen && (
        <div style={{ background: 'var(--bs-surface)', borderTop: '1px solid var(--bs-border)', padding: '12px 24px 20px' }}>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 16 }}>
            <a href="#features" onClick={() => setMobileOpen(false)} style={{ color: 'var(--bs-text-2)', textDecoration: 'none', fontWeight: 500, fontSize: 15, padding: '10px 0' }}>Features</a>
          </nav>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {user ? (
              <>
                <Link to="/dashboard" onClick={() => setMobileOpen(false)} style={{ padding: '10px 16px', borderRadius: 6, background: 'var(--bs-primary)', color: '#fff', textDecoration: 'none', fontWeight: 600, fontSize: 14, textAlign: 'center' }}>Dashboard</Link>
                <button onClick={() => { setMobileOpen(false); handleLogout() }} style={{ padding: '10px 16px', borderRadius: 6, border: '1px solid var(--bs-border)', background: 'transparent', color: 'var(--bs-muted)', fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: 'Urbanist,sans-serif' }}>Sign Out</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} style={{ padding: '10px 16px', borderRadius: 6, border: '1px solid var(--bs-border)', color: 'var(--bs-text-2)', textDecoration: 'none', fontWeight: 600, fontSize: 14, textAlign: 'center' }}>Sign In</Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} style={{ padding: '10px 16px', borderRadius: 6, background: 'var(--bs-primary)', color: '#fff', textDecoration: 'none', fontWeight: 700, fontSize: 14, textAlign: 'center' }}>Get Started</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
