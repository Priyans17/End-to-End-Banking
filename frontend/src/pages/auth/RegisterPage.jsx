import { Shield, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { inputStyle } from '../../constants/styles'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../lib/api'
import { firstError, validateEmail, validatePassword, validatePasswordMatch, validateRequired } from '../../utils/validation'

const FIRST = ['Alex', 'Jordan', 'Morgan', 'Taylor', 'Casey', 'Riley', 'Jamie', 'Avery', 'Quinn', 'Blake']
const LAST = ['Johnson', 'Smith', 'Williams', 'Brown', 'Davis', 'Miller', 'Wilson', 'Moore', 'Anderson', 'Thomas']

export default function RegisterPage() {
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { user, login } = useAuth()
  const navigate = useNavigate()

  if (user) return <Navigate to="/dashboard" replace />

  const setField = (key) => (e) => { setForm({ ...form, [key]: e.target.value }); setError('') }

  // Same helper as the app: a unique, valid new user each time.
  const autoFillNewUser = () => {
    const first = FIRST[Math.floor(Math.random() * FIRST.length)]
    const last = LAST[Math.floor(Math.random() * LAST.length)]
    const suffix = Date.now().toString().slice(-5) + Math.floor(10 + Math.random() * 90)
    setForm({
      fullName: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}${suffix}@example.com`,
      password: 'SecurePass@123',
      confirmPassword: 'SecurePass@123',
    })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationError = firstError(
      validateRequired(form.fullName, 'Full name'),
      validateEmail(form.email),
      validatePassword(form.password),
      validatePasswordMatch(form.password, form.confirmPassword),
    )
    if (validationError) { setError(validationError); return }
    setLoading(true)
    try {
      const res = await api.signup(form.fullName, form.email, form.password)
      login(res.user, res.token)
      toast.success('Account created successfully')
      navigate('/dashboard')
    } catch (err) {
      setError(err.message || 'Signup failed. Please try again.')
    } finally { setLoading(false) }
  }

  const eye = (shown, toggle, testId) => (
    <button type="button" data-testid={testId} aria-label={shown ? 'Hide password' : 'Show password'} onClick={toggle} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--bs-muted)' }}>
      {shown ? <EyeOff size={16} /> : <Eye size={16} />}
    </button>
  )
  const label = { display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--bs-text-2)', marginBottom: 6 }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bs-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
            <div style={{ width: 34, height: 34, background: '#1e3a8a', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Shield size={17} color="white" /></div>
            <span style={{ fontWeight: 800, fontSize: 20, color: 'var(--bs-text)' }}>BStack Bank</span>
          </Link>
        </div>
        <div style={{ background: 'var(--bs-surface)', borderRadius: 12, padding: 32, boxShadow: '0 1px 3px rgba(0,0,0,0.1)', border: '1px solid var(--bs-border)' }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--bs-text)', marginBottom: 4, textAlign: 'center' }}>Create Account</h1>
          <p style={{ fontSize: 14, color: 'var(--bs-muted)', textAlign: 'center', marginBottom: 24 }}>Start banking today</p>
          <form onSubmit={handleSubmit} autoComplete="off" noValidate>
            <div style={{ marginBottom: 16 }}>
              <label htmlFor="fullname-input" style={label}>Full Name</label>
              <input id="fullname-input" data-testid="fullname-input" type="text" placeholder="Enter your full name" value={form.fullName} onChange={setField('fullName')} style={inputStyle} />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label htmlFor="signup-email-input" style={label}>Email</label>
              <input id="signup-email-input" data-testid="signup-email-input" type="email" placeholder="Enter your email" value={form.email} onChange={setField('email')} style={inputStyle} />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label htmlFor="signup-password-input" style={label}>Password</label>
              <div style={{ position: 'relative' }}>
                <input id="signup-password-input" data-testid="signup-password-input" type={showPwd ? 'text' : 'password'} placeholder="Min 8 chars, upper, lower, number" value={form.password} onChange={setField('password')} style={{ ...inputStyle, paddingRight: 40 }} />
                {eye(showPwd, () => setShowPwd(!showPwd), 'toggle-signup-password')}
              </div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label htmlFor="confirm-password-input" style={label}>Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <input id="confirm-password-input" data-testid="confirm-password-input" type={showConfirm ? 'text' : 'password'} placeholder="Re-enter your password" value={form.confirmPassword} onChange={setField('confirmPassword')} style={{ ...inputStyle, paddingRight: 40 }} />
                {eye(showConfirm, () => setShowConfirm(!showConfirm), 'toggle-confirm-password')}
              </div>
            </div>
            {error && <p data-testid="signup-error" role="alert" style={{ color: 'var(--bs-error-dark)', fontSize: 13, textAlign: 'center', marginBottom: 14 }}>{error}</p>}
            <button type="submit" data-testid="signup-btn" aria-label="Create account" disabled={loading} style={{ width: '100%', padding: 12, background: 'var(--bs-primary)', color: '#fff', border: 'none', borderRadius: 8, fontSize: 15, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, fontFamily: 'Urbanist,sans-serif' }}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: 16, fontSize: 14, color: 'var(--bs-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" data-testid="goto-login" style={{ color: 'var(--bs-primary)', fontWeight: 700, textDecoration: 'none' }}>Sign In</Link>
          </p>
        </div>

        <div style={{ marginTop: 16, background: 'var(--bs-primary-bg)', border: '1.5px solid var(--bs-primary-border)', borderRadius: 12, padding: 14 }}>
          <div style={{ color: 'var(--bs-primary)', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>Mock Data Controller</div>
          <button type="button" data-testid="autofill-new-user" onClick={autoFillNewUser} style={{ width: '100%', padding: '9px 0', background: 'var(--bs-primary)', color: '#fff', border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'Urbanist,sans-serif' }}>Fill New User</button>
        </div>
      </div>
    </div>
  )
}
