import { Home, Users, User, LogOut, PieChart, Package, KeyRound } from 'lucide-react';
import { useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';

export function DesktopSidebar() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  if (!user) return null;
  const isSeller = user.role === 'seller';
  const sellerLinks = [
    {
      path: '/seller/home',
      icon: Home,
      label: t('Asosiy')
    },
    {
      path: '/seller/reports',
      icon: PieChart,
      label: t('Hisobot')
    },
    {
      path: '/seller/stock',
      icon: Package,
      label: t('Tovar/Rashot')
    },
    {
      path: '/seller/search',
      icon: Users,
      label: t('Mijozlar')
    },
    {
      path: '/profile',
      icon: User,
      label: t('Profil')
    }];

  const ownerLinks = [
  {
    path: '/owner/accounts',
    icon: KeyRound,
    label: t('Hisoblar')
  },
  {
    path: '/profile',
    icon: User,
    label: t('Profil')
  }];

  const links = isSeller ? sellerLinks : ownerLinks;
  return (
    <div className="hidden md:flex flex-col w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 h-screen fixed left-0 top-0 z-40">
      <div className="p-6">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold">
            Q
          </div>
          <span className="text-xl font-bold text-gray-900 dark:text-white">
            {t('Qarz Daftar')}
          </span>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${isActive ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-medium' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50'}`}>

              <Icon size={20} />
              <span>{link.label}</span>
            </Link>);

        })}
      </nav>

      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={logout}
          className="flex items-center space-x-3 px-4 py-3 w-full rounded-xl text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors">

          <LogOut size={20} />
          <span>{t('Chiqish')}</span>
        </button>
      </div>
    </div>);

}
