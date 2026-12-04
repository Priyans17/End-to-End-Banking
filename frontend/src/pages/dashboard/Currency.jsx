import { CheckCircle2, Clock, Coins, Globe, Languages, MapPin, RefreshCw, Server, TriangleAlert, WifiOff } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Badge, Button, IconBadge, InfoRow, PageHeader, Spinner } from '../../components/ui/ui'
import { cardStyle } from '../../constants/styles'
import { BSColors } from '../../constants/theme'
import { COUNTRY_META, CONTINENT_LABEL, resolveRegionFields } from '../../utils/region'

// Same provider chain as the app's Region Info screen (HTTPS only, no API key).
async function fetchRegionInfo() {
    let d = null
    try {
        const res = await fetch('https://ipapi.co/json/', { headers: { Accept: 'application/json' } })
        if (res.ok) {
            const j = await res.json()
            if (j && j.ip && !j.error) {
                d = {
                    ip: j.ip, country: j.country_name, countryCode: j.country_code, region: j.region, city: j.city, postal: j.postal,
                    timezone: j.timezone, utcOffset: j.utc_offset, currency: j.currency, currencyName: j.currency_name,
                    callingCode: j.country_calling_code, continent: j.continent_code, org: j.org, asn: j.asn, lat: j.latitude, lon: j.longitude,
                }
            }
        }
    } catch { /* fall through */ }

    if (!d) {
        try {
            const res = await fetch('https://ipwho.is/', { headers: { Accept: 'application/json' } })
            if (res.ok) {
                const j = await res.json()
                if (j && j.ip && j.success !== false) {
                    d = {
                        ip: j.ip, country: j.country, countryCode: j.country_code, region: j.region, city: j.city, postal: j.postal,
                        timezone: j.timezone?.id ?? j.timezone, utcOffset: j.timezone?.utc, currency: j.currency?.code, currencyName: j.currency?.name,
                        callingCode: j.calling_code ? `+${j.calling_code}` : undefined, continent: j.continent_code,
                        org: j.connection?.org ?? j.connection?.isp, asn: j.connection?.asn ? `AS${j.connection.asn}` : undefined, lat: j.latitude, lon: j.longitude,
                    }
                }
            }
        } catch { /* fall through */ }
    }

    if (!d) throw new Error('Could not reach the location service. Check your connection and try again.')
    const rf = resolveRegionFields(d.countryCode, { currency: d.currency, callingCode: d.callingCode, continent: d.continent })
    return { ...d, currency: rf.currency, callingCode: rf.callingCode, continent: rf.continent }
}

const flag = (cc) => (cc && cc.length === 2 ? String.fromCodePoint(...[...cc.toUpperCase()].map((c) => 0x1f1a5 + c.charCodeAt(0))) : '🌐')
const safe = (fn, fallback = '—') => { try { return fn() ?? fallback } catch { return fallback } }
const langName = (code) => safe(() => new Intl.DisplayNames(['en'], { type: 'language' }).of(code), code)
const currencyName = (code) => safe(() => new Intl.DisplayNames(['en'], { type: 'currency' }).of(code), code)
const fmtOffset = (o) => (o && /^[+-]\d{4}$/.test(o) ? `UTC${o.slice(0, 3)}:${o.slice(3)}` : o || '—')

// A short, readable language summary: at most three names, then "+N more".
const shortList = (names, max = 3) => (names.length <= max ? names.join(', ') : `${names.slice(0, max).join(', ')} +${names.length - max} more`)

function Section({ icon, title, color, children, testId }) {
    return (
        <div style={cardStyle} data-testid={testId}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                <IconBadge icon={icon} color={color} size={32} />
                <span style={{ fontWeight: 800, fontSize: 15 }}>{title}</span>
            </div>
            {children}
        </div>
    )
}

