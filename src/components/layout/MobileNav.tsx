import { Home, Users, User, PieChart, Package, KeyRound } from 'lucide-react';
import { useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';

type NavLink = {
  path: string;
  icon: any;
  label: string;
};

export function MobileNav() {
  const location = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();
  if (!user) return null;
  const isSeller = user.role === 'seller';
  const sellerLinks: NavLink[] = [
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
      label: t('Tovar')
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

  const ownerLinks: NavLink[] = [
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
    <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 pb-[env(safe-area-inset-bottom)] pt-2 px-4 md:hidden z-50">
      <div className="flex justify-around items-center h-16">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex flex-col items-center justify-center w-full space-y-1 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'}`}>

              <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-medium">{link.label}</span>
            </Link>);

        })}
      </div>
    </div>);

}
