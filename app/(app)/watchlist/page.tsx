'use client';
import { useState } from 'react';
import { Plus, X, Search } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { CaseCard }      from '@/components/shared/CaseCard';
import { SectionHeader } from '@/components/shared/SectionHeader';

const STATUS_FILTERS = ['ongoing', 'pending', 'adjourned', 'reserved', 'disposed', 'won', 'lost'] as const;

const DOT: Record<string, string> = {
  ongoing:   '#4070c4',
  pending:   '#d4a056',
  adjourned: '#9180c4',
  reserved:  '#4070c4',
  disposed:  '#7c93b8',
  won:       '#4ea08a',
  lost:      '#c97e7e',
};

function AddCaseModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const [cnr, setCnr] = useState('');

  const add = useMutation({
    mutationFn: () => api.addToWatchlist(cnr.trim().toUpperCase()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['watchlist'] });
      toast.success('Case added to watchlist');
      onClose();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
         style={{ background: 'var(--c-scrim)' }}>
      <div className="card w-full max-w-md px-6 py-6 animate-pop-in"
           style={{ background: 'var(--c-modal-bg)', borderColor: 'var(--c-modal-border)' }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-semibold text-[17px]" style={{ color: 'var(--c-modal-text)' }}>
            Add case
          </h2>
          <button onClick={onClose} className="btn-ghost p-1.5" style={{ color: 'var(--c-modal-muted)' }}>
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[13px] mb-4" style={{ color: 'var(--c-modal-text-muted)' }}>
          Enter the CNR number to add a case to your watchlist.
        </p>
        <form onSubmit={e => { e.preventDefault(); add.mutate(); }} className="space-y-3">
          <input
            className="input"
            placeholder="CNR Number (e.g. MHPB010123456789)"
            value={cnr}
            onChange={e => setCnr(e.target.value)}
            required
          />
          <div className="flex gap-2 justify-end pt-1">
            <button type="button" onClick={onClose} className="btn-outline">Cancel</button>
            <button type="submit" disabled={add.isPending || !cnr.trim()} className="btn-accent">
              {add.isPending ? 'Adding…' : 'Add case'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function WatchlistPage() {
  const [showModal,    setShowModal]    = useState(false);
  const [search,       setSearch]       = useState('');
  const [activeStatus, setActiveStatus] = useState<string | null>(null);

  const { data, isLoading } = useQuery({ queryKey: ['watchlist'], queryFn: api.getWatchlist });
  const items = data?.items ?? [];

  // Count per status
  const counts = items.reduce<Record<string, number>>((acc, item) => {
    const key = item.caseStatus?.toLowerCase().trim();
    if (!key) return acc;
    const match = STATUS_FILTERS.find(s => key.includes(s));
    if (match) acc[match] = (acc[match] ?? 0) + 1;
    return acc;
  }, {});

  const filtered = items.filter(i => {
    if (activeStatus && !i.caseStatus?.toLowerCase().includes(activeStatus)) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      i.cnrNumber.toLowerCase().includes(q) ||
      i.petitioner?.toLowerCase().includes(q) ||
      i.respondent?.toLowerCase().includes(q) ||
      i.courtName?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5 animate-fade-up">
      <SectionHeader
        title="Watchlist"
        sub="All cases you are tracking."
        right={
          <button onClick={() => setShowModal(true)} className="btn-primary gap-1.5">
            <Plus className="w-4 h-4" /> Add case
          </button>
        }
      />

      {/* Search */}
      {items.length > 0 && (
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400 pointer-events-none" />
          <input
            className="input pl-10"
            placeholder="Search by title, CNR, court…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      )}

      {/* Status filter chips */}
      {items.length > 0 && (
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-0.5">
          {/* All chip */}
          <button
            onClick={() => setActiveStatus(null)}
            className="shrink-0 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12.5px] font-medium transition-all duration-150 border"
            style={
              activeStatus === null
                ? { background: 'var(--c-ink-900)', color: '#fff', borderColor: 'var(--c-ink-900)' }
                : { background: 'var(--c-bg)', color: 'var(--c-ink-600)', borderColor: 'var(--c-ink-200)' }
            }
          >
            All <span className="opacity-60 font-normal">{items.length}</span>
          </button>

          {STATUS_FILTERS.filter(s => (counts[s] ?? 0) > 0 || s === 'lost').map(s => (
            <button
              key={s}
              onClick={() => setActiveStatus(activeStatus === s ? null : s)}
              className="shrink-0 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12.5px] font-medium transition-all duration-150 border"
              style={
                activeStatus === s
                  ? { background: 'var(--c-ink-900)', color: '#fff', borderColor: 'var(--c-ink-900)' }
                  : { background: 'var(--c-bg)', color: 'var(--c-ink-600)', borderColor: 'var(--c-ink-200)' }
              }
            >
              <span
                className="w-[7px] h-[7px] rounded-full shrink-0"
                style={{ background: DOT[s] }}
              />
              {s.charAt(0).toUpperCase() + s.slice(1)}
              <span className="opacity-60 font-normal">{counts[s] ?? 0}</span>
            </button>
          ))}
        </div>
      )}

      {/* Content */}
      {isLoading ? (
        <div className="card px-5 py-12 text-center text-ink-500 text-[14px]">Loading…</div>
      ) : items.length === 0 ? (
        <div className="card px-5 py-16 text-center">
          <p className="text-ink-500 text-[14px] mb-4">No cases on your watchlist yet.</p>
          <button onClick={() => setShowModal(true)} className="btn-primary">
            <Plus className="w-4 h-4" /> Add your first case
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card px-5 py-12 text-center text-ink-500 text-[14px]">
          No cases match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {filtered.map(c => <CaseCard key={c.cnrNumber} item={c} />)}
        </div>
      )}

      {showModal && <AddCaseModal onClose={() => setShowModal(false)} />}
    </div>
  );
}
