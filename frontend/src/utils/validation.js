// Client-side input validation — same rules as the mobile app (utils/validation.ts).
// Every function returns null on success or an error string on failure.

export function validateRequired(value, fieldName) {
  if (!value || !String(value).trim()) return `${fieldName} is required.`;
  return null;
}

export function validateEmail(email) {
  if (!email || !email.trim()) return "Email is required.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
    return "Please enter a valid email address.";
  return null;
}

// At least 8 characters with an uppercase letter, a lowercase letter and a digit.
export function validatePassword(password) {
  if (!password) return "Password is required.";
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (!/[A-Z]/.test(password))
    return "Password must contain at least one uppercase letter.";
  if (!/[a-z]/.test(password))
    return "Password must contain at least one lowercase letter.";
  if (!/[0-9]/.test(password))
    return "Password must contain at least one number.";
  return null;
}

export function validatePasswordMatch(password, confirmPassword) {
  if (password !== confirmPassword) return "Passwords do not match.";
  return null;
}

export function validateAmount(value) {
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num) || num <= 0)
    return "Please enter a valid amount greater than 0.";
  return null;
}

// Runs several validators and returns the first error, or null.
export function firstError(...results) {
  return results.find((r) => r !== null) ?? null;
}
