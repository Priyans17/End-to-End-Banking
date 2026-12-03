import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'
import { useAuth } from './AuthContext'

// Shared banking state (balance, transactions) and the shop cart — the web counterpart of
// the app's store/banking.ts. The cart lives in the browser, exactly like the app's.
const BankContext = createContext(null)

const cartKey = (userId) => `bank_cart_${userId}`

export function BankProvider({ children }) {
    const { user } = useAuth()
    const [balance, setBalance] = useState(0)
    const [savings, setSavings] = useState(0)
    const [checking, setChecking] = useState(0)
    const [transactions, setTransactions] = useState([])
    const [loading, setLoading] = useState(false)
    const [cart, setCart] = useState([])

    const refresh = useCallback(async () => {
        if (!user) return
        setLoading(true)
        try {
            const [bal, txs] = await Promise.all([api.getBalance(), api.getTransactions()])
            setBalance(bal.balance)
            setSavings(bal.savings)
            setChecking(bal.checking)
            setTransactions(txs.transactions || [])
        } catch { /* pages show their own error state */ }
        finally { setLoading(false) }
    }, [user])

    const userId = user?.id
    useEffect(() => {
        let alive = true
        if (!userId) { Promise.resolve().then(() => { if (alive) { setBalance(0); setTransactions([]); setCart([]) } }); return () => { alive = false } }
        Promise.resolve().then(() => {
            if (!alive) return
            refresh()
            try { setCart(JSON.parse(localStorage.getItem(cartKey(userId)) || '[]')) } catch { setCart([]) }
        })
        return () => { alive = false }
    }, [userId, refresh])

    useEffect(() => {
        if (user) localStorage.setItem(cartKey(user.id), JSON.stringify(cart))
    }, [cart, user])

    const addToCart = (product) =>
        setCart((c) => {
            const hit = c.find((i) => i.product.id === product.id)
            return hit ? c.map((i) => (i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i)) : [...c, { product, qty: 1 }]
        })
    const setQty = (id, qty) =>
        setCart((c) => (qty <= 0 ? c.filter((i) => i.product.id !== id) : c.map((i) => (i.product.id === id ? { ...i, qty } : i))))
    const removeFromCart = (id) => setCart((c) => c.filter((i) => i.product.id !== id))
    const clearCart = () => setCart([])

    const cartCount = cart.reduce((n, i) => n + i.qty, 0)
    const cartTotal = cart.reduce((n, i) => n + i.product.price * i.qty, 0)
    const canAfford = (amount) => balance >= amount

    const value = useMemo(
        () => ({
            balance, savings, checking, transactions, loading, refresh, setBalance, canAfford,
            cart, cartCount, cartTotal, addToCart, setQty, removeFromCart, clearCart,
        }),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [balance, savings, checking, transactions, loading, cart, refresh],
    )
    return <BankContext.Provider value={value}>{children}</BankContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useBank = () => useContext(BankContext)
