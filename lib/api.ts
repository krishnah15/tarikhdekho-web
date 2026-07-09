import { auth } from './firebase';
import type { UserDoc, WatchlistItem, CaseDoc, HearingDoc, UpcomingHearing, FsTs } from '@/types/api';

// The API returns watchlist items with case fields nested under `case`
// (e.g. item.case.status), not flattened. This is the raw wire shape; we
// normalize it into the flat `WatchlistItem` the rest of the app expects.
interface RawCase {
  status?:          string;
  courtName?:       string | null;
  petitioner?:      string | null;
  respondent?:      string | null;
  caseType?:        string | null;
  nextHearingDate?: FsTs | null;
}
interface RawWatchlistItem {
  cnrNumber:        string;
  label?:           string | null;
  notify?:          boolean;
  addedAt:          FsTs;
  nextHearingDate?: FsTs | null;
  case?:            RawCase | null;
  // tolerate a flat shape too, in case an endpoint returns it pre-flattened
  caseStatus?:      string;
  courtName?:       string | null;
  petitioner?:      string | null;
  respondent?:      string | null;
  caseType?:        string | null;
}

function normalizeWatchlistItem(raw: RawWatchlistItem): WatchlistItem {
  const c = raw.case ?? undefined;
  return {
    cnrNumber:       raw.cnrNumber,
    label:           raw.label ?? null,
    notify:          raw.notify ?? false,
    addedAt:         raw.addedAt,
    nextHearingDate: raw.nextHearingDate ?? c?.nextHearingDate ?? null,
    caseStatus:      c?.status ?? raw.caseStatus,
    courtName:       c?.courtName ?? raw.courtName ?? null,
    petitioner:      c?.petitioner ?? raw.petitioner ?? null,
    respondent:      c?.respondent ?? raw.respondent ?? null,
    caseType:        c?.caseType ?? raw.caseType ?? null,
  };
}

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'https://tarikhdekho-core.onrender.com';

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
  getWatchlist:       async () => {
    const data = await apiFetch<{ items: RawWatchlistItem[] }>('/watchlist');
    return { items: data.items.map(normalizeWatchlistItem) };
  },
  addToWatchlist:     async (cnrNumber: string, label?: string) => {
    const data = await apiFetch<{ item: RawWatchlistItem }>('/watchlist', { method: 'POST', body: JSON.stringify({ cnr: cnrNumber, label }) });
    return { item: normalizeWatchlistItem(data.item) };
  },
  removeFromWatchlist:(cnr: string) =>
    apiFetch<void>(`/watchlist/${cnr}`, { method: 'DELETE' }),
  lookupCase:         (cnr: string) =>
    apiFetch<{ case: CaseDoc }>('/cases/lookup', { method: 'POST', body: JSON.stringify({ cnr }) }),
  getCase:            (cnr: string) =>
    apiFetch<{ case: CaseDoc & { hearings: HearingDoc[] } }>(`/cases/${cnr}`),
  forceSync:          (cnr: string) =>
    apiFetch<{ case: CaseDoc }>(`/cases/${cnr}/sync`, { method: 'POST', body: JSON.stringify({}) }),
  getUpcoming:        async (days = 7) => {
    const data = await apiFetch<{ hearings: (RawWatchlistItem & { daysUntil: number })[] }>(`/hearings/upcoming?days=${days}`);
    return { hearings: data.hearings.map((h): UpcomingHearing => ({ ...normalizeWatchlistItem(h), daysUntil: h.daysUntil })) };
  },
};
