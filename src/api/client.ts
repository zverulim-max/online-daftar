import type { Category, Customer, DebtRecord, StockCategory, StockEntry, User } from '../types';
import { apiRequest } from './http';

export type Page<T> = {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
};

export const api = {
  auth: {
    login: (body: { phone: string; password: string }) =>
      apiRequest<{ accessToken: string; user: User }>({
        method: 'POST',
        path: '/api/v1/auth/login',
        body,
        auth: false
      }),
    me: () =>
      apiRequest<User>({
        method: 'GET',
        path: '/api/v1/auth/me'
      })
  },
  users: {
    updateMe: (body: { name?: string; phone?: string; avatar?: string }) =>
      apiRequest<User>({
        method: 'PUT',
        path: '/api/v1/users/me',
        body
      })
  },
  categories: {
    list: () =>
      apiRequest<Category[]>({
        method: 'GET',
        path: '/api/v1/categories'
      }),
    create: (body: { name: string }) =>
      apiRequest<Category>({
        method: 'POST',
        path: '/api/v1/categories',
        body
      }),
    remove: (id: string) =>
      apiRequest<void>({
        method: 'DELETE',
        path: `/api/v1/categories/${encodeURIComponent(id)}`
      })
  },
  customers: {
    list: (query?: Record<string, string | number | boolean | undefined | null>) =>
      apiRequest<Page<Customer>>({
        method: 'GET',
        path: '/api/v1/customers',
        query: { page: 0, size: 2000, ...query }
      }),
    create: (body: { name: string; phone?: string; region?: string; categoryId?: string; status?: Customer['status'] }) =>
      apiRequest<Customer>({
        method: 'POST',
        path: '/api/v1/customers',
        body
      }),
    get: (id: string) =>
      apiRequest<Customer>({
        method: 'GET',
        path: `/api/v1/customers/${encodeURIComponent(id)}`
      }),
    patch: (id: string, body: Partial<Pick<Customer, 'name' | 'phone' | 'region' | 'categoryId' | 'status'>>) =>
      apiRequest<Customer>({
        method: 'PATCH',
        path: `/api/v1/customers/${encodeURIComponent(id)}`,
        body
      }),
    records: (id: string, query?: Record<string, string | number | boolean | undefined | null>) =>
      apiRequest<Page<DebtRecord>>({
        method: 'GET',
        path: `/api/v1/customers/${encodeURIComponent(id)}/records`,
        query: { page: 0, size: 200, sort: 'date,desc', ...query }
      })
  },
  records: {
    debt: (body: { customerId: string; categoryId?: string; amount: number; note?: string; date?: string }) =>
      apiRequest<DebtRecord>({
        method: 'POST',
        path: '/api/v1/records/debt',
        body
      }),
    payment: (body: { customerId: string; categoryId?: string; amount: number; note?: string; date?: string }) =>
      apiRequest<DebtRecord>({
        method: 'POST',
        path: '/api/v1/records/payment',
        body
      }),
    list: (query?: Record<string, string | number | boolean | undefined | null>) =>
      apiRequest<Page<DebtRecord>>({
        method: 'GET',
        path: '/api/v1/records',
        query: { page: 0, size: 2000, sort: 'date,desc', ...query }
      })
  },
  stock: {
    categories: {
      list: () =>
        apiRequest<StockCategory[]>({
          method: 'GET',
          path: '/api/v1/stock/categories'
        }),
      create: (body: { name: string }) =>
        apiRequest<StockCategory>({
          method: 'POST',
          path: '/api/v1/stock/categories',
          body
        }),
      remove: (id: string) =>
        apiRequest<void>({
          method: 'DELETE',
          path: `/api/v1/stock/categories/${encodeURIComponent(id)}`
        })
    },
    entries: {
      list: (query?: Record<string, string | number | boolean | undefined | null>) =>
        apiRequest<Page<StockEntry>>({
          method: 'GET',
          path: '/api/v1/stock/entries',
          query: { page: 0, size: 500, sort: 'date,desc', ...query }
        }),
      create: (body: {
        supplierName: string;
        productName?: string;
        categoryId?: string;
        blocks: number;
        paidAmount: number;
        invoiceAmount: number;
        note?: string;
        date?: string;
      }) =>
        apiRequest<StockEntry>({
          method: 'POST',
          path: '/api/v1/stock/entries',
          body
        }),
      pay: (id: string, body: { amount: number }) =>
        apiRequest<StockEntry>({
          method: 'POST',
          path: `/api/v1/stock/entries/${encodeURIComponent(id)}/pay`,
          body
        })
    }
  },
  reports: {
    sellerMonthly: (query: { month: string; categoryId?: string; overdueDays?: string | number }) =>
      apiRequest<{
        monthlyDebt: number;
        monthlyPayment: number;
        remainingDebt: number;
        overdueList: Customer[];
      }>({
        method: 'GET',
        path: '/api/v1/reports/seller/monthly',
        query
      }),
    ownerDashboard: (query: { date: string }) =>
      apiRequest<{
        totalOutstandingDebt: number;
        todayPayments: number;
        debtorsCount: number;
        averageDebt: number;
        recentPayments: DebtRecord[];
        topDebtors: Customer[];
      }>({
        method: 'GET',
        path: '/api/v1/reports/owner/dashboard',
        query
      }),
    ownerSellers: (query: { from: string; to: string }) =>
      apiRequest<
        Array<
          SellerStats & {
            totalPaymentsReceived?: number;
            totalDebtAdded?: number;
          }
        >
      >({
        method: 'GET',
        path: '/api/v1/reports/owner/sellers',
        query
      }),
    sellerDailyStock: (query: { date: string; q?: string }) =>
      apiRequest<{
        date: string;
        dailyPaid: number;
        dailyInvoice: number;
        dailyRemaining: number;
        dailyRevenue: number;
      }>({
        method: 'GET',
        path: '/api/v1/reports/seller/daily-stock',
        query
      })
  }
};

type SellerStats = {
  id: string;
  name: string;
  debtsAdded: number;
  paymentsReceived: number;
  totalAmountAdded: number;
};

