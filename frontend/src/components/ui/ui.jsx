// Small shared building blocks so every page looks and behaves the same.
import { BSColors } from '../../constants/theme'

export function PageHeader({ title, subtitle, action }) {
    return (
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
            <div>
                <h1 style={{ fontSize: 22, fontWeight: 700, color: BSColors.textPrimary, marginBottom: 2 }}>{title}</h1>
                {subtitle && <p style={{ color: BSColors.darkGray, fontSize: 14 }}>{subtitle}</p>}
            </div>
            {action}
        </div>
    )
}

export function Button({ children, variant = 'primary', loading, disabled, style, ...rest }) {
    const variants = {
        primary: { background: BSColors.primary, color: 'white', border: 'none' },
        secondary: { background: 'white', color: BSColors.textSecondary, border: `1px solid ${BSColors.mediumGray}` },
        danger: { background: BSColors.errorDark, color: 'white', border: 'none' },
        ghost: { background: 'transparent', color: BSColors.primary, border: 'none' },
    }
    const off = disabled || loading
    return (
        <button
            disabled={off}
            {...rest}
            style={{
                padding: '10px 16px', borderRadius: 8, fontSize: 14, fontWeight: 600, fontFamily: 'Urbanist,sans-serif',
                cursor: off ? 'not-allowed' : 'pointer', opacity: off ? 0.6 : 1, display: 'inline-flex',
                alignItems: 'center', justifyContent: 'center', gap: 8, ...variants[variant], ...style,
            }}
        >
            {children}
        </button>
    )
}

export function Field({ label, error, children }) {
    return (
        <div style={{ marginBottom: 16 }}>
            {label && <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: BSColors.textSecondary, marginBottom: 6 }}>{label}</label>}
            {children}
            {error && <p style={{ color: BSColors.errorDark, fontSize: 12, marginTop: 4 }}>{error}</p>}
        </div>
    )
}

// Shimmer placeholder block shown while data loads.
export function Shimmer({ width = '100%', height = 16, radius = 8, style }) {
    return <div className="shimmer" aria-hidden="true" style={{ width, height, borderRadius: radius, ...style }} />
}

// Drop-in replacement for the old spinner: a column of shimmering rows.
export function Spinner({ rows = 4 }) {
    return (
        <div data-testid="loading-shimmer" role="status" aria-label="Loading" style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '8px 0' }}>
            {Array.from({ length: rows }).map((_, i) => <Shimmer key={i} height={i === 0 ? 22 : 56} width={i === 0 ? '40%' : '100%'} radius={i === 0 ? 6 : 12} />)}
        </div>
    )
}

export function EmptyState({ icon: Icon, title, text }) {
    return (
        <div style={{ textAlign: 'center', padding: '48px 16px', color: BSColors.darkGray }}>
            {Icon && <Icon size={36} color={BSColors.slate300} style={{ marginBottom: 10 }} />}
            <div style={{ fontWeight: 700, color: BSColors.textPrimary, marginBottom: 4 }}>{title}</div>
            {text && <div style={{ fontSize: 13 }}>{text}</div>}
        </div>
    )
}

export function Modal({ title, onClose, children, width = 440, testId }) {
    return (
        <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 16 }}>
            <div data-testid={testId} role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()} style={{ background: 'white', borderRadius: 14, padding: 24, width: '100%', maxWidth: width, maxHeight: '90vh', overflowY: 'auto' }}>
                <div style={{ fontSize: 18, fontWeight: 700, color: BSColors.textPrimary, marginBottom: 16 }}>{title}</div>
                {children}
            </div>
        </div>
    )
}

// Round avatar: the profile photo when there is one, otherwise the person's initials.
export function Avatar({ name = '', url, size = 40 }) {
    const initials = name.split(' ').filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || '?'
    if (url) return <img src={url} alt={name} style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover' }} />
    return (
        <div style={{ width: size, height: size, borderRadius: '50%', background: BSColors.primary, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: size * 0.38 }}>
            {initials}
        </div>
    )
}
