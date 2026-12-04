import { ArrowDown, ArrowUp, CheckCircle2, GripVertical, Move, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Avatar, Badge, Button, PageHeader } from '../../../components/ui/ui'
import { cardStyle } from '../../../constants/styles'
import { BSColors } from '../../../constants/theme'

// "Match the following": drag a tile onto its partner on the other side — or, on touch
// screens, tap one tile and then its partner.
const PAIRS = [
  { id: 'alpha', left: 'Savings', right: 'Earns interest' },
  { id: 'beta', left: 'Checking', right: 'Everyday spending' },
  { id: 'gamma', left: 'Credit card', right: 'Borrowed limit' },
  { id: 'delta', left: 'Transfer', right: 'Send to a person' },
]
const shuffled = (arr) => [...arr].sort(() => Math.random() - 0.5)
const PAYEES = ['Alex Johnson', 'Priya Sharma', 'City Power', 'Landlord', 'Gym Membership']

export default function DragDrop() {
  const [leftItems] = useState(() => PAIRS.map((p) => ({ id: p.id, label: p.left })))
  const [rightItems, setRight] = useState(() => shuffled(PAIRS).map((p) => ({ id: p.id, label: p.right })))
  const [matched, setMatched] = useState([])
  const [drag, setDrag] = useState(null) // { side, id }
  const [picked, setPicked] = useState(null) // tap-to-match selection
  const [over, setOver] = useState(null)
  const [payees, setPayees] = useState(PAYEES)
  const [dragIdx, setDragIdx] = useState(null)

  const tryMatch = (a, side, id) => {
    if (!a || a.side === side || matched.includes(id) || matched.includes(a.id)) return
    if (a.id === id) { setMatched((m) => [...m, id]); toast.success('Matched!') }
    else toast.error('Not a match, try again')
  }
  const onDrop = (side, id) => { setOver(null); tryMatch(drag, side, id); setDrag(null) }
  const onTap = (side, id) => {
    if (matched.includes(id)) return
    if (!picked || picked.side === side) { setPicked({ side, id }); return }
    tryMatch(picked, side, id); setPicked(null)
  }
  const resetGame = () => { setMatched([]); setPicked(null); setRight(shuffled(PAIRS).map((p) => ({ id: p.id, label: p.right }))) }

  const tile = (side, item) => {
    const done = matched.includes(item.id)
    const isOver = over === `${side}-${item.id}`
    const isPicked = picked?.side === side && picked?.id === item.id
    return (
      <div key={item.id} data-testid={`tile-${side}-${item.id}`} draggable={!done} role="button" tabIndex={0} aria-pressed={isPicked}
        onClick={() => onTap(side, item.id)} onKeyDown={(e) => e.key === 'Enter' && onTap(side, item.id)}
        onDragStart={() => setDrag({ side, id: item.id })} onDragEnd={() => { setDrag(null); setOver(null) }}
        onDragOver={(e) => { e.preventDefault(); setOver(`${side}-${item.id}`) }} onDragLeave={() => setOver(null)}
        onDrop={(e) => { e.preventDefault(); onDrop(side, item.id) }}
        style={{
          padding: '12px 14px', borderRadius: 10, fontSize: 14, fontWeight: 700, userSelect: 'none', minHeight: 48,
          display: 'flex', alignItems: 'center', gap: 10, cursor: done ? 'default' : 'grab', transition: 'all .12s',
          background: done ? BSColors.successBg : isOver || isPicked ? BSColors.primaryBg : BSColors.surfaceAlt,
          border: `1.5px solid ${done ? BSColors.successBorder : isOver || isPicked ? BSColors.primary : BSColors.mediumGray}`,
          color: done ? BSColors.successDark : BSColors.textPrimary,
        }}>
        {done ? <CheckCircle2 size={15} /> : <Move size={14} color={BSColors.darkGray} />} <span className="one-line">{item.label}</span>
      </div>
    )
  }

  // Sortable list
  const move = (from, to) => {
    if (to < 0 || to >= payees.length || from === to) return
    setPayees((p) => { const n = [...p]; const [x] = n.splice(from, 1); n.splice(to, 0, x); return n })
  }

  const allDone = matched.length === PAIRS.length

  return (
    <div>
      <PageHeader title="Drag & Drop" subtitle="Mouse drag-and-drop, touch tap-to-select and keyboard reordering" />
      <div className="info-grid" style={{ alignItems: 'start' }}>
        <div style={cardStyle} data-testid="match-game">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <strong>Match the terms</strong>
            <Button size="sm" variant="secondary" data-testid="match-reset" onClick={resetGame}><RotateCcw size={13} /> Reset</Button>
          </div>
          <p style={{ fontSize: 13, color: BSColors.darkGray, marginBottom: 14 }}>Drag a tile onto its partner — or tap one, then its partner.</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>{leftItems.map((i) => tile('left', i))}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>{rightItems.map((i) => tile('right', i))}</div>
          </div>
          <div data-testid="match-status" style={{ marginTop: 14 }}>
            <Badge tone={allDone ? 'success' : 'neutral'}>{allDone ? 'All matched!' : `${matched.length} of ${PAIRS.length} matched`}</Badge>
          </div>
        </div>

        <div style={cardStyle} data-testid="sortable-list">
          <strong>Reorder favourite payees</strong>
          <p style={{ fontSize: 13, color: BSColors.darkGray, marginBottom: 14 }}>Drag the handle, or use the arrow buttons.</p>
          {payees.map((name, i) => (
            <div key={name} data-testid={`payee-${i}`} draggable
              onDragStart={() => setDragIdx(i)} onDragEnd={() => setDragIdx(null)}
              onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); move(dragIdx, i); setDragIdx(null) }}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', marginBottom: 6, borderRadius: 10, border: `1px solid ${dragIdx === i ? BSColors.primary : BSColors.mediumGray}`, background: dragIdx === i ? BSColors.primaryBg : BSColors.surface, opacity: dragIdx === i ? 0.7 : 1 }}>
              <GripVertical size={16} color={BSColors.darkGray} style={{ cursor: 'grab', flexShrink: 0 }} />
              <span style={{ width: 20, fontSize: 12, fontWeight: 800, color: BSColors.darkGray }}>{i + 1}</span>
              <Avatar name={name} size={30} />
              <span className="one-line" data-testid={`payee-name-${i}`} style={{ flex: 1, fontWeight: 700, fontSize: 14 }}>{name}</span>
              <button type="button" aria-label={`Move ${name} up`} data-testid={`payee-up-${i}`} disabled={i === 0} onClick={() => move(i, i - 1)} style={arrowBtn(i === 0)}><ArrowUp size={14} /></button>
              <button type="button" aria-label={`Move ${name} down`} data-testid={`payee-down-${i}`} disabled={i === payees.length - 1} onClick={() => move(i, i + 1)} style={arrowBtn(i === payees.length - 1)}><ArrowDown size={14} /></button>
            </div>
          ))}
          <p data-testid="payee-order" style={{ fontSize: 12, color: BSColors.darkGray, marginTop: 8 }}>Order: {payees.join(' → ')}</p>
        </div>
      </div>
    </div>
  )
}

const arrowBtn = (off) => ({ width: 28, height: 28, borderRadius: 8, border: `1px solid ${BSColors.mediumGray}`, background: BSColors.surface, color: BSColors.textSecondary, cursor: off ? 'not-allowed' : 'pointer', opacity: off ? 0.4 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 })
