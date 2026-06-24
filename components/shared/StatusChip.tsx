const STATUS_META: Record<string, { label: string; dot: string }> = {
  ongoing:   { label: 'Ongoing',   dot: 'bg-dot-ongoing'   },
  pending:   { label: 'Pending',   dot: 'bg-dot-pending'   },
  adjourned: { label: 'Adjourned', dot: 'bg-dot-adjourned' },
  reserved:  { label: 'Reserved',  dot: 'bg-dot-reserved'  },
  disposed:  { label: 'Disposed',  dot: 'bg-dot-disposed'  },
  won:       { label: 'Won',       dot: 'bg-dot-won'       },
  lost:      { label: 'Lost',      dot: 'bg-dot-lost'      },
};

export function StatusChip({ status }: { status?: string }) {
  const key   = (status ?? '').toLowerCase().trim();
  const entry = Object.entries(STATUS_META).find(([k]) => key.includes(k));
  const meta  = entry?.[1] ?? STATUS_META.pending;
  return (
    <span className="status">
      <span className={`status-dot ${meta.dot}`} />
      {meta.label}
    </span>
  );
}
