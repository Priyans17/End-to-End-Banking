import { Activity, CheckCircle2, Download, Gauge, History, RefreshCw, Server, Signal, Wifi, WifiOff, XCircle } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Badge, Button, IconBadge, InfoRow, PageHeader, StatCard } from '../../components/ui/ui'
import { cardStyle } from '../../constants/styles'
import { BSColors, tint } from '../../constants/theme'
import { API_URL } from '../../lib/api'

// Latency is measured as the round trip of a tiny request to a few public endpoints;
// download speed by timing a ~1 MB CORS-enabled file from a public CDN.
const ENDPOINTS = [
    ['Google', 'https://www.google.com/generate_204'],
    ['Cloudflare', 'https://www.cloudflare.com/cdn-cgi/trace'],
    ['jsDelivr CDN', 'https://cdn.jsdelivr.net/npm/react@19/package.json'],
]
const SPEED_FILE = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js'

async function timedFetch(url, timeoutMs = 5000, mode = 'no-cors') {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    const start = performance.now()
    try {
        await fetch(`${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}`, { mode, cache: 'no-store', signal: controller.signal })
        return { ok: true, ms: Math.round(performance.now() - start) }
    } catch {
        return { ok: false, ms: null }
    } finally { clearTimeout(timer) }
}

async function measureDownloadMbps() {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 15000)
    try {
        const start = performance.now()
        const res = await fetch(`${SPEED_FILE}?t=${Date.now()}`, { cache: 'no-store', signal: controller.signal })
        const buf = await res.arrayBuffer()
        const secs = (performance.now() - start) / 1000
        return { mbps: Math.round(((buf.byteLength * 8) / secs / 1e6) * 10) / 10, bytes: buf.byteLength }
    } finally { clearTimeout(timer) }
}

const profileFor = (mbps, rtt) => {
    if (mbps == null) return rtt == null ? '—' : rtt < 60 ? 'Broadband / Wi-Fi' : rtt < 150 ? '4G LTE' : rtt < 400 ? '3G' : '2G / Edge'
    return mbps >= 50 ? 'Broadband / 5G' : mbps >= 10 ? '4G LTE' : mbps >= 2 ? '3G' : mbps >= 0.3 ? '2G / Edge' : 'Very slow'
}
const qualityFor = (mbps, rtt) => {
    const score = (mbps ?? 10) >= 25 && (rtt ?? 0) < 100 ? 3 : (mbps ?? 5) >= 5 && (rtt ?? 0) < 300 ? 2 : 1
    return score === 3 ? ['Excellent', 'success'] : score === 2 ? ['Fair', 'warning'] : ['Poor', 'error']
}
const stamp = () => new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })

