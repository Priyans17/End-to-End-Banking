import { RefreshCw, Wifi, WifiOff } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Button, PageHeader } from '../../components/ui/ui'
import { cardStyle } from '../../constants/styles'
import { BSColors } from '../../constants/theme'

// Latency-based speed estimate, same method and thresholds as the app's Network screen.
const PING_URLS = [
    'https://www.google.com/generate_204',
    'https://connectivitycheck.gstatic.com/generate_204',
    'https://www.cloudflare.com/cdn-cgi/trace',
]

async function timedFetch(url, timeoutMs) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    const start = Date.now()
    try {
        // no-cors: the response is opaque, but we only need to know the round trip completed
        await fetch(url, { method: 'GET', mode: 'no-cors', cache: 'no-store', signal: controller.signal })
        clearTimeout(timer)
        return { ok: true, elapsed: Date.now() - start }
    } catch {
        clearTimeout(timer)
        return { ok: false, elapsed: timeoutMs }
    }
}

async function measureSpeedMbps() {
    const results = await Promise.all(PING_URLS.map((u) => timedFetch(u, 4000)))
    const ok = results.filter((r) => r.ok)
    if (ok.length === 0) throw new Error('No connectivity')
    const avg = ok.reduce((s, r) => s + r.elapsed, 0) / ok.length
    if (avg < 50) return 80
    if (avg < 150) return 30
    if (avg < 300) return 12
    if (avg < 600) return 4
    if (avg < 1500) return 1
    return 0.2
}

const profileFor = (m) => (m >= 100 ? '5G / Fibre' : m >= 25 ? '4G LTE' : m >= 10 ? '4G' : m >= 3 ? '3G' : m >= 0.5 ? '2G / Edge' : 'Very Slow')
const labelFor = (m) => (m >= 100 ? 'Excellent' : m >= 25 ? 'Good' : m >= 5 ? 'Fair' : 'Slow')

export default function Network() {
    const [online, setOnline] = useState(null)
    const [speed, setSpeed] = useState(null)
    const [checking, setChecking] = useState(false)

    const check = useCallback(async () => {
        setChecking(true); setSpeed(null); setOnline(null)
        try { const s = await measureSpeedMbps(); setOnline(true); setSpeed(s) }
        catch { setOnline(navigator.onLine) }
        setChecking(false)
    }, [])
    useEffect(() => { Promise.resolve().then(check) }, [check])

    const isOnline = online === true
    const color = online === null ? BSColors.slate300 : isOnline ? BSColors.success : BSColors.error
    const speedColor = speed === null ? color : speed >= 25 ? BSColors.success : speed >= 5 ? BSColors.warning : BSColors.error
    const statusText = checking ? 'Measuring...' : online === null ? 'Checking...' : isOnline ? 'Online' : 'Offline'

    const rows = [
        ['Connection Status', checking || online === null ? '—' : isOnline ? 'Online' : 'Offline', 'network-status'],
        ['Network Profile', speed !== null ? profileFor(speed) : '—', 'network-profile'],
        ['Estimated Speed', speed !== null ? `${speed} Mbps` : '—', 'network-speed'],
        ['Quality', speed !== null ? labelFor(speed) : '—', 'network-quality'],
    ]

    return (
        <div style={{ maxWidth: 560 }}>
            <PageHeader title="Network Status" action={<Button variant="secondary" data-testid="recheck-network-btn" onClick={check} loading={checking}><RefreshCw size={15} /> Re-check</Button>} />
            <div style={{ ...cardStyle, textAlign: 'center', background: online === null ? BSColors.lightGray : isOnline ? BSColors.successBg : BSColors.errorBg, borderColor: color + '40', marginBottom: 16 }}>
                {isOnline || online === null ? <Wifi size={48} color={color} /> : <WifiOff size={48} color={color} />}
                <div data-testid="network-state" style={{ fontSize: 24, fontWeight: 800, color, marginTop: 6 }}>{statusText}</div>
                <p style={{ color: BSColors.darkGray, fontSize: 14 }}>
                    {checking ? 'Measuring your connection...' : isOnline ? 'Your device is connected to the internet.' : 'Your device is not connected to the internet.'}
                </p>
            </div>
            <div style={cardStyle}>
                {rows.map(([label, value, id], i) => (
                    <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '11px 0', borderBottom: i < rows.length - 1 ? `1px solid ${BSColors.lightGray}` : 'none', fontSize: 14 }}>
                        <span style={{ color: BSColors.darkGray }}>{label}</span>
                        <strong data-testid={id} style={{ color: label === 'Estimated Speed' || label === 'Quality' ? speedColor : undefined }}>{value}</strong>
                    </div>
                ))}
            </div>
            <p style={{ fontSize: 12, color: BSColors.darkGray, marginTop: 12 }}>Speed is estimated from round-trip latency to a few public endpoints. Wi-Fi and signal details are not available in a browser.</p>
        </div>
    )
}
