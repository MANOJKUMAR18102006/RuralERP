import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Boxes,
  Truck,
  Factory,
  ShieldCheck,
  Users,
  CalendarCheck,
  Wallet,
  Sparkles,
  BarChart3,
  Settings,
  UserCog,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  Leaf,
  X,
} from 'lucide-react';

export const navItems = [
  { label: 'Overview', path: '/', icon: LayoutDashboard, roles: ['CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR', 'INVENTORY_MANAGER', 'ARTISAN', 'ACCOUNTANT'] },
  { label: 'Orders', path: '/orders', icon: ShoppingBag, roles: ['CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR', 'ACCOUNTANT'] },
  { label: 'Customers', path: '/customers', icon: Users, roles: ['CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR', 'ACCOUNTANT'] },
  { label: 'Products', path: '/products', icon: Package, roles: ['CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR'] },
  { label: 'Inventory', path: '/inventory', icon: Boxes, roles: ['CLUSTER_ADMIN', 'INVENTORY_MANAGER', 'PRODUCTION_SUPERVISOR'] },
  { label: 'Procurement', path: '/procurement', icon: Truck, roles: ['CLUSTER_ADMIN', 'INVENTORY_MANAGER'] },
  { label: 'Suppliers', path: '/suppliers', icon: Truck, roles: ['CLUSTER_ADMIN', 'INVENTORY_MANAGER'] },
  { label: 'Production', path: '/production', icon: Factory, roles: ['CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR'] },
  { label: 'Quality Control', path: '/quality', icon: ShieldCheck, roles: ['CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR'] },
  { label: 'Artisans', path: '/artisans', icon: Users, roles: ['CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR'] },
  { label: 'My Workspace', path: '/artisan-dashboard', icon: LayoutDashboard, roles: ['ARTISAN'] },
  { label: 'Attendance', path: '/attendance', icon: CalendarCheck, roles: ['CLUSTER_ADMIN', 'PRODUCTION_SUPERVISOR'] },
  { label: 'Finance', path: '/finance', icon: Wallet, roles: ['CLUSTER_ADMIN', 'ACCOUNTANT'] },
  { label: 'AI Intelligence', path: '/ai', icon: Sparkles, roles: ['CLUSTER_ADMIN'] },
  { label: 'Reports', path: '/reports', icon: BarChart3, roles: ['CLUSTER_ADMIN', 'ACCOUNTANT', 'PRODUCTION_SUPERVISOR', 'INVENTORY_MANAGER'] },
  { label: 'Audit Logs', path: '/audit-logs', icon: ClipboardList, roles: ['CLUSTER_ADMIN'] },
  { label: 'User Management', path: '/users', icon: UserCog, roles: ['CLUSTER_ADMIN'] },
  { label: 'Settings', path: '/settings', icon: Settings, roles: ['CLUSTER_ADMIN'] },
];

export function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const { user } = useAuth();
  const { t } = useTranslation();
  const visibleNavItems = navItems.filter((item) => !item.roles || item.roles.includes(user?.role));
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-gray-200 bg-white transition-all duration-200 ${
          collapsed ? 'w-20' : 'w-64'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-gray-100 px-4">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-forest-800 text-white">
              <Leaf className="h-5 w-5" />
            </div>
            {!collapsed && (
              <div className="truncate">
                <span className="block text-base font-bold tracking-tight text-forest-900">
                  RuralERP
                </span>
                <span className="block truncate text-[10px] font-medium uppercase tracking-wider text-charcoal-muted">
                  Manufacturing ERP
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden rounded-lg p-1.5 text-charcoal-muted transition-colors hover:bg-beige-100 hover:text-charcoal lg:inline-flex"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-charcoal-muted hover:bg-beige-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Main Navigation">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={onCloseMobile}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-forest-800 text-white shadow-sm'
                      : 'text-charcoal-light hover:bg-beige-100 hover:text-forest-900'
                  } ${collapsed ? 'justify-center px-2' : ''}`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{t(`nav.${item.label}`, item.label)}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer */}
        {!collapsed && (
          <div className="border-t border-gray-100 p-4">
            <div className="rounded-lg bg-beige-100/80 p-3">
              <p className="text-xs font-semibold text-forest-900">Kutch Craft Cluster</p>
              <p className="mt-0.5 text-[11px] text-charcoal-muted">Phase 1 • Active Workspace</p>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
