import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, UserPlus } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useQarz } from '../../store/qarzStore';
import { ApiError } from '../../api/http';
import { getLocale } from '../../utils/locale';
import { useLanguage } from '../../hooks/useLanguage';

export function AddCustomer() {
  const navigate = useNavigate();
  const { state, addCustomer, addDebt } = useQarz();
  const { t } = useLanguage();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [initialDebt, setInitialDebt] = useState('');
  const [initialDebtNote, setInitialDebtNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const n = name.trim();
    const p = phone.trim();

    if (!n) {
      setError(t("Iltimos, ismni kiriting"));
      return;
    }

    const numericInitialDebt = parseInt(initialDebt.replace(/\D/g, '') || '0');
    if (numericInitialDebt > 0 && !categoryId) {
      setError(t("Qarz yozish uchun kategoriya tanlang"));
      return;
    }

    setIsSubmitting(true);
    try {
      const customer = await addCustomer({
        name: n,
        phone: p || undefined,
        categoryId: categoryId || undefined,
        status: 'active'
      });

      if (numericInitialDebt > 0) {
        await addDebt({
          customerId: customer.id,
          amount: numericInitialDebt,
          note: initialDebtNote.trim() ? initialDebtNote.trim() : undefined,
          categoryId: categoryId
        });
      }

      navigate(`/customer/${customer.id}`);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : t("Xatolik yuz berdi");
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center mb-6">
        <button
          onClick={() => navigate(-1)}
          className="mr-4 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
        >
          <ArrowLeft size={24} className="text-gray-600 dark:text-gray-300" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t("Yangi mijoz qo'shish")}</h1>
      </div>

      <Card className="p-6 md:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label={t('Ism')}
            placeholder={t('Masalan: Alisher Valiyev')}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <Input
            label={t('Telefon raqam (ixtiyoriy)')}
            placeholder="+998 90 123 45 67"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          <div className="w-full">
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {t("Kategoriya (ko'cha/mahalla)")}
              </label>
              <button
                type="button"
                onClick={() => navigate('/seller/categories')}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                {t('Kategoriyalar')}
              </button>
            </div>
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

          <Card className="p-4 bg-gray-50/50 dark:bg-gray-800/50">
            <div className="space-y-4">
              <div className="text-sm font-semibold text-gray-900 dark:text-white">
                {t("Boshlang'ich qarz (ixtiyoriy)")}
              </div>

              <Input
                label={t('Qarz summasi')}
                type="text"
                inputMode="numeric"
                placeholder={t("0 so'm")}
                value={initialDebt}
                onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, '');
                  setInitialDebt(v ? parseInt(v).toLocaleString(getLocale()) : '');
                }}
                className="text-lg font-bold"
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  {t('Izoh (ixtiyoriy)')}
                </label>
                <textarea
                  rows={3}
                  className="block w-full rounded-xl border-gray-200 bg-white dark:bg-gray-800 dark:border-gray-700 text-gray-900 dark:text-white focus:border-blue-500 focus:ring-blue-500 focus:ring-2 focus:ring-opacity-20 p-3"
                  placeholder={t('Nima olganligi haqida...')}
                  value={initialDebtNote}
                  onChange={(e) => setInitialDebtNote(e.target.value)}
                />
              </div>
            </div>
          </Card>

          {error && <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm font-medium">{error}</div>}

          <Button type="submit" fullWidth size="lg" isLoading={isSubmitting}>
            <UserPlus className="w-5 h-5 mr-2" />
            {t('Saqlash')}
          </Button>
        </form>
      </Card>
    </div>
  );
}

