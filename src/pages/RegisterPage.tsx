import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Store, Phone, Lock, User as UserIcon } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useLanguage } from '../hooks/useLanguage';

export function RegisterPage() {
  const navigate = useNavigate();
  const { register, isLoading } = useAuth();
  const { t } = useLanguage();

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!phone.trim() || !password.trim() || !name.trim()) {
      setError(t("Iltimos, barcha majburiy maydonlarni to'ldiring"));
      return;
    }

    try {
      const u = await register({
        phone,
        password,
        name,
        newPassword: newPassword.trim() ? newPassword : undefined
      });
      if (u.role === 'seller') navigate('/seller/home');
      else navigate('/owner/dashboard');
    } catch {
      setError(t("Ro'yxatdan o'tish amalga oshmadi. Telefon/parol noto'g'ri yoki admin hisob yaratmagan bo'lishi mumkin."));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
      <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-100 dark:border-gray-700">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/30">
            <Store className="text-white w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t("Ro'yxatdan o'tish")}</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">{t('Admin bergan telefon va parol bilan aktivatsiya qiling')}</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-6">
          <Input
            label={t('Telefon raqam')}
            type="tel"
            placeholder="+998 90 123 45 67"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            icon={<Phone size={18} />}
          />

          <Input
            label={t('Admin bergan parol')}
            type="password"
            placeholder="********"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            icon={<Lock size={18} />}
          />

          <Input
            label={t('Ism')}
            type="text"
            placeholder={t('Ismingiz')}
            value={name}
            onChange={(e) => setName(e.target.value)}
            icon={<UserIcon size={18} />}
          />

          <Input
            label={t('Yangi parol (ixtiyoriy)')}
            type="password"
            placeholder="********"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            icon={<Lock size={18} />}
          />

          {error && <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm font-medium">{error}</div>}

          <Button type="submit" fullWidth size="lg" isLoading={isLoading}>
            {t("Ro'yxatdan o'tish")}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500">
          <Link to="/login" className="text-blue-600 hover:underline">
            {t('Kirish sahifasiga qaytish')}
          </Link>
        </div>
      </div>
    </div>
  );
}
