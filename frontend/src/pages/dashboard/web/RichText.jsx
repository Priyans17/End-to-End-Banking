import { useRef, useState } from 'react';

export default function RichText() {
  const editorRef = useRef()
  const [content, setContent] = useState('')

  const exec = (cmd, val = null) => { document.execCommand(cmd, false, val); editorRef.current?.focus() }

  const btnStyle = { padding: '6px 10px', border: '1px solid #d1d5db', background: 'white', borderRadius: 4, cursor: 'pointer', fontSize: 12, fontFamily: 'Urbanist,sans-serif', fontWeight: 600, color: '#374151' }

  return (
    <div style={{ maxWidth: 700 }}>
      <h3 style={{ fontSize: 16, fontWeight: 700, color: '#111827', marginBottom: 20 }}>Rich Text Editor</h3>
      <div style={{ border: '1px solid #d1d5db', borderRadius: 8, overflow: 'hidden' }}>
        <div style={{ display: 'flex', gap: 4, padding: '8px 10px', background: '#f9fafb', borderBottom: '1px solid #d1d5db', flexWrap: 'wrap' }}>
          {[['Bold', 'bold', 'B'], ['Italic', 'italic', 'I'], ['Underline', 'underline', 'U'], ['Strike', 'strikeThrough', 'S']].map(([, cmd, char]) => (
            <button key={cmd} onMouseDown={e => { e.preventDefault(); exec(cmd) }} style={{ ...btnStyle, fontWeight: cmd === 'bold' ? 800 : 600, fontStyle: cmd === 'italic' ? 'italic' : 'normal', textDecoration: cmd === 'underline' ? 'underline' : cmd === 'strikeThrough' ? 'line-through' : 'none' }}>{char}</button>
          ))}
          <div style={{ width: 1, background: '#d1d5db', margin: '0 4px' }} />
          {[['H1', 'formatBlock', 'h1'], ['H2', 'formatBlock', 'h2'], ['P', 'formatBlock', 'p']].map(([label, cmd, val]) => (
            <button key={label} onMouseDown={e => { e.preventDefault(); exec(cmd, val) }} style={btnStyle}>{label}</button>
          ))}
          <div style={{ width: 1, background: '#d1d5db', margin: '0 4px' }} />
          {[['• List', 'insertUnorderedList'], ['1. List', 'insertOrderedList']].map(([label, cmd]) => (
            <button key={cmd} onMouseDown={e => { e.preventDefault(); exec(cmd) }} style={btnStyle}>{label}</button>
          ))}
          <div style={{ width: 1, background: '#d1d5db', margin: '0 4px' }} />
          <button onMouseDown={e => { e.preventDefault(); const url = prompt('Enter URL:', 'https://'); if (url) exec('createLink', url) }} style={btnStyle}>Link</button>
          <button onMouseDown={e => { e.preventDefault(); exec('removeFormat') }} style={btnStyle}>Clear</button>
        </div>
        <div ref={editorRef} contentEditable suppressContentEditableWarning onInput={e => setContent(e.currentTarget.innerHTML)}
          style={{ minHeight: 180, padding: 16, fontSize: 14, fontFamily: 'Urbanist,sans-serif', outline: 'none', lineHeight: 1.6, color: '#111827' }}
          data-placeholder="Start typing here... Use the toolbar above to format text, add lists, links, and more.">
        </div>
      </div>
      <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 6 }}>Supports bold, italic, underline, headings, lists, and links</div>
      {content && (
        <div style={{ marginTop: 12, padding: 12, background: '#f9fafb', borderRadius: 8, border: '1px solid #e5e7eb' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', marginBottom: 6 }}>HTML OUTPUT:</div>
          <pre style={{ fontSize: 11, color: '#374151', overflow: 'auto', maxHeight: 100, whiteSpace: 'pre-wrap' }}>{content}</pre>
        </div>
      )}
    </div>
  )
}
