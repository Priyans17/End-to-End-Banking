import { Camera, Clock, CreditCard, LogOut, Mail, ShieldCheck, Trash2, User } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { Avatar, Button, PageHeader, Spinner } from '../../components/ui/ui'
import { cardStyle } from '../../constants/styles'
import { BSColors, fmtMoney } from '../../constants/theme'
import { useAuth } from '../../context/AuthContext'
import { useBank } from '../../context/BankContext'
import { api } from '../../lib/api'

// Accounts the server refuses to delete (mirrors the app's profile screen).
const PROTECTED_EMAILS = ['yash@gmail.com']
const MAX_PHOTO_BYTES = 6 * 1024 * 1024

const toDataUri = (file) =>
    new Promise((resolve, reject) => {
        const r = new FileReader()
        r.onload = () => resolve(r.result)
        r.onerror = reject
        r.readAsDataURL(file)
    })

export default function Profile() {
    const { user, logout, updateUser } = useAuth()
    const { balance, transactions } = useBank()
    const navigate = useNavigate()
    const fileRef = useRef(null)
    const [profile, setProfile] = useState(null)
    const [loading, setLoading] = useState(true)
    const [busy, setBusy] = useState(false)
    const [cardCount, setCardCount] = useState(null)

    useEffect(() => {
        Promise.all([api.getProfile(), api.getCards()])
            .then(([p, c]) => { setProfile(p); setCardCount(c.cards?.length ?? 0); updateUser({ kycStatus: p.kycStatus, avatarUrl: p.avatarUrl || undefined }) })
            .catch((e) => toast.error(e.message))
            .finally(() => setLoading(false))
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const onPickPhoto = async (e) => {
        const file = e.target.files?.[0]
        e.target.value = ''
        if (!file) return
        if (!file.type.startsWith('image/')) { toast.error('Please choose an image file.'); return }
        if (file.size > MAX_PHOTO_BYTES) { toast.error('Image is too large. Please choose a smaller photo.'); return }
        setBusy(true)
        try {
            const { avatarUrl } = await api.uploadAvatar(await toDataUri(file))
            setProfile((p) => ({ ...p, avatarUrl })); updateUser({ avatarUrl })
            toast.success('Profile photo updated')
        } catch (err) { toast.error(err.message) } finally { setBusy(false) }
    }

    const removePhoto = async () => {
        if (!window.confirm('Remove your profile photo?')) return
        setBusy(true)
        try { await api.deleteAvatar(); setProfile((p) => ({ ...p, avatarUrl: null })); updateUser({ avatarUrl: undefined }); toast.success('Profile photo removed') }
        catch (err) { toast.error(err.message) } finally { setBusy(false) }
    }

    const handleLogout = () => {
        if (!window.confirm('Are you sure you want to sign out?')) return
        logout(); navigate('/')
    }

    const protectedAccount = PROTECTED_EMAILS.includes((profile?.email || user?.email || '').toLowerCase())

    const handleDelete = async () => {
        if (protectedAccount) { toast.error('This account cannot be deleted.'); return }
        if (!window.confirm('This will permanently delete your account and all data. This cannot be undone.')) return
        try {
            await api.deleteAccount()
        } catch (err) {
            toast.error(err.message || 'Could not delete the account.')
            return
        }
        logout(); navigate('/')
    }

    if (loading) return <Spinner />

    const kyc = profile?.kycStatus === 'verified' ? 'Verified' : 'Pending'
    const rows = [
        { icon: User, label: 'Full Name', value: profile?.fullName },
        { icon: Mail, label: 'Email', value: profile?.email },
        { icon: CreditCard, label: 'Account Number', value: profile?.account ? `****${profile.account.id.slice(-4)}` : null },
        { icon: Clock, label: 'Member Since', value: profile?.memberSince ? new Date(profile.memberSince).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : null },
    ].filter((r) => r.value)

    return (
        <div style={{ maxWidth: 640 }}>
            <PageHeader title="Profile" />
            <div style={{ ...cardStyle, textAlign: 'center', marginBottom: 16 }}>
                <div style={{ display: 'inline-block', position: 'relative' }}>
                    <button type="button" data-testid="profile-photo-btn" aria-label={profile?.avatarUrl ? 'Profile photo options' : 'Upload profile photo'} disabled={busy} onClick={() => fileRef.current?.click()} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                        <span data-testid="profile-avatar-image"><Avatar name={profile?.fullName} url={profile?.avatarUrl} size={88} /></span>
                        <span style={{ position: 'absolute', right: 0, bottom: 0, background: BSColors.primary, borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Camera size={14} color="white" /></span>
                    </button>
                    <input ref={fileRef} type="file" accept="image/*" data-testid="profile-photo-input" onChange={onPickPhoto} style={{ display: 'none' }} />
                </div>
                <h2 data-testid="profile-name" style={{ fontSize: 20, fontWeight: 800, marginTop: 10 }}>{profile?.fullName}</h2>
                <p style={{ color: BSColors.darkGray, fontSize: 14 }}>{profile?.email}</p>
                <div data-testid="kyc-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 10, padding: '4px 12px', borderRadius: 20, background: kyc === 'Verified' ? BSColors.successBg : BSColors.warningBg, color: kyc === 'Verified' ? BSColors.successDark : BSColors.warningDark, fontWeight: 600, fontSize: 13 }}>
                    <ShieldCheck size={14} /> KYC {kyc}
                </div>
                {profile?.avatarUrl && <div><Button variant="ghost" data-testid="remove-photo-btn" onClick={removePhoto} disabled={busy} style={{ marginTop: 8 }}>Remove photo</Button></div>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
                {[['Balance', fmtMoney(balance, 0), 'stat-balance'], ['Transactions', transactions.length, 'stat-transactions'], ['Cards', cardCount ?? '-', 'stat-cards']].map(([label, value, id]) => (
                    <div key={id} style={{ ...cardStyle, textAlign: 'center', padding: 14 }}>
                        <div data-testid={id} style={{ fontSize: 20, fontWeight: 800, color: BSColors.primary }}>{value}</div>
                        <div style={{ fontSize: 12, color: BSColors.darkGray }}>{label}</div>
                    </div>
                ))}
            </div>

            <div style={{ ...cardStyle, marginBottom: 16 }}>
                <div style={{ fontWeight: 700, marginBottom: 8 }}>Personal & Account Details</div>
                {rows.map(({ icon: Icon, label, value }) => (
                    <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: `1px solid ${BSColors.lightGray}` }}>
                        <div style={{ width: 36, height: 36, borderRadius: 10, background: BSColors.primaryBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon size={17} color={BSColors.primary} /></div>
                        <div><div style={{ fontSize: 12, color: BSColors.darkGray }}>{label}</div><div style={{ fontWeight: 600, fontSize: 14 }}>{value}</div></div>
                    </div>
                ))}
            </div>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Button variant="secondary" data-testid="profile-logout-btn" onClick={handleLogout}><LogOut size={16} /> Sign Out</Button>
                <Button variant="danger" data-testid="delete-account-btn" onClick={handleDelete} disabled={protectedAccount} title={protectedAccount ? 'This is a regular user account and cannot be deleted.' : undefined}><Trash2 size={16} /> Delete Account</Button>
            </div>
        </div>
    )
}
