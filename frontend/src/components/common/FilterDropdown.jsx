import { Filter } from 'lucide-react';

export function FilterDropdown({ value, onChange, options = [], label = 'Filter', className = '' }) {
  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <Filter className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-charcoal-muted" />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        className="appearance-none rounded-lg border border-gray-200 bg-white py-2 pl-8 pr-8 text-sm text-charcoal focus:border-forest-600 focus:outline-none focus:ring-1 focus:ring-forest-600"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
