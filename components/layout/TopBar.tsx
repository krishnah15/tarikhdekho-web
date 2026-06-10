'use client';
import { Bell, Search } from 'lucide-react';

export function TopBar({ title, sub }: { title: string; sub?: string }) {
  return (
    <header className="sticky top-0 z-20 bg-paper border-b border-ink-100 px-4 sm:px-8 lg:px-10 h-14 flex items-center justify-between gap-4">
      <div className="hidden md:block">
        <h1 className="font-display font-semibold text-[18px] text-ink-900 tracking-tight">{title}</h1>
        {sub && <p className="text-[12px] text-ink-500 mt-0.5">{sub}</p>}
      </div>
      {/* Mobile: brand */}
      <div className="md:hidden">
        <span className="font-brand font-semibold text-[17px] text-ink-900">tarikhDekho</span>
      </div>
      {/* Actions */}
      <div className="flex items-center gap-1 ml-auto">
        <button className="btn-ghost p-2"><Search className="w-4 h-4" /></button>
        <button className="btn-ghost p-2 relative">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-dot-ongoing" />
        </button>
      </div>
    </header>
  );
}
