import { Download, FileImage, FileSpreadsheet, FileText, Film, Music, Trash2, Upload, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { Badge, Button, IconBadge, PageHeader } from '../../../components/ui/ui'
import { cardStyle } from '../../../constants/styles'
import { BSColors } from '../../../constants/theme'
import { useAuth } from '../../../context/AuthContext'
import { useBank } from '../../../context/BankContext'
import { statementPdf } from '../../../lib/pdf'

const MAX_MB = 10
const kindOf = (f) => (f.type.startsWith('image/') ? 'image' : f.type.startsWith('video/') ? 'video' : f.type.startsWith('audio/') ? 'audio' : f.type === 'application/pdf' ? 'pdf' : 'file')
const KIND_ICON = { image: FileImage, video: Film, audio: Music, pdf: FileText, file: FileSpreadsheet }
const sizeLabel = (b) => (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${(b / 1024).toFixed(1)} KB`)

function saveBlob(blob, name) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

// Files stay in browser memory only: nothing is sent to the backend, so a reload clears them.
export default function FileMedia() {
  const { user } = useAuth()
  const { transactions, balance } = useBank()
  const [files, setFiles] = useState([])
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef()
  const urlsRef = useRef(new Set())

  useEffect(() => () => urlsRef.current.forEach((u) => URL.revokeObjectURL(u)), [])

  const addList = (list) => {
    const selected = Array.from(list || [])
    if (!selected.length) return
    const tooBig = selected.filter((f) => f.size > MAX_MB * 1e6)
    if (tooBig.length) toast.error(`${tooBig.length} file(s) over ${MAX_MB} MB were skipped`)
    const ok = selected.filter((f) => f.size <= MAX_MB * 1e6)
    const next = ok.map((file, i) => {
      const kind = kindOf(file)
      const url = ['image', 'video', 'audio', 'pdf'].includes(kind) ? URL.createObjectURL(file) : null
      if (url) urlsRef.current.add(url)
      return { id: `${Date.now()}-${i}-${file.name}`, file, url, kind }
    })
    setFiles((prev) => [...prev, ...next])
    if (ok.length) toast.success(`${ok.length} file(s) added`)
  }
  const onInput = (e) => { addList(e.target.files); e.target.value = '' }
  const onDrop = (e) => { e.preventDefault(); setDragging(false); addList(e.dataTransfer.files) }

  const removeFile = (id) => {
    setFiles((prev) => {
      const item = prev.find((f) => f.id === id)
      if (item?.url) { URL.revokeObjectURL(item.url); urlsRef.current.delete(item.url) }
      return prev.filter((f) => f.id !== id)
    })
  }
  const clearAll = () => { files.forEach((f) => f.url && URL.revokeObjectURL(f.url)); setFiles([]) }

  // Sample downloads for download-verification tests.
  const downloads = [
    ['dl-csv', 'Transactions (CSV)', FileSpreadsheet, BSColors.successDark, () => {
      const rows = [['Reference', 'Date', 'Merchant', 'Type', 'Amount'], ...transactions.map((t) => [t.referenceId, t.createdAt || t.date, t.merchant, t.type, t.amount])]
      saveBlob(new Blob([rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')], { type: 'text/csv' }), 'bstack-transactions.csv')
    }],
    ['dl-pdf', 'Statement (PDF)', FileText, BSColors.errorDark, () => {
      const to = new Date(); const from = new Date(Date.now() - 30 * 864e5)
      statementPdf({ transactions: transactions.filter((t) => new Date(t.createdAt || t.date) >= from), user, from, to, closingBalance: balance })
    }],
    ['dl-json', 'Account data (JSON)', FileText, BSColors.primary, () => {
      saveBlob(new Blob([JSON.stringify({ user: { name: user?.fullName, email: user?.email }, balance, transactions: transactions.length, exportedAt: new Date().toISOString() }, null, 2)], { type: 'application/json' }), 'bstack-account.json')
    }],
    ['dl-png', 'Card image (PNG)', FileImage, BSColors.purple, () => {
      const c = document.createElement('canvas'); c.width = 640; c.height = 400
      const g = c.getContext('2d')
      const grd = g.createLinearGradient(0, 0, 640, 400); grd.addColorStop(0, '#1e3a8a'); grd.addColorStop(1, '#3b82f6')
      g.fillStyle = grd; g.fillRect(0, 0, 640, 400)
      g.fillStyle = '#fff'; g.font = 'bold 34px sans-serif'; g.fillText('BStack Bank', 40, 70)
      g.font = '28px monospace'; g.fillText('**** **** **** 4242', 40, 230)
      g.font = '20px sans-serif'; g.fillText((user?.fullName || 'CARD HOLDER').toUpperCase(), 40, 340)
      c.toBlob((b) => saveBlob(b, 'bstack-card.png'))
    }],
  ]

  return (
    <div>
      <PageHeader title="Files & Media" subtitle="Upload, preview and download — files stay in this browser session only" />

      <div className="info-grid" style={{ alignItems: 'start' }}>
        <div style={cardStyle} className="span-2">
          <input type="file" multiple ref={fileRef} onChange={onInput} data-testid="file-input" style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }} accept="image/*,video/*,audio/*,application/pdf,.doc,.docx,.xls,.xlsx,.csv,.txt" />
          <div data-testid="upload-dropzone" role="button" tabIndex={0} onClick={() => fileRef.current?.click()} onKeyDown={(e) => e.key === 'Enter' && fileRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)} onDrop={onDrop}
            style={{ border: `2px dashed ${dragging ? BSColors.primary : BSColors.mediumGray}`, borderRadius: 14, padding: '34px 20px', textAlign: 'center', cursor: 'pointer', background: dragging ? BSColors.primaryBg : BSColors.surfaceAlt, transition: 'all .15s' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}><IconBadge icon={Upload} color={BSColors.primary} size={48} /></div>
            <div style={{ fontSize: 15, fontWeight: 800 }}>{dragging ? 'Drop to upload' : 'Drag files here or click to browse'}</div>
            <div style={{ fontSize: 12, color: BSColors.darkGray, marginTop: 4 }}>Images, video, audio, PDF, Office, CSV · up to {MAX_MB} MB each</div>
          </div>

          {files.length > 0 && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '16px 0 10px' }}>
                <Badge tone="primary" testId="file-count">{files.length} file{files.length === 1 ? '' : 's'}</Badge>
                <Button size="sm" variant="secondary" data-testid="clear-files" onClick={clearAll}><Trash2 size={13} /> Clear all</Button>
              </div>
              <div data-testid="file-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 12 }}>
                {files.map(({ id, file, url, kind }) => {
                  const Icon = KIND_ICON[kind]
                  return (
                    <div key={id} data-testid="file-item" style={{ position: 'relative', border: `1px solid ${BSColors.mediumGray}`, borderRadius: 12, padding: 8, background: BSColors.surface, minWidth: 0 }}>
                      <button type="button" data-testid="remove-file-btn" aria-label={`Remove ${file.name}`} onClick={() => removeFile(id)}
                        style={{ position: 'absolute', top: 6, right: 6, width: 24, height: 24, borderRadius: '50%', border: 'none', background: 'rgba(15,23,42,0.75)', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1 }}>
                        <X size={13} />
                      </button>
                      {kind === 'image' ? <img src={url} alt={file.name} style={{ width: '100%', height: 100, objectFit: 'cover', borderRadius: 8 }} />
                        : kind === 'video' ? <video src={url} controls playsInline style={{ width: '100%', height: 100, borderRadius: 8, background: '#000' }} />
                          : kind === 'audio' ? <div style={{ height: 100, display: 'flex', alignItems: 'center' }}><audio src={url} controls style={{ width: '100%' }} /></div>
                            : <a href={url || undefined} target="_blank" rel="noreferrer" style={{ height: 100, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, background: BSColors.surfaceAlt, borderRadius: 8, fontSize: 12, color: BSColors.darkGray, textDecoration: 'none' }}>
                              <Icon size={26} /> {file.name.split('.').pop()?.toUpperCase()}
                            </a>}
                      <div className="one-line" title={file.name} style={{ fontSize: 12, fontWeight: 700, marginTop: 6 }}>{file.name}</div>
                      <div style={{ fontSize: 11, color: BSColors.darkGray }}>{sizeLabel(file.size)}</div>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>

        <div style={cardStyle} data-testid="downloads">
          <strong>Download sample files</strong>
          <p style={{ fontSize: 13, color: BSColors.darkGray, marginBottom: 12 }}>Generated in the browser — handy for download tests.</p>
          <div style={{ display: 'grid', gap: 8 }}>
            {downloads.map(([testId, label, Icon, color, run]) => (
              <button key={testId} type="button" data-testid={testId} className="row-hover" onClick={() => { run(); toast.success(`${label} downloaded`) }}
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, borderRadius: 10, border: `1px solid ${BSColors.mediumGray}`, background: BSColors.surface, color: BSColors.textPrimary, fontFamily: 'Urbanist,sans-serif', fontWeight: 700, fontSize: 14, textAlign: 'left' }}>
                <IconBadge icon={Icon} color={color} size={32} /> <span className="one-line" style={{ flex: 1 }}>{label}</span> <Download size={15} color={BSColors.darkGray} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
