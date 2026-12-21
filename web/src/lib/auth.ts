// Stores the admin JWT in localStorage.
// Trade-off: simple, but readable by any script on the page (XSS risk). See LEARNING.md, Phase 4.

const TOKEN_KEY = "artvault.token";
const EXPIRES_KEY = "artvault.expiresAt";

export function saveToken(token: string, expiresAt: string) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(EXPIRES_KEY, expiresAt);
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  const token = localStorage.getItem(TOKEN_KEY);
  const expiresAt = localStorage.getItem(EXPIRES_KEY);
  if (!token || !expiresAt || new Date(expiresAt).getTime() <= Date.now()) {
    clearToken();
    return null;
  }
  return token;
}

export function clearToken() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(EXPIRES_KEY);
}

export function isLoggedIn(): boolean {
  return getToken() !== null;
}
