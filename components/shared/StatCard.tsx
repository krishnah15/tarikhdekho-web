import { LucideIcon } from 'lucide-react';

interface Props {
  icon: LucideIcon;
  label: string;
  value: string | number;
  sub?: string;
}

export function StatCard({ icon: Icon, label, value, sub }: Props) {
  return (
    <div className="card px-5 py-4 hover:border-ink-300 transition-colors">
      <div className="flex items-center gap-2 meta-label">
        <Icon className="w-3.5 h-3.5" strokeWidth={1.7} />
        <span>{label}</span>
      </div>
      <div className="mt-2 font-display text-[24px] sm:text-[28px] font-semibold text-ink-900 leading-none tracking-tight tabular-nums">
        {value}
      </div>
      {sub && <div className="text-[12px] text-ink-500 mt-1.5 truncate">{sub}</div>}
    </div>
  );
}
