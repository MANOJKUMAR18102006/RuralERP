import { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, ChevronRight, Languages } from 'lucide-react';
import { SearchBar } from '../common/SearchBar';
import { NotificationDropdown } from './NotificationDropdown';
import { ProfileDropdown } from './ProfileDropdown';
import { navItems } from './Sidebar';

export function Navbar({ onOpenMobileMenu }) {
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const { t, i18n } = useTranslation();

  const currentNav = navItems.find((item) => item.path === location.pathname);
  const currentLabel = currentNav ? t(`nav.${currentNav.label}`, currentNav.label) : t('nav.Overview');

  const toggleLanguage = () => {
    const next = i18n.language === 'ta' ? 'en' : 'ta';
    i18n.changeLanguage(next);
    localStorage.setItem('ruralerp_lang', next);
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-gray-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6">
      {/* Left: Mobile menu + Breadcrumb */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-lg p-2 text-charcoal-light hover:bg-beige-100 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav aria-label="Breadcrumb" className="hidden items-center gap-1.5 text-sm sm:flex">
          <Link to="/" className="font-medium text-charcoal-muted hover:text-forest-800">
            RuralERP
          </Link>
          <ChevronRight className="h-4 w-4 text-charcoal-muted" />
          <span className="font-semibold text-charcoal">{currentLabel}</span>
        </nav>
      </div>

      {/* Right: Search, Notifications, Profile */}
      <div className="flex items-center gap-3">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder={t('common.search')}
          className="hidden w-64 md:block lg:w-72"
        />
        <button
          type="button"
          onClick={toggleLanguage}
          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-charcoal hover:bg-beige-100"
          title="Switch Language (English / தமிழ்)"
        >
          <Languages className="h-3.5 w-3.5 text-forest-700" />
          {i18n.language === 'ta' ? 'தமிழ்' : 'EN'}
        </button>
        <NotificationDropdown />
        <div className="h-6 w-px bg-gray-200" />
        <ProfileDropdown />
      </div>
    </header>
  );
}
