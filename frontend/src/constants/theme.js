// Design tokens shared with the mobile app (constants/theme.ts).
export const BSColors = {
  primary: "#1E3A8A",
  primaryLight: "#3B82F6",
  primaryBg: "#EFF6FF",
  primaryBorder: "#BFDBFE",
  accent: "#6366F1",
  navy: "#0F172A",
  white: "#FFFFFF",
  bgPage: "#FCFBFC",
  lightGray: "#F1F5F9",
  mediumGray: "#E2E8F0",
  darkGray: "#64748B",
  textPrimary: "#0F172A",
  textSecondary: "#475569",
  error: "#EF4444",
  errorDark: "#DC2626",
  errorBg: "#FEF2F2",
  errorBorder: "#FECACA",
  success: "#10B981",
  successDark: "#059669",
  successBg: "#F0FDF4",
  successBorder: "#BBF7D0",
  warning: "#F59E0B",
  warningDark: "#D97706",
  warningBg: "#FFFBEB",
  warningBorder: "#FEF3C7",
  slate300: "#94A3B8",
  purple: "#7C3AED",
  infoDark: "#0891B2",
};

// Card shades — dark, muted gradients used for all bank cards.
export const CARD_THEMES = {
  slate: {
    bg: "#1B2230",
    circle: "rgba(255,255,255,0.12)",
    label: "rgba(255,255,255,0.65)",
    text: "#FFFFFF",
  },
  navy: {
    bg: "#172554",
    circle: "rgba(255,255,255,0.12)",
    label: "rgba(255,255,255,0.65)",
    text: "#FFFFFF",
  },
  forest: {
    bg: "#14291F",
    circle: "rgba(255,255,255,0.12)",
    label: "rgba(255,255,255,0.65)",
    text: "#FFFFFF",
  },
  wine: {
    bg: "#2B1520",
    circle: "rgba(255,255,255,0.12)",
    label: "rgba(255,255,255,0.65)",
    text: "#FFFFFF",
  },
  plum: {
    bg: "#241B3A",
    circle: "rgba(255,255,255,0.12)",
    label: "rgba(255,255,255,0.65)",
    text: "#FFFFFF",
  },
  teal: {
    bg: "#12292E",
    circle: "rgba(255,255,255,0.12)",
    label: "rgba(255,255,255,0.65)",
    text: "#FFFFFF",
  },
};

// A saved card holds a theme key (or a legacy hex colour) — fall back to slate for anything unknown.
export const themeFor = (color) => CARD_THEMES[color] ?? CARD_THEMES.slate;

export const fmtMoney = (n, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n || 0);

export const fmtDateTime = (d) =>
  new Date(d).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
