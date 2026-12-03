import { Search, ShoppingCart, Star } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { Button, EmptyState, PageHeader } from '../../components/ui/ui'
import { PRODUCTS, SHOP_CATEGORIES } from '../../constants/products'
import { cardStyle, inputStyle } from '../../constants/styles'
import { BSColors, fmtMoney } from '../../constants/theme'
import { useBank } from '../../context/BankContext'

export default function Shop() {
  const { addToCart, cart, cartCount } = useBank()
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')

  const products = PRODUCTS.filter(
    (p) => (category === 'All' || p.category === category) && p.name.toLowerCase().includes(query.toLowerCase()),
  )
  const qtyInCart = (id) => cart.find((i) => i.product.id === id)?.qty || 0

  return (
    <div>
      <PageHeader
        title="Shop"
        subtitle="Premium watches, wallets and specs"
        action={
          <Link to="/dashboard/cart" data-testid="open-cart" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none', background: BSColors.primary, color: 'white', padding: '10px 16px', borderRadius: 8, fontWeight: 600, fontSize: 14 }}>
            <ShoppingCart size={16} /> Cart {cartCount > 0 && <span data-testid="cart-count" style={{ background: 'white', color: BSColors.primary, borderRadius: 10, padding: '0 7px', fontSize: 12, fontWeight: 800 }}>{cartCount}</span>}
          </Link>
        }
      />
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16, alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 220px', maxWidth: 320 }}>
          <Search size={15} color={BSColors.darkGray} style={{ position: 'absolute', left: 12, top: 12 }} />
          <input data-testid="shop-search" aria-label="Search products" placeholder="Search products..." value={query} onChange={(e) => setQuery(e.target.value)} style={{ ...inputStyle, paddingLeft: 34 }} />
        </div>
        {SHOP_CATEGORIES.map((c) => (
          <button key={c} data-testid={`category-${c.toLowerCase()}`} aria-pressed={category === c} onClick={() => setCategory(c)} style={{ padding: '7px 16px', borderRadius: 20, border: `1px solid ${category === c ? BSColors.primary : BSColors.mediumGray}`, background: category === c ? BSColors.primary : 'white', color: category === c ? 'white' : BSColors.textSecondary, fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'Urbanist,sans-serif' }}>{c}</button>
        ))}
      </div>

      {products.length === 0 ? <EmptyState title="No products found" /> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
          {products.map((p) => (
            <div key={p.id} data-testid={`product-${p.id}`} style={{ ...cardStyle, padding: 0, overflow: 'hidden' }}>
              <img src={p.image} alt={p.name} loading="lazy" style={{ width: '100%', height: 180, objectFit: 'cover', background: BSColors.lightGray }} />
              <div style={{ padding: 14 }}>
                <div style={{ fontSize: 12, color: BSColors.darkGray }}>{p.category}</div>
                <div style={{ fontWeight: 700, fontSize: 15, margin: '2px 0 6px' }}>{p.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: BSColors.darkGray, marginBottom: 10 }}>
                  <Star size={13} color={BSColors.warning} fill={BSColors.warning} /> {p.rating} ({p.reviews})
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 800, fontSize: 18 }}>{fmtMoney(p.price, 0)}</span>
                  <Button data-testid={`add-${p.id}`} onClick={() => { addToCart(p); toast.success(`${p.name} added to cart`) }} style={{ padding: '7px 12px', fontSize: 13 }}>
                    Add{qtyInCart(p.id) > 0 ? ` (${qtyInCart(p.id)})` : ''}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}