import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Settings, User } from 'lucide-react';
import { useAuth, ROLE_LABELS } from '../../context/AuthContext';

export function ProfileDropdown() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2.5 rounded-lg p-1.5 text-left transition-colors hover:bg-beige-100"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-forest-800 text-xs font-semibold text-white">
          {user?.name
            ? user.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()
            : 'U'}
        </div>
        <div className="hidden sm:block">
          <p className="text-sm font-medium leading-none text-charcoal">{user?.name || 'User'}</p>
          <p className="mt-0.5 text-[11px] text-charcoal-muted">
            {ROLE_LABELS[user?.role] || user?.role || 'Member'}
          </p>
        </div>
        <ChevronDown className="hidden h-4 w-4 text-charcoal-muted sm:block" />
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-gray-200 bg-white py-1.5 shadow-lg">
          <div className="border-b border-gray-100 px-4 py-2.5">
            <p className="text-sm font-semibold text-charcoal">{user?.name}</p>
            <p className="truncate text-xs text-charcoal-muted">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              navigate('/profile');
            }}
            className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-charcoal-light hover:bg-beige-50 hover:text-charcoal"
          >
            <User className="h-4 w-4" />
            Profile
          </button>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              navigate('/settings');
            }}
            className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-charcoal-light hover:bg-beige-50 hover:text-charcoal"
          >
            <Settings className="h-4 w-4" />
            Settings
          </button>
          <div className="my-1 border-t border-gray-100" />
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}
