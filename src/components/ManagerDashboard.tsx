/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { 
  Building2, 
  FolderPlus, 
  LayoutDashboard, 
  Package, 
  Wallet, 
  Users, 
  FileSpreadsheet, 
  LogOut, 
  Settings2, 
  TrendingUp, 
  AlertCircle, 
  Clock, 
  ArrowLeft,
  ChevronDown,
  Trash2,
  Lock,
  Download,
  Upload,
  UserPlus,
  RefreshCw,
  Search,
  CheckCircle,
  XCircle,
  FileText,
  DollarSign,
  CreditCard,
  BarChart3,
  Award,
  ShoppingBag
} from 'lucide-react';
import { LocalDb, hashPin } from '../db/localDb';
import { 
  Product, 
  Customer, 
  Order, 
  OrderItem,
  Category, 
  Department, 
  Settings, 
  SecurityLog,
  TabPayment,
  CashReconciliation
} from '../types';

interface ManagerDashboardProps {
  onBackToKiosk: () => void;
}

type BackEndTab = 'dashboard' | 'products' | 'tabs' | 'customers' | 'orders' | 'reports' | 'salesAnalytics' | 'billing' | 'settings';

export default function ManagerDashboard({ onBackToKiosk }: ManagerDashboardProps) {
  // Session details stored in localStorage on authentication
  const [adminRole, setAdminRole] = useState<'owner' | 'manager'>('manager');
  const [sessionExpiry, setSessionExpiry] = useState<string>('');
  const [activeTab, setActiveTab] = useState<BackEndTab>('dashboard');

  // Loading database states
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [settings, setSettings] = useState<Settings>(LocalDb.getSettings());
  const [securityLogs, setSecurityLogs] = useState<SecurityLog[]>([]);
  const [tabPayments, setTabPayments] = useState<TabPayment[]>([]);
  const [cashRecons, setCashRecons] = useState<CashReconciliation[]>([]);
  const [uiLogs, setUiLogs] = useState<any[]>([]);

  // Search/Filters per section
  const [productFilter, setProductFilter] = useState('');
  const [productCatFilter, setProductCatFilter] = useState('all');
  const [customerSearch, setCustomerSearch] = useState('');
  const [orderQuery, setOrderQuery] = useState('');
  const [orderPayFilter, setOrderPayFilter] = useState('all');

  // Daily Cash Reconciliation form values (Dashboard)
  const [openingFloat, setOpeningFloat] = useState<number>(350);
  const [actualCashValue, setActualCashValue] = useState<number>(350);
  const [reconciliationSaved, setReconciliationSaved] = useState(false);

  // Add Product Form inputs
  const [newProdName, setNewProdName] = useState('');
  const [newProdCat, setNewProdCat] = useState('');
  const [newProdCostPrice, setNewProdCostPrice] = useState<number>(10);
  const [newProdSellPrice, setNewProdSellPrice] = useState<number>(15);
  const [newProdStock, setNewProdStock] = useState<number>(10);
  const [newProdThreshold, setNewProdThreshold] = useState<number>(5);
  const [newProdSalePrice, setNewProdSalePrice] = useState<string>('');
  const [newProdSaleEndDate, setNewProdSaleEndDate] = useState<string>('');
  const [productEditId, setProductEditId] = useState<string | null>(null);
  const [newProdImageUrl, setNewProdImageUrl] = useState<string | null>(null);

  // CSV Import details
  const [csvFileContent, setCsvFileContent] = useState('');
  const [bulkImportSuccess, setBulkImportSuccess] = useState('');

  // Selected invoice view on Tab Accounts tab
  const [selectedInvoiceCustomer, setSelectedInvoiceCustomer] = useState<Customer | null>(null);

  // Settings modification fields
  const [settingsName, setSettingsName] = useState('');
  const [settingsLogo, setSettingsLogo] = useState('');
  const [settingsVat, setSettingsVat] = useState<number>(15);
  const [settingsVatNum, setSettingsVatNum] = useState('');
  const [settingsEmail, setSettingsEmail] = useState('');
  const [settingsContact, setSettingsContact] = useState('');
  const [settingsHours, setSettingsHours] = useState('');
  const [settingsStatus, setSettingsStatus] = useState<'open' | 'closed'>('open');
  const [settingsFooter, setSettingsFooter] = useState('');
  const [settingsEnableCash, setSettingsEnableCash] = useState(true);
  const [settingsEnableTab, setSettingsEnableTab] = useState(true);
  const [settingsEnableCard, setSettingsEnableCard] = useState(true);
  const [tempNewPIN, setTempNewPIN] = useState('');
  const [tempPINRole, setTempPINRole] = useState<'owner' | 'manager'>('manager');
  const [pinChangeMsg, setPinChangeMsg] = useState('');

  // Category manager fields
  const [newCategoryName, setNewCategoryName] = useState('');

  // Load database structures
  const reloadDb = () => {
    setCategories(LocalDb.getCategories());
    setProducts(LocalDb.getProducts());
    setCustomers(LocalDb.getCustomers());
    setOrders(LocalDb.getOrders());
    setOrderItems(LocalDb.getOrderItems());
    setDepartments(LocalDb.getDepartments());
    setSettings(LocalDb.getSettings());
    setSecurityLogs(LocalDb.getSecurityLogs());
    setTabPayments(LocalDb.getTabPayments());
    setCashRecons(LocalDb.getCashReconciliations());
    setUiLogs(LocalDb.getUIEventLogs());
  };

  useEffect(() => {
    // Session load checks
    const roleToken = localStorage.getItem('tuckshop_admin_role') as 'owner' | 'manager' | null;
    const expiryToken = localStorage.getItem('tuckshop_admin_expires');
    
    if (roleToken) {
      setAdminRole(roleToken);
    }
    if (expiryToken) {
      setSessionExpiry(expiryToken);
    }

    reloadDb();

    // Fill settings inputs Initially
    const curSettings = LocalDb.getSettings();
    setSettingsName(curSettings.shop_name);
    setSettingsLogo(curSettings.shop_logo);
    setSettingsVat(curSettings.vat_rate);
    setSettingsVatNum(curSettings.vat_number);
    setSettingsEmail(curSettings.owner_email);
    setSettingsContact(curSettings.owner_contact);
    setSettingsHours(curSettings.trading_hours);
    setSettingsStatus(curSettings.shop_status);
    setSettingsFooter(curSettings.receipt_footer);
    setSettingsEnableCash(curSettings.enable_cash);
    setSettingsEnableTab(curSettings.enable_tab);
    setSettingsEnableCard(curSettings.enable_card);

    // Dynamic session timer interval
    const sessionTimer = setInterval(() => {
      const activeExpiry = localStorage.getItem('tuckshop_admin_expires');
      if (activeExpiry && new Date() > new Date(activeExpiry)) {
        handleLogout();
      }
    }, 1000);

    const updateSessionExpiration = () => {
      const nextExpiry = new Date(Date.now() + 20 * 60 * 1000).toISOString(); // extend 20m on mouse
      localStorage.setItem('tuckshop_admin_expires', nextExpiry);
      setSessionExpiry(nextExpiry);
    };

    window.addEventListener('mousemove', updateSessionExpiration);
    window.addEventListener('click', updateSessionExpiration);

    // Real-time Firebase database listener
    const handleDbUpdate = () => {
      reloadDb();
    };
    window.addEventListener('tuckshop_db_updated', handleDbUpdate);

    return () => {
      clearInterval(sessionTimer);
      window.removeEventListener('mousemove', updateSessionExpiration);
      window.removeEventListener('click', updateSessionExpiration);
      window.removeEventListener('tuckshop_db_updated', handleDbUpdate);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('tuckshop_admin_role');
    localStorage.removeItem('tuckshop_admin_expires');
    LocalDb.addSecurityLog('Manager Session Logout', { role: adminRole });
    onBackToKiosk();
  };

  // Helper calculation for profit markup metrics
  const getProductMetrics = (prod: Product) => {
    const cost = (prod.cost_price !== undefined && prod.cost_price !== null) ? prod.cost_price : prod.price * 0.65;
    const price = prod.sale_price !== null ? prod.sale_price : prod.price;
    const marginAmount = price - cost;
    const marginPct = price > 0 ? (marginAmount / price) * 100 : 0;
    const markupPct = cost > 0 ? (marginAmount / cost) * 100 : 0;
    return {
      cost,
      marginAmount,
      marginPct,
      markupPct
    };
  };

  // ADD or EDIT PRODUCT Actions
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName || !newProdCat) {
      alert('Product name and category are required.');
      return;
    }

    const priceNum = parseFloat(String(newProdSellPrice));
    const salePriceNum = newProdSalePrice ? parseFloat(newProdSalePrice) : null;
    const costPriceNum = parseFloat(String(newProdCostPrice)) || 0;
    
    const prodList = LocalDb.getProducts();

    if (productEditId) {
      // Modify
      const updated = prodList.map(p => {
        if (p.id === productEditId) {
          return {
            ...p,
            name: newProdName,
            category_id: newProdCat,
            price: priceNum,
            sale_price: salePriceNum,
            sale_end_date: newProdSaleEndDate || null,
            stock_qty: parseInt(String(newProdStock), 10),
            low_stock_threshold: parseInt(String(newProdThreshold), 10),
            image_url: newProdImageUrl,
            cost_price: costPriceNum
          };
        }
        return p;
      });
      LocalDb.setProducts(updated);
      LocalDb.triggerResendNotification('Inventory Updated', `Tuck shop specifications updated for "${newProdName}".`, 'info');
      LocalDb.addSecurityLog('Product Updated', { name: newProdName, price: priceNum });
    } else {
      // Create new
      const newProd: Product = {
        id: 'p_custom_' + Date.now(),
        name: newProdName,
        category_id: newProdCat,
        price: priceNum,
        sale_price: salePriceNum,
        sale_end_date: newProdSaleEndDate || null,
        stock_qty: parseInt(String(newProdStock), 10),
        low_stock_threshold: parseInt(String(newProdThreshold), 10),
        image_url: newProdImageUrl,
        is_active: true,
        cost_price: costPriceNum
      };
      prodList.push(newProd);
      LocalDb.setProducts(prodList);
      LocalDb.triggerResendNotification('New Product Added', `"${newProdName}" added successfully to tuck shop catalog.`, 'success');
      LocalDb.addSecurityLog('Product Created', { name: newProdName, price: priceNum });
    }

    // Reset inputs
    setNewProdName('');
    setNewProdCat('');
    setNewProdCostPrice(10);
    setNewProdSellPrice(15);
    setNewProdStock(10);
    setNewProdThreshold(5);
    setNewProdSalePrice('');
    setNewProdSaleEndDate('');
    setProductEditId(null);
    setNewProdImageUrl(null);
    reloadDb();
  };

  const handleEditProductClick = (p: Product) => {
    setProductEditId(p.id);
    setNewProdName(p.name);
    setNewProdCat(p.category_id || '');
    setNewProdCostPrice(p.cost_price !== undefined && p.cost_price !== null ? p.cost_price : Math.round(p.price * 0.65 * 100) / 100);
    setNewProdSellPrice(p.price);
    setNewProdStock(p.stock_qty);
    setNewProdThreshold(p.low_stock_threshold);
    setNewProdSalePrice(p.sale_price ? String(p.sale_price) : '');
    setNewProdSaleEndDate(p.sale_end_date || '');
    setNewProdImageUrl(p.image_url);
  };

  const handleImageUploadChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.includes('jpeg') && !file.type.includes('png') && !file.type.includes('jpg')) {
      alert('Please upload a JPEG or PNG image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 250;
        const MAX_HEIGHT = 250;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL(file.type || 'image/jpeg', 0.8);
          setNewProdImageUrl(dataUrl);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteProduct = (prodId: string, name: string) => {
    if (!window.confirm(`Delete product "${name}"?`)) return;
    const list = LocalDb.getProducts().filter(p => p.id !== prodId);
    LocalDb.setProducts(list);
    LocalDb.triggerResendNotification('Product Deleted', `"${name}" removed from catalogue.`, 'info');
    reloadDb();
  };

  // Toggle active/inactive
  const handleToggleProductActive = (prodId: string, current: boolean) => {
    const list = LocalDb.getProducts().map(p => {
      if (p.id === prodId) {
        return { ...p, is_active: !current };
      }
      return p;
    });
    LocalDb.setProducts(list);
    reloadDb();
  };

  // CSV Mock Loader
  const handleCSVImportSimulator = () => {
    if (!csvFileContent) {
      alert('Please paste some sample CSV records.');
      return;
    }
    // Expected format: Name,Category,Price,Cost,Stock
    const lines = csvFileContent.split('\n');
    let importedCount = 0;
    const list = LocalDb.getProducts();
    const categoriesList = LocalDb.getCategories();

    for (const line of lines) {
      const cols = line.split(',');
      if (cols.length >= 3 && cols[0].trim() && isNaN(Number(cols[0]))) {
        const pName = cols[0].trim();
        const catName = cols[1]?.trim() || 'Snacks';
        const price = parseFloat(cols[2]?.trim() || '15');
        const cost = parseFloat(cols[3]?.trim() || String(price * 0.65));
        const stock = parseInt(cols[4]?.trim() || '20', 10);

        // Find or create category
        let catObj = categoriesList.find(c => c.name.toLowerCase() === catName.toLowerCase());
        if (!catObj) {
          const randSfx = Math.random().toString(36).substring(2, 6);
          catObj = { id: 'c_csv_' + Date.now() + '_' + randSfx, name: catName, is_archived: false };
          categoriesList.push(catObj);
        }

        const newProd: Product = {
          id: 'p_csv_' + Date.now() + '_' + importedCount,
          name: pName,
          category_id: catObj.id,
          price,
          sale_price: null,
          sale_end_date: null,
          stock_qty: stock,
          low_stock_threshold: 4,
          image_url: null,
          is_active: true,
          cost_price: cost
        };
        list.push(newProd);
        importedCount++;
      }
    }

    if (importedCount > 0) {
      LocalDb.setProducts(list);
      LocalDb.setCategories(categoriesList);
      setBulkImportSuccess(`Success! Seeded / Uploaded ${importedCount} items from spreadsheet logs.`);
      setCsvFileContent('');
      reloadDb();
    } else {
      alert('Parsing failure. Ensure standard columns (Product Name, Category, Price, Cost, Stock)');
    }
  };

  // Create Category
  const handleAddCategory = () => {
    if (!newCategoryName) return;
    const list = LocalDb.getCategories();
    if (list.some(c => c.name.toLowerCase() === newCategoryName.toLowerCase())) {
      alert('Category already exists.');
      return;
    }
    const randSfx = Math.random().toString(36).substring(2, 6);
    const nextCat = { id: 'cat_' + Date.now() + '_' + randSfx, name: newCategoryName, is_archived: false };
    list.push(nextCat);
    LocalDb.setCategories(list);
    setNewCategoryName('');
    reloadDb();
  };

  // Update Settings action (Owner only)
  const handleSaveSettings = () => {
    if (adminRole !== 'owner') {
      alert('Insufficient credentials. Owner clearance is required.');
      return;
    }
    const updatedSettings: Settings = {
      ...settings,
      shop_name: settingsName,
      shop_logo: settingsLogo,
      vat_rate: Number(settingsVat),
      vat_number: settingsVatNum,
      owner_email: settingsEmail,
      owner_contact: settingsContact,
      trading_hours: settingsHours,
      shop_status: settingsStatus,
      receipt_footer: settingsFooter,
      enable_cash: settingsEnableCash,
      enable_tab: settingsEnableTab,
      enable_card: settingsEnableCard
    };
    LocalDb.setSettings(updatedSettings);
    setSettings(updatedSettings);
    LocalDb.triggerResendNotification('Configurations Saved', 'Owner settings saved securely to tuck shop storage.', 'success');
    alert('Settings updated successfully!');
    reloadDb();
  };

  // Set New PIN controls
  const handleUpdatePIN = async () => {
    if (adminRole !== 'owner') return;
    if (tempNewPIN.length < 6 || isNaN(Number(tempNewPIN))) {
      setPinChangeMsg('PIN must be a 6 digit number.');
      return;
    }
    const nextHash = await hashPin(tempNewPIN);
    const updated = LocalDb.getSettings();
    if (tempPINRole === 'owner') {
      updated.owner_pin_hash = nextHash;
      setPinChangeMsg('Owner PIN has been updated successfully!');
    } else {
      updated.manager_pin_hash = nextHash;
      setPinChangeMsg('Manager PIN has been updated successfully!');
    }
    LocalDb.setSettings(updated);
    setTempNewPIN('');
    reloadDb();
  };

  // Void order click event
  const handleVoidOrderAction = (orderId: string, reference: string) => {
    if (adminRole !== 'owner') {
      alert('Security lock: Void operations can only be authorized by Owner credentials.');
      return;
    }
    const reason = window.prompt(`Enter reasons for voiding transaction ${reference}:`);
    if (reason === null) return;
    if (!reason.trim()) {
      alert('Void reason is mandatory.');
      return;
    }

    const res = LocalDb.voidOrder(orderId, reason, 'owner');
    if (res.success) {
      alert(`Order ${reference} successfully voided. Stock returned.`);
      reloadDb();
    } else {
      alert(res.error);
    }
  };

  // Tab Month End Clear All (Owner only)
  const handleMonthEndClear = () => {
    if (adminRole !== 'owner') {
      alert('Owner permissions required.');
      return;
    }
    if (!window.confirm('WARNING: This will set all customer balances to zero for payroll dispatch. Proceed?')) return;
    LocalDb.clearAllTabPurchases('owner');
    alert('End of Month tabulation reset completed successfully!');
    reloadDb();
  };

  // Mark balance as paid cash
  const handleLogTabPayment = (customerId: string, defaultAmount: number) => {
    const input = window.prompt(`Enter cash payment received (Default R${defaultAmount.toFixed(2)}):`, String(defaultAmount));
    if (input === null) return;
    const val = parseFloat(input);
    if (isNaN(val) || val <= 0) {
      alert('Invalid decimal amount.');
      return;
    }
    LocalDb.markTabAsPaid(customerId, val, adminRole);
    reloadDb();
  };

  // Get itemized breakdown for a selected customer's active tab orders
  const getUserItemsBreakdown = (customerId: string) => {
    const userOrders = orders.filter(
      o => o.customer_id === customerId && o.status === 'confirmed' && o.payment_method === 'tab' && !o.tab_settled
    );
    const breakdown: { [productName: string]: { quantity: number; unitPrice: number; total: number } } = {};

    userOrders.forEach(o => {
      const itemsForOrder = orderItems.filter(oi => oi.order_id === o.id);
      itemsForOrder.forEach(oi => {
        const prod = products.find(p => p.id === oi.product_id);
        const name = prod ? prod.name : 'Unknown Product';

        if (!breakdown[name]) {
          breakdown[name] = {
            quantity: 0,
            unitPrice: oi.unit_price,
            total: 0
          };
        }
        breakdown[name].quantity += oi.quantity;
        breakdown[name].total += oi.quantity * oi.unit_price;
      });
    });

    return Object.entries(breakdown).map(([name, info]) => ({
      name,
      ...info
    }));
  };

  // Draw Invoice onto a 2x scaled crisp canvas for PNG and JPEG download
  const drawInvoiceToCanvas = (
    client: Customer,
    groupedItems: { name: string; quantity: number; unitPrice: number; total: number }[],
    totalAmount: number
  ) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const rowHeight = 35;
    const headerHeight = 260;
    const bankHeight = 180;
    const footerHeight = 80;
    const totalHeight = headerHeight + (groupedItems.length > 0 ? groupedItems.length * rowHeight : 50) + 80 + bankHeight + footerHeight;

    const scale = 2;
    canvas.width = 800 * scale;
    canvas.height = totalHeight * scale;
    ctx.scale(scale, scale);

    // Page white background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 800, totalHeight);

    // Elegant Top Header Banner Accent
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 800, 90);

    // Shop Title
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
    ctx.fillText(settings.shop_name.toUpperCase(), 40, 52);

    ctx.fillStyle = '#00B8CC';
    ctx.font = 'bold 11px system-ui, -apple-system, sans-serif';
    ctx.fillText('MONTHLY STATEMENT & TAX INVOICE', 40, 72);

    // Metadata Right Align Box
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(400, 20, 360, 50);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.strokeRect(400, 20, 360, 50);

    ctx.fillStyle = '#475569';
    ctx.font = 'normal 10px system-ui, -apple-system, sans-serif';
    ctx.fillText('ISSUED:', 415, 39);
    ctx.fillText('ACCOUNT REFERENCE:', 415, 54);

    const todayStr = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 10px system-ui, -apple-system, sans-serif';
    ctx.fillText(todayStr, 475, 39);
    ctx.fillText(`${client.name.toUpperCase()}`, 540, 54);

    // Client Details Left column
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 12px system-ui, -apple-system, sans-serif';
    ctx.fillText('BILL TO:', 40, 130);
    ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
    ctx.fillText(client.name, 40, 152);

    const deptObj = departments.find(d => d.id === client.department_id);
    ctx.fillStyle = '#64748b';
    ctx.font = 'normal 11px system-ui, -apple-system, sans-serif';
    ctx.fillText(`Department: ${deptObj?.name || 'Other'}`, 40, 170);
    ctx.fillText(`Contact Support: ${settings.owner_email || 'ulnpsocial@gmail.com'}`, 40, 186);

    // Section outline
    ctx.fillStyle = '#00B8CC';
    ctx.font = 'bold 11px system-ui, -apple-system, sans-serif';
    ctx.fillText('ACCOUNT STATUS & TREASURY RECORDS', 40, 215);

    ctx.strokeStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(40, 225);
    ctx.lineTo(760, 225);
    ctx.stroke();

    // Table head
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 10px system-ui, -apple-system, sans-serif';
    ctx.fillText('ITEM NAME / PARTICULARS', 45, 245);
    ctx.fillText('QTY', 420, 245);
    ctx.fillText('UNIT PRICE', 510, 245);
    ctx.fillText('TOTAL AMOUNT', 650, 245);

    // Draw Items
    let curY = 260;
    ctx.strokeStyle = '#e2e8f0';

    if (groupedItems.length === 0) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'italic 11px system-ui, -apple-system, sans-serif';
      ctx.fillText('No purchases recorded this monthly cycle.', 45, curY + 12);
      curY += 50;
    } else {
      groupedItems.forEach((item, index) => {
        if (index % 2 === 1) {
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(40, curY - 14, 720, rowHeight);
        }

        ctx.fillStyle = '#1e293b';
        ctx.font = 'bold 11px system-ui, -apple-system, sans-serif';
        ctx.fillText(item.name, 45, curY + 8);

        ctx.fillStyle = '#475569';
        ctx.font = 'normal 11px system-ui, -apple-system, sans-serif';
        ctx.fillText(String(item.quantity), 422, curY + 8);
        ctx.fillText(`R${item.unitPrice.toFixed(2)}`, 512, curY + 8);

        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 11px system-ui, -apple-system, sans-serif';
        ctx.fillText(`R${item.total.toFixed(2)}`, 652, curY + 8);

        ctx.beginPath();
        ctx.moveTo(40, curY + 21);
        ctx.lineTo(760, curY + 21);
        ctx.stroke();

        curY += rowHeight;
      });
    }

    // Grand total
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(40, curY + 10, 720, 45);

    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 11px system-ui, -apple-system, sans-serif';
    ctx.fillText('GRAND TOTAL DEBIT OUTSTANDING', 60, curY + 36);

    ctx.fillStyle = '#00B8CC';
    ctx.font = 'extrabold 18px system-ui, -apple-system, sans-serif';
    ctx.fillText(`R${totalAmount.toFixed(2)}`, 640, curY + 38);

    // Banking Details Section layout
    const bankY = curY + 75;
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(40, bankY, 720, 135);
    ctx.strokeStyle = '#cbd5e1';
    ctx.strokeRect(40, bankY, 720, 135);

    ctx.fillStyle = '#0c1c24';
    ctx.font = 'bold 11px system-ui, -apple-system, sans-serif';
    ctx.fillText('OFFICIAL SETTLEMENT BANKING DETAILS', 60, bankY + 25);

    ctx.fillStyle = '#475569';
    ctx.font = 'semibold 10px system-ui, -apple-system, sans-serif';
    ctx.fillText('BANK:', 60, bankY + 50);
    ctx.fillText('ACCOUNT NO:', 60, bankY + 70);
    ctx.fillText('HOLDER:', 60, bankY + 95);

    ctx.fillText('ACCOUNT TYPE:', 410, bankY + 50);
    ctx.fillText('BRANCH CODE:', 410, bankY + 70);
    ctx.fillText('PAYMENT REF:', 410, bankY + 95);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 10px system-ui, -apple-system, sans-serif';
    ctx.fillText('Capitec', 160, bankY + 50);
    ctx.fillText('2449757941', 160, bankY + 70);
    ctx.fillText('Miss Amy Lewis', 160, bankY + 95);

    ctx.fillText('Savings', 510, bankY + 50);
    ctx.fillText('470010', 510, bankY + 70);

    // Reference styling highlight 
    ctx.fillStyle = '#2563eb';
    ctx.font = 'bold 11px system-ui, -apple-system, sans-serif';
    ctx.fillText(`${client.name.toUpperCase()}`, 510, bankY + 95);

    // Footer lines
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'italic 10px system-ui, -apple-system, sans-serif';
    ctx.fillText('Thank you for shopping at our tuck shop. Please process payments before next monthly payroll closure.', 40, bankY + 165);

    return canvas;
  };

  // Triggers print view optimized saving as PDF
  const handlePrintInvoicePDF = (client: Customer) => {
    const groupedItems = getUserItemsBreakdown(client.id);
    const deptObj = departments.find(d => d.id === client.department_id);
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("Please allow popups to open the PDF invoice print interface.");
      return;
    }

    const itemsHtml = groupedItems.length === 0 ? `
      <tr>
        <td colspan="4" style="padding: 20px; text-align: center; color: #94a3b8; font-style: italic;">
          No purchases recorded this monthly cycle.
        </td>
      </tr>
    ` : groupedItems.map((item, index) => `
      <tr style="background-color: ${index % 2 === 1 ? '#f8fafc' : '#ffffff'}; border-bottom: 1px solid #e2e8f0;">
        <td style="padding: 10px 15px; font-weight: bold; color: #1e293b;">${item.name}</td>
        <td style="padding: 10px; text-align: center; color: #475569;">${item.quantity}</td>
        <td style="padding: 10px; text-align: right; color: #475569;">R${item.unitPrice.toFixed(2)}</td>
        <td style="padding: 10px 15px; text-align: right; font-weight: bold; color: #0f172a;">R${item.total.toFixed(2)}</td>
      </tr>
    `).join('');

    const todayStr = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

    printWindow.document.write(`
      <html>
        <head>
          <title>Invoice - ${client.name}</title>
          <style>
            body {
              font-family: system-ui, -apple-system, sans-serif;
              margin: 0;
              padding: 40px;
              color: #1e293b;
              background-color: #ffffff;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .header-accent {
              background-color: #0f172a;
              color: #ffffff;
              padding: 30px;
              border-radius: 12px;
              margin-bottom: 30px;
            }
            .header-accent h1 {
              margin: 0;
              font-size: 24px;
              font-weight: 800;
              letter-spacing: -0.025em;
            }
            .header-accent p {
              margin: 5px 0 0 0;
              font-size: 11px;
              font-weight: bold;
              color: #00B8CC;
              text-transform: uppercase;
            }
            .cols {
              display: flex;
              justify-content: space-between;
              margin-bottom: 30px;
            }
            .meta-box {
              border: 1px solid #e2e8f0;
              background-color: #f8fafc;
              padding: 15px;
              border-radius: 8px;
              font-size: 12px;
              min-width: 280px;
            }
            .customer-details h3 {
              margin: 0;
              font-size: 18px;
              font-weight: 800;
              color: #0f172a;
            }
            .customer-details p {
              margin: 5px 0;
              font-size: 12px;
              color: #64748b;
            }
            .invoice-table {
              width: 100%;
              border-collapse: collapse;
              font-size: 12px;
              margin-bottom: 30px;
            }
            .invoice-table th {
              background-color: #f1f5f9;
              color: #475569;
              font-weight: bold;
              text-transform: uppercase;
              padding: 12px 15px;
              text-align: left;
              font-size: 10px;
            }
            .grand-total {
              background-color: #f1f5f9;
              padding: 15px 20px;
              border-radius: 8px;
              display: flex;
              justify-content: space-between;
              align-items: center;
              font-weight: 800;
              font-size: 14px;
              margin-bottom: 40px;
            }
            .grand-total-amount {
              font-size: 20px;
              color: #00B8CC;
            }
            .bank-details {
              border: 1px solid #cbd5e1;
              background-color: #f8fafc;
              padding: 20px;
              border-radius: 12px;
              margin-bottom: 45px;
              font-size: 11px;
            }
            .bank-details h4 {
              margin: 0 0 15px 0;
              color: #0c1c24;
              text-transform: uppercase;
              font-size: 11px;
              letter-spacing: 0.05em;
              font-weight: bold;
            }
            .bank-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 10px 30px;
            }
            .bank-row {
              display: flex;
              justify-content: space-between;
              border-bottom: 1px dashed #e2e8f0;
              padding-bottom: 4px;
            }
            .bank-label {
              color: #475569;
              font-weight: 600;
            }
            .bank-value {
              color: #0f172a;
              font-weight: bold;
            }
            .ref-highlight {
              color: #2563eb;
              text-transform: uppercase;
            }
            .footer-note {
              text-align: center;
              font-size: 10px;
              color: #64748b;
              font-style: italic;
              margin-top: 20px;
            }
            @media print {
              body {
                padding: 0;
              }
            }
          </style>
        </head>
        <body>
          <div class="header-accent">
            <h1>${settings.shop_name.toUpperCase()}</h1>
            <p>Monthly Statement & Tax Invoice</p>
          </div>

          <div class="cols">
            <div class="customer-details">
              <p style="text-transform: uppercase; font-size: 10px; font-weight: bold; color: #64748b; margin-bottom: 2px;">Bill To:</p>
              <h3>${client.name}</h3>
              <p>Department: ${deptObj?.name || 'Other'}</p>
              <p>Email: ${settings.owner_email || 'ulnpsocial@gmail.com'}</p>
            </div>
            
            <div class="meta-box">
              <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                <span style="color: #64748b; font-weight: bold;">Date Issued:</span>
                <span style="font-weight: bold;">${todayStr}</span>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span style="color: #64748b; font-weight: bold;">Payment Reference:</span>
                <span style="font-weight: bold; color: #2563eb; text-transform: uppercase;">${client.name}</span>
              </div>
            </div>
          </div>

          <h3 style="font-size: 11px; text-transform: uppercase; color: #00B8CC; margin-top: 20px; margin-bottom: 8px; letter-spacing: 0.05em;">Account Status & Purchases</h3>
          <table class="invoice-table">
            <thead>
              <tr>
                <th style="width: 50%;">Item Name / Particulars</th>
                <th style="width: 15%; text-align: center;">Qty</th>
                <th style="width: 15%; text-align: right;">Unit Price</th>
                <th style="width: 20%; text-align: right;">Total Amount</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>

          <div class="grand-total">
            <span>GRAND TOTAL DEBIT OUTSTANDING</span>
            <span class="grand-total-amount">R${client.current_balance.toFixed(2)}</span>
          </div>

          <div class="bank-details">
            <h4>Official Settlement Banking Details</h4>
            <div class="bank-grid">
              <div>
                <div class="bank-row">
                  <span class="bank-label">Bank:</span>
                  <span class="bank-value">Capitec</span>
                </div>
                <div class="bank-row" style="margin-top: 8px;">
                  <span class="bank-label">Account Number:</span>
                  <span class="bank-value">2449757941</span>
                </div>
                <div class="bank-row" style="margin-top: 8px;">
                  <span class="bank-label">Account Holder:</span>
                  <span class="bank-value">Miss Amy Lewis</span>
                </div>
              </div>
              <div>
                <div class="bank-row">
                  <span class="bank-label">Account Type:</span>
                  <span class="bank-value">Savings</span>
                </div>
                <div class="bank-row" style="margin-top: 8px;">
                  <span class="bank-label">Branch Code:</span>
                  <span class="bank-value">470010</span>
                </div>
                <div class="bank-row" style="margin-top: 8px;">
                  <span class="bank-label">Reference:</span>
                  <span class="bank-value ref-highlight">${client.name}</span>
                </div>
              </div>
            </div>
          </div>

          <p class="footer-note">Thank you for shopping at our tuck shop. Please process payments before next monthly payroll closure.</p>

          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Triggers image format download (PNG/JPEG)
  const handleDownloadInvoiceImage = (client: Customer, format: 'png' | 'jpeg') => {
    const groupedItems = getUserItemsBreakdown(client.id);
    const canvas = drawInvoiceToCanvas(client, groupedItems, client.current_balance);
    if (!canvas) {
      alert("Error drawing invoice canvas.");
      return;
    }

    const mimeType = format === 'jpeg' ? 'image/jpeg' : 'image/png';
    const quality = format === 'jpeg' ? 0.95 : undefined;
    
    try {
      const link = document.createElement('a');
      link.download = `Invoice_${client.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.${format}`;
      link.href = canvas.toDataURL(mimeType, quality);
      link.click();
    } catch (e) {
      console.error(e);
      alert("Error downloading image: " + e);
    }
  };

  // Save Cash Reconciliation record (Opening & Variance closed logs)
  const handleSaveCashReconciliation = () => {
    if (adminRole !== 'owner') {
      alert('Variance closed entries lock: Owner permissions required.');
      return;
    }
    const todayStr = new Date().toISOString().split('T')[0];
    
    // Calculate expected cash dynamically
    // expected_cash = opening_float + today's cash sales
    const todayOrders = orders.filter(o => o.created_at.split('T')[0] === todayStr && o.status === 'confirmed');
    const todayCashSales = todayOrders.filter(o => o.payment_method === 'cash').reduce((sum, o) => sum + o.total, 0);
    const expected = openingFloat + todayCashSales;
    const variance = actualCashValue - expected;

    const list = LocalDb.getCashReconciliations();
    // Delete existing today entry first
    const clean = list.filter(r => r.date !== todayStr);

    const record: CashReconciliation = {
      id: 'recon_' + Date.now(),
      date: todayStr,
      opening_float: openingFloat,
      expected_cash: expected,
      actual_cash: actualCashValue,
      variance,
      created_by: 'owner',
      created_at: new Date().toISOString()
    };

    clean.unshift(record);
    LocalDb.setCashReconciliations(clean);
    setCashRecons(clean);
    setReconciliationSaved(true);
    LocalDb.addSecurityLog('Cash Reconciliation Completed', { expected, counted: actualCashValue, variance });
    LocalDb.triggerResendNotification('Reconciliation Logged', `Variance check done: counted R${actualCashValue.toFixed(2)} vs expected R${expected.toFixed(2)}. Variance: R${variance.toFixed(2)}.`, 'success');
    alert('Today reconciliation saved successfully!');
  };

  // Manual Back-end JSON backup download
  const handleManualBackupExportJSON = () => {
    if (adminRole !== 'owner') return;
    const bundle = {
      timestamp: new Date().toISOString(),
      shop_settings: LocalDb.getSettings(),
      categories: LocalDb.getCategories(),
      products: LocalDb.getProducts(),
      customers: LocalDb.getCustomers(),
      orders: LocalDb.getOrders(),
      order_items: LocalDb.getOrderItems(),
      reconciliations: LocalDb.getCashReconciliations(),
      security_logs: LocalDb.getSecurityLogs()
    };
    const stringified = JSON.stringify(bundle, null, 2);
    const blob = new Blob([stringified], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TuckShop_Database_Backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    LocalDb.addSecurityLog('Manual Backup Triggered', { size: blob.size });
  };

  // Helper analytical summary metrics calculation
  const getOverviewMetrics = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const todayOrders = orders.filter(o => o.created_at.split('T')[0] === todayStr && o.status === 'confirmed');
    const pastOrders = orders.filter(o => o.created_at.split('T')[0] !== todayStr && o.status === 'confirmed');

    const cashToday = todayOrders.filter(o => o.payment_method === 'cash').reduce((sum, o) => sum + o.total, 0);
    const tabToday = todayOrders.filter(o => o.payment_method === 'tab').reduce((sum, o) => sum + o.total, 0);
    const cardToday = todayOrders.filter(o => o.payment_method === 'card').reduce((sum, o) => sum + o.total, 0);
    const totalRevenueToday = cashToday + tabToday + cardToday;

    // Past revenue baseline per transaction averages
    const totalTransactionsToday = todayOrders.length;
    const lowStockAlertsCount = products.filter(p => p.stock_qty <= p.low_stock_threshold).length;

    return {
      revenueToday: totalRevenueToday,
      cashToday,
      tabToday,
      cardToday,
      countToday: totalTransactionsToday,
      lowStock: lowStockAlertsCount
    };
  };

  const metrics = getOverviewMetrics();

  // Recharts metric structures for Report Line Graph
  const getRevenueSalesByDateData = () => {
    // Collect unique dates
    const dates = Array.from(new Set(orders.filter(o => o.status === 'confirmed').map(o => o.created_at.split('T')[0]))).sort() as string[];
    return dates.map((date: string) => {
      const datesOrders = orders.filter(o => o.created_at.split('T')[0] === date && o.status === 'confirmed');
      const cash = datesOrders.filter(o => o.payment_method === 'cash').reduce((s, o) => s + o.total, 0);
      const tab = datesOrders.filter(o => o.payment_method === 'tab').reduce((s, o) => s + o.total, 0);
      const card = datesOrders.filter(o => o.payment_method === 'card').reduce((s, o) => s + o.total, 0);
      return {
        name: date.slice(5), // Day label mm-dd
        cash,
        tab,
        card,
        total: cash + tab + card
      };
    });
  };

  // Get transaction counts for the last 7 days calendar week
  const getLast7DaysSalesCount = () => {
    const data = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      
      const counts = orders.filter(
        o => o.created_at.split('T')[0] === dateStr && o.status === 'confirmed'
      ).length;
      
      const dayLabel = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
      
      data.push({
        date: dateStr,
        label: dayLabel,
        count: counts
      });
    }
    return data;
  };

  // Revenue Sales pie splits
  const getPaymentSplitsPieData = () => {
    const confirmedOrders = orders.filter(o => o.status === 'confirmed');
    const cash = confirmedOrders.filter(o => o.payment_method === 'cash').reduce((s, o) => s + o.total, 0);
    const tab = confirmedOrders.filter(o => o.payment_method === 'tab').reduce((s, o) => s + o.total, 0);
    const card = confirmedOrders.filter(o => o.payment_method === 'card').reduce((s, o) => s + o.total, 0);
    return [
      { name: 'Cash Handin', value: cash, color: '#10B981' },
      { name: 'Monthly Tab', value: tab, color: '#2563EB' },
      { name: 'Card reader', value: card, color: '#EA580C' }
    ];
  };

  // Department totals
  const getSalesByDeptData = () => {
    return departments.map(d => {
      const deptCustomers = customers.filter(c => c.department_id === d.id).map(c => c.id);
      const deptOrders = orders.filter(o => o.customer_id && deptCustomers.includes(o.customer_id) && o.status === 'confirmed');
      const totalSpend = deptOrders.reduce((sum, o) => sum + o.total, 0);
      return {
        name: d.name.slice(0, 10), // truncate name
        revenue: totalSpend
      };
    }).sort((a,b) => b.revenue - a.revenue).slice(0, 6);
  };

  // Top spenders lifetime (by confirmed orders total)
  const getTopSpendersLifetime = () => {
    return customers.map(c => {
      const userOrders = orders.filter(o => o.customer_id === c.id && o.status === 'confirmed');
      const totalSpend = userOrders.reduce((sum, o) => sum + o.total, 0);
      return {
        ...c,
        totalSpend
      };
    })
    .sort((a, b) => b.totalSpend - a.totalSpend)
    .slice(0, 10);
  };

  // Top 10 selling products (by quantity)
  const getTopSellingProducts = () => {
    const productStats: { [productId: string]: { quantity: number; revenue: number } } = {};
    
    // Iterate through all orders that are confirmed
    const confirmedOrders = orders.filter(o => o.status === 'confirmed');
    const confirmedOrderIds = confirmedOrders.map(o => o.id);
    
    // Filter order items that belong to confirmed orders
    const confirmedItems = orderItems.filter(oi => oi.order_id && confirmedOrderIds.includes(oi.order_id));
    
    confirmedItems.forEach(oi => {
      if (oi.product_id) {
        if (!productStats[oi.product_id]) {
          productStats[oi.product_id] = { quantity: 0, revenue: 0 };
        }
        productStats[oi.product_id].quantity += oi.quantity;
        productStats[oi.product_id].revenue += oi.quantity * oi.unit_price;
      }
    });

    return products.map(p => {
      const stats = productStats[p.id] || { quantity: 0, revenue: 0 };
      return {
        ...p,
        unitsSold: stats.quantity,
        totalRevenue: stats.revenue
      };
    })
    .filter(p => p.unitsSold > 0)
    .sort((a, b) => b.unitsSold - a.unitsSold)
    .slice(0, 10);
  };

  // Department spend distribution
  const getDepartmentSpendDistribution = () => {
    const totalShopSpend = orders
      .filter(o => o.status === 'confirmed')
      .reduce((sum, o) => sum + o.total, 0);

    const colors = ['#00B8CC', '#2563EB', '#EA580C', '#10B981', '#8B5CF6', '#F59E0B', '#EC4899', '#6366F1'];

    return departments.map((d, index) => {
      const deptCustomers = customers.filter(c => c.department_id === d.id).map(c => c.id);
      const deptOrders = orders.filter(o => o.customer_id && deptCustomers.includes(o.customer_id) && o.status === 'confirmed');
      const totalSpend = deptOrders.reduce((sum, o) => sum + o.total, 0);
      const percentage = totalShopSpend > 0 ? (totalSpend / totalShopSpend) * 100 : 0;
      return {
        id: d.id,
        name: d.name,
        spend: totalSpend,
        percentage,
        ordersCount: deptOrders.length,
        customerCount: deptCustomers.length,
        color: colors[index % colors.length]
      };
    }).sort((a, b) => b.spend - a.spend);
  };

  // Daily and weekly revenue trends for Recharts
  const [analyticsDaysLimit, setAnalyticsDaysLimit] = useState<number>(30);

  const getDailyRevenueTrends = (daysLimit = 30) => {
    const results = [];
    const today = new Date();
    for (let i = daysLimit - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const datesOrders = orders.filter(o => o.created_at.split('T')[0] === dateStr && o.status === 'confirmed');
      const cash = datesOrders.filter(o => o.payment_method === 'cash').reduce((sum, o) => sum + o.total, 0);
      const tab = datesOrders.filter(o => o.payment_method === 'tab').reduce((sum, o) => sum + o.total, 0);
      const card = datesOrders.filter(o => o.payment_method === 'card').reduce((sum, o) => sum + o.total, 0);
      results.push({
        date: dateStr,
        displayDate: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        Cash: cash,
        Tab: tab,
        Card: card,
        Total: cash + tab + card,
        orderCount: datesOrders.length
      });
    }
    return results;
  };

  const getWeeklyRevenueTrends = () => {
    const confirmedOrders = orders.filter(o => o.status === 'confirmed');
    const today = new Date();
    const currentDay = today.getDay(); // 0 is Sunday, 1 is Monday ...
    const startOfCurrentWeek = new Date(today);
    startOfCurrentWeek.setDate(today.getDate() - currentDay); // set to Sunday
    startOfCurrentWeek.setHours(0, 0, 0, 0);
    
    const weeksList = [];
    for (let i = 7; i >= 0; i--) {
      const weekStart = new Date(startOfCurrentWeek);
      weekStart.setDate(startOfCurrentWeek.getDate() - (i * 7));
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);
      
      const weekStartStr = weekStart.toISOString().split('T')[0];
      const weekEndStr = weekEnd.toISOString().split('T')[0];
      const weekLabel = `${weekStart.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} - ${weekEnd.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;
      
      const weekOrders = confirmedOrders.filter(o => {
        const orderDate = new Date(o.created_at);
        return orderDate >= weekStart && orderDate <= weekEnd;
      });
      
      const cash = weekOrders.filter(o => o.payment_method === 'cash').reduce((sum, o) => sum + o.total, 0);
      const tab = weekOrders.filter(o => o.payment_method === 'tab').reduce((sum, o) => sum + o.total, 0);
      const card = weekOrders.filter(o => o.payment_method === 'card').reduce((sum, o) => sum + o.total, 0);
      
      weeksList.push({
        weekStart: weekStartStr,
        name: `Wk - ${weekStart.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`,
        label: weekLabel,
        Cash: cash,
        Tab: tab,
        Card: card,
        Total: cash + tab + card,
        orderCount: weekOrders.length
      });
    }
    
    return weeksList;
  };

  return (
    <div className="w-full h-full bg-[#F5F7FA] flex relative select-none font-sans overflow-hidden">
      
      {/* LEFT SIDEBAR NAVIGATION BAR */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 h-full p-4">
        <div>
          {/* Logo element */}
          <div className="flex items-center gap-3 px-2 py-4 border-b border-slate-100 mb-4 select-none">
            <div className="w-10 h-10 rounded-full bg-[#00B8CC] flex items-center justify-center text-white font-black text-sm shadow">
              {settings.shop_logo}
            </div>
            <div>
              <h2 className="font-extrabold text-slate-800 text-sm leading-tight">{settings.shop_name}</h2>
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">Office Canteen API</span>
            </div>
          </div>

          <div className="space-y-1 select-none text-xs">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-bold transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-cyan-555 bg-[#00B8CC]/10 text-[#00B8CC]'
                  : 'text-slate-500 hover:text-[#00B8CC] hover:bg-slate-50'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Office Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab('products')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-bold transition-all ${
                activeTab === 'products'
                  ? 'bg-[#00B8CC]/10 text-[#00B8CC]'
                  : 'text-slate-500 hover:text-[#00B8CC] hover:bg-slate-50'
              }`}
            >
              <Package className="w-4 h-4" />
              <span>Tuck Shop Products</span>
            </button>

            <button
              onClick={() => setActiveTab('tabs')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-bold transition-all ${
                activeTab === 'tabs'
                  ? 'bg-[#00B8CC]/10 text-[#00B8CC]'
                  : 'text-slate-500 hover:text-[#00B8CC] hover:bg-slate-50'
              }`}
            >
              <Wallet className="w-4 h-4" />
              <span>Teammate Tabs</span>
            </button>

            <button
              onClick={() => setActiveTab('customers')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-bold transition-all ${
                activeTab === 'customers'
                  ? 'bg-[#00B8CC]/10 text-[#00B8CC]'
                  : 'text-slate-500 hover:text-[#00B8CC] hover:bg-slate-50'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Staff Ledger Directory</span>
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-bold transition-all ${
                activeTab === 'orders'
                  ? 'bg-[#00B8CC]/10 text-[#00B8CC]'
                  : 'text-slate-500 hover:text-[#00B8CC] hover:bg-slate-50'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Orders Log History</span>
            </button>

            <button
              onClick={() => setActiveTab('reports')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-bold transition-all ${
                activeTab === 'reports'
                  ? 'bg-[#00B8CC]/10 text-[#00B8CC]'
                  : 'text-slate-500 hover:text-[#00B8CC] hover:bg-slate-50'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span>Analytics & Metrics</span>
            </button>

            <button
              onClick={() => setActiveTab('salesAnalytics')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-bold transition-all ${
                activeTab === 'salesAnalytics'
                  ? 'bg-[#00B8CC]/10 text-[#00B8CC]'
                  : 'text-slate-500 hover:text-[#00B8CC] hover:bg-slate-50'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Sales Trends & Analytics</span>
            </button>

            <button
              onClick={() => {
                if (adminRole !== 'owner') {
                  alert("Requires Owner access permissions.");
                  return;
                }
                setActiveTab('billing');
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-bold transition-all ${
                adminRole !== 'owner' ? 'opacity-50 cursor-not-allowed' : ''
              } ${
                activeTab === 'billing'
                  ? 'bg-[#00B8CC]/10 text-[#00B8CC]'
                  : 'text-slate-500 hover:text-[#00B8CC]'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Payroll Outflows export</span>
            </button>

            <button
              onClick={() => {
                if (adminRole !== 'owner') {
                  alert("Requires Owner access configurations.");
                  return;
                }
                setActiveTab('settings');
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-bold transition-all ${
                adminRole !== 'owner' ? 'opacity-50 cursor-not-allowed' : ''
              } ${
                activeTab === 'settings'
                  ? 'bg-[#00B8CC]/10 text-[#00B8CC]'
                  : 'text-slate-500 hover:text-[#00B8CC]'
              }`}
            >
              <Settings2 className="w-4 h-4" />
              <span>Store Settings</span>
            </button>
          </div>
        </div>

        {/* Bottom controls panel info */}
        <div className="space-y-3 shrink-0">
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center">
            <span className="text-[9px] text-slate-400 font-extrabold uppercase block tracking-wider">Session Authorized</span>
            <div className="flex items-center justify-center gap-1.5 mt-1 font-black text-slate-700 text-xs">
              <Lock className="w-3.5 h-3.5 text-[#00B8CC]" />
              <span className="uppercase">{adminRole} Role</span>
            </div>
          </div>
          
          <div className="flex flex-col gap-2">
            <button
              onClick={onBackToKiosk}
              className="w-full py-2 bg-[#00B8CC] hover:bg-[#009aaa] text-white font-bold rounded-xl text-xs cursor-pointer flex items-center justify-center gap-1.5 shadow"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>POS Mode (Kiosk)</span>
            </button>
            <button
              onClick={handleLogout}
              className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-rose-500 font-bold rounded-xl text-xs cursor-pointer flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-4 h-4" />
              <span>Exit Desk Session</span>
            </button>
          </div>
        </div>
      </aside>

      {/* RIGHT SIDE MAIN VIEWS CANVAS */}
      <main className="flex-1 flex flex-col overflow-hidden pointer-events-auto">
        
        {/* Top minimal admin details status bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0 select-none">
          <div className="flex items-center gap-2">
            <span className="text-sm font-black text-slate-800 uppercase tracking-widest">
              Manager Panel &bull;{' '}
              {activeTab === 'dashboard' && 'Core Dashboard metrics'}
              {activeTab === 'products' && 'Catalogue Product setup'}
              {activeTab === 'tabs' && 'Accounting Tabs Logs'}
              {activeTab === 'customers' && 'Teammate ledger roster'}
              {activeTab === 'orders' && 'Realtime transactional logs'}
              {activeTab === 'reports' && 'Visual Sales analytics'}
              {activeTab === 'salesAnalytics' && 'Turnover Trends & Charts'}
              {activeTab === 'billing' && 'Payroll Dispatch exporter'}
              {activeTab === 'settings' && 'Global POS options'}
            </span>
          </div>
          
          <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
            <div className="flex items-center gap-1 bg-slate-100 border border-slate-205/60 px-3 py-1 rounded-full text-slate-600">
              <span className="w-2 h-2 rounded-full bg-[#00B8CC]"></span>
              <span className="font-mono text-[11px]">ADMIN: {adminRole.toUpperCase()}</span>
            </div>
          </div>
        </header>

        {/* Dynamic Inner Tab Renderer */}
        <div className="flex-1 overflow-y-auto p-5 min-h-0 bg-[#F5F7FA]">
          
          {/* ==================== M1: DASHBOARD TAB ==================== */}
          {activeTab === 'dashboard' && (
            <div className="space-y-5 animate-fade-in pb-4">
              {/* Top Bento metrics row */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                  <div className="w-10 h-10 bg-cyan-50 text-[#00B8CC] rounded-full flex items-center justify-center shrink-0">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-black tracking-wider text-slate-400 block leading-none">Total Sales today</span>
                    <span className="text-xl font-black text-slate-900 mt-1 block">R{metrics.revenueToday.toFixed(2)}</span>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                  <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center shrink-0">
                    <DollarSign className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-black tracking-wider text-slate-400 block leading-none">Cash in box</span>
                    <span className="text-xl font-black text-slate-900 mt-1 block">R{metrics.cashToday.toFixed(2)}</span>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-black tracking-wider text-slate-400 block leading-none">Tab Debts Today</span>
                    <span className="text-xl font-black text-slate-900 mt-1 block">R{metrics.tabToday.toFixed(2)}</span>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                  <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center shrink-0">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-black tracking-wider text-slate-400 block leading-none">Card Sales Today</span>
                    <span className="text-xl font-black text-slate-900 mt-1 block">R{metrics.cardToday.toFixed(2)}</span>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 col-span-2 md:col-span-1">
                  <div className="w-10 h-10 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center shrink-0">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-black tracking-wider text-slate-400 block leading-none">Low-stock Alert</span>
                    <span className="text-xl font-black text-slate-900 mt-1 block">{metrics.lowStock} snacks</span>
                  </div>
                </div>
              </div>

              {/* Splits Cash Reconciliation inputs + low inventory triggers grid */}
              <div className="grid grid-cols-5 gap-5">
                {/* Daily Cash reconciliation sub form (Owner only check, 3 columns) */}
                <div className="col-span-3 bg-white p-5 rounded-[20px] border border-slate-200 shadow-sm relative">
                  <h3 className="font-extrabold text-slate-800 text-sm uppercase tracking-wider mb-3">Daily Cash Reconciliation Drawer</h3>
                  {adminRole !== 'owner' ? (
                    <div className="absolute inset-0 bg-slate-50/80 backdrop-blur-xs flex flex-col items-center justify-center text-center p-4 rounded-[20px] z-10 select-none">
                      <Lock className="w-8 h-8 text-slate-400 mb-2" />
                      <span className="font-black text-slate-700 text-xs uppercase tracking-widest">OWNER LOGIN ONLY</span>
                      <p className="text-[10px] text-slate-400 mt-0.5">Variance accounting is protected by owner-hashes.</p>
                    </div>
                  ) : null}

                  <div className="space-y-4 text-xs font-semibold text-slate-500">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block mb-1">Enter Opening Float Drawer (R)</label>
                        <input 
                          type="number" 
                          value={openingFloat} 
                          onChange={e => setOpeningFloat(parseFloat(e.target.value) || 0)}
                          className="w-full bg-slate-50 rounded-xl px-3 py-2 border font-bold text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="block mb-1">Counted Cash in Drawer (R)</label>
                        <input 
                          type="number" 
                          value={actualCashValue} 
                          onChange={e => setActualCashValue(parseFloat(e.target.value) || 0)}
                          className="w-full bg-slate-50 rounded-xl px-3 py-2 border font-bold text-slate-800"
                        />
                      </div>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex justify-between text-xs font-bold text-slate-700">
                      <div>Today Cash Sales: <span className="text-[#00B8CC] font-black">R{metrics.cashToday.toFixed(2)}</span></div>
                      <div>Expected Total: <span className="text-slate-900 font-black">R{(openingFloat + metrics.cashToday).toFixed(2)}</span></div>
                      <div>Counted cash: <span className="text-slate-900 font-black">R{actualCashValue.toFixed(2)}</span></div>
                    </div>

                    {/* Variance calculate */}
                    {(() => {
                      const expected = openingFloat + metrics.cashToday;
                      const variance = actualCashValue - expected;
                      return (
                        <div className={`p-3 rounded-2xl text-center font-black ${variance < 0 ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
                          Variance: {variance < 0 ? 'SHORT' : 'OVER'} R{variance.toFixed(2)}
                        </div>
                      );
                    })()}

                    <button
                      onClick={handleSaveCashReconciliation}
                      className="w-full py-2.5 bg-[#00B8CC] hover:bg-[#009aaa] text-white font-bold rounded-full uppercase"
                    >
                      Log Closing check
                    </button>
                  </div>
                </div>

                {/* Recent Low Stock trigger list logs (2 columns) */}
                <div className="col-span-2 bg-white p-5 rounded-[20px] border border-slate-200 shadow-sm flex flex-col justify-between overflow-hidden">
                  <h3 className="font-extrabold text-slate-800 text-sm uppercase tracking-wider mb-2 shrink-0">Low Inventory alerts</h3>
                  <div className="flex-1 overflow-y-auto space-y-2 min-h-0 select-none">
                    {products.filter(p => p.stock_qty <= p.low_stock_threshold).length === 0 ? (
                      <div className="h-full flex items-center justify-center text-slate-400 text-xs">
                        All stocks levels healthy! No alerts.
                      </div>
                    ) : (
                      products
                        .filter(p => p.stock_qty <= p.low_stock_threshold)
                        .map(p => (
                          <div key={p.id} className="flex justify-between items-center bg-rose-50/50 border border-rose-100 p-2.5 rounded-xl text-xs">
                            <span className="font-bold text-slate-800">{p.name}</span>
                            <span className="text-rose-600 font-extrabold">{p.stock_qty} left (Threshold: {p.low_stock_threshold})</span>
                          </div>
                        ))
                    )}
                  </div>
                </div>
              </div>

              {/* Number of Sales per day, last 7 days chart */}
              <div className="bg-white p-5 rounded-[20px] border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-extrabold text-slate-800 text-sm uppercase tracking-wider">Number of Sales per day (Last 7 Days)</h3>
                    <p className="text-[11px] text-slate-400 font-medium">Daily order counts for the last calendar week.</p>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-[#00B8CC] font-bold">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#00B8CC] inline-block animate-pulse"></span>
                    <span>Live Tracking</span>
                  </div>
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={getLast7DaysSalesCount()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                      <XAxis 
                        dataKey="label" 
                        stroke="#94A3B8" 
                        fontSize={11} 
                        fontWeight={600}
                        tickLine={false} 
                        axisLine={false} 
                      />
                      <YAxis 
                        stroke="#94A3B8" 
                        fontSize={11} 
                        fontWeight={600}
                        tickLine={false} 
                        axisLine={false} 
                        allowDecimals={false}
                      />
                      <Tooltip 
                        cursor={{ fill: '#F8FAFC' }}
                        contentStyle={{
                          background: 'white',
                          border: '1px solid #E2E8F0',
                          borderRadius: '12px',
                          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                          fontSize: '11px',
                          fontWeight: 600,
                        }}
                      />
                      <Bar 
                        dataKey="count" 
                        name="Orders Placed" 
                        fill="#00B8CC" 
                        radius={[4, 4, 0, 0]} 
                        barSize={32}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Feed: Last 10 Recent transactions */}
              <div className="bg-white p-5 rounded-[20px] border border-slate-200 shadow-sm">
                <h3 className="font-extrabold text-slate-800 text-sm uppercase tracking-wider mb-4">Feed: Last 10 Transactions</h3>
                <div className="overflow-x-auto text-xs">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 font-bold">
                        <th className="py-2">Reference</th>
                        <th>User Name</th>
                        <th>Method</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Date & Time</th>
                      </tr>
                    </thead>
                    <tbody className="font-semibold text-slate-700">
                      {orders
                        .slice(0, 10)
                        .map(order => {
                          const user = customers.find(c => c.id === order.customer_id);
                          return (
                            <tr key={order.id} className="border-b border-slate-50 hover:bg-slate-50">
                              <td className="py-2.5 font-bold">{order.order_reference}</td>
                              <td>{user?.name || 'Casual Walk-in'}</td>
                              <td className="uppercase">{order.payment_method}</td>
                              <td className="font-bold">R{order.total.toFixed(2)}</td>
                              <td>
                                <span className={`px-2 py-0.5 rounded-full uppercase text-[10px] ${
                                  order.status === 'confirmed' ? 'bg-emerald-50 text-emerald-605 text-emerald-700' : 'bg-rose-50 text-rose-700'
                                }`}>
                                  {order.status}
                                </span>
                              </td>
                              <td className="text-slate-400 font-medium">{new Date(order.created_at).toLocaleString()}</td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================== M2: PRODUCTS MANAGEMENT TAB ==================== */}
          {activeTab === 'products' && (
            <div className="space-y-5 animate-fade-in pb-4 select-none">
              
              {/* Top Filters bar */}
              <div className="flex gap-4 items-center justify-between shrink-0">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Search product directory..."
                    value={productFilter}
                    onChange={e => setProductFilter(e.target.value)}
                    className="bg-white border text-xs px-3 py-2 rounded-xl text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#00B8CC] w-64"
                  />
                  <select
                    value={productCatFilter}
                    onChange={e => setProductCatFilter(e.target.value)}
                    className="bg-white border text-xs px-3 py-2 rounded-xl text-slate-500"
                  >
                    <option value="all">All Category Groups</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                
                {adminRole === 'owner' && (
                  <button 
                    onClick={() => {
                      const sampleCSV = `Simba Cheese 120g,Chips,24.50,15.50,20\nBeacon Whispers,Chocolates,19.00,12.00,15\nLipton Can,Drinks,18.00,10.00,30`;
                      setCsvFileContent(sampleCSV);
                      setBulkImportSuccess('');
                    }}
                    className="px-4 py-2 bg-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-300"
                  >
                    🚀 Trigger CSV Bulk loader Modal
                  </button>
                )}
              </div>

              {/* CSV Import simulation popup inline */}
              {csvFileContent && (
                <div className="bg-white p-5 rounded-2xl border border-cyan-100 shadow-sm space-y-3">
                  <div className="flex justify-between items-center border-b pb-2">
                    <h4 className="font-extrabold text-xs uppercase tracking-wider text-cyan-600">CSV Bulk Spreadsheets Loader simulator</h4>
                    <button onClick={() => setCsvFileContent('')} className="p-1 rounded hover:bg-slate-50">❌</button>
                  </div>
                  <p className="text-[10px] text-slate-400">Past commas raw lines records below matching: ProductName,CategoryName,SellingPrice,CostPrice,StockCount</p>
                  <textarea
                    rows={4}
                    value={csvFileContent}
                    onChange={e => setCsvFileContent(e.target.value)}
                    className="w-full bg-slate-50 text-xs p-3 font-mono rounded-xl border focus:outline-none"
                  />
                  <button
                    onClick={handleCSVImportSimulator}
                    className="px-6 py-2 bg-[#00B8CC] text-white font-bold rounded-xl text-xs uppercase"
                  >
                    Start Importing csv
                  </button>
                </div>
              )}

              {bulkImportSuccess && (
                <div className="bg-emerald-50 text-emerald-600 text-xs font-bold p-3 rounded-xl border border-emerald-100">
                  {bulkImportSuccess}
                </div>
              )}

              {/* Two Column layouts: Left side form editor (2/5 cols), Right side detailed listings table (3/5 cols) */}
              <div className="grid grid-cols-5 gap-5">
                
                {/* Save Product Form */}
                <form onSubmit={handleSaveProduct} className="col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs font-semibold text-slate-500 h-fit">
                  <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-wider">
                    {productEditId ? 'Edit Product Parameters' : 'Register New Snack Unit'}
                  </h3>

                  <div className="space-y-3">
                    <div>
                      <label className="block mb-1">Product Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Lays Fruit Chutney 120g"
                        value={newProdName}
                        onChange={e => setNewProdName(e.target.value)}
                        className="w-full bg-slate-50 rounded-lg px-3 py-2 border text-slate-800"
                        required
                      />
                    </div>

                    <div>
                      <label className="block mb-1">Category Group</label>
                      <select
                        value={newProdCat}
                        onChange={e => setNewProdCat(e.target.value)}
                        className="w-full bg-slate-50 rounded-lg px-3 py-2 border text-slate-500"
                        required
                      >
                        <option value="">Choose category group...</option>
                        {categories.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block mb-1">Cost Price Wholesale (R)</label>
                        <input
                          type="number"
                          step="0.01"
                          value={newProdCostPrice}
                          onChange={e => setNewProdCostPrice(parseFloat(e.target.value) || 0)}
                          className="w-full bg-slate-50 rounded-lg px-3 py-2 border text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="block mb-1">Selling Retail Price (R)</label>
                        <input
                          type="number"
                          step="0.01"
                          value={newProdSellPrice}
                          onChange={e => setNewProdSellPrice(parseFloat(e.target.value) || 0)}
                          className="w-full bg-slate-50 rounded-lg px-3 py-2 border text-slate-800"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block mb-1">Inventory Qty</label>
                        <input
                          type="number"
                          value={newProdStock}
                          onChange={e => setNewProdStock(parseInt(e.target.value, 10) || 0)}
                          className="w-full bg-slate-50 rounded-lg px-3 py-2 border text-slate-800"
                          required
                        />
                      </div>
                      <div>
                        <label className="block mb-1">Low-stock Alert threshold</label>
                        <input
                          type="number"
                          value={newProdThreshold}
                          onChange={e => setNewProdThreshold(parseInt(e.target.value, 10) || 0)}
                          className="w-full bg-slate-50 rounded-lg px-3 py-2 border text-slate-800"
                        />
                      </div>
                    </div>

                    {/* Promos Sale Price */}
                    <div className="border border-cyan-100 p-3 rounded-xl bg-cyan-50/10 grid grid-cols-2 gap-3">
                      <div>
                        <label className="block mb-1 text-cyan-600 font-extrabold">% Sale price (Opt)</label>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="Less than retail"
                          value={newProdSalePrice}
                          onChange={e => setNewProdSalePrice(e.target.value)}
                          className="w-full bg-white rounded-lg px-3 py-1.5 border text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="block mb-1 text-slate-400">Sale End Date</label>
                        <input
                          type="date"
                          value={newProdSaleEndDate}
                          onChange={e => setNewProdSaleEndDate(e.target.value)}
                          className="w-full bg-white rounded-lg px-3 py-1.5 border text-slate-800 text-xs"
                        />
                      </div>
                    </div>

                    {/* JPEG/PNG Image Upload Section */}
                    <div className="border border-slate-200 rounded-xl p-3 bg-slate-50 relative">
                      <span className="block font-bold text-[10px] uppercase text-slate-400 mb-1 tracking-wider">Product Visual Image (Jpeg/Png)</span>
                      
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-14 bg-white border border-slate-200 rounded-xl flex items-center justify-center overflow-hidden relative select-none shrink-0">
                          {newProdImageUrl ? (
                            <img src={newProdImageUrl} alt="Product preview" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-lg">📦</span>
                          )}
                        </div>

                        <div className="flex-1 space-y-1">
                          <label 
                            htmlFor="prod-image-upload" 
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:border-[#00B8CC]/40 hover:bg-slate-50 text-[11px] text-[#00B8CC] font-bold rounded-lg cursor-pointer transition-all shadow-sm"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>{newProdImageUrl ? 'Change Image' : 'Upload Image'}</span>
                          </label>
                          <input 
                            type="file" 
                            id="prod-image-upload" 
                            accept="image/png, image/jpeg, image/jpg" 
                            onChange={handleImageUploadChange} 
                            className="hidden" 
                          />
                          
                          {newProdImageUrl && (
                            <button
                              type="button"
                              onClick={() => setNewProdImageUrl(null)}
                              className="ml-2 inline-flex items-center gap-1 text-[11px] text-rose-500 hover:text-rose-600 font-bold"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          )}
                          <p className="text-[9px] text-slate-400 font-medium leading-tight">Max 300x300px automatically optimized for high performance.</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1 border-t">
                    {productEditId && (
                      <button
                        type="button"
                        onClick={() => {
                          setProductEditId(null);
                          setNewProdName('');
                          setNewProdCat('');
                          setNewProdCostPrice(10);
                          setNewProdSellPrice(15);
                          setNewProdStock(10);
                          setNewProdThreshold(5);
                          setNewProdImageUrl(null);
                        }}
                        className="py-2.5 bg-slate-100 font-bold uppercase rounded-lg text-slate-650"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="submit"
                      className={`py-2.5 bg-[#00B8CC] text-white font-bold uppercase rounded-lg col-span-2 shadow ${productEditId ? 'col-span-1' : 'col-span-2'}`}
                    >
                      {productEditId ? 'Submit Changes' : 'Enroll product specs'}
                    </button>
                  </div>
                </form>

                {/* Products Grid list detailed table */}
                <div className="col-span-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between h-[480px]">
                  <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-wider mb-3 shrink-0">Available Product Register</h3>
                  
                  <div className="flex-1 overflow-y-auto min-h-0 text-xs scrollbar-thin">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b text-slate-400 font-bold uppercase text-[10px]">
                          <th className="py-2">Snack Item</th>
                          <th>Category</th>
                          <th>Price</th>
                          <th>Margin</th>
                          <th>Stock Qty</th>
                          <th className="text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="font-semibold text-slate-700">
                        {(() => {
                          const queried = products.filter(p => {
                            const matchSearch = p.name.toLowerCase().includes(productFilter.toLowerCase());
                            const matchCat = productCatFilter === 'all' || p.category_id === productCatFilter;
                            return matchSearch && matchCat;
                          });

                          if (queried.length === 0) {
                            return (
                              <tr>
                                <td colSpan={6} className="text-center py-6 text-slate-400">
                                  No products stored in storage ledger.
                                </td>
                              </tr>
                            );
                          }

                          return queried.map(p => {
                            const catObj = categories.find(c => c.id === p.category_id);
                            const metrics = getProductMetrics(p);
                            return (
                              <tr key={p.id} className="border-b border-slate-50 hover:bg-slate-50">
                                <td className="py-2.5 max-w-[140px] truncate">
                                  <span className="block font-bold text-slate-800 truncate" title={p.name}>{p.name}</span>
                                  {!p.is_active && <span className="text-[9px] font-black text-rose-500 bg-rose-50 px-1 py-0.5 rounded">DISABLED</span>}
                                </td>
                                <td>{catObj?.name || 'Snacks'}</td>
                                <td>R{p.price.toFixed(2)}</td>
                                <td>
                                  <span className="text-emerald-600 block">R{metrics.marginAmount.toFixed(2)}</span>
                                  <span className="text-[10px] text-slate-500 block font-bold leading-tight">{metrics.marginPct.toFixed(0)}% Margin</span>
                                  <span className="text-[9px] text-slate-400 block leading-tight">{metrics.markupPct.toFixed(0)}% Markup (MkUp)</span>
                                </td>
                                <td>
                                  <span className={`px-2 py-0.5 rounded-full ${p.stock_qty <= p.low_stock_threshold ? 'bg-amber-100 text-amber-700 font-extrabold' : 'bg-slate-50'}`}>
                                    {p.stock_qty}
                                  </span>
                                </td>
                                <td className="text-right">
                                  <div className="flex justify-end gap-1">
                                    <button 
                                      onClick={() => handleEditProductClick(p)}
                                      className="py-1 px-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded text-[10px] font-bold"
                                    >
                                      Edit
                                    </button>
                                    <button 
                                      onClick={() => handleToggleProductActive(p.id, p.is_active)}
                                      className="py-1 px-2.5 bg-[#00B8CC]/10 text-[#00B8CC] rounded text-[10px] font-bold"
                                    >
                                      {p.is_active ? 'Hide' : 'Show'}
                                    </button>
                                    {adminRole === 'owner' && (
                                      <button 
                                        onClick={() => handleDeleteProduct(p.id, p.name)}
                                        className="py-1 px-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded"
                                      >
                                        🗑️
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          });
                        })()}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>

              {/* Category manager sub section */}
              <div className="bg-white p-5 rounded-[20px] border border-slate-200 mt-4 space-y-3">
                <h3 className="font-extrabold text-[#00B8CC] text-xs uppercase tracking-widest">Category settings panel</h3>
                <div className="flex gap-3 text-xs">
                  <input
                    type="text"
                    placeholder="New category name (e.g. Desserts)"
                    value={newCategoryName}
                    onChange={e => setNewCategoryName(e.target.value)}
                    className="bg-slate-50 border px-3 py-2 rounded-xl text-slate-800"
                  />
                  <button
                    onClick={handleAddCategory}
                    className="px-5 py-2.5 bg-[#00B8CC] py-2 bg-cyan-555 text-white font-black rounded-lg text-xs"
                  >
                    Add Category
                  </button>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {categories.map(c => (
                    <span key={c.id} className="bg-slate-50 border text-slate-600 text-[11px] font-bold px-3 py-1 rounded-full flex items-center gap-1.5">
                      <span>{c.name}</span>
                      <button 
                        onClick={() => {
                          if (!window.confirm(`Archive category "${c.name}"?`)) return;
                          const updated = categories.map(cat => cat.id === c.id ? { ...cat, is_archived: true } : cat);
                          LocalDb.setCategories(updated);
                          reloadDb();
                        }}
                        className="text-slate-350 hover:text-rose-500 font-bold"
                        title="Archive category group"
                      >
                        &times;
                      </button>
                    </span>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* ==================== M3: TAB ACCOUNTS TAB ==================== */}
          {activeTab === 'tabs' && (
            <div className="space-y-4 animate-fade-in pb-4">
              <div className="text-xs font-semibold text-slate-500 mb-2 flex justify-between items-center select-none">
                <span>Tab balances roster list ledger records</span>
                {adminRole === 'owner' && (
                  <button
                    onClick={handleMonthEndClear}
                    className="px-4 py-2 bg-rose-50 border border-rose-100 hover:bg-rose-100 text-rose-600 font-black rounded-xl text-xs uppercase"
                  >
                    End of month balance Reset
                  </button>
                )}
              </div>

              {/* Grid: Left side user accounts tables (3/5 cols) Right side active selected invoice breakout (2/5 cols) */}
              <div className="grid grid-cols-5 gap-5 select-none">
                
                <div className="col-span-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm overflow-hidden h-[580px] flex flex-col justify-between">
                  <div className="shrink-0 mb-3 relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Type staff name search..."
                      value={customerSearch}
                      onChange={e => setCustomerSearch(e.target.value)}
                      className="bg-slate-50 text-xs text-slate-800 pl-10 pr-3 py-2 border rounded-xl focus:outline-none w-64"
                    />
                  </div>

                  <div className="flex-1 overflow-y-auto pr-1 min-h-0 text-xs">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b text-slate-400 font-bold uppercase text-[10px]">
                          <th className="py-2">Staff Teammate</th>
                          <th>Department</th>
                          <th>Current Balance</th>
                          <th>Credit limit</th>
                          <th className="text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="font-semibold text-slate-700">
                        {customers
                          .filter(c => c.name.toLowerCase().includes(customerSearch.toLowerCase()))
                          .map(c => {
                            const deptObj = departments.find(d => d.id === c.department_id);
                            return (
                              <tr key={c.id} className="border-b border-slate-50 hover:bg-slate-50">
                                <td 
                                  className="py-2.5 font-bold text-[#00B8CC] cursor-pointer hover:underline"
                                  onClick={() => setSelectedInvoiceCustomer(c)}
                                >
                                  {c.name}
                                </td>
                                <td>{deptObj?.name || 'Other'}</td>
                                <td className="font-extrabold text-slate-900">R{c.current_balance.toFixed(2)}</td>
                                <td className="text-slate-400">R{c.credit_limit.toFixed(2)}</td>
                                <td className="text-right">
                                  <div className="flex justify-end gap-1.5">
                                    <button
                                      onClick={() => setSelectedInvoiceCustomer(c)}
                                      className="py-1 px-2.5 bg-slate-50 border border-slate-100 rounded text-[10px]"
                                    >
                                      Invoices
                                    </button>
                                    <button
                                      disabled={c.current_balance <= 0}
                                      onClick={() => handleLogTabPayment(c.id, c.current_balance)}
                                      className="py-1 px-2.5 bg-emerald-50 text-emerald-600 rounded text-[10px] font-bold disabled:opacity-40"
                                    >
                                      Log Cash
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Detailing invoice review */}
                <div className="col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm h-[580px] flex flex-col justify-between">
                  {selectedInvoiceCustomer ? (
                    (() => {
                      const client = selectedInvoiceCustomer;
                      const userOrders = orders.filter(o => o.customer_id === client.id && o.status === 'confirmed' && o.payment_method === 'tab' && !o.tab_settled);
                      const groupedItems = getUserItemsBreakdown(client.id);
                      
                      return (
                        <div className="flex-1 flex flex-col justify-between overflow-hidden">
                          <div className="border-b pb-3 shrink-0 flex justify-between items-center select-none">
                            <div>
                              <h4 className="font-black text-slate-900 text-sm leading-tight">{client.name} Invoice</h4>
                              <p className="text-[10px] text-slate-400 uppercase mt-0.5 font-semibold">Department: {departments.find(d => d.id === client.department_id)?.name}</p>
                            </div>
                            <button 
                              onClick={() => setSelectedInvoiceCustomer(null)}
                              className="text-xs bg-slate-100 p-1.5 rounded hover:bg-slate-200 cursor-pointer"
                            >
                              &times;
                            </button>
                          </div>

                          {/* Purchase ledger breakout scrollable lines */}
                          <div className="flex-1 overflow-y-auto py-3 space-y-4 min-h-0 text-xs pr-1">
                            {/* Aggregated Item Breakdown */}
                            <div>
                              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block mb-2 font-mono">Monthly Item Breakdown</span>
                              <div className="space-y-1.5">
                                {groupedItems.length === 0 ? (
                                  <div className="text-center py-6 text-slate-400 italic font-medium bg-slate-50 border border-dashed rounded-xl p-4">
                                    No items bought this period.
                                  </div>
                                ) : (
                                  groupedItems.map((item, idx) => (
                                    <div key={idx} className="flex justify-between items-center bg-slate-50 border border-slate-200 rounded-xl p-2.5 hover:bg-slate-100 transition-colors">
                                      <div>
                                        <span className="font-bold text-slate-800 text-[11px] block">{item.name}</span>
                                        <span className="text-[9px] text-slate-400 font-bold block mt-0.5 font-mono">
                                          Qty: {item.quantity} &bull; Unit: R{item.unitPrice.toFixed(2)}
                                        </span>
                                      </div>
                                      <span className="font-extrabold text-slate-900 text-xs font-mono">R{item.total.toFixed(2)}</span>
                                    </div>
                                  ))
                                )}
                              </div>
                            </div>

                            {/* Chronological order references */}
                            {userOrders.length > 0 && (
                              <div className="border-t border-slate-100 pt-3">
                                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block mb-2 font-mono">Detailed Orders Receipts</span>
                                <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-0.5">
                                  {userOrders.map(o => (
                                    <div key={o.id} className="flex justify-between items-center bg-slate-50/50 border border-slate-100 rounded-lg px-2 py-1.5 text-[10px]">
                                      <div>
                                        <span className="font-extrabold text-[#00B8CC] font-mono block">{o.order_reference}</span>
                                        <span className="text-[9px] text-slate-400 font-semibold block mt-0.5">{new Date(o.created_at).toLocaleString()}</span>
                                      </div>
                                      <span className="font-black text-slate-700 font-mono">R{o.total.toFixed(2)}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Capitec Bank Info Details Box */}
                          <div className="bg-cyan-50/40 border border-[#00B8CC]/10 rounded-xl p-3 mb-2.5 text-[10px] font-semibold text-slate-500 shrink-0">
                            <h5 className="font-black text-[#00B8CC] uppercase mb-1.5 tracking-wider text-[9px] flex items-center gap-1.5 border-b border-[#00B8CC]/10 pb-1 select-none">
                              <Building2 className="w-3.5 h-3.5" />
                              <span>Settlement Banking Info</span>
                            </h5>
                            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-slate-500 font-bold">
                              <div><span className="text-slate-400 text-[8.5px] uppercase">Bank:</span> <strong className="text-slate-700">Capitec</strong></div>
                              <div><span className="text-slate-400 text-[8.5px] uppercase">Type:</span> <strong className="text-slate-700">Savings</strong></div>
                              <div><span className="text-slate-400 text-[8.5px] uppercase">Account No:</span> <strong className="text-slate-800 text-[10.5px] font-mono">2449757941</strong></div>
                              <div><span className="text-slate-400 text-[8.5px] uppercase">Branch Code:</span> <strong className="text-slate-705 text-slate-700 font-mono">470010</strong></div>
                              <div className="col-span-2 pt-0.5">
                                <span className="text-slate-400 text-[8.5px] uppercase">Account Holder:</span> <strong className="text-slate-700">Miss Amy Lewis</strong>
                              </div>
                              <div className="col-span-2 flex items-center mt-0.5">
                                <span className="text-slate-400 text-[8.5px] uppercase mr-1">Payment Ref:</span> 
                                <strong className="text-blue-600 font-extrabold uppercase bg-blue-50 px-1 py-0.5 rounded text-[11px] font-mono select-all">{client.name}</strong>
                              </div>
                            </div>
                          </div>

                          <div className="border-t pt-3 shrink-0 text-xs select-none">
                            <div className="flex justify-between items-baseline font-black mb-3">
                              <span className="text-slate-400 uppercase text-[10px] tracking-wider font-bold">Total Statement Balance</span>
                              <span className="text-xl text-[#00B8CC] font-mono font-black">R{client.current_balance.toFixed(2)}</span>
                            </div>
                            
                            <div className="space-y-1.5">
                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  type="button"
                                  disabled={client.current_balance <= 0}
                                  onClick={() => handleLogTabPayment(client.id, client.current_balance)}
                                  className="py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg font-black text-center uppercase text-[10px] disabled:opacity-40 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-95 transition-all"
                                >
                                  <CheckCircle className="w-3.5 h-3.5" />
                                  <span>Log paid cash</span>
                                </button>
                                
                                <button
                                  type="button"
                                  onClick={() => handlePrintInvoicePDF(client)}
                                  className="py-2.5 bg-slate-850 hover:bg-slate-900 bg-slate-800 text-white rounded-lg font-black text-center uppercase text-[10px] flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-95 transition-all"
                                >
                                  <FileText className="w-3.5 h-3.5" />
                                  <span>Save as PDF</span>
                                </button>
                              </div>

                              <div className="grid grid-cols-3 gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleDownloadInvoiceImage(client, 'png')}
                                  className="py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[9px] font-black uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer transition-colors"
                                >
                                  <Download className="w-3 h-3 text-slate-500" />
                                  <span>PNG</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDownloadInvoiceImage(client, 'jpeg')}
                                  className="py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[9px] font-black uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer transition-colors"
                                >
                                  <Download className="w-3 h-3 text-slate-500" />
                                  <span>JPEG</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const text = `Staff Name,Dept,Deductibles\n${client.name},${departments.find(d => d.id === client.department_id)?.name},R${client.current_balance.toFixed(2)}`;
                                    const blob = new Blob([text], { type: 'text/csv' });
                                    const url = URL.createObjectURL(blob);
                                    const a = document.createElement('a');
                                    a.href = url;
                                    a.download = `Invoice_Payroll_Export_${client.name.replace(' ', '_')}.csv`;
                                    a.click();
                                  }}
                                  className="py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[9px] font-black uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer transition-colors"
                                >
                                  <FileSpreadsheet className="w-3 h-3 text-slate-500" />
                                  <span>CSV List</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 text-xs text-center p-8 select-none">
                      <Wallet className="w-10 h-10 mb-2 text-[#00B8CC]/40 animate-pulse" />
                      <span>Select a team member's name from list ledger to view breakdown invoice receipts.</span>
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* ==================== M4: CUSTOMERS TAB ==================== */}
          {activeTab === 'customers' && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm animate-fade-in select-none">
              <div className="flex justify-between mb-4">
                <h3 className="font-black text-sm text-slate-900 uppercase">Teammates ledger roster</h3>
                <button
                  onClick={() => {
                    const name = window.prompt("Enter teammate's full name:");
                    if (!name) return;
                    const deptStr = window.prompt("Select Department (Enter a number from 1 to 11):\n1. Business Solution\n2. Commercial\n3. External\n4. Finance\n5. Merchandising\n6. Other\n7. People Support\n8. PepNextech\n9. Planning\n10. Sales\n11. Supply Chain", "8");
                    if (!deptStr) return;
                    const passcode = window.prompt("Choose 4-digit Passcode PIN (Default 1234):", "1234");
                    
                    const list = LocalDb.getCustomers();
                    hashPin(passcode || '1234').then(hashed => {
                      const newCust: Customer = {
                        id: 'cust_m_' + Date.now(),
                        name,
                        department_id: 'd' + deptStr,
                        tab_enabled: true,
                        credit_limit: 1000,
                        current_balance: 0,
                        passcode_hash: hashed
                      };
                      list.push(newCust);
                      LocalDb.setCustomers(list);
                      reloadDb();
                    });
                  }}
                  className="px-4 py-2 bg-[#00B8CC] hover:bg-[#009aaa] text-white rounded-xl text-xs font-bold"
                >
                  Create Teammate Ledger Roster
                </button>
              </div>

              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b text-slate-400 font-bold uppercase text-[10px]">
                      <th className="py-2">Full Name</th>
                      <th>Department Name</th>
                      <th>Monthly tab credit limits</th>
                      <th>Debit balance</th>
                      <th>Account Status</th>
                      <th className="text-right">Roster adjustments</th>
                    </tr>
                  </thead>
                  <tbody className="font-semibold text-slate-700">
                    {customers.map(c => {
                      const dept = departments.find(d => d.id === c.department_id);
                      return (
                        <tr key={c.id} className="border-b border-slate-50 hover:bg-slate-50">
                          <td className="py-2.5 font-bold">{c.name}</td>
                          <td>{dept?.name || 'Other'}</td>
                          <td>R{c.credit_limit.toFixed(2)}</td>
                          <td className="font-bold text-slate-900">R{c.current_balance.toFixed(2)}</td>
                          <td>
                            <button
                              onClick={() => {
                                const list = customers.map(cust => cust.id === c.id ? { ...cust, tab_enabled: !c.tab_enabled } : cust);
                                LocalDb.setCustomers(list);
                                reloadDb();
                              }}
                              className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${
                                c.tab_enabled 
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                                  : 'bg-rose-50 text-rose-700 border-rose-100'
                              }`}
                            >
                              {c.tab_enabled ? 'Tab Active' : 'Tab Suspended'}
                            </button>
                          </td>
                          <td className="text-right">
                            <button
                              type="button"
                              onClick={async () => {
                                const newPasscode = window.prompt(`Enter new 4-digit passcode PIN for ${c.name}:`, "1234");
                                if (newPasscode === null) return; // user cancelled
                                if (newPasscode.trim().length !== 4 || isNaN(Number(newPasscode.trim()))) {
                                  alert("Passcode must be exactly 4 digits.");
                                  return;
                                }
                                const hashed = await hashPin(newPasscode.trim());
                                const list = customers.map(cust => cust.id === c.id ? { ...cust, passcode_hash: hashed } : cust);
                                LocalDb.setCustomers(list);
                                reloadDb();
                                alert(`Passcode for ${c.name} updated successfully!`);
                              }}
                              className="text-[#10B981] hover:text-[#0b8a5f] bg-[#10B981]/10 hover:bg-[#10B981]/20 font-black px-2.5 py-1.5 rounded-xl transition-all text-[10px] uppercase tracking-wider mr-2.5 cursor-pointer"
                            >
                              🔑 Set/Reset PIN
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (!window.confirm(`Suspend ledger record for '${c.name}'?`)) return;
                                const list = customers.filter(cust => cust.id !== c.id);
                                LocalDb.setCustomers(list);
                                reloadDb();
                              }}
                              className="text-slate-300 hover:text-rose-600 font-extrabold px-2 py-1.5 rounded-xl transition-all text-[10px] uppercase tracking-wider cursor-pointer font-sans"
                            >
                              🗑️ Delete Account
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================== M5: ORDERS TAB ==================== */}
          {activeTab === 'orders' && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm animate-fade-in select-none h-[540px] flex flex-col justify-between">
              <div className="shrink-0 mb-4 flex justify-between gap-3 text-xs">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Search name or ref (e.g. TS-0004)..."
                    value={orderQuery}
                    onChange={e => setOrderQuery(e.target.value)}
                    className="bg-slate-50 border px-3 py-2 rounded-xl text-slate-800"
                  />
                  <select
                    value={orderPayFilter}
                    onChange={e => setOrderPayFilter(e.target.value)}
                    className="bg-slate-50 border px-3 py-2 rounded-xl text-slate-500"
                  >
                    <option value="all">All payment channels</option>
                    <option value="cash">Cash hand-ins</option>
                    <option value="tab">Monthly Tab ledger</option>
                    <option value="card">Card machines</option>
                  </select>
                </div>
                <div className="text-slate-400 font-semibold self-center">Confirm VOID removes debt balances & returns stock instantly.</div>
              </div>

              <div className="flex-1 overflow-y-auto min-h-0 text-xs text-left scrollbar-thin">
                <table className="w-full">
                  <thead>
                    <tr className="border-b text-slate-400 font-bold uppercase text-[10px] pb-2 text-left">
                      <th className="py-2">Reference Ref</th>
                      <th>Time & Date</th>
                      <th>Teammate client Name</th>
                      <th>Outflow type</th>
                      <th>Total Value</th>
                      <th>Order status</th>
                      <th className="text-right">Actions log</th>
                    </tr>
                  </thead>
                  <tbody className="font-semibold text-slate-700">
                    {(() => {
                      const queried = orders.filter(o => {
                        const user = customers.find(c => c.id === o.customer_id);
                        const matchRefOrUser = o.order_reference.toLowerCase().includes(orderQuery.toLowerCase()) ||
                          (user && user.name.toLowerCase().includes(orderQuery.toLowerCase()));
                        const matchPay = orderPayFilter === 'all' || o.payment_method === orderPayFilter;
                        return matchRefOrUser && matchPay;
                      });

                      if (queried.length === 0) {
                        return (
                          <tr>
                            <td colSpan={7} className="text-center py-6 text-slate-400">
                              No orders match query criteria.
                            </td>
                          </tr>
                        );
                      }

                      return queried.map(o => {
                        const user = customers.find(c => c.id === o.customer_id);
                        return (
                          <tr key={o.id} className="border-b border-slate-50 hover:bg-slate-50">
                            <td className="py-2.5 font-bold">{o.order_reference}</td>
                            <td className="text-slate-400">{new Date(o.created_at).toLocaleString()}</td>
                            <td>{user?.name || 'Walk-in Cash account'}</td>
                            <td className="uppercase font-extrabold text-slate-500">{o.payment_method}</td>
                            <td className="font-extrabold text-slate-900">R{o.total.toFixed(2)}</td>
                            <td>
                              <span className={`px-2.5 py-0.5 rounded-full uppercase text-[9px] font-black border ${
                                o.status === 'confirmed' 
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                                  : 'bg-rose-50 text-rose-700 border-rose-100'
                              }`}>
                                {o.status}
                              </span>
                              {o.void_reason && <span className="block text-[9px] text-slate-400 max-w-[120px] truncate" title={o.void_reason}>Reason: {o.void_reason}</span>}
                            </td>
                            <td className="text-right">
                              {o.status === 'confirmed' && adminRole === 'owner' ? (
                                <button
                                  onClick={() => handleVoidOrderAction(o.id, o.order_reference)}
                                  className="py-1 px-3 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-100 rounded text-[10px] uppercase font-black"
                                >
                                  Void Order
                                </button>
                              ) : (
                                <span className="text-slate-300 font-bold italic text-[10px]">None</span>
                              )}
                            </td>
                          </tr>
                        );
                      });
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================== M6: ANALYTICS & REPORTS TAB ==================== */}
          {activeTab === 'reports' && (
            <div className="space-y-5 animate-fade-in pb-4 select-none">
              
              {/* Pie revenue splits graphs + Revenue lines */}
              <div className="grid grid-cols-5 gap-4">
                
                {/* 3 cols Line graph Sales dates */}
                <div className="col-span-3 bg-white p-5 rounded-2xl border border-slate-200">
                  <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-wider mb-3">Daily Accumulative revenue lines (R)</h3>
                  <div className="h-[220px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={getRevenueSalesByDateData()}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" stroke="#94a3b8" style={{ fontSize: 10 }} />
                        <YAxis stroke="#94a3b8" style={{ fontSize: 10 }} />
                        <Tooltip />
                        <Legend style={{ fontSize: 10 }} />
                        <Line type="monotone" dataKey="total" stroke="#00B8CC" strokeWidth={3} activeDot={{ r: 8 }} name="Gross value sales" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* 2 cols Payment channel splits Pie */}
                <div className="col-span-2 bg-white p-5 rounded-2xl border border-slate-200 text-center flex flex-col justify-between">
                  <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider mb-2">Revenue channels composition</h3>
                  
                  <div className="h-[140px] flex justify-center items-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={getPaymentSplitsPieData()}
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={55}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {getPaymentSplitsPieData().map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="flex justify-around text-[10px] font-bold text-slate-500 border-t pt-2">
                    {getPaymentSplitsPieData().map(p => (
                      <div key={p.name} className="flex flex-col items-center">
                        <span className="block w-2.5 h-2.5 rounded-full mb-1" style={{ backgroundColor: p.color }}></span>
                        <span>{p.name}</span>
                        <span className="text-slate-900 block font-black mt-0.5">R{p.value.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Department Spend Distribution Section */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#00B8CC]" />
                      <span>Department Spend Distribution</span>
                    </h3>
                    <p className="text-[10px] text-slate-400 mt-1 font-semibold leading-none">Aggregated treasury cash-outs and Tab usage across organizational departments</p>
                  </div>
                  <span className="text-[10px] font-black uppercase text-slate-500 bg-slate-100 border px-2.5 py-1 rounded-lg">
                    Department Splits
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-center">
                  {/* Left Side: Pie Chart */}
                  <div className="lg:col-span-2 h-[220px] flex flex-col justify-center items-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={getDepartmentSpendDistribution()}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={3}
                          dataKey="spend"
                          nameKey="name"
                        >
                          {getDepartmentSpendDistribution().map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip 
                          formatter={(value: any) => [`R${Number(value).toFixed(2)}`, 'Spend']} 
                          contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '10px', color: '#fff', fontSize: '11px', fontWeight: 'bold' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="text-center -mt-2">
                      <span className="text-[11px] font-extrabold text-slate-500">Total Department Allocation</span>
                    </div>
                  </div>

                  {/* Right Side: Detailed Table breakdown */}
                  <div className="lg:col-span-3">
                    <div className="overflow-x-auto max-h-[220px] overflow-y-auto pr-1">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b uppercase text-[9.5px] font-bold text-slate-400 pb-2">
                            <th className="py-2 pl-2">Department Name</th>
                            <th className="text-center font-mono">Staff</th>
                            <th className="text-center font-mono">Orders</th>
                            <th className="text-right">Total Debit</th>
                            <th className="text-right pr-2">% Share</th>
                          </tr>
                        </thead>
                        <tbody className="font-semibold text-slate-600">
                          {getDepartmentSpendDistribution().map((d) => (
                            <tr key={d.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                              <td className="py-2.5 pl-2 flex items-center gap-2">
                                <span className="block w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: d.color }}></span>
                                <span className="font-extrabold text-slate-800 text-[11px]">{d.name}</span>
                              </td>
                              <td className="text-center font-mono text-[11px] font-bold text-slate-500">{d.customerCount}</td>
                              <td className="text-center font-mono text-[11px] font-bold text-slate-500">{d.ordersCount}</td>
                              <td className="text-right font-black text-slate-800 text-[11px]">R{d.spend.toFixed(2)}</td>
                              <td className="text-right font-extrabold text-[#00B8CC] text-[11px] pr-2">{d.percentage.toFixed(1)}%</td>
                            </tr>
                          ))}
                          {getDepartmentSpendDistribution().length === 0 && (
                            <tr>
                              <td colSpan={5} className="text-center py-6 text-slate-400 italic">No department data recorded yet.</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom 2-Column Grid: Top Spenders (Lifetime) vs Top Selling Products */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                
                {/* Column 1: Top Spenders Lifetime */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-wider flex items-center gap-2">
                          <Award className="w-4 h-4 text-amber-500" />
                          <span>Top Spenders (Lifetime)</span>
                        </h3>
                        <p className="text-[10px] text-slate-400 mt-1 font-semibold leading-none">Ranked by total historical approved orders receipts value</p>
                      </div>
                      <span className="text-[9px] font-black uppercase text-amber-600 bg-amber-50 border border-amber-200/50 px-2 py-0.5 rounded-md">
                        Champions
                      </span>
                    </div>

                    <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                      {getTopSpendersLifetime().map((spender, index) => {
                        const rankMedal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : null;
                        const dept = departments.find(d => d.id === spender.department_id);
                        
                        return (
                          <div 
                            key={spender.id} 
                            className={`flex items-center justify-between p-2.5 rounded-xl border transition-all ${
                              index < 3 
                                ? 'bg-amber-50/20 border-amber-100/50 hover:bg-amber-50/40' 
                                : 'bg-slate-50/50 border-slate-100 hover:bg-slate-100/50'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              {/* Position */}
                              <div className="w-6 h-6 rounded-lg font-black flex items-center justify-center text-xs shrink-0 select-none">
                                {rankMedal || <span className="text-slate-400">#{index + 1}</span>}
                              </div>
                              
                              <div>
                                <span className="font-extrabold text-slate-800 text-[11px] block leading-snug">{spender.name}</span>
                                <span className="text-[9px] text-slate-400 font-bold block">
                                  Dept: {dept?.name || 'Other'} &bull; Balance: R{spender.current_balance.toFixed(2)}
                                </span>
                              </div>
                            </div>

                            <div className="text-right flex flex-col justify-center items-end">
                              <span className="font-black text-slate-900 text-[11.5px] font-mono">
                                R{spender.totalSpend.toFixed(2)}
                              </span>
                              <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider block">
                                Lifetime Purchases
                              </span>
                            </div>
                          </div>
                        );
                      })}

                      {getTopSpendersLifetime().length === 0 && (
                        <div className="text-center py-10 text-slate-400 italic">
                          No customer purchase histories recorded yet.
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Column 2: Top 10 Selling Products */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-wider flex items-center gap-2">
                          <ShoppingBag className="w-4 h-4 text-emerald-500" />
                          <span>Top 10 Selling Products</span>
                        </h3>
                        <p className="text-[10px] text-slate-400 mt-1 font-semibold leading-none">Ranked by aggregate volume checkouts completed</p>
                      </div>
                      <span className="text-[9px] font-black uppercase text-emerald-600 bg-emerald-50 border border-emerald-200/50 px-2 py-0.5 rounded-md">
                        Best Sellers
                      </span>
                    </div>

                    <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                      {getTopSellingProducts().map((prod, index) => {
                        const isTopSeller = index === 0;
                        const cat = categories.find(c => c.id === prod.category_id);
                        
                        return (
                          <div 
                            key={prod.id} 
                            className={`flex items-center justify-between p-2.5 rounded-xl border transition-all ${
                              isTopSeller 
                                ? 'bg-emerald-50/20 border-emerald-100/50 hover:bg-emerald-50/40' 
                                : 'bg-slate-50/50 border-slate-100 hover:bg-slate-100/50'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              {/* Position Badge */}
                              <div className={`w-5 h-5 rounded-md font-extrabold flex items-center justify-center text-[10px] shrink-0 font-mono select-none ${
                                index === 0 
                                  ? 'bg-emerald-500 text-white' 
                                  : index === 1 
                                  ? 'bg-emerald-100 text-emerald-700' 
                                  : 'bg-slate-200 text-slate-600'
                              }`}>
                                {index + 1}
                              </div>

                              <div>
                                <span className="font-extrabold text-slate-800 text-[11px] block leading-snug">{prod.name}</span>
                                <span className="text-[9px] text-slate-400 font-bold block">
                                  Cat: {cat?.name || 'Snacks'} &bull; Base Price: R{prod.price.toFixed(2)}
                                </span>
                              </div>
                            </div>

                            <div className="text-right flex flex-col justify-center items-end">
                              <span className="font-black text-slate-900 text-[11px] font-mono">
                                R{prod.totalRevenue.toFixed(2)}
                              </span>
                              <span className="text-[8.5px] font-extrabold text-emerald-600 bg-emerald-50/85 px-1.5 py-0.2 rounded font-mono block mt-0.5 whitespace-nowrap">
                                {prod.unitsSold} units
                              </span>
                            </div>
                          </div>
                        );
                      })}

                      {getTopSellingProducts().length === 0 && (
                        <div className="text-center py-10 text-slate-400 italic">
                          No product items sold yet.
                        </div>
                      )}
                    </div>
                  </div>
                </div>

              </div>

              {/* PDF/CSV export helpers sheet */}
              <button
                onClick={() => {
                  const data = getRevenueSalesByDateData();
                  let text = 'Date,CashSales,TabSales,CardSales,Total\n';
                  data.forEach(d => {
                    text += `${d.name},R${d.cash},R${d.tab},R${d.card},R${d.total}\n`;
                  });
                  const blob = new Blob([text], { type: 'text/csv' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `General_Financial_Store_Report_${new Date().toISOString().split('T')[0]}.csv`;
                  a.click();
                  LocalDb.addSecurityLog('Report Spreadsheet Downloaded', {});
                }}
                className="w-full py-4 bg-[#00B8CC] text-white rounded-full font-black text-xs uppercase tracking-widest"
              >
                📥 DOWNLOAD STORE CSV DATA spreadsheet
              </button>

            </div>
          )}

          {/* ==================== M6.5: SALES ANALYTICS TAB ==================== */}
          {activeTab === 'salesAnalytics' && (() => {
            const dailyData = getDailyRevenueTrends(analyticsDaysLimit);
            const weeklyData = getWeeklyRevenueTrends();
            
            // Period summaries
            const totalPeriodCash = dailyData.reduce((sum, d) => sum + d.Cash, 0);
            const totalPeriodTab = dailyData.reduce((sum, d) => sum + d.Tab, 0);
            const totalPeriodCard = dailyData.reduce((sum, d) => sum + d.Card, 0);
            const totalPeriodRevenue = totalPeriodCash + totalPeriodTab + totalPeriodCard;
            const totalPeriodOrders = dailyData.reduce((sum, d) => sum + d.orderCount, 0);
            const avgDailyRevenue = totalPeriodRevenue / analyticsDaysLimit;
            
            const cashPct = totalPeriodRevenue > 0 ? (totalPeriodCash / totalPeriodRevenue) * 100 : 0;
            const tabPct = totalPeriodRevenue > 0 ? (totalPeriodTab / totalPeriodRevenue) * 105 : 0; // standard weighted adjust
            const cardPct = totalPeriodRevenue > 0 ? (totalPeriodCard / totalPeriodRevenue) * 100 : 0;
            
            // Peak day in daily period
            const peakDay = [...dailyData].sort((a, b) => b.Total - a.Total)[0];
            
            // Peak week in weekly data
            const peakWeek = [...weeklyData].sort((a, b) => b.Total - a.Total)[0];

            return (
              <div className="space-y-6 animate-fade-in pb-8 select-none">
                {/* Header overview banner */}
                <div className="bg-gradient-to-r from-slate-900 to-[#0c1c24] text-white p-6 rounded-2xl border border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h3 className="font-extrabold text-base uppercase tracking-wider text-[#00B8CC]">Sales Revenue Analytics</h3>
                    <p className="text-xs text-slate-300 mt-1">
                      Monitor granular daily checkouts and weekly cumulative turnover breakdowns with interactive treasury data.
                    </p>
                  </div>
                  <div className="flex gap-1.5 bg-slate-800/80 p-1 rounded-xl border border-slate-700/60 text-[11px] font-bold">
                    <span className="text-slate-400 px-2 py-1 leading-none flex items-center">Days View:</span>
                    {[7, 14, 30, 60].map((days) => (
                      <button
                        key={days}
                        type="button"
                        onClick={() => setAnalyticsDaysLimit(days)}
                        className={`px-3 py-1 rounded-lg uppercase tracking-wider transition-all cursor-pointer font-extrabold ${
                          analyticsDaysLimit === days
                            ? 'bg-[#00B8CC] text-white shadow-sm'
                            : 'text-slate-300 hover:text-white hover:bg-slate-700'
                        }`}
                      >
                        {days}D
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bento metrics cards row */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Card 1: Total period revenue */}
                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-black text-slate-400 block tracking-wider">Turnover ({analyticsDaysLimit} Days)</span>
                      <span className="text-xl font-black text-slate-900 block mt-1 tracking-tight">
                        R{totalPeriodRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="text-[10px] font-semibold text-slate-400 border-t pt-2 mt-2 flex justify-between items-center">
                      <span>Count: {totalPeriodOrders} orders</span>
                      <span className="text-slate-500 font-extrabold">Avg: R{(totalPeriodOrders > 0 ? totalPeriodRevenue / totalPeriodOrders : 0).toFixed(2)} / ord</span>
                    </div>
                  </div>

                  {/* Card 2: Average daily turnover */}
                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-black text-slate-400 block tracking-wider">Average Daily Revenue</span>
                      <span className="text-xl font-black text-[#00B8CC] block mt-1 tracking-tight">
                        R{avgDailyRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 border-t pt-2 mt-2 flex justify-between items-center font-semibold">
                      <span>Spread over {analyticsDaysLimit} dates</span>
                      <span className="text-slate-500 font-extrabold">Active: R{(dailyData.filter(d => d.Total > 0).reduce((sum, d) => sum + d.Total, 0) / (dailyData.filter(d => d.Total > 0).length || 1)).toFixed(2)}/day</span>
                    </div>
                  </div>

                  {/* Card 3: Peak day turnover */}
                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-black text-slate-400 block tracking-wider">Peak Sales Day ({analyticsDaysLimit}D)</span>
                      <span className="text-xl font-black text-emerald-600 block mt-1 tracking-tight">
                        R{peakDay ? peakDay.Total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}
                      </span>
                    </div>
                    <div className="text-[10px] font-black text-slate-500 border-t pt-2 mt-2 uppercase flex justify-between">
                      <span>Date: {peakDay ? peakDay.date : 'N/A'}</span>
                      <span className="text-emerald-500">{peakDay && peakDay.Total > 0 ? `${((peakDay.Total / (totalPeriodRevenue || 1)) * 100).toFixed(0)}% period` : ''}</span>
                    </div>
                  </div>

                  {/* Card 4: Peak week turnover */}
                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-black text-slate-400 block tracking-wider text-ellipsis overflow-hidden whitespace-nowrap">8-Week Peak Turnover</span>
                      <span className="text-xl font-black text-blue-600 block mt-1 tracking-tight">
                        R{peakWeek ? peakWeek.Total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}
                      </span>
                    </div>
                    <div className="text-[10px] font-black text-slate-500 border-t pt-2 mt-2 uppercase flex justify-between">
                      <span>{peakWeek ? peakWeek.name : 'N/A'}</span>
                      <span className="text-blue-500">Peak Week</span>
                    </div>
                  </div>
                </div>

                {/* Double column visualizations */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Chart Card 1: Daily Revenue Trends */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <h4 className="font-extrabold text-slate-800 text-sm uppercase">Daily Revenue Trends</h4>
                        <p className="text-[10px] text-slate-400 font-semibold leading-none mt-0.5 animate-pulse">Granular progression per local checkout</p>
                      </div>
                      <span className="text-[10px] font-bold text-slate-500 bg-slate-50 border px-2 py-0.5 rounded-md uppercase">
                        Past {analyticsDaysLimit} Days
                      </span>
                    </div>

                    <div className="h-[280px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={dailyData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis 
                            dataKey="displayDate" 
                            stroke="#94a3b8" 
                            style={{ fontSize: 9, fontWeight: '700' }} 
                            dy={5}
                          />
                          <YAxis 
                            stroke="#94a3b8" 
                            style={{ fontSize: 9, fontWeight: '700' }} 
                            tickFormatter={(v) => `R${v}`}
                          />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: '#0f172a', 
                              color: '#fff', 
                              borderRadius: '12px', 
                              border: 'none', 
                              fontSize: '11px',
                              fontWeight: 'bold',
                              lineHeight: '1.4'
                            }}
                            formatter={(value: any) => [`R${Number(value).toFixed(2)}`]}
                          />
                          <Legend 
                            wrapperStyle={{ fontSize: '10px', fontWeight: '800', paddingTop: '10px' }}
                            iconType="circle"
                          />
                          <Line type="monotone" dataKey="Total" stroke="#00B8CC" strokeWidth={3} dot={{ r: 2 }} activeDot={{ r: 6 }} name="Gross Revenue" />
                          <Line type="monotone" dataKey="Cash" stroke="#10B981" strokeWidth={1.5} strokeDasharray="4 4" dot={false} name="Cash Drawer" />
                          <Line type="monotone" dataKey="Tab" stroke="#2563EB" strokeWidth={1.5} strokeDasharray="4 4" dot={false} name="Teammate Tab" />
                          <Line type="monotone" dataKey="Card" stroke="#EA580C" strokeWidth={1.5} strokeDasharray="4 4" dot={false} name="Card Machine" />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Chart Card 2: Weekly Turnover Progression */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <h4 className="font-extrabold text-slate-800 text-sm uppercase">Weekly Turnover Trends</h4>
                        <p className="text-[10px] text-slate-400 font-semibold leading-none mt-0.5">8-week block progression stacked composition</p>
                      </div>
                      <span className="text-[10px] font-bold text-slate-500 bg-slate-50 border px-2 py-0.5 rounded-md uppercase">
                        Turnover Blocks
                      </span>
                    </div>

                    <div className="h-[280px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={weeklyData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis 
                            dataKey="name" 
                            stroke="#94a3b8" 
                            style={{ fontSize: 9, fontWeight: '700' }}
                            dy={5}
                          />
                          <YAxis 
                            stroke="#94a3b8" 
                            style={{ fontSize: 9, fontWeight: '700' }}
                            tickFormatter={(v) => `R${v}`}
                          />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: '#0f172a', 
                              color: '#fff', 
                              borderRadius: '12px', 
                              border: 'none', 
                              fontSize: '11px',
                              fontWeight: 'bold'
                            }}
                            formatter={(value: any) => [`R${Number(value).toFixed(2)}`]}
                          />
                          <Legend 
                            wrapperStyle={{ fontSize: '10px', fontWeight: '800', paddingTop: '10px' }}
                            iconType="rect"
                          />
                          <Bar dataKey="Cash" stackId="revenue" fill="#10B981" radius={[0, 0, 0, 0]} name="Cash Handin" />
                          <Bar dataKey="Tab" stackId="revenue" fill="#2563EB" radius={[0, 0, 0, 0]} name="Monthly Tab" />
                          <Bar dataKey="Card" stackId="revenue" fill="#EA580C" radius={[4, 4, 0, 0]} name="Card Scanner" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* Lower Insights Row Panel */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200">
                  <h4 className="font-extrabold text-[#00B8CC] text-xs uppercase tracking-widest mb-3">Treasury compositions & performance insight metrics</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Cash */}
                    <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black select-none">
                          💵
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-black text-slate-400 block">Cash Counter Treasury</span>
                          <span className="text-sm font-black text-slate-800">
                            R{totalPeriodCash.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-black text-emerald-700 block bg-emerald-100/55 px-2 py-0.5 rounded-full">
                          {(totalPeriodRevenue > 0 ? (totalPeriodCash / totalPeriodRevenue) * 100 : 0).toFixed(0)}%
                        </span>
                        <span className="text-[9px] text-slate-400">basket share</span>
                      </div>
                    </div>

                    {/* Tab */}
                    <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center font-black select-none">
                          💳
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-black text-slate-400 block">Staff Payroll ledger share</span>
                          <span className="text-sm font-black text-slate-800">
                            R{totalPeriodTab.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-black text-blue-700 block bg-blue-100/55 px-2 py-0.5 rounded-full">
                          {(totalPeriodRevenue > 0 ? (totalPeriodTab / totalPeriodRevenue) * 100 : 0).toFixed(0)}%
                        </span>
                        <span className="text-[9px] text-slate-400">basket share</span>
                      </div>
                    </div>

                    {/* Card */}
                    <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-850 flex items-center justify-center font-black select-none">
                          📱
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-black text-slate-400 block">Terminal card sales</span>
                          <span className="text-sm font-black text-slate-800">
                            R{totalPeriodCard.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-black text-orange-700 block bg-orange-100/55 px-2 py-0.5 rounded-full">
                          {(totalPeriodRevenue > 0 ? (totalPeriodCard / totalPeriodRevenue) * 100 : 0).toFixed(0)}%
                        </span>
                        <span className="text-[9px] text-slate-400">basket share</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-4 font-semibold text-center leading-relaxed">
                    💡 <strong>Strategy:</strong> {
                      cashPct > tabPct && cashPct > cardPct 
                        ? "Cash payments represent your highest treasury intake. Ensure secure bank drops and reconcile your cash box at the end of each afternoon shift."
                        : tabPct > cashPct && tabPct > cardPct
                        ? "Staff Payroll Tab balances are currently the primary order method. Export your Deduction logs regularly and make sure customers have appropriate credits."
                        : "Card terminal is highly utilized. Monitor network stability of your card checkout device to prevent any payment disruption."
                    }
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ==================== M7: BILLING / PAYROLL TAB ==================== */}
          {activeTab === 'billing' && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm animate-fade-in pb-4 select-none">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="font-extrabold text-slate-800 text-sm uppercase">Monthly Deductible ledger formatting</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Dispatched payroll structures formatted ready for payroll integrations.</p>
                </div>
                
                <button
                  onClick={() => {
                    // Export spreadsheet matching payroll
                    let text = 'Employee Name,Identifier Card,Payroll Deduction Balance\n';
                    customers.filter(c => c.current_balance > 0).forEach(c => {
                      text += `${c.name},TS-${c.id.slice(-4).toUpperCase()},R${c.current_balance.toFixed(2)}\n`;
                    });
                    const blob = new Blob([text], { type: 'text/csv' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `Payroll_Deductions_Dispatch_${new Date().toISOString().split('T')[0]}.csv`;
                    a.click();
                    LocalDb.addSecurityLog('Payroll Dispatch Exported', {});
                  }}
                  className="px-4 py-2 bg-[#00B8CC] hover:bg-[#009aaa] text-white rounded-xl text-xs font-bold"
                >
                  Download Payroll formatting CSV 📥
                </button>
              </div>

              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b text-slate-400 font-bold uppercase text-[10px] pb-2">
                      <th className="py-2">Employee client name</th>
                      <th>Identifier Ref</th>
                      <th>Department group</th>
                      <th>Balance deductible amount due</th>
                      <th className="text-right">Roster controls</th>
                    </tr>
                  </thead>
                  <tbody className="font-semibold text-slate-700">
                    {customers
                      .filter(c => c.current_balance > 0)
                      .map(c => (
                        <tr key={c.id} className="border-b border-slate-50 hover:bg-slate-50">
                          <td className="py-2.5 font-bold text-slate-800">{c.name}</td>
                          <td className="font-mono text-slate-400">TS-{c.id.slice(-4).toUpperCase()}</td>
                          <td>{departments.find(d => d.id === c.department_id)?.name || 'Other'}</td>
                          <td className="font-black text-[#00B8CC]">R{c.current_balance.toFixed(2)}</td>
                          <td className="text-right text-[10px] font-bold text-slate-400">Invoiced payroll debit</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================== M9: SETTINGS TAB ==================== */}
          {activeTab === 'settings' && (
            <div className="space-y-5 animate-fade-in pb-4">
              
              {/* Form entries global settings configurations */}
              <div className="grid grid-cols-2 gap-5 text-xs font-semibold text-slate-500">
                
                {/* Store layout options */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-wider mb-2">POS Customizations</h3>
                  
                  <div>
                    <label className="block mb-1">Office Shop Branded Name</label>
                    <input
                      type="text"
                      value={settingsName}
                      onChange={e => setSettingsName(e.target.value)}
                      className="w-full bg-slate-50 px-3 py-2 border rounded-xl font-bold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block mb-1">Branded LogoBadge Prefix</label>
                    <input
                      type="text"
                      maxLength={3}
                      value={settingsLogo}
                      onChange={e => setSettingsLogo(e.target.value)}
                      className="w-full bg-slate-50 px-3 py-2 border rounded-xl font-bold text-slate-800"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block mb-1">Republic VAT (%)</label>
                      <input
                        type="number"
                        value={settingsVat}
                        onChange={e => setSettingsVat(parseInt(e.target.value, 10) || 0)}
                        className="w-full bg-slate-50 px-3 py-2 border rounded-xl font-bold text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block mb-1">VAT Standard Registration (No)</label>
                      <input
                        type="text"
                        value={settingsVatNum}
                        onChange={e => setSettingsVatNum(e.target.value)}
                        className="w-full bg-slate-50 px-3 py-2 border rounded-xl font-bold text-slate-800"
                      />
                    </div>
                  </div>

                  {/* Operational Switch Open/Closed toggler */}
                  <div className="border border-slate-100 p-3 rounded-xl bg-slate-50 flex justify-between items-center mt-2">
                    <div>
                      <span className="block font-extrabold text-slate-800 text-[11px] uppercase">Service Operation Mode</span>
                      <span className="text-[10px] text-slate-400">Controls order inputs on kiosk screens.</span>
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => setSettingsStatus(prev => prev === 'open' ? 'closed' : 'open')}
                      className={`px-4 py-1 rounded-full font-black text-[10px] uppercase border cursor-pointer hover:shadow-xs active:scale-95 transition-all ${
                        settingsStatus === 'open'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100 animate-pulse'
                          : 'bg-rose-50 text-rose-700 border-rose-10 border-rose-100'
                      }`}
                    >
                      {settingsStatus === 'open' ? 'Shop is Open' : 'Shop is Closed'}
                    </button>
                  </div>

                  {/* Payment Availability Toggles */}
                  <div className="border border-slate-100 p-3 rounded-xl bg-slate-50 mt-3 space-y-2.5">
                    <div>
                      <span className="block font-extrabold text-slate-800 text-[11px] uppercase">Payment Availability</span>
                      <span className="text-[10px] text-slate-400">Toggle available checkout choices.</span>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      {/* Cash Payment */}
                      <button
                        type="button"
                        onClick={() => setSettingsEnableCash(prev => !prev)}
                        className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                          settingsEnableCash
                            ? 'bg-emerald-50 border-emerald-250 text-emerald-750 font-extrabold shadow-sm scale-102'
                            : 'bg-white border-slate-200 text-slate-400 font-medium opacity-60'
                        }`}
                      >
                        <span className="text-base select-none">💵</span>
                        <span className="text-[9px] uppercase tracking-wider font-extrabold">Cash</span>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-black uppercase ${
                          settingsEnableCash ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {settingsEnableCash ? 'On' : 'Off'}
                        </span>
                      </button>

                      {/* Staff Tab */}
                      <button
                        type="button"
                        onClick={() => setSettingsEnableTab(prev => !prev)}
                        className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                          settingsEnableTab
                            ? 'bg-blue-50 border-blue-250 text-blue-750 font-extrabold shadow-sm scale-102'
                            : 'bg-white border-slate-200 text-slate-400 font-medium opacity-60'
                        }`}
                      >
                        <span className="text-base select-none">💳</span>
                        <span className="text-[9px] uppercase tracking-wider font-extrabold">Staff Tab</span>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-black uppercase ${
                          settingsEnableTab ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {settingsEnableTab ? 'On' : 'Off'}
                        </span>
                      </button>

                      {/* Card Scanner */}
                      <button
                        type="button"
                        onClick={() => setSettingsEnableCard(prev => !prev)}
                        className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                          settingsEnableCard
                            ? 'bg-orange-50 border-orange-250 text-orange-750 font-extrabold shadow-sm scale-102'
                            : 'bg-white border-slate-200 text-slate-400 font-medium opacity-60'
                        }`}
                      >
                        <span className="text-base select-none">📱</span>
                        <span className="text-[9px] uppercase tracking-wider font-extrabold">Card</span>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-black uppercase ${
                          settingsEnableCard ? 'bg-orange-100 text-orange-850' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {settingsEnableCard ? 'On' : 'Off'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Notifications setup configs */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-wider mb-2">Notification dispatch</h3>
                  
                  <div>
                    <label className="block mb-1">Owner Email Notification Endpoint</label>
                    <input
                      type="email"
                      value={settingsEmail}
                      onChange={e => setSettingsEmail(e.target.value)}
                      className="w-full bg-slate-50 px-3 py-2 border rounded-xl font-bold text-slate-800"
                      required
                    />
                  </div>

                  <div>
                    <label className="block mb-1">Owner Mobile (Displays on receipts)</label>
                    <input
                      type="text"
                      value={settingsContact}
                      onChange={e => setSettingsContact(e.target.value)}
                      className="w-full bg-slate-50 px-3 py-2 border rounded-xl font-bold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block mb-1">Canteen active Trading Hours</label>
                    <input
                      type="text"
                      value={settingsHours}
                      onChange={e => setSettingsHours(e.target.value)}
                      className="w-full bg-slate-50 px-3 py-2 border rounded-xl font-bold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block mb-1">Receipt POPIA disclaimer text</label>
                    <input
                      type="text"
                      value={settingsFooter}
                      onChange={e => setSettingsFooter(e.target.value)}
                      className="w-full bg-slate-50 px-3 py-2 border rounded-xl text-slate-700 font-semibold"
                    />
                  </div>
                </div>

              </div>

              {/* Sub security credentials changer panels + Backups (Row Bento border) */}
              <div className="grid grid-cols-2 gap-5 text-xs font-semibold text-slate-500">
                
                {/* Credentials updates PIN codes */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider mb-2">Passcode Security hashes</h3>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block mb-1">Select credential group</label>
                      <select
                        value={tempPINRole}
                        onChange={e => setTempPINRole(e.target.value as 'owner' | 'manager')}
                        className="w-full bg-slate-50 rounded-lg p-2 border"
                      >
                        <option value="owner">Owner role PIN</option>
                        <option value="manager">Manager PIN hash</option>
                      </select>
                    </div>
                    <div>
                      <label className="block mb-1">6-digit PIN code</label>
                      <input
                        type="password"
                        placeholder="Enter numbers only..."
                        maxLength={6}
                        value={tempNewPIN}
                        onChange={e => setTempNewPIN(e.target.value.replace(/\D/g, ''))}
                        className="w-full bg-slate-50 rounded-lg p-2 border text-slate-800 text-center font-black tracking-widest text-[#00B8CC]"
                      />
                    </div>
                  </div>

                  {pinChangeMsg && <div className="p-2 rounded bg-cyan-50 text-cyan-700 font-bold">{pinChangeMsg}</div>}
                  
                  <button
                    onClick={handleUpdatePIN}
                    className="w-full py-2 bg-slate-100 hover:bg-slate-205 hover:bg-slate-200 text-slate-750 font-black uppercase rounded-lg cursor-pointer"
                  >
                    Change Admin credentials PIN
                  </button>
                </div>

                {/* Backups database utilities Owner Only */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider mb-2">Manual Backup Export</h3>
                    <p className="text-[10px] text-slate-400 leading-normal">
                      Export full databases local states configurations including product inventories, customers transactions logs, settings parameters to zipped JSON models.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleManualBackupExportJSON}
                    className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 font-black text-white uppercase text-xs rounded-xl flex items-center justify-center gap-2 mt-4 cursor-pointer transition-all active:scale-[0.99] shadow-sm hover:shadow-md"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Manual SQL JSON backup</span>
                  </button>
                </div>

              </div>

              {/* Bottom confirmations */}
              <button
                type="button"
                onClick={handleSaveSettings}
                className="w-full py-4 bg-[#00B8CC] hover:bg-[#009aaa] text-white rounded-full font-black text-xs uppercase tracking-widest cursor-pointer transition-all duration-150 active:scale-[0.99] shadow-md hover:shadow-cyan-400/20 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#00B8CC]/50"
              >
                💾 SAVE ALL OPTIONS SETTINGS CONFIGS
              </button>

            </div>
          )}

        </div>
      </main>
    </div>
  );
}
