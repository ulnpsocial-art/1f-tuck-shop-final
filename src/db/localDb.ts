/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Category,
  Department,
  Product,
  Customer,
  Order,
  OrderItem,
  TabPayment,
  CashReconciliation,
  Settings,
  SecurityLog
} from '../types';
import { 
  collection, 
  doc, 
  getDocFromServer, 
  onSnapshot, 
  setDoc 
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

// Simple SHA-256 utility using Web Crypto API or a fallback
export async function hashPin(pin: string): Promise<string> {
  try {
    const msgBuffer = new TextEncoder().encode(pin);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  } catch (e) {
    let hash = 0;
    for (let i = 0; i < pin.length; i++) {
      const char = pin.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash;
    }
    return 'fallback_hash_' + Math.abs(hash);
  }
}

// Low-stock notification trigger logs
export interface UIEventLog {
  id: string;
  timestamp: string;
  type: 'info' | 'warning' | 'error' | 'success';
  title: string;
  message: string;
}

// Default/Initial Data as declared in the requested database schema & seed parameters
const INITIAL_DEPARTMENTS: Department[] = [
  { id: 'd1', name: 'Business Solution' },
  { id: 'd2', name: 'Commercial' },
  { id: 'd3', name: 'External' },
  { id: 'd4', name: 'Finance' },
  { id: 'd5', name: 'Merchandising' },
  { id: 'd6', name: 'Other' },
  { id: 'd7', name: 'People Support' },
  { id: 'd8', name: 'PepNextech' },
  { id: 'd9', name: 'Planning' },
  { id: 'd10', name: 'Sales' },
  { id: 'd11', name: 'Supply Chain' }
];

const INITIAL_CATEGORIES: Category[] = [
  { id: 'c1', name: 'Chips', is_archived: false },
  { id: 'c2', name: 'Chocolates', is_archived: false },
  { id: 'c3', name: 'Drinks', is_archived: false },
  { id: 'c4', name: 'Sweets', is_archived: false },
  { id: 'c5', name: 'Biscuits', is_archived: false },
  { id: 'c6', name: 'Snacks', is_archived: false }
];

const DEFAULT_PASSCODE_HASH = '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4';

const INITIAL_CUSTOMERS: Customer[] = [
  { id: 'e1', name: 'Abongile Myataza', department_id: 'd4', tab_enabled: true, credit_limit: 1200.00, current_balance: 150.00, passcode_hash: DEFAULT_PASSCODE_HASH },
  { id: 'e2', name: 'Buhle Nkosi', department_id: 'd8', tab_enabled: true, credit_limit: 1000.00, current_balance: 0.00, passcode_hash: DEFAULT_PASSCODE_HASH },
  { id: 'e3', name: 'Chantel Adams', department_id: 'd7', tab_enabled: true, credit_limit: 1500.00, current_balance: 240.50, passcode_hash: DEFAULT_PASSCODE_HASH },
  { id: 'e4', name: 'Dimitri Silva', department_id: 'd1', tab_enabled: true, credit_limit: 1000.00, current_balance: 45.00, passcode_hash: DEFAULT_PASSCODE_HASH },
  { id: 'e5', name: 'Elize Venter', department_id: 'd2', tab_enabled: true, credit_limit: 800.00, current_balance: 550.00, passcode_hash: DEFAULT_PASSCODE_HASH },
  { id: 'e6', name: 'Farai Moyo', department_id: 'd11', tab_enabled: true, credit_limit: 1200.00, current_balance: 0.00, passcode_hash: DEFAULT_PASSCODE_HASH },
  { id: 'e7', name: 'Gcobani Suka', department_id: 'd9', tab_enabled: true, credit_limit: 1000.00, current_balance: 15.00, passcode_hash: DEFAULT_PASSCODE_HASH },
  { id: 'e8', name: 'Hassan Patel', department_id: 'd10', tab_enabled: true, credit_limit: 1500.00, current_balance: 0.00, passcode_hash: DEFAULT_PASSCODE_HASH },
  { id: 'e9', name: 'Irene Naidoo', department_id: 'd5', tab_enabled: true, credit_limit: 1000.00, current_balance: 85.00, passcode_hash: DEFAULT_PASSCODE_HASH },
  { id: 'e10', name: 'Johan Small', department_id: 'd6', tab_enabled: true, credit_limit: 1000.00, current_balance: 0.00, passcode_hash: DEFAULT_PASSCODE_HASH }
];

const INITIAL_PRODUCTS: Product[] = [
  { id: 'p1', name: 'Lays Salted 120g', category_id: 'c1', price: 24.50, sale_price: null, sale_end_date: null, stock_qty: 15, low_stock_threshold: 4, image_url: null, is_active: true },
  { id: 'p2', name: 'Lays Fruit Chutney 120g', category_id: 'c1', price: 24.50, sale_price: null, sale_end_date: null, stock_qty: 12, low_stock_threshold: 4, image_url: null, is_active: true },
  { id: 'p3', name: 'Simba Cream Cheese 120g', category_id: 'c1', price: 21.00, sale_price: null, sale_end_date: null, stock_qty: 8, low_stock_threshold: 4, image_url: null, is_active: true },
  { id: 'p4', name: 'Simba Smoked Beef 120g', category_id: 'c1', price: 21.00, sale_price: 18.50, sale_end_date: '2026-06-30', stock_qty: 3, low_stock_threshold: 4, image_url: null, is_active: true },
  { id: 'p5', name: 'BarOne Large 55g', category_id: 'c2', price: 16.00, sale_price: null, sale_end_date: null, stock_qty: 20, low_stock_threshold: 5, image_url: null, is_active: true },
  { id: 'p6', name: 'Whispers 65g', category_id: 'c2', price: 22.00, sale_price: null, sale_end_date: null, stock_qty: 10, low_stock_threshold: 3, image_url: null, is_active: true },
  { id: 'p7', name: 'Cadbury Dairy Milk 150g', category_id: 'c2', price: 38.00, sale_price: 32.00, sale_end_date: '2026-06-15', stock_qty: 14, low_stock_threshold: 5, image_url: null, is_active: true },
  { id: 'p8', name: 'KitKat 4 Finger 41g', category_id: 'c2', price: 15.00, sale_price: null, sale_end_date: null, stock_qty: 0, low_stock_threshold: 5, image_url: null, is_active: true },
  { id: 'p9', name: 'Coca-Cola Can 330ml', category_id: 'c3', price: 18.00, sale_price: null, sale_end_date: null, stock_qty: 25, low_stock_threshold: 6, image_url: null, is_active: true },
  { id: 'p10', name: 'Coke Zero Can 330ml', category_id: 'c3', price: 18.00, sale_price: null, sale_end_date: null, stock_qty: 18, low_stock_threshold: 6, image_url: null, is_active: true },
  { id: 'p11', name: 'Appletiser Can 330ml', category_id: 'c3', price: 22.00, sale_price: 19.50, sale_end_date: '2026-06-30', stock_qty: 10, low_stock_threshold: 4, image_url: null, is_active: true },
  { id: 'p12', name: 'Still Water 500ml', category_id: 'c3', price: 12.00, sale_price: null, sale_end_date: null, stock_qty: 30, low_stock_threshold: 8, image_url: null, is_active: true },
  { id: 'p13', name: 'Maynards Wine Gums 125g', category_id: 'c4', price: 21.50, sale_price: null, sale_end_date: null, stock_qty: 15, low_stock_threshold: 4, image_url: null, is_active: true },
  { id: 'p14', name: 'Maynards Sour Jelly 125g', category_id: 'c4', price: 21.50, sale_price: null, sale_end_date: null, stock_qty: 9, low_stock_threshold: 4, image_url: null, is_active: true },
  { id: 'p15', name: 'Oreo Strawberry 150g', category_id: 'c5', price: 23.00, sale_price: null, sale_end_date: null, stock_qty: 11, low_stock_threshold: 3, image_url: null, is_active: true },
  { id: 'p16', name: 'Romany Creams 200g', category_id: 'c5', price: 34.00, sale_price: 29.90, sale_end_date: '2026-06-25', stock_qty: 5, low_stock_threshold: 3, image_url: null, is_active: true },
  { id: 'p17', name: 'Biltong Snap Sticks 100g', category_id: 'c6', price: 45.00, sale_price: null, sale_end_date: null, stock_qty: 14, low_stock_threshold: 3, image_url: null, is_active: true },
  { id: 'p18', name: 'Droewors 100g', category_id: 'c6', price: 42.00, sale_price: null, sale_end_date: null, stock_qty: 10, low_stock_threshold: 3, image_url: null, is_active: true },
  { id: 'p19', name: 'Salted Peanuts 150g', category_id: 'c6', price: 15.00, sale_price: null, sale_end_date: null, stock_qty: 18, low_stock_threshold: 5, image_url: null, is_active: true },
  { id: 'p20', name: 'Jungle Oats Bar 40g', category_id: 'c6', price: 11.50, sale_price: null, sale_end_date: null, stock_qty: 22, low_stock_threshold: 5, image_url: null, is_active: true }
];

const INITIAL_ORDERS: Order[] = [
  { id: 'o1', order_reference: 'TS-0001', customer_id: 'e1', payment_method: 'tab', total: 42.50, status: 'confirmed', created_at: '2026-05-28T08:15:00.000Z' },
  { id: 'o2', order_reference: 'TS-0002', customer_id: 'e3', payment_method: 'tab', total: 120.00, status: 'confirmed', created_at: '2026-05-29T09:30:00.000Z' },
  { id: 'o3', order_reference: 'TS-0003', customer_id: 'e5', payment_method: 'tab', total: 550.00, status: 'confirmed', created_at: '2026-05-30T12:05:00.000Z' },
  { id: 'o4', order_reference: 'TS-0004', customer_id: 'e4', payment_method: 'cash', total: 36.00, status: 'confirmed', created_at: '2026-05-31T07:45:00.000Z' },
  { id: 'o5', order_reference: 'TS-0005', customer_id: 'e7', payment_method: 'card', total: 15.00, status: 'confirmed', created_at: '2026-06-01T06:12:00.000Z' }
];

const INITIAL_ORDER_ITEMS: OrderItem[] = [
  { id: 'oi1', order_id: 'o1', product_id: 'p1', quantity: 1, unit_price: 24.50 },
  { id: 'oi2', order_id: 'o1', product_id: 'p9', quantity: 1, unit_price: 18.00 },
  { id: 'oi3', order_id: 'o2', product_id: 'p17', quantity: 2, unit_price: 45.00 },
  { id: 'oi4', order_id: 'o2', product_id: 'p11', quantity: 1, unit_price: 30.00 },
  { id: 'oi5', order_id: 'o3', product_id: 'p17', quantity: 10, unit_price: 45.00 },
  { id: 'oi6', order_id: 'o3', product_id: 'p10', quantity: 5, unit_price: 18.00 },
  { id: 'oi7', order_id: 'o3', product_id: 'p12', quantity: 1, unit_price: 10.00 },
  { id: 'oi8', order_id: 'o4', product_id: 'p9', quantity: 2, unit_price: 18.00 },
  { id: 'oi9', order_id: 'o5', product_id: 'p19', quantity: 1, unit_price: 15.00 }
];

const INITIAL_SETTINGS: Settings = {
  shop_name: '1st Floor Tuck Shop',
  shop_logo: '1F',
  owner_pin_hash: '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', // '123456'
  manager_pin_hash: 'c8965c0e4c6326e632bca5747683c306d859424618e4eedcf60d3d5fcd7dbdff', // '654321'
  owner_email: 'ulnpsocial@gmail.com',
  owner_contact: '+27 82 123 4567',
  trading_hours: '08:00 - 17:00',
  shop_status: 'open',
  enable_cash: true,
  enable_tab: true,
  enable_card: true,
  vat_rate: 15,
  vat_number: '1234567890',
  session_timeout: 20,
  low_stock_default: 5,
  receipt_footer: 'Your personal information is collected solely for order and billing purposes.'
};

export class LocalDb {
  private static get<T>(key: string, defaultValue: T): T {
    const val = localStorage.getItem(key);
    if (!val) {
      localStorage.setItem(key, JSON.stringify(defaultValue));
      return defaultValue;
    }
    try {
      return JSON.parse(val);
    } catch {
      return defaultValue;
    }
  }

  private static set<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  // Live Bidirectional Firebase Synchronization
  public static initializeFirebaseSync() {
    // 1. Connection check constraints
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.warn("Please check your Firebase configuration. You appear to be offline.");
        }
      }
    };
    testConnection();

    // Utility background async seed helpers
    const saveToFirestore = async (collectionName: string, id: string, data: any) => {
      try {
        await setDoc(doc(db, collectionName, id), data);
      } catch (e) {
        handleFirestoreError(e, OperationType.WRITE, `${collectionName}/${id}`);
      }
    };

    // 2. onSnapshot setup for each entity with required error handlers
    // DEPARTMENTS
    onSnapshot(collection(db, 'departments'), (snapshot) => {
      if (snapshot.empty) {
        INITIAL_DEPARTMENTS.forEach(d => saveToFirestore('departments', d.id, d));
      } else {
        const list: Department[] = [];
        snapshot.forEach(doc => list.push(doc.data() as Department));
        this.set('tuckshop_departments', list);
        window.dispatchEvent(new CustomEvent('tuckshop_db_updated'));
      }
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'departments'));

    // CATEGORIES
    onSnapshot(collection(db, 'categories'), (snapshot) => {
      if (snapshot.empty) {
        INITIAL_CATEGORIES.forEach(c => saveToFirestore('categories', c.id, c));
      } else {
        const list: Category[] = [];
        snapshot.forEach(doc => list.push(doc.data() as Category));
        this.set('tuckshop_categories', list);
        window.dispatchEvent(new CustomEvent('tuckshop_db_updated'));
      }
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'categories'));

    // PRODUCTS
    onSnapshot(collection(db, 'products'), (snapshot) => {
      if (snapshot.empty) {
        INITIAL_PRODUCTS.forEach(p => saveToFirestore('products', p.id, p));
      } else {
        const list: Product[] = [];
        snapshot.forEach(doc => list.push(doc.data() as Product));
        this.set('tuckshop_products', list);
        window.dispatchEvent(new CustomEvent('tuckshop_db_updated'));
      }
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'products'));

    // CUSTOMERS
    onSnapshot(collection(db, 'customers'), (snapshot) => {
      if (snapshot.empty) {
        INITIAL_CUSTOMERS.forEach(c => saveToFirestore('customers', c.id, c));
      } else {
        const list: Customer[] = [];
        snapshot.forEach(doc => list.push(doc.data() as Customer));
        this.set('tuckshop_customers', list);
        window.dispatchEvent(new CustomEvent('tuckshop_db_updated'));
      }
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'customers'));

    // ORDERS
    onSnapshot(collection(db, 'orders'), (snapshot) => {
      if (snapshot.empty) {
        INITIAL_ORDERS.forEach(o => saveToFirestore('orders', o.id, o));
      } else {
        const list: Order[] = [];
        snapshot.forEach(doc => list.push(doc.data() as Order));
        this.set('tuckshop_orders', list);
        window.dispatchEvent(new CustomEvent('tuckshop_db_updated'));
      }
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'orders'));

    // ORDER ITEMS
    onSnapshot(collection(db, 'order_items'), (snapshot) => {
      if (snapshot.empty) {
        INITIAL_ORDER_ITEMS.forEach(oi => saveToFirestore('order_items', oi.id, oi));
      } else {
        const list: OrderItem[] = [];
        snapshot.forEach(doc => list.push(doc.data() as OrderItem));
        this.set('tuckshop_order_items', list);
        window.dispatchEvent(new CustomEvent('tuckshop_db_updated'));
      }
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'order_items'));

    // SETTINGS
    onSnapshot(collection(db, 'settings'), (snapshot) => {
      if (snapshot.empty) {
        saveToFirestore('settings', 'tuckshop_settings_doc', INITIAL_SETTINGS);
      } else {
        snapshot.forEach(docSnap => {
          if (docSnap.id === 'tuckshop_settings_doc') {
            this.set('tuckshop_settings', docSnap.data() as Settings);
            window.dispatchEvent(new CustomEvent('tuckshop_db_updated'));
          }
        });
      }
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'settings'));

    // SECURITY LOGS
    onSnapshot(collection(db, 'security_logs'), (snapshot) => {
      const list: SecurityLog[] = [];
      snapshot.forEach(doc => list.push(doc.data() as SecurityLog));
      // Sort newest logs first
      list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      this.set('tuckshop_security_logs', list);
      window.dispatchEvent(new CustomEvent('tuckshop_db_updated'));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'security_logs'));

    // TAB PAYMENTS
    onSnapshot(collection(db, 'tab_payments'), (snapshot) => {
      const list: TabPayment[] = [];
      snapshot.forEach(doc => list.push(doc.data() as TabPayment));
      list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      this.set('tuckshop_tab_payments', list);
      window.dispatchEvent(new CustomEvent('tuckshop_db_updated'));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'tab_payments'));

    // CASH RECONCILIATIONS
    onSnapshot(collection(db, 'cash_reconciliations'), (snapshot) => {
      const list: CashReconciliation[] = [];
      snapshot.forEach(doc => list.push(doc.data() as CashReconciliation));
      list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      this.set('tuckshop_cash_reconciliations', list);
      window.dispatchEvent(new CustomEvent('tuckshop_db_updated'));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'cash_reconciliations'));
  }

  // Getters & Setters
  public static getDepartments(): Department[] {
    return this.get('tuckshop_departments', INITIAL_DEPARTMENTS);
  }

  public static getCategories(): Category[] {
    return this.get('tuckshop_categories', INITIAL_CATEGORIES);
  }

  public static setCategories(cats: Category[]): void {
    this.set('tuckshop_categories', cats);
    // Sync into Firebase asynchronously
    cats.forEach(async (c) => {
      try {
        const payload = {
          id: c.id,
          name: c.name,
          is_archived: c.is_archived ?? false
        };
        await setDoc(doc(db, 'categories', c.id), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `categories/${c.id}`);
      }
    });
  }

  public static getProducts(): Product[] {
    const products = this.get<Product[]>('tuckshop_products', INITIAL_PRODUCTS);
    const todayStr = new Date().toISOString().split('T')[0];
    let changed = false;
    const modified = products.map(p => {
      if (p.sale_price !== null && p.sale_end_date && p.sale_end_date < todayStr) {
        changed = true;
        return { ...p, sale_price: null, sale_end_date: null };
      }
      return p;
    });
    if (changed) {
      this.setProducts(modified);
      return modified;
    }
    return products;
  }

  public static setProducts(prods: Product[]): void {
    this.set('tuckshop_products', prods);
    // Sync into Firebase asynchronously
    prods.forEach(async (p) => {
      try {
        await setDoc(doc(db, 'products', p.id), p);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `products/${p.id}`);
      }
    });
  }

  public static getCustomers(): Customer[] {
    return this.get('tuckshop_customers', INITIAL_CUSTOMERS);
  }

  public static setCustomers(custs: Customer[]): void {
    this.set('tuckshop_customers', custs);
    // Sync into Firebase asynchronously
    custs.forEach(async (c) => {
      try {
        await setDoc(doc(db, 'customers', c.id), c);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `customers/${c.id}`);
      }
    });
  }

  public static getOrders(): Order[] {
    return this.get('tuckshop_orders', INITIAL_ORDERS);
  }

  public static setOrders(orders: Order[]): void {
    this.set('tuckshop_orders', orders);
    orders.forEach(async (o) => {
      try {
        await setDoc(doc(db, 'orders', o.id), o);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `orders/${o.id}`);
      }
    });
  }

  public static getOrderItems(): OrderItem[] {
    return this.get('tuckshop_order_items', INITIAL_ORDER_ITEMS);
  }

  public static setOrderItems(items: OrderItem[]): void {
    this.set('tuckshop_order_items', items);
    items.forEach(async (oi) => {
      try {
        await setDoc(doc(db, 'order_items', oi.id), oi);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `order_items/${oi.id}`);
      }
    });
  }

  public static getSettings(): Settings {
    return this.get('tuckshop_settings', INITIAL_SETTINGS);
  }

  public static setSettings(settings: Settings): void {
    this.set('tuckshop_settings', settings);
    // Sync to Firestore settings document
    (async () => {
      try {
        await setDoc(doc(db, 'settings', 'tuckshop_settings_doc'), settings);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'settings/tuckshop_settings_doc');
      }
    })();
  }

  public static getSecurityLogs(): SecurityLog[] {
    return this.get('tuckshop_security_logs', []);
  }

  public static addSecurityLog(event: string, metadata: Record<string, string | number | boolean>): void {
    const logs = this.getSecurityLogs();
    const nextRand = Math.random().toString(36).substring(2, 8);
    const newId = (typeof crypto !== 'undefined' && crypto.randomUUID) 
      ? crypto.randomUUID() 
      : 'log_' + Date.now() + '_' + nextRand;
    const newLog: SecurityLog = {
      id: newId,
      timestamp: new Date().toISOString(),
      event,
      metadata
    };
    logs.unshift(newLog);
    this.set('tuckshop_security_logs', logs.slice(0, 500));
    
    // Sync into Firebase asynchronously
    (async () => {
      try {
        await setDoc(doc(db, 'security_logs', newLog.id), newLog);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `security_logs/${newLog.id}`);
      }
    })();
  }

  public static getTabPayments(): TabPayment[] {
    return this.get('tuckshop_tab_payments', []);
  }

  public static getCashReconciliations(): CashReconciliation[] {
    return this.get('tuckshop_cash_reconciliations', []);
  }

  public static setCashReconciliations(recons: CashReconciliation[]): void {
    this.set('tuckshop_cash_reconciliations', recons);
    recons.forEach(async (r) => {
      try {
        await setDoc(doc(db, 'cash_reconciliations', r.id), r);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `cash_reconciliations/${r.id}`);
      }
    });
  }

  // UI Event Triggers
  public static getUIEventLogs(): UIEventLog[] {
    return this.get('tuckshop_ui_event_logs', []);
  }

  public static triggerResendNotification(title: string, message: string, type: 'info' | 'warning' | 'error' | 'success' = 'info'): void {
    const logs = this.getUIEventLogs();
    const newLog: UIEventLog = {
      id: 'evt_' + Date.now() + Math.random().toString(36).substring(2, 6),
      timestamp: new Date().toISOString(),
      type,
      title,
      message
    };
    logs.unshift(newLog);
    this.set('tuckshop_ui_event_logs', logs.slice(0, 100));
    window.dispatchEvent(new CustomEvent('tuckshop_db_updated'));
  }

  // Custom End of Month Reset tab balances
  public static clearAllTabPurchases(processedBy: 'owner' | 'manager'): void {
    const customers = this.getCustomers();
    const updated = customers.map(c => ({
      ...c,
      current_balance: 0.00
    }));
    this.setCustomers(updated);

    const orders = this.getOrders();
    const updatedOrders = orders.map(o => {
      if (o.payment_method === 'tab' && !o.tab_settled) {
        return { ...o, tab_settled: true };
      }
      return o;
    });
    this.setOrders(updatedOrders);

    this.addSecurityLog('End of Month Tab Billing Reset', { processed_by: processedBy });
    this.triggerResendNotification(
      'Tabs Period Billed & Reset',
      `All customer tab accounts balances set to zero for payroll dispatch. Done by: ${processedBy}`,
      'success'
    );
  }

  // Place Order transaction logic
  public static placeOrder(params: {
    customer_id: string | null;
    payment_method: 'cash' | 'tab' | 'card';
    items: { product: Product; quantity: number }[];
    total: number;
  }): { success: boolean; order?: Order; error?: string } {
    const products = this.getProducts();
    const customers = this.getCustomers();

    for (const item of params.items) {
      const liveProduct = products.find(p => p.id === item.product.id);
      if (!liveProduct) {
        return { success: false, error: `Product "${item.product.name}" no longer exists.` };
      }
      if (!liveProduct.is_active) {
        return { success: false, error: `Product "${item.product.name}" is currently disabled.` };
      }
      if (liveProduct.stock_qty < item.quantity) {
        return { success: false, error: `Insufficient stock for "${item.product.name}". Only ${liveProduct.stock_qty} unit(s) remaining.` };
      }
    }

    let customerObj: Customer | undefined;
    if (params.payment_method === 'tab') {
      if (!params.customer_id) {
        return { success: false, error: 'A customer profile is required for credit tab accounts.' };
      }
      customerObj = customers.find(c => c.id === params.customer_id);
      if (!customerObj) {
        return { success: false, error: 'Customer account not found.' };
      }
      if (!customerObj.tab_enabled) {
        return { success: false, error: `Credit tab feature is not enabled for ${customerObj.name}.` };
      }
      const potentialBalance = Number(customerObj.current_balance) + Number(params.total);
      if (potentialBalance > Number(customerObj.credit_limit)) {
        return { success: false, error: `Transaction exceeds credit threshold. Remaining credit limit: R${(customerObj.credit_limit - customerObj.current_balance).toFixed(2)}.` };
      }
    }

    const orders = this.getOrders();
    const settings = this.getSettings();
    let nextNum = 1;
    if (orders.length > 0) {
      const refs = orders
        .map(o => o.order_reference)
        .filter(ref => ref.startsWith('TS-'))
        .map(ref => parseInt(ref.replace('TS-', ''), 10))
        .filter(num => !isNaN(num));
      if (refs.length > 0) {
        nextNum = Math.max(...refs) + 1;
      }
    }
    const order_reference = 'TS-' + String(nextNum).padStart(4, '0');

    if (params.payment_method === 'tab' && customerObj) {
      const updatedCustomers = customers.map(c => {
        if (c.id === params.customer_id) {
          const rawBal = Number(c.current_balance) + Number(params.total);
          return { ...c, current_balance: parseFloat(rawBal.toFixed(2)) };
        }
        return c;
      });
      this.setCustomers(updatedCustomers);
    }

    const lowStockAlerts: string[] = [];
    const updatedProducts = products.map(p => {
      const orderItem = params.items.find(item => item.product.id === p.id);
      if (orderItem) {
        const nextQty = Math.max(0, p.stock_qty - orderItem.quantity);
        const threshold = p.low_stock_threshold ?? settings.low_stock_default;
        if (nextQty <= threshold && p.stock_qty > threshold) {
          lowStockAlerts.push(`${p.name} drops to low stock of ${nextQty} (Threshold: ${threshold})`);
        }
        return { ...p, stock_qty: nextQty };
      }
      return p;
    });
    this.setProducts(updatedProducts);

    for (const alertMsg of lowStockAlerts) {
      this.triggerResendNotification('Low Stock Alert', alertMsg, 'warning');
      this.addSecurityLog('Low Stock Notification', { alert: alertMsg });
    }

    const nextSfx = Math.random().toString(36).substring(2, 8);
    const orderId = (typeof crypto !== 'undefined' && crypto.randomUUID) 
      ? crypto.randomUUID() 
      : 'o_' + Date.now() + '_' + nextSfx;
    const newOrder: Order = {
      id: orderId,
      order_reference,
      customer_id: params.customer_id,
      payment_method: params.payment_method,
      total: params.total,
      status: 'confirmed',
      created_at: new Date().toISOString()
    };

    orders.push(newOrder);
    this.setOrders(orders);

    const currentItemsList = this.getOrderItems();
    const newItemsAdded: OrderItem[] = [];
    params.items.forEach((item, index) => {
      const lineItem: OrderItem = {
        id: (crypto.randomUUID ? crypto.randomUUID() : 'oi_' + Date.now() + '_' + index),
        order_id: orderId,
        product_id: item.product.id,
        quantity: item.quantity,
        unit_price: item.product.sale_price !== null ? item.product.sale_price : item.product.price
      };
      currentItemsList.push(lineItem);
      newItemsAdded.push(lineItem);
    });
    this.setOrderItems(currentItemsList);

    this.addSecurityLog('Order Completed', { reference: order_reference, total: params.total, payment_method: params.payment_method });

    return { success: true, order: newOrder };
  }

  // Void order implementation
  public static voidOrder(orderId: string, void_reason: string, voidedBy: 'owner' | 'manager'): { success: boolean; error?: string } {
    const orders = this.getOrders();
    const orderIdx = orders.findIndex(o => o.id === orderId);
    if (orderIdx === -1) {
      return { success: false, error: 'Order not found.' };
    }
    const order = orders[orderIdx];
    if (order.status === 'voided') {
      return { success: false, error: 'Order has already been voided.' };
    }

    orders[orderIdx] = {
      ...order,
      status: 'voided',
      void_reason,
      voided_at: new Date().toISOString(),
      voided_by: voidedBy
    };
    this.setOrders(orders);

    if (order.payment_method === 'tab' && order.customer_id) {
      const customers = this.getCustomers();
      const updatedCustomers = customers.map(c => {
        if (c.id === order.customer_id) {
          const restoredBal = Math.max(0, Number(c.current_balance) - Number(order.total));
          return { ...c, current_balance: parseFloat(restoredBal.toFixed(2)) };
        }
        return c;
      });
      this.setCustomers(updatedCustomers);
    }

    const orderItems = this.getOrderItems().filter(oi => oi.order_id === orderId);
    const products = this.getProducts();
    const updatedProducts = products.map(p => {
      const itemToRestore = orderItems.find(oi => oi.product_id === p.id);
      if (itemToRestore) {
        return { ...p, stock_qty: p.stock_qty + itemToRestore.quantity };
      }
      return p;
    });
    this.setProducts(updatedProducts);

    this.addSecurityLog('Order Voided', { reference: order.order_reference, voided_by: voidedBy, reason: void_reason });
    this.triggerResendNotification('Order Voided', `Transaction ${order.order_reference} has been voided by ${voidedBy} for: "${void_reason}". Stock restored.`, 'info');

    return { success: true };
  }

  // Mark tab balance as paid
  public static markTabAsPaid(customerId: string, amount: number, processedBy: 'owner' | 'manager'): void {
    const customers = this.getCustomers();
    const customer = customers.find(c => c.id === customerId);
    if (!customer) return;

    const oldBalance = customer.current_balance;
    const finalBal = Math.max(0, Number(customer.current_balance) - Number(amount));

    const updated = customers.map(c => {
      if (c.id === customerId) {
        return { ...c, current_balance: parseFloat(finalBal.toFixed(2)) };
      }
      return c;
    });
    this.setCustomers(updated);

    // Also mark customer's active tab orders as settled so they start fresh
    const orders = this.getOrders();
    const updatedOrders = orders.map(o => {
      if (o.customer_id === customerId && o.payment_method === 'tab' && !o.tab_settled) {
        return { ...o, tab_settled: true };
      }
      return o;
    });
    this.setOrders(updatedOrders);

    const payments = this.getTabPayments();
    const newPayment: TabPayment = {
      id: crypto.randomUUID ? crypto.randomUUID() : 'p_' + Date.now(),
      customer_id: customerId,
      amount: amount,
      processed_by: processedBy,
      created_at: new Date().toISOString()
    };
    payments.unshift(newPayment);
    this.set('tuckshop_tab_payments', payments);

    // Sync to Firestore Tab Payments
    (async () => {
      try {
        await setDoc(doc(db, 'tab_payments', newPayment.id), newPayment);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `tab_payments/${newPayment.id}`);
      }
    })();

    this.addSecurityLog('Tab Balance Payment Received', { customer: customer.name, amount_paid: amount, balance_restored: finalBal });
    this.triggerResendNotification(
      'Tab Payment Logged',
      `R${amount.toFixed(2)} received from ${customer.name}. Debt balance reduced from R${oldBalance.toFixed(2)} to R${finalBal.toFixed(2)}.`,
      'success'
    );
  }
}
