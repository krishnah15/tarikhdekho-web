'use client';
import { Calendar, Clock, Briefcase, Wallet, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { StatCard }      from '@/components/shared/StatCard';
import { HearingCard }   from '@/components/shared/HearingCard';
import { CaseCard }      from '@/components/shared/CaseCard';
import { SectionHeader } from '@/components/shared/SectionHeader';
import { useQuery }      from '@tanstack/react-query';
import { api }           from '@/lib/api';
import { daysFromNow }   from '@/types/api';

export default function DashboardPage() {
  const hour     = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const { data } = useQuery({ queryKey: ['watchlist'], queryFn: api.getWatchlist });
  const items    = data?.items ?? [];

  const hearings = items
    .filter(i => { const d = daysFromNow(i.nextHearingDate); return d !== null && d >= 0 && d <= 6; })
    .sort((a, b) => (a.nextHearingDate?._seconds ?? 0) - (b.nextHearingDate?._seconds ?? 0));

  const todayCount    = items.filter(i => daysFromNow(i.nextHearingDate) === 0).length;
  const upcomingCount = hearings.length;
  const ongoingCount  = items.filter(i => i.caseStatus?.toLowerCase().includes('ongoing')).length;
  const recent        = [...items].sort((a, b) => (b.addedAt?._seconds ?? 0) - (a.addedAt?._seconds ?? 0)).slice(0, 4);

  return (
    <div className="space-y-10 animate-fade-up">
      {/* Greeting */}
      <div>
        <h1 className="font-display text-[24px] sm:text-[28px] font-semibold text-ink-900 tracking-tight">
          {greeting}, Counsel
        </h1>
        <p className="text-ink-500 text-[14px] mt-1">Here&apos;s what&apos;s on the docket today.</p>
      </div>

      {/* Stats */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={Calendar}  label="TODAY'S HEARINGS" value={todayCount}    sub="In court today" />
        <StatCard icon={Clock}     label="NEXT 7 DAYS"      value={upcomingCount} sub="Upcoming hearings" />
        <StatCard icon={Briefcase} label="ONGOING"          value={ongoingCount}  sub={`${items.length - ongoingCount} other`} />
        <StatCard icon={Wallet}    label="RECEIVABLES"      value="₹0"            sub="0 invoices" />
      </section>

      {/* Today & this week */}
      <section>
        <SectionHeader
          title="Today & this week"
          sub="Hearings in the next 7 days, sorted by date."
          right={
            <Link href="/watchlist"
                  className="text-[13px] font-medium text-ink-700 hover:text-ink-900 inline-flex items-center gap-1">
              All cases <ArrowRight className="w-4 h-4" />
            </Link>
          }
        />
        {hearings.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {hearings.map(h => <HearingCard key={h.cnrNumber} item={h} />)}
          </div>
        ) : (
          <div className="card px-5 py-12 text-center text-ink-500 text-[14px]">
            No hearings scheduled this week
          </div>
        )}
      </section>

      {/* Recently added */}
      {recent.length > 0 && (
        <section>
          <SectionHeader
            title="Recently added"
            right={
              <Link href="/watchlist"
                    className="text-[13px] font-medium text-ink-700 hover:text-ink-900 inline-flex items-center gap-1">
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            }
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {recent.map(c => <CaseCard key={c.cnrNumber} item={c} />)}
          </div>
        </section>
      )}
    </div>
  );
}
