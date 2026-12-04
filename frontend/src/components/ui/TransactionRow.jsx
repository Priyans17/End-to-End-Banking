import { ArrowDownLeft, ArrowUpRight, Briefcase, Car, ChevronRight, Coffee, CreditCard, Gift, Receipt, ShoppingBag, ShoppingCart, Tv } from 'lucide-react'
import { BSColors, fmtMoney } from '../../constants/theme'
import { txDate } from '../../utils/analytics'

// Maps the category (and icon name the server stores) to a lucide icon.
const ICONS = {
    Income: Briefcase, Groceries: ShoppingCart, Entertainment: Tv, Transport: Car, Shopping: ShoppingBag,
    'Food & Drink': Coffee, Transfer: ArrowUpRight, 'Transfer Received': ArrowDownLeft, Payment: CreditCard,
}
const txWhen = (tx) => txDate(tx).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

// Icon for a transaction's category (falls back by type).
export function TxIcon({ tx, ...props }) {
    if (ICONS[tx.category]) { const Icon = ICONS[tx.category]; return <Icon {...props} /> }
    if (tx.icon === 'gift-outline') return <Gift {...props} />
    return tx.type === 'credit' ? <ArrowDownLeft {...props} /> : <Receipt {...props} />
}

// One transaction line. Clickable when `onClick` is given (opens the detail view).
export default function TransactionRow({ tx, onClick, last }) {
    const credit = tx.type === 'credit'
    const Tag = onClick ? 'button' : 'div'
    return (
        <Tag type={onClick ? 'button' : undefined} data-testid={`tx-${tx.referenceId}`} onClick={onClick ? () => onClick(tx) : undefined}
            aria-label={onClick ? `View ${tx.merchant} transaction details` : undefined}
            className={onClick ? 'row-hover' : undefined}
            style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: '12px 8px', border: 'none', background: 'transparent', borderBottom: last ? 'none' : `1px solid ${BSColors.lightGray}`, borderRadius: 10, textAlign: 'left', fontFamily: 'Urbanist,sans-serif', color: BSColors.textPrimary }}>
            <div style={{ width: 40, height: 40, flexShrink: 0, borderRadius: 12, background: credit ? BSColors.successBg : BSColors.primaryBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <TxIcon tx={tx} size={18} color={credit ? BSColors.successDark : BSColors.primary} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
                <div className="one-line" style={{ fontWeight: 700, fontSize: 14 }}>{tx.merchant}</div>
                <div className="one-line" style={{ fontSize: 12, color: BSColors.darkGray }}>{tx.category} · {txWhen(tx)}{tx.note ? ` · ${tx.note}` : ''}</div>
            </div>
            <div style={{ fontWeight: 800, fontSize: 14, whiteSpace: 'nowrap', color: credit ? BSColors.successDark : BSColors.textPrimary }}>
                {credit ? '+' : '-'}{fmtMoney(Math.abs(tx.amount))}
            </div>
            {onClick && <ChevronRight size={16} color={BSColors.slate300} style={{ flexShrink: 0 }} />}
        </Tag>
    )
}
