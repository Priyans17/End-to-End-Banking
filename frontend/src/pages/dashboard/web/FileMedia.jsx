import { Upload, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'

// Files stay in browser memory only: nothing is sent to the backend, so a reload clears them.
export default function FileMedia() {
  const [files, setFiles] = useState([])
  const fileRef = useRef()
  const urlsRef = useRef(new Set())

  useEffect(() => () => urlsRef.current.forEach((u) => URL.revokeObjectURL(u)), [])

  const addFiles = (e) => {
    const selected = Array.from(e.target.files || [])
    if (!selected.length) return
    const next = selected.map((file, i) => {
      const isImage = file.type.startsWith('image/')
      const url = isImage ? URL.createObjectURL(file) : null
      if (url) urlsRef.current.add(url)
      return { id: `${Date.now()}-${i}-${file.name}`, file, url }
    })
    setFiles((prev) => [...prev, ...next])
    toast.success(`${selected.length} file(s) added`)
    e.target.value = ''
  }

  const removeFile = (id) => {
    setFiles((prev) => {
      const item = prev.find((f) => f.id === id)
      if (item?.url) { URL.revokeObjectURL(item.url); urlsRef.current.delete(item.url) }
      return prev.filter((f) => f.id !== id)
    })
  }

  return (
    <div style={{ maxWidth: 640 }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#111827', marginBottom: 2 }}>File & Media</h1>
      <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 20 }}>Files are kept only for this session — they are not uploaded to the server and disappear on reload.</p>

      <input type="file" multiple ref={fileRef} onChange={addFiles} data-testid="file-input" style={{ display: 'none' }} accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx" />
      <div data-testid="upload-dropzone" onClick={() => fileRef.current?.click()} style={{ border: '2px dashed #d1d5db', borderRadius: 10, padding: '32px 20px', textAlign: 'center', cursor: 'pointer', background: '#f9fafb' }}>
        <Upload size={28} color="#9ca3af" style={{ marginBottom: 8 }} />
        <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Click to choose files</div>
        <div style={{ fontSize: 12, color: '#9ca3af' }}>Images, PDF, Word, Excel</div>
      </div>

      {files.length > 0 && (
        <div data-testid="file-list" style={{ marginTop: 16, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 }}>
          {files.map(({ id, file, url }) => (
            <div key={id} data-testid="file-item" style={{ position: 'relative', border: '1px solid #e5e7eb', borderRadius: 10, padding: 8, background: 'white' }}>
              <button type="button" data-testid="remove-file-btn" aria-label={`Remove ${file.name}`} onClick={() => removeFile(id)}
                style={{ position: 'absolute', top: 4, right: 4, width: 22, height: 22, borderRadius: '50%', border: 'none', background: 'rgba(17,24,39,0.75)', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1 }}>
                <X size={13} />
              </button>
              {url
                ? <img src={url} alt={file.name} style={{ width: '100%', height: 100, objectFit: 'cover', borderRadius: 6 }} />
                : <div style={{ height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f3f4f6', borderRadius: 6, fontSize: 12, color: '#6b7280' }}>{file.name.split('.').pop()?.toUpperCase()}</div>}
              <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginTop: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</div>
              <div style={{ fontSize: 11, color: '#9ca3af' }}>{(file.size / 1024).toFixed(1)} KB</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
