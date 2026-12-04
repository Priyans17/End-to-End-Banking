// Central API client — every backend call goes through here (mirrors the app's store/api.ts).
// The website uses the SAME server and database as the mobile app, so both stay in sync.
// Same default as the app (store/api.ts); override with VITE_API_URL (e.g. http://localhost:3000 for a local server).
export const API_URL = (
  import.meta.env.VITE_API_URL || "https://bs-banking-app.onrender.com"
).replace(/\/$/, "");

const TOKEN_KEY = "bank_token";
const USER_KEY = "bank_user";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
};

async function request(method, path, body, requiresAuth = true) {
  const headers = { "Content-Type": "application/json" };
  if (requiresAuth) {
    const token = tokenStore.get();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }
  if (!res.ok) {
    // An expired or invalid session sends the user back to login.
    if (
      res.status === 401 &&
      requiresAuth &&
      !path.startsWith("/auth/verify-password")
    ) {
      tokenStore.clear();
      if (window.location.pathname !== "/login")
        window.location.assign("/login");
    }
    throw new Error(data?.error || `HTTP ${res.status}`);
  }
  return data;
}

export const api = {
  // Auth
  signup: (fullName, email, password) =>
    request("POST", "/auth/signup", { fullName, email, password }, false),
  login: (email, password) =>
    request("POST", "/auth/login", { email, password }, false),

  // Account
  getProfile: () => request("GET", "/account/profile"),
  getBalance: () => request("GET", "/account/balance"),
  uploadAvatar: (image) => request("PUT", "/account/avatar", { image }),
  deleteAvatar: () => request("DELETE", "/account/avatar"),
  deleteAccount: () => request("DELETE", "/account"),

  // Transactions
  getTransactions: () => request("GET", "/transactions"),
  transfer: (recipientName, amount, note, recipientId) =>
    request("POST", "/transactions/transfer", {
      recipientName,
      amount,
      note,
      recipientId,
    }),
  recordPayment: (amount, description) =>
    request("POST", "/transactions/payment", { amount, description }),

  // Users (transfer / chat recipients)
  getUsers: () => request("GET", "/users"),

  // Cards
  getCards: () => request("GET", "/cards"),
  createCard: (card) => request("POST", "/cards", card),
  updateCard: (id, updates) => request("PATCH", `/cards/${id}`, updates),
  deleteCard: (id) => request("DELETE", `/cards/${id}`),

  // Shop
  placeOrder: (items, total, description) =>
    request("POST", "/shop/order", { items, total, description }),
  getOrders: () => request("GET", "/shop/orders"),

  // Chat
  sendMessage: (recipientId, body) =>
    request("POST", "/messages", { recipientId, body }),
  getConversation: (userId) =>
    request("GET", `/messages/conversation/${userId}`),
  getInbox: () => request("GET", "/messages/inbox"),
  getUnreadCount: () => request("GET", "/messages/unread-count"),

  // Stripe — the app's server exposes a single PaymentSheet endpoint (amount in cents) that returns the
  // PaymentIntent client secret and the publishable key. Normalised here to { clientSecret, publishableKey }.
  createPaymentIntent: async (amount) => {
    const r = await request("POST", "/payment-sheet", {
      amount: Math.round(Number(amount) * 100),
    });
    return {
      clientSecret: r.paymentIntent,
      publishableKey: r.publishableKey,
    };
  },
};

// The receipt is a PDF behind auth, so it is fetched with the token and handed to the browser as a download.
export async function downloadReceipt(order) {
  const res = await fetch(`${API_URL}/shop/orders/${order.id}/receipt`, {
    headers: { Authorization: `Bearer ${tokenStore.get()}` },
  });
  if (!res.ok) throw new Error("Could not download the receipt");
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = `receipt-${order.referenceId}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export const USER_STORAGE_KEY = USER_KEY;

// Signs in the shared demo user. If the account does not exist yet on the backend
// (fresh database), it is created once with the same credentials and then used by everyone.
export async function loginDemoUser({ email, password, fullName }) {
  try {
    return await api.login(email, password);
  } catch (err) {
    const msg = (err.message || "").toLowerCase();
    const missing = /not found|no account|does not exist|invalid|incorrect|credentials/.test(msg);
    if (!missing) throw err;
    try {
      return await api.signup(fullName, email, password);
    } catch (signupErr) {
      // Account exists but the password differs — surface the original login error.
      if (/exist|already|registered|taken/i.test(signupErr.message || "")) throw err;
      throw signupErr;
    }
  }
}
