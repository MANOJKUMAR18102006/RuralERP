import { useState, useRef, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell } from 'lucide-react';
import api from '../../services/api';

export function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const ref = useRef(null);
  const { t } = useTranslation();

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await api.get('/notifications');
      setItems(res.data.notifications || []);
    } catch {
      // Ignore if unauthenticated
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = items.filter((n) => !n.isRead).length;

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      // Ignore
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative rounded-lg p-2 text-charcoal-light transition-colors hover:bg-beige-100 hover:text-charcoal"
        aria-label={t('common.notifications')}
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-white" />
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 rounded-xl border border-gray-200 bg-white shadow-lg">
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
            <span className="text-sm font-semibold text-charcoal">{t('common.notifications')}</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="text-xs font-medium text-forest-700 hover:text-forest-800"
              >
                {t('common.markAllRead')}
              </button>
            )}
          </div>
          <div className="max-h-72 divide-y divide-gray-100 overflow-y-auto">
            {items.length === 0 ? (
              <p className="px-4 py-6 text-center text-xs text-charcoal-muted">
                {t('common.noNotifications')}
              </p>
            ) : (
              items.map((item) => (
                <div
                  key={item._id}
                  className={`px-4 py-3 transition-colors hover:bg-beige-50 ${
                    !item.isRead ? 'bg-forest-50/40' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-charcoal">{item.title}</p>
                    <span className="text-[11px] text-charcoal-muted">
                      {new Date(item.createdAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-charcoal-muted">{item.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
