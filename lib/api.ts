import { auth } from './firebase';
import type { UserDoc, WatchlistItem, CaseDoc, HearingDoc, UpcomingHearing } from '@/types/api';

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

async function getToken() {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');
  return user.getIdToken();
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = await getToken();
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...init?.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { message?: string }).message ?? `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  syncUser:           (name?: string) =>
    apiFetch<{ user: UserDoc }>('/auth/sync', { method: 'POST', body: JSON.stringify({ name }) }),
  getMe:              () =>
    apiFetch<{ user: UserDoc }>('/auth/me'),
  getWatchlist:       () =>
    apiFetch<{ items: WatchlistItem[] }>('/watchlist'),
  addToWatchlist:     (cnrNumber: string, label?: string) =>
    apiFetch<{ item: WatchlistItem }>('/watchlist', { method: 'POST', body: JSON.stringify({ cnr: cnrNumber, label }) }),
  removeFromWatchlist:(cnr: string) =>
    apiFetch<void>(`/watchlist/${cnr}`, { method: 'DELETE' }),
  lookupCase:         (cnr: string) =>
    apiFetch<{ case: CaseDoc }>('/cases/lookup', { method: 'POST', body: JSON.stringify({ cnr }) }),
  getCase:            (cnr: string) =>
    apiFetch<{ case: CaseDoc & { hearings: HearingDoc[] } }>(`/cases/${cnr}`),
  forceSync:          (cnr: string) =>
    apiFetch<{ case: CaseDoc }>(`/cases/${cnr}/sync`, { method: 'POST', body: JSON.stringify({}) }),
  getUpcoming:        (days = 7) =>
    apiFetch<{ hearings: UpcomingHearing[] }>(`/hearings/upcoming?days=${days}`),
};
