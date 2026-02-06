import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Phone, Lock, Store } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
export function LoginPage() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const { login, isLoading } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!phone || !password) {
      setError(t("Iltimos, barcha maydonlarni to'ldiring"));
      return;
    }
    try {
      const u = await login(phone, password);
      if (u.role === 'seller') navigate('/seller/home');
      else navigate('/owner/accounts');
    } catch (err) {
      setError(t("Telefon raqam yoki parol noto'g'ri"));
    }
  };
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
      <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-100 dark:border-gray-700">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/30">
            <Store className="text-white w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {t('Online Qarz Daftar')}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            {t("Tizimga kirish uchun ma'lumotlaringizni kiriting")}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label={t('Telefon raqam')}
            type="tel"
            placeholder="+998 90 123 45 67"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            icon={<Phone size={18} />} />


          <Input
            label={t('Parol')}
            type="password"
            placeholder="********"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            icon={<Lock size={18} />} />


          {error &&
          <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm font-medium">
              {error}
            </div>
          }

          <Button type="submit" fullWidth size="lg" isLoading={isLoading}>
            {t('Kirish')}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500">
          <Link to="/register" className="text-blue-600 hover:underline">
            {t("Ro'yxatdan o'tish")}
          </Link>
        </div>

        <div className="mt-8 text-center text-sm text-gray-500">
          <p>{t('Demo hisoblar:')}</p>
          <div className="mt-2 space-y-1 font-mono text-xs">
            <p>{t('Sotuvchi: 90 987 65 43 (parol: 123)')}</p>
            <p>{t('Egasi: 90 123 45 67 (parol: 123)')}</p>
          </div>
        </div>
      </div>
    </div>);

}
