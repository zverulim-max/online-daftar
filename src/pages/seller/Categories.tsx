import { useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useQarz } from '../../store/qarzStore';
import { getLocale } from '../../utils/locale';
import { useLanguage } from '../../hooks/useLanguage';
import { ApiError } from '../../api/http';

export function Categories() {
  const navigate = useNavigate();
  const { state, addCategory, removeCategory } = useQarz();
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categories = useMemo(() => {
    return state.categories
      .slice()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [state.categories]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const n = name.trim();
    if (!n) {
      setError(t("Kategoriya nomini kiriting"));
      return;
    }

    setIsSubmitting(true);
    try {
      await addCategory({ name: n });
      setName('');
    } catch (err) {
      const message = err instanceof ApiError ? err.message : t("Xatolik yuz berdi");
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center">
        <button
          onClick={() => navigate(-1)}
          className="mr-4 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
        >
          <ArrowLeft size={24} className="text-gray-600 dark:text-gray-300" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('Kategoriyalar')}</h1>
          <p className="text-sm text-gray-500">{t("Ko'cha / mahalla bo'yicha daftar")}</p>
        </div>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label={t('Yangi kategoriya')}
            placeholder={t("Masalan: 5-mahalla, Navbahor ko'chasi")}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          {error && <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm font-medium">{error}</div>}

          <Button type="submit" fullWidth isLoading={isSubmitting}>{t("Qo'shish")}</Button>
        </form>
      </Card>

      <Card className="divide-y divide-gray-100 dark:divide-gray-700">
        {categories.length === 0 ? (
          <div className="p-4 text-gray-500">{t("Hali kategoriya yo'q.")}</div>
        ) : (
          categories.map((c) => (
            <div key={c.id} className="p-4 flex items-center justify-between">
              <div>
                <div className="font-medium text-gray-900 dark:text-white">{c.name}</div>
                <div className="text-xs text-gray-400">{new Date(c.createdAt).toLocaleDateString(getLocale())}</div>
              </div>

              <button
                type="button"
                onClick={async () => {
                  const ok = confirm(t("Kategoriyani o'chirasizmi? Mijoz/qarz yozuvlaridan kategoriya olib tashlanadi."));
                  if (!ok) return;
                  setIsSubmitting(true);
                  try {
                    await removeCategory(c.id);
                  } catch (err) {
                    const message = err instanceof ApiError ? err.message : t("Xatolik yuz berdi");
                    setError(message);
                  } finally {
                    setIsSubmitting(false);
                  }
                }}
                className="p-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
                aria-label={t("O'chirish")}
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))
        )}
      </Card>
    </div>
  );
}

