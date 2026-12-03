import { Globe, RefreshCw, WifiOff } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Button, PageHeader, Spinner } from '../../components/ui/ui'
import { cardStyle } from '../../constants/styles'
import { BSColors } from '../../constants/theme'
import { CONTINENT_LABEL, resolveRegionFields } from '../../utils/region'

// Same provider chain as the app's Region Info screen (HTTPS only, no API key).
async function fetchRegionInfo() {
    let d = null
    try {
        const res = await fetch('https://ipapi.co/json/', { headers: { Accept: 'application/json' } })
        if (res.ok) {
            const j = await res.json()
            if (j && j.ip && !j.error) {
                d = {
                    status: 'success', query: j.ip, country: j.country_name, countryCode: j.country_code, regionName: j.region,
                    city: j.city, timezone: j.timezone, currency: j.currency, callingCode: j.country_calling_code,
                    languages: typeof j.languages === 'string' ? j.languages.split(',').map((s) => s.trim()).join(', ') : undefined,
                    continent: j.continent_code, org: j.org, lat: j.latitude, lon: j.longitude,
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
                        status: 'success', query: j.ip, country: j.country, countryCode: j.country_code, regionName: j.region,
                        city: j.city, timezone: j.timezone?.id ?? j.timezone, currency: j.currency?.code ?? '—',
                        callingCode: j.calling_code ? `+${j.calling_code}` : undefined, continent: j.continent_code,
                        org: j.connection?.org ?? j.connection?.isp ?? '—', lat: j.latitude, lon: j.longitude,
                    }
                }
            }
        } catch { /* fall through */ }
    }

    if (!d) throw new Error('Network request failed')
    const rf = resolveRegionFields(d.countryCode, { currency: d.currency, callingCode: d.callingCode, languages: d.languages, continent: d.continent })
    return {
        ip: d.query ?? '—', city: d.city ?? '—', region: d.regionName ?? '—', country: d.countryCode ?? '—',
        countryName: d.country ?? '—', continent: rf.continent, timezone: d.timezone ?? '—', currency: rf.currency,
        callingCode: rf.callingCode, languages: rf.languages, latitude: d.lat != null ? String(d.lat) : '—',
        longitude: d.lon != null ? String(d.lon) : '—', org: d.org ?? '—',
    }
}

export default function Currency() {
    const [info, setInfo] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const load = useCallback(() => {
        setLoading(true); setError('')
        fetchRegionInfo().then(setInfo).catch((e) => setError(e.message)).finally(() => setLoading(false))
    }, [])
    useEffect(() => { Promise.resolve().then(load) }, [load])

    const rows = info && [
        ['Currency', info.currency], ['Country Code', info.country], ['Calling Code', info.callingCode],
        ['Languages', info.languages], ['Continent', CONTINENT_LABEL[info.continent] || info.continent],
        ['Timezone', info.timezone], ['IP Address', info.ip], ['Provider', info.org],
        ['Latitude', info.latitude], ['Longitude', info.longitude],
    ]

    return (
        <div style={{ maxWidth: 640 }}>
            <PageHeader title="Region Info" subtitle="Detected from your IP address" action={<Button variant="secondary" data-testid="refresh-region-btn" onClick={load} loading={loading}><RefreshCw size={15} /> Refresh</Button>} />
            {loading ? <Spinner /> : error ? (
                <div data-testid="region-error" style={{ ...cardStyle, textAlign: 'center' }}>
                    <WifiOff size={32} color={BSColors.darkGray} />
                    <p style={{ fontWeight: 700, marginTop: 8 }}>Could not fetch region data</p>
                    <p style={{ color: BSColors.darkGray, fontSize: 13 }}>{error}</p>
                </div>
            ) : (
                <>
                    <div style={{ background: BSColors.primary, color: 'white', borderRadius: 16, padding: 24, textAlign: 'center', marginBottom: 16 }}>
                        <Globe size={32} />
                        <div data-testid="region-country" style={{ fontSize: 26, fontWeight: 800, marginTop: 6 }}>{info.countryName}</div>
                        <div data-testid="region-city" style={{ opacity: 0.85 }}>{info.city}{info.region !== info.city ? `, ${info.region}` : ''}</div>
                    </div>
                    <div style={cardStyle}>
                        {rows.map(([label, value], i) => (
                            <div key={label} data-testid={`region-${label.toLowerCase().replace(/\s+/g, '-')}`} style={{ display: 'flex', justifyContent: 'space-between', padding: '11px 0', borderBottom: i < rows.length - 1 ? `1px solid ${BSColors.lightGray}` : 'none', fontSize: 14 }}>
                                <span style={{ color: BSColors.darkGray }}>{label}</span><strong>{value}</strong>
                            </div>
                        ))}
                    </div>
                    <p style={{ fontSize: 12, color: BSColors.darkGray, marginTop: 12 }}>Region data is fetched live from your public IP address. Results reflect your current network location.</p>
                </>
            )}
        </div>
    )
}
