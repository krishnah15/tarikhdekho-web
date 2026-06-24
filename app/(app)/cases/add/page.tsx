'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, AlertCircle, CheckCircle2, Loader2, Plus } from 'lucide-react';
import { api } from '@/lib/api';
import { tsToString } from '@/types/api';
import type { CaseDoc } from '@/types/api';

const SAMPLES = ['GJAH030015182025', 'GJAH030015182024', 'DLCT010023452023'];

export default function AddCasePage() {
  const router = useRouter();
  const qc     = useQueryClient();

  const [cnr,     setCnr]     = useState('');
  const [loading, setLoading] = useState(false);
  const [adding,  setAdding]  = useState(false);
  const [error,   setError]   = useState('');
  const [preview, setPreview] = useState<CaseDoc | null>(null);

  const { data: watchlist } = useQuery({ queryKey: ['watchlist'], queryFn: api.getWatchlist });
  const alreadyAdded = preview
    ? watchlist?.items.some(i => i.cnrNumber === preview.cnrNumber)
    : false;

  async function lookup(e?: React.FormEvent) {
    e?.preventDefault();
    const val = cnr.trim().toUpperCase().replace(/\s+/g, '');
    if (!val) return setError('Enter a CNR number to look up.');
    setError(''); setPreview(null); setLoading(true);
    try {
      const res = await api.lookupCase(val);
      setPreview(res.case);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lookup failed');
    } finally {
      setLoading(false);
    }
  }

  async function addToWatchlist() {
    if (!preview) return;
    setAdding(true);
    try {
      await api.addToWatchlist(preview.cnrNumber);
      qc.invalidateQueries({ queryKey: ['watchlist'] });
      router.push(`/cases/${preview.cnrNumber}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add case');
      setAdding(false);
    }
  }

  const caseTitle = preview?.petitioner && preview?.respondent
    ? `${preview.petitioner} v. ${preview.respondent}`
    : preview?.cnrNumber ?? '';

  return (
    <div className="space-y-8 animate-fade-up">

      {/* Hero */}
      <section>
        <p className="text-[12px] tracking-[0.18em] uppercase font-semibold text-ink-500 mb-2">
          CNR LOOKUP
        </p>
        <h2 className="font-display font-semibold text-ink-900 leading-tight tracking-tight max-w-2xl"
            style={{ fontSize: 'clamp(26px, 4vw, 36px)' }}>
          Add a case to your watchlist.
        </h2>
        <p className="mt-3 text-ink-500 text-[15px] max-w-xl leading-relaxed">
          Type the 16-character CNR number from eCourts. We'll fetch the latest hearing,
          stage, parties, and acts directly.
        </p>

        <form onSubmit={lookup} className="mt-6 flex flex-col sm:flex-row gap-2 max-w-2xl">
          <div className="relative flex-1">
            <Search className="w-[18px] h-[18px] text-ink-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.7} />
            <input
              value={cnr}
              onChange={e => setCnr(e.target.value.toUpperCase())}
              placeholder="E.G. GJAH030015182025"
              className="input pl-11 font-mono tracking-wider"
              autoFocus
              spellCheck={false}
            />
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading
              ? <Loader2 className="w-[18px] h-[18px] animate-spin" />
              : <Search className="w-[18px] h-[18px]" />}
            {loading ? 'Looking up…' : 'Lookup'}
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-[12px] text-ink-500">Try:</span>
          {SAMPLES.map(s => (
            <button
              key={s}
              type="button"
              onClick={() => setCnr(s)}
              className="text-[12px] font-mono px-2.5 py-1 rounded-full border border-ink-200 text-ink-600 hover:border-ink-400 transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      </section>

      {/* Error */}
      {error && (
        <div className="card px-4 py-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-ink-700 mt-0.5 shrink-0" strokeWidth={1.6} />
          <div>
            <p className="font-semibold text-ink-900">Lookup failed</p>
            <p className="text-[13px] text-ink-600 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Preview card */}
      {preview && (
        <section className="card overflow-hidden">
          <div className="px-6 py-6 border-b border-ink-200">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-accent-600 mt-1 shrink-0" strokeWidth={1.7} />
              <div className="flex-1 min-w-0">
                <p className="text-[12px] uppercase tracking-[0.16em] font-semibold text-ink-500">Match found</p>
                <h3 className="mt-1.5 font-display font-semibold text-[22px] sm:text-[26px] text-ink-900 leading-tight tracking-tight">
                  {caseTitle}
                </h3>
                <div className="mt-2.5 flex flex-wrap items-center gap-3">
                  <span className="status">
                    <span className="status-dot" style={{ background: 'var(--c-dot-ongoing)' }} />
                    {preview.status}
                  </span>
                  {preview.caseType && (
                    <span className="text-[13px] text-ink-500">{preview.caseType}</span>
                  )}
                </div>
                <p className="mt-2 text-[12px] font-mono text-ink-400">{preview.cnrNumber}</p>
              </div>
            </div>
          </div>

          <div className="px-6 py-6 grid sm:grid-cols-2 gap-x-8 gap-y-5">
            <Field label="Court">{preview.courtName ?? '—'}</Field>
            <Field label="Case type">{preview.caseType ?? '—'}</Field>
            <Field label="Next hearing" highlight>
              {preview.nextHearingDate
                ? tsToString(preview.nextHearingDate, 'DD MMM YYYY')
                : 'Not scheduled'}
            </Field>
            <Field label="Status">{preview.status}</Field>
            <Field label="Petitioner">{preview.petitioner ?? '—'}</Field>
            <Field label="Respondent">{preview.respondent ?? '—'}</Field>
          </div>

          <div className="px-6 py-4 border-t border-ink-200 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <p className="text-[13px] text-ink-500">
              {alreadyAdded
                ? 'This case is already in your watchlist.'
                : 'Add to your watchlist to track hearings and updates.'}
            </p>
            <div className="flex gap-2">
              {alreadyAdded ? (
                <button
                  onClick={() => router.push(`/cases/${preview.cnrNumber}`)}
                  className="btn-primary"
                >
                  Open case
                </button>
              ) : (
                <button onClick={addToWatchlist} disabled={adding} className="btn-primary">
                  {adding
                    ? <Loader2 className="w-[18px] h-[18px] animate-spin" />
                    : <Plus className="w-[18px] h-[18px]" />}
                  {adding ? 'Adding…' : 'Add to watchlist'}
                </button>
              )}
            </div>
          </div>
        </section>
      )}

    </div>
  );
}

function Field({
  label, children, highlight,
}: {
  label: string; children: React.ReactNode; highlight?: boolean;
}) {
  return (
    <div>
      <p className="meta-label">{label}</p>
      <div className={`mt-1 text-[15px] leading-relaxed ${highlight ? 'text-ink-900 font-semibold' : 'text-ink-800'}`}>
        {children}
      </div>
    </div>
  );
}
