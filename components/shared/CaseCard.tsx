import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { WatchlistItem, tsToString } from '@/types/api';
import { StatusChip } from './StatusChip';

export function CaseCard({ item }: { item: WatchlistItem }) {
  return (
    <Link href={`/cases/${item.cnrNumber}`} className="card card-lift px-5 py-4 block group">
      <div className="flex items-start justify-between gap-2 mb-3">
        <StatusChip status={item.caseStatus} />
        <span className="text-[11px] text-ink-400 font-mono shrink-0">{item.cnrNumber}</span>
      </div>
      <h3 className="font-display font-semibold text-[15px] text-ink-900 tracking-tight truncate mb-1">
        {item.petitioner} vs {item.respondent}
      </h3>
      <p className="text-[12.5px] text-ink-500 truncate mb-3">{item.courtName}</p>
      {item.nextHearingDate && (
        <div className="flex items-center justify-between">
          <span className="text-[12px] text-ink-600 font-medium">
            {tsToString(item.nextHearingDate)}
          </span>
          <ChevronRight className="w-4 h-4 text-ink-300 group-hover:text-ink-600 transition-colors" />
        </div>
      )}
    </Link>
  );
}
