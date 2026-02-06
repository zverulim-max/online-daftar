import React, { useEffect, useState } from 'react';
import type { User } from '../types';
import { api } from '../api/client';

type LocalAccountStatus = 'pending' | 'active';

type LocalAccount = {
  id: string;
  name: string;
  phone: string;
  role: User['role'];
  avatar?: string;
  password: string;
  status: LocalAccountStatus;
  createdAt: string;
};

type AuthContextType = {
  user: User | null;
  login: (phone: string, password: string) => Promise<User>;
  register: (params: { phone: string; password: string; name: string; newPassword?: string }) => Promise<User>;
  createSellerAccount: (params: { phone: string; password: string; name?: string }) => Promise<LocalAccount>;
  removeSellerAccount: (id: string) => void;
  sellerAccounts: Array<Omit<LocalAccount, 'password'>>;
  logout: () => void;
  updateProfile: (params: { name?: string; phone?: string; avatar?: string }) => Promise<User>;
  changePassword: (params: { currentPassword: string; newPassword: string }) => Promise<void>;
  isLoading: boolean;
};

const AuthContext = React.createContext<AuthContextType | null>(null);

function getToken(): string | null {
  return localStorage.getItem('auth_token');
}

function setLocalUserId(id: string) {
  localStorage.setItem('auth_user_id', id);
}

function getLocalUserId(): string | null {
  return localStorage.getItem('auth_user_id');
}

function setToken(token: string) {
  localStorage.setItem('auth_token', token);
}

function clearToken() {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('auth_user_id');
}

const ACCOUNTS_KEY = 'qarz_accounts_v1';

function nowIso(): string {
  return new Date().toISOString();
}

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('998')) return digits.slice(3);
  return digits;
}

function seedAccounts(): LocalAccount[] {
  return [
    {
      id: 'acc_owner_1',
      name: 'Admin',
      phone: normalizePhone('90 123 45 67'),
      role: 'owner',
      avatar: 'https://i.pravatar.cc/150?img=12',
      password: '123',
      status: 'active',
      createdAt: nowIso()
    },
    {
      id: 'acc_seller_1',
      name: 'Sardor Aliyev',
      phone: normalizePhone('90 987 65 43'),
      role: 'seller',
      avatar: 'https://i.pravatar.cc/150?img=33',
      password: '123',
      status: 'active',
      createdAt: nowIso()
    }
  ];
}

function loadAccounts(): LocalAccount[] {
  const raw = localStorage.getItem(ACCOUNTS_KEY);
  if (!raw) return seedAccounts();
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return seedAccounts();
    return parsed as LocalAccount[];
  } catch {
    return seedAccounts();
  }
}

function saveAccounts(accounts: LocalAccount[]) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function toUser(acc: LocalAccount): User {
  return {
    id: acc.id,
    name: acc.name,
    phone: acc.phone,
    role: acc.role,
    avatar: acc.avatar
  };
}

function stripPassword(acc: LocalAccount): Omit<LocalAccount, 'password'> {
  const rest: Record<string, unknown> = { ...acc };
  delete rest.password;
  return rest as Omit<LocalAccount, 'password'>;
}

function isLocalToken(token: string): boolean {
  return token.startsWith('local:');
}

