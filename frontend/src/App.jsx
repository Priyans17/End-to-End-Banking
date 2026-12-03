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
import CardPayment from './pages/dashboard/CardPayment'
import Cards from './pages/dashboard/Cards'
import CartPage from './pages/dashboard/CartPage'
import Chat from './pages/dashboard/Chat'
import Currency from './pages/dashboard/Currency'
import Home from './pages/dashboard/Home'
import Network from './pages/dashboard/Network'
import Orders from './pages/dashboard/Orders'
import Profile from './pages/dashboard/Profile'
import Receipt from './pages/dashboard/Receipt'
import Shop from './pages/dashboard/Shop'
import Transactions from './pages/dashboard/Transactions'
import Transfer from './pages/dashboard/Transfer'
import Alerts from './pages/dashboard/web/Alerts'
import DragDrop from './pages/dashboard/web/DragDrop'
import FileMedia from './pages/dashboard/web/FileMedia'
import MultiWindow from './pages/dashboard/web/MultiWindow'
import RichText from './pages/dashboard/web/RichText'
import LandingPage from './pages/landing/LandingPage'

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BankProvider>
          <Router>
            <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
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
                <Route path="cart" element={<CartPage />} />
                <Route path="orders" element={<Orders />} />
                <Route path="orders/:id/receipt" element={<Receipt />} />
                <Route path="chat" element={<Chat />} />
                <Route path="currency" element={<Currency />} />
                <Route path="network" element={<Network />} />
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
