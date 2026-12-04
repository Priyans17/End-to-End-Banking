import {
    BatteryCharging, Bell, Camera, ClipboardCheck, Compass, Cpu, Expand, MapPin, Mic, Monitor, Share2, Smartphone, Vibrate,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { Badge, Button, IconBadge, InfoRow, PageHeader } from '../../components/ui/ui'
import { cardStyle } from '../../constants/styles'
import { BSColors } from '../../constants/theme'

// Reads OS / browser / device type from the user agent (plus UA Client Hints where available).
function parseUA() {
    const ua = navigator.userAgent
    const uad = navigator.userAgentData
    const os = /Windows NT 10/.test(ua) ? 'Windows 10/11' : /Windows/.test(ua) ? 'Windows'
        : /iPhone|iPad|iPod/.test(ua) ? `iOS ${(ua.match(/OS (\d+)[._](\d+)/) || []).slice(1).join('.')}`.trim()
            : /Mac OS X/.test(ua) ? (navigator.maxTouchPoints > 1 ? 'iPadOS' : `macOS ${(ua.match(/Mac OS X (\d+)[._](\d+)/) || []).slice(1).join('.')}`.trim())
                : /Android/.test(ua) ? `Android ${(ua.match(/Android ([\d.]+)/) || [])[1] || ''}`.trim()
                    : /CrOS/.test(ua) ? 'ChromeOS' : /Linux/.test(ua) ? 'Linux' : 'Unknown'
    const browser = /Edg\//.test(ua) ? `Edge ${ua.match(/Edg\/(\d+)/)[1]}`
        : /SamsungBrowser/.test(ua) ? `Samsung Internet ${ua.match(/SamsungBrowser\/(\d+)/)[1]}`
            : /OPR\//.test(ua) ? `Opera ${ua.match(/OPR\/(\d+)/)[1]}`
                : /Firefox\//.test(ua) ? `Firefox ${ua.match(/Firefox\/(\d+)/)[1]}`
                    : /CriOS\//.test(ua) ? `Chrome (iOS) ${ua.match(/CriOS\/(\d+)/)[1]}`
                        : /Chrome\//.test(ua) ? `Chrome ${ua.match(/Chrome\/(\d+)/)[1]}`
                            : /Safari\//.test(ua) ? `Safari ${(ua.match(/Version\/([\d.]+)/) || [])[1] || ''}`.trim() : 'Unknown'
    const mobile = uad?.mobile ?? /Mobi|Android|iPhone/.test(ua)
    const tablet = /iPad|Tablet/.test(ua) || (/Mac OS X/.test(ua) && navigator.maxTouchPoints > 1) || (/Android/.test(ua) && !/Mobi/.test(ua))
    return { os, browser, type: tablet ? 'Tablet' : mobile ? 'Mobile' : 'Desktop' }
}

const orientationNow = () => screen.orientation?.type?.replace('-primary', '').replace('-secondary', ' (flipped)') || (window.innerWidth > window.innerHeight ? 'landscape' : 'portrait')

function useViewport() {
    const [vp, setVp] = useState({ w: window.innerWidth, h: window.innerHeight, o: orientationNow() })
    useEffect(() => {
        const on = () => setVp({ w: window.innerWidth, h: window.innerHeight, o: orientationNow() })
        window.addEventListener('resize', on)
        screen.orientation?.addEventListener?.('change', on)
        return () => { window.removeEventListener('resize', on); screen.orientation?.removeEventListener?.('change', on) }
    }, [])
    return vp
}

const PERM_TONE = { granted: 'success', denied: 'error', prompt: 'neutral', unsupported: 'neutral' }

function Tile({ icon, color, title, desc, perm, children, testId }) {
    return (
        <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 10 }} data-testid={testId}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <IconBadge icon={icon} color={color} size={36} />
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="one-line" style={{ fontWeight: 800 }}>{title}</div>
                    <div className="one-line" style={{ fontSize: 12, color: BSColors.darkGray }}>{desc}</div>
                </div>
                {perm && <Badge tone={PERM_TONE[perm] || 'neutral'} testId={testId ? `${testId}-permission` : undefined}>{perm === 'unsupported' ? 'N/A' : perm}</Badge>}
            </div>
            {children}
        </div>
    )
}

