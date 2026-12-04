import { ArrowDownLeft, ArrowUpRight, Download, FileText, Receipt, Search, Wallet } from 'lucide-react'
import { useMemo, useState } from 'react'
import { StatementModal, TransactionDetailModal } from '../../components/ui/TransactionModals'
import TransactionRow from '../../components/ui/TransactionRow'
import { Button, EmptyState, PageHeader, Spinner, StatCard } from '../../components/ui/ui'
import { cardStyle, chipStyle, inputStyle } from '../../constants/styles'
import { BSColors, fmtMoney } from '../../constants/theme'
import { useBank } from '../../context/BankContext'
import { totals, txDate } from '../../utils/analytics'

const FILTERS = ['All', 'Credit', 'Debit', 'Transfer', 'Payment', 'Shopping']
const PAGE_SIZE = 15

const matches = (tx, filter) => {
    if (filter === 'All') return true
    if (filter === 'Credit') return tx.type === 'credit'
    if (filter === 'Debit') return tx.type === 'debit'
    if (filter === 'Transfer') return tx.category?.startsWith('Transfer')
    return tx.category === filter
}

const dayLabel = (d) => {
    const today = new Date(); today.setHours(0, 0, 0, 0)
    const day = new Date(d); day.setHours(0, 0, 0, 0)
    const diff = Math.round((today - day) / 864e5)
    if (diff === 0) return 'Today'
    if (diff === 1) return 'Yesterday'
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: day.getFullYear() === today.getFullYear() ? undefined : 'numeric' })
}

export default function Transactions() {
    const { transactions, balance, loading } = useBank()
    const [filter, setFilter] = useState('All')
    const [search, setSearch] = useState('')
    const [shown, setShown] = useState(PAGE_SIZE)
    const [openTx, setOpenTx] = useState(null)
    const [showStatement, setShowStatement] = useState(false)

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase()
        return transactions
            .filter((t) => matches(t, filter))
            .filter((t) => !q || `${t.merchant} ${t.category} ${t.note || ''} ${t.referenceId}`.toLowerCase().includes(q))
    }, [transactions, filter, search])
    const sum = totals(filtered)

    // Group the visible page by day.
    const groups = useMemo(() => {
        const out = []
        for (const tx of filtered.slice(0, shown)) {
            const label = dayLabel(txDate(tx))
            const g = out[out.length - 1]
            if (g && g.label === label) g.items.push(tx)
            else out.push({ label, items: [tx] })
        }
        return out
    }, [filtered, shown])

    const exportCsv = () => {
        const rows = [['Reference', 'Date', 'Merchant', 'Category', 'Type', 'Amount'],
        ...filtered.map((t) => [t.referenceId, txDate(t).toISOString(), t.merchant, t.category, t.type, t.amount])]
        const csv = rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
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
                action={<>
                    <Button variant="secondary" data-testid="export-csv" onClick={exportCsv} disabled={filtered.length === 0}><Download size={15} /> Export CSV</Button>
                    <Button data-testid="get-statement" onClick={() => setShowStatement(true)}><FileText size={15} /> Get Statement</Button>
                </>}
            />

            <div className="stat-grid" style={{ marginBottom: 16 }}>
                <StatCard testId="tx-sum-balance" icon={Wallet} label="Current balance" value={fmtMoney(balance)} />
                <StatCard testId="tx-sum-in" icon={ArrowDownLeft} color={BSColors.successDark} label="Money in" value={fmtMoney(sum.income)} sub={filter === 'All' && !search ? 'All time' : 'Matching filter'} />
                <StatCard testId="tx-sum-out" icon={ArrowUpRight} color={BSColors.errorDark} label="Money out" value={fmtMoney(sum.expenses)} sub={filter === 'All' && !search ? 'All time' : 'Matching filter'} />
                <StatCard testId="tx-sum-count" icon={Receipt} color={BSColors.purple} label="Transactions" value={sum.count} />
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14, alignItems: 'center' }}>
                <div style={{ position: 'relative', flex: '1 1 220px', maxWidth: 340 }}>
                    <Search size={15} color={BSColors.darkGray} style={{ position: 'absolute', left: 12, top: 12 }} />
                    <input data-testid="tx-search" aria-label="Search transactions" placeholder="Search merchant, note or reference" value={search} onChange={(e) => { setSearch(e.target.value); setShown(PAGE_SIZE) }} style={{ ...inputStyle, paddingLeft: 34 }} />
                </div>
                <div className="chip-row" style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
                    {FILTERS.map((f) => (
                        <button key={f} data-testid={`filter-${f.toLowerCase()}`} aria-pressed={filter === f} onClick={() => { setFilter(f); setShown(PAGE_SIZE) }} style={chipStyle(filter === f)}>{f}</button>
                    ))}
                </div>
            </div>

            <div style={cardStyle} data-testid="tx-list">
                {loading && transactions.length === 0 ? <Spinner /> : filtered.length === 0 ? (
                    <EmptyState icon={Receipt} title="No transactions found" text={search ? 'Try a different search term.' : 'Try another filter.'} />
                ) : groups.map((g) => (
                    <div key={g.label} style={{ marginBottom: 8 }}>
                        <div style={{ fontSize: 12, fontWeight: 800, color: BSColors.darkGray, textTransform: 'uppercase', letterSpacing: 0.6, padding: '8px 0 2px' }}>{g.label}</div>
                        {g.items.map((tx, i) => <TransactionRow key={tx.id} tx={tx} onClick={setOpenTx} last={i === g.items.length - 1} />)}
                    </div>
                ))}
                {filtered.length > shown && (
                    <Button variant="soft" data-testid="load-more-tx" onClick={() => setShown((n) => n + PAGE_SIZE)} style={{ width: '100%', marginTop: 8 }}>
                        Show more ({filtered.length - shown} remaining)
                    </Button>
                )}
            </div>
            <p style={{ fontSize: 12, color: BSColors.darkGray, marginTop: 10 }}>Tap any transaction to see its details and download a receipt.</p>

            {openTx && <TransactionDetailModal tx={openTx} onClose={() => setOpenTx(null)} />}
            {showStatement && <StatementModal transactions={transactions} balance={balance} onClose={() => setShowStatement(false)} />}
        </div>
    )
}
