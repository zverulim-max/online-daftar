import { Bell, Search } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';
export function TopBar() {
  const { user } = useAuth();
  const { t } = useLanguage();
  return (
    <header className="h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4 md:px-8 sticky top-0 z-30">
      <div className="md:hidden font-bold text-lg text-gray-900 dark:text-white">
        {t('Online Qarz Daftar')}
      </div>

      <div className="hidden md:flex flex-1 max-w-md">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder={t('Qidirish...')}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-700 border-none focus:ring-2 focus:ring-blue-500 text-sm" />

        </div>
      </div>

      <div className="flex items-center space-x-4">
        <button className="relative p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors">
          <Bell size={20} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-gray-800"></span>
        </button>

        <div className="hidden md:flex items-center space-x-3 pl-4 border-l border-gray-200 dark:border-gray-700">
          <div className="text-right hidden lg:block">
            <div className="text-sm font-medium text-gray-900 dark:text-white">
              {user?.name}
            </div>
            <div className="text-xs text-gray-500 capitalize">
              {user?.role === 'seller' ? t('Sotuvchi') : t('Magazin Egasi')}
            </div>
          </div>
          <img
            src={user?.avatar}
            alt={user?.name}
            className="w-9 h-9 rounded-full border border-gray-200 dark:border-gray-700 object-cover" />

        </div>
      </div>
    </header>);

}
