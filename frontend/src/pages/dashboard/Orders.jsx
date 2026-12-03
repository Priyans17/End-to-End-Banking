import { Package } from 'lucide-react'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { EmptyState, PageHeader, Spinner } from '../../components/ui/ui'
import { cardStyle } from '../../constants/styles'
import { BSColors, fmtMoney } from '../../constants/theme'
import { api } from '../../lib/api'

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getOrders().then((r) => setOrders(r.orders || [])).catch((e) => toast.error(e.message)).finally(() => setLoading(false))
  }, [])

  return (
    <div style={{ maxWidth: 760 }}>
      <PageHeader title="Orders" subtitle="Your past purchases" />
      {loading ? <Spinner /> : orders.length === 0 ? (
        <div style={cardStyle}><EmptyState icon={Package} title="No orders yet" text="Orders you place in the shop appear here." /></div>
      ) : orders.map((o) => (
        <Link key={o.id} to={`/dashboard/orders/${o.id}/receipt`} data-testid={`order-${o.id}`} style={{ ...cardStyle, display: 'block', textDecoration: 'none', color: 'inherit', marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <strong>{o.referenceId}</strong>
            <span style={{ background: BSColors.successBg, color: BSColors.successDark, fontWeight: 600, fontSize: 12, padding: '2px 10px', borderRadius: 12, textTransform: 'capitalize' }}>{o.status}</span>
          </div>
          <div style={{ fontSize: 13, color: BSColors.darkGray, marginBottom: 6 }}>{o.date} · {o.items.reduce((n, i) => n + i.qty, 0)} item(s)</div>
          <div style={{ fontSize: 13, color: BSColors.textSecondary }}>{o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</div>
          <div style={{ textAlign: 'right', fontWeight: 800, fontSize: 16, marginTop: 6 }}>{fmtMoney(o.total)}</div>
        </Link>
      ))}
    </div>
  )
}