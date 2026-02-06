export type Role = 'seller' | 'owner';

export interface Category {
  id: string;
  name: string;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  role: Role;
  avatar?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  region?: string;
  categoryId?: string;
  totalDebt: number;
  lastPurchaseDate: string;
  status: 'active' | 'risky' | 'clean';
}

export interface DebtRecord {
  id: string;
  customerId: string;
  customerName: string;
  categoryId?: string;
  amount: number;
  date: string;
  note?: string;
  sellerId: string;
  sellerName: string;
  type: 'debt' | 'payment';
}

export interface StockCategory {
  id: string;
  name: string;
  createdAt: string;
}

export interface StockEntry {
  id: string;
  supplierName: string;
  productName: string;
  categoryId?: string;
  blocks: number;
  paidAmount: number;
  invoiceAmount: number;
  date: string;
  note?: string;
  sellerId: string;
  sellerName: string;
}

export interface SellerStats {
  id: string;
  name: string;
  debtsAdded: number;
  paymentsReceived: number;
  totalAmountAdded: number;
}