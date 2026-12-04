import { Shield, Eye, EyeOff, KeyRound, LogIn, ShieldAlert, UserRound } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { DEMO_USER, WRONG_PASSWORD } from '../../constants/demo'
import { inputStyle } from '../../constants/styles'
import { BSColors } from '../../constants/theme'
import { useAuth } from '../../context/AuthContext'
import { api, loginDemoUser } from '../../lib/api'
import { firstError, validateEmail, validateRequired } from '../../utils/validation'

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [demoLoading, setDemoLoading] = useState(false)
  const { user, login } = useAuth()
  const navigate = useNavigate()

  // A restored session skips the login page entirely.
  if (user) return <Navigate to="/dashboard" replace />

  const setField = (key) => (e) => { setForm({ ...form, [key]: e.target.value }); setError('') }

  const finish = (res) => {
    login(res.user, res.token)
    toast.success(`Welcome, ${res.user.fullName?.split(' ')[0] || 'back'}`)
    navigate('/dashboard')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationError = firstError(validateEmail(form.email), validateRequired(form.password, 'Password'))
    if (validationError) { setError(validationError); return }
    setLoading(true)
    try {
      const isDemo = form.email.trim().toLowerCase() === DEMO_USER.email && form.password === DEMO_USER.password
      finish(isDemo ? await loginDemoUser(DEMO_USER) : await api.login(form.email.trim(), form.password))
    } catch (err) {
      setError(err.message || 'Invalid credentials. Please try again.')
    } finally { setLoading(false) }
  }

  const oneClickDemo = async () => {
    setForm({ email: DEMO_USER.email, password: DEMO_USER.password })
    setError(''); setDemoLoading(true)
    try { finish(await loginDemoUser(DEMO_USER)) }
    catch (err) { setError(err.message || 'Could not sign in with the demo account.') }
    finally { setDemoLoading(false) }
  }

  const busy = loading || demoLoading

  return (
    <div style={{ minHeight: '100vh', background: BSColors.bgPage, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
            <div style={{ width: 34, height: 34, background: '#1e3a8a', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Shield size={17} color="white" /></div>
            <span style={{ fontWeight: 800, fontSize: 20, color: BSColors.textPrimary }}>BStack Bank</span>
          </Link>
        </div>
        <div style={{ background: BSColors.surface, borderRadius: 16, padding: 'clamp(20px, 5vw, 32px)', boxShadow: BSColors.shadow, border: `1px solid ${BSColors.mediumGray}` }}>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: BSColors.textPrimary, marginBottom: 4, textAlign: 'center' }}>Welcome Back</h1>
          <p style={{ fontSize: 14, color: BSColors.darkGray, textAlign: 'center', marginBottom: 24 }}>Sign in to your account</p>
          <form onSubmit={handleSubmit} autoComplete="off" noValidate>
            <div style={{ marginBottom: 16 }}>
              <label htmlFor="email-input" style={labelStyle}>Email</label>
              <input id="email-input" data-testid="email-input" type="email" autoComplete="username" placeholder="Enter your email" value={form.email} onChange={setField('email')} style={inputStyle} />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label htmlFor="password-input" style={labelStyle}>Password</label>
              <div style={{ position: 'relative' }}>
                <input id="password-input" data-testid="password-input" type={showPwd ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" value={form.password} onChange={setField('password')} style={{ ...inputStyle, paddingRight: 40 }} />
                <button type="button" data-testid="toggle-password-visibility" aria-label={showPwd ? 'Hide password' : 'Show password'} onClick={() => setShowPwd(!showPwd)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: BSColors.darkGray, display: 'flex' }}>
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            {error && <p data-testid="login-error" role="alert" style={{ color: BSColors.errorDark, background: BSColors.errorBg, border: `1px solid ${BSColors.errorBorder}`, borderRadius: 8, padding: '8px 10px', fontSize: 13, textAlign: 'center', marginBottom: 14 }}>{error}</p>}
            <button type="submit" data-testid="login-btn" aria-label="Sign in to your account" disabled={busy} style={{ width: '100%', padding: 12, background: BSColors.primary, color: '#fff', border: 'none', borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: busy ? 'not-allowed' : 'pointer', opacity: busy ? 0.7 : 1, fontFamily: 'Urbanist,sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <LogIn size={17} /> {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: 16, fontSize: 14, color: BSColors.darkGray }}>
            Don&apos;t have an account?{' '}
            <Link to="/register" data-testid="goto-signup" style={{ color: BSColors.primary, fontWeight: 700, textDecoration: 'none' }}>Sign Up</Link>
          </p>
        </div>

        {/* Demo account panel — the shared regular user everyone can use */}
        <div data-testid="demo-panel" style={{ marginTop: 16, background: BSColors.surface, border: `1px dashed ${BSColors.primaryBorder}`, borderRadius: 16, padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: BSColors.primary, fontWeight: 800, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>
            <KeyRound size={14} /> Demo Account
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '4px 12px', fontSize: 13, marginBottom: 12 }}>
            <span style={{ color: BSColors.darkGray }}>Email</span><code data-testid="demo-email" style={codeStyle}>{DEMO_USER.email}</code>
            <span style={{ color: BSColors.darkGray }}>Password</span><code data-testid="demo-password" style={codeStyle}>{DEMO_USER.password}</code>
          </div>
          <button type="button" data-testid="demo-login-btn" disabled={busy} onClick={oneClickDemo} style={{ ...demoBtn, width: '100%', background: BSColors.primary, color: '#fff', marginBottom: 8 }}>
            <LogIn size={15} /> {demoLoading ? 'Signing in...' : 'Sign in as Demo User'}
          </button>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" data-testid="autofill-regular" disabled={busy} onClick={() => { setForm({ email: DEMO_USER.email, password: DEMO_USER.password }); setError('') }} style={{ ...demoBtn, flex: 1, background: BSColors.primaryBg, color: BSColors.primary }}>
              <UserRound size={14} /> Fill Regular User
            </button>
            <button type="button" data-testid="autofill-incorrect" disabled={busy} onClick={() => { setForm({ email: DEMO_USER.email, password: WRONG_PASSWORD }); setError('') }} style={{ ...demoBtn, flex: 1, background: BSColors.lightGray, color: BSColors.textSecondary }}>
              <ShieldAlert size={14} /> Fill Wrong Login
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

const labelStyle = { display: 'block', fontSize: 13, fontWeight: 700, color: BSColors.textSecondary, marginBottom: 6 }
const codeStyle = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', color: BSColors.textPrimary, fontWeight: 600, wordBreak: 'break-all' }
const demoBtn = { padding: '9px 10px', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'Urbanist,sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, whiteSpace: 'nowrap' }
