'use client';
import { use } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { toast }              from 'sonner';
import { RefreshCw }          from 'lucide-react';
import dayjs                  from 'dayjs';
import { api }                from '@/lib/api';
import { tsToDate, tsToString, HearingDoc } from '@/types/api';
import { StatusChip }         from '@/components/shared/StatusChip';
import { DocumentSection }    from '@/components/shared/DocumentSection';

function HearingRow({ hearing }: { hearing: HearingDoc }) {
  return (
    <div className="card px-4 py-3 flex items-start gap-4">
      <div className="shrink-0 text-center min-w-[48px]">
        <div className="font-display font-semibold text-[18px] text-ink-900 leading-none">
          {tsToDate(hearing.hearingDate) ? dayjs(tsToDate(hearing.hearingDate)!).format('DD') : '—'}
        </div>
        <div className="text-[11px] text-ink-500 uppercase mt-0.5">
          {tsToDate(hearing.hearingDate) ? dayjs(tsToDate(hearing.hearingDate)!).format('MMM') : ''}
        </div>
      </div>
      <div className="flex-1 min-w-0">
        {hearing.purpose && (
          <p className="text-[13.5px] font-medium text-ink-800 truncate">{hearing.purpose}</p>
        )}
        {hearing.judgeName && (
          <p className="text-[12px] text-ink-500 mt-0.5">Judge: {hearing.judgeName}</p>
        )}
        {hearing.nextDate && (
          <p className="text-[12px] text-ink-600 mt-1 font-medium">
            Next: {tsToString(hearing.nextDate)}
          </p>
        )}
      </div>
    </div>
  );
}

export default function CaseDetailPage({ params }: { params: Promise<{ cnr: string }> }) {
  const { cnr } = use(params);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['case', cnr],
    queryFn:  () => api.getCase(cnr),
  });

  const sync = useMutation({
    mutationFn: () => api.forceSync(cnr),
    onSuccess:  () => { toast.success('Case synced'); refetch(); },
    onError:    (e: Error) => toast.error(e.message),
  });

  if (isLoading) {
    return <div className="card px-5 py-12 text-center text-ink-500 text-[14px]">Loading case…</div>;
  }

  if (!data) {
    return <div className="card px-5 py-12 text-center text-ink-500 text-[14px]">Case not found.</div>;
  }

  const { case: c } = data;
  const hearings    = c.hearings ?? [];

  const byYear = hearings.reduce<Record<string, HearingDoc[]>>((acc, h) => {
    const d = tsToDate(h.hearingDate);
    const y = d ? String(d.getFullYear()) : 'Unknown';
    if (!acc[y]) acc[y] = [];
    acc[y].push(h);
    return acc;
  }, {});
  const years = Object.keys(byYear).sort((a, b) => Number(b) - Number(a));

  return (
    <div className="space-y-6 animate-fade-up">

      {/* Header card */}
      <div className="card px-6 py-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <h1 className="font-display font-semibold text-[20px] sm:text-[22px] text-ink-900 tracking-tight leading-snug">
              {c.petitioner} vs {c.respondent}
            </h1>
            <p className="text-[13px] text-ink-500 mt-1 truncate">{c.courtName}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <StatusChip status={c.status} />
            <button
              onClick={() => sync.mutate()}
              disabled={sync.isPending}
              className="btn-outline gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${sync.isPending ? 'animate-spin' : ''}`} />
              {sync.isPending ? 'Syncing…' : 'Sync'}
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          <div>
            <p className="meta-label">CNR</p>
            <p className="text-[13px] text-ink-700 font-mono mt-0.5">{c.cnrNumber}</p>
          </div>
          {c.caseType && (
            <div>
              <p className="meta-label">Type</p>
              <p className="text-[13px] text-ink-700 mt-0.5">{c.caseType}</p>
            </div>
          )}
          {c.nextHearingDate && (
            <div>
              <p className="meta-label">Next hearing</p>
              <p className="text-[13px] text-ink-700 mt-0.5">{tsToString(c.nextHearingDate)}</p>
            </div>
          )}
          <div>
            <p className="meta-label">Last synced</p>
            <p className="text-[13px] text-ink-700 mt-0.5">{tsToString(c.lastSynced, 'DD MMM YYYY, HH:mm')}</p>
          </div>
        </div>
      </div>

      {/* Documents — persisted via Firebase Storage + Firestore */}
      <DocumentSection cnrNumber={cnr} />

      {/* Hearing timeline */}
      <div>
        <h2 className="section-title mb-4">Hearing history</h2>
        {hearings.length === 0 ? (
          <div className="card px-5 py-8 text-center text-ink-500 text-[14px]">
            No hearings recorded yet.
          </div>
        ) : (
          <div className="space-y-6">
            {years.map(year => (
              <div key={year}>
                <p className="meta-label mb-2">{year}</p>
                <div className="space-y-2">
                  {byYear[year]
                    .sort((a, b) => b.hearingDate._seconds - a.hearingDate._seconds)
                    .map((h, i) => <HearingRow key={i} hearing={h} />)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
