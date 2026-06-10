export function SectionHeader({
  title, sub, right,
}: { title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <div className="flex items-end justify-between mb-4 gap-3">
      <div>
        <h2 className="section-title">{title}</h2>
        {sub && <p className="text-[13px] text-ink-500 mt-1">{sub}</p>}
      </div>
      {right}
    </div>
  );
}
