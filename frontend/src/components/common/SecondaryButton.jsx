export function SecondaryButton({
  children,
  onClick,
  type = 'button',
  disabled = false,
  className = '',
  icon: Icon,
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-charcoal shadow-sm transition-colors hover:bg-beige-100 focus:outline-none focus:ring-2 focus:ring-forest-600 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      {Icon && <Icon className="h-4 w-4 text-charcoal-light" />}
      {children}
    </button>
  );
}
