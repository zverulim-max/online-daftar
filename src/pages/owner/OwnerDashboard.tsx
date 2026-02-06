import { useEffect, useMemo, useState } from 'react';
import { TrendingUp, Users, AlertCircle, DollarSign } from 'lucide-react';
import { StatCard } from '../../components/features/StatCard';
import { Card } from '../../components/ui/Card';
import { formatCurrency } from '../../utils/formatCurrency';
import { api } from '../../api/client';
import { formatDate } from '../../utils/formatDate';
import { getLocale } from '../../utils/locale';
import type { Customer, DebtRecord } from '../../types';
import { useLanguage } from '../../hooks/useLanguage';

function todayYmd(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0]?.[0] ?? '';
  const second = parts.length > 1 ? parts[1]?.[0] ?? '' : parts[0]?.[1] ?? '';
  return `${first}${second}`.toUpperCase();
}

function formatTime(dateString: string): string {
  const d = new Date(dateString);
  return d.toLocaleTimeString(getLocale(), { hour: '2-digit', minute: '2-digit' });
}
export function OwnerDashboard() {
  const { t } = useLanguage();
  const [isLoading, setIsLoading] = useState(true);
  const [totalOutstandingDebt, setTotalOutstandingDebt] = useState(0);
  const [todayPayments, setTodayPayments] = useState(0);
  const [debtorsCount, setDebtorsCount] = useState(0);
  const [averageDebt, setAverageDebt] = useState(0);
  const [recentPayments, setRecentPayments] = useState<DebtRecord[]>([]);
  const [topDebtors, setTopDebtors] = useState<Customer[]>([]);

  const date = useMemo(() => todayYmd(), []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      try {
        const res = await api.reports.ownerDashboard({ date });
        if (cancelled) return;
        setTotalOutstandingDebt(res.totalOutstandingDebt);
        setTodayPayments(res.todayPayments);
        setDebtorsCount(res.debtorsCount);
        setAverageDebt(res.averageDebt);
        setRecentPayments(res.recentPayments ?? []);
        setTopDebtors(res.topDebtors ?? []);
      } catch {
        if (cancelled) return;
        setTotalOutstandingDebt(0);
        setTodayPayments(0);
        setDebtorsCount(0);
        setAverageDebt(0);
        setRecentPayments([]);
        setTopDebtors([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [date]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {t('Boshqaruv Paneli')}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          {t("Do'koningiz moliyaviy holati")}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title={t('Jami Qarzlar')}
          value={formatCurrency(totalOutstandingDebt)}
          trend={isLoading ? '...' : undefined}
          trendUp={false}
          icon={AlertCircle}
          color="orange" />

        <StatCard
          title={t('Bugungi Tushum')}
          value={formatCurrency(todayPayments)}
          trend={isLoading ? '...' : undefined}
          trendUp={true}
          icon={DollarSign}
          color="green" />

        <StatCard
          title={t('Qarzdorlar Soni')}
          value={String(debtorsCount)}
          trend={isLoading ? '...' : undefined}
          trendUp={false}
          icon={Users}
          color="blue" />

        <StatCard
          title={t("O'rtacha Qarz")}
          value={formatCurrency(averageDebt)}
          icon={TrendingUp}
          color="purple" />

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-900 dark:text-white">
              {t("Oxirgi To'lovlar")}
            </h3>
            <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
              {t('Barchasi')}
            </button>
          </div>
          <div className="space-y-4">
            {recentPayments.length === 0 ? (
              <div className="text-gray-500">{t("Hozircha to'lov yo'q.")}</div>
            ) : (
              recentPayments.slice(0, 10).map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded-lg transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-green-100 text-green-600 flex items-center justify-center font-bold text-xs">
                      {initials(r.customerName)}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{r.customerName}</p>
                      <p className="text-xs text-gray-500">
                        {formatDate(r.date)}, {formatTime(r.date)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">+{formatCurrency(r.amount)}</p>
                    <p className="text-xs text-gray-400">{t('Sotuvchi: {{name}}', { name: r.sellerName })}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-900 dark:text-white">
              {t('Eng Katta Qarzdorlar')}
            </h3>
            <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
              {t('Barchasi')}
            </button>
          </div>
          <div className="space-y-4">
            {topDebtors.length === 0 ? (
              <div className="text-gray-500">{t("Hozircha qarzdor yo'q.")}</div>
            ) : (
              topDebtors.slice(0, 10).map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded-lg transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold text-xs">
                      {initials(c.name)}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{c.name}</p>
                      <p className="text-xs text-gray-500">{c.phone}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-red-600">{formatCurrency(c.totalDebt)}</p>
                    <p className="text-xs text-gray-400">{t('Oxirgi: {{date}}', { date: formatDate(c.lastPurchaseDate) })}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>);

}
