import { CheckCircle2, Download } from 'lucide-react'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Link, useParams } from 'react-router-dom'
import { Button, EmptyState, PageHeader, Spinner } from '../../components/ui/ui'
import { cardStyle } from '../../constants/styles'
import { BSColors, fmtMoney } from '../../constants/theme'
import { api, downloadReceipt } from '../../lib/api'

export default function Receipt() {
    const { id } = useParams()
    const [order, setOrder] = useState(null)
    const [loading, setLoading] = useState(true)
    const [downloading, setDownloading] = useState(false)

    useEffect(() => {
        api.getOrders().then((r) => setOrder((r.orders || []).find((o) => o.id === id) || null)).catch(() => { }).finally(() => setLoading(false))
    }, [id])

    const download = async () => {
        setDownloading(true)
        try { await downloadReceipt(order); toast.success('Receipt downloaded') } catch (e) { toast.error(e.message) } finally { setDownloading(false) }
    }

    if (loading) return <Spinner />
    if (!order) return <div style={cardStyle}><EmptyState title="Order not found" /><div style={{ textAlign: 'center' }}><Link to="/dashboard/orders">Back to orders</Link></div></div>

    return (
        <div style={{ maxWidth: 560 }}>
            <PageHeader title="Receipt" />
            <div style={{ ...cardStyle, textAlign: 'center', marginBottom: 16 }}>
                <CheckCircle2 size={48} color={BSColors.successDark} />
                <h2 style={{ fontSize: 20, fontWeight: 800, margin: '8px 0 2px' }}>Order confirmed</h2>
                <p data-testid="receipt-ref" style={{ color: BSColors.darkGray, fontSize: 13 }}>{order.referenceId} · {order.date}</p>
            </div>
            <div style={{ ...cardStyle, marginBottom: 16 }}>
                {order.items.map((i) => (
                    <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: `1px solid ${BSColors.lightGray}`, fontSize: 14 }}>
                        <span>{i.name} × {i.qty}</span><strong>{fmtMoney(i.price * i.qty)}</strong>
                    </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 12, fontWeight: 800, fontSize: 17 }}>
                    <span>Total paid</span><span data-testid="receipt-total">{fmtMoney(order.total)}</span>
                </div>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
                <Button data-testid="download-receipt-btn" loading={downloading} onClick={download} style={{ flex: 1 }}><Download size={16} /> Download PDF</Button>
                <Link to="/dashboard/shop" data-testid="continue-shopping-btn" style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${BSColors.mediumGray}`, borderRadius: 8, textDecoration: 'none', color: BSColors.textSecondary, fontWeight: 600, fontSize: 14 }}>Continue shopping</Link>
            </div>
        </div>
    )
}
