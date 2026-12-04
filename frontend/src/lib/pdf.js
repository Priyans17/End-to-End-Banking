// Client-side PDF documents: a single-transaction receipt and an account statement.
// Generated in the browser so they work offline and are easy to verify in download tests.
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import { txDate } from '../utils/analytics'

const BRAND = [30, 58, 138]
const MUTED = [100, 116, 139]
const TEXT = [15, 23, 42]

const money = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(n || 0)
const longDate = (d) =>
  d.toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
const shortDate = (d) => d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })

function header(doc, title, subtitle) {
  const w = doc.internal.pageSize.getWidth()
  doc.setFillColor(...BRAND)
  doc.rect(0, 0, w, 88, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.text('BStack Bank', 40, 44)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text('Demo application - not a real bank', 40, 62)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.text(title, w - 40, 44, { align: 'right' })
  if (subtitle) {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.text(subtitle, w - 40, 62, { align: 'right' })
  }
  doc.setTextColor(...TEXT)
}

function footer(doc) {
  const pages = doc.getNumberOfPages()
  const w = doc.internal.pageSize.getWidth()
  const h = doc.internal.pageSize.getHeight()
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(...MUTED)
    doc.text(`Generated ${longDate(new Date())}`, 40, h - 24)
    doc.text(`Page ${i} of ${pages}`, w - 40, h - 24, { align: 'right' })
  }
}

export function transactionReceiptPdf(tx, user) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const credit = tx.type === 'credit'
  header(doc, 'Transaction Receipt', tx.referenceId)

  doc.setFontSize(11)
  doc.setTextColor(...MUTED)
  doc.text(credit ? 'Amount received' : 'Amount paid', 40, 130)
  doc.setFontSize(30)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(credit ? 5 : 220, credit ? 150 : 38, credit ? 105 : 38)
  doc.text(`${credit ? '+' : '-'}${money(Math.abs(tx.amount))}`, 40, 166)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(...TEXT)

  autoTable(doc, {
    startY: 190,
    theme: 'plain',
    styles: { fontSize: 11, cellPadding: 7 },
    columnStyles: { 0: { textColor: MUTED, cellWidth: 170 }, 1: { fontStyle: 'bold' } },
    body: [
      ['Status', 'Completed'],
      ['Reference', tx.referenceId || '-'],
      [credit ? 'From' : 'To / Merchant', tx.merchant || '-'],
      ['Category', tx.category || '-'],
      ['Type', credit ? 'Credit' : 'Debit'],
      ['Date & time', longDate(txDate(tx))],
      ['Note', tx.note || '-'],
      ['Account holder', user?.fullName || '-'],
      ['Account email', user?.email || '-'],
    ],
    didDrawCell: (d) => {
      if (d.section === 'body') {
        doc.setDrawColor(226, 232, 240)
        doc.line(d.cell.x, d.cell.y + d.cell.height, d.cell.x + d.cell.width, d.cell.y + d.cell.height)
      }
    },
  })
  doc.setFontSize(9)
  doc.setTextColor(...MUTED)
  doc.text('This receipt was generated electronically and does not require a signature.', 40, doc.lastAutoTable.finalY + 30)
  footer(doc)
  doc.save(`receipt-${tx.referenceId || tx.id}.pdf`)
}

export function statementPdf({ transactions, user, from, to, closingBalance }) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const rows = [...transactions].sort((a, b) => txDate(a) - txDate(b))
  const income = rows.filter((t) => t.type === 'credit').reduce((n, t) => n + Math.abs(t.amount), 0)
  const expenses = rows.filter((t) => t.type !== 'credit').reduce((n, t) => n + Math.abs(t.amount), 0)
  header(doc, 'Account Statement', `${shortDate(from)} - ${shortDate(to)}`)

  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text(user?.fullName || 'Account holder', 40, 124)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(...MUTED)
  doc.text(user?.email || '', 40, 140)
  doc.setTextColor(...TEXT)

  autoTable(doc, {
    startY: 160,
    theme: 'grid',
    head: [['Money in', 'Money out', 'Net change', 'Closing balance']],
    body: [[money(income), money(expenses), money(income - expenses), money(closingBalance)]],
    headStyles: { fillColor: [241, 245, 249], textColor: MUTED, fontStyle: 'bold' },
    styles: { fontSize: 11, cellPadding: 8, halign: 'left' },
    bodyStyles: { fontStyle: 'bold' },
  })

  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 20,
    head: [['Date', 'Description', 'Category', 'Reference', 'Amount']],
    body: rows.length
      ? rows.map((t) => [
          shortDate(txDate(t)),
          t.merchant + (t.note ? ` - ${t.note}` : ''),
          t.category || '',
          t.referenceId || '',
          `${t.type === 'credit' ? '+' : '-'}${money(Math.abs(t.amount))}`,
        ])
      : [['', 'No transactions in this period', '', '', '']],
    headStyles: { fillColor: BRAND, textColor: 255 },
    styles: { fontSize: 9, cellPadding: 6 },
    columnStyles: { 4: { halign: 'right', fontStyle: 'bold' } },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    didParseCell: (d) => {
      if (d.section === 'body' && d.column.index === 4) {
        d.cell.styles.textColor = String(d.cell.raw).startsWith('+') ? [5, 150, 105] : [220, 38, 38]
      }
    },
  })
  footer(doc)
  doc.save(`statement-${shortDate(from).replace(/[ ,]+/g, '-')}-to-${shortDate(to).replace(/[ ,]+/g, '-')}.pdf`)
}
