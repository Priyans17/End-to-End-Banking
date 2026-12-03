import { MessageCircle, Plus, Search, Send } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { Avatar, Button, EmptyState, PageHeader, Spinner } from '../../components/ui/ui'
import { cardStyle, inputStyle } from '../../constants/styles'
import { BSColors } from '../../constants/theme'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../lib/api'

const MAX_LEN = 100
const time = (iso) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

// Two-pane chat: inbox (or the new-conversation picker) on the left, the thread on the right.
// Messages are limited to 100 characters, and the server enforces the hourly send limits.
export default function Chat() {
    const { user } = useAuth()
    const [view, setView] = useState('inbox')
    const [conversations, setConversations] = useState([])
    const [users, setUsers] = useState([])
    const [search, setSearch] = useState('')
    const [active, setActive] = useState(null)
    const [messages, setMessages] = useState([])
    const [text, setText] = useState('')
    const [inboxLoading, setInboxLoading] = useState(true)
    const [msgLoading, setMsgLoading] = useState(false)
    const [sending, setSending] = useState(false)
    const [sendError, setSendError] = useState('')
    const endRef = useRef(null)

    const loadInbox = useCallback(async () => {
        try { setConversations((await api.getInbox()).conversations || []) } catch { setConversations([]) }
        finally { setInboxLoading(false) }
    }, [])
    useEffect(() => { Promise.resolve().then(loadInbox) }, [loadInbox])

    const openNew = async () => {
        setView('new')
        try { setUsers((await api.getUsers()).users || []) } catch { setUsers([]) }
    }

    const open = useCallback(async (partner) => {
        setActive(partner); setView('inbox'); setMsgLoading(true); setSendError('')
        try { setMessages((await api.getConversation(partner.id)).messages || []) } catch { setMessages([]) }
        finally { setMsgLoading(false) }
        loadInbox()
    }, [loadInbox])

    // Poll the open thread every 5 seconds, like the app.
    useEffect(() => {
        if (!active) return
        const t = setInterval(() => api.getConversation(active.id).then((r) => setMessages(r.messages || [])).catch(() => { }), 5000)
        return () => clearInterval(t)
    }, [active])

    useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

    const send = async (e) => {
        e.preventDefault()
        const body = text.trim()
        if (!body || !active) return
        setSending(true); setSendError('')
        try {
            await api.sendMessage(active.id, body)
            setText('')
            setMessages((await api.getConversation(active.id)).messages || [])
            loadInbox()
        } catch (err) { setSendError(err.message); toast.error(err.message) }
        finally { setSending(false) }
    }

    const filtered = users.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(search.toLowerCase()))

    return (
        <div>
            <PageHeader title="Messages" action={<Button data-testid="new-chat-btn" onClick={openNew}><Plus size={16} /> New Message</Button>} />
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(260px, 340px) 1fr', gap: 16, alignItems: 'start' }} className="two-col-layout">
                <div style={{ ...cardStyle, padding: 12 }}>
                    {view === 'new' ? (
                        <>
                            <div style={{ position: 'relative', marginBottom: 10 }}>
                                <Search size={15} color={BSColors.darkGray} style={{ position: 'absolute', left: 12, top: 12 }} />
                                <input data-testid="user-search" aria-label="Search users" placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, paddingLeft: 34 }} />
                            </div>
                            {filtered.map((u) => (
                                <button key={u.id} data-testid={`user-${u.id}`} onClick={() => open(u)} style={rowStyle}>
                                    <Avatar name={u.name} size={38} />
                                    <div style={{ textAlign: 'left' }}><div style={{ fontWeight: 700, fontSize: 14 }}>{u.name}</div><div style={{ fontSize: 12, color: BSColors.darkGray }}>{u.email}</div></div>
                                </button>
                            ))}
                            {filtered.length === 0 && <p style={{ textAlign: 'center', color: BSColors.darkGray, padding: 12, fontSize: 13 }}>No users found</p>}
                            <Button variant="ghost" onClick={() => setView('inbox')} style={{ width: '100%', marginTop: 6 }}>Back to inbox</Button>
                        </>
                    ) : inboxLoading ? <Spinner /> : conversations.length === 0 ? (
                        <EmptyState icon={MessageCircle} title="No conversations yet" text="Start one with New Message." />
                    ) : conversations.map((c) => (
                        <button key={c.partner_id} data-testid={`conversation-${c.partner_id}`} onClick={() => open({ id: c.partner_id, name: c.partner_name })} style={{ ...rowStyle, background: active?.id === c.partner_id ? BSColors.primaryBg : 'white' }}>
                            <Avatar name={c.partner_name} size={38} />
                            <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ fontWeight: 700, fontSize: 14 }}>{c.partner_name}</span><span style={{ fontSize: 11, color: BSColors.darkGray }}>{time(c.created_at)}</span></div>
                                <div style={{ fontSize: 12, color: BSColors.darkGray, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.sender_id === user?.id ? 'You: ' : ''}{c.body}</div>
                            </div>
                            {Number(c.unread_count) > 0 && <span data-testid={`unread-${c.partner_id}`} style={{ background: BSColors.primary, color: 'white', fontSize: 11, fontWeight: 700, borderRadius: 10, padding: '1px 7px' }}>{c.unread_count}</span>}
                        </button>
                    ))}
                </div>

                <div style={{ ...cardStyle, padding: 0, display: 'flex', flexDirection: 'column', minHeight: 420 }}>
                    {!active ? <EmptyState icon={MessageCircle} title="Select a conversation" /> : (
                        <>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', borderBottom: `1px solid ${BSColors.lightGray}` }}>
                                <Avatar name={active.name} size={34} /><strong data-testid="chat-partner">{active.name}</strong>
                            </div>
                            <div style={{ flex: 1, padding: 16, overflowY: 'auto', maxHeight: 420 }}>
                                {msgLoading ? <Spinner /> : messages.length === 0 ? <p style={{ textAlign: 'center', color: BSColors.darkGray }}>Say hello 👋</p> : messages.map((m) => {
                                    const mine = m.sender_id === user?.id
                                    return (
                                        <div key={m.id} style={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start', marginBottom: 8 }}>
                                            <div data-testid={mine ? 'msg-mine' : 'msg-theirs'} style={{ maxWidth: '75%', padding: '8px 12px', borderRadius: 14, background: mine ? BSColors.primary : BSColors.lightGray, color: mine ? 'white' : BSColors.textPrimary, fontSize: 14 }}>
                                                {m.body}<div style={{ fontSize: 10, opacity: 0.7, textAlign: 'right' }}>{time(m.created_at)}</div>
                                            </div>
                                        </div>
                                    )
                                })}
                                <div ref={endRef} />
                            </div>
                            <form onSubmit={send} style={{ borderTop: `1px solid ${BSColors.lightGray}`, padding: 12 }}>
                                {sendError && <p data-testid="chat-error" role="alert" style={{ color: BSColors.errorDark, fontSize: 13, marginBottom: 6 }}>{sendError}</p>}
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <input data-testid="message-input" aria-label="Message" maxLength={MAX_LEN} placeholder="Type a message..." value={text} onChange={(e) => { setText(e.target.value); setSendError('') }} style={inputStyle} />
                                    <Button type="submit" data-testid="send-message-btn" loading={sending} disabled={!text.trim()} aria-label="Send message"><Send size={16} /></Button>
                                </div>
                                <div data-testid="char-count" style={{ fontSize: 11, color: BSColors.darkGray, textAlign: 'right', marginTop: 4 }}>{text.length}/{MAX_LEN}</div>
                            </form>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}

const rowStyle = {
    display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: 10, border: 'none', borderRadius: 10,
    background: 'white', cursor: 'pointer', fontFamily: 'Urbanist,sans-serif', marginBottom: 4,
}
