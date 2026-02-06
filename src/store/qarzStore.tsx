import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Category, Customer, DebtRecord, StockCategory, StockEntry } from '../types';
import { api } from '../api/client';

type QarzState = {
  customers: Customer[];
  categories: Category[];
  stockCategories: StockCategory[];
};

type QarzContextType = {
  state: QarzState;
  isLoading: boolean;
  refreshAll: () => Promise<void>;

  getCustomer: (id: string) => Customer | undefined;
  upsertCustomer: (customer: Customer) => void;

  addCustomer: (params: {
    name: string;
    phone?: string;
    region?: string;
    status?: Customer['status'];
    categoryId?: string;
  }) => Promise<Customer>;

  addCategory: (params: { name: string }) => Promise<Category>;
  removeCategory: (id: string) => Promise<void>;

  addStockCategory: (params: { name: string }) => Promise<StockCategory>;
  removeStockCategory: (id: string) => Promise<void>;

  addDebt: (params: {
    customerId: string;
    amount: number;
    note?: string;
    date?: string;
    categoryId?: string;
  }) => Promise<DebtRecord>;

  addPayment: (params: {
    customerId: string;
    amount: number;
    note?: string;
    date?: string;
    categoryId?: string;
  }) => Promise<DebtRecord>;

  listCustomerRecords: (customerId: string) => Promise<DebtRecord[]>;

  listStockEntries: (query: { date?: string; from?: string; to?: string; q?: string }) => Promise<StockEntry[]>;
  addStockEntry: (params: {
    supplierName: string;
    productName?: string;
    categoryId?: string;
    blocks: number;
    paidAmount: number;
    invoiceAmount: number;
    note?: string;
    date?: string;
  }) => Promise<StockEntry>;
  payStockEntry: (params: { entryId: string; amount: number }) => Promise<StockEntry>;
};

const QarzContext = createContext<QarzContextType | null>(null);

function upsertById<T extends { id: string }>(list: T[], item: T): T[] {
  const idx = list.findIndex((x) => x.id === item.id);
  if (idx === -1) return [item, ...list];
  const next = list.slice();
  next[idx] = item;
  return next;
}

export function QarzProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<QarzState>({
    customers: [],
    categories: [],
    stockCategories: []
  });
  const [isLoading, setIsLoading] = useState(true);

  const refreshAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const [categoriesRes, customersRes, stockCategoriesRes] = await Promise.allSettled([
        api.categories.list(),
        api.customers.list(),
        api.stock.categories.list()
      ]);

      const categories = categoriesRes.status === 'fulfilled' ? categoriesRes.value : [];
      const customersPage = customersRes.status === 'fulfilled' ? customersRes.value : { content: [] as Customer[] };
      const stockCategories = stockCategoriesRes.status === 'fulfilled' ? stockCategoriesRes.value : [];

      setState({ customers: customersPage.content, categories, stockCategories });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const getCustomer = useCallback((id: string) => state.customers.find((c) => c.id === id), [state.customers]);

  const upsertCustomer = useCallback((customer: Customer) => {
    setState((prev) => ({ ...prev, customers: upsertById(prev.customers, customer) }));
  }, []);

  const addCustomer = useCallback(async (params: {
    name: string;
    phone?: string;
    region?: string;
    status?: Customer['status'];
    categoryId?: string;
  }) => {
    const created = await api.customers.create({
      name: params.name,
      status: params.status,
      ...(params.phone ? { phone: params.phone } : {}),
      ...(params.region ? { region: params.region } : {}),
      ...(params.categoryId ? { categoryId: params.categoryId } : {})
    });
    setState((prev) => ({ ...prev, customers: [created, ...prev.customers] }));
    return created;
  }, []);

  const addCategory = useCallback(async (params: { name: string }) => {
    const created = await api.categories.create(params);
    setState((prev) => ({ ...prev, categories: [created, ...prev.categories] }));
    return created;
  }, []);

  const removeCategory = useCallback(async (id: string) => {
    await api.categories.remove(id);
    setState((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== id),
      customers: prev.customers.map((c) => (c.categoryId === id ? { ...c, categoryId: undefined } : c))
    }));
  }, []);

  const addStockCategory = useCallback(async (params: { name: string }) => {
    const created = await api.stock.categories.create(params);
    setState((prev) => ({ ...prev, stockCategories: [created, ...prev.stockCategories] }));
    return created;
  }, []);

  const removeStockCategory = useCallback(async (id: string) => {
    await api.stock.categories.remove(id);
    setState((prev) => ({ ...prev, stockCategories: prev.stockCategories.filter((c) => c.id !== id) }));
  }, []);

  const addDebt = useCallback(async (params: {
    customerId: string;
    amount: number;
    note?: string;
    date?: string;
    categoryId?: string;
  }) => {
    const record = await api.records.debt({
      ...params,
      categoryId: params.categoryId ? params.categoryId : undefined
    });
    const customer = await api.customers.get(params.customerId);
    upsertCustomer(customer);
    return record;
  }, [upsertCustomer]);

  const addPayment = useCallback(async (params: {
    customerId: string;
    amount: number;
    note?: string;
    date?: string;
    categoryId?: string;
  }) => {
    const record = await api.records.payment({
      ...params,
      categoryId: params.categoryId ? params.categoryId : undefined
    });
    const customer = await api.customers.get(params.customerId);
    upsertCustomer(customer);
    return record;
  }, [upsertCustomer]);

  const listCustomerRecords = useCallback(async (customerId: string) => {
    const page = await api.customers.records(customerId, { page: 0, size: 500, sort: 'date,desc' });
    return page.content;
  }, []);

  const listStockEntries = useCallback(async (query: { date?: string; from?: string; to?: string; q?: string }) => {
    const page = await api.stock.entries.list({ ...query, page: 0, size: 1000, sort: 'date,desc' });
    return page.content;
  }, []);

  const addStockEntry = useCallback(async (params: {
    supplierName: string;
    productName?: string;
    categoryId?: string;
    blocks: number;
    paidAmount: number;
    invoiceAmount: number;
    note?: string;
    date?: string;
  }) => {
    return api.stock.entries.create(params);
  }, []);

  const payStockEntry = useCallback(async (params: { entryId: string; amount: number }) => {
    return api.stock.entries.pay(params.entryId, { amount: params.amount });
  }, []);

  const value = useMemo<QarzContextType>(
    () => ({
      state,
      isLoading,
      refreshAll,
      getCustomer,
      upsertCustomer,
      addCustomer,
      addCategory,
      removeCategory,
      addStockCategory,
      removeStockCategory,
      addDebt,
      addPayment,
      listCustomerRecords,
      listStockEntries,
      addStockEntry,
      payStockEntry
    }),
    [
      state,
      isLoading,
      refreshAll,
      getCustomer,
      upsertCustomer,
      addCustomer,
      addCategory,
      removeCategory,
      addStockCategory,
      removeStockCategory,
      addDebt,
      addPayment,
      listCustomerRecords,
      listStockEntries,
      addStockEntry,
      payStockEntry
    ]
  );

  return <QarzContext.Provider value={value}>{children}</QarzContext.Provider>;
}

export function useQarz(): QarzContextType {
  const ctx = useContext(QarzContext);
  if (!ctx) throw new Error('useQarz must be used within a QarzProvider');
  return ctx;
}
