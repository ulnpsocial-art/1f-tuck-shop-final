/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Category {
  id: string;
  name: string;
  is_archived: boolean;
}

export interface Department {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  name: string;
  category_id: string | null;
  price: number;
  sale_price: number | null;
  sale_end_date: string | null; // YYYY-MM-DD
  stock_qty: number;
  low_stock_threshold: number;
  image_url: string | null;
  is_active: boolean;
  cost_price?: number;
}

export interface Customer {
  id: string;
  name: string;
  department_id: string | null;
  tab_enabled: boolean;
  credit_limit: number;
  current_balance: number;
  passcode_hash: string; // SHA-256 of 4-digit PIN
}

export type PaymentMethod = 'cash' | 'tab' | 'card';
export type OrderStatus = 'confirmed' | 'voided';

export interface Order {
  id: string;
  order_reference: string;
  customer_id: string | null;
  payment_method: PaymentMethod;
  total: number;
  status: OrderStatus;
  void_reason?: string;
  voided_at?: string; // ISO string
  voided_by?: 'owner' | 'manager';
  created_at: string; // ISO string
  tab_settled?: boolean;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  quantity: number;
  unit_price: number;
}

export interface TabPayment {
  id: string;
  customer_id: string;
  amount: number;
  processed_by: string; // 'owner' or 'manager'
  created_at: string; // ISO string
}

export interface CashReconciliation {
  id: string;
  date: string; // YYYY-MM-DD
  opening_float: number;
  expected_cash: number;
  actual_cash: number;
  variance: number;
  created_by: string; // 'owner' or 'manager'
  created_at: string; // ISO string
}

export interface Settings {
  shop_name: string;
  shop_logo: string;
  owner_pin_hash: string; // SHA-256 of 6-digit PIN
  manager_pin_hash: string; // SHA-256 of 6-digit PIN
  owner_email: string;
  owner_contact: string;
  trading_hours: string;
  shop_status: 'open' | 'closed';
  enable_cash: boolean;
  enable_tab: boolean;
  enable_card: boolean;
  vat_rate: number;
  vat_number: string;
  session_timeout: number; // in minutes
  low_stock_default: number;
  receipt_footer: string;
}

export interface LoggedInAdmin {
  role: 'owner' | 'manager';
  expires_at: string; // ISO string
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface SecurityLog {
  id: string;
  timestamp: string;
  event: string;
  metadata: Record<string, string | number | boolean>;
}
