import { ArrowLeft, Check, DollarSign, MessageCircle, Plus, RefreshCw, Search, Send, Smile } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { Avatar, Button, EmptyState, Shimmer } from '../../components/ui/ui'
import { inputStyle } from '../../constants/styles'
import { BSColors } from '../../constants/theme'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../lib/api'

const MAX_LEN = 100
const QUICK_REPLIES = ['Hi! 👋', 'Sent you the money', 'Thanks!', 'Can you split the bill?', 'Got it 👍']
const EMOJI = ['😀', '😂', '😍', '👍', '🙏', '🎉', '💸', '💳', '🔥', '✅', '❤️', '😅']

const time = (iso) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
const shortWhen = (iso) => {
    const d = new Date(iso); const now = new Date()
    if (d.toDateString() === now.toDateString()) return time(iso)
    const y = new Date(now); y.setDate(now.getDate() - 1)
    if (d.toDateString() === y.toDateString()) return 'Yesterday'
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
const dayLabel = (iso) => {
    const d = new Date(iso); const now = new Date()
    if (d.toDateString() === now.toDateString()) return 'Today'
    const y = new Date(now); y.setDate(now.getDate() - 1)
    if (d.toDateString() === y.toDateString()) return 'Yesterday'
    return d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
}

// Two-pane messenger: conversations on the left, thread on the right. On phones only one
// pane shows at a time. Messages are limited to 100 characters; the server enforces send limits.
export default function Chat() {
    const { user } = useAuth()
    const [view, setView] = useState('inbox') // 'inbox' | 'new'
    const [conversations, setConversations] = useState([])
    const [users, setUsers] = useState([])
    const [usersLoading, setUsersLoading] = useState(false)
    const [search, setSearch] = useState('')
    const [active, setActive] = useState(null)
    const [messages, setMessages] = useState([])
    const [text, setText] = useState('')
    const [inboxLoading, setInboxLoading] = useState(true)
    const [msgLoading, setMsgLoading] = useState(false)
    const [sending, setSending] = useState(false)
    const [sendError, setSendError] = useState('')
    const [showEmoji, setShowEmoji] = useState(false)
    const endRef = useRef(null)
    const inputRef = useRef(null)
    const tmpSeq = useRef(0)

    const loadInbox = useCallback(async () => {
        try { setConversations((await api.getInbox()).conversations || []) } catch { setConversations([]) }
        finally { setInboxLoading(false) }
    }, [])
    useEffect(() => { Promise.resolve().then(loadInbox) }, [loadInbox])
    // Refresh the inbox every 15 s so new conversations appear.
    useEffect(() => { const t = setInterval(loadInbox, 15000); return () => clearInterval(t) }, [loadInbox])

    const openNew = async () => {
        setView('new'); setSearch(''); setUsersLoading(true)
        try { setUsers((await api.getUsers()).users || []) } catch { setUsers([]) }
        finally { setUsersLoading(false) }
    }

    const open = useCallback(async (partner) => {
        setActive(partner); setView('inbox'); setSearch(''); setMsgLoading(true); setSendError(''); setShowEmoji(false)
        try { setMessages((await api.getConversation(partner.id)).messages || []) } catch { setMessages([]) }
        finally { setMsgLoading(false) }
        loadInbox()
        setTimeout(() => inputRef.current?.focus(), 50)
    }, [loadInbox])

    // Poll the open thread every 5 seconds, like the app.
    useEffect(() => {
        if (!active) return
        const t = setInterval(() => api.getConversation(active.id).then((r) => setMessages(r.messages || [])).catch(() => { }), 5000)
        return () => clearInterval(t)
    }, [active])

    useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [messages])

    const sendBody = async (raw) => {
        const body = raw.trim()
        if (!body || !active || sending) return
        setSending(true); setSendError('')
        // Optimistic bubble so the UI feels instant.
        tmpSeq.current += 1
        const temp = { id: `tmp-${tmpSeq.current}`, sender_id: user?.id, body, created_at: new Date().toISOString(), pending: true }
        setMessages((m) => [...m, temp])
        try {
            await api.sendMessage(active.id, body)
            setText(''); setShowEmoji(false)
            setMessages((await api.getConversation(active.id)).messages || [])
            loadInbox()
        } catch (err) {
            setMessages((m) => m.filter((x) => x.id !== temp.id))
            setSendError(err.message); toast.error(err.message)
        } finally { setSending(false) }
    }
    const send = (e) => { e.preventDefault(); sendBody(text) }

    const q = search.trim().toLowerCase()
    const filteredUsers = users.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(q))
    const filteredConvos = conversations.filter((c) => `${c.partner_name} ${c.body}`.toLowerCase().includes(q))
    const totalUnread = conversations.reduce((n, c) => n + Number(c.unread_count || 0), 0)

    // Insert a day separator whenever the date changes.
    const thread = useMemo(() => {
        const out = []; let last = ''
        for (const m of messages) {
            const d = dayLabel(m.created_at)
            if (d !== last) { out.push({ sep: d, key: `sep-${d}-${m.id}` }); last = d }
            out.push(m)
        }
        return out
    }, [messages])

    const listPane = (
        <div className={`chat-list ${active ? 'has-active' : ''}`} style={{ display: 'flex', flexDirection: 'column', minWidth: 0, borderRight: `1px solid ${BSColors.mediumGray}`, background: BSColors.surface }}>
            <div style={{ padding: '14px 14px 10px', borderBottom: `1px solid ${BSColors.lightGray}` }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {view === 'new' && <button type="button" data-testid="back-to-inbox" aria-label="Back to conversations" onClick={() => { setView('inbox'); setSearch('') }} style={iconBtn}><ArrowLeft size={18} /></button>}
                        <h1 data-testid="page-title" style={{ fontSize: 20, fontWeight: 800 }}>{view === 'new' ? 'New message' : 'Messages'}</h1>
                        {view === 'inbox' && totalUnread > 0 && <span data-testid="chat-total-unread" style={{ background: BSColors.primary, color: '#fff', fontSize: 11, fontWeight: 800, borderRadius: 10, padding: '1px 8px' }}>{totalUnread}</span>}
                    </div>
                    {view === 'inbox' && <Button size="sm" data-testid="new-chat-btn" onClick={openNew}><Plus size={15} /> New</Button>}
                </div>
                <div style={{ position: 'relative' }}>
                    <Search size={15} color={BSColors.darkGray} style={{ position: 'absolute', left: 12, top: 12 }} />
                    <input data-testid={view === 'new' ? 'user-search' : 'conversation-search'} aria-label={view === 'new' ? 'Search users' : 'Search conversations'} placeholder={view === 'new' ? 'Search people by name or email' : 'Search conversations'} value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, paddingLeft: 34, background: BSColors.surfaceAlt }} />
                </div>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: 6 }}>
                {view === 'new' ? (
                    usersLoading ? <ListSkeleton /> : filteredUsers.length === 0 ? <p style={{ textAlign: 'center', color: BSColors.darkGray, padding: 20, fontSize: 13 }}>No users found</p>
                        : filteredUsers.map((u) => (
                            <button key={u.id} data-testid={`user-${u.id}`} className="row-hover" onClick={() => open(u)} style={rowStyle(false)}>
                                <Avatar name={u.name} size={42} />
                                <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                                    <div className="one-line" style={{ fontWeight: 700, fontSize: 14 }}>{u.name}</div>
                                    <div className="one-line" style={{ fontSize: 12, color: BSColors.darkGray }}>{u.email}</div>
                                </div>
                            </button>
                        ))
                ) : inboxLoading ? <ListSkeleton /> : conversations.length === 0 ? (
                    <EmptyState icon={MessageCircle} title="No conversations yet" text="Start one with New." action={<Button size="sm" onClick={openNew}><Plus size={14} /> New message</Button>} />
                ) : filteredConvos.length === 0 ? <p style={{ textAlign: 'center', color: BSColors.darkGray, padding: 20, fontSize: 13 }}>No conversations match.</p>
                    : filteredConvos.map((c) => {
                        const unread = Number(c.unread_count) > 0
                        const on = active?.id === c.partner_id
                        return (
                            <button key={c.partner_id} data-testid={`conversation-${c.partner_id}`} className={on ? undefined : 'row-hover'} onClick={() => open({ id: c.partner_id, name: c.partner_name })} style={rowStyle(on)}>
                                <Avatar name={c.partner_name} size={42} />
                                <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                                        <span className="one-line" style={{ fontWeight: unread ? 800 : 700, fontSize: 14 }}>{c.partner_name}</span>
                                        <span style={{ fontSize: 11, color: unread ? BSColors.primary : BSColors.darkGray, fontWeight: unread ? 700 : 500, flexShrink: 0 }}>{shortWhen(c.created_at)}</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <span className="one-line" style={{ flex: 1, fontSize: 13, color: unread ? BSColors.textPrimary : BSColors.darkGray, fontWeight: unread ? 600 : 400 }}>{c.sender_id === user?.id ? 'You: ' : ''}{c.body}</span>
                                        {unread && <span data-testid={`unread-${c.partner_id}`} style={{ background: BSColors.primary, color: '#fff', fontSize: 11, fontWeight: 800, borderRadius: 10, padding: '1px 7px', flexShrink: 0 }}>{c.unread_count}</span>}
                                    </div>
                                </div>
                            </button>
                        )
                    })}
            </div>
        </div>
    )

    const threadPane = (
        <div className={`chat-thread ${active ? 'has-active' : ''}`} style={{ display: 'flex', flexDirection: 'column', minWidth: 0, background: BSColors.surfaceAlt }}>
            {!active ? (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <EmptyState icon={MessageCircle} title="Select a conversation" text="Pick a chat on the left or start a new one." />
                </div>
            ) : (
                <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderBottom: `1px solid ${BSColors.mediumGray}`, background: BSColors.surface }}>
                        <button type="button" className="chat-back" data-testid="chat-back" aria-label="Back to conversations" onClick={() => setActive(null)} style={{ ...iconBtn, display: 'none' }}><ArrowLeft size={18} /></button>
                        <Avatar name={active.name} size={38} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <strong data-testid="chat-partner" className="one-line" style={{ display: 'block' }}>{active.name}</strong>
                            <span style={{ fontSize: 12, color: BSColors.darkGray }}>BStack Bank member</span>
                        </div>
                        <Link to={`/dashboard/transfer?to=${active.id}`} data-testid="chat-send-money" title="Send money" aria-label={`Send money to ${active.name}`} style={{ ...iconBtn, color: BSColors.successDark, background: BSColors.successBg, textDecoration: 'none' }}><DollarSign size={17} /></Link>
                        <button type="button" data-testid="chat-refresh" aria-label="Refresh conversation" onClick={() => open(active)} style={iconBtn}><RefreshCw size={16} /></button>
                    </div>

                    <div data-testid="message-list" style={{ flex: 1, padding: '14px 16px', overflowY: 'auto' }}>
                        {msgLoading ? <div style={{ display: 'grid', gap: 10 }}>{[60, 40, 70].map((w, i) => <Shimmer key={i} height={38} width={`${w}%`} radius={14} style={{ marginLeft: i % 2 ? 'auto' : 0 }} />)}</div>
                            : messages.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '40px 0', color: BSColors.darkGray }}>
                                    <Avatar name={active.name} size={56} />
                                    <p style={{ fontWeight: 700, color: BSColors.textPrimary, marginTop: 10 }}>Say hello to {active.name.split(' ')[0]} 👋</p>
                                    <p style={{ fontSize: 13 }}>Pick a quick reply below or type a message.</p>
                                </div>
                            ) : thread.map((m) => {
                                if (m.sep) return <div key={m.key} style={{ textAlign: 'center', margin: '10px 0' }}><span style={{ fontSize: 11, fontWeight: 700, color: BSColors.darkGray, background: BSColors.surface, border: `1px solid ${BSColors.mediumGray}`, borderRadius: 999, padding: '3px 10px' }}>{m.sep}</span></div>
                                const mine = m.sender_id === user?.id
                                return (
                                    <div key={m.id} style={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start', marginBottom: 6 }}>
                                        <div data-testid={mine ? 'msg-mine' : 'msg-theirs'} style={{ maxWidth: 'min(75%, 420px)', padding: '8px 12px', borderRadius: mine ? '16px 16px 4px 16px' : '16px 16px 16px 4px', background: mine ? BSColors.primary : BSColors.surface, border: mine ? 'none' : `1px solid ${BSColors.mediumGray}`, color: mine ? '#fff' : BSColors.textPrimary, fontSize: 14, wordBreak: 'break-word', opacity: m.pending ? 0.7 : 1 }}>
                                            {m.body}
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 3, fontSize: 10, opacity: 0.75, marginTop: 2 }}>
                                                {time(m.created_at)} {mine && (m.pending ? '…' : <Check size={11} />)}
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        <div ref={endRef} />
                    </div>

                    <form onSubmit={send} style={{ borderTop: `1px solid ${BSColors.mediumGray}`, padding: 10, background: BSColors.surface }}>
                        <div className="chip-row" style={{ display: 'flex', gap: 6, overflowX: 'auto', marginBottom: 8, paddingBottom: 2 }}>
                            {QUICK_REPLIES.map((r) => (
                                <button key={r} type="button" data-testid={`quick-reply-${r.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '')}`} onClick={() => sendBody(r)} disabled={sending}
                                    style={{ whiteSpace: 'nowrap', padding: '5px 12px', borderRadius: 999, border: `1px solid ${BSColors.primaryBorder}`, background: BSColors.primaryBg, color: BSColors.primary, fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'Urbanist,sans-serif' }}>{r}</button>
                            ))}
                        </div>
                        {showEmoji && (
                            <div data-testid="emoji-picker" style={{ display: 'flex', flexWrap: 'wrap', gap: 4, padding: 8, marginBottom: 8, borderRadius: 12, border: `1px solid ${BSColors.mediumGray}`, background: BSColors.surfaceAlt }}>
                                {EMOJI.map((e) => <button key={e} type="button" data-testid={`emoji-${e}`} onClick={() => { if (text.length + e.length <= MAX_LEN) setText((t) => t + e); inputRef.current?.focus() }} style={{ fontSize: 20, width: 36, height: 36, border: 'none', background: 'transparent', cursor: 'pointer', borderRadius: 8 }}>{e}</button>)}
                            </div>
                        )}
                        {sendError && <p data-testid="chat-error" role="alert" style={{ color: BSColors.errorDark, fontSize: 13, marginBottom: 6 }}>{sendError}</p>}
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                            <button type="button" data-testid="emoji-toggle" aria-label="Insert emoji" aria-expanded={showEmoji} onClick={() => setShowEmoji(!showEmoji)} style={{ ...iconBtn, color: showEmoji ? BSColors.primary : BSColors.darkGray }}><Smile size={20} /></button>
                            <input ref={inputRef} data-testid="message-input" aria-label="Message" maxLength={MAX_LEN} placeholder="Type a message..." value={text} onChange={(e) => { setText(e.target.value); setSendError('') }} style={{ ...inputStyle, borderRadius: 999, padding: '10px 16px' }} />
                            <Button type="submit" data-testid="send-message-btn" loading={sending} disabled={!text.trim()} aria-label="Send message" style={{ borderRadius: 999, width: 42, height: 42, padding: 0, flexShrink: 0 }}><Send size={16} /></Button>
                        </div>
                        <div data-testid="char-count" style={{ fontSize: 11, color: text.length >= MAX_LEN ? BSColors.errorDark : BSColors.darkGray, textAlign: 'right', marginTop: 4 }}>{text.length}/{MAX_LEN}</div>
                    </form>
                </>
            )}
        </div>
    )

    return (
        <div className="chat-shell" data-testid="chat-shell" style={{ border: `1px solid ${BSColors.mediumGray}`, borderRadius: 16, overflow: 'hidden', boxShadow: BSColors.shadow }}>
            {listPane}
            {threadPane}
        </div>
    )
}

function ListSkeleton() {
    return <div style={{ display: 'grid', gap: 10, padding: 8 }}>{[0, 1, 2, 3].map((i) => <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center' }}><Shimmer width={42} height={42} radius={21} /><div style={{ flex: 1 }}><Shimmer height={12} width="60%" /><Shimmer height={10} width="80%" style={{ marginTop: 6 }} /></div></div>)}</div>
}

const rowStyle = (on) => ({
    display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: 10, border: 'none', borderRadius: 12,
    background: on ? BSColors.primaryBg : 'transparent', color: BSColors.textPrimary, cursor: 'pointer', fontFamily: 'Urbanist,sans-serif', marginBottom: 2,
})
const iconBtn = { width: 36, height: 36, borderRadius: 10, border: 'none', background: 'transparent', color: BSColors.darkGray, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }
