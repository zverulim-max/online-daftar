import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { useLanguage } from '../hooks/useLanguage';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Moon, Sun, Monitor, LogOut, Globe, Shield, Pencil, Save, X } from 'lucide-react';
import { Input } from '../components/ui/Input';
export function ProfilePage() {
  const { user, logout, updateProfile, changePassword } = useAuth();
  const { theme, setTheme } = useTheme();
  const { language, setLanguage } = useLanguage();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [avatar, setAvatar] = useState('');
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isPasswordSaving, setIsPasswordSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setPhone(user.phone || '');
    setAvatar(user.avatar || '');
  }, [user]);

  const previewAvatar = useMemo(() => {
    return avatar || user?.avatar;
  }, [avatar, user?.avatar]);

  const copy = useMemo(() => {
    if (language === 'ru') {
      return {
        title: 'Настройки профиля',
        edit: 'Редактировать',
        cancel: 'Отмена',
        save: 'Сохранить',
        name: 'Имя',
        phone: 'Телефон',
        avatar: 'Аватар (URL)',
        language: 'Язык',
        theme: 'Тема',
        light: 'Светлая',
        dark: 'Тёмная',
        system: 'Системная',
        security: 'Безопасность',
        changePassword: 'Сменить пароль',
        logout: 'Выйти',
        sellerRole: 'Продавец',
        ownerRole: 'Владелец магазина',
        version: 'Версия 1.0.0',
        passwordTitle: 'Смена пароля',
        currentPassword: 'Текущий пароль',
        newPassword: 'Новый пароль',
        confirmPassword: 'Подтвердите пароль',
        passwordSave: 'Обновить',
        passwordCancel: 'Отмена',
        passwordRequired: 'Заполните все поля пароля.',
        passwordMismatch: 'Пароли не совпадают.',
        passwordIncorrect: 'Текущий пароль неверный.',
        passwordNotSupported: 'Смена пароля недоступна для этого аккаунта.'
      };
    }
    return {
      title: 'Profil Sozlamalari',
      edit: 'Tahrirlash',
      cancel: 'Bekor',
      save: 'Saqlash',
      name: 'Ism',
      phone: 'Telefon',
      avatar: 'Avatar (URL)',
      language: "Tilni o'zgartirish",
      theme: 'Mavzu',
      light: "Yorug'",
      dark: 'Tungi',
      system: 'Tizim',
      security: 'Xavfsizlik',
      changePassword: "Parolni o'zgartirish",
      logout: 'Chiqish',
      sellerRole: 'Sotuvchi',
      ownerRole: 'Magazin Egasi',
      version: 'Versiya 1.0.0',
      passwordTitle: "Parolni o'zgartirish",
      currentPassword: 'Hozirgi parol',
      newPassword: 'Yangi parol',
      confirmPassword: 'Parolni tasdiqlang',
      passwordSave: 'Yangilash',
      passwordCancel: 'Bekor',
      passwordRequired: "Parol maydonlarini to'ldiring.",
      passwordMismatch: 'Parollar mos emas.',
      passwordIncorrect: "Hozirgi parol noto'g'ri.",
      passwordNotSupported: "Bu hisobda parolni almashtirib bo'lmaydi."
    };
  }, [language]);

  const canSave = name.trim().length > 0 && phone.trim().length > 0;

  const onCancel = () => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setAvatar(user.avatar || '');
    }
    setIsEditing(false);
  };

  const onSave = () => {
    if (!canSave) return;
    void updateProfile({ name: name.trim(), phone: phone.trim(), avatar: avatar.trim() || undefined });
    setIsEditing(false);
  };

  const resetPasswordForm = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordError('');
  };

  const closePasswordModal = () => {
    resetPasswordForm();
    setShowPasswordModal(false);
  };

  const onSavePassword = async () => {
    setPasswordError('');
    if (!currentPassword.trim() || !newPassword.trim() || !confirmPassword.trim()) {
      setPasswordError(copy.passwordRequired);
      return;
    }
    if (newPassword.trim() !== confirmPassword.trim()) {
      setPasswordError(copy.passwordMismatch);
      return;
    }

    setIsPasswordSaving(true);
    try {
      await changePassword({ currentPassword: currentPassword.trim(), newPassword: newPassword.trim() });
      resetPasswordForm();
      setShowPasswordModal(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      if (message === 'invalid_current_password') {
        setPasswordError(copy.passwordIncorrect);
      } else if (message === 'not_supported') {
        setPasswordError(copy.passwordNotSupported);
      } else {
        setPasswordError(copy.passwordRequired);
      }
    } finally {
      setIsPasswordSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        {copy.title}
      </h1>

      <Card className="p-6">
        <div className="flex items-center space-x-4 mb-6">
          <img
            src={previewAvatar}
            alt={user?.name}
            className="w-20 h-20 rounded-full object-cover border-4 border-gray-50 dark:border-gray-700" />

          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {user?.name}
            </h2>
            <p className="text-gray-500">{user?.phone}</p>
            <div className="mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 capitalize">
              {user?.role === 'seller' ? copy.sellerRole : copy.ownerRole}
            </div>
          </div>

          <div className="ml-auto">
            {!isEditing ? (
              <Button variant="secondary" size="sm" onClick={() => setIsEditing(true)}>
                <Pencil className="w-4 h-4 mr-2" />
                {copy.edit}
              </Button>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" onClick={onCancel}>
                  <X className="w-4 h-4 mr-2" />
                  {copy.cancel}
                </Button>
                <Button size="sm" onClick={onSave} disabled={!canSave}>
                  <Save className="w-4 h-4 mr-2" />
                  {copy.save}
                </Button>
              </div>
            )}
          </div>
        </div>

        {isEditing && (
          <div className="grid grid-cols-1 gap-4">
            <Input
              label={copy.name}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={copy.name} />
            <Input
              label={copy.phone}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+998..." />
            <Input
              label={copy.avatar}
              value={avatar}
              onChange={(e) => setAvatar(e.target.value)}
              placeholder="https://..." />
          </div>
        )}
      </Card>

      <Card className="divide-y divide-gray-100 dark:divide-gray-700">
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <Globe size={20} className="text-gray-600 dark:text-gray-300" />
            </div>
            <span className="font-medium text-gray-900 dark:text-white">
              {copy.language}
            </span>
          </div>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value === 'ru' ? 'ru' : 'uz')}
            className="bg-transparent border-none text-sm font-medium text-blue-600 focus:ring-0 cursor-pointer"
          >
            <option value="uz">O'zbekcha</option>
            <option value="ru">Русский</option>
          </select>
        </div>

        <div className="p-4">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <Moon size={20} className="text-gray-600 dark:text-gray-300" />
            </div>
            <span className="font-medium text-gray-900 dark:text-white">
              {copy.theme}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => setTheme('light')}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border ${theme === 'light' ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-gray-200 dark:border-gray-700'}`}>

              <Sun size={20} className="mb-2" />
              <span className="text-xs font-medium">{copy.light}</span>
            </button>
            <button
              onClick={() => setTheme('dark')}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border ${theme === 'dark' ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-gray-200 dark:border-gray-700'}`}>

              <Moon size={20} className="mb-2" />
              <span className="text-xs font-medium">{copy.dark}</span>
            </button>
            <button
              onClick={() => setTheme('system')}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border ${theme === 'system' ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-gray-200 dark:border-gray-700'}`}>

              <Monitor size={20} className="mb-2" />
              <span className="text-xs font-medium">{copy.system}</span>
            </button>
          </div>
        </div>

        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <Shield size={20} className="text-gray-600 dark:text-gray-300" />
            </div>
            <span className="font-medium text-gray-900 dark:text-white">
              {copy.security}
            </span>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setShowPasswordModal(true)}>
            {copy.changePassword}
          </Button>
        </div>
      </Card>

      <Button
        variant="danger"
        fullWidth
        size="lg"
        onClick={logout}
        className="mt-8">

        <LogOut className="w-5 h-5 mr-2" />
        {copy.logout}
      </Button>

      <p className="text-center text-xs text-gray-400 mt-4">{copy.version}</p>

      {showPasswordModal && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={closePasswordModal}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 flex items-start justify-between gap-4 border-b border-gray-100 dark:border-gray-800">
              <div>
                <div className="text-sm text-gray-500">{copy.security}</div>
                <div className="text-lg font-bold text-gray-900 dark:text-white">
                  {copy.passwordTitle}
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={closePasswordModal}>
                {copy.passwordCancel}
              </Button>
            </div>
            <div className="p-5 space-y-4">
              <Input
                label={copy.currentPassword}
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
              <Input
                label={copy.newPassword}
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <Input
                label={copy.confirmPassword}
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />

              {passwordError && (
                <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm font-medium">
                  {passwordError}
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  fullWidth
                  onClick={closePasswordModal}
                  disabled={isPasswordSaving}
                >
                  {copy.passwordCancel}
                </Button>
                <Button
                  fullWidth
                  onClick={onSavePassword}
                  isLoading={isPasswordSaving}
                >
                  {copy.passwordSave}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>);

}

