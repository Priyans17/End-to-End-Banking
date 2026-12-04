import {
    ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Camera, CreditCard, Eye, EyeOff, Globe, MessageCircle, Receipt,
    ShoppingBag, TrendingUp, Wallet,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { TransactionDetailModal } from '../../components/ui/TransactionModals'
import TransactionRow from '../../components/ui/TransactionRow'
import { Button, EmptyState, IconBadge, Modal, SectionTitle, Segmented, Shimmer, Spinner, StatCard } from '../../components/ui/ui'
import { cardStyle } from '../../constants/styles'
import { BSColors, fmtMoney } from '../../constants/theme'
import { useAuth } from '../../context/AuthContext'
import { useBank } from '../../context/BankContext'
import { useCssColors } from '../../hooks/useCssColors'
import { balanceSeries, compactMoney, monthlyFlow, spendByCategory, totals, withinDays } from '../../utils/analytics'
import { fetchDetectedRegion } from '../../utils/region'

const RECENT_COUNT = 3
const VIZ = ['viz-1', 'viz-2', 'viz-3', 'viz-4', 'viz-5', 'viz-6', 'viz-other', 'viz-grid', 'bs-muted', 'bs-surface', 'bs-text']

const greeting = () => {
    const h = new Date().getHours()
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

function ChartTip({ active, payload, label, money = true }) {
    if (!active || !payload?.length) return null
    return (
        <div style={{ background: BSColors.surface, border: `1px solid ${BSColors.mediumGray}`, borderRadius: 10, padding: '8px 12px', boxShadow: BSColors.shadow, fontSize: 12 }}>
            {label && <div style={{ fontWeight: 700, marginBottom: 4, color: BSColors.textPrimary }}>{label}</div>}
            {payload.map((p) => (
                <div key={p.dataKey || p.name} style={{ display: 'flex', alignItems: 'center', gap: 6, color: BSColors.textSecondary }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: p.color || p.payload?.fill }} />
                    {p.name}: <strong style={{ color: BSColors.textPrimary }}>{money ? fmtMoney(p.value) : p.value}</strong>
                </div>
            ))}
        </div>
    )
}

export default function Home() {
    const { user } = useAuth()
    const { balance, savings, checking, transactions, loading } = useBank()
    const c = useCssColors(VIZ)
    const [region, setRegion] = useState(null)
    const [showQr, setShowQr] = useState(false)
    const [photo, setPhoto] = useState(null)
    const [hidden, setHidden] = useState(false)
    const [range, setRange] = useState('30')
    const [openTx, setOpenTx] = useState(null)

    useEffect(() => { fetchDetectedRegion().then(setRegion).catch(() => { }) }, [])

    const last30 = useMemo(() => totals(withinDays(transactions, 30)), [transactions])
    const trend = useMemo(() => balanceSeries(transactions, balance, Number(range)), [transactions, balance, range])
    const flow = useMemo(() => monthlyFlow(transactions, 6), [transactions])
    const cats = useMemo(() => spendByCategory(withinDays(transactions, 90), 5), [transactions])
    const catColor = (cat, i) => (cat.other ? c['viz-other'] : c[`viz-${i + 1}`])

    const actions = [
        { id: 'transfer', label: 'Transfer', icon: ArrowLeftRight, color: BSColors.primary, to: '/dashboard/transfer' },
        { id: 'pay', label: 'Pay', icon: CreditCard, color: BSColors.accent, to: '/dashboard/payment' },
        { id: 'shop', label: 'Shop', icon: ShoppingBag, color: BSColors.successDark, to: '/dashboard/shop' },
        { id: 'chat', label: 'Chat', icon: MessageCircle, color: BSColors.purple, to: '/dashboard/chat' },
        { id: 'region', label: 'Region', icon: Globe, color: BSColors.infoDark, to: '/dashboard/currency' },
    ]

    // The app opens the camera to scan a QR code; the browser equivalent is picking or capturing a photo.
    const onPhoto = (e) => {
        const file = e.target.files?.[0]
        if (!file) return
        setPhoto(URL.createObjectURL(file))
        toast.success('Photo captured')
    }

    const recent = transactions.slice(0, RECENT_COUNT)
    const money = (n) => (hidden ? '••••••' : fmtMoney(n))
    const axisTick = { fill: c['bs-muted'], fontSize: 11 }

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
                <div style={{ minWidth: 0 }}>
                    <p style={{ color: BSColors.darkGray, fontSize: 14 }}>{greeting()},</p>
                    <h1 data-testid="user-name" className="one-line" style={{ fontSize: 24, fontWeight: 800, color: BSColors.textPrimary }}>{user?.fullName}</h1>
                </div>
                {region && (
                    <Link to="/dashboard/currency" data-testid="location-badge" style={{ display: 'flex', alignItems: 'center', gap: 6, background: BSColors.primaryBg, color: BSColors.primary, padding: '6px 12px', borderRadius: 20, fontSize: 13, fontWeight: 700, textDecoration: 'none', maxWidth: '100%' }}>
                        <Globe size={14} /> <span className="one-line">{[region.city, region.country].filter(Boolean).join(', ')}</span>
                    </Link>
                )}
            </div>

            {/* Balance hero */}
            <div data-testid="balance-card" style={{ background: 'var(--bs-hero)', color: '#fff', borderRadius: 18, padding: 'clamp(18px, 4vw, 26px)', marginBottom: 16, position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', right: -60, top: -60, width: 220, height: 220, borderRadius: '50%', background: 'rgba(255,255,255,0.07)' }} />
                <div style={{ position: 'absolute', right: 60, bottom: -90, width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: 0.8, fontSize: 13 }}>
                    <Wallet size={15} /> Total Balance
                    <button type="button" data-testid="toggle-balance" aria-label={hidden ? 'Show balance' : 'Hide balance'} onClick={() => setHidden(!hidden)} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: 8, color: '#fff', cursor: 'pointer', display: 'flex', padding: 4 }}>
                        {hidden ? <Eye size={14} /> : <EyeOff size={14} />}
                    </button>
                </div>
                <div data-testid="balance-amount" style={{ fontSize: 'clamp(28px, 6vw, 38px)', fontWeight: 800, margin: '4px 0 18px', letterSpacing: -0.5 }}>
                    {loading && !balance ? <Shimmer width={180} height={36} style={{ background: 'rgba(255,255,255,0.25)' }} /> : money(balance)}
                </div>
                <div style={{ display: 'flex', gap: 'clamp(16px, 5vw, 40px)', flexWrap: 'wrap', position: 'relative' }}>
                    <div><div style={{ opacity: 0.7, fontSize: 12 }}>Savings</div><div data-testid="savings-amount" style={{ fontWeight: 700 }}>{money(savings)}</div></div>
                    <div><div style={{ opacity: 0.7, fontSize: 12 }}>Checking</div><div data-testid="checking-amount" style={{ fontWeight: 700 }}>{money(checking)}</div></div>
                    <div><div style={{ opacity: 0.7, fontSize: 12 }}>Net (30 days)</div><div data-testid="net-30" style={{ fontWeight: 700 }}>{hidden ? '••••' : `${last30.net >= 0 ? '+' : '-'}${fmtMoney(Math.abs(last30.net))}`}</div></div>
                </div>
            </div>

            {/* Quick actions */}
            <div style={{ ...cardStyle, marginBottom: 16, padding: 14 }}>
                <div className="quick-actions-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6 }}>
                    {actions.map(({ id, label, icon, color, to }) => (
                        <Link key={id} to={to} data-testid={`action-${id}`} className="row-hover" style={{ textDecoration: 'none', textAlign: 'center', padding: '10px 4px', borderRadius: 12 }}>
                            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 6 }}><IconBadge icon={icon} color={color} size={44} /></div>
                            <div className="one-line" style={{ fontSize: 12, fontWeight: 700, color: BSColors.textSecondary }}>{label}</div>
                        </Link>
                    ))}
                    <button type="button" data-testid="action-scan-qr" className="row-hover" onClick={() => setShowQr(true)} style={{ background: 'none', border: 'none', lineHeight: 'inherit', cursor: 'pointer', textAlign: 'center', padding: '10px 4px', fontFamily: 'Urbanist,sans-serif', borderRadius: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 6 }}><IconBadge icon={Camera} color={BSColors.errorDark} size={44} /></div>
                        <div className="one-line" style={{ fontSize: 12, fontWeight: 700, color: BSColors.textSecondary }}>Scan QR</div>
                    </button>
                </div>
            </div>

            {/* KPIs */}
            <div className="stat-grid" style={{ marginBottom: 16 }}>
                <StatCard testId="kpi-income" icon={ArrowDownLeft} color={BSColors.successDark} label="Money in" value={fmtMoney(last30.income)} sub="Last 30 days" />
                <StatCard testId="kpi-spend" icon={ArrowUpRight} color={BSColors.errorDark} label="Money out" value={fmtMoney(last30.expenses)} sub="Last 30 days" />
                <StatCard testId="kpi-count" icon={Receipt} color={BSColors.primary} label="Transactions" value={last30.count} sub="Last 30 days" />
                <StatCard testId="kpi-avg" icon={TrendingUp} color={BSColors.purple} label="Avg. spend" value={fmtMoney(last30.expenses / Math.max(1, withinDays(transactions, 30).filter((t) => t.type !== 'credit').length))} sub="Per payment, 30 days" />
            </div>

            <div className="home-grid" style={{ marginBottom: 16 }}>
                {/* Balance trend */}
                <div style={cardStyle} data-testid="chart-balance">
                    <SectionTitle action={<Segmented testId="trend-range" options={[['7', '7D'], ['30', '30D'], ['90', '90D']]} value={range} onChange={setRange} />}>Balance trend</SectionTitle>
                    <div style={{ height: 220 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={trend} margin={{ top: 6, right: 6, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="balFill" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor={c['viz-1']} stopOpacity={0.28} />
                                        <stop offset="100%" stopColor={c['viz-1']} stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid stroke={c['viz-grid']} vertical={false} />
                                <XAxis dataKey="label" tick={axisTick} axisLine={false} tickLine={false} minTickGap={24} />
                                <YAxis tick={axisTick} axisLine={false} tickLine={false} width={56} tickFormatter={compactMoney} domain={['auto', 'auto']} />
                                <Tooltip content={<ChartTip />} cursor={{ stroke: c['bs-muted'], strokeDasharray: '3 3' }} />
                                <Area type="monotone" dataKey="balance" name="Balance" stroke={c['viz-1']} strokeWidth={2} fill="url(#balFill)" activeDot={{ r: 5, strokeWidth: 2, stroke: c['bs-surface'] }} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Spending by category */}
                <div style={cardStyle} data-testid="chart-categories">
                    <SectionTitle>Spending by category <span style={{ fontWeight: 600, fontSize: 12, color: BSColors.darkGray }}>· 90d</span></SectionTitle>
                    {cats.length === 0 ? <EmptyState icon={ShoppingBag} title="No spending yet" /> : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                            <div style={{ width: 150, height: 150, flexShrink: 0, margin: '0 auto' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={cats} dataKey="value" nameKey="name" innerRadius={46} outerRadius={70} paddingAngle={2} stroke={c['bs-surface']} strokeWidth={2}>
                                            {cats.map((cat, i) => <Cell key={cat.name} fill={catColor(cat, i)} />)}
                                        </Pie>
                                        <Tooltip content={<ChartTip />} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                                {cats.map((cat, i) => (
                                    <div key={cat.name} data-testid={`category-row-${cat.name.toLowerCase().replace(/\W+/g, '-')}`} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', fontSize: 13 }}>
                                        <span style={{ width: 10, height: 10, borderRadius: 3, background: catColor(cat, i), flexShrink: 0 }} />
                                        <span className="one-line" style={{ flex: 1, color: BSColors.textSecondary }}>{cat.name}</span>
                                        <span style={{ color: BSColors.darkGray, fontSize: 12 }}>{Math.round(cat.share * 100)}%</span>
                                        <strong style={{ minWidth: 64, textAlign: 'right' }}>{compactMoney(cat.value)}</strong>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="home-grid">
                {/* Recent transactions — the latest three, with a link to everything */}
                <div style={cardStyle} data-testid="recent-transactions">
                    <SectionTitle action={<Link to="/dashboard/transactions" data-testid="see-all-transactions" style={{ color: BSColors.primary, fontSize: 13, fontWeight: 700, textDecoration: 'none' }}>View all →</Link>}>Recent transactions</SectionTitle>
                    {loading && recent.length === 0 ? <Spinner rows={3} /> : recent.length === 0 ? (
                        <EmptyState icon={Receipt} title="No transactions yet" text="Send money or shop to see activity here." />
                    ) : recent.map((tx, i) => <TransactionRow key={tx.id} tx={tx} onClick={setOpenTx} last={i === recent.length - 1} />)}
                    {transactions.length > RECENT_COUNT && (
                        <Link to="/dashboard/transactions" data-testid="view-more-transactions" style={{ display: 'block', textAlign: 'center', marginTop: 10, padding: 10, borderRadius: 10, background: BSColors.primaryBg, color: BSColors.primary, fontWeight: 700, fontSize: 13, textDecoration: 'none' }}>
                            View {transactions.length - RECENT_COUNT} more transaction{transactions.length - RECENT_COUNT === 1 ? '' : 's'}
                        </Link>
                    )}
                </div>

                {/* Income vs spending by month */}
                <div style={cardStyle} data-testid="chart-cashflow">
                    <SectionTitle>Cash flow · 6 months</SectionTitle>
                    <div style={{ display: 'flex', gap: 14, fontSize: 12, color: BSColors.textSecondary, marginBottom: 6 }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: c['viz-1'] }} /> Money in</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: c['viz-2'] }} /> Money out</span>
                    </div>
                    <div style={{ height: 200 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={flow} margin={{ top: 6, right: 6, left: 0, bottom: 0 }} barGap={2} barCategoryGap="28%">
                                <CartesianGrid stroke={c['viz-grid']} vertical={false} />
                                <XAxis dataKey="label" tick={axisTick} axisLine={false} tickLine={false} />
                                <YAxis tick={axisTick} axisLine={false} tickLine={false} width={52} tickFormatter={compactMoney} />
                                <Tooltip content={<ChartTip />} cursor={{ fill: c['viz-grid'] }} />
                                <Bar dataKey="income" name="Money in" fill={c['viz-1']} radius={[4, 4, 0, 0]} />
                                <Bar dataKey="expenses" name="Money out" fill={c['viz-2']} radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {openTx && <TransactionDetailModal tx={openTx} onClose={() => setOpenTx(null)} />}

            {showQr && (
                <Modal title="Scan QR" testId="qr-modal" onClose={() => setShowQr(false)}
                    footer={<Button variant="secondary" data-testid="qr-close" onClick={() => setShowQr(false)} style={{ flex: 1 }}>Close</Button>}>
                    <p style={{ fontSize: 14, color: BSColors.darkGray, marginBottom: 12 }}>Take or choose a photo of the QR code. On a phone this opens the rear camera.</p>
                    <label style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: 24, border: `2px dashed ${BSColors.mediumGray}`, borderRadius: 12, cursor: 'pointer', color: BSColors.textSecondary, fontWeight: 700, fontSize: 14 }}>
                        <Camera size={26} color={BSColors.primary} /> Open camera / choose photo
                        <input type="file" accept="image/*" capture="environment" data-testid="qr-file-input" onChange={onPhoto} className="file-input-hidden" />
                    </label>
                    {photo && <img src={photo} alt="Captured" data-testid="qr-photo" style={{ width: '100%', borderRadius: 10, marginTop: 12 }} />}
                </Modal>
            )}
        </div>
    )
}
