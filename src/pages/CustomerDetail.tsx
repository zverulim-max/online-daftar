import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, PlusCircle, Wallet, User as UserIcon } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { useAuth } from '../hooks/useAuth';
import { useQarz } from '../store/qarzStore';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import { getLocale } from '../utils/locale';
import { api } from '../api/client';
import type { DebtRecord } from '../types';
import { useLanguage } from '../hooks/useLanguage';

function formatTime(dateString: string): string {
  const d = new Date(dateString);
  return d.toLocaleTimeString(getLocale(), { hour: '2-digit', minute: '2-digit' });
}

export function CustomerDetail() {
  const navigate = useNavigate();
  const params = useParams();
  const { user } = useAuth();
  const { t } = useLanguage();
  const { getCustomer, upsertCustomer, listCustomerRecords } = useQarz();
  const [records, setRecords] = useState<DebtRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const customer = useMemo(() => {
    const id = params.id;
    if (!id) return undefined;
    return getCustomer(id);
  }, [getCustomer, params.id]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const id = params.id;
      if (!id) return;
      setIsLoading(true);
      try {
        const [freshCustomer, freshRecords] = await Promise.all([api.customers.get(id), listCustomerRecords(id)]);
        if (cancelled) return;
        upsertCustomer(freshCustomer);
        setRecords(freshRecords);
      } catch {
        if (!cancelled) setRecords([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [listCustomerRecords, params.id, upsertCustomer]);

  const history = useMemo(() => records, [records]);

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center">
          <button
            onClick={() => navigate(-1)}
            className="mr-4 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
          >
            <ArrowLeft size={24} className="text-gray-600 dark:text-gray-300" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('Mijoz')}</h1>
        </div>
        <Card className="p-6">
          <div className="text-gray-500">{t('Yuklanmoqda...')}</div>
        </Card>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center">
          <button
            onClick={() => navigate(-1)}
            className="mr-4 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
          >
            <ArrowLeft size={24} className="text-gray-600 dark:text-gray-300" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('Mijoz')}</h1>
        </div>
        <Card className="p-6">
          <div className="text-gray-500">{t('Mijoz topilmadi.')}</div>
        </Card>
      </div>
    );
  }

  const riskBadge =
    customer.totalDebt >= 1000000 ? (
      <Badge variant="danger">{t('Katta qarz')}</Badge>
    ) : customer.totalDebt > 0 ? (
      <Badge variant="warning">{t('Qarzdor')}</Badge>
    ) : (
      <Badge variant="success">{t('Toza')}</Badge>
    );

  const canManage = user?.role === 'seller';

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
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{customer.name}</h1>
            <div className="text-sm text-gray-500">{customer.phone}</div>
          </div>
        </div>

        <div className="flex items-center gap-2">{riskBadge}</div>
      </div>

      <Card className="p-6">
        <div className="flex items-start justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-500 dark:text-gray-300">
              <UserIcon size={22} />
            </div>
            <div>
              <div className="text-sm text-gray-500">{t('Joriy qarz')}</div>
              <div className={`text-2xl font-bold ${customer.totalDebt > 0 ? 'text-red-600' : 'text-green-600'}`}>
                {formatCurrency(customer.totalDebt)}
              </div>
              <div className="text-xs text-gray-400 mt-1">{t('Oxirgi sana: {{date}}', { date: formatDate(customer.lastPurchaseDate) })}</div>
            </div>
          </div>

          {canManage && (
            <div className="flex flex-col sm:flex-row gap-2">
              <Button
                variant="secondary"
                onClick={() => navigate('/seller/receive-payment', { state: { customerId: customer.id } })}
              >
                <Wallet className="w-4 h-4 mr-2" />
                {t("To'lov olish")}
              </Button>
              <Button onClick={() => navigate('/seller/add-debt', { state: { customerId: customer.id } })}>
                <PlusCircle className="w-4 h-4 mr-2" />
                {t("Qarz qo'shish")}
              </Button>
            </div>
          )}
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">{t('Tarix')}</h2>
          <div className="text-sm text-gray-500">{t('{{count}} ta yozuv', { count: history.length })}</div>
        </div>

        {history.length === 0 ? (
          <div className="text-gray-500">{t("Hali yozuv yo'q.")}</div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {history.map((r) => {
              const isDebt = r.type === 'debt';
              return (
                <div key={r.id} className="py-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        isDebt ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'
                      }`}
                    >
                      {isDebt ? <PlusCircle size={18} /> : <Wallet size={18} />}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">{isDebt ? t('Qarz') : t("To'lov")}</div>
                      <div className="text-xs text-gray-500">
                        {formatDate(r.date)}, {formatTime(r.date)} - {t('Sotuvchi: {{name}}', { name: r.sellerName })}
                      </div>
                      {r.note && <div className="text-xs text-gray-400 mt-1">{r.note}</div>}
                    </div>
                  </div>

                  <div className={`font-bold ${isDebt ? 'text-red-600' : 'text-green-600'}`}>
                    {isDebt ? '+' : '-'}{formatCurrency(r.amount)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
