import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, Wallet, Search, ArrowRight } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { useAuth } from '../../hooks/useAuth';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';
import { getLocale } from '../../utils/locale';
import { api } from '../../api/client';
import type { DebtRecord } from '../../types';
import { useLanguage } from '../../hooks/useLanguage';
export function SellerHome() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [recent, setRecent] = useState<DebtRecord[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!user) return;
      try {
        const page = await api.records.list({ sellerId: user.id, page: 0, size: 3, sort: 'date,desc' });
        if (!cancelled) setRecent(page.content.slice(0, 3));
      } catch {
        if (!cancelled) setRecent([]);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const formatTime = (dateString: string) => {
    const d = new Date(dateString);
    return d.toLocaleTimeString(getLocale(), { hour: '2-digit', minute: '2-digit' });
  };
  const actions = [
  {
    title: t("Qarz Qo'shish"),
    description: t('Yangi qarz yozish'),
    icon: PlusCircle,
    color: 'bg-blue-500',
    path: '/seller/add-debt',
    gradient: 'from-blue-500 to-blue-600'
  },
  {
    title: t("To'lov Qabul Qilish"),
    description: t("Qarzni so'ndirish"),
    icon: Wallet,
    color: 'bg-green-500',
    path: '/seller/receive-payment',
    gradient: 'from-green-500 to-green-600'
  },
  {
    title: t('Mijoz qidirish'),
    description: t("Qarzdorlar ro'yxati"),
    icon: Search,
    color: 'bg-purple-500',
    path: '/seller/search',
    gradient: 'from-purple-500 to-purple-600'
  }];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {t('Assalomu alaykum, {{name}}', { name: user?.name.split(' ')[0] ?? '' })}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          {t("Bugun savdolar barakali bo'lsin!")}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {actions.map((action) =>
        <Card
          key={action.title}
          hoverable
          onClick={() => navigate(action.path)}
          className="group relative overflow-hidden border-0 shadow-lg">

            <div
            className={`absolute inset-0 bg-gradient-to-br ${action.gradient} opacity-10 group-hover:opacity-15 transition-opacity`} />

            <div className="p-6 flex flex-col items-center text-center space-y-4 relative z-10">
              <div
              className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${action.gradient} flex items-center justify-center text-white shadow-lg transform group-hover:scale-110 transition-transform duration-300`}>

                <action.icon size={32} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  {action.title}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {action.description}
                </p>
              </div>
              <div className="w-8 h-8 rounded-full bg-gray-50 dark:bg-gray-700 flex items-center justify-center text-gray-400 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                <ArrowRight size={16} />
              </div>
            </div>
          </Card>
        )}
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
          {t('Oxirgi amaliyotlar')}
        </h2>
        <Card className="divide-y divide-gray-100 dark:divide-gray-700">
          {recent.length === 0 ? (
            <div className="p-4 text-gray-500">{t("Hali amaliyot yo'q.")}</div>
          ) : (
            recent.map((r) => {
              const isDebt = r.type === 'debt';
              return (
                <div
                  key={r.id}
                  onClick={() => navigate(`/customer/${r.customerId}`)}
                  className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        isDebt ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'
                      }`}
                    >
                      {isDebt ? <PlusCircle size={20} /> : <Wallet size={20} />}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{r.customerName}</p>
                      <p className="text-xs text-gray-500">
                        {formatDate(r.date)}, {formatTime(r.date)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold ${isDebt ? 'text-red-600' : 'text-green-600'}`}>
                      {isDebt ? '+' : '-'}{formatCurrency(r.amount)}
                    </p>
                    <p className="text-xs text-gray-400">{isDebt ? t('Qarz') : t("To'lov")}</p>
                  </div>
                </div>
              );
            })
          )}
        </Card>
      </div>
    </div>);

}
