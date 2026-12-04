import { AlignCenter, AlignLeft, AlignRight, Bold, Code, Copy, Eraser, Heading1, Heading2, Italic, Link2, List, ListOrdered, Quote, Redo2, Save, Strikethrough, Underline, Undo2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { Badge, Button, PageHeader, Segmented } from '../../../components/ui/ui'
import { cardStyle } from '../../../constants/styles'
import { BSColors } from '../../../constants/theme'

const DRAFT_KEY = 'bank_richtext_draft'
const TOOLS = [
  [['bold', Bold, 'Bold (Ctrl+B)'], ['italic', Italic, 'Italic (Ctrl+I)'], ['underline', Underline, 'Underline (Ctrl+U)'], ['strikeThrough', Strikethrough, 'Strikethrough']],
  [['h1', Heading1, 'Heading 1'], ['h2', Heading2, 'Heading 2'], ['blockquote', Quote, 'Quote'], ['pre', Code, 'Code block']],
  [['insertUnorderedList', List, 'Bulleted list'], ['insertOrderedList', ListOrdered, 'Numbered list']],
  [['justifyLeft', AlignLeft, 'Align left'], ['justifyCenter', AlignCenter, 'Align center'], ['justifyRight', AlignRight, 'Align right']],
  [['link', Link2, 'Insert link'], ['removeFormat', Eraser, 'Clear formatting'], ['undo', Undo2, 'Undo'], ['redo', Redo2, 'Redo']],
]
const BLOCKS = ['h1', 'h2', 'blockquote', 'pre']

// Strip scripts, inline event handlers and javascript: URLs before rendering the preview.
const sanitize = (h) => h
  .replace(/<\s*(script|iframe|object|embed|style)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
  .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
  .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"')

export default function RichText() {
  const editorRef = useRef()
  const [html, setHtml] = useState('')
  const [text, setText] = useState('')
  const [view, setView] = useState('preview')
  const [active, setActive] = useState({})
  const [savedAt, setSavedAt] = useState(null)

  // Restore a saved draft once.
  useEffect(() => {
    try {
      const d = localStorage.getItem(DRAFT_KEY)
      if (d && editorRef.current) { editorRef.current.innerHTML = d; const t = editorRef.current.innerText.trim(); Promise.resolve().then(() => { setHtml(d); setText(t) }) }
    } catch { /* storage unavailable */ }
  }, [])

  // Reflect the formatting under the cursor in the toolbar.
  useEffect(() => {
    const onSel = () => {
      if (!editorRef.current?.contains(document.getSelection()?.anchorNode)) return
      const q = (c) => { try { return document.queryCommandState(c) } catch { return false } }
      setActive({ bold: q('bold'), italic: q('italic'), underline: q('underline'), strikeThrough: q('strikeThrough'), insertUnorderedList: q('insertUnorderedList'), insertOrderedList: q('insertOrderedList') })
    }
    document.addEventListener('selectionchange', onSel)
    return () => document.removeEventListener('selectionchange', onSel)
  }, [])

  const exec = (cmd) => {
    editorRef.current?.focus()
    if (cmd === 'link') {
      const url = window.prompt('Enter URL:', 'https://')
      if (url && url !== 'https://') document.execCommand('createLink', false, url)
    } else if (BLOCKS.includes(cmd)) {
      document.execCommand('formatBlock', false, cmd)
    } else {
      document.execCommand(cmd, false, null)
    }
    setHtml(editorRef.current?.innerHTML || '')
    setText(editorRef.current?.innerText?.trim() || '')
  }

  const words = text ? text.split(/\s+/).length : 0

  const save = () => { try { localStorage.setItem(DRAFT_KEY, html); setSavedAt(new Date()); toast.success('Draft saved') } catch { toast.error('Could not save draft') } }
  const clear = () => { if (editorRef.current) editorRef.current.innerHTML = ''; setHtml(''); setText(''); try { localStorage.removeItem(DRAFT_KEY) } catch { /* ignore */ } }
  const copyHtml = () => navigator.clipboard?.writeText(html).then(() => toast.success('HTML copied')).catch(() => toast.error('Clipboard unavailable'))

  const btn = (on) => ({ width: 34, height: 34, borderRadius: 8, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', background: on ? BSColors.primaryBg : 'transparent', color: on ? BSColors.primary : BSColors.textSecondary })

  return (
    <div>
      <PageHeader title="Rich Text Editor" subtitle="Write a payment note or message with formatting — drafts are saved in this browser"
        action={<>
          <Button variant="secondary" data-testid="rt-clear" onClick={clear}>Clear</Button>
          <Button data-testid="rt-save" onClick={save}><Save size={15} /> Save draft</Button>
        </>} />

      <div style={{ ...cardStyle, padding: 0, overflow: 'hidden', marginBottom: 16 }}>
        <div role="toolbar" aria-label="Formatting" data-testid="rt-toolbar" style={{ display: 'flex', gap: 2, padding: 8, background: BSColors.surfaceAlt, borderBottom: `1px solid ${BSColors.mediumGray}`, flexWrap: 'wrap' }}>
          {TOOLS.map((group, gi) => (
            <div key={gi} style={{ display: 'flex', gap: 2, paddingRight: 6, marginRight: 4, borderRight: gi < TOOLS.length - 1 ? `1px solid ${BSColors.mediumGray}` : 'none' }}>
              {group.map(([cmd, Icon, label]) => (
                <button key={cmd} type="button" title={label} aria-label={label} aria-pressed={!!active[cmd]} data-testid={`rt-${cmd}`} onMouseDown={(e) => { e.preventDefault(); exec(cmd) }} style={btn(active[cmd])}>
                  <Icon size={16} />
                </button>
              ))}
            </div>
          ))}
        </div>
        <div ref={editorRef} contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label="Editor" data-testid="rt-editor"
          onInput={(e) => { setHtml(e.currentTarget.innerHTML); setText(e.currentTarget.innerText.trim()) }}
          className="rt-editor"
          style={{ minHeight: 220, padding: 18, fontSize: 15, fontFamily: 'Urbanist,sans-serif', outline: 'none', lineHeight: 1.7, color: BSColors.textPrimary }}
          data-placeholder="Start typing… select text and use the toolbar to format it." />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '8px 14px', borderTop: `1px solid ${BSColors.lightGray}`, fontSize: 12, color: BSColors.darkGray, flexWrap: 'wrap' }}>
          <span data-testid="rt-counts">{words} words · {text.length} characters</span>
          {savedAt && <Badge tone="success" testId="rt-saved">Saved {savedAt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</Badge>}
        </div>
      </div>

      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
          <Segmented testId="rt-view" options={[['preview', 'Preview'], ['html', 'HTML']]} value={view} onChange={setView} />
          <Button size="sm" variant="secondary" data-testid="rt-copy-html" onClick={copyHtml} disabled={!html}><Copy size={13} /> Copy HTML</Button>
        </div>
        {!html ? <p style={{ fontSize: 13, color: BSColors.darkGray }}>Your formatted output appears here.</p>
          : view === 'preview'
            ? <div data-testid="rt-preview" className="rt-editor" style={{ fontSize: 15, lineHeight: 1.7 }} dangerouslySetInnerHTML={{ __html: sanitize(html) }} />
            : <pre data-testid="rt-html" style={{ fontSize: 12, color: BSColors.textSecondary, background: BSColors.surfaceAlt, padding: 12, borderRadius: 10, overflow: 'auto', maxHeight: 220, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{html}</pre>}
      </div>
    </div>
  )
}
