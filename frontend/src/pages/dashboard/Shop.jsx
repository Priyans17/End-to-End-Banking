import { Plus, Search, ShoppingCart, Star } from 'lucide-react'
import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { Link, useNavigate } from 'react-router-dom'
import ProductArt from '../../components/ui/ProductArt'
import { Badge, Button, EmptyState, PageHeader } from '../../components/ui/ui'
import { discountPct, PRODUCTS, SHOP_CATEGORIES, SORTS } from '../../constants/products'
import { chipStyle, inputStyle } from '../../constants/styles'
import { BSColors, fmtMoney } from '../../constants/theme'
import { useBank } from '../../context/BankContext'

export default function Shop() {
  const { addToCart, cart, cartCount, cartTotal } = useBank()
  const navigate = useNavigate()
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('featured')

  const products = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = PRODUCTS.filter((p) => (category === 'All' || p.category === category) && `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q))
    if (sort === 'price-asc') return [...list].sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') return [...list].sort((a, b) => b.price - a.price)
    if (sort === 'rating') return [...list].sort((a, b) => b.rating - a.rating)
    return list
  }, [category, query, sort])
  const qtyInCart = (id) => cart.find((i) => i.product.id === id)?.qty || 0

  const add = (e, p) => {
    e.stopPropagation()
    addToCart(p)
    toast.success(`${p.name} added to cart`)
  }

  return (
    <div>
      <PageHeader
        title="Shop"
        subtitle="Watches, wallets and eyewear"
        action={
          <Link to="/dashboard/cart" data-testid="open-cart" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none', background: BSColors.primary, color: '#fff', padding: '10px 16px', borderRadius: 10, fontWeight: 700, fontSize: 14, whiteSpace: 'nowrap' }}>
            <ShoppingCart size={16} /> Cart
            {cartCount > 0 && <span data-testid="cart-count" style={{ background: '#fff', color: '#1e3a8a', borderRadius: 10, padding: '0 7px', fontSize: 12, fontWeight: 800 }}>{cartCount}</span>}
          </Link>
        }
      />
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16, alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 220px', maxWidth: 320 }}>
          <Search size={15} color={BSColors.darkGray} style={{ position: 'absolute', left: 12, top: 12 }} />
          <input data-testid="shop-search" aria-label="Search products" placeholder="Search products..." value={query} onChange={(e) => setQuery(e.target.value)} style={{ ...inputStyle, paddingLeft: 34 }} />
        </div>
        <div className="chip-row" style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
          {SHOP_CATEGORIES.map((c) => (
            <button key={c} data-testid={`category-${c.toLowerCase()}`} aria-pressed={category === c} onClick={() => setCategory(c)} style={chipStyle(category === c)}>{c}</button>
          ))}
        </div>
        <select data-testid="sort-select" aria-label="Sort products" value={sort} onChange={(e) => setSort(e.target.value)} style={{ ...inputStyle, width: 'auto', marginLeft: 'auto', cursor: 'pointer' }}>
          {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>

      <p data-testid="result-count" style={{ fontSize: 13, color: BSColors.darkGray, marginBottom: 10 }}>{products.length} product{products.length === 1 ? '' : 's'}</p>

      {products.length === 0 ? <EmptyState icon={Search} title="No products found" text="Try another search or category." /> : (
        <div className="product-grid">
          {products.map((p) => {
            const off = discountPct(p)
            const inCart = qtyInCart(p.id)
            return (
              <div key={p.id} data-testid={`product-${p.id}`} role="link" tabIndex={0} aria-label={`View ${p.name}`}
                onClick={() => navigate(`/dashboard/shop/${p.id}`)} onKeyDown={(e) => e.key === 'Enter' && navigate(`/dashboard/shop/${p.id}`)}
                className="hover-lift"
                style={{ background: BSColors.surface, border: `1px solid ${BSColors.mediumGray}`, borderRadius: 14, overflow: 'hidden', cursor: 'pointer', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <div style={{ position: 'relative' }}>
                  <ProductArt product={p} height={150} />
                  {p.badge && <span style={{ position: 'absolute', top: 10, left: 10 }}><Badge tone="warning">{p.badge}</Badge></span>}
                  {off > 0 && <span style={{ position: 'absolute', top: 10, right: 10, background: '#fff', color: '#047857', fontSize: 11, fontWeight: 800, borderRadius: 999, padding: '3px 8px' }}>-{off}%</span>}
                </div>
                <div style={{ padding: 12, display: 'flex', flexDirection: 'column', flex: 1, gap: 4 }}>
                  <div style={{ fontSize: 12, color: BSColors.darkGray }}>{p.category}</div>
                  <div className="one-line" title={p.name} data-testid={`product-name-${p.id}`} style={{ fontWeight: 800, fontSize: 15 }}>{p.name}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: BSColors.darkGray }}>
                    <Star size={13} color="#f59e0b" fill="#f59e0b" /> <strong style={{ color: BSColors.textPrimary }}>{p.rating}</strong> ({p.reviews})
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 'auto', paddingTop: 8 }}>
                    <div style={{ minWidth: 0, lineHeight: 1.2 }}>
                      <div data-testid={`product-price-${p.id}`} style={{ fontWeight: 800, fontSize: 17 }}>{fmtMoney(p.price, 0)}</div>
                      <div style={{ fontSize: 12, color: BSColors.darkGray, textDecoration: off > 0 ? 'line-through' : 'none', visibility: off > 0 ? 'visible' : 'hidden' }}>{fmtMoney(p.mrp, 0)}</div>
                    </div>
                    <Button size="sm" data-testid={`add-${p.id}`} aria-label={`Add ${p.name} to cart`} onClick={(e) => add(e, p)} style={{ padding: '7px 10px' }}>
                      <Plus size={14} />{inCart > 0 ? <span>{inCart}</span> : <span className="add-label">Add</span>}
                    </Button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {cartCount > 0 && (
        <Link to="/dashboard/cart" data-testid="cart-bar" className="no-print" style={{ position: 'sticky', bottom: 12, marginTop: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '12px 16px', borderRadius: 14, background: BSColors.primary, color: '#fff', textDecoration: 'none', fontWeight: 700, boxShadow: '0 10px 30px rgba(2,6,23,0.25)' }}>
          <span>{cartCount} item{cartCount === 1 ? '' : 's'} · {fmtMoney(cartTotal)}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>View cart <ShoppingCart size={16} /></span>
        </Link>
      )}
    </div>
  )
}
