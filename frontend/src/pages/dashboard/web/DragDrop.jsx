import { Move } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'

// "Match the following": tiles on both sides can be dragged onto a tile on the opposite side.
// Tiles never leave their column; a correct pairing just marks both tiles as matched.
const PAIRS = [
  { id: 'alpha', left: 'Savings', right: 'Earns interest' },
  { id: 'beta', left: 'Checking', right: 'Everyday spending' },
  { id: 'gamma', left: 'Credit card', right: 'Borrowed limit' },
  { id: 'delta', left: 'Transfer', right: 'Send to a person' },
]

const shuffled = (arr) => [...arr].sort(() => Math.random() - 0.5)

export default function DragDrop() {
  const [leftItems] = useState(() => PAIRS.map((p) => ({ id: p.id, label: p.left })))
  const [rightItems] = useState(() => shuffled(PAIRS).map((p) => ({ id: p.id, label: p.right })))
  const [matched, setMatched] = useState([])
  const [drag, setDrag] = useState(null) // { side, id }
  const [over, setOver] = useState(null)

  const onDrop = (side, id) => {
    setOver(null)
    if (!drag || drag.side === side || matched.includes(id) || matched.includes(drag.id)) { setDrag(null); return }
    if (drag.id === id) {
      setMatched((m) => [...m, id])
      toast.success('Matched!')
    } else {
      toast.error('Not a match, try again')
    }
    setDrag(null)
  }

  const tile = (side, item) => {
    const done = matched.includes(item.id)
    const isOver = over === `${side}-${item.id}`
    return (
      <div key={item.id} data-testid={`tile-${side}-${item.id}`} draggable={!done}
        onDragStart={() => setDrag({ side, id: item.id })} onDragEnd={() => { setDrag(null); setOver(null) }}
        onDragOver={(e) => { e.preventDefault(); setOver(`${side}-${item.id}`) }} onDragLeave={() => setOver(null)}
        onDrop={(e) => { e.preventDefault(); onDrop(side, item.id) }}
        style={{
          padding: '12px 14px', borderRadius: 8, fontSize: 13, fontWeight: 600, userSelect: 'none',
          display: 'flex', alignItems: 'center', gap: 10, cursor: done ? 'default' : 'grab',
          background: done ? '#f0fdf4' : isOver ? '#eff6ff' : '#f9fafb',
          border: `1px solid ${done ? '#bbf7d0' : isOver ? '#1e3a8a' : '#e5e7eb'}`,
          color: done ? '#15803d' : '#374151',
        }}>
        <Move size={14} color="#9ca3af" /> {item.label}
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 640 }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#111827', marginBottom: 2 }}>Drag & Drop</h1>
      <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 20 }}>Match the following — drag a tile from either side onto its partner on the other side.</p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{leftItems.map((i) => tile('left', i))}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{rightItems.map((i) => tile('right', i))}</div>
      </div>
      <div data-testid="match-status" style={{ marginTop: 16, fontSize: 13, fontWeight: 600, color: matched.length === PAIRS.length ? '#15803d' : '#6b7280' }}>
        {matched.length === PAIRS.length ? 'All matched!' : `${matched.length} of ${PAIRS.length} matched`}
      </div>
    </div>
  )
}
