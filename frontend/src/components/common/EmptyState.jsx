import { Inbox } from 'lucide-react';

export function EmptyState({ title = 'No data available', description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-beige-100 text-forest-700">
        <Inbox className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-charcoal">{title}</h3>
      {description && <p className="mt-1 max-w-md text-sm text-charcoal-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
