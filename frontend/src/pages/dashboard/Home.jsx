import {
    Camera,
    Globe, MessageCircle, Receipt, ShoppingBag, Wifi,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import TransactionRow from '../../components/ui/TransactionRow'
import { EmptyState, Modal, Shimmer, Spinner } from '../../components/ui/ui'
import { cardStyle } from '../../constants/styles'
import { BSColors, fmtMoney } from '../../constants/theme'
import { useAuth } from '../../context/AuthContext'
import { useBank } from '../../context/BankContext'
import { fetchDetectedRegion } from '../../utils/region'

export default function Home() {
    const { user } = useAuth()
    const { balance, savings, checking, transactions, loading } = useBank()
    const [region, setRegion] = useState(null)
    const [showQr, setShowQr] = useState(false)
    const [photo, setPhoto] = useState(null)

    useEffect(() => { fetchDetectedRegion().then(setRegion).catch(() => { }) }, [])

    const actions = [
        { id: 'chat', label: 'Chat', icon: MessageCircle, color: BSColors.purple, to: '/dashboard/chat' },
        { id: 'shop', label: 'Shop', icon: ShoppingBag, color: BSColors.successDark, to: '/dashboard/shop' },
        { id: 'network', label: 'Network', icon: Wifi, color: BSColors.infoDark, to: '/dashboard/network' },
        { id: 'region', label: region?.city || region?.country || 'Region', icon: Globe, color: BSColors.primary, to: '/dashboard/currency' },
    ]

    // The app opens the camera to scan a QR code; the browser equivalent is picking or capturing a photo.
    const onPhoto = (e) => {
        const file = e.target.files?.[0]
        if (!file) return
        setPhoto(URL.createObjectURL(file))
        toast.success('Photo captured')
    }

    const recent = transactions.slice(0, 5)

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
                <div>
                    <p style={{ color: BSColors.darkGray, fontSize: 14 }}>Welcome</p>
                    <h1 data-testid="user-name" style={{ fontSize: 24, fontWeight: 800, color: BSColors.textPrimary }}>{user?.fullName}</h1>
                </div>
                {region && (
                    <div data-testid="location-badge" style={{ display: 'flex', alignItems: 'center', gap: 6, background: BSColors.primaryBg, color: BSColors.primary, padding: '6px 12px', borderRadius: 20, fontSize: 13, fontWeight: 600 }}>
                        <Globe size={14} /> {[region.city, region.country].filter(Boolean).join(', ')}
                    </div>
                )}
            </div>

            <div style={{ background: BSColors.primary, color: 'white', borderRadius: 16, padding: 24, marginBottom: 20 }}>
                <div style={{ opacity: 0.75, fontSize: 13 }}>Total Balance</div>
                <div data-testid="balance-amount" style={{ fontSize: 36, fontWeight: 800, margin: '4px 0 16px' }}>{loading && !balance ? <Shimmer width={180} height={36} style={{ background: 'rgba(255,255,255,0.25)' }} /> : fmtMoney(balance)}</div>
                <div style={{ display: 'flex', gap: 32 }}>
                    <div><div style={{ opacity: 0.7, fontSize: 12 }}>Savings</div><div data-testid="savings-amount" style={{ fontWeight: 700 }}>{fmtMoney(savings)}</div></div>
                    <div><div style={{ opacity: 0.7, fontSize: 12 }}>Checking</div><div data-testid="checking-amount" style={{ fontWeight: 700 }}>{fmtMoney(checking)}</div></div>
                </div>
            </div>

            <div style={{ ...cardStyle, marginBottom: 20 }}>
                <div style={{ fontWeight: 700, marginBottom: 12 }}>Quick Actions</div>
                <div className="quick-actions-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 10 }}>
                    {actions.map(({ id, label, icon: Icon, color, to }) => (
                        <Link key={id} to={to} data-testid={`action-${id}`} style={{ textDecoration: 'none', textAlign: 'center', padding: '12px 4px' }}>
                            <div style={{ width: 46, height: 46, borderRadius: 14, background: color + '15', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 6px' }}>
                                <Icon size={21} color={color} />
                            </div>
                            <div style={{ fontSize: 12, fontWeight: 600, color: BSColors.textSecondary }}>{label}</div>
                        </Link>
                    ))}
                    <button type="button" data-testid="action-scan-qr" onClick={() => setShowQr(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', textAlign: 'center', padding: '12px 4px', fontFamily: 'Urbanist,sans-serif' }}>
                        <div style={{ width: 46, height: 46, borderRadius: 14, background: BSColors.errorDark + '15', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 6px' }}>
                            <Camera size={21} color={BSColors.errorDark} />
                        </div>
                        <div style={{ fontSize: 12, fontWeight: 600, color: BSColors.textSecondary }}>Scan QR</div>
                    </button>
                </div>
            </div>

            <div style={cardStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div style={{ fontWeight: 700 }}>Recent Transactions</div>
                    <Link to="/dashboard/transactions" data-testid="see-all-transactions" style={{ color: BSColors.primary, fontSize: 13, fontWeight: 600, textDecoration: 'none' }}>See all</Link>
                </div>
                {loading && recent.length === 0 ? <Spinner /> : recent.length === 0 ? (
                    <EmptyState icon={Receipt} title="No transactions yet" />
                ) : recent.map((tx) => <TransactionRow key={tx.id} tx={tx} />)}
            </div>

            {showQr && (
                <Modal title="Scan QR" testId="qr-modal" onClose={() => setShowQr(false)}>
                    <p style={{ fontSize: 14, color: BSColors.darkGray, marginBottom: 12 }}>Take or choose a photo of the QR code.</p>
                    <input type="file" accept="image/*" capture="environment" data-testid="qr-file-input" onChange={onPhoto} />
                    {photo && <img src={photo} alt="Captured" style={{ width: '100%', borderRadius: 10, marginTop: 12 }} />}
                    <button onClick={() => setShowQr(false)} data-testid="qr-close" style={{ marginTop: 16, width: '100%', padding: 10, borderRadius: 8, border: `1px solid ${BSColors.mediumGray}`, background: 'white', cursor: 'pointer', fontWeight: 600, fontFamily: 'Urbanist,sans-serif' }}>Close</button>
                </Modal>
            )}
        </div>
    )
}
