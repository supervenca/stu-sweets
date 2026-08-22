const STORAGE_KEY = "stu_sweets_admin_token";

// Fallback for browsers (Safari/iOS ITP) that block the cross-site auth cookie —
// the token is also sent as an Authorization: Bearer header on every request.
export function getAuthToken(): string | null {
  return localStorage.getItem(STORAGE_KEY);
}

export function setAuthToken(token: string): void {
  localStorage.setItem(STORAGE_KEY, token);
}

export function clearAuthToken(): void {
  localStorage.removeItem(STORAGE_KEY);
}
