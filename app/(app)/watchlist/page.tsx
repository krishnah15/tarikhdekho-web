'use client';
import { useState } from 'react';
import { Plus, X, Search } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { CaseCard }      from '@/components/shared/CaseCard';
import { SectionHeader } from '@/components/shared/SectionHeader';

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
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch]       = useState('');

  const { data, isLoading } = useQuery({ queryKey: ['watchlist'], queryFn: api.getWatchlist });
  const items = data?.items ?? [];

  const filtered = items.filter(i => {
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
    <div className="space-y-6 animate-fade-up">
      <SectionHeader
        title="Watchlist"
        sub={`${items.length} case${items.length !== 1 ? 's' : ''} tracked`}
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
            placeholder="Search by CNR, party name, or court…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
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
