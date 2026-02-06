import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, PackagePlus } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../hooks/useAuth';
import { useQarz } from '../../store/qarzStore';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';
import { getLocale } from '../../utils/locale';
import { api } from '../../api/client';
import type { StockEntry } from '../../types';
import { useLanguage } from '../../hooks/useLanguage';

function todayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function isoRangeForDay(ymd: string): { from: string; to: string } {
  return { from: `${ymd}T00:00:00.000Z`, to: `${ymd}T23:59:59.999Z` };
}

export function StockExpenses() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addStockEntry, payStockEntry, listStockEntries } = useQarz();
  const { t } = useLanguage();

  const [selectedDate, setSelectedDate] = useState(() => todayKey());
  const [supplierName, setSupplierName] = useState('');
  const [productName, setProductName] = useState('');
  const [paidAmount, setPaidAmount] = useState('');
  const [invoiceAmount, setInvoiceAmount] = useState('');
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');

  const [entries, setEntries] = useState<StockEntry[]>([]);
  const [dailyPaid, setDailyPaid] = useState(0);
  const [dailyInvoice, setDailyInvoice] = useState(0);
  const [dailyRemaining, setDailyRemaining] = useState(0);
  const [dailyRevenue, setDailyRevenue] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const q = useMemo(() => {
    const s = searchQuery.trim();
    return s ? s : undefined;
  }, [searchQuery]);

  const dayRange = useMemo(() => isoRangeForDay(selectedDate), [selectedDate]);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      const [stockEntries, paymentsPage] = await Promise.all([
        listStockEntries({ date: selectedDate, q }),
        api.records.list({
          type: 'payment',
          sellerId: user?.id,
          from: dayRange.from,
          to: dayRange.to,
          page: 0,
          size: 2000,
          sort: 'date,desc'
        })
      ]);

      setEntries(stockEntries);

      const paid = stockEntries.reduce((sum, e) => sum + (e.paidAmount || 0), 0);
      const inv = stockEntries.reduce((sum, e) => sum + (e.invoiceAmount || 0), 0);
      setDailyPaid(paid);
      setDailyInvoice(inv);
      setDailyRemaining(Math.max(0, inv - paid));

      const revenue = paymentsPage.content.reduce((sum, r) => sum + (r.amount || 0), 0);
      setDailyRevenue(revenue);
    } catch {
      setEntries([]);
      setDailyPaid(0);
      setDailyInvoice(0);
      setDailyRemaining(0);
      setDailyRevenue(0);
    } finally {
      setIsLoading(false);
    }
  }, [dayRange.from, dayRange.to, listStockEntries, q, selectedDate, user?.id]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const paid = parseInt(paidAmount.replace(/\D/g, '') || '0');
    const inv = parseInt(invoiceAmount.replace(/\D/g, '') || '0');
    const supplier = supplierName.trim();
    const product = productName.trim();

    if (!supplier) return;
    if (paid < 0 || inv < 0) return;

    setIsSubmitting(true);
    try {
      await addStockEntry({
        supplierName: supplier,
        productName: product || undefined,
        blocks: 0,
        paidAmount: paid,
        invoiceAmount: inv,
        note: note.trim() ? note.trim() : undefined,
        date: `${selectedDate}T12:00:00.000Z`
      });

      setSupplierName('');
      setProductName('');
      setPaidAmount('');
      setInvoiceAmount('');
      setNote('');

      await refresh();
    } finally {
      setIsSubmitting(false);
    }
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
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('Tovar / Rashot')}</h1>
            <div className="text-sm text-gray-500">{user?.name}</div>
          </div>
        </div>
      </div>

      <Card className="p-5 space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">{t('Sana')}</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="block w-full rounded-xl border border-gray-200 bg-white dark:bg-gray-800 dark:border-gray-700 text-gray-900 dark:text-white focus:border-blue-500 focus:ring-blue-500 focus:ring-2 focus:ring-opacity-20 py-2.5 px-4"
          />
        </div>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="text-xs text-gray-500">{t("To'landi")}</div>
          <div className="mt-2 text-lg font-bold text-gray-900 dark:text-white">{formatCurrency(dailyPaid)}</div>
          <div className="text-[11px] text-gray-400 mt-1">{t('Tanlangan kun / qidiruv')}</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-gray-500">{t('Jami narx (schet)')}</div>
          <div className="mt-2 text-lg font-bold text-gray-900 dark:text-white">{formatCurrency(dailyInvoice)}</div>
          <div className="text-[11px] text-gray-400 mt-1">{t('Tanlangan kun / qidiruv')}</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-gray-500">{t('Qoldiq')}</div>
          <div className="mt-2 text-lg font-bold text-gray-900 dark:text-white">{formatCurrency(dailyRemaining)}</div>
          <div className="text-[11px] text-gray-400 mt-1">{t("Schet - To'landi")}</div>
        </Card>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="p-4">
          <div className="text-xs text-gray-500">{t('Kunlik tushum')}</div>
          <div className="mt-2 text-lg font-bold text-gray-900 dark:text-white">{formatCurrency(dailyRevenue)}</div>
          <div className="text-[11px] text-gray-400 mt-1">{t("To'lovlar yig'indisi")}</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-gray-500">{t('Qidiruv')}</div>
          <div className="mt-2 text-sm font-semibold text-gray-900 dark:text-white">
            {searchQuery.trim() ? `"${searchQuery.trim()}"` : t("Yo'q")}
          </div>
          <div className="text-[11px] text-gray-400 mt-1">{t("Tanlangan kun bo'yicha")}</div>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">{t("Kirim qo'shish")}</h2>
        <form onSubmit={onSubmit} className="space-y-4">
          <Input
            label={t('Kimdan oldi (ismi)')}
            value={supplierName}
            onChange={(e) => setSupplierName(e.target.value)}
            placeholder={t('Masalan: Akmal aka')}
          />
          <Input
            label={t('Mahsulot nomi')}
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            placeholder={t('Masalan: Un, Ichimlik...')}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label={t("To'langan (UZS)")}
              type="text"
              inputMode="numeric"
              value={paidAmount}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, '');
                setPaidAmount(v ? parseInt(v, 10).toLocaleString(getLocale()) : '');
              }}
              placeholder="0"
            />
            <Input
              label={t('Schet (UZS)')}
              type="text"
              inputMode="numeric"
              value={invoiceAmount}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, '');
                setInvoiceAmount(v ? parseInt(v, 10).toLocaleString(getLocale()) : '');
              }}
              placeholder="0"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              {t('Izoh (ixtiyoriy)')}
            </label>
            <textarea
              rows={3}
              className="block w-full rounded-xl border-gray-200 bg-white dark:bg-gray-800 dark:border-gray-700 text-gray-900 dark:text-white focus:border-blue-500 focus:ring-blue-500 focus:ring-2 focus:ring-opacity-20 p-3"
              placeholder={t('Masalan: yetkazib berish, faktura raqami...')}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <Button type="submit" fullWidth size="lg" isLoading={isSubmitting} disabled={!supplierName.trim()}>
            <PackagePlus className="w-5 h-5 mr-2" />
            {t('Saqlash')}
          </Button>
        </form>
      </Card>

      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">{t('Kirimlar')}</h2>
          <div className="text-sm text-gray-500">{t('{{count}} ta', { count: entries.length })}</div>
        </div>

        <div className="mb-4">
          <Input
            label={t('Qidirish (kimdan / mahsulot)')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('Masalan: akmal / un')}
          />
        </div>

        {isLoading ? (
          <div className="text-gray-500">{t('Yuklanmoqda...')}</div>
        ) : entries.length === 0 ? (
          <div className="text-gray-500">{t("Bu kunda kirim yo'q.")}</div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {entries.map((e) => {
              const invoice = Math.max(0, e.invoiceAmount || 0);
              const paid = Math.max(0, e.paidAmount || 0);
              const remaining = Math.max(0, invoice - paid);

              return (
                <div key={e.id} className="py-4 flex items-start justify-between gap-4">
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      {e.productName?.trim() ? e.productName : t("Mahsulot nomi yo'q")}
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatDate(e.date)} - {t('Kimdan: {{name}}', { name: e.supplierName })}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      {t("Jami: {{invoice}} - To'landi: {{paid}} - Qoldi: {{remaining}}", {
                        invoice: formatCurrency(invoice),
                        paid: formatCurrency(paid),
                        remaining: formatCurrency(remaining)
                      })}
                    </div>
                    {e.note && <div className="text-xs text-gray-400 mt-1">{e.note}</div>}
                  </div>

                  <div className="text-right">
                    <div className="text-sm font-bold text-gray-900 dark:text-white">{formatCurrency(paid)}</div>
                    <div className="text-xs text-gray-400">{t('Schet: {{invoice}}', { invoice: formatCurrency(invoice) })}</div>

                    {remaining > 0 && (
                      <Button
                        type="button"
                        size="sm"
                        className="mt-2"
                        onClick={async () => {
                          const raw = window.prompt(t("Qancha to'laysiz?"), remaining.toString());
                          if (!raw) return;
                          const amount = parseInt(raw.replace(/\D/g, '') || '0', 10);
                          if (!amount) return;
                          await payStockEntry({ entryId: e.id, amount });
                          await refresh();
                        }}
                      >
                        {t("Qoldig'ini to'lash")}
                      </Button>
                    )}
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
