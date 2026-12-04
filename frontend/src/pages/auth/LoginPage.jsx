import { Eye, EyeOff } from 'lucide-react'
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
  const { user, login } = useAuth()
  const navigate = useNavigate()

  // A restored session skips the login page entirely.
  if (user) return <Navigate to="/dashboard" replace />

  const setField = (key) => (e) => { setForm({ ...form, [key]: e.target.value }); setError('') }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationError = firstError(validateEmail(form.email), validateRequired(form.password, 'Password'))
    if (validationError) { setError(validationError); return }
    setLoading(true)
    try {
      // The shared regular user is created on the backend the first time it's used, if it doesn't exist yet.
      const isDemo = form.email.trim().toLowerCase() === DEMO_USER.email && form.password === DEMO_USER.password
      const res = isDemo ? await loginDemoUser(DEMO_USER) : await api.login(form.email.trim(), form.password)
      login(res.user, res.token)
      toast.success('Welcome back')
      navigate('/dashboard')
    } catch (err) {
      setError(err.message || 'Invalid credentials. Please try again.')
    } finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight: '100vh', background: BSColors.bgPage, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
            <img src="/browserstack-logo.svg" alt="BrowserStack" width={34} height={34} />
            <span style={{ fontWeight: 800, fontSize: 20, color: BSColors.textPrimary }}>BStack Bank</span>
          </Link>
        </div>
        <div style={{ background: BSColors.surface, borderRadius: 12, padding: 'clamp(20px, 5vw, 32px)', boxShadow: BSColors.shadow, border: `1px solid ${BSColors.mediumGray}` }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: BSColors.textPrimary, marginBottom: 4, textAlign: 'center' }}>Welcome Back</h1>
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
            {error && <p data-testid="login-error" role="alert" style={{ color: BSColors.errorDark, fontSize: 13, textAlign: 'center', marginBottom: 14 }}>{error}</p>}
            <button type="submit" data-testid="login-btn" aria-label="Sign in to your account" disabled={loading} style={{ width: '100%', padding: 12, background: BSColors.primary, color: '#fff', border: 'none', borderRadius: 8, fontSize: 15, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, fontFamily: 'Urbanist,sans-serif' }}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: 16, fontSize: 14, color: BSColors.darkGray }}>
            Don&apos;t have an account?{' '}
            <Link to="/register" data-testid="goto-signup" style={{ color: BSColors.primary, fontWeight: 700, textDecoration: 'none' }}>Sign Up</Link>
          </p>
        </div>

        {/* Mock Data Controller — same helpers as the app's login screen */}
        <div style={{ marginTop: 16, background: BSColors.primaryBg, border: `1.5px solid ${BSColors.primaryBorder}`, borderRadius: 12, padding: 14 }}>
          <div style={{ color: BSColors.primary, fontWeight: 700, fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>Mock Data Controller</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" data-testid="autofill-regular" onClick={() => { setForm({ email: DEMO_USER.email, password: DEMO_USER.password }); setError('') }} style={{ ...mockBtn, background: BSColors.primary }}>Regular User</button>
            <button type="button" data-testid="autofill-incorrect" onClick={() => { setForm({ email: DEMO_USER.email, password: WRONG_PASSWORD }); setError('') }} style={{ ...mockBtn, background: '#94a3b8' }}>Wrong Login</button>
          </div>
        </div>
      </div>
    </div>
  )
}

const labelStyle = { display: 'block', fontSize: 13, fontWeight: 600, color: BSColors.textSecondary, marginBottom: 6 }
const mockBtn = { flex: 1, padding: '9px 0', color: '#fff', border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'Urbanist,sans-serif' }
