// src/lib/auth.ts
export function setToken(token: string, role?: string) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('kidlearn_token', token);
  if (role) localStorage.setItem('kidlearn_role', role);
}

export function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('kidlearn_token');
}

export function clearAuth() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('kidlearn_token');
  localStorage.removeItem('kidlearn_role');
}
