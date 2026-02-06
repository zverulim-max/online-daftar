import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, PlusCircle, Search, User, UserPlus, Wallet } from 'lucide-react';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';
import { getLocale } from '../../utils/locale';
import { useQarz } from '../../store/qarzStore';
import type { DebtRecord } from '../../types';
import { useLanguage } from '../../hooks/useLanguage';

function formatTime(dateString: string): string {
  const d = new Date(dateString);
  return d.toLocaleTimeString(getLocale(), { hour: '2-digit', minute: '2-digit' });
}

export function SearchCustomer() {
  const navigate = useNavigate();
  const { state, listCustomerRecords } = useQarz();
  const { t } = useLanguage();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'debtors'>('all');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'active' | 'risky' | 'clean'>('all');
  const [debtMin, setDebtMin] = useState('');
  const [debtMax, setDebtMax] = useState('');
  const [activityRange, setActivityRange] = useState<'all' | '7d' | '30d'>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [historyCustomerId, setHistoryCustomerId] = useState<string | null>(null);
  const [historyRecords, setHistoryRecords] = useState<DebtRecord[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);

  const filtered = useMemo(() => {
    const min = parseInt(debtMin.replace(/\D/g, '') || '0');
    const max = parseInt(debtMax.replace(/\D/g, '') || '0');
    const now = Date.now();
    const activityMs = activityRange === '7d' ? 7 * 24 * 60 * 60 * 1000 : activityRange === '30d' ? 30 * 24 * 60 * 60 * 1000 : 0;

    return state.customers.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.phone.includes(search);
      const matchesFilter = filter === 'all' ? true : c.totalDebt > 0;
      const matchesCategory = selectedCategoryId ? c.categoryId === selectedCategoryId : true;
      const matchesStatus = selectedStatus === 'all' ? true : c.status === selectedStatus;
      const matchesDebtMin = debtMin ? c.totalDebt >= min : true;
      const matchesDebtMax = debtMax ? c.totalDebt <= max : true;
      const matchesActivity =
        activityMs > 0
          ? now - new Date(c.lastPurchaseDate).getTime() <= activityMs
          : true;

      return (
        matchesSearch &&
        matchesFilter &&
        matchesCategory &&
        matchesStatus &&
        matchesDebtMin &&
        matchesDebtMax &&
        matchesActivity
      );
    });
  }, [state.customers, search, filter, selectedCategoryId, selectedStatus, debtMin, debtMax, activityRange]);

  const categoriesById = useMemo(() => {
    return state.categories.reduce<Record<string, string>>((acc, c) => {
      acc[c.id] = c.name;
      return acc;
    }, {});
  }, [state.categories]);

  const historyCustomer = useMemo(() => {
    if (!historyCustomerId) return undefined;
    return state.customers.find((c) => c.id === historyCustomerId);
  }, [historyCustomerId, state.customers]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!historyCustomerId) {
        setHistoryRecords([]);
        return;
      }

      setIsHistoryLoading(true);
      try {
        const records = await listCustomerRecords(historyCustomerId);
        if (!cancelled) setHistoryRecords(records);
      } catch {
        if (!cancelled) setHistoryRecords([]);
      } finally {
        if (!cancelled) setIsHistoryLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [historyCustomerId, listCustomerRecords]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {t('Mijozlar Bazasi')}
        </h1>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => navigate('/seller/add-customer')}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-colors bg-blue-600 text-white hover:bg-blue-700 inline-flex items-center"
          >
            <UserPlus size={16} className="mr-2" />
            {t('Yangi mijoz')}
          </button>
          <button
            onClick={() => navigate('/seller/categories')}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-colors bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700 dark:hover:bg-gray-700"
          >
            {t('Kategoriyalar')}
          </button>
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === 'all' ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900' : 'bg-white text-gray-600 dark:bg-gray-800 dark:text-gray-400'}`}
          >
            {t('Barchasi')}
          </button>
          <button
            onClick={() => setFilter('debtors')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === 'debtors' ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900' : 'bg-white text-gray-600 dark:bg-gray-800 dark:text-gray-400'}`}
          >

            {t('Qarzdorlar')}
          </button>
        </div>
      </div>

      <div className="sticky top-20 z-20 bg-gray-50 dark:bg-gray-900 pb-2">
        <Input
          placeholder={t('Ism yoki telefon raqam orqali qidirish...')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          icon={<Search size={20} />}
          className="shadow-sm" />

        <div className="mt-3">
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className="w-full md:w-auto px-4 py-2 rounded-lg text-sm font-medium transition-colors bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700 dark:hover:bg-gray-700"
          >
            {t('Filtrlar')}
          </button>
        </div>

        {showFilters && (
          <div className="mt-3 grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="w-full">
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">
                {t('Kategoriya')}
              </label>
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

            <div className="w-full">
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">
                {t('Status')}
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as any)}
                className="block w-full rounded-xl border border-gray-200 bg-white dark:bg-gray-800 dark:border-gray-700 text-gray-900 dark:text-white focus:border-blue-500 focus:ring-blue-500 focus:ring-2 focus:ring-opacity-20 py-2.5 px-4"
              >
                <option value="all">{t('Barchasi')}</option>
                <option value="clean">{t('Yashil (toza)')}</option>
                <option value="active">{t('Sariq (faol)')}</option>
                <option value="risky">{t('Qizil (xavfli)')}</option>
              </select>
            </div>

            <div className="w-full">
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">
                {t('Qarz min')}
              </label>
              <input
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={debtMin}
                onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, '');
                  setDebtMin(v ? parseInt(v).toLocaleString(getLocale()) : '');
                }}
                className="block w-full rounded-xl border border-gray-200 bg-white dark:bg-gray-800 dark:border-gray-700 text-gray-900 dark:text-white focus:border-blue-500 focus:ring-blue-500 focus:ring-2 focus:ring-opacity-20 py-2.5 px-4"
              />
            </div>

            <div className="w-full">
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">
                {t('Oxirgi faol')}
              </label>
              <select
                value={activityRange}
                onChange={(e) => setActivityRange(e.target.value as any)}
                className="block w-full rounded-xl border border-gray-200 bg-white dark:bg-gray-800 dark:border-gray-700 text-gray-900 dark:text-white focus:border-blue-500 focus:ring-blue-500 focus:ring-2 focus:ring-opacity-20 py-2.5 px-4"
              >
                <option value="all">{t('Hammasi')}</option>
                <option value="7d">{t('7 kun')}</option>
                <option value="30d">{t('30 kun')}</option>
              </select>
            </div>

            <div className="w-full md:col-span-2">
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">
                {t('Qarz max')}
              </label>
              <input
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={debtMax}
                onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, '');
                  setDebtMax(v ? parseInt(v).toLocaleString(getLocale()) : '');
                }}
                className="block w-full rounded-xl border border-gray-200 bg-white dark:bg-gray-800 dark:border-gray-700 text-gray-900 dark:text-white focus:border-blue-500 focus:ring-blue-500 focus:ring-2 focus:ring-opacity-20 py-2.5 px-4"
              />
            </div>

            <div className="w-full md:col-span-2 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategoryId('');
                  setSelectedStatus('all');
                  setDebtMin('');
                  setDebtMax('');
                  setActivityRange('all');
                }}
                className="w-full px-4 py-2 rounded-lg text-sm font-medium transition-colors bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700 dark:hover:bg-gray-700"
              >
                {t('Tozalash')}
              </button>
              <button
                type="button"
                onClick={() => setShowFilters(false)}
                className="w-full px-4 py-2 rounded-lg text-sm font-medium transition-colors bg-gray-900 text-white hover:bg-black dark:bg-white dark:text-gray-900"
              >
                {t('Yopish')}
              </button>
            </div>
          </div>
        )}

      </div>

      <div className="grid gap-4">
        {filtered.map((customer) =>
        <Card
          key={customer.id}
          onClick={() => {
            navigate(`/customer/${customer.id}`);
          }}
          className="p-4 flex items-center justify-between hover:shadow-md transition-shadow cursor-pointer">

            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-500 dark:text-gray-400">
                <User size={24} />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white">
                  {customer.name}
                </h3>
                <p className="text-sm text-gray-500">{customer.phone}</p>
                {customer.categoryId && categoriesById[customer.categoryId] && (
                  <p className="text-xs text-gray-400 mt-0.5">{categoriesById[customer.categoryId]}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div
                className={`font-bold ${customer.totalDebt > 0 ? 'text-red-600' : 'text-green-600'}`}>

                  {formatCurrency(customer.totalDebt)}
                </div>
                <div className="mt-1">
                  {customer.totalDebt > 1000000 ?
                <Badge variant="danger">{t('Katta qarz')}</Badge> :
                customer.totalDebt > 0 ?
                <Badge variant="warning">{t('Qarzdor')}</Badge> :

                <Badge variant="success">{t('Toza')}</Badge>
                }
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setHistoryCustomerId(customer.id);
                  }}
                  className="w-9 h-9 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 inline-flex items-center justify-center dark:bg-gray-800 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-700"
                  aria-label={t("Tarixni ko'rish")}
                  title={t('Tarix')}
                >
                  <Eye size={18} />
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate('/seller/add-debt', { state: { customerId: customer.id } });
                  }}
                  className="w-9 h-9 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 inline-flex items-center justify-center dark:bg-gray-800 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-700"
                  aria-label={t("Qarz qo'shish")}
                  title={t("Qarz qo'shish")}
                >
                  <PlusCircle size={18} />
                </button>

                <button
                  type="button"
                  disabled={customer.totalDebt <= 0}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate('/seller/receive-payment', { state: { customerId: customer.id } });
                  }}
                  className="w-9 h-9 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 inline-flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed dark:bg-gray-800 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-700"
                  aria-label={t("To'lov olish")}
                  title={customer.totalDebt <= 0 ? t("Qarz yo'q") : t("To'lov olish")}
                >
                  <Wallet size={18} />
                </button>
              </div>
            </div>
          </Card>
        )}

        {filtered.length === 0 &&
        <div className="text-center py-12 text-gray-500">{t('Mijoz topilmadi')}</div>
        }
      </div>

      {historyCustomerId && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setHistoryCustomerId(null)}
        >
          <div
            className="w-full max-w-2xl bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 flex items-start justify-between gap-4 border-b border-gray-100 dark:border-gray-800">
              <div>
                <div className="text-sm text-gray-500">{t('Tarix')}</div>
                <div className="text-lg font-bold text-gray-900 dark:text-white">
                  {historyCustomer?.name ?? t('Mijoz')}
                </div>
                <div className="text-xs text-gray-500">{historyCustomer?.phone}</div>
              </div>

              <button
                type="button"
                onClick={() => setHistoryCustomerId(null)}
                className="px-3 py-2 rounded-lg text-sm font-medium bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200"
              >
                {t('Yopish')}
              </button>
            </div>

            <div className="max-h-[70vh] overflow-auto">
              {isHistoryLoading ? (
                <div className="p-6 text-gray-500">{t('Yuklanmoqda...')}</div>
              ) : historyRecords.length === 0 ? (
                <div className="p-6 text-gray-500">{t("Hali yozuv yo'q.")}</div>
              ) : (
                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  {historyRecords.map((r) => {
                    const isDebt = r.type === 'debt';
                    return (
                      <div key={r.id} className="p-5 flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <div className="font-semibold text-gray-900 dark:text-white">
                              {isDebt ? t("Qarz qo'shildi") : t("To'lov qabul qilindi")}
                            </div>
                            <span className="text-xs text-gray-500">
                              {formatDate(r.date)}, {formatTime(r.date)}
                            </span>
                          </div>
                          <div className="text-xs text-gray-500 mt-1">{t('Sotuvchi: {{name}}', { name: r.sellerName })}</div>
                          {r.note && <div className="text-xs text-gray-400 mt-1">{r.note}</div>}
                        </div>

                        <div className={`font-bold ${isDebt ? 'text-red-600' : 'text-green-600'}`}>
                          {isDebt ? '+' : '-'}{formatCurrency(r.amount)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>);

}