export default function DeviceInfo() {
    const ua = useState(parseUA)[0]
    const vp = useViewport()
    const [perms, setPerms] = useState({})
    const [battery, setBattery] = useState(null)
    const [geo, setGeo] = useState(null)
    const [geoBusy, setGeoBusy] = useState(false)
    const [cam, setCam] = useState(null) // MediaStream
    const [snap, setSnap] = useState(null)
    const [micLevel, setMicLevel] = useState(null)
    const [motion, setMotion] = useState(null)
    const videoRef = useRef(null)
    const micRef = useRef(null)
    const motionRef = useRef(null)

    // Permission states (where the Permissions API supports the name).
    const refreshPerms = async () => {
        const names = ['geolocation', 'camera', 'microphone', 'notifications', 'clipboard-read']
        const out = {}
        for (const n of names) {
            try { out[n] = (await navigator.permissions.query({ name: n })).state } catch { out[n] = 'unsupported' }
        }
        if (typeof Notification !== 'undefined' && out.notifications === 'unsupported') out.notifications = Notification.permission === 'default' ? 'prompt' : Notification.permission
        setPerms(out)
    }
    useEffect(() => {
        Promise.resolve().then(refreshPerms)
        navigator.getBattery?.().then((b) => {
            const read = () => setBattery({ level: Math.round(b.level * 100), charging: b.charging })
            read(); b.addEventListener('levelchange', read); b.addEventListener('chargingchange', read)
        }).catch(() => { })
    }, [])

    // Stop camera / mic / motion on leave.
    useEffect(() => () => {
        cam?.getTracks().forEach((t) => t.stop())
    }, [cam])
    useEffect(() => { if (cam && videoRef.current) videoRef.current.srcObject = cam }, [cam])
    useEffect(() => () => {
        micRef.current?.stop?.()
        if (motionRef.current) window.removeEventListener('deviceorientation', motionRef.current)
    }, [])

    const locate = () => {
        if (!navigator.geolocation) { toast.error('Geolocation is not supported'); return }
        setGeoBusy(true)
        navigator.geolocation.getCurrentPosition(
            (p) => { setGeo({ lat: p.coords.latitude, lon: p.coords.longitude, acc: Math.round(p.coords.accuracy) }); setGeoBusy(false); refreshPerms() },
            (e) => { setGeo({ error: e.message || 'Location unavailable' }); setGeoBusy(false); refreshPerms() },
            { enableHighAccuracy: true, timeout: 15000 },
        )
    }

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
            setCam(stream); setSnap(null)
        } catch (e) { toast.error(e.message || 'Camera unavailable') }
        refreshPerms()
    }
    const stopCamera = () => { cam?.getTracks().forEach((t) => t.stop()); setCam(null) }
    const takeSnap = () => {
        const v = videoRef.current
        if (!v) return
        const c = document.createElement('canvas')
        c.width = v.videoWidth; c.height = v.videoHeight
        c.getContext('2d').drawImage(v, 0, 0)
        setSnap(c.toDataURL('image/jpeg', 0.85))
        toast.success('Photo captured')
    }

    const testMic = async () => {
        if (micRef.current) { micRef.current.stop(); micRef.current = null; setMicLevel(null); return }
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
            const ctx = new AudioContext()
            const analyser = ctx.createAnalyser()
            ctx.createMediaStreamSource(stream).connect(analyser)
            const data = new Uint8Array(analyser.frequencyBinCount)
            let raf
            const tick = () => { analyser.getByteFrequencyData(data); setMicLevel(Math.min(100, Math.round(data.reduce((s, x) => s + x, 0) / data.length * 1.6))); raf = requestAnimationFrame(tick) }
            tick()
            micRef.current = { stop: () => { cancelAnimationFrame(raf); stream.getTracks().forEach((t) => t.stop()); ctx.close() } }
        } catch (e) { toast.error(e.message || 'Microphone unavailable') }
        refreshPerms()
    }

    const notify = async () => {
        if (typeof Notification === 'undefined') { toast.error('Notifications are not supported in this browser'); return }
        const p = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission()
        refreshPerms()
        if (p !== 'granted') { toast.error('Notification permission was not granted'); return }
        new Notification('BStack Bank', { body: 'You received $250.00 from Alex Johnson.', icon: '/favicon.png' })
        toast.success('Notification sent')
    }

    const clipboard = async () => {
        const text = `BStack clipboard test ${new Date().toLocaleTimeString()}`
        try {
            await navigator.clipboard.writeText(text)
            let read = null
            try { read = await navigator.clipboard.readText() } catch { /* read may be blocked */ }
            toast.success(read === text ? 'Copied and read back successfully' : 'Copied to clipboard')
        } catch { toast.error('Clipboard access was blocked') }
        refreshPerms()
    }

    const vibrate = () => {
        if (!navigator.vibrate) { toast.error('Vibration is not supported on this device'); return }
        navigator.vibrate([200, 100, 200]); toast.success('Vibrating')
    }

    const startMotion = async () => {
        try {
            if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
                const r = await DeviceOrientationEvent.requestPermission()
                if (r !== 'granted') { toast.error('Motion permission denied'); return }
            }
            const on = (e) => setMotion({ a: Math.round(e.alpha ?? 0), b: Math.round(e.beta ?? 0), g: Math.round(e.gamma ?? 0) })
            if (motionRef.current) window.removeEventListener('deviceorientation', motionRef.current)
            motionRef.current = on
            window.addEventListener('deviceorientation', on)
            setMotion({ a: 0, b: 0, g: 0, waiting: true })
            setTimeout(() => setMotion((m) => (m?.waiting ? { ...m, none: true } : m)), 3000)
        } catch { toast.error('Motion sensors unavailable') }
    }

    const share = async () => {
        if (!navigator.share) { toast.error('Web Share is not supported here'); return }
        try { await navigator.share({ title: 'BStack Bank', text: 'Try the BStack Bank demo app', url: window.location.origin }) } catch { /* cancelled */ }
    }

    const fullscreen = () => {
        if (document.fullscreenElement) document.exitFullscreen()
        else document.documentElement.requestFullscreen?.().catch(() => toast.error('Fullscreen not allowed'))
    }

    const dark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    return (
        <div>
            <PageHeader title="Device & Sensors" subtitle="What this device and browser report, plus one-tap hardware tests" />

            <div className="info-grid" style={{ marginBottom: 16 }}>
                <div style={cardStyle} data-testid="device-section-system">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}><IconBadge icon={Smartphone} color={BSColors.primary} size={32} /><strong>Device</strong></div>
                    <InfoRow label="Device type" value={ua.type} testId="device-type" />
                    <InfoRow label="Operating system" value={ua.os} testId="device-os" />
                    <InfoRow label="Browser" value={ua.browser} testId="device-browser" />
                    <InfoRow label="Touch screen" value={navigator.maxTouchPoints > 0 ? `Yes (${navigator.maxTouchPoints} points)` : 'No'} testId="device-touch" />
                    <InfoRow label="CPU cores" value={navigator.hardwareConcurrency || '—'} />
                    <InfoRow label="Memory" value={navigator.deviceMemory ? `${navigator.deviceMemory} GB+` : 'Not reported'} last />
                </div>
                <div style={cardStyle} data-testid="device-section-display">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}><IconBadge icon={Monitor} color={BSColors.purple} size={32} /><strong>Display</strong></div>
                    <InfoRow label="Screen" value={`${screen.width} × ${screen.height}`} testId="device-screen" />
                    <InfoRow label="Viewport" value={`${vp.w} × ${vp.h}`} testId="device-viewport" />
                    <InfoRow label="Pixel ratio" value={`${window.devicePixelRatio}x`} testId="device-dpr" />
                    <InfoRow label="Orientation" value={vp.o} testId="device-orientation" />
                    <InfoRow label="Prefers dark mode" value={dark ? 'Yes' : 'No'} />
                    <InfoRow label="Reduced motion" value={reduced ? 'Yes' : 'No'} last />
                </div>
                <div style={cardStyle} data-testid="device-section-power">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}><IconBadge icon={BatteryCharging} color={BSColors.successDark} size={32} /><strong>Power & browser</strong></div>
                    <InfoRow label="Battery" value={battery ? `${battery.level}%` : 'Not reported'} testId="device-battery" />
                    <InfoRow label="Charging" value={battery ? (battery.charging ? 'Yes' : 'No') : '—'} />
                    <InfoRow label="Cookies" value={navigator.cookieEnabled ? 'Enabled' : 'Disabled'} />
                    <InfoRow label="Online" value={navigator.onLine ? 'Yes' : 'No'} />
                    <InfoRow label="Language" value={navigator.language} last />
                </div>
            </div>

            <div style={{ fontWeight: 800, fontSize: 16, margin: '4px 0 12px' }}>Hardware & permission tests</div>
            <div className="info-grid">
                <Tile icon={MapPin} color={BSColors.errorDark} title="GPS location" desc="Precise device location" perm={perms.geolocation} testId="test-geolocation">
                    {geo && (geo.error
                        ? <p data-testid="geo-error" style={{ color: BSColors.errorDark, fontSize: 13 }}>{geo.error}</p>
                        : <div data-testid="geo-result" style={{ fontSize: 13 }}>
                            <InfoRow label="Latitude" value={geo.lat.toFixed(5)} testId="geo-lat" />
                            <InfoRow label="Longitude" value={geo.lon.toFixed(5)} testId="geo-lon" />
                            <InfoRow label="Accuracy" value={`± ${geo.acc} m`} last />
                            <a href={`https://www.openstreetmap.org/?mlat=${geo.lat}&mlon=${geo.lon}#map=15/${geo.lat}/${geo.lon}`} target="_blank" rel="noreferrer" data-testid="geo-map-link" style={{ color: BSColors.primary, fontWeight: 700 }}>Open in map ↗</a>
                        </div>)}
                    <Button data-testid="geo-btn" onClick={locate} loading={geoBusy} style={{ marginTop: 'auto' }}>{geoBusy ? 'Locating...' : 'Get my location'}</Button>
                </Tile>

                <Tile icon={Camera} color={BSColors.primary} title="Camera" desc="Live preview and snapshot" perm={perms.camera} testId="test-camera">
                    {cam && <video ref={videoRef} autoPlay playsInline muted data-testid="camera-preview" style={{ width: '100%', borderRadius: 10, background: '#000', maxHeight: 220, objectFit: 'cover' }} />}
                    {snap && <img src={snap} alt="Snapshot" data-testid="camera-snapshot" style={{ width: '100%', borderRadius: 10 }} />}
                    <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                        {!cam ? <Button data-testid="camera-start" onClick={startCamera} style={{ flex: 1 }}>Open camera</Button> : <>
                            <Button data-testid="camera-snap" onClick={takeSnap} style={{ flex: 1 }}>Capture</Button>
                            <Button variant="secondary" data-testid="camera-stop" onClick={stopCamera} style={{ flex: 1 }}>Stop</Button>
                        </>}
                    </div>
                </Tile>

                <Tile icon={Mic} color={BSColors.purple} title="Microphone" desc="Live input level" perm={perms.microphone} testId="test-microphone">
                    {micLevel != null && (
                        <div data-testid="mic-level" aria-label={`Input level ${micLevel}%`} style={{ height: 10, borderRadius: 5, background: BSColors.lightGray, overflow: 'hidden' }}>
                            <div style={{ width: `${micLevel}%`, height: '100%', background: BSColors.purple, transition: 'width 80ms' }} />
                        </div>
                    )}
                    <Button data-testid="mic-btn" variant={micLevel != null ? 'secondary' : 'primary'} onClick={testMic} style={{ marginTop: 'auto' }}>{micLevel != null ? 'Stop listening' : 'Test microphone'}</Button>
                </Tile>

                <Tile icon={Bell} color={BSColors.warningDark} title="Notifications" desc="System notification" perm={perms.notifications} testId="test-notifications">
                    <Button data-testid="notify-btn" onClick={notify} style={{ marginTop: 'auto' }}>Send test notification</Button>
                </Tile>

                <Tile icon={ClipboardCheck} color={BSColors.successDark} title="Clipboard" desc="Write and read back text" perm={perms['clipboard-read']} testId="test-clipboard">
                    <Button data-testid="clipboard-btn" onClick={clipboard} style={{ marginTop: 'auto' }}>Run clipboard test</Button>
                </Tile>

                <Tile icon={Compass} color={BSColors.infoDark} title="Motion sensors" desc="Gyroscope / orientation" testId="test-motion">
                    {motion && (motion.none && motion.a === 0 && motion.b === 0
                        ? <p style={{ fontSize: 13, color: BSColors.darkGray }}>No motion data — this device may not have orientation sensors.</p>
                        : <div data-testid="motion-values" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, textAlign: 'center', fontSize: 12 }}>
                            {[['Alpha', motion.a], ['Beta', motion.b], ['Gamma', motion.g]].map(([k, v]) => (
                                <div key={k} style={{ background: BSColors.surfaceAlt, borderRadius: 8, padding: 8 }}><div style={{ color: BSColors.darkGray }}>{k}</div><strong style={{ fontSize: 16 }}>{v}°</strong></div>
                            ))}
                        </div>)}
                    <Button data-testid="motion-btn" onClick={startMotion} style={{ marginTop: 'auto' }}>Read orientation</Button>
                </Tile>

                <Tile icon={Vibrate} color={BSColors.accent} title="Vibration" desc="Haptic pattern (Android)" testId="test-vibration">
                    <Button data-testid="vibrate-btn" onClick={vibrate} style={{ marginTop: 'auto' }}>Vibrate</Button>
                </Tile>

                <Tile icon={Share2} color={BSColors.primary} title="Native share" desc="System share sheet" testId="test-share">
                    <Button data-testid="share-btn" onClick={share} style={{ marginTop: 'auto' }}>Share app link</Button>
                </Tile>

                <Tile icon={Expand} color={BSColors.textSecondary} title="Fullscreen" desc="Enter / exit fullscreen" testId="test-fullscreen">
                    <Button data-testid="fullscreen-btn" onClick={fullscreen} style={{ marginTop: 'auto' }}>Toggle fullscreen</Button>
                </Tile>

                <Tile icon={Cpu} color={BSColors.darkGray} title="User agent" desc="Raw string for debugging" testId="test-ua">
                    <code data-testid="device-ua" style={{ fontSize: 11, color: BSColors.textSecondary, wordBreak: 'break-all', background: BSColors.surfaceAlt, padding: 8, borderRadius: 8 }}>{navigator.userAgent}</code>
                </Tile>
            </div>
        </div>
    )
}
