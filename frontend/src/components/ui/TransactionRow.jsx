import { ArrowLeftRight, Briefcase, Car, Coffee, CreditCard, Gift, Receipt, ShoppingBag, ShoppingCart, Tv } from 'lucide-react'
import { BSColors, fmtMoney } from '../../constants/theme'

// Maps the category (and icon name the server stores) to a lucide icon.
const ICONS = {
    Income: Briefcase, Groceries: ShoppingCart, Entertainment: Tv, Transport: Car, Shopping: ShoppingBag,
    'Food & Drink': Coffee, Transfer: ArrowLeftRight, 'Transfer Received': ArrowLeftRight, Payment: CreditCard,
}

export default function TransactionRow({ tx }) {
    const Icon = ICONS[tx.category] || (tx.icon === 'gift-outline' ? Gift : Receipt)
    const credit = tx.type === 'credit'
    return (
        <div data-testid={`tx-${tx.referenceId}`} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: `1px solid ${BSColors.lightGray}` }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: credit ? BSColors.successBg : BSColors.primaryBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={18} color={credit ? BSColors.successDark : BSColors.primary} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: BSColors.textPrimary }}>{tx.merchant}</div>
                <div style={{ fontSize: 12, color: BSColors.darkGray }}>{tx.category} · {tx.date}{tx.note ? ` · ${tx.note}` : ''}</div>
            </div>
            <div style={{ fontWeight: 800, fontSize: 14, color: credit ? BSColors.successDark : BSColors.errorDark }}>
                {credit ? '+' : '-'}{fmtMoney(Math.abs(tx.amount))}
            </div>
        </div>
    )
}
