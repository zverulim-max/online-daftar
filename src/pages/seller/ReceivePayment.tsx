import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { CustomerSelector } from '../../components/features/CustomerSelector';
import { Customer } from '../../types';
import { formatCurrency } from '../../utils/formatCurrency';
import { useAuth } from '../../hooks/useAuth';
import { useQarz } from '../../store/qarzStore';
import { getLocale } from '../../utils/locale';
import { useLanguage } from '../../hooks/useLanguage';

export function ReceivePayment() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { state, addPayment } = useQarz();
  const { t } = useLanguage();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const customerId = (location.state as any)?.customerId as string | undefined;
    if (!customerId) return;
    const found = state.customers.find((c) => c.id === customerId);
    if (found) setCustomer(found);
  }, [location.state, state.customers]);

  useEffect(() => {
    if (!customer) return;
    setCategoryId((prev) => (prev ? prev : customer.categoryId ?? ''));
  }, [customer]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!customer || !amount) return;
    setIsSubmitting(true);

    const rawAmount = parseInt(amount.replace(/\D/g, '') || '0');
    const cappedAmount = Math.min(rawAmount, Math.max(0, customer.totalDebt || 0));

    if (cappedAmount <= 0) {
      setIsSubmitting(false);
      return;
    }

    await addPayment({
      customerId: customer.id,
      amount: cappedAmount,
      categoryId: categoryId || undefined
    });

    setIsSubmitting(false);
    setShowSuccess(true);
    setTimeout(() => {
      navigate('/seller/home');
    }, 500);
  };

  const rawAmount = useMemo(() => parseInt(amount.replace(/\D/g, '') || '0'), [amount]);
  const effectiveAmount = useMemo(() => {
    if (!customer) return rawAmount;
    return Math.min(rawAmount, Math.max(0, customer.totalDebt || 0));
  }, [customer, rawAmount]);
  const remainingDebt = (customer?.totalDebt || 0) - effectiveAmount;
  const canFullPay = Boolean(customer && (customer.totalDebt || 0) > 0);
  const canSubmit = Boolean(customer && user && categoryId && effectiveAmount > 0 && (customer?.totalDebt || 0) > 0);
  if (showSuccess) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6 animate-in zoom-in duration-300">
          <CheckCircle size={40} />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          {t("To'lov qabul qilindi!")}
        </h2>
        <p className="text-gray-500">{t('Mijoz hisobi yangilandi.')}</p>
      </div>);

  }
  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center mb-6">
        <button
          onClick={() => navigate(-1)}
          className="mr-4 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">

          <ArrowLeft size={24} className="text-gray-600 dark:text-gray-300" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {t("To'lov Qabul Qilish")}
        </h1>
      </div>

      <Card className="p-6 md:p-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          <CustomerSelector
            onSelect={setCustomer}
            selectedCustomer={customer} />

          <div className="w-full">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              {t("Kategoriya (ko'cha/mahalla)")}
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="block w-full rounded-xl border border-gray-200 bg-white dark:bg-gray-800 dark:border-gray-700 text-gray-900 dark:text-white focus:border-blue-500 focus:ring-blue-500 focus:ring-2 focus:ring-opacity-20 py-2.5 px-4"
            >
              <option value="">{t('Tanlang...')}</option>
              {state.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>


          {customer &&
          <div className="grid grid-cols-2 gap-4">
              <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-xl border border-red-100 dark:border-red-800">
                <p className="text-xs text-red-600 dark:text-red-400 font-medium uppercase">
                  {t('Joriy Qarz')}
                </p>
                <p className="text-xl font-bold text-red-700 dark:text-red-300 mt-1">
                  {formatCurrency(customer.totalDebt)}
                </p>
              </div>
              <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-xl border border-green-100 dark:border-green-800">
                <p className="text-xs text-green-600 dark:text-green-400 font-medium uppercase">
                  {t('Qoladigan Qarz')}
                </p>
                <p className="text-xl font-bold text-green-700 dark:text-green-300 mt-1">
                  {formatCurrency(Math.max(0, remainingDebt))}
                </p>
              </div>
            </div>
          }

          <div className="space-y-4">
            <Input
              label={t("To'lov summasi")}
              type="text"
              inputMode="numeric"
              placeholder={t("0 so'm")}
              value={amount}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '');
                setAmount(val ? parseInt(val).toLocaleString(getLocale()) : '');
              }}
              className="text-lg font-bold text-green-600" />

            <div className="flex items-center justify-between gap-3">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={!canFullPay}
                onClick={() => {
                  if (!customer) return;
                  const debt = Math.max(0, customer.totalDebt || 0);
                  setAmount(debt ? debt.toLocaleString(getLocale()) : '');
                }}
              >
                {t("To'liq yopish")}
              </Button>

              {customer && rawAmount > 0 && effectiveAmount !== rawAmount && (
                <div className="text-xs text-gray-500">
                  {t('Maksimal:')} <span className="font-semibold">{formatCurrency(customer.totalDebt)}</span>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4">
            <Button
              type="submit"
              fullWidth
              size="lg"
              variant="primary"
              className="bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 shadow-green-500/30"
              disabled={!canSubmit}
              isLoading={isSubmitting}>

              {t("To'lovni Tasdiqlash")}
            </Button>
          </div>
        </form>
      </Card>
    </div>);

}

