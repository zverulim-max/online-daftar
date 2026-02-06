import { useMemo, useState, type FormEvent } from 'react';
import { UserPlus, Trash2, KeyRound } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../hooks/useAuth';
import { formatDate } from '../../utils/formatDate';
import { useLanguage } from '../../hooks/useLanguage';

export function OwnerAccounts() {
  const { user, sellerAccounts, createSellerAccount, removeSellerAccount } = useAuth();
  const { t } = useLanguage();

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canCreate = phone.trim() && password.trim();

  const sorted = useMemo(() => {
    return sellerAccounts
      .slice()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [sellerAccounts]);

  const onCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!canCreate) return;

    setIsSubmitting(true);
    try {
      await createSellerAccount({ phone, password, name: name.trim() ? name : undefined });
      setPhone('');
      setPassword('');
      setName('');
    } catch {
      setError(t("Hisob yaratib bo'lmadi. Telefon allaqachon mavjud bo'lishi mumkin."));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (user?.role !== 'owner') {
    return <div className="text-gray-500">{t("Ruxsat yo'q.")}</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t("Admin: Do'kon egalari")}</h1>
        <div className="text-sm text-gray-500">{t('Login/parol yaratish va boshqarish')}</div>
      </div>

      <Card className="p-6">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">{t('Yangi hisob yaratish')}</h2>
        <form onSubmit={onCreate} className="space-y-4">
          <Input
            label={t('Telefon (login)')}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+998 90 123 45 67"
          />
          <Input
            label={t('Parol')}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="123456"
            type="password"
          />
          <Input
            label={t('Ism (ixtiyoriy)')}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("Do'kon egasi")}
          />

          {error && <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm font-medium">{error}</div>}

          <Button type="submit" disabled={!canCreate} isLoading={isSubmitting}>
            <UserPlus className="w-5 h-5 mr-2" />
            {t('Hisob yaratish')}
          </Button>
        </form>

        <div className="mt-4 text-xs text-gray-500">
          {t('Yaratilgan hisoblar "pending" bo\'ladi. Do\'kon egasi /register orqali ism kiritib aktivatsiya qiladi.')}
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">{t('Hisoblar')}</h2>
          <div className="text-sm text-gray-500">{t('{{count}} ta', { count: sorted.length })}</div>
        </div>

        {sorted.length === 0 ? (
          <div className="text-gray-500">{t("Hozircha hisob yo'q.")}</div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {sorted.map((acc) => (
              <div key={acc.id} className="py-4 flex items-start justify-between gap-4">
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">{acc.name || t('Ism berilmagan')}</div>
                  <div className="text-xs text-gray-500">{t('Login: {{phone}}', { phone: acc.phone })}</div>
                  <div className="text-xs text-gray-400">{t('Yaratilgan: {{date}}', { date: formatDate(acc.createdAt) })}</div>
                  <div className="mt-1 inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200 capitalize">
                    {acc.status === 'pending' ? t('Kutilmoqda') : t('Faol')}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      void navigator.clipboard?.writeText(acc.phone);
                    }}
                  >
                    <KeyRound className="w-4 h-4 mr-2" />
                    {t('Loginni nusxa')}
                  </Button>

                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => removeSellerAccount(acc.id)}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    {t("O'chirish")}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
