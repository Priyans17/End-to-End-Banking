import { ArrowLeft, Minus, Plus, RotateCcw, ShieldCheck, ShoppingCart, Star, Truck, Zap } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ProductArt from '../../components/ui/ProductArt'
import { Badge, Button, EmptyState, InfoRow } from '../../components/ui/ui'
import { discountPct, productById, PRODUCTS } from '../../constants/products'
import { cardStyle, chipStyle } from '../../constants/styles'
import { BSColors, fmtMoney } from '../../constants/theme'
import { useBank } from '../../context/BankContext'

const REVIEWS = [
    { name: 'Priya S.', rating: 5, text: 'Exactly as described. Great finish and fast delivery.' },
    { name: 'Daniel K.', rating: 4, text: 'Very good quality for the price. Packaging could be better.' },
    { name: 'Ana M.', rating: 5, text: 'Bought it as a gift — they loved it.' },
]

const deliveryDate = () => {
    const d = new Date(); d.setDate(d.getDate() + 3)
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

export default function ProductDetail() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { addToCart, setQty, cart } = useBank()
    const product = productById(id)
    const [qty, setLocalQty] = useState(1)
    const [variant, setVariant] = useState(product?.variants?.[0])
    const [tab, setTab] = useState('details')

    if (!product) {
        return <div style={cardStyle}><EmptyState title="Product not found" action={<Link to="/dashboard/shop" style={{ color: BSColors.primary, fontWeight: 700 }}>Back to shop</Link>} /></div>
    }

    const off = discountPct(product)
    const inCart = cart.find((i) => i.product.id === product.id)?.qty || 0
    const related = PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 3)

    const add = () => {
        addToCart(product)
        setQty(product.id, inCart + qty)
        toast.success(`${qty} × ${product.name} added to cart`)
    }
    const buyNow = () => { add(); navigate('/dashboard/cart') }

    return (
        <div>
            <button type="button" data-testid="back-to-shop" onClick={() => navigate('/dashboard/shop')} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: BSColors.primary, fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: 'Urbanist,sans-serif', marginBottom: 14, padding: 0 }}>
                <ArrowLeft size={16} /> Back to shop
            </button>

            <div className="pdp-grid" data-testid="product-detail">
                <div style={{ position: 'relative' }}>
                    <ProductArt product={product} height={360} radius={18} iconSize={96} />
                    {product.badge && <span style={{ position: 'absolute', top: 14, left: 14 }}><Badge tone="warning">{product.badge}</Badge></span>}
                </div>

                <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, color: BSColors.darkGray, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>{product.brand} · {product.category}</div>
                    <h1 data-testid="pdp-name" className="one-line" style={{ fontSize: 'clamp(22px, 4vw, 30px)', fontWeight: 800, margin: '4px 0 8px' }}>{product.name}</h1>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, marginBottom: 14, flexWrap: 'wrap' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: '#16a34a', color: '#fff', borderRadius: 6, padding: '2px 8px', fontWeight: 800, fontSize: 13 }}>{product.rating} <Star size={12} fill="#fff" /></span>
                        <span style={{ color: BSColors.darkGray }}>{product.reviews.toLocaleString()} ratings</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap', marginBottom: 4 }}>
                        <span data-testid="pdp-price" style={{ fontSize: 32, fontWeight: 800 }}>{fmtMoney(product.price, 0)}</span>
                        {off > 0 && <>
                            <span style={{ fontSize: 16, color: BSColors.darkGray, textDecoration: 'line-through' }}>{fmtMoney(product.mrp, 0)}</span>
                            <span data-testid="pdp-discount" style={{ fontSize: 15, fontWeight: 800, color: BSColors.successDark }}>{off}% off</span>
                        </>}
                    </div>
                    <div style={{ fontSize: 12, color: BSColors.darkGray, marginBottom: 16 }}>Inclusive of all taxes</div>

                    {product.variants?.length > 1 && (
                        <div style={{ marginBottom: 16 }}>
                            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Option: <span style={{ color: BSColors.darkGray }}>{variant}</span></div>
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                {product.variants.map((v) => <button key={v} type="button" data-testid={`variant-${v.toLowerCase().replace(/\W+/g, '-')}`} aria-pressed={variant === v} onClick={() => setVariant(v)} style={chipStyle(variant === v)}>{v}</button>)}
                            </div>
                        </div>
                    )}

                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16, flexWrap: 'wrap' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', border: `1px solid ${BSColors.mediumGray}`, borderRadius: 10, background: BSColors.surface }}>
                            <button type="button" data-testid="pdp-dec" aria-label="Decrease quantity" onClick={() => setLocalQty((q) => Math.max(1, q - 1))} style={qtyBtn}><Minus size={14} /></button>
                            <span data-testid="pdp-qty" style={{ minWidth: 32, textAlign: 'center', fontWeight: 800 }}>{qty}</span>
                            <button type="button" data-testid="pdp-inc" aria-label="Increase quantity" onClick={() => setLocalQty((q) => Math.min(product.stock, q + 1))} style={qtyBtn}><Plus size={14} /></button>
                        </div>
                        <span data-testid="pdp-stock" style={{ fontSize: 13, fontWeight: 700, color: product.stock <= 5 ? BSColors.warningDark : BSColors.successDark }}>
                            {product.stock <= 5 ? `Only ${product.stock} left` : 'In stock'}
                        </span>
                        {inCart > 0 && <span style={{ fontSize: 13, color: BSColors.darkGray }}>{inCart} in cart</span>}
                    </div>

                    <div style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
                        <Button size="lg" variant="soft" data-testid="pdp-add-to-cart" onClick={add} style={{ flex: '1 1 160px' }}><ShoppingCart size={17} /> Add to cart</Button>
                        <Button size="lg" data-testid="pdp-buy-now" onClick={buyNow} style={{ flex: '1 1 160px' }}><Zap size={17} /> Buy now · {fmtMoney(product.price * qty, 0)}</Button>
                    </div>

                    <div style={{ ...cardStyle, padding: 14, display: 'grid', gap: 10, boxShadow: 'none' }}>
                        {[[Truck, `Free delivery by ${deliveryDate()}`], [RotateCcw, '30-day free returns'], [ShieldCheck, 'Secure payment · Pay from balance or card']].map(([Icon, text]) => (
                            <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: BSColors.textSecondary }}><Icon size={16} color={BSColors.primary} /> {text}</div>
                        ))}
                    </div>
                </div>
            </div>

            <div style={{ ...cardStyle, marginTop: 20 }}>
                <div role="tablist" style={{ display: 'flex', gap: 4, borderBottom: `1px solid ${BSColors.mediumGray}`, marginBottom: 14, overflowX: 'auto' }}>
                    {[['details', 'Description'], ['specs', 'Specifications'], ['reviews', `Reviews (${product.reviews})`]].map(([id, label]) => (
                        <button key={id} type="button" role="tab" aria-selected={tab === id} data-testid={`pdp-tab-${id}`} onClick={() => setTab(id)}
                            style={{ padding: '10px 14px', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Urbanist,sans-serif', fontSize: 14, fontWeight: 700, whiteSpace: 'nowrap', color: tab === id ? BSColors.primary : BSColors.darkGray, borderBottom: `2px solid ${tab === id ? BSColors.primary : 'transparent'}`, marginBottom: -1 }}>{label}</button>
                    ))}
                </div>
                {tab === 'details' && <p data-testid="pdp-description" style={{ fontSize: 15, color: BSColors.textSecondary, lineHeight: 1.7 }}>{product.description}</p>}
                {tab === 'specs' && <div data-testid="pdp-specs">{product.specs.map(([k, v], i) => <InfoRow key={k} label={k} value={v} last={i === product.specs.length - 1} />)}</div>}
                {tab === 'reviews' && (
                    <div data-testid="pdp-reviews" style={{ display: 'grid', gap: 12 }}>
                        {REVIEWS.map((r) => (
                            <div key={r.name} style={{ borderBottom: `1px solid ${BSColors.lightGray}`, paddingBottom: 12 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                                    <span style={{ display: 'inline-flex', gap: 1 }}>{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={13} color="#f59e0b" fill={i < r.rating ? '#f59e0b' : 'none'} />)}</span>
                                    <strong style={{ fontSize: 13 }}>{r.name}</strong>
                                </div>
                                <p style={{ fontSize: 14, color: BSColors.textSecondary }}>{r.text}</p>
                            </div>
                        ))}
                        <p style={{ fontSize: 12, color: BSColors.darkGray }}>Sample reviews for demo purposes.</p>
                    </div>
                )}
            </div>

            {related.length > 0 && (
                <div style={{ marginTop: 20 }}>
                    <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 12 }}>You may also like</div>
                    <div className="product-grid">
                        {related.map((p) => (
                            <Link key={p.id} to={`/dashboard/shop/${p.id}`} data-testid={`related-${p.id}`} className="hover-lift" style={{ background: BSColors.surface, border: `1px solid ${BSColors.mediumGray}`, borderRadius: 14, overflow: 'hidden', textDecoration: 'none', color: BSColors.textPrimary, minWidth: 0 }}>
                                <ProductArt product={p} height={110} />
                                <div style={{ padding: 12 }}>
                                    <div className="one-line" style={{ fontWeight: 800 }}>{p.name}</div>
                                    <div style={{ fontWeight: 700, color: BSColors.textSecondary }}>{fmtMoney(p.price, 0)}</div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}

const qtyBtn = { width: 36, height: 36, border: 'none', background: 'transparent', cursor: 'pointer', color: BSColors.textPrimary, display: 'flex', alignItems: 'center', justifyContent: 'center' }
