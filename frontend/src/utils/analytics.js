// Pure helpers that turn the transaction list into numbers and series for the dashboard.

export const txDate = (tx) => new Date(tx.createdAt || tx.date || Date.now())
export const isCredit = (tx) => tx.type === 'credit'
const abs = (n) => Math.abs(Number(n) || 0)

const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const monthKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`

// Calendar-day window: today plus the previous `days - 1` days, from local midnight. This is the
// same span balanceSeries() plots, so the KPIs, categories and the trend chart always agree.
export function withinDays(transactions, days, now = new Date()) {
  const from = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1))
  return transactions.filter((t) => txDate(t) >= from)
}

export function totals(transactions) {
  let income = 0
  let expenses = 0
  for (const t of transactions) {
    if (isCredit(t)) income += abs(t.amount)
    else expenses += abs(t.amount)
  }
  return { income, expenses, net: income - expenses, count: transactions.length }
}

// End-of-day balance for each of the last `days` days, worked backwards from today's balance.
export function balanceSeries(transactions, balance, days = 30, now = new Date()) {
  const deltas = {}
  for (const t of transactions) {
    const k = dayKey(txDate(t))
    deltas[k] = (deltas[k] || 0) + (isCredit(t) ? abs(t.amount) : -abs(t.amount))
  }
  const out = []
  let running = balance
  for (let i = 0; i < days; i++) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    out.push({ date: d, label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), balance: Math.round(running * 100) / 100 })
    running -= deltas[dayKey(d)] || 0
  }
  return out.reverse()
}

// Income and expenses for each of the last `months` calendar months.
export function monthlyFlow(transactions, months = 6, now = new Date()) {
  const buckets = []
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    buckets.push({ key: monthKey(d), label: d.toLocaleDateString('en-US', { month: 'short' }), income: 0, expenses: 0 })
  }
  const byKey = Object.fromEntries(buckets.map((b) => [b.key, b]))
  for (const t of transactions) {
    const b = byKey[monthKey(txDate(t))]
    if (!b) continue
    if (isCredit(t)) b.income += abs(t.amount)
    else b.expenses += abs(t.amount)
  }
  return buckets.map((b) => ({ ...b, income: Math.round(b.income), expenses: Math.round(b.expenses) }))
}

// Spending by category, largest first; anything past `top` folds into "Other".
export function spendByCategory(transactions, top = 5) {
  const map = {}
  for (const t of transactions) {
    if (isCredit(t)) continue
    const c = t.category || 'Other'
    map[c] = (map[c] || 0) + abs(t.amount)
  }
  const sorted = Object.entries(map).sort((a, b) => b[1] - a[1])
  const head = sorted.slice(0, top).map(([name, value]) => ({ name, value }))
  const rest = sorted.slice(top).reduce((n, [, v]) => n + v, 0)
  if (rest > 0) head.push({ name: 'Other', value: rest, other: true })
  const total = head.reduce((n, c) => n + c.value, 0) || 1
  return head.map((c) => ({ ...c, share: c.value / total }))
}

export const compactMoney = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 }).format(n || 0)