export default function Currency() {
    const [info, setInfo] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [now, setNow] = useState(() => new Date())

    const load = useCallback(() => {
        setLoading(true); setError('')
        fetchRegionInfo().then(setInfo).catch((e) => setError(e.message)).finally(() => setLoading(false))
    }, [])
    useEffect(() => { Promise.resolve().then(load) }, [load])
    useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t) }, [])

    const browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone
    const browserLocale = navigator.language || 'en-US'
    const browserLangs = [...new Set((navigator.languages?.length ? navigator.languages : [browserLocale]).map(langName))]

    const localTime = info?.timezone ? safe(() => now.toLocaleTimeString('en-US', { timeZone: info.timezone, hour: '2-digit', minute: '2-digit', second: '2-digit' })) : '—'
    const localDate = info?.timezone ? safe(() => now.toLocaleDateString('en-US', { timeZone: info.timezone, weekday: 'long', month: 'long', day: 'numeric' })) : '—'
    const tzMatch = info?.timezone && info.timezone === browserTz
    const countryLangs = info ? (COUNTRY_META[info.countryCode]?.languages || '—') : '—'
    const sampleMoney = info?.currency && info.currency !== '—' ? safe(() => new Intl.NumberFormat(browserLocale, { style: 'currency', currency: info.currency }).format(1234.56)) : '—'

    return (
        <div>
            <PageHeader title="Region & Locale" subtitle="Detected from your network (IP) and browser settings"
                action={<Button variant="secondary" data-testid="refresh-region-btn" onClick={load} loading={loading}><RefreshCw size={15} /> Refresh</Button>} />
            {loading ? <Spinner /> : error ? (
                <div data-testid="region-error" style={{ ...cardStyle, textAlign: 'center', padding: 32 }}>
                    <WifiOff size={32} color={BSColors.darkGray} />
                    <p style={{ fontWeight: 800, marginTop: 8 }}>Could not fetch region data</p>
                    <p style={{ color: BSColors.darkGray, fontSize: 13, marginBottom: 14 }}>{error}</p>
                    <Button data-testid="region-retry" onClick={load}>Try again</Button>
                </div>
            ) : (
                <>
                    <div style={{ background: 'var(--bs-hero)', color: '#fff', borderRadius: 18, padding: 'clamp(18px, 4vw, 26px)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
                        <div style={{ fontSize: 52, lineHeight: 1 }} aria-hidden="true">{flag(info.countryCode)}</div>
                        <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                            <div data-testid="region-country" className="one-line" style={{ fontSize: 26, fontWeight: 800 }}>{info.country}</div>
                            <div data-testid="region-city" className="one-line" style={{ opacity: 0.85 }}>{[info.city, info.region !== info.city ? info.region : null].filter(Boolean).join(', ')}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <div data-testid="region-local-time" style={{ fontSize: 26, fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>{localTime}</div>
                            <div style={{ opacity: 0.85, fontSize: 13 }}>{localDate}</div>
                        </div>
                    </div>

                    <div className="info-grid">
                        <Section icon={MapPin} title="Location" color={BSColors.primary} testId="region-section-location">
                            <InfoRow label="Country" value={`${info.country} (${info.countryCode})`} testId="region-country-code" />
                            <InfoRow label="State / Region" value={info.region} testId="region-state" />
                            <InfoRow label="City" value={info.city} testId="region-city-name" />
                            <InfoRow label="Postal code" value={info.postal || '—'} />
                            <InfoRow label="Continent" value={CONTINENT_LABEL[info.continent] || info.continent} testId="region-continent" />
                            <InfoRow label="Coordinates" value={info.lat != null ? `${Number(info.lat).toFixed(4)}, ${Number(info.lon).toFixed(4)}` : '—'} testId="region-coordinates" last />
                        </Section>

                        <Section icon={Clock} title="Time zone" color={BSColors.purple} testId="region-section-time">
                            <InfoRow label="Network time zone" value={info.timezone} testId="region-timezone" />
                            <InfoRow label="UTC offset" value={fmtOffset(info.utcOffset)} testId="region-utc-offset" />
                            <InfoRow label="Browser time zone" value={browserTz} testId="region-browser-timezone" />
                            <div style={{ paddingTop: 10 }}>
                                {tzMatch
                                    ? <Badge tone="success" testId="region-tz-match"><CheckCircle2 size={12} /> Browser matches network location</Badge>
                                    : <Badge tone="warning" testId="region-tz-match"><TriangleAlert size={12} /> Browser and network time zones differ</Badge>}
                            </div>
                        </Section>

                        <Section icon={Coins} title="Currency & formats" color={BSColors.successDark} testId="region-section-currency">
                            <InfoRow label="Local currency" value={`${info.currency} · ${info.currencyName || currencyName(info.currency)}`} testId="region-currency" />
                            <InfoRow label="Example amount" value={sampleMoney} testId="region-sample-amount" />
                            <InfoRow label="Number format" value={safe(() => (1234567.89).toLocaleString(browserLocale))} />
                            <InfoRow label="Date format" value={safe(() => now.toLocaleDateString(browserLocale))} />
                            <InfoRow label="Calling code" value={info.callingCode} testId="region-calling-code" last />
                        </Section>

                        <Section icon={Languages} title="Language" color={BSColors.warningDark} testId="region-section-language">
                            <InfoRow label="Browser language" value={`${langName(browserLocale)} (${browserLocale})`} testId="region-browser-language" />
                            <InfoRow label="Preferred languages" value={shortList(browserLangs)} testId="region-preferred-languages" />
                            <InfoRow label="Main languages in country" value={countryLangs} testId="region-languages" last />
                        </Section>

                        <Section icon={Server} title="Connection" color={BSColors.infoDark} testId="region-section-connection">
                            <InfoRow label="Public IP" value={info.ip} testId="region-ip-address" mono />
                            <InfoRow label="Internet provider" value={info.org || '—'} testId="region-provider" />
                            <InfoRow label="ASN" value={info.asn || '—'} last />
                        </Section>

                        <Section icon={Globe} title="Why this matters" color={BSColors.primary}>
                            <p style={{ fontSize: 13, color: BSColors.textSecondary, lineHeight: 1.7, paddingTop: 6 }}>
                                Use this page to verify geolocation and locale testing: change the device location or IP region on BrowserStack, press <strong>Refresh</strong>, and the country, time zone, currency and formats update to match.
                            </p>
                        </Section>
                    </div>
                </>
            )}
        </div>
    )
}
