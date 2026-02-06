import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, PieChart, AlertCircle } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { useQarz } from '../../store/qarzStore';
import { useAuth } from '../../hooks/useAuth';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';
import { api } from '../../api/client';
import type { Customer } from '../../types';
import { useLanguage } from '../../hooks/useLanguage';

function monthInputValue(d: Date): string {
  const y = d.getFullYear();
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  return `${y}-${m}`;
}

export function Reports() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { state } = useQarz();
  const { t } = useLanguage();

  const [monthValue, setMonthValue] = useState(() => monthInputValue(new Date()));
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [overdueDays, setOverdueDays] = useState<'30' | '60' | '90'>('30');

  const categoriesById = useMemo(() => {
    return state.categories.reduce<Record<string, string>>((acc, c) => {
      acc[c.id] = c.name;
      return acc;
    }, {});
  }, [state.categories]);

  const [isLoading, setIsLoading] = useState(false);
  const [monthlyDebt, setMonthlyDebt] = useState(0);
  const [monthlyPayment, setMonthlyPayment] = useState(0);
  const [remainingDebt, setRemainingDebt] = useState(0);
  const [overdueList, setOverdueList] = useState<Customer[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      try {
        const res = await api.reports.sellerMonthly({
          month: monthValue,
          categoryId: selectedCategoryId || undefined,
          overdueDays
        });
        if (cancelled) return;
        setMonthlyDebt(res.monthlyDebt);
        setMonthlyPayment(res.monthlyPayment);
        setRemainingDebt(res.remainingDebt);
        setOverdueList(res.overdueList);
      } catch {
        if (!cancelled) {
          setMonthlyDebt(0);
          setMonthlyPayment(0);
          setRemainingDebt(0);
          setOverdueList([]);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [monthValue, overdueDays, selectedCategoryId]);

  const statusBadge = (status: 'active' | 'risky' | 'clean') => {
    if (status === 'clean') {
      return {
        label: t('Yashil'),
        className: 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300'
      };
    }
    if (status === 'active') {
      return {
        label: t('Sariq'),
        className: 'bg-yellow-50 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
      };
    }
    return {
      label: t('Qizil'),
      className: 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300'
    };
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center">
          <button
            onClick={() => navigate(-1)}
            className="mr-4 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
          >
            <ArrowLeft size={24} className="text-gray-600 dark:text-gray-300" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('Hisobot')}</h1>
            <div className="text-sm text-gray-500">{user?.name}</div>
            {isLoading && <div className="text-xs text-gray-400 mt-1">{t('Yuklanmoqda...')}</div>}
          </div>
        </div>
      </div>

      <Card className="p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">{t('Oy')}</label>
            <input
              type="month"
              value={monthValue}
              onChange={(e) => setMonthValue(e.target.value)}
              className="block w-full rounded-xl border border-gray-200 bg-white dark:bg-gray-800 dark:border-gray-700 text-gray-900 dark:text-white focus:border-blue-500 focus:ring-blue-500 focus:ring-2 focus:ring-opacity-20 py-2.5 px-4"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">{t('Kategoriya')}</label>
            <select
              value={selectedCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
              className="block w-full rounded-xl border border-gray-200 bg-white dark:bg-gray-800 dark:border-gray-700 text-gray-900 dark:text-white focus:border-blue-500 focus:ring-blue-500 focus:ring-2 focus:ring-opacity-20 py-2.5 px-4"
            >
              <option value="">{t('Barchasi')}</option>
              {state.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">{t('Kechikkan')}</label>
            <select
              value={overdueDays}
              onChange={(e) => setOverdueDays(e.target.value as '30' | '60' | '90')}
              className="block w-full rounded-xl border border-gray-200 bg-white dark:bg-gray-800 dark:border-gray-700 text-gray-900 dark:text-white focus:border-blue-500 focus:ring-blue-500 focus:ring-2 focus:ring-opacity-20 py-2.5 px-4"
            >
              <option value="30">{t('30 kun')}</option>
              <option value="60">{t('60 kun')}</option>
              <option value="90">{t('90 kun')}</option>
            </select>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div className="text-xs text-gray-500">{t('Berilgan qarz')}</div>
            <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
              <PieChart size={18} />
            </div>
          </div>
          <div className="mt-2 text-lg font-bold text-gray-900 dark:text-white">{formatCurrency(monthlyDebt)}</div>
          <div className="text-[11px] text-gray-400 mt-1">{t('Tanlangan oy')}</div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div className="text-xs text-gray-500">{t('Tushum')}</div>
            <div className="w-8 h-8 rounded-lg bg-green-50 text-green-600 flex items-center justify-center">
              <PieChart size={18} />
            </div>
          </div>
          <div className="mt-2 text-lg font-bold text-gray-900 dark:text-white">{formatCurrency(monthlyPayment)}</div>
          <div className="text-[11px] text-gray-400 mt-1">{t('Tanlangan oy')}</div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div className="text-xs text-gray-500">{t('Ostatka')}</div>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <PieChart size={18} />
            </div>
          </div>
          <div className="mt-2 text-lg font-bold text-gray-900 dark:text-white">{formatCurrency(remainingDebt)}</div>
          <div className="text-[11px] text-gray-400 mt-1">{t('Qolgan umumiy qarz')}</div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div className="text-xs text-gray-500">{t('Kechikkanlar')}</div>
            <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
              <AlertCircle size={18} />
            </div>
          </div>
          <div className="mt-2 text-lg font-bold text-gray-900 dark:text-white">{overdueList.length}</div>
          <div className="text-[11px] text-gray-400 mt-1">{t('{{count}} kun+', { count: overdueDays })}</div>
        </Card>
      </div>

      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">{t('Kechikkan qarzdorlar')}</h2>
          <div className="text-sm text-gray-500">{t('{{count}} ta', { count: overdueList.length })}</div>
        </div>

        {overdueList.length === 0 ? (
          <div className="text-gray-500">{t("Hozircha kechikkan qarzdor yo'q.")}</div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {overdueList.slice(0, 20).map((c) => (
              <div
                key={c.id}
                onClick={() => navigate(`/customer/${c.id}`)}
                className="py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <div className="font-medium text-gray-900 dark:text-white">{c.name}</div>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${statusBadge(c.status).className}`}
                    >
                      {statusBadge(c.status).label}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    {c.categoryId && categoriesById[c.categoryId] ? categoriesById[c.categoryId] : t("Kategoriya yo'q")} - {t('Oxirgi: {{date}}', { date: formatDate(c.lastPurchaseDate) })}
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-bold text-red-600">{formatCurrency(c.totalDebt)}</div>
                  <div className="text-[11px] text-gray-400">{t('Qarz')}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {overdueList.length > 20 && (
          <div className="mt-4 text-sm text-gray-500">{t('Yana {{count}} ta mijoz bor...', { count: overdueList.length - 20 })}</div>
        )}
      </Card>
    </div>
  );
}
