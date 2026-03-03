// src/lib/kidSession.ts
export type KidSession = { id: string; name?: string; age?: number };

const KEY = 'kidlearn_current_kid';

export function setCurrentKid(kid: KidSession) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(KEY, JSON.stringify(kid));
  } catch (e) {
    console.warn('setCurrentKid failed', e);
  }
}

export function getCurrentKid(): KidSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as KidSession;
  } catch (e) {
    console.warn('getCurrentKid failed', e);
    return null;
  }
}

export function clearCurrentKid() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(KEY);
  } catch (e) {
    console.warn('clearCurrentKid failed', e);
  }
}
