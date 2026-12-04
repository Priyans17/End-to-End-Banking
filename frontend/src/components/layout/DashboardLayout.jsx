import { Shield, ArrowLeftRight, Bell, ChevronDown, CircleDollarSign, Code2, CreditCard, ExternalLink, FileUp, FormInput, Globe, LayoutDashboard, List, LogOut, Menu, MessageCircle, Monitor, Moon, MousePointer, Package, ShoppingBag, ShoppingCart, Smartphone, Sun, Wifi, Wrench, X } from 'lucide-react'
import { Suspense, useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { BSColors } from '../../constants/theme'
import { useAuth } from '../../context/AuthContext'
import { useBank } from '../../context/BankContext'
import { useTheme } from '../../context/ThemeContext'
import { api } from '../../lib/api'
import { Avatar, Button, Modal, Shimmer } from '../ui/ui'

// Top-level options; the grouped ones expand to reveal their pages.
const navItems = [
  { id: 'home', label: 'Home', icon: LayoutDashboard, to: '/dashboard', end: true },
  {
    id: 'payments', label: 'Payments', icon: CircleDollarSign, children: [
      { to: '/dashboard/transfer', icon: ArrowLeftRight, label: 'Transfer', id: 'transfer' },
      { to: '/dashboard/payment', icon: CircleDollarSign, label: 'Card Payment', id: 'payment' },
      { to: '/dashboard/cards', icon: CreditCard, label: 'Cards', id: 'cards' },
      { to: '/dashboard/transactions', icon: List, label: 'Transactions', id: 'transactions' },
    ],
  },
  {
    id: 'purchases', label: 'Shopping', icon: ShoppingBag, children: [
      { to: '/dashboard/shop', icon: ShoppingBag, label: 'Shop', id: 'shop' },
      { to: '/dashboard/cart', icon: ShoppingCart, label: 'Cart', id: 'cart' },
      { to: '/dashboard/orders', icon: Package, label: 'Orders', id: 'orders' },
    ],
  },
  {
    id: 'device', label: 'Device Features', icon: Smartphone, children: [
      { to: '/dashboard/device', icon: Monitor, label: 'Device & Sensors', id: 'device-info' },
      { to: '/dashboard/currency', icon: Globe, label: 'Region & Locale', id: 'currency' },
      { to: '/dashboard/network', icon: Wifi, label: 'Network', id: 'network' },
    ],
  },
  {
    id: 'web', label: 'Web Features', icon: Wrench, children: [
      { to: '/dashboard/web/forms', icon: FormInput, label: 'Forms & Inputs', id: 'web-forms' },
      { to: '/dashboard/web/file-media', icon: FileUp, label: 'Files & Media', id: 'web-file-media' },
      { to: '/dashboard/web/alerts', icon: Bell, label: 'Alerts & Dialogs', id: 'web-alerts' },
      { to: '/dashboard/web/drag-drop', icon: MousePointer, label: 'Drag & Drop', id: 'web-drag-drop' },
      { to: '/dashboard/web/rich-text', icon: Code2, label: 'Rich Text', id: 'web-rich-text' },
      { to: '/dashboard/web/multi-window', icon: ExternalLink, label: 'Tabs & Windows', id: 'web-multi-window' },
    ],
  },
  { id: 'chat', label: 'Chat', icon: MessageCircle, to: '/dashboard/chat' },
]

function PageSkeleton() {
  return (
    <div data-testid="page-shimmer" role="status" aria-label="Loading page" style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 760 }}>
      <Shimmer height={26} width="30%" />
      <Shimmer height={14} width="50%" />
      <Shimmer height={110} radius={14} />
      <Shimmer height={60} radius={12} />
      <Shimmer height={60} radius={12} />
    </div>
  )
}

// Each route change remounts this (keyed by path): shimmer skeleton first, then the page fades in.
function PageTransition({ children }) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 300)
    return () => clearTimeout(t)
  }, [])
  return ready ? <div className="page-fade">{children}</div> : <PageSkeleton />
}

