import { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Menu, ChevronRight } from 'lucide-react';
import { SearchBar } from '../common/SearchBar';
import { NotificationDropdown } from './NotificationDropdown';
import { ProfileDropdown } from './ProfileDropdown';
import { navItems } from './Sidebar';

export function Navbar({ onOpenMobileMenu }) {
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();

  const currentNav = navItems.find((item) => item.path === location.pathname);
  const currentLabel = currentNav ? currentNav.label : 'Overview';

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
          placeholder="Search orders, artisans, materials..."
          className="hidden w-64 md:block lg:w-72"
        />
        <NotificationDropdown />
        <div className="h-6 w-px bg-gray-200" />
        <ProfileDropdown />
      </div>
    </header>
  );
}
