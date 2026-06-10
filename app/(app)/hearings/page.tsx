'use client';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useQuery }     from '@tanstack/react-query';
import dayjs            from 'dayjs';
import { api }          from '@/lib/api';
import { tsToDate }     from '@/types/api';
import { StatusChip }   from '@/components/shared/StatusChip';
import { SectionHeader } from '@/components/shared/SectionHeader';

export default function HearingsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['upcoming', 14],
    queryFn:  () => api.getUpcoming(14),
  });

  const hearings = data?.hearings ?? [];

  // Group by date string
  const grouped = hearings.reduce<Record<string, typeof hearings>>((acc, h) => {
    const d = tsToDate(h.nextHearingDate);
    const key = d ? dayjs(d).format('dddd, DD MMM') : 'Unknown date';
    if (!acc[key]) acc[key] = [];
    acc[key].push(h);
    return acc;
  }, {});

  const dateKeys = Object.keys(grouped);

  return (
    <div className="space-y-8 animate-fade-up">
      <SectionHeader
        title="Upcoming hearings"
        sub="Next 14 days across all tracked cases."
      />

      {isLoading ? (
        <div className="card px-5 py-12 text-center text-ink-500 text-[14px]">Loading…</div>
      ) : dateKeys.length === 0 ? (
        <div className="card px-5 py-12 text-center text-ink-500 text-[14px]">
          No hearings scheduled in the next 14 days.
        </div>
      ) : (
        dateKeys.map(dateLabel => (
          <section key={dateLabel}>
            <h2 className="section-title mb-3">{dateLabel}</h2>
            <div className="space-y-2">
              {grouped[dateLabel].map(h => (
                <Link
                  key={h.cnrNumber}
                  href={`/cases/${h.cnrNumber}`}
                  className="card card-lift px-5 py-4 flex items-center justify-between gap-3 group"
                >
                  <div className="min-w-0">
                    <p className="font-display font-semibold text-[14px] text-ink-900 truncate">
                      {h.petitioner} vs {h.respondent}
                    </p>
                    <p className="text-[12.5px] text-ink-500 truncate mt-0.5">{h.courtName}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <StatusChip status={h.caseStatus} />
                    <ArrowUpRight className="w-4 h-4 text-ink-300 group-hover:text-ink-600 transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
