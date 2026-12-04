import { Fingerprint, ShieldCheck, ShieldX } from 'lucide-react'
import { useState } from 'react'
import { BSColors } from '../../constants/theme'
import { Button, Modal } from './ui'

// Web replacement for the app's biometric prompt (TransactionAuthModal). A browser has no fingerprint
// sensor, so the prompt offers the three outcomes a real scan can end in — Pass, Fail and Cancel —
// which lets every authorisation path be exercised (e.g. on BrowserStack).
//   Pass   -> onSuccess()   the transaction goes ahead
//   Fail   -> stays open with an "authentication failed" error; the user can retry or cancel
//   Cancel -> onCancel()    the transaction is abandoned
export default function PasswordConfirmModal({ amount, description, onSuccess, onCancel }) {
    const [error, setError] = useState('')

    const pass = () => { setError(''); onSuccess() }
    const fail = () => setError('Biometric authentication failed. Please try again.')

    return (
        <Modal title="Authorize Transaction" testId="auth-modal" onClose={onCancel}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: BSColors.primaryBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Fingerprint size={24} color={BSColors.primary} />
                </div>
                <div style={{ fontSize: 14, color: BSColors.textSecondary }}>
                    {amount && <strong style={{ color: BSColors.textPrimary }}>{amount}</strong>}{description ? ` · ${description}` : ''}
                    <div>Confirm with biometric authentication.</div>
                </div>
            </div>
            {error && <p data-testid="auth-error" role="alert" style={{ color: BSColors.errorDark, fontSize: 13, marginBottom: 12 }}>{error}</p>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <Button type="button" variant="success" data-testid="biometric-pass-btn" onClick={pass}><ShieldCheck size={16} /> Pass</Button>
                <Button type="button" variant="danger" data-testid="biometric-fail-btn" onClick={fail}><ShieldX size={16} /> Fail</Button>
                <Button type="button" variant="secondary" data-testid="biometric-cancel-btn" onClick={onCancel}>Cancel</Button>
            </div>
        </Modal>
    )
}
