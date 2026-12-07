import { Loader2 } from 'lucide-react';

export function LoadingState({ message = 'Loading data...' }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-gray-200/80 bg-white py-14 text-center shadow-card">
      <Loader2 className="h-7 w-7 animate-spin text-forest-700" />
      <p className="mt-3 text-sm font-medium text-charcoal-muted">{message}</p>
    </div>
  );
}
