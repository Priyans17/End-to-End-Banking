import { CheckCircle2, Copy, Download, FileSpreadsheet, FileText, Share2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { inputStyle } from '../../constants/styles'
import { BSColors, fmtMoney } from '../../constants/theme'
import { useAuth } from '../../context/AuthContext'
import { statementPdf, transactionReceiptPdf } from '../../lib/pdf'
import { totals, txDate } from '../../utils/analytics'
import { TxIcon } from './TransactionRow'
import { Badge, Button, Field, InfoRow, Modal, Segmented } from './ui'

// Full details of one transaction, with receipt download, copy and share.
export function TransactionDetailModal({ tx, onClose }) {
    const { user } = useAuth()
    const [busy, setBusy] = useState(false)
    const credit = tx.type === 'credit'
    const when = txDate(tx)

    const download = async () => {
        setBusy(true)
        try { transactionReceiptPdf(tx, user); toast.success('Receipt downloaded') }
        catch { toast.error('Could not create the receipt') }
        finally { setBusy(false) }
    }
    const copyRef = async () => {
        try { await navigator.clipboard.writeText(tx.referenceId); toast.success('Reference copied') } catch { toast.error('Clipboard not available') }
    }
    const share = async () => {
        const text = `${credit ? 'Received' : 'Paid'} ${fmtMoney(Math.abs(tx.amount))} ${credit ? 'from' : 'to'} ${tx.merchant} · Ref ${tx.referenceId}`
        if (navigator.share) { try { await navigator.share({ title: 'BStack Bank transaction', text }) } catch { /* cancelled */ } }
        else { try { await navigator.clipboard.writeText(text); toast.success('Details copied to share') } catch { toast.error('Sharing not available') } }
    }

    return (
        <Modal title="Transaction details" testId="tx-detail-modal" onClose={onClose} width={480}>
            <div style={{ textAlign: 'center', padding: '4px 0 18px' }}>
                <div style={{ width: 56, height: 56, margin: '0 auto 10px', borderRadius: 18, background: credit ? BSColors.successBg : BSColors.primaryBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <TxIcon tx={tx} size={26} color={credit ? BSColors.successDark : BSColors.primary} />
                </div>
                <div className="one-line" style={{ fontWeight: 700, color: BSColors.textSecondary }}>{tx.merchant}</div>
                <div data-testid="tx-detail-amount" style={{ fontSize: 32, fontWeight: 800, color: credit ? BSColors.successDark : BSColors.textPrimary, letterSpacing: -0.5 }}>
                    {credit ? '+' : '-'}{fmtMoney(Math.abs(tx.amount))}
                </div>
                <div style={{ marginTop: 6 }}><Badge tone="success" testId="tx-detail-status"><CheckCircle2 size={12} /> Completed</Badge></div>
            </div>
            <div style={{ background: BSColors.surfaceAlt, border: `1px solid ${BSColors.lightGray}`, borderRadius: 12, padding: '2px 14px', marginBottom: 16 }}>
                <InfoRow label="Reference" value={tx.referenceId} testId="tx-detail-ref" mono />
                <InfoRow label="Type" value={credit ? 'Credit (money in)' : 'Debit (money out)'} />
                <InfoRow label="Category" value={tx.category} />
                <InfoRow label="Date" value={when.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })} />
                <InfoRow label="Time" value={when.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} />
                <InfoRow label="Note" value={tx.note || '—'} last />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                <Button data-testid="tx-download-receipt" onClick={download} loading={busy} style={{ gridColumn: '1 / -1' }}><Download size={16} /> Download receipt (PDF)</Button>
                <Button variant="secondary" data-testid="tx-copy-ref" onClick={copyRef}><Copy size={15} /> Copy ref</Button>
                <Button variant="secondary" data-testid="tx-share" onClick={share}><Share2 size={15} /> Share</Button>
                <Button variant="secondary" data-testid="tx-print" onClick={() => window.print()}>Print</Button>
            </div>
        </Modal>
    )
}

const isoDay = (d) => d.toISOString().slice(0, 10)
const PERIODS = [['30', 'Last 30 days'], ['90', '90 days'], ['365', '1 year'], ['custom', 'Custom']]

// Statement generator: pick a period and a format, then download.
export function StatementModal({ transactions, balance, onClose }) {
    const { user } = useAuth()
    const today = new Date()
    const [period, setPeriod] = useState('30')
    const [format, setFormat] = useState('pdf')
    const [from, setFrom] = useState(isoDay(new Date(today.getTime() - 30 * 864e5)))
    const [to, setTo] = useState(isoDay(today))

    const range = useMemo(() => {
        if (period === 'custom') return { start: new Date(`${from}T00:00:00`), end: new Date(`${to}T23:59:59`) }
        return { start: new Date(today.getTime() - Number(period) * 864e5), end: today }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [period, from, to])

    const rows = transactions.filter((t) => { const d = txDate(t); return d >= range.start && d <= range.end })
    const sum = totals(rows)
    const invalid = range.start > range.end

    const download = () => {
        if (invalid) { toast.error('Start date must be before end date'); return }
        if (format === 'pdf') {
            statementPdf({ transactions: rows, user, from: range.start, to: range.end, closingBalance: balance })
        } else {
            const csv = [['Date', 'Reference', 'Description', 'Category', 'Type', 'Amount'],
            ...rows.map((t) => [txDate(t).toISOString(), t.referenceId, t.merchant, t.category, t.type, t.type === 'credit' ? Math.abs(t.amount) : -Math.abs(t.amount)])]
                .map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
            const a = document.createElement('a')
            a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
            a.download = `statement-${isoDay(range.start)}-to-${isoDay(range.end)}.csv`
            a.click()
            URL.revokeObjectURL(a.href)
        }
        toast.success('Statement downloaded')
        onClose()
    }

    return (
        <Modal title="Get statement" testId="statement-modal" onClose={onClose} width={480}>
            <Field label="Period">
                <Segmented options={PERIODS} value={period} onChange={setPeriod} testIdPrefix="statement-period" />
            </Field>
            {period === 'custom' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <Field label="From"><input type="date" data-testid="statement-from" value={from} max={to} onChange={(e) => setFrom(e.target.value)} style={inputStyle} /></Field>
                    <Field label="To"><input type="date" data-testid="statement-to" value={to} min={from} max={isoDay(today)} onChange={(e) => setTo(e.target.value)} style={inputStyle} /></Field>
                </div>
            )}
            <Field label="Format">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    {[['pdf', 'PDF statement', FileText], ['csv', 'CSV (Excel)', FileSpreadsheet]].map(([id, label, Icon]) => (
                        <button key={id} type="button" data-testid={`statement-format-${id}`} aria-pressed={format === id} onClick={() => setFormat(id)}
                            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 12, borderRadius: 10, cursor: 'pointer', fontFamily: 'Urbanist,sans-serif', fontWeight: 700, fontSize: 13, border: `1.5px solid ${format === id ? BSColors.primary : BSColors.mediumGray}`, background: format === id ? BSColors.primaryBg : BSColors.surface, color: format === id ? BSColors.primary : BSColors.textSecondary }}>
                            <Icon size={17} /> {label}
                        </button>
                    ))}
                </div>
            </Field>
            <div data-testid="statement-summary" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 }}>
                {[['Transactions', sum.count], ['Money in', fmtMoney(sum.income)], ['Money out', fmtMoney(sum.expenses)]].map(([k, v]) => (
                    <div key={k} style={{ background: BSColors.surfaceAlt, border: `1px solid ${BSColors.lightGray}`, borderRadius: 10, padding: '10px 12px', minWidth: 0 }}>
                        <div style={{ fontSize: 11, color: BSColors.darkGray, fontWeight: 600 }}>{k}</div>
                        <div className="one-line" style={{ fontWeight: 800, fontSize: 14 }}>{v}</div>
                    </div>
                ))}
            </div>
            <Button data-testid="statement-download" onClick={download} disabled={invalid} style={{ width: '100%' }}><Download size={16} /> Download statement</Button>
        </Modal>
    )
}
