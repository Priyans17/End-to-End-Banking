import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { inputStyle } from '../../constants/styles'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../lib/api'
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
      const res = await api.login(form.email, form.password)
      login(res.user, res.token)
      toast.success('Welcome back')
      navigate('/dashboard')
    } catch (err) {
      setError(err.message || 'Invalid credentials. Please try again.')
    } finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8faff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
            <img src="/browserstack-logo.svg" alt="BrowserStack" width={34} height={34} />
            <span style={{ fontWeight: 800, fontSize: 20, color: '#111827' }}>BStack Bank</span>
          </Link>
        </div>
        <div style={{ background: 'white', borderRadius: 12, padding: 32, boxShadow: '0 1px 3px rgba(0,0,0,0.1)', border: '1px solid #e5e7eb' }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#111827', marginBottom: 4, textAlign: 'center' }}>Welcome Back</h1>
          <p style={{ fontSize: 14, color: '#6b7280', textAlign: 'center', marginBottom: 24 }}>Sign in to your account</p>
          <form onSubmit={handleSubmit} autoComplete="off" noValidate>
            <div style={{ marginBottom: 16 }}>
              <label htmlFor="email-input" style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Email</label>
              <input id="email-input" data-testid="email-input" type="email" autoComplete="username" placeholder="Enter your email" value={form.email} onChange={setField('email')} style={inputStyle} />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label htmlFor="password-input" style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input id="password-input" data-testid="password-input" type={showPwd ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" value={form.password} onChange={setField('password')} style={{ ...inputStyle, paddingRight: 40 }} />
                <button type="button" data-testid="toggle-password-visibility" aria-label={showPwd ? 'Hide password' : 'Show password'} onClick={() => setShowPwd(!showPwd)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            {error && <p data-testid="login-error" role="alert" style={{ color: '#dc2626', fontSize: 13, textAlign: 'center', marginBottom: 14 }}>{error}</p>}
            <button type="submit" data-testid="login-btn" aria-label="Sign in to your account" disabled={loading} style={{ width: '100%', padding: 12, background: '#1e3a8a', color: 'white', border: 'none', borderRadius: 8, fontSize: 15, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, fontFamily: 'Urbanist,sans-serif' }}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: 16, fontSize: 14, color: '#6b7280' }}>
            Don&apos;t have an account?{' '}
            <Link to="/register" data-testid="goto-signup" style={{ color: '#1e3a8a', fontWeight: 700, textDecoration: 'none' }}>Sign Up</Link>
          </p>
        </div>

        {/* Mock Data Controller — same helpers as the app's login screen */}
        <div style={{ marginTop: 16, background: '#eef2ff', border: '1.5px solid #c7d2fe', borderRadius: 12, padding: 14 }}>
          <div style={{ color: '#1e3a8a', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>Mock Data Controller</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" data-testid="autofill-regular" onClick={() => { setForm({ email: 'yash@gmail.com', password: '12345678' }); setError('') }} style={{ flex: 1, padding: '9px 0', background: '#1e3a8a', color: 'white', border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'Urbanist,sans-serif' }}>Regular User</button>
            <button type="button" data-testid="autofill-incorrect" onClick={() => { setForm({ email: 'yash@gmail.com', password: 'wrongpass' }); setError('') }} style={{ flex: 1, padding: '9px 0', background: '#94a3b8', color: 'white', border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'Urbanist,sans-serif' }}>Wrong Login</button>
          </div>
        </div>
      </div>
    </div>
  )
}
