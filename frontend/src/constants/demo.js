// Shared demo account — one regular user that everyone (and every BrowserStack test) can sign in with.
export const DEMO_USER = {
  fullName: "BrowserStack Demo",
  email: "bstack@gmail.com",
  password: "Abcd@1234",
};

// Deliberately wrong password for negative-path login tests.
export const WRONG_PASSWORD = "wrongpass@1";
