import { BSColors } from "./theme";

export const inputStyle = {
  width: "100%",
  padding: "10px 14px",
  borderRadius: 10,
  border: `1px solid ${BSColors.mediumGray}`,
  fontSize: 14,
  fontFamily: "Urbanist,sans-serif",
  outline: "none",
  color: BSColors.textPrimary,
  background: BSColors.surface,
};

export const cardStyle = {
  background: BSColors.surface,
  borderRadius: 14,
  border: `1px solid ${BSColors.mediumGray}`,
  boxShadow: BSColors.shadow,
  padding: 20,
  color: BSColors.textPrimary,
};

// Pill-shaped filter chip (categories, transaction filters).
export const chipStyle = (active) => ({
  padding: "7px 14px",
  borderRadius: 999,
  border: `1px solid ${active ? BSColors.primary : BSColors.mediumGray}`,
  background: active ? BSColors.primary : BSColors.surface,
  color: active ? BSColors.white : BSColors.textSecondary,
  fontWeight: 600,
  fontSize: 13,
  cursor: "pointer",
  fontFamily: "Urbanist,sans-serif",
  whiteSpace: "nowrap",
});
