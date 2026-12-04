// Design tokens shared with the mobile app (constants/theme.ts).
// Design tokens. Every colour resolves to a CSS variable defined in index.css for both
// light and dark themes, so switching theme is a real palette swap (no invert filter).
const v = (name) => `var(--bs-${name})`;
export const BSColors = {
  primary: v("primary"),
  primaryLight: v("primary-light"),
  primaryBg: v("primary-bg"),
  primaryBorder: v("primary-border"),
  accent: v("accent"),
  navy: v("navy"),
  white: "#FFFFFF", // always white: text/icons on coloured fills
  surface: v("surface"), // cards, panels, inputs
  surfaceAlt: v("surface-alt"), // subtle fills inside cards
  bgPage: v("bg"),
  lightGray: v("light-gray"),
  mediumGray: v("border"),
  darkGray: v("muted"),
  textPrimary: v("text"),
  textSecondary: v("text-2"),
  error: v("error"),
  errorDark: v("error-dark"),
  errorBg: v("error-bg"),
  errorBorder: v("error-border"),
  success: v("success"),
  successDark: v("success-dark"),
  successBg: v("success-bg"),
  successBorder: v("success-border"),
  warning: v("warning"),
  warningDark: v("warning-dark"),
  warningBg: v("warning-bg"),
  warningBorder: v("warning-border"),
  slate300: v("slate-300"),
  purple: v("purple"),
  purpleBg: v("purple-bg"),
  infoDark: v("info"),
  infoBg: v("info-bg"),
  shadow: v("shadow"),
};

// Translucent tint of any token (works with CSS variables, unlike appending hex alpha).
export const tint = (color, pct = 12) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;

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
