

interface StatCardProps {
  label: string;
  value: string | number;
  highlight?: boolean;
}

export function StatCard({ label, value, highlight }: StatCardProps) {
  return (
    <div 
      className="p-4 brutalist-border bg-surface flex flex-col justify-between"
      style={{
        boxShadow: highlight ? '4px 4px 0 var(--neon-green)' : '4px 4px 0 var(--border)',
        borderColor: highlight ? 'var(--neon-green)' : 'var(--border)'
      }}
    >
      <div className="text-xs uppercase font-bold tracking-wider text-gray-400 mb-2">
        {label}
      </div>
      <div className="mono-digits text-2xl font-bold" style={{ color: highlight ? 'var(--neon-green)' : 'var(--text)' }}>
        {value}
      </div>
    </div>
  );
}
