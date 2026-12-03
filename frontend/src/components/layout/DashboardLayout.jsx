import {
  ArrowLeftRight, Bell,
  Bell as BellIcon,
  ChevronDown,
  CircleDollarSign,
  Code2,
  CreditCard,
  ExternalLink,
  FileUp, Globe,
  LayoutDashboard, List, LogOut, Menu, MessageCircle,
  Moon,
  MousePointer,
  Package, ShoppingBag, ShoppingCart, Smartphone, Sun,
  Wifi, Wrench, X
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { BSColors } from '../../constants/theme'
import { useAuth } from '../../context/AuthContext'
import { useBank } from '../../context/BankContext'
import { useTheme } from '../../context/ThemeContext'
import { api } from '../../lib/api'
import { Avatar, Shimmer } from '../ui/ui'

// Six top-level options; the grouped ones expand to reveal their pages.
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
    id: 'purchases', label: 'Purchases', icon: ShoppingBag, children: [
      { to: '/dashboard/shop', icon: ShoppingBag, label: 'Shop', id: 'shop' },
      { to: '/dashboard/cart', icon: ShoppingCart, label: 'Cart', id: 'cart' },
      { to: '/dashboard/orders', icon: Package, label: 'Orders', id: 'orders' },
    ],
  },
  {
    id: 'device', label: 'Device Features', icon: Smartphone, children: [
      { to: '/dashboard/currency', icon: Globe, label: 'Region', id: 'currency' },
      { to: '/dashboard/network', icon: Wifi, label: 'Network', id: 'network' },
    ],
  },
  {
    id: 'web', label: 'Web Features', icon: Wrench, children: [
      { to: '/dashboard/web/file-media', icon: FileUp, label: 'File & Media', id: 'web-file-media' },
      { to: '/dashboard/web/alerts', icon: BellIcon, label: 'Alerts & Dialogs', id: 'web-alerts' },
      { to: '/dashboard/web/drag-drop', icon: MousePointer, label: 'Drag & Drop', id: 'web-drag-drop' },
      { to: '/dashboard/web/rich-text', icon: Code2, label: 'Rich Text', id: 'web-rich-text' },
      { to: '/dashboard/web/multi-window', icon: ExternalLink, label: 'Multi-Window', id: 'web-multi-window' },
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
    const t = setTimeout(() => setReady(true), 350)
    return () => clearTimeout(t)
  }, [])
  return ready ? <div className="page-fade">{children}</div> : <PageSkeleton />
}

export default function DashboardLayout() {
  const [open, setOpen] = useState(false)
  const [unread, setUnread] = useState(0)
  const [expanded, setExpanded] = useState({})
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

  // Keep the group holding the current page open.
  useEffect(() => {
    navItems.forEach((g) => {
      if (g.children?.some((c) => pathname.startsWith(c.to))) setExpanded((e) => ({ ...e, [g.id]: true }))
    })
  }, [pathname])

  const handleLogout = () => {
    if (!window.confirm('Are you sure you want to sign out?')) return
    logout()
    navigate('/')
  }

  const badge = (id) => (id === 'cart' ? cartCount : id === 'chat' ? unread : 0)

  const linkStyle = (isActive, indent = false) => ({
    display: 'flex', alignItems: 'center', gap: 10, padding: indent ? '8px 12px 8px 34px' : '9px 12px', borderRadius: 8, marginBottom: 2,
    textDecoration: 'none', fontSize: 14, fontWeight: 600,
    color: isActive ? BSColors.primary : BSColors.textSecondary,
    background: isActive ? BSColors.primaryBg : 'transparent',
  })

  const renderBadge = (id) => badge(id) > 0 && (
    <span data-testid={`badge-${id}`} style={{ background: BSColors.errorDark, color: 'white', fontSize: 11, fontWeight: 700, borderRadius: 10, padding: '1px 7px' }}>{badge(id)}</span>
  )

  const sidebar = (
    <aside style={{ width: 240, background: 'white', borderRight: `1px solid ${BSColors.mediumGray}`, display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '18px 20px', fontWeight: 800, fontSize: 17, color: BSColors.primary, display: 'flex', alignItems: 'center', gap: 10 }}>
        <img src="/browserstack-logo.svg" alt="BrowserStack" width={28} height={28} />
        BStack Bank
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
          const isOpen = !!expanded[item.id]
          return (
            <div key={item.id}>
              <button type="button" data-testid={`nav-group-${item.id}`} aria-expanded={isOpen} aria-label={item.label}
                onClick={() => setExpanded((e) => ({ ...e, [item.id]: !e[item.id] }))}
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
      <button data-testid="logout-btn" onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: 10, margin: 10, padding: '10px 12px', background: 'transparent', border: `1px solid ${BSColors.mediumGray}`, borderRadius: 8, cursor: 'pointer', color: BSColors.errorDark, fontWeight: 600, fontSize: 14, fontFamily: 'Urbanist,sans-serif' }}>
        <LogOut size={16} /> Sign Out
      </button>
    </aside>
  )

  return (
    <div id="dashboard-root" style={{ display: 'flex', minHeight: '100vh', background: BSColors.bgPage }}>
      <div className="dash-sidebar-desktop" style={{ position: 'sticky', top: 0, height: '100vh' }}>{sidebar}</div>
      {open && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex' }}>
          <div style={{ height: '100%' }}>{sidebar}</div>
          <div onClick={() => setOpen(false)} style={{ flex: 1, background: 'rgba(15,23,42,0.5)' }} />
        </div>
      )}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <header style={{ height: 60, background: 'white', borderBottom: `1px solid ${BSColors.mediumGray}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', position: 'sticky', top: 0, zIndex: 20 }}>
          <button className="dash-menu-btn" aria-label="Open menu" onClick={() => setOpen(!open)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'none' }}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
          <div style={{ flex: 1 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button type="button" data-testid="theme-toggle" onClick={toggle} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: BSColors.darkGray, display: 'flex' }}>
              {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <NavLink to="/dashboard/chat" aria-label="Messages" style={{ color: BSColors.darkGray, position: 'relative', display: 'flex' }}>
              <Bell size={19} />
              {unread > 0 && <span style={{ position: 'absolute', top: -4, right: -6, background: BSColors.errorDark, color: 'white', fontSize: 10, fontWeight: 700, borderRadius: 8, padding: '0 5px' }}>{unread}</span>}
            </NavLink>
            <NavLink to="/dashboard/profile" data-testid="header-profile" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
              <Avatar name={user?.fullName} url={user?.avatarUrl} size={32} />
              <span style={{ fontSize: 14, fontWeight: 600, color: BSColors.textPrimary }}>{user?.fullName?.split(' ')[0]}</span>
            </NavLink>
          </div>
        </header>
        <main style={{ flex: 1, padding: 24, overflowY: 'auto' }}>
          <PageTransition key={pathname}><Outlet /></PageTransition>
        </main>
      </div>
    </div>
  )
}