export default function Network() {
    const [online, setOnline] = useState(navigator.onLine)
    const [checking, setChecking] = useState(false)
    const [pings, setPings] = useState([])
    const [speed, setSpeed] = useState(null)
    const [speedErr, setSpeedErr] = useState('')
    const [api, setApi] = useState(null)
    const [log, setLog] = useState(() => [{ t: stamp(), text: navigator.onLine ? 'Page opened — online' : 'Page opened — offline', ok: navigator.onLine }])
    const [conn, setConn] = useState(() => navigator.connection ? { ...pickConn(navigator.connection) } : null)
    const alive = useRef(true)

    const addLog = (text, ok) => setLog((l) => [{ t: stamp(), text, ok }, ...l].slice(0, 12))

    const check = useCallback(async () => {
        setChecking(true); setSpeed(null); setSpeedErr(''); setPings([]); setApi(null)
        const results = await Promise.all(ENDPOINTS.map(async ([name, url]) => ({ name, ...(await timedFetch(url)) })))
        if (!alive.current) return
        setPings(results)
        const apiRes = await timedFetch(API_URL, 8000)
        if (!alive.current) return
        setApi(apiRes)
        // Online = the browser says so AND something (a public endpoint or our API) answered.
        // Some networks block individual test sites, so one failure alone isn't "offline".
        const anyOk = navigator.onLine && (results.some((r) => r.ok) || apiRes.ok)
        setOnline(anyOk)
        if (anyOk && results.some((r) => r.ok)) {
            try { const s = await measureDownloadMbps(); if (alive.current) setSpeed(s) }
            catch { if (alive.current) setSpeedErr('Speed test could not complete') }
        }
        if (alive.current) {
            setChecking(false)
            addLog(anyOk ? 'Connection check completed' : 'Connection check failed — nothing reachable', anyOk)
        }
    }, [])

    useEffect(() => {
        alive.current = true
        Promise.resolve().then(check)
        const up = () => { setOnline(true); addLog('Browser reported: back online', true) }
        const down = () => { setOnline(false); addLog('Browser reported: connection lost', false) }
        window.addEventListener('online', up)
        window.addEventListener('offline', down)
        const c = navigator.connection
        const onConn = () => { setConn(pickConn(c)); addLog(`Network type changed to ${c.effectiveType?.toUpperCase() || 'unknown'}`, true) }
        c?.addEventListener?.('change', onConn)
        return () => {
            alive.current = false
            window.removeEventListener('online', up)
            window.removeEventListener('offline', down)
            c?.removeEventListener?.('change', onConn)
        }
    }, [check])

    const okPings = pings.filter((p) => p.ok)
    const avg = okPings.length ? Math.round(okPings.reduce((s, p) => s + p.ms, 0) / okPings.length) : null
    const jitter = okPings.length > 1 ? Math.round(Math.max(...okPings.map((p) => p.ms)) - Math.min(...okPings.map((p) => p.ms))) : null
    const [quality, qualityTone] = qualityFor(speed?.mbps, avg)
    const color = online ? BSColors.successDark : BSColors.errorDark
    const statusText = checking && !pings.length ? 'Checking...' : online ? 'Online' : 'Offline'

    return (
        <div>
            <PageHeader title="Network" subtitle="Live connectivity, latency and speed for this device"
                action={<Button variant="secondary" data-testid="recheck-network-btn" onClick={check} loading={checking}><RefreshCw size={15} /> {checking ? 'Testing...' : 'Run test'}</Button>} />

            <div style={{ ...cardStyle, display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap', marginBottom: 16, background: online ? BSColors.successBg : BSColors.errorBg, borderColor: tint(color, 35) }}>
                <div style={{ width: 64, height: 64, borderRadius: 18, background: tint(color, 15), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {online ? <Wifi size={32} color={color} /> : <WifiOff size={32} color={color} />}
                </div>
                <div style={{ flex: '1 1 200px' }}>
                    <div data-testid="network-state" style={{ fontSize: 26, fontWeight: 800, color }}>{statusText}</div>
                    <p style={{ color: BSColors.textSecondary, fontSize: 14 }}>{online ? 'This device is connected to the internet.' : 'This device is not connected to the internet. Changes will be detected automatically.'}</p>
                </div>
                <Badge tone={online ? qualityTone : 'error'} testId="network-quality-badge">{checking ? 'Measuring' : online ? quality : 'No connection'}</Badge>
            </div>

            <div className="stat-grid" style={{ marginBottom: 16 }}>
                <StatCard testId="network-speed" icon={Download} color={BSColors.primary} label="Download" value={speed ? `${speed.mbps} Mbps` : checking ? '...' : '—'} sub={speed ? `${(speed.bytes / 1e6).toFixed(1)} MB test file` : speedErr || ' '} />
                <StatCard testId="network-latency" icon={Activity} color={BSColors.purple} label="Latency" value={avg != null ? `${avg} ms` : checking ? '...' : '—'} sub="average round trip" />
                <StatCard testId="network-jitter" icon={Gauge} color={BSColors.warningDark} label="Jitter" value={jitter != null ? `${jitter} ms` : checking ? '...' : '—'} sub="spread between endpoints" />
                <StatCard testId="network-profile" icon={Signal} color={BSColors.infoDark} label="Network profile" value={checking && !speed ? '...' : profileFor(speed?.mbps, avg)} sub="estimated" />
            </div>

            <div className="info-grid">
                <div style={cardStyle} data-testid="network-endpoints">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}><IconBadge icon={Server} color={BSColors.primary} size={32} /><strong>Endpoint checks</strong></div>
                    {[...ENDPOINTS.map(([name]) => pings.find((p) => p.name === name) || { name }), { name: 'BStack Bank API', ...(api || {}) }].map((p, i, arr) => (
                        <div key={p.name} data-testid={`endpoint-${p.name.toLowerCase().replace(/\W+/g, '-')}`} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 0', borderBottom: i < arr.length - 1 ? `1px solid ${BSColors.lightGray}` : 'none', fontSize: 14 }}>
                            {p.ok === undefined ? <span className="shimmer" style={{ width: 16, height: 16, borderRadius: 8 }} /> : p.ok ? <CheckCircle2 size={16} color={BSColors.successDark} /> : <XCircle size={16} color={BSColors.errorDark} />}
                            <span style={{ flex: 1 }}>{p.name}</span>
                            <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{p.ok ? `${p.ms} ms` : p.ok === false ? 'Unreachable' : '—'}</strong>
                        </div>
                    ))}
                </div>

                <div style={cardStyle} data-testid="network-connection-info">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}><IconBadge icon={Signal} color={BSColors.infoDark} size={32} /><strong>Connection details</strong></div>
                    <InfoRow label="Status" value={online ? 'Online' : 'Offline'} testId="network-status" />
                    <InfoRow label="Quality" value={checking ? 'Measuring' : online ? quality : '—'} testId="network-quality" />
                    <InfoRow label="Effective type" value={conn?.effectiveType ? conn.effectiveType.toUpperCase() : 'Not reported'} testId="network-effective-type" />
                    <InfoRow label="Reported downlink" value={conn?.downlink != null ? `${conn.downlink} Mbps` : 'Not reported'} />
                    <InfoRow label="Reported RTT" value={conn?.rtt != null ? `${conn.rtt} ms` : 'Not reported'} />
                    <InfoRow label="Data saver" value={conn ? (conn.saveData ? 'On' : 'Off') : 'Not reported'} last />
                    {!conn && <p style={{ fontSize: 12, color: BSColors.darkGray, marginTop: 6 }}>This browser doesn’t expose the Network Information API (Safari and Firefox). Measured values above still apply.</p>}
                </div>

                <div style={{ ...cardStyle, gridColumn: '1 / -1' }} data-testid="network-log">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}><IconBadge icon={History} color={BSColors.purple} size={32} /><strong>Activity log</strong></div>
                    {log.map((e, i) => (
                        <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '8px 0', borderBottom: i < log.length - 1 ? `1px solid ${BSColors.lightGray}` : 'none', fontSize: 13 }}>
                            <span style={{ width: 8, height: 8, borderRadius: 4, background: e.ok ? BSColors.successDark : BSColors.errorDark, flexShrink: 0 }} />
                            <span style={{ color: BSColors.darkGray, fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>{e.t}</span>
                            <span className="one-line">{e.text}</span>
                        </div>
                    ))}
                    <p style={{ fontSize: 12, color: BSColors.darkGray, marginTop: 8 }}>Toggle airplane mode or apply a network throttling profile on BrowserStack — status changes are logged here instantly.</p>
                </div>
            </div>
        </div>
    )
}

function pickConn(c) {
    return { effectiveType: c.effectiveType, downlink: c.downlink, rtt: c.rtt, saveData: c.saveData }
}
