import { Glasses, ShoppingBag, Wallet, Watch } from 'lucide-react'

// Product artwork without photos: a soft gradient tile in the product's tone with its
// category icon and brand monogram. Same look in light and dark mode.
const TONES = {
    navy: ['#1e3a8a', '#3b82f6'],
    slate: ['#334155', '#64748b'],
    rose: ['#9d174d', '#ec4899'],
    graphite: ['#18181b', '#52525b'],
    amber: ['#92400e', '#f59e0b'],
    teal: ['#115e59', '#14b8a6'],
    gold: ['#854d0e', '#eab308'],
}
const ICONS = { Watches: Watch, Wallets: Wallet, Specs: Glasses }

export default function ProductArt({ product, height = 160, radius = 0, iconSize, showBrand = true }) {
    const [a, b] = TONES[product.tone] || TONES.slate
    const Icon = ICONS[product.category] || ShoppingBag
    const size = iconSize || Math.round(height * 0.34)
    return (
        <div role="img" aria-label={product.name} data-testid={`product-art-${product.id}`}
            style={{ position: 'relative', height, borderRadius: radius, overflow: 'hidden', background: `linear-gradient(140deg, ${a} 0%, ${b} 100%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <div style={{ position: 'absolute', width: height * 1.1, height: height * 1.1, borderRadius: '50%', right: -height * 0.45, top: -height * 0.45, background: 'rgba(255,255,255,0.10)' }} />
            <div style={{ position: 'absolute', width: height * 0.7, height: height * 0.7, borderRadius: '50%', left: -height * 0.25, bottom: -height * 0.3, background: 'rgba(255,255,255,0.07)' }} />
            <div style={{ width: size * 1.8, height: size * 1.8, borderRadius: '50%', background: 'rgba(255,255,255,0.16)', border: '1px solid rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                <Icon size={size} color="#fff" strokeWidth={1.6} />
            </div>
            {showBrand && height >= 120 && (
                <div style={{ position: 'absolute', left: 12, bottom: 10, color: 'rgba(255,255,255,0.9)', fontSize: 11, fontWeight: 800, letterSpacing: 2, textTransform: 'uppercase' }}>{product.brand}</div>
            )}
        </div>
    )
}
