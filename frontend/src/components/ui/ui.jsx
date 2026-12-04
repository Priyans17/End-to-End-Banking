// Small shared building blocks so every page looks and behaves the same.
import { X } from 'lucide-react'
import { useEffect } from 'react'
import { BSColors, tint } from '../../constants/theme'

export function PageHeader({ title, subtitle, action }) {
    return (
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
            <div style={{ minWidth: 0 }}>
                <h1 data-testid="page-title" style={{ fontSize: 22, fontWeight: 800, color: BSColors.textPrimary, marginBottom: 2, lineHeight: 1.25 }}>{title}</h1>
                {subtitle && <p data-testid="page-subtitle" style={{ color: BSColors.darkGray, fontSize: 14 }}>{subtitle}</p>}
            </div>
            {action && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{action}</div>}
        </div>
    )
}

export function Button({ children, variant = 'primary', size = 'md', loading, disabled, style, ...rest }) {
    const variants = {
        primary: { background: BSColors.primary, color: BSColors.white, border: '1px solid transparent' },
        secondary: { background: BSColors.surface, color: BSColors.textSecondary, border: `1px solid ${BSColors.mediumGray}` },
        danger: { background: BSColors.errorDark, color: BSColors.white, border: '1px solid transparent' },
        success: { background: BSColors.successDark, color: BSColors.white, border: '1px solid transparent' },
        soft: { background: BSColors.primaryBg, color: BSColors.primary, border: '1px solid transparent' },
        ghost: { background: 'transparent', color: BSColors.primary, border: '1px solid transparent' },
    }
    const sizes = { sm: { padding: '6px 12px', fontSize: 13 }, md: { padding: '10px 16px', fontSize: 14 }, lg: { padding: '13px 20px', fontSize: 15 } }
    const off = disabled || loading
    return (
        <button
            disabled={off}
            aria-busy={loading || undefined}
            {...rest}
            style={{
                borderRadius: 10, fontWeight: 700, fontFamily: 'Urbanist,sans-serif', whiteSpace: 'nowrap',
                cursor: off ? 'not-allowed' : 'pointer', opacity: off ? 0.6 : 1, display: 'inline-flex',
                alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'filter .15s',
                ...sizes[size], ...variants[variant], ...style,
            }}
        >
            {children}
        </button>
    )
}

export function Field({ label, error, hint, htmlFor, children }) {
    return (
        <div style={{ marginBottom: 16 }}>
            {label && <label htmlFor={htmlFor} style={{ display: 'block', fontSize: 13, fontWeight: 700, color: BSColors.textSecondary, marginBottom: 6 }}>{label}</label>}
            {children}
            {hint && !error && <p style={{ color: BSColors.darkGray, fontSize: 12, marginTop: 4 }}>{hint}</p>}
            {error && <p role="alert" style={{ color: BSColors.errorDark, fontSize: 12, marginTop: 4 }}>{error}</p>}
        </div>
    )
}

// Shimmer placeholder block shown while data loads.
export function Shimmer({ width = '100%', height = 16, radius = 8, style }) {
    return <div className="shimmer" aria-hidden="true" style={{ width, height, borderRadius: radius, ...style }} />
}

// A column of shimmering rows.
export function Spinner({ rows = 4 }) {
    return (
        <div data-testid="loading-shimmer" role="status" aria-label="Loading" style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '8px 0' }}>
            {Array.from({ length: rows }).map((_, i) => <Shimmer key={i} height={i === 0 ? 22 : 56} width={i === 0 ? '40%' : '100%'} radius={i === 0 ? 6 : 12} />)}
        </div>
    )
}

export function EmptyState({ icon: Icon, title, text, action }) {
    return (
        <div data-testid="empty-state" style={{ textAlign: 'center', padding: '40px 16px', color: BSColors.darkGray }}>
            {Icon && (
                <div style={{ width: 56, height: 56, borderRadius: 16, background: BSColors.lightGray, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                    <Icon size={26} color={BSColors.darkGray} />
                </div>
            )}
            <div style={{ fontWeight: 700, color: BSColors.textPrimary, marginBottom: 4 }}>{title}</div>
            {text && <div style={{ fontSize: 13 }}>{text}</div>}
            {action && <div style={{ marginTop: 14 }}>{action}</div>}
        </div>
    )
}

// Accessible modal: closes on backdrop click and on Escape.
export function Modal({ title, onClose, children, width = 440, testId, footer }) {
    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') onClose?.() }
        document.addEventListener('keydown', onKey)
        const prev = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
    }, [onClose])
    return (
        <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(2,6,23,0.6)', backdropFilter: 'blur(2px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 16 }}>
            <div data-testid={testId} role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}
                style={{ background: BSColors.surface, color: BSColors.textPrimary, border: `1px solid ${BSColors.mediumGray}`, borderRadius: 16, width: '100%', maxWidth: width, maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 24px 64px rgba(2,6,23,0.35)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '18px 20px 0' }}>
                    <div style={{ fontSize: 18, fontWeight: 800 }}>{title}</div>
                    <button type="button" data-testid="modal-close" aria-label="Close dialog" onClick={onClose} style={{ background: BSColors.lightGray, border: 'none', borderRadius: 8, width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: BSColors.darkGray, flexShrink: 0 }}>
                        <X size={16} />
                    </button>
                </div>
                <div style={{ padding: 20, overflowY: 'auto' }}>{children}</div>
                {footer && <div style={{ padding: '0 20px 20px', display: 'flex', gap: 10 }}>{footer}</div>}
            </div>
        </div>
    )
}

