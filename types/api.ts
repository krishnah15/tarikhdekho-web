import dayjs from 'dayjs';

export type FsTs = { _seconds: number; _nanoseconds: number };

export const tsToDate = (ts: FsTs | null | undefined): Date | null =>
  ts ? new Date(ts._seconds * 1000) : null;

export const tsToString = (ts: FsTs | null | undefined, fmt = 'DD MMM YYYY'): string => {
  const d = tsToDate(ts);
  return d ? dayjs(d).format(fmt) : '—';
};

export const daysFromNow = (ts: FsTs | null | undefined): number | null => {
  const d = tsToDate(ts);
  if (!d) return null;
  return Math.round((d.getTime() - Date.now()) / 86400000);
};

export const fmtRelative = (ts: FsTs | null | undefined): string => {
  const n = daysFromNow(ts);
  if (n === null) return '—';
  if (n === 0)    return 'TODAY';
  if (n === 1)    return 'TOMORROW';
  if (n > 0)      return `IN ${n} DAYS`;
  return tsToString(ts);
};

export interface UserDoc {
  firebaseUid: string;
  name: string;
  email: string | null;
  plan: 'free' | 'pro';
}

export interface WatchlistItem {
  cnrNumber:       string;
  label:           string | null;
  notify:          boolean;
  addedAt:         FsTs;
  nextHearingDate: FsTs | null;
  caseStatus?:     string;
  courtName:       string | null;
  petitioner:      string | null;
  respondent:      string | null;
  caseType:        string | null;
}

export interface CaseDoc {
  cnrNumber:       string;
  caseType:        string | null;
  courtName:       string | null;
  petitioner:      string | null;
  respondent:      string | null;
  status:          string;
  nextHearingDate: FsTs | null;
  lastSynced:      FsTs;
}

export interface HearingDoc {
  hearingDate: FsTs;
  nextDate:    FsTs | null;
  purpose:     string | null;
  judgeName:   string | null;
}

export interface UpcomingHearing extends WatchlistItem {
  daysUntil: number;
}
