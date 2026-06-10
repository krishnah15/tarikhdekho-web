import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { WatchlistItem, daysFromNow, fmtRelative, tsToString } from '@/types/api';
import { StatusChip } from './StatusChip';

export function HearingCard({ item }: { item: WatchlistItem }) {
  const days    = daysFromNow(item.nextHearingDate);
  const isToday = days === 0;

  return (
    <Link
      href={`/cases/${item.cnrNumber}`}
      className={
        isToday
          ? 'relative card px-5 py-4 bg-ink-950 text-white border-ink-950 overflow-hidden block'
          : 'card card-lift px-5 py-4 bg-white block'
      }
    >
      {/* Accent glow — today card only */}
      {isToday && (
        <div
          className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-20 pointer-events-none"
          style={{ background: 'var(--c-glow)', filter: 'blur(32px)' }}
        />
      )}

      {/* Top row */}
      <div className="flex items-center justify-between mb-3">
        <span className={`meta-label ${isToday ? 'text-white/50' : ''}`}>
          {fmtRelative(item.nextHearingDate)}
        </span>
        <span className={`text-[13px] ${isToday ? 'text-white/50' : 'text-ink-500'}`}>
          {tsToString(item.nextHearingDate, 'DD MMM')}
        </span>
      </div>

      {/* Title */}
      <h3 className={`font-display font-semibold text-[17px] tracking-tight leading-snug mb-1 line-clamp-2 ${isToday ? 'text-white' : 'text-ink-900'}`}>
        {item.petitioner} vs {item.respondent}
      </h3>

      {/* Court */}
      <p className={`text-[13px] truncate mb-4 ${isToday ? 'text-white/50' : 'text-ink-500'}`}>
        {item.courtName}
      </p>

      {/* Footer row */}
      <div className="flex items-center justify-between">
        {isToday ? (
          <span className="status text-white">
            <span className="status-dot bg-dot-ongoing animate-pulse" />
            IN COURT TODAY
          </span>
        ) : (
          <StatusChip status={item.caseStatus} />
        )}
        <ArrowUpRight className={`w-4 h-4 ${isToday ? 'text-white/40' : 'text-ink-400'}`} />
      </div>
    </Link>
  );
}
