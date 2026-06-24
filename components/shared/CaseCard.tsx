import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { WatchlistItem, tsToString, daysFromNow } from '@/types/api';
import { StatusChip } from './StatusChip';

export function CaseCard({ item }: { item: WatchlistItem }) {
  const days       = daysFromNow(item.nextHearingDate);
  const isToday    = days === 0;
  const isTomorrow = days === 1;
  const isSoon     = days !== null && days >= 0 && days <= 7;

  const dateLabel = isToday    ? tsToString(item.nextHearingDate)
    : isTomorrow  ? tsToString(item.nextHearingDate)
    : tsToString(item.nextHearingDate);

  return (
    <Link href={`/cases/${item.cnrNumber}`} className="card card-lift px-5 py-4 block group">

      {/* Top row: status · case type + chevron */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2 min-w-0 overflow-hidden">
          <StatusChip status={item.caseStatus} />
          {item.caseType && (
            <>
              <span className="text-[11px] text-ink-300">·</span>
              <span className="text-[12px] text-ink-400 truncate">{item.caseType}</span>
            </>
          )}
        </div>
        <ChevronRight className="w-4 h-4 text-ink-300 group-hover:text-ink-600 transition-colors shrink-0" />
      </div>

      {/* Case title */}
      <h3 className="font-display font-semibold text-[14.5px] text-ink-900 tracking-tight leading-snug line-clamp-2 mb-1">
        {item.petitioner} vs {item.respondent}
      </h3>

      {/* CNR */}
      <p className="text-[11.5px] text-ink-400 font-mono mb-4">{item.cnrNumber}</p>

      {/* Bottom meta row */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="meta-label mb-1">Next</p>
          <p className="text-[12.5px] font-medium flex items-center gap-1.5"
             style={{ color: isSoon ? 'var(--c-dot-ongoing)' : 'var(--c-ink-700)' }}>
            {item.nextHearingDate ? dateLabel : 'Not scheduled'}
            {isToday && (
              <span
                className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full"
                style={{ background: 'var(--c-dot-ongoing)', color: '#fff' }}
              >
                Today
              </span>
            )}
            {isTomorrow && (
              <span
                className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full"
                style={{ background: 'var(--c-dot-pending)', color: '#fff' }}
              >
                Tomorrow
              </span>
            )}
          </p>
        </div>
        {item.courtName && (
          <div className="min-w-0">
            <p className="meta-label mb-1">Court</p>
            <p className="text-[12.5px] text-ink-600 truncate">{item.courtName}</p>
          </div>
        )}
      </div>
    </Link>
  );
}
