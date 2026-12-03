import { Download, Receipt } from 'lucide-react'
import { useState } from 'react'
import TransactionRow from '../../components/ui/TransactionRow'
import { Button, EmptyState, PageHeader, Spinner } from '../../components/ui/ui'
import { cardStyle, inputStyle } from '../../constants/styles'
import { BSColors, fmtMoney } from '../../constants/theme'
import { useBank } from '../../context/BankContext'

const FILTERS = ['All', 'Credit', 'Debit', 'Transfer', 'Payment']

const matches = (tx, filter) => {
    if (filter === 'All') return true
    if (filter === 'Credit') return tx.type === 'credit'
    if (filter === 'Debit') return tx.type === 'debit'
    return tx.category === filter
}

export default function Transactions() {
    const { transactions, balance, loading } = useBank()
    const [filter, setFilter] = useState('All')
    const [search, setSearch] = useState('')

    const filtered = transactions
        .filter((t) => matches(t, filter))
        .filter((t) => `${t.merchant} ${t.category} ${t.note || ''}`.toLowerCase().includes(search.toLowerCase()))

    const exportCsv = () => {
        const rows = [['Reference', 'Date', 'Merchant', 'Category', 'Type', 'Amount'],
        ...filtered.map((t) => [t.referenceId, t.createdAt, t.merchant, t.category, t.type, t.amount])]
        const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
        const a = document.createElement('a')
        a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
        a.download = 'transactions.csv'
        a.click()
        URL.revokeObjectURL(a.href)
    }

    return (
        <div>
            <PageHeader
                title="Transactions"
                subtitle={`Balance: ${fmtMoney(balance)}`}
                action={<Button variant="secondary" data-testid="export-csv" onClick={exportCsv} disabled={filtered.length === 0}><Download size={15} /> Export CSV</Button>}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16, alignItems: 'center' }}>
                {FILTERS.map((f) => (
                    <button
                        key={f} data-testid={`filter-${f.toLowerCase()}`} aria-pressed={filter === f} onClick={() => setFilter(f)}
                        style={{ padding: '7px 16px', borderRadius: 20, border: `1px solid ${filter === f ? BSColors.primary : BSColors.mediumGray}`, background: filter === f ? BSColors.primary : 'white', color: filter === f ? 'white' : BSColors.textSecondary, fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'Urbanist,sans-serif' }}
                    >{f}</button>
                ))}
                <input data-testid="tx-search" aria-label="Search transactions" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, maxWidth: 240, marginLeft: 'auto' }} />
            </div>
            <div style={cardStyle}>
                {loading && transactions.length === 0 ? <Spinner /> : filtered.length === 0 ? (
                    <EmptyState icon={Receipt} title="No transactions found" />
                ) : filtered.map((tx) => <TransactionRow key={tx.id} tx={tx} />)}
            </div>
        </div>
    )
}
