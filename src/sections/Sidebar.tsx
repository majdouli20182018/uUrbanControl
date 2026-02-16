import { useTranslation } from 'react-i18next';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import {
  LayoutDashboard,
  FileWarning,
  Map,
  Route,
  Users,
  BarChart3,
  FileText,
  Settings,
  Bell,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Shield
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useInfraction } from '@/contexts/InfractionContext';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

interface NavItem {
  path: string;
  label: string;
  icon: React.ElementType;
  roles?: string[];
  badge?: number;
}

export function Sidebar({ isCollapsed, onToggle }: SidebarProps) {
  const { t } = useTranslation();
  const { user, logout, hasRole } = useAuth();
  const { unreadCount } = useInfraction();
  const location = useLocation();

  const navItems: NavItem[] = [
    { path: '/', label: t('common.dashboard'), icon: LayoutDashboard },
    { path: '/infractions', label: t('common.infractions'), icon: FileWarning },
    { path: '/carte', label: t('common.map'), icon: Map },
    { path: '/tournees', label: t('common.tournees'), icon: Route },
    { path: '/utilisateurs', label: t('common.users'), icon: Users, roles: ['super_admin', 'admin', 'chef_service'] },
    { path: '/statistiques', label: t('common.statistics'), icon: BarChart3 },
    { path: '/rapports', label: t('common.reports'), icon: FileText },
  ];

  const filteredNavItems = navItems.filter(item => {
    if (!item.roles) return true;
    return item.roles.some(role => hasRole([role as any]));
  });

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-screen bg-slate-900 text-white transition-all duration-300',
        isCollapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-700 px-4">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-emerald-400" />
            <span className="text-sm font-bold">Urbanisme</span>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          className="text-slate-400 hover:text-white hover:bg-slate-800"
        >
          {isCollapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-2">
        {filteredNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);
          
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white',
                isCollapsed && 'justify-center px-2'
              )}
              title={isCollapsed ? item.label : undefined}
            >
              <Icon className="h-5 w-5 flex-shrink-0" />
              {!isCollapsed && (
                <span className="flex-1 truncate">{item.label}</span>
              )}
              {!isCollapsed && item.badge !== undefined && item.badge > 0 && (
                <Badge variant="secondary" className="ml-auto bg-red-500 text-white">
                  {item.badge}
                </Badge>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User section */}
      <div className="border-t border-slate-700 p-2">
        {/* Notifications */}
        <NavLink
          to="/notifications"
          className={cn(
            'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
            location.pathname === '/notifications'
              ? 'bg-emerald-600 text-white'
              : 'text-slate-300 hover:bg-slate-800 hover:text-white',
            isCollapsed && 'justify-center px-2'
          )}
          title={isCollapsed ? t('common.notifications') : undefined}
        >
          <div className="relative">
            <Bell className="h-5 w-5 flex-shrink-0" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold">
                {unreadCount}
              </span>
            )}
          </div>
          {!isCollapsed && (
            <>
              <span className="flex-1">{t('common.notifications')}</span>
              {unreadCount > 0 && (
                <Badge variant="secondary" className="bg-red-500 text-white">
                  {unreadCount}
                </Badge>
              )}
            </>
          )}
        </NavLink>

        {/* Settings */}
        <NavLink
          to="/parametres"
          className={cn(
            'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
            location.pathname === '/parametres'
              ? 'bg-emerald-600 text-white'
              : 'text-slate-300 hover:bg-slate-800 hover:text-white',
            isCollapsed && 'justify-center px-2'
          )}
          title={isCollapsed ? t('common.settings') : undefined}
        >
          <Settings className="h-5 w-5 flex-shrink-0" />
          {!isCollapsed && <span>{t('common.settings')}</span>}
        </NavLink>

        {/* User info & Logout */}
        <div className={cn('mt-2 border-t border-slate-700 pt-2', isCollapsed && 'text-center')}>
          {!isCollapsed && user && (
            <div className="mb-2 px-3">
              <p className="text-sm font-medium text-white">{user.prenom} {user.nom}</p>
              <p className="text-xs text-slate-400">{t(`user.${user.role}`)}</p>
            </div>
          )}
          <Button
            variant="ghost"
            onClick={logout}
            className={cn(
              'w-full justify-start gap-3 text-slate-300 hover:bg-slate-800 hover:text-white',
              isCollapsed && 'justify-center px-2'
            )}
            title={isCollapsed ? t('common.logout') : undefined}
          >
            <LogOut className="h-5 w-5" />
            {!isCollapsed && <span>{t('common.logout')}</span>}
          </Button>
        </div>
      </div>
    </aside>
  );
}
