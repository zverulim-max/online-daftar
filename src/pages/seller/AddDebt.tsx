import { useEffect, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { CustomerSelector } from '../../components/features/CustomerSelector';
import { Customer } from '../../types';
import { formatCurrency } from '../../utils/formatCurrency';
import { useQarz } from '../../store/qarzStore';
import { getLocale } from '../../utils/locale';
import { useLanguage } from '../../hooks/useLanguage';

export function AddDebt() {
  const navigate = useNavigate();
  const location = useLocation();
  const { state, addDebt } = useQarz();
  const { t } = useLanguage();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    const numericAmount = parseInt(amount.replace(/\D/g, '') || '0');
    if (numericAmount <= 0) {
      setIsSubmitting(false);
      return;
    }

    await addDebt({
      customerId: customer.id,
      amount: numericAmount,
      note: note.trim() ? note.trim() : undefined,
      categoryId: categoryId || undefined
    });

    setIsSubmitting(false);
    navigate('/seller/home');
  };
  const numericAmount = parseInt(amount.replace(/\D/g, '') || '0');
  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center mb-6">
        <button
          onClick={() => navigate(-1)}
          className="mr-4 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">

          <ArrowLeft size={24} className="text-gray-600 dark:text-gray-300" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {t("Qarz Qo'shish")}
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
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800">
              <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">
                {t('Joriy qarz miqdori:')}
              </p>
              <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                {formatCurrency(customer.totalDebt)}
              </p>
            </div>
          }

          <div className="space-y-4">
            <Input
              label={t('Qarz summasi')}
              type="text"
              inputMode="numeric"
              placeholder={t("0 so'm")}
              value={amount}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '');
                setAmount(val ? parseInt(val).toLocaleString(getLocale()) : '');
              }}
              className="text-lg font-bold" />


            {numericAmount > 0 &&
            <div className="flex justify-between text-sm text-gray-500 px-1">
                <span>{t('Yangi umumiy qarz:')}</span>
                <span className="font-bold text-gray-900 dark:text-white">
                  {formatCurrency((customer?.totalDebt || 0) + numericAmount)}
                </span>
              </div>
            }

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                {t('Izoh (ixtiyoriy)')}
              </label>
              <textarea
                rows={3}
                className="block w-full rounded-xl border-gray-200 bg-white dark:bg-gray-800 dark:border-gray-700 text-gray-900 dark:text-white focus:border-blue-500 focus:ring-blue-500 focus:ring-2 focus:ring-opacity-20 p-3"
                placeholder={t('Nima olganligi haqida...')}
                value={note}
                onChange={(e) => setNote(e.target.value)} />

            </div>
          </div>

          <div className="pt-4">
            <Button
              type="submit"
              fullWidth
              size="lg"
              disabled={!customer || !amount || !categoryId}
              isLoading={isSubmitting}>

              <Save className="w-5 h-5 mr-2" />
              {t('Saqlash')}
            </Button>
          </div>
        </form>
      </Card>
    </div>);

}