function makeLocalToken(): string {
  return `local:${Date.now()}`;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sellerAccounts, setSellerAccounts] = useState<Array<Omit<LocalAccount, 'password'>>>(() => {
    const accounts = loadAccounts();
    saveAccounts(accounts);
    return accounts.filter((a) => a.role === 'seller').map(stripPassword);
  });

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      const token = getToken();
      if (!token) {
        setIsLoading(false);
        return;
      }

      if (isLocalToken(token)) {
        const id = getLocalUserId();
        const accounts = loadAccounts();
        saveAccounts(accounts);
        const acc = accounts.find((a) => a.id === id && a.status === 'active');
        if (acc) {
          if (!cancelled) setUser(toUser(acc));
        } else {
          clearToken();
          if (!cancelled) setUser(null);
        }
        if (!cancelled) setIsLoading(false);
        return;
      }

      try {
        const me = await api.auth.me();
        if (!cancelled) setUser(me);
      } catch {
        clearToken();
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (phone: string, password: string) => {
    setIsLoading(true);
    try {
      try {
        const res = await api.auth.login({ phone, password });
        setToken(res.accessToken);
        setUser(res.user);
        return res.user;
      } catch {
        const phoneNorm = normalizePhone(phone);
        const accounts = loadAccounts();
        saveAccounts(accounts);
        setSellerAccounts(accounts.filter((a) => a.role === 'seller').map(stripPassword));

        const acc = accounts.find((a) => a.phone === phoneNorm);
        if (!acc || acc.password !== password) {
          throw new Error('invalid_credentials');
        }
        if (acc.status !== 'active') {
          throw new Error('account_pending');
        }

        const u = toUser(acc);
        setToken(makeLocalToken());
        setLocalUserId(acc.id);
        setUser(u);
        return u;
      }
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (params: { phone: string; password: string; name: string; newPassword?: string }) => {
    const phoneNorm = normalizePhone(params.phone);
    const name = params.name.trim();
    if (!phoneNorm || !params.password || !name) {
      throw new Error('invalid_params');
    }

    setIsLoading(true);
    try {
      const accounts = loadAccounts();
      const idx = accounts.findIndex((a) => a.phone === phoneNorm);
      if (idx === -1) throw new Error('not_found');
      const acc = accounts[idx];
      if (acc.role !== 'seller') throw new Error('not_allowed');
      if (acc.password !== params.password) throw new Error('invalid_credentials');

      const next: LocalAccount = {
        ...acc,
        name,
        password: params.newPassword && params.newPassword.trim() ? params.newPassword.trim() : acc.password,
        status: 'active'
      };

      const nextAccounts = accounts.slice();
      nextAccounts[idx] = next;
      saveAccounts(nextAccounts);
      setSellerAccounts(nextAccounts.filter((a) => a.role === 'seller').map(stripPassword));

      const u = toUser(next);
      setToken(makeLocalToken());
      setLocalUserId(next.id);
      setUser(u);
      return u;
    } finally {
      setIsLoading(false);
    }
  };

  const createSellerAccount = async (params: { phone: string; password: string; name?: string }) => {
    const phoneNorm = normalizePhone(params.phone);
    const password = params.password.trim();
    if (!phoneNorm || !password) {
      throw new Error('invalid_params');
    }

    const accounts = loadAccounts();
    const exists = accounts.some((a) => a.phone === phoneNorm);
    if (exists) throw new Error('already_exists');

    const acc: LocalAccount = {
      id: `acc_${Date.now()}_${Math.random().toString(16).slice(2)}`,
      name: (params.name ?? '').trim(),
      phone: phoneNorm,
      role: 'seller',
      password,
      status: 'pending',
      createdAt: nowIso()
    };

    const nextAccounts = [acc, ...accounts];
    saveAccounts(nextAccounts);
    setSellerAccounts(nextAccounts.filter((a) => a.role === 'seller').map(stripPassword));
    return acc;
  };

  const removeSellerAccount = (id: string) => {
    const accounts = loadAccounts();
    const nextAccounts = accounts.filter((a) => a.id !== id);
    saveAccounts(nextAccounts);
    setSellerAccounts(nextAccounts.filter((a) => a.role === 'seller').map(stripPassword));
  };

  const logout = () => {
    setUser(null);
    clearToken();
  };

  const updateProfile = async (params: { name?: string; phone?: string; avatar?: string }) => {
    const token = getToken();
    if (token && isLocalToken(token) && user) {
      const accounts = loadAccounts();
      const idx = accounts.findIndex((a) => a.id === user.id);
      if (idx === -1) throw new Error('not_found');
      const acc = accounts[idx];
      const next: LocalAccount = {
        ...acc,
        name: params.name !== undefined ? params.name : acc.name,
        phone: params.phone !== undefined ? normalizePhone(params.phone) : acc.phone,
        avatar: params.avatar !== undefined ? params.avatar : acc.avatar
      };
      const nextAccounts = accounts.slice();
      nextAccounts[idx] = next;
      saveAccounts(nextAccounts);
      setSellerAccounts(nextAccounts.filter((a) => a.role === 'seller').map(stripPassword));
      const updated = toUser(next);
      setUser(updated);
      return updated;
    }

    const updated = await api.users.updateMe(params);
    setUser(updated);
    return updated;
  };

  const changePassword = async (params: { currentPassword: string; newPassword: string }) => {
    const token = getToken();
    const current = params.currentPassword.trim();
    const nextPassword = params.newPassword.trim();
    if (!current || !nextPassword) {
      throw new Error('invalid_params');
    }

    if (token && isLocalToken(token) && user) {
      const accounts = loadAccounts();
      const idx = accounts.findIndex((a) => a.id === user.id);
      if (idx === -1) throw new Error('not_found');
      const acc = accounts[idx];
      if (acc.password !== current) throw new Error('invalid_current_password');
      const next: LocalAccount = {
        ...acc,
        password: nextPassword
      };
      const nextAccounts = accounts.slice();
      nextAccounts[idx] = next;
      saveAccounts(nextAccounts);
      return;
    }

    throw new Error('not_supported');
  };

  const value: AuthContextType = {
    user,
    login,
    register,
    createSellerAccount,
    removeSellerAccount,
    sellerAccounts,
    logout,
    updateProfile,
    changePassword,
    isLoading
  };

  return React.createElement(AuthContext.Provider, { value }, children);
}

export function useAuth(): AuthContextType {
  const context = React.useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
