import { useEffect, useMemo, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { formatCurrency } from '../../utils/formatCurrency';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { api } from '../../api/client';
import { useLanguage } from '../../hooks/useLanguage';

type SellerRow = {
  id: string;
  name: string;
  debtsAdded: number;
  paymentsReceived: number;
  totalAmountAdded: number;
  totalPaymentsReceived?: number;
};

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0]?.[0] ?? '';
  const second = parts.length > 1 ? parts[1]?.[0] ?? '' : parts[0]?.[1] ?? '';
  return `${first}${second}`.toUpperCase();
}

function toIso(d: Date): string {
  return d.toISOString();
}

export function SellerActivity() {
  const { t } = useLanguage();
  const [isLoading, setIsLoading] = useState(true);
  const [sellers, setSellers] = useState<SellerRow[]>([]);

  const range = useMemo(() => {
    const to = new Date();
    const from = new Date();
    from.setDate(to.getDate() - 30);
    return { from: toIso(from), to: toIso(to) };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      try {
        const res = await api.reports.ownerSellers(range);
        if (!cancelled) setSellers(res);
      } catch {
        if (!cancelled) setSellers([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [range]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('Sotuvchilar Faoliyati')}</h1>

      {isLoading && <div className="text-gray-500">{t('Yuklanmoqda...')}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sellers.map((seller) => {
          const efficiency =
            seller.debtsAdded > 0 ? Math.round((seller.paymentsReceived / seller.debtsAdded) * 100) : 100;
          const safeEfficiency = Math.max(0, Math.min(100, efficiency));

          return (
            <Card key={seller.id} className="p-6">
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 flex items-center justify-center font-bold">
                  {initials(seller.name)}
                </div>

                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">{seller.name}</h3>
                  <p className="text-gray-500">{t('Sotuvchi')}</p>
                </div>
                <div className="ml-auto">
                  <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center font-bold text-blue-600 dark:text-blue-400">
                    {safeEfficiency}%
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/20">
                  <div className="flex items-center text-red-600 mb-2">
                    <TrendingUp size={16} className="mr-2" />
                    <span className="text-sm font-medium">{t("Qarz qo'shdi")}</span>
                  </div>
                  <p className="text-xl font-bold text-gray-900 dark:text-white">
                    {formatCurrency(seller.totalAmountAdded)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{t('{{count}} ta', { count: seller.debtsAdded })}</p>
                </div>

                <div className="p-4 rounded-xl bg-green-50 dark:bg-green-900/10 border border-green-100 dark:border-green-900/20">
                  <div className="flex items-center text-green-600 mb-2">
                    <TrendingDown size={16} className="mr-2" />
                    <span className="text-sm font-medium">{t("To'lov oldi")}</span>
                  </div>
                  <p className="text-xl font-bold text-gray-900 dark:text-white">
                    {formatCurrency(seller.totalPaymentsReceived ?? 0)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{t('{{count}} ta', { count: seller.paymentsReceived })}</p>
                </div>
              </div>
            </Card>
          );
        })}

        {!isLoading && sellers.length === 0 && <div className="text-gray-500">{t('Sotuvchi topilmadi.')}</div>}
      </div>
    </div>
  );
}
