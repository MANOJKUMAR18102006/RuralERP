import { ArrowDownRight, ArrowUpRight, AlertCircle } from 'lucide-react';

export function StatCard({ title, value, change, trend = 'up', subtitle, icon: Icon }) {
  const trendStyles = {
    up: 'bg-forest-50 text-forest-700',
    down: 'bg-emerald-50 text-emerald-700',
    alert: 'bg-amber-50 text-amber-800',
  };

  return (
    <div className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-card transition-shadow hover:shadow-card-hover">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-charcoal-muted">{title}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-charcoal">{value}</p>
        </div>
        {Icon && (
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-beige-100 text-forest-700">
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      <div className="mt-4 flex items-center gap-2">
        <span
          className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium ${
            trendStyles[trend] || trendStyles.up
          }`}
        >
          {trend === 'up' && <ArrowUpRight className="h-3.5 w-3.5" />}
          {trend === 'down' && <ArrowDownRight className="h-3.5 w-3.5" />}
          {trend === 'alert' && <AlertCircle className="h-3.5 w-3.5" />}
          {change}
        </span>
        {subtitle && <span className="text-xs text-charcoal-muted">{subtitle}</span>}
      </div>
    </div>
  );
}
