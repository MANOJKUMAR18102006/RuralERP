export function PageHeader({ title, subtitle, actions, breadcrumb }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        {breadcrumb && (
          <p className="mb-1 text-xs font-medium uppercase tracking-wider text-charcoal-muted">
            {breadcrumb}
          </p>
        )}
        <h1 className="text-2xl font-semibold tracking-tight text-charcoal">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-charcoal-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}