export default function DashboardLayout() {
  const [open, setOpen] = useState(false)
  const [unread, setUnread] = useState(0)
  const [expanded, setExpanded] = useState({})
  const [confirmOut, setConfirmOut] = useState(false)
  const { user, logout } = useAuth()
  const { cartCount } = useBank()
  const { theme, toggle } = useTheme()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  // Unread chat badge (replaces the app's push notification for new messages).
  useEffect(() => {
    let alive = true
    const load = () => api.getUnreadCount().then((r) => alive && setUnread(r.count)).catch(() => { })
    load()
    const t = setInterval(load, 15000)
    return () => { alive = false; clearInterval(t) }
  }, [])


  // Close the drawer with Escape.
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const doLogout = () => { setConfirmOut(false); logout(); navigate('/') }

  const badge = (id) => (id === 'cart' ? cartCount : id === 'chat' ? unread : 0)

  const linkStyle = (isActive, indent = false) => ({
    display: 'flex', alignItems: 'center', gap: 10, padding: indent ? '8px 12px 8px 36px' : '9px 12px', borderRadius: 10, marginBottom: 2,
    textDecoration: 'none', fontSize: 14, fontWeight: isActive ? 700 : 600,
    color: isActive ? BSColors.primary : BSColors.textSecondary,
    background: isActive ? BSColors.primaryBg : 'transparent',
  })

  const renderBadge = (id) => badge(id) > 0 && (
    <span data-testid={`badge-${id}`} style={{ background: BSColors.errorDark, color: BSColors.white, fontSize: 11, fontWeight: 700, borderRadius: 10, padding: '1px 7px' }}>{badge(id)}</span>
  )

  const sidebar = (
    <aside style={{ width: 248, background: BSColors.surface, borderRight: `1px solid ${BSColors.mediumGray}`, display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '16px 20px', fontWeight: 800, fontSize: 17, color: BSColors.textPrimary, display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 28, height: 28, background: '#1e3a8a', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Shield size={14} color="white" /></div>
        <span style={{ flex: 1 }}>BStack Bank</span>
        <button className="dash-menu-btn" aria-label="Close menu" onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: BSColors.darkGray, display: 'none' }}><X size={20} /></button>
      </div>
      <nav aria-label="Main" style={{ flex: 1, overflowY: 'auto', padding: '0 10px' }}>
        {navItems.map((item) => {
          const Icon = item.icon
          if (!item.children) {
            return (
              <NavLink key={item.id} to={item.to} end={item.end} data-testid={`nav-${item.id}`} aria-label={item.label}
                onClick={() => setOpen(false)} style={({ isActive }) => linkStyle(isActive)}>
                <Icon size={17} />
                <span style={{ flex: 1 }}>{item.label}</span>
                {renderBadge(item.id)}
              </NavLink>
            )
          }
          // The group holding the current page starts open; the user can still collapse it.
          const isOpen = expanded[item.id] ?? item.children.some((c) => pathname.startsWith(c.to))
          return (
            <div key={item.id}>
              <button type="button" data-testid={`nav-group-${item.id}`} aria-expanded={isOpen} aria-label={item.label}
                onClick={() => setExpanded((e) => ({ ...e, [item.id]: !isOpen }))}
                style={{ ...linkStyle(false), width: '100%', border: 'none', cursor: 'pointer', fontFamily: 'Urbanist,sans-serif' }}>
                <Icon size={17} />
                <span style={{ flex: 1, textAlign: 'left' }}>{item.label}</span>
                <ChevronDown size={15} style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
              </button>
              {isOpen && item.children.map((c) => (
                <NavLink key={c.to} to={c.to} data-testid={`nav-${c.id}`} aria-label={c.label}
                  onClick={() => setOpen(false)} style={({ isActive }) => linkStyle(isActive, true)}>
                  <c.icon size={15} />
                  <span style={{ flex: 1 }}>{c.label}</span>
                  {renderBadge(c.id)}
                </NavLink>
              ))}
            </div>
          )
        })}
      </nav>
      <div style={{ padding: 10, borderTop: `1px solid ${BSColors.mediumGray}` }}>
        <NavLink to="/dashboard/profile" data-testid="sidebar-profile" onClick={() => setOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 8, borderRadius: 10, textDecoration: 'none', marginBottom: 6 }}>
          <Avatar name={user?.fullName} url={user?.avatarUrl} size={34} />
          <div style={{ minWidth: 0 }}>
            <div className="one-line" style={{ fontWeight: 700, fontSize: 14, color: BSColors.textPrimary }}>{user?.fullName}</div>
            <div className="one-line" style={{ fontSize: 12, color: BSColors.darkGray }}>{user?.email}</div>
          </div>
        </NavLink>
        <button data-testid="logout-btn" onClick={() => setConfirmOut(true)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', padding: '9px 12px', background: 'transparent', border: `1px solid ${BSColors.mediumGray}`, borderRadius: 10, cursor: 'pointer', color: BSColors.errorDark, fontWeight: 700, fontSize: 14, fontFamily: 'Urbanist,sans-serif' }}>
          <LogOut size={16} /> Sign Out
        </button>
      </div>
    </aside>
  )

  return (
    <div id="dashboard-root" style={{ display: 'flex', minHeight: '100vh', background: BSColors.bgPage, color: BSColors.textPrimary }}>
      <div className="dash-sidebar-desktop" style={{ position: 'sticky', top: 0, height: '100vh', flexShrink: 0 }}>{sidebar}</div>
      {open && (
        <div data-testid="mobile-drawer" style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex' }}>
          <div style={{ height: '100%', maxWidth: '85vw' }}>{sidebar}</div>
          <div onClick={() => setOpen(false)} style={{ flex: 1, background: 'rgba(2,6,23,0.55)' }} />
        </div>
      )}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <header className="no-print" style={{ height: 60, background: BSColors.surface, borderBottom: `1px solid ${BSColors.mediumGray}`, display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px', position: 'sticky', top: 0, zIndex: 20 }}>
          <button className="dash-menu-btn" data-testid="open-menu" aria-label="Open menu" onClick={() => setOpen(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'none', color: BSColors.textPrimary, padding: 4 }}>
            <Menu size={22} />
          </button>
          <div className="dash-menu-btn" style={{ display: 'none', alignItems: 'center', gap: 8, fontWeight: 800, color: BSColors.textPrimary, whiteSpace: 'nowrap', fontSize: 16 }}>
            <div style={{ width: 24, height: 24, background: '#1e3a8a', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Shield size={12} color="white" /></div> BStack Bank
          </div>
          <div style={{ flex: 1 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 2, flexShrink: 0 }}>
            <button type="button" data-testid="theme-toggle" onClick={toggle} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              style={iconBtn}>
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <NavLink to="/dashboard/cart" data-testid="header-cart" aria-label="Cart" style={{ ...iconBtn, position: 'relative' }}>
              <ShoppingCart size={18} />
              {cartCount > 0 && <span style={dot}>{cartCount}</span>}
            </NavLink>
            <NavLink to="/dashboard/chat" data-testid="header-messages" aria-label="Messages" style={{ ...iconBtn, position: 'relative' }}>
              <Bell size={18} />
              {unread > 0 && <span style={dot}>{unread}</span>}
            </NavLink>
            <NavLink to="/dashboard/profile" data-testid="header-profile" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none', marginLeft: 4 }}>
              <Avatar name={user?.fullName} url={user?.avatarUrl} size={32} />
              <span className="header-name one-line" style={{ fontSize: 14, fontWeight: 700, color: BSColors.textPrimary, maxWidth: 120 }}>{user?.fullName?.split(' ')[0]}</span>
            </NavLink>
          </div>
        </header>
        <main style={{ flex: 1, padding: 24, overflowY: 'auto', width: '100%', maxWidth: 1280, margin: '0 auto' }}>
          <PageTransition key={pathname}><Suspense fallback={<PageSkeleton />}><Outlet /></Suspense></PageTransition>
        </main>
      </div>

      {confirmOut && (
        <Modal title="Sign out?" testId="logout-modal" onClose={() => setConfirmOut(false)}
          footer={<>
            <Button variant="secondary" data-testid="logout-cancel" onClick={() => setConfirmOut(false)} style={{ flex: 1 }}>Cancel</Button>
            <Button variant="danger" data-testid="logout-confirm" onClick={doLogout} style={{ flex: 1 }}>Sign Out</Button>
          </>}>
          <p style={{ color: BSColors.darkGray, fontSize: 14 }}>You will need to sign in again to access your account.</p>
        </Modal>
      )}
    </div>
  )
}

const iconBtn = {
  background: 'none', border: 'none', cursor: 'pointer', color: BSColors.darkGray, display: 'flex', alignItems: 'center', justifyContent: 'center',
  width: 36, height: 36, borderRadius: 10,
}
const dot = { position: 'absolute', top: 2, right: 0, background: BSColors.errorDark, color: '#fff', fontSize: 10, fontWeight: 700, borderRadius: 8, padding: '0 5px', lineHeight: '16px' }