// Round avatar: the profile photo when there is one, otherwise the person's initials.
const AVATAR_TONES = ['#2563eb', '#7c3aed', '#059669', '#d97706', '#db2777', '#0891b2', '#4f46e5']
export function Avatar({ name = '', url, size = 40 }) {
    const initials = name.split(' ').filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || '?'
    if (url) return <img src={url} alt={name} style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
    const tone = AVATAR_TONES[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATAR_TONES.length]
    return (
        <div aria-hidden="true" style={{ width: size, height: size, borderRadius: '50%', background: tone, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: size * 0.38, flexShrink: 0 }}>
            {initials}
        </div>
    )
}

// Coloured rounded square holding an icon.
export function IconBadge({ icon: Icon, color = BSColors.primary, size = 40, iconSize }) {
    return (
        <div style={{ width: size, height: size, borderRadius: size * 0.3, background: tint(color, 14), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Icon size={iconSize || Math.round(size * 0.45)} color={color} />
        </div>
    )
}

export function Badge({ children, tone = 'primary', testId }) {
    const tones = {
        primary: [BSColors.primaryBg, BSColors.primary], success: [BSColors.successBg, BSColors.successDark],
        error: [BSColors.errorBg, BSColors.errorDark], warning: [BSColors.warningBg, BSColors.warningDark],
        neutral: [BSColors.lightGray, BSColors.textSecondary], info: [BSColors.infoBg, BSColors.infoDark],
    }
    const [bg, fg] = tones[tone] || tones.primary
    return <span data-testid={testId} style={{ background: bg, color: fg, fontWeight: 700, fontSize: 12, padding: '3px 10px', borderRadius: 999, whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: 5 }}>{children}</span>
}

// Label / value line used in detail lists.
export function InfoRow({ label, value, testId, last, mono }) {
    return (
        <div data-testid={testId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, padding: '11px 0', borderBottom: last ? 'none' : `1px solid ${BSColors.lightGray}`, fontSize: 14 }}>
            <span style={{ color: BSColors.darkGray, flexShrink: 0 }}>{label}</span>
            <strong className="one-line" title={typeof value === 'string' ? value : undefined} style={{ textAlign: 'right', fontFamily: mono ? 'ui-monospace, SFMono-Regular, Menlo, monospace' : undefined, fontSize: mono ? 13 : undefined }}>{value ?? '—'}</strong>
        </div>
    )
}

// Small KPI tile.
export function StatCard({ icon, label, value, sub, color = BSColors.primary, testId }) {
    return (
        <div data-testid={testId} style={{ background: BSColors.surface, border: `1px solid ${BSColors.mediumGray}`, borderRadius: 14, padding: 16, boxShadow: BSColors.shadow, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                {icon && <IconBadge icon={icon} color={color} size={34} />}
                <span className="one-line" style={{ fontSize: 13, color: BSColors.darkGray, fontWeight: 600 }}>{label}</span>
            </div>
            <div className="one-line" data-testid={testId ? `${testId}-value` : undefined} style={{ fontSize: 20, fontWeight: 800, color: BSColors.textPrimary }}>{value}</div>
            {sub && <div className="one-line" style={{ fontSize: 12, color: BSColors.darkGray, marginTop: 2 }}>{sub}</div>}
        </div>
    )
}

export function SectionTitle({ children, action }) {
    return (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <div style={{ fontWeight: 800, fontSize: 15, color: BSColors.textPrimary }}>{children}</div>
            {action}
        </div>
    )
}

// Two-option (or more) segmented control.
export function Segmented({ options, value, onChange, testId, testIdPrefix }) {
    const prefix = testIdPrefix || testId
    return (
        <div role="tablist" data-testid={testId} style={{ display: 'inline-flex', flexWrap: 'wrap', background: BSColors.lightGray, borderRadius: 10, padding: 3, gap: 2, maxWidth: '100%' }}>
            {options.map(([id, label]) => (
                <button key={id} type="button" role="tab" aria-selected={value === id} data-testid={prefix ? `${prefix}-${id}` : undefined} onClick={() => onChange(id)}
                    style={{ border: 'none', borderRadius: 8, padding: '6px 12px', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'Urbanist,sans-serif', background: value === id ? BSColors.surface : 'transparent', color: value === id ? BSColors.textPrimary : BSColors.darkGray, boxShadow: value === id ? BSColors.shadow : 'none' }}>
                    {label}
                </button>
            ))}
        </div>
    )
}
