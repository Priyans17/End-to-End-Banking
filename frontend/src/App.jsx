import { lazy } from 'react'
import { Toaster } from 'react-hot-toast'
import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom'
import DashboardLayout from './components/layout/DashboardLayout'
import ProtectedRoute from './components/layout/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import { BankProvider } from './context/BankContext'
import { ThemeProvider } from './context/ThemeContext'
import './index.css'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import LandingPage from './pages/landing/LandingPage'

// Dashboard pages load on demand so the first paint (landing / login) stays light.
const CardPayment = lazy(() => import('./pages/dashboard/CardPayment'))
const Cards = lazy(() => import('./pages/dashboard/Cards'))
const CartPage = lazy(() => import('./pages/dashboard/CartPage'))
const Chat = lazy(() => import('./pages/dashboard/Chat'))
const Currency = lazy(() => import('./pages/dashboard/Currency'))
const DeviceInfo = lazy(() => import('./pages/dashboard/DeviceInfo'))
const ProductDetail = lazy(() => import('./pages/dashboard/ProductDetail'))
const Home = lazy(() => import('./pages/dashboard/Home'))
const Network = lazy(() => import('./pages/dashboard/Network'))
const Orders = lazy(() => import('./pages/dashboard/Orders'))
const Profile = lazy(() => import('./pages/dashboard/Profile'))
const Receipt = lazy(() => import('./pages/dashboard/Receipt'))
const Shop = lazy(() => import('./pages/dashboard/Shop'))
const Transactions = lazy(() => import('./pages/dashboard/Transactions'))
const Transfer = lazy(() => import('./pages/dashboard/Transfer'))
const Alerts = lazy(() => import('./pages/dashboard/web/Alerts'))
const DragDrop = lazy(() => import('./pages/dashboard/web/DragDrop'))
const FileMedia = lazy(() => import('./pages/dashboard/web/FileMedia'))
const Forms = lazy(() => import('./pages/dashboard/web/Forms'))
const MultiWindow = lazy(() => import('./pages/dashboard/web/MultiWindow'))
const RichText = lazy(() => import('./pages/dashboard/web/RichText'))

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BankProvider>
          <Router>
            <Toaster position="top-right" containerStyle={{ top: 70 }} toastOptions={{ duration: 3000, style: { background: 'var(--bs-surface)', color: 'var(--bs-text)', border: '1px solid var(--bs-border)', fontFamily: 'Urbanist,sans-serif', fontWeight: 600, fontSize: 14, maxWidth: 'min(420px, 92vw)' } }} />
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
                <Route index element={<Home />} />
                <Route path="transfer" element={<Transfer />} />
                <Route path="payment" element={<CardPayment />} />
                <Route path="cards" element={<Cards />} />
                <Route path="transactions" element={<Transactions />} />
                <Route path="shop" element={<Shop />} />
                <Route path="shop/:id" element={<ProductDetail />} />
                <Route path="cart" element={<CartPage />} />
                <Route path="orders" element={<Orders />} />
                <Route path="orders/:id/receipt" element={<Receipt />} />
                <Route path="chat" element={<Chat />} />
                <Route path="currency" element={<Currency />} />
                <Route path="network" element={<Network />} />
                <Route path="device" element={<DeviceInfo />} />
                <Route path="web/forms" element={<Forms />} />
                <Route path="web/file-media" element={<FileMedia />} />
                <Route path="web/alerts" element={<Alerts />} />
                <Route path="web/drag-drop" element={<DragDrop />} />
                <Route path="web/rich-text" element={<RichText />} />
                <Route path="web/multi-window" element={<MultiWindow />} />
                <Route path="profile" element={<Profile />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </BankProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
