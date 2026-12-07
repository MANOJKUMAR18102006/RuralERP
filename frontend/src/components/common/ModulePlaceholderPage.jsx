import { PageHeader } from './PageHeader';
import { PrimaryButton } from './PrimaryButton';

export function ModulePlaceholderPage({
  title,
  subtitle,
  breadcrumb,
  icon: Icon,
  features = [],
  actionLabel = 'Coming in Phase 2',
}) {
  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        subtitle={subtitle}
        breadcrumb={breadcrumb}
        actions={
          <PrimaryButton disabled icon={Icon}>
            {actionLabel}
          </PrimaryButton>
        }
      />

      <div className="rounded-xl border border-gray-200/80 bg-white p-6 shadow-card">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          {Icon && (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-beige-100 text-forest-800">
              <Icon className="h-6 w-6" />
            </div>
          )}
          <div>
            <h2 className="text-base font-semibold text-charcoal">
              {title} Module — Phase 1 Architecture Ready
            </h2>
            <p className="mt-1 text-sm text-charcoal-muted">
              This module route and layout are initialized. Full CRUD operations, backend API
              integration, and role-based workflows will be implemented in upcoming phases.
            </p>
          </div>
        </div>

        {features.length > 0 && (
          <div className="mt-6 border-t border-gray-100 pt-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
              Planned Capabilities
            </h3>
            <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {features.map((feat) => (
                <li
                  key={feat}
                  className="flex items-center gap-2 rounded-lg bg-beige-50 px-3.5 py-2.5 text-sm text-charcoal"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-forest-700" />
                  {feat}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
