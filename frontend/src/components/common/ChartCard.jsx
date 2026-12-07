export function ChartCard({ title, subtitle, action, children, className = '' }) {
  return (
    <div className={`rounded-xl border border-gray-200/80 bg-white p-5 shadow-card ${className}`}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-charcoal">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs text-charcoal-muted">{subtitle}</p>}
        </div>
        {action && <div>{action}</div>}
      </div>
      <div>{children}</div>
    </div>
  );
}
