import { useEffect, useState } from "react";
import { useTheme } from "../context/ThemeContext";

// Resolves CSS custom properties to concrete colours (SVG chart attributes can't use var()).
// Re-reads whenever the theme changes.
const read = (names) => {
  const cs = getComputedStyle(document.documentElement);
  return Object.fromEntries(names.map((n) => [n, cs.getPropertyValue(`--${n}`).trim()]));
};

export function useCssColors(names) {
  const { theme } = useTheme();
  const key = names.join("|");
  const [colors, setColors] = useState(() => read(names));
  useEffect(() => {
    // Wait a frame so the new data-theme attribute has applied.
    const id = requestAnimationFrame(() => setColors(read(key.split("|"))));
    return () => cancelAnimationFrame(id);
  }, [theme, key]);
  return colors;
}
