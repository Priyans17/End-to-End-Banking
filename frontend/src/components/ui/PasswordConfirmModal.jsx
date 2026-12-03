import { ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { inputStyle } from '../../constants/styles'
import { BSColors } from '../../constants/theme'
import { api } from '../../lib/api'
import { Button, Modal } from './ui'

// Web replacement for the app's biometric / passcode prompt (TransactionAuthModal):
// the user re-enters their password to authorise the transaction.
export default function PasswordConfirmModal({ amount, description, onSuccess, onCancel }) {
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const submit = async (e) => {
        e.preventDefault()
        if (!password) { setError('Enter your password to authorise this transaction.'); return }
        setLoading(true)
        try {
            await api.verifyPassword(password)
            onSuccess()
        } catch (err) {
            setError(err.message || 'Authentication failed. Please try again.')
        } finally { setLoading(false) }
    }

    return (
        <Modal title="Authorize Transaction" testId="auth-modal" onClose={onCancel}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: BSColors.primaryBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ShieldCheck size={22} color={BSColors.primary} />
                </div>
                <div style={{ fontSize: 14, color: BSColors.textSecondary }}>
                    {amount && <strong style={{ color: BSColors.textPrimary }}>{amount}</strong>}{description ? ` · ${description}` : ''}
                    <div>Confirm with your account password.</div>
                </div>
            </div>
            <form onSubmit={submit}>
                <input type="password" autoFocus data-testid="auth-password-input" aria-label="Account password" placeholder="Password" value={password} onChange={(e) => { setPassword(e.target.value); setError('') }} style={inputStyle} />
                {error && <p data-testid="auth-error" role="alert" style={{ color: BSColors.errorDark, fontSize: 13, marginTop: 8 }}>{error}</p>}
                <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                    <Button type="button" variant="secondary" data-testid="auth-cancel-btn" onClick={onCancel} style={{ flex: 1 }}>Cancel</Button>
                    <Button type="submit" data-testid="auth-confirm-btn" loading={loading} style={{ flex: 1 }}>{loading ? 'Verifying...' : 'Authorize'}</Button>
                </div>
            </form>
        </Modal>
    )
}
