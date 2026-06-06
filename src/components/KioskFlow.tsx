/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  motion, 
  AnimatePresence 
} from 'motion/react';
import { 
  ShoppingBag, 
  Users, 
  CreditCard, 
  DollarSign, 
  FileText, 
  ArrowLeft, 
  ArrowRight, 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  ShieldCheck, 
  UserPlus, 
  Wifi, 
  WifiOff, 
  Clock, 
  X, 
  Info,
  ChevronRight,
  Sparkles,
  AlertTriangle
} from 'lucide-react';
import { LocalDb, hashPin } from '../db/localDb';
import { Product, Customer, CartItem, PaymentMethod, Order, Category, Department } from '../types';
import AdminLogin from './AdminLogin';

interface KioskFlowProps {
  onBackToManager: () => void;
}

export default function KioskFlow({ onBackToManager }: KioskFlowProps) {
  // DB States
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [settings, setSettings] = useState(LocalDb.getSettings());

  // Kiosk Flow States
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Search and Filters on Screen 3 (User Identification)
  const [searchUserQuery, setSearchUserQuery] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('all');
  
  // Create Profile Modal
  const [isCreateProfileOpen, setIsCreateProfileOpen] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [newProfileSurname, setNewProfileSurname] = useState('');
  const [newProfileDept, setNewProfileDept] = useState('');
  const [newProfilePin, setNewProfilePin] = useState('');
  const [newProfileError, setNewProfileError] = useState('');

  // Passcode Challenge Modal (Screen 3)
  const [isPasscodeModalOpen, setIsPasscodeModalOpen] = useState(false);
  const [tempCustomerSelection, setTempCustomerSelection] = useState<Customer | null>(null);
  const [passcodeDigits, setPasscodeDigits] = useState<string>('');
  const [passcodeError, setPasscodeError] = useState('');

  // Store/Catalog Filtering (Screen 4)
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchProductQuery, setSearchProductQuery] = useState('');
  const [productDetailObj, setProductDetailObj] = useState<Product | null>(null);

  // Device & Offline simulation
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isTabletOrLarger, setIsTabletOrLarger] = useState(window.innerWidth >= 768);

  // Inactivity countdown timers (Screen 1 & Checkout)
  const [idleTime, setIdleTime] = useState(0);
  const [isScreensaverActive, setIsScreensaverActive] = useState(false);
  const [orderCountdown, setOrderCountdown] = useState(15);

  // Admin Verification trigger on Screen 1
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);

  // Reload data from local database
  const loadDatabase = () => {
    setCategories(LocalDb.getCategories().filter(c => !c.is_archived).sort((a, b) => a.name.localeCompare(b.name)));
    setProducts(LocalDb.getProducts().filter(p => p.is_active));
    setDepartments([...LocalDb.getDepartments()].sort((a, b) => a.name.localeCompare(b.name)));
    setCustomers(LocalDb.getCustomers());
    setSettings(LocalDb.getSettings());
  };

  useEffect(() => {
    loadDatabase();
    
    // Resize observer
    const handleResize = () => {
      setIsTabletOrLarger(window.innerWidth >= 768);
    };
    window.addEventListener('resize', handleResize);

    // Online/Offline listeners
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Real-time Firebase database listener
    const handleDbUpdate = () => {
      loadDatabase();
    };
    window.addEventListener('tuckshop_db_updated', handleDbUpdate);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('tuckshop_db_updated', handleDbUpdate);
    };
  }, []);

  // Idle timeout handlers (Screen 1 attract screensaver & auto-reset)
  useEffect(() => {
    const interval = setInterval(() => {
      setIdleTime(prev => {
        const nextTime = prev + 1;
        
        // Attract mode starts after 30 seconds of absolute idle on Screen 1
        if (currentStep === 1 && nextTime >= 30 && !isScreensaverActive) {
          setIsScreensaverActive(true);
        }

        // Global inactive reset on checkout / store steps to Screen 1 after 120s of no action
        if (currentStep > 1 && currentStep < 7 && nextTime >= 120) {
          resetKiosk();
        }

        return nextTime;
      });
    }, 1000);

    const resetIdleTimer = () => {
      setIdleTime(0);
      if (isScreensaverActive) {
        setIsScreensaverActive(false);
      }
    };

    window.addEventListener('mousemove', resetIdleTimer);
    window.addEventListener('click', resetIdleTimer);
    window.addEventListener('touchstart', resetIdleTimer);
    window.addEventListener('keydown', resetIdleTimer);

    return () => {
      clearInterval(interval);
      window.removeEventListener('mousemove', resetIdleTimer);
      window.removeEventListener('click', resetIdleTimer);
      window.removeEventListener('touchstart', resetIdleTimer);
      window.removeEventListener('keydown', resetIdleTimer);
    };
  }, [currentStep, isScreensaverActive]);

  // Screen 7 Order Completion auto reset countdown
  useEffect(() => {
    if (currentStep !== 7) {
      setOrderCountdown(15);
      return;
    }
    const timer = setInterval(() => {
      setOrderCountdown(prev => {
        if (prev <= 1) {
          resetKiosk();
          return 15;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [currentStep]);

  const resetKiosk = () => {
    setCurrentStep(1);
    setSelectedPayment(null);
    setSelectedCustomer(null);
    setCart([]);
    setCompletedOrder(null);
    setSearchUserQuery('');
    setSelectedDeptFilter('all');
    setSearchProductQuery('');
    setSelectedCategory('all');
    setIdleTime(0);
    loadDatabase(); // reload fresh values
  };

  // Helper for product category emojis
  const getCategoryEmoji = (name: string): string => {
    const pair: Record<string, string> = {
      'Chips': '🍟',
      'Chocolates': '🍫',
      'Drinks': '🥤',
      'Sweets': '🍬',
      'Biscuits': '🍪',
      'Snacks': '🥨'
    };
    return pair[name] || '🥞';
  };

  // Cart operations
  const handleAddToCart = (product: Product) => {
    setCart(prevCart => {
      const idx = prevCart.findIndex(item => item.product.id === product.id);
      if (idx > -1) {
        const currentQty = prevCart[idx].quantity;
        if (currentQty >= product.stock_qty) {
          LocalDb.triggerResendNotification('Inventory Capped', `Cannot add more "${product.name}". Only ${product.stock_qty} in stock`, 'warning');
          return prevCart;
        }
        const updated = [...prevCart];
        updated[idx] = { ...updated[idx], quantity: currentQty + 1 };
        return updated;
      } else {
        if (product.stock_qty <= 0) {
          LocalDb.triggerResendNotification('Sold out', `"${product.name}" is currently sold out.`, 'error');
          return prevCart;
        }
        return [...prevCart, { product, quantity: 1 }];
      }
    });
  };

  const handleUpdateCartQty = (productId: string, delta: number) => {
    setCart(prevCart => {
      const idx = prevCart.findIndex(item => item.product.id === productId);
      if (idx === -1) return prevCart;
      
      const item = prevCart[idx];
      const newQty = item.quantity + delta;
      
      if (newQty <= 0) {
        return prevCart.filter(item => item.product.id !== productId);
      }
      
      // Stock Cap constraints
      if (newQty > item.product.stock_qty) {
        LocalDb.triggerResendNotification('Stock Constraint', `Only ${item.product.stock_qty} available.`, 'warning');
        return prevCart;
      }
      
      const updated = [...prevCart];
      updated[idx] = { ...item, quantity: newQty };
      return updated;
    });
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart(prevCart => prevCart.filter(item => item.product.id !== productId));
  };

  const cartTotal = cart.reduce((total, item) => {
    const p = item.product;
    const finalPrice = p.sale_price !== null ? p.sale_price : p.price;
    return total + (finalPrice * item.quantity);
  }, 0);

  const totalVat = cartTotal * (parseFloat(String(settings.vat_rate || 15)) / 100);

  // Profile Create Action
  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewProfileError('');

    if (!newProfileName || !newProfileSurname || !newProfileDept || !newProfilePin) {
      setNewProfileError('Please complete all fields.');
      return;
    }

    if (newProfilePin.length !== 4 || isNaN(Number(newProfilePin))) {
      setNewProfileError('Passcode must be a 4-digit number.');
      return;
    }

    const trimmedName = `${newProfileName.trim()} ${newProfileSurname.trim()}`;
    const exists = customers.some(c => c.name.toLowerCase() === trimmedName.toLowerCase() && c.department_id === newProfileDept);
    
    if (exists) {
      setNewProfileError('A teammate with this name already exists in this department.');
      return;
    }

    try {
      const pinEncoded = await hashPin(newProfilePin);
      const newCust: Customer = {
        id: 'cust_' + Date.now(),
        name: trimmedName,
        department_id: newProfileDept,
        tab_enabled: true, // Auto enable tab for new employees
        credit_limit: 1000.00,
        current_balance: 0.00,
        passcode_hash: pinEncoded
      };

      const updatedCusts = [...customers, newCust];
      LocalDb.setCustomers(updatedCusts);
      setCustomers(updatedCusts);
      
      // Select the newly registered customer and proceed
      setSelectedCustomer(newCust);
      setIsCreateProfileOpen(false);
      
      // Reset inputs
      setNewProfileName('');
      setNewProfileSurname('');
      setNewProfileDept('');
      setNewProfilePin('');
      
      LocalDb.triggerResendNotification('Teammate Enrolled', `New customer ledger registered for ${trimmedName}.`, 'success');
      
      setCurrentStep(3); // Proceed straight to shop Catalog
    } catch (e) {
      setNewProfileError('Hashing process failure. Please retry.');
    }
  };

  // PIN challenge logic
  const handlePasscodeChallengeNum = (digit: string) => {
    if (passcodeDigits.length < 4) {
      const nextPin = passcodeDigits + digit;
      setPasscodeDigits(nextPin);
      setPasscodeError('');
      
      if (nextPin.length === 4) {
        // Trigger verification immediately
        verifyPasscode(nextPin);
      }
    }
  };

  const verifyPasscode = async (enteredPin: string) => {
    if (!tempCustomerSelection) return;
    const inputHash = await hashPin(enteredPin);
    if (inputHash === tempCustomerSelection.passcode_hash) {
      setSelectedCustomer(tempCustomerSelection);
      setIsPasscodeModalOpen(false);
      setPasscodeDigits('');
      setTempCustomerSelection(null);
      // Success, move to shop Catalog
      setCurrentStep(3);
    } else {
      setPasscodeDigits('');
      setPasscodeError('Invalid 4-digit passcode. Please try again.');
    }
  };

  // Complete checkout action
  const handleCompleteOrder = () => {
    if (cart.length === 0) {
      alert('Your cart is empty');
      setCurrentStep(3); // Go back to Catalog
      return;
    }

    setIsProcessing(true);

    const orderParams = {
      customer_id: selectedCustomer ? selectedCustomer.id : null,
      payment_method: selectedPayment || 'cash',
      items: cart,
      total: cartTotal
    };

    // Simulate payment transaction network latency and database sync
    setTimeout(() => {
      const res = LocalDb.placeOrder(orderParams);
      if (res.success && res.order) {
        setCompletedOrder(res.order);
        // Trigger Order Completed aria announcer
        const announceEl = document.getElementById('kiosk-aria-live-announcer');
        if (announceEl) {
          announceEl.textContent = `Order placed successfully. Reference number ${res.order.order_reference}. Thank you!`;
        }
        setIsProcessing(false);
        setCurrentStep(7);
      } else {
        setIsProcessing(false);
        alert(res.error || 'Server transaction failed.');
      }
    }, 1500); // 1.5 seconds simulated processing time
  };

  // Department Filters details
  const deptFilterColors: Record<string, string> = {
    'all': 'bg-slate-100 text-slate-700',
    'd1': 'bg-sky-50 text-sky-700 border-sky-100', // Business Solution
    'd2': 'bg-teal-50 text-teal-700 border-teal-100', // Commercial
    'd3': 'bg-violet-50 text-violet-700 border-violet-100', // External
    'd4': 'bg-emerald-50 text-emerald-700 border-emerald-100', // Finance
    'd5': 'bg-indigo-50 text-indigo-700 border-indigo-100', // Merchandising
    'd6': 'bg-neutral-100 text-neutral-700 border-neutral-200', // Other
    'd7': 'bg-pink-50 text-pink-700 border-pink-100', // People Support
    'd8': 'bg-cyan-50 text-cyan-700 border-cyan-100', // PepNextech
    'd9': 'bg-amber-50 text-amber-700 border-amber-100', // Planning
    'd10': 'bg-orange-50 text-orange-700 border-orange-100', // Sales
    'd11': 'bg-purple-50 text-purple-700 border-purple-100' // Supply Chain
  };

  const deptAvatarColors: Record<string, string> = {
    'all': 'bg-slate-700 text-slate-100 font-bold',
    'd1': 'bg-sky-700 text-sky-100 font-bold',
    'd2': 'bg-teal-700 text-teal-100 font-bold',
    'd3': 'bg-violet-700 text-violet-100 font-bold',
    'd4': 'bg-emerald-700 text-emerald-100 font-bold',
    'd5': 'bg-indigo-700 text-indigo-100 font-bold',
    'd6': 'bg-slate-700 text-slate-100 font-bold',
    'd7': 'bg-pink-700 text-pink-100 font-bold',
    'd8': 'bg-cyan-700 text-cyan-100 font-bold',
    'd9': 'bg-amber-700 text-amber-100 font-bold',
    'd10': 'bg-orange-700 text-orange-100 font-bold',
    'd11': 'bg-purple-700 text-purple-100 font-bold'
  };

  const deptOutlineColors: Record<string, string> = {
    'all': 'bg-white text-slate-700 border-slate-750',
    'd1': 'bg-white text-sky-700 border-sky-500',
    'd2': 'bg-white text-teal-700 border-teal-500',
    'd3': 'bg-white text-violet-700 border-violet-500',
    'd4': 'bg-white text-emerald-700 border-emerald-500',
    'd5': 'bg-white text-indigo-700 border-indigo-500',
    'd6': 'bg-white text-slate-650 border-slate-400',
    'd7': 'bg-white text-pink-700 border-pink-500',
    'd8': 'bg-white text-cyan-700 border-cyan-500',
    'd9': 'bg-white text-amber-700 border-amber-600',
    'd10': 'bg-white text-orange-700 border-orange-500',
    'd11': 'bg-white text-purple-700 border-purple-500'
  };

  // Check device responsiveness block
  if (!isTabletOrLarger) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 text-white text-center">
        <div className="max-w-md bg-slate-800 p-8 rounded-3xl border border-slate-700/50 flex flex-col items-center">
          <AlertTriangle className="w-16 h-16 text-amber-500 mb-4 animate-bounce" />
          <h1 className="text-2xl font-black mb-2 tracking-tight">Large-Scale Display Needed</h1>
          <p className="text-slate-400 text-base leading-relaxed">
            Please use a tablet (width size 768px or larger) or maximize your browser workspace pane to load the self-service retail POS kiosk panel mockup.
          </p>
          <button 
            onClick={onBackToManager}
            className="mt-6 px-6 py-3 bg-cyan-550 bg-[#00B8CC] text-white font-bold rounded-full text-sm duration-150 hover:scale-95"
          >
            Launch Back-End Office Setup
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-[1024px] h-[768px] bg-[#F5F7FA] text-slate-800 flex flex-col overflow-hidden relative select-none font-sans mx-auto shadow-2xl rounded-[24px]">
      
      {/* Hidden screen-live announcer for visually impaired users */}
      <div id="kiosk-aria-live-announcer" aria-live="polite" className="sr-only"></div>

      {/* Connection warning banner */}
      {!isOnline && (
        <div className="bg-rose-500 text-white py-2 px-6 flex items-center justify-center gap-2 font-bold z-40 relative animate-pulse h-10 select-none text-sm">
          <WifiOff className="w-4 h-4" />
          <span>Connection offline - Cash Payments available ONLY. Monthly credit tab checkouts disabled.</span>
        </div>
      )}

      {/* Screen 1 Inactivity ScreenSaver overlay */}
      {isScreensaverActive && currentStep === 1 && (
        <div 
          onClick={() => setIsScreensaverActive(false)}
          className="absolute inset-0 bg-[#00B8CC] flex flex-col justify-between p-12 text-white z-50 cursor-pointer select-none animate-fade-in"
        >
          <div className="flex justify-between items-center">
            <span className="text-2xl font-black tracking-widest uppercase border border-white/20 p-2 rounded-xl">
              {settings.shop_logo}
            </span>
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              <span className="text-sm font-semibold">{settings.trading_hours}</span>
            </div>
          </div>
          
          <div className="my-auto space-y-6 text-center max-w-2xl mx-auto">
            <motion.div 
              animate={{ scale: [1, 1.05, 1], rotate: [0, 1, -1, 0] }}
              transition={{ repeat: Infinity, duration: 6 }}
              className="text-8xl"
            >
              🥤🍫🍟
            </motion.div>
            <h2 className="text-5xl font-black tracking-tighter leading-none">
              Hungry between sprints?
            </h2>
            <p className="text-xl text-cyan-50">
              Fresh chips, cold beverages and quick treats are ready on Floor 1. Get automated checkout instantly.
            </p>
          </div>

          <p className="text-center text-sm font-black tracking-widest animate-pulse uppercase">
            👉 Tap anywhere to check stock 👈
          </p>
        </div>
      )}

      {/* Kiosk General Header on screens 2 - 6 */}
      {currentStep > 1 && currentStep < 7 && (
        <header className="h-20 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0 shadow-sm">
          <button 
            onClick={() => {
              setCurrentStep(prev => Math.max(1, prev - 1));
            }}
            className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-[#00B8CC] transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-[#00B8CC]" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#00B8CC] flex items-center justify-center text-white font-black text-sm shadow-md">
              {settings.shop_logo}
            </div>
            <div>
              <h1 className="text-base font-black text-slate-900 leading-tight">{settings.shop_name}</h1>
              <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">Self-Service Terminal</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {selectedCustomer && (
              <div className="bg-slate-50 border border-slate-200 rounded-full px-4 py-1.5 flex items-center gap-2 text-xs font-semibold">
                <Users className="w-4 h-4 text-[#00B8CC]" />
                <span className="text-slate-700">{selectedCustomer.name}</span>
                {selectedPayment === 'tab' && (
                  <span className="font-bold text-[#00B8CC] ml-1 bg-cyan-50 px-2 py-0.5 rounded-full ring-1 ring-cyan-100">
                    Tab: R{selectedCustomer.current_balance.toFixed(2)}
                  </span>
                )}
              </div>
            )}
            
            <div className="bg-slate-50 border border-slate-200 rounded-full px-4 py-1.5 flex items-center gap-2 text-xs font-bold text-slate-600">
              <span>Pay: </span>
              {selectedPayment === 'cash' && <span className="text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100 font-black uppercase">Cash</span>}
              {selectedPayment === 'tab' && <span className="text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100 font-black uppercase">Tab Account</span>}
              {selectedPayment === 'card' && <span className="text-orange-600 bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-100 font-black uppercase">Card reader</span>}
              {!selectedPayment && <span className="text-slate-400">TBD</span>}
            </div>
          </div>
        </header>
      )}

      {/* SCENARIOS ROUTING STATE MACHINE CONTAINER */}
      <div className="flex-1 overflow-hidden pointer-events-auto">
        <AnimatePresence mode="wait">
          
          {/* ==================== SCREEN 1: WELCOME SCREEN ==================== */}
          {currentStep === 1 && (
            <motion.div
              key="step-welcome"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full bg-white flex flex-col justify-between p-8 relative"
            >
              {/* Top corners stats */}
              <div className="flex justify-between items-center text-xs text-slate-400 font-bold uppercase tracking-widest shrink-0">
                <div className="flex items-center gap-1.5 text-[#00B8CC]">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                  <span>POS Kiosk operational</span>
                </div>
                <div>Hours: {settings.trading_hours}</div>
              </div>

              {/* Main centered box content */}
              <div className="my-auto flex flex-col items-center text-center max-w-xl mx-auto space-y-6">
                <div className="w-20 h-20 rounded-full bg-[#00B8CC] flex items-center justify-center text-white font-black text-3xl shadow-xl shadow-cyan-100">
                  {settings.shop_logo}
                </div>
                
                <h1 className="text-5xl font-black text-slate-900 tracking-tighter leading-tight">
                  {settings.shop_name}
                </h1>
                
                <p className="text-slate-500 text-lg font-medium leading-relaxed">
                  Fresh snacks, cold beverages, and treats—right when you need them. Connect, grab, tap, and run.
                </p>

                {settings.shop_status === 'closed' ? (
                  <div className="bg-rose-50 text-rose-600 p-6 rounded-3xl border border-rose-100 w-full">
                    <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
                    <h3 className="font-bold text-lg">Shop Closed Temporarily</h3>
                    <p className="text-sm text-rose-500 mt-1">
                      The Tuck Shop is currently offline or closed for stocking. We reopen soon!
                    </p>
                  </div>
                ) : (
                  <button
                    onClick={() => setCurrentStep(2)}
                    className="w-full max-w-sm py-5 rounded-[20px] bg-[#00B8CC] hover:bg-[#009aaa] text-white text-xl font-black tracking-wide shadow-xl shadow-cyan-100 hover:shadow-cyan-200 transition-all hover:scale-[1.01] active:scale-95 cursor-pointer flex items-center justify-center gap-3 animate-pulse"
                  >
                    <span>TAP TO START</span>
                    <ArrowRight className="w-6 h-6" />
                  </button>
                )}
              </div>

              {/* Footer info & hidden trigger admin modal */}
              <div className="flex justify-center items-center shrink-0 w-full relative">
                <button 
                  onClick={() => setIsAdminLoginOpen(true)}
                  className="absolute left-0 bottom-0 w-6 h-6 rounded-md hover:bg-slate-200/50 flex items-center justify-center cursor-pointer transition-all duration-200 select-none opacity-[0.03] hover:opacity-100"
                  aria-label="Settings"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-450" />
                </button>
                <div className="text-center text-[11px] text-slate-400 font-semibold max-w-md mx-auto leading-relaxed uppercase tracking-wider">
                  Self-service POS terminal for 1st Floor staff. Please enjoy responsibly.
                </div>
              </div>
            </motion.div>
          )}

          {/* ==================== SCREEN 5: PAYMENT METHOD SELECTION ==================== */}
          {currentStep === 5 && (
            <motion.div
              key="step-payment"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="h-full bg-[#F5F7FA] p-8 flex flex-col justify-between"
            >
              <div className="text-center max-w-xl mx-auto mb-3 shrink-0">
                <h2 className="text-3xl font-black tracking-tight text-slate-900 leading-tight">Pick Your Payment Method</h2>
                <p className="text-slate-500 text-sm mt-1">
                  Choose how you'd like to settle your bill today to proceed.
                </p>
              </div>

              {/* Three Bento Card styles layout */}
              <div className="grid grid-cols-3 gap-6 my-auto select-none">
                
                {/* CASH */}
                <button
                  onClick={() => {
                    if (settings.enable_cash) {
                      setSelectedPayment('cash');
                      setCurrentStep(6); // Proceed straight to checkout
                    }
                  }}
                  disabled={!settings.enable_cash}
                  className={`rounded-[24px] p-6 shadow-sm border-2 duration-150 relative text-left flex flex-col justify-between h-80 ${
                    settings.enable_cash 
                      ? 'bg-emerald-600 border-transparent text-white hover:bg-emerald-700 hover:scale-[1.01] cursor-pointer' 
                      : 'bg-[#F1F5F9] border-slate-200 text-slate-400 cursor-not-allowed opacity-75'
                  }`}
                >
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${settings.enable_cash ? 'bg-emerald-500/50 text-white' : 'bg-slate-200 text-slate-400'}`}>
                    <DollarSign className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className={`text-2xl font-black tracking-tight leading-none mb-2 ${settings.enable_cash ? 'text-white' : 'text-slate-500'}`}>Pay with Cash</h3>
                    <p className={`text-sm leading-snug ${settings.enable_cash ? 'text-emerald-50' : 'text-slate-400'}`}>
                      Settle immediately by depositing cash into the secure cash box drawer.
                    </p>
                  </div>
                  <div className={`rounded-xl p-3 text-xs font-extrabold tracking-wider uppercase text-center w-full border ${
                    settings.enable_cash 
                      ? 'bg-white text-emerald-800 border-transparent shadow-sm' 
                      : 'bg-slate-200 text-slate-400 border-slate-300'
                  }`}>
                    {settings.enable_cash ? 'Drop cash in the cash box' : 'Cash Counter Disabled'}
                  </div>
                </button>

                {/* TAB ACCOUNT */}
                <button
                  onClick={() => {
                    if (settings.enable_tab && isOnline) {
                      setSelectedPayment('tab');
                      setCurrentStep(6);
                    }
                  }}
                  disabled={!settings.enable_tab || !isOnline}
                  className={`rounded-[24px] p-6 shadow-sm border-2 duration-150 relative text-left flex flex-col justify-between h-80 ${
                    settings.enable_tab && isOnline
                      ? 'bg-blue-600 border-transparent text-white hover:bg-blue-700 hover:scale-[1.01] cursor-pointer' 
                      : 'bg-[#F1F5F9] border-slate-200 text-slate-400 cursor-not-allowed opacity-75'
                  }`}
                >
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${settings.enable_tab && isOnline ? 'bg-blue-500/50 text-white' : 'bg-slate-200 text-slate-400'}`}>
                    <Users className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className={`text-2xl font-black tracking-tight leading-none mb-2 ${settings.enable_tab && isOnline ? 'text-white' : 'text-slate-500'}`}>Pay on Tab</h3>
                    <p className={`text-sm leading-snug ${settings.enable_tab && isOnline ? 'text-blue-50' : 'text-slate-400'}`}>
                      Add to your payroll ledger balance, settled automatically at the end of the month.
                    </p>
                  </div>
                  <div className={`rounded-xl p-3 text-xs font-extrabold tracking-wider uppercase text-center w-full border ${
                    settings.enable_tab && isOnline 
                      ? 'bg-white text-blue-800 border-transparent shadow-sm' 
                      : 'bg-slate-200 text-slate-400 border-slate-300'
                  }`}>
                    {!isOnline 
                      ? 'Kiosk Link Is Offline' 
                      : settings.enable_tab 
                        ? 'Added to your monthly tab' 
                        : 'Staff Tab Payment Disabled'
                    }
                  </div>
                </button>

                {/* CARD MACHINE */}
                <button
                  onClick={() => {
                    if (settings.enable_card) {
                      setSelectedPayment('card');
                      setCurrentStep(6);
                    }
                  }}
                  disabled={!settings.enable_card}
                  className={`rounded-[24px] p-6 shadow-sm border-2 duration-150 relative text-left flex flex-col justify-between h-80 ${
                    settings.enable_card 
                      ? 'bg-orange-500 border-transparent text-white hover:bg-orange-600 hover:scale-[1.01] cursor-pointer' 
                      : 'bg-[#F1F5F9] border-slate-200 text-slate-400 cursor-not-allowed opacity-75'
                  }`}
                >
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${settings.enable_card ? 'bg-orange-400/50 text-white' : 'bg-slate-200 text-slate-400'}`}>
                    <CreditCard className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className={`text-2xl font-black tracking-tight leading-none mb-2 ${settings.enable_card ? 'text-white' : 'text-slate-500'}`}>Pay with Card</h3>
                    <p className={`text-sm leading-snug ${settings.enable_card ? 'text-orange-50' : 'text-slate-400'}`}>
                      Process dynamic checkout using the provided physical card scanner device.
                    </p>
                  </div>
                  <div className={`rounded-xl p-3 text-xs font-extrabold tracking-wider uppercase text-center w-full border ${
                    settings.enable_card 
                      ? 'bg-white text-orange-800 border-transparent shadow-sm' 
                      : 'bg-slate-200 text-slate-400 border-slate-300'
                  }`}>
                    {settings.enable_card ? 'Use the card machine provided' : 'Card Reader Disabled'}
                  </div>
                </button>

              </div>

              <div className="flex justify-center shrink-0">
                <button 
                  onClick={() => setCurrentStep(4)}
                  className="px-6 py-2 bg-slate-200 hover:bg-slate-300 rounded-full font-bold text-slate-600 text-sm cursor-pointer"
                >
                  Back to Review Selection
                </button>
              </div>
            </motion.div>
          )}

          {/* ==================== SCREEN 2: USER IDENTIFICATION ==================== */}
          {currentStep === 2 && (
            <motion.div
              key="step-users"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full bg-[#F5F7FA] p-6 flex flex-col justify-between overflow-hidden"
            >
              {/* Top searching utility & create buttons */}
              <div className="flex justify-between items-center gap-4 shrink-0 mb-4 select-none">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-none">Who are you?</h2>
                  <p className="text-xs text-slate-500 mt-1 uppercase font-bold tracking-wider">
                    Pick your staff profile name directory to unlock checkout
                  </p>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Type your name to search..."
                      value={searchUserQuery}
                      onChange={e => setSearchUserQuery(e.target.value)}
                      className="bg-white border border-slate-200 rounded-full pl-10 pr-4 py-2 text-sm text-slate-800 w-52 focus:outline-none focus:ring-2 focus:ring-[#00B8CC] shadow-sm select-all font-medium"
                    />
                  </div>
                  
                  <button
                    onClick={() => setIsCreateProfileOpen(true)}
                    className="flex items-center gap-1.5 px-4 py-2 bg-[#00B8CC] hover:bg-[#009aaa] text-white text-xs font-bold rounded-full shadow-sm hover:shadow transition-all cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>CREATE PROFILE</span>
                  </button>
                </div>
              </div>

              {/* Horizontal department filters list inside Bento Row */}
              <div className="flex gap-2 pb-3 mb-3 overflow-x-auto shrink-0 select-none scrollbar-thin">
                <button
                  onClick={() => setSelectedDeptFilter('all')}
                  className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider border-2 transition-all cursor-pointer ${
                    selectedDeptFilter === 'all'
                      ? 'border-slate-800 text-slate-800 bg-white font-extrabold shadow-sm scale-102'
                      : 'bg-white border-slate-200 text-slate-500 hover:border-slate-350'
                  }`}
                >
                  All Depts ({customers.length})
                </button>
                {departments.map(dept => {
                  const count = customers.filter(c => c.department_id === dept.id).length;
                  const isActive = selectedDeptFilter === dept.id;
                  const outlineClass = deptOutlineColors[dept.id] || 'border-slate-400 text-slate-700 bg-white';
                  return (
                    <button
                      key={dept.id}
                      onClick={() => setSelectedDeptFilter(dept.id)}
                      className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider border transition-all cursor-pointer ${
                        isActive
                          ? `${outlineClass} border-2 font-extrabold shadow-sm scale-[1.02]`
                          : 'bg-white border-slate-200 text-slate-500 hover:border-slate-350'
                      }`}
                    >
                      {dept.name} ({count})
                    </button>
                  );
                })}
              </div>

              {/* Profiles Grid container filtered */}
              <div className="flex-1 overflow-y-auto mb-4 min-h-0 select-none">
                {/* Profile Grid items */}
                {(() => {
                  const filtered = customers
                    .filter(c => {
                      const matchesSearch = c.name.toLowerCase().includes(searchUserQuery.toLowerCase());
                      const matchesDept = selectedDeptFilter === 'all' || c.department_id === selectedDeptFilter;
                      return matchesSearch && matchesDept;
                    })
                    .sort((a, b) => a.name.localeCompare(b.name));

                  if (filtered.length === 0) {
                    return (
                      <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8">
                        <Users className="w-12 h-12 mb-2 text-slate-300" />
                        <span className="text-sm font-semibold">No teammates found.</span>
                        <p className="text-xs text-slate-400 mt-1">Tap 'Create Profile' to register a new ledger.</p>
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-4 gap-4 pb-4">
                      {filtered.map(cust => {
                        const initials = cust.name
                          .split(' ')
                          .map(w => w[0])
                          .join('')
                          .toUpperCase()
                          .slice(0, 2);

                        const deptObj = departments.find(d => d.id === cust.department_id);
                        const isThisCustomerSelected = selectedCustomer?.id === cust.id;

                        return (
                          <div
                            key={cust.id}
                            onClick={() => {
                              setTempCustomerSelection(cust);
                              setIsPasscodeModalOpen(true);
                              setPasscodeDigits('');
                              setPasscodeError('');
                            }}
                            className={`bg-white p-4 rounded-2xl flex flex-col items-center text-center justify-between border-2 transition-all cursor-pointer h-36 ${
                              isThisCustomerSelected 
                                ? 'border-[#00B8CC] bg-cyan-50/10 shadow-md shadow-cyan-100/50 scale-[0.99]' 
                                : 'border-transparent hover:border-slate-200 shadow-sm'
                            }`}
                          >
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-sm uppercase shadow-inner ${
                              deptAvatarColors[cust.department_id || 'all'] || 'bg-slate-100 text-slate-600 font-bold'
                            }`}>
                              {initials}
                            </div>
                            <div className="mt-2 w-full">
                              <h4 className="font-bold text-slate-800 text-sm truncate leading-tight">{cust.name}</h4>
                              <span className={`inline-block text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full mt-1 border ${
                                deptOutlineColors[cust.department_id || 'all'] || 'bg-white text-slate-600 border-slate-300'
                              }`}>
                                {deptObj?.name || 'Other'}
                              </span>
                            </div>
                            
                            {selectedPayment === 'tab' && (
                              <div className="text-[10px] font-semibold text-slate-400 mt-1">
                                Bal: R{cust.current_balance.toFixed(2)}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>

              {/* Bottom control anchors bar */}
              <div className="flex items-center justify-between shrink-0 border-t border-slate-200/50 pt-4 select-none">
                <button
                  onClick={resetKiosk}
                  className="px-6 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-600 font-bold rounded-full text-xs cursor-pointer"
                >
                  Back to Welcome
                </button>
                <div className="text-slate-400 text-xs font-semibold">
                  Sipho's Office Tuck Shop Core Profile Directory
                </div>
              </div>
            </motion.div>
          )}

          {/* ==================== SCREEN 3: MAIN SHOP PRODUCT CATALOG ==================== */}
          {currentStep === 3 && (
            <motion.div
              key="step-catalog"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full bg-[#F5F7FA] flex"
            >
              {/* Left Side Catalog GRID (70% width) */}
              <div className="w-[70%] h-full flex flex-col justify-between p-5 overflow-hidden">
                {/* Top Filters / Category tabs + Search */}
                <div className="shrink-0 mb-4 select-none space-y-3">
                  <div className="flex justify-between items-center gap-4">
                    <h2 className="text-xl font-black text-slate-900 tracking-tight leading-none leading-tight">Catalog Shop</h2>
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2" />
                      <input
                        type="text"
                        placeholder="Search snacks/drinks..."
                        value={searchProductQuery}
                        onChange={e => setSearchProductQuery(e.target.value)}
                        className="bg-white border border-slate-200 rounded-full pl-9 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#00B8CC] shadow-sm select-all font-semibold"
                      />
                    </div>
                  </div>

                  {/* Pills categories list */}
                  <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-thin">
                    <button
                      onClick={() => setSelectedCategory('all')}
                      className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider border shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
                        selectedCategory === 'all'
                          ? 'bg-[#00B8CC] text-white border-[#00B8CC] shadow-md shadow-cyan-100'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      🥯 All Items
                    </button>
                    {categories.map(cat => (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider border shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
                          selectedCategory === cat.id
                            ? 'bg-[#00B8CC] text-white border-[#00B8CC] shadow-md shadow-cyan-100'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-[#00B8CC]'
                        }`}
                      >
                        <span>{getCategoryEmoji(cat.name)}</span>
                        <span>{cat.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Main scrollable Products grid */}
                <div className="flex-1 overflow-y-auto min-h-0 select-none">
                  {(() => {
                    const filteredProds = products.filter(p => {
                      const matchesCat = selectedCategory === 'all' || p.category_id === selectedCategory;
                      const matchesSearch = p.name.toLowerCase().includes(searchProductQuery.toLowerCase());
                      return matchesCat && matchesSearch;
                    });

                    if (filteredProds.length === 0) {
                      return (
                        <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8">
                          <ShoppingBag className="w-12 h-12 mb-1.5 text-slate-300" />
                          <span className="text-sm font-semibold">No snacks available matching query.</span>
                        </div>
                      );
                    }

                    return (
                      <div className="grid grid-cols-3 gap-4 pb-4">
                        {filteredProds.map(prod => {
                          const isSpecial = prod.sale_price !== null;
                          const inStockQty = prod.stock_qty;
                          const isOut = inStockQty <= 0;
                          
                          // Find quantity in active cart
                          const cartRecord = cart.find(item => item.product.id === prod.id);
                          const quantityInCart = cartRecord?.quantity || 0;
                          const isSelected = quantityInCart > 0;

                          const initials = prod.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

                          return (
                            <div
                              key={prod.id}
                              onContextMenu={(e) => {
                                e.preventDefault();
                                setProductDetailObj(prod);
                              }}
                              className={`bg-white rounded-[16px] p-3 shadow-sm flex flex-col justify-between relative h-64 border-2 transition-all ${
                                isOut 
                                  ? 'opacity-60 saturate-50' 
                                  : isSelected 
                                    ? 'border-[#00B8CC] scale-[0.99]' 
                                    : 'border-transparent hover:border-slate-200'
                              }`}
                            >
                              {/* Thumbnail / placeholder emoji wrapper */}
                              <div className="bg-slate-50 rounded-[12px] h-28 mb-2 flex items-center justify-center text-5xl relative overflow-hidden select-none">
                                {isSpecial && !isOut && (
                                  <span className="absolute top-2 left-2 bg-rose-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full select-none">
                                    % SALE
                                  </span>
                                )}
                                
                                {isOut && (
                                  <span className="absolute inset-0 bg-slate-900/40 text-white flex items-center justify-center font-black text-xs uppercase tracking-wider select-none">
                                    Sold Out
                                  </span>
                                )}

                                {/* Render beautiful emoji symbol representation */}
                                {prod.image_url ? (
                                  <img 
                                    src={prod.image_url} 
                                    alt={prod.name} 
                                    className="w-full h-full object-cover rounded-[12px]" 
                                    referrerPolicy="no-referrer" 
                                  />
                                ) : (
                                  <div className="text-4xl">
                                    {prod.category_id === 'c1' && '🥔'}
                                    {prod.category_id === 'c2' && '🍫'}
                                    {prod.category_id === 'c3' && '🥤'}
                                    {prod.category_id === 'c4' && '🍬'}
                                    {prod.category_id === 'c5' && '🍪'}
                                    {prod.category_id === 'c6' && '🥨'}
                                    {!['c1','c2','c3','c4','c5','c6'].includes(prod.category_id || '') && '🥯'}
                                  </div>
                                )}
                              </div>

                              <div>
                                <h3 className="font-extrabold text-sm text-slate-800 leading-tight truncate" title={prod.name}>
                                  {prod.name}
                                </h3>
                                <div className="flex justify-between items-center mt-1 text-xs">
                                  <div className="flex items-center gap-1.5">
                                    {isSpecial ? (
                                      <>
                                        <span className="text-slate-400 line-through">R{prod.price.toFixed(2)}</span>
                                        <span className="text-rose-500 font-extrabold">R{prod.sale_price?.toFixed(2)}</span>
                                      </>
                                    ) : (
                                      <span className="text-[#00B8CC] font-extrabold">R{prod.price.toFixed(2)}</span>
                                    )}
                                  </div>
                                  <span className={`font-semibold ${inStockQty <= prod.low_stock_threshold ? 'text-amber-500 font-extrabold' : 'text-slate-400'}`}>
                                    {isOut ? 'Out' : `${inStockQty} units`}
                                  </span>
                                </div>
                              </div>

                              {/* Stepper controls or standard Add Button */}
                              <div className="mt-2 text-center select-none">
                                {isOut ? (
                                  <button
                                    disabled
                                    className="w-full py-2 bg-slate-100 text-slate-400 rounded-full text-xs font-bold cursor-not-allowed uppercase"
                                  >
                                    Unavailable
                                  </button>
                                ) : isSelected ? (
                                  <motion.div 
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                                    className="flex items-center justify-between bg-slate-50 rounded-full p-0.5 ring-2 ring-[#00B8CC]"
                                  >
                                    <motion.button
                                      whileTap={{ scale: 0.8 }}
                                      onClick={() => handleUpdateCartQty(prod.id, -1)}
                                      className="w-7 h-7 rounded-full bg-white shadow-sm flex items-center justify-center text-[#00B8CC] font-black hover:bg-slate-50 cursor-pointer text-sm"
                                    >
                                      −
                                    </motion.button>
                                    <AnimatePresence mode="wait">
                                      <motion.span 
                                        key={quantityInCart}
                                        initial={{ scale: 0.7, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        exit={{ scale: 0.7, opacity: 0 }}
                                        transition={{ duration: 0.12 }}
                                        className="font-black text-xs px-2 text-[#00B8CC] inline-block"
                                      >
                                        {quantityInCart}
                                      </motion.span>
                                    </AnimatePresence>
                                    <motion.button
                                      whileTap={{ scale: 0.8 }}
                                      onClick={() => handleUpdateCartQty(prod.id, 1)}
                                      className="w-7 h-7 rounded-full bg-white shadow-sm flex items-center justify-center text-[#00B8CC] font-black hover:bg-slate-50 cursor-pointer text-sm"
                                    >
                                      +
                                    </motion.button>
                                  </motion.div>
                                ) : (
                                  <motion.button
                                    whileTap={{ scale: 0.96 }}
                                    onClick={() => handleAddToCart(prod)}
                                    className="w-full py-2 bg-[#00B8CC] hover:bg-[#009aaa] text-white rounded-full text-xs font-bold shadow-sm transition-all hover:scale-[1.02] cursor-pointer"
                                  >
                                    Add to Cart
                                  </motion.button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>

                {/* Bottom helpers info triggers */}
                <span className="text-[11px] text-slate-400 font-bold uppercase select-none mt-2">
                  💡 PRO-TIP: Long press any snack tile to view description or nutritional category metadata.
                </span>
              </div>

              {/* Right Side PERSISTENT ACTIVE CART (30% WIDTH) */}
              <aside className="w-[30%] bg-white border-l border-slate-200 flex flex-col justify-between overflow-hidden">
                <div className="p-4 flex items-center justify-between border-b border-slate-100 select-none">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-[#00B8CC]" />
                    <h3 className="text-base font-black text-slate-900 leading-none">Your Cart</h3>
                  </div>
                  {cart.length > 0 && (
                    <button
                      onClick={() => setCart([])}
                      className="text-[10px] font-extrabold text-rose-500 uppercase tracking-widest bg-rose-50 px-2 py-1 rounded-md hover:bg-rose-100 cursor-pointer border border-rose-100"
                    >
                      Clear All
                    </button>
                  )}
                </div>

                {/* Live cart lines scroll container */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0 select-none">
                  <AnimatePresence mode="popLayout" initial={false}>
                    {cart.length === 0 ? (
                      <motion.div 
                        key="empty-cart-message"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="h-full flex flex-col items-center justify-center text-slate-300 text-center"
                      >
                        <ShoppingBag className="w-12 h-12 mb-1.5 text-slate-200 animate-pulse" />
                        <span className="text-xs font-semibold">Tuck shop cart is empty</span>
                        <p className="text-[10px] text-slate-400 mt-0.5">Add items from the grid catalog.</p>
                      </motion.div>
                    ) : (
                      cart.map(item => {
                        const p = item.product;
                        const unitPrice = p.sale_price !== null ? p.sale_price : p.price;
                        return (
                          <motion.div
                            key={item.product.id}
                            layout
                            initial={{ opacity: 0, x: 20, scale: 0.95 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, x: -30, scale: 0.9 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                            className="flex gap-2.5 bg-slate-50 p-2.5 rounded-xl border border-slate-100"
                          >
                            {/* Mini initial circle */}
                            <div className="w-10 h-10 bg-slate-200 rounded-lg flex items-center justify-center text-xl shrink-0">
                              {p.category_id === 'c1' && '🍟'}
                              {p.category_id === 'c2' && '🍫'}
                              {p.category_id === 'c3' && '🥤'}
                              {p.category_id === 'c4' && '🍬'}
                              {p.category_id === 'c5' && '🍪'}
                              {p.category_id === 'c6' && '🥨'}
                            </div>
                            
                            <div className="flex-1 min-w-0 flex flex-col justify-between">
                              <div className="flex justify-between items-start gap-1">
                                <h4 className="text-xs font-extrabold text-slate-800 leading-tight truncate">{p.name}</h4>
                                <motion.button
                                  whileTap={{ scale: 0.8 }}
                                  onClick={() => handleRemoveFromCart(p.id)}
                                  className="text-slate-350 hover:text-rose-500 rounded p-0.5 hover:bg-slate-100 cursor-pointer shrink-0"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </motion.button>
                              </div>

                              <div className="flex justify-between items-center mt-1 text-xs">
                                {/* Inline mini Quantity adjustments */}
                                <div className="flex items-center bg-white rounded-full border border-slate-100 p-0.5">
                                  <motion.button
                                    whileTap={{ scale: 0.8 }}
                                    onClick={() => handleUpdateCartQty(p.id, -1)}
                                    className="w-5 h-5 rounded-full flex items-center justify-center font-black text-[#00B8CC] text-xs hover:bg-slate-50 cursor-pointer"
                                  >
                                    −
                                  </motion.button>
                                  <span className="font-bold text-[11px] px-1.5 text-slate-700">{item.quantity}</span>
                                  <motion.button
                                    whileTap={{ scale: 0.8 }}
                                    onClick={() => handleUpdateCartQty(p.id, 1)}
                                    className="w-5 h-5 rounded-full flex items-center justify-center font-black text-[#00B8CC] text-xs hover:bg-slate-50 cursor-pointer"
                                  >
                                    +
                                  </motion.button>
                                </div>
                                
                                <span className="font-extrabold text-slate-900">
                                  R{(unitPrice * item.quantity).toFixed(2)}
                                </span>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })
                    )}
                  </AnimatePresence>
                </div>

                {/* Sub-total summary footer banner */}
                <div className="p-4 bg-slate-50 border-t border-slate-200 shrink-0">
                  <div className="flex justify-between text-xs mb-1 select-none">
                    <span className="text-slate-400 font-bold">REPUBLIC VAT ({settings.vat_rate || 15}%)</span>
                    <span className="text-slate-600 font-semibold">R{totalVat.toFixed(2)}</span>
                  </div>
                  
                  <div className="flex justify-between items-center mb-4 select-none">
                    <span className="text-sm font-black text-slate-900">Grand Total</span>
                    <span className="text-2xl font-black text-[#00B8CC]">
                      R{cartTotal.toFixed(2)}
                    </span>
                  </div>

                  {cart.length === 0 ? (
                    <button
                      disabled
                      className="w-full py-3.5 bg-slate-200 text-slate-400 rounded-full font-bold text-sm cursor-not-allowed uppercase"
                    >
                      Empty Cart
                    </button>
                  ) : (
                    <button
                      onClick={() => setCurrentStep(4)} // Proceed to Screen 4: Cart Review
                      className="w-full py-3.5 bg-[#00B8CC] hover:bg-[#009aaa] text-white rounded-full font-bold text-base shadow-md shadow-cyan-100 hover:shadow-cyan-200 transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <span>Review Checkout</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                  
                  <p className="text-center text-[9px] text-slate-400 mt-3 leading-none uppercase tracking-widest select-none">
                    Floor 1 Canteen Automation
                  </p>
                </div>
              </aside>
            </motion.div>
          )}

          {/* ==================== SCREEN 4: CART REVIEW SCREEN ==================== */}
          {currentStep === 4 && (
            <motion.div
              key="step-review"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="h-full bg-white p-8 flex flex-col justify-between overflow-hidden"
            >
              <div className="text-center select-none shrink-0 mb-4">
                <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-none leading-tight">Review Your Selection</h2>
                <p className="text-slate-500 text-sm mt-1">
                  Adjust quantities and click checkout when you're ready.
                </p>
              </div>

              {/* Central reviews receipts checklist Bento Border box */}
              <div className="flex-1 overflow-y-auto max-w-2xl mx-auto w-full border border-slate-200 rounded-[20px] p-5 mb-5 min-h-0 select-none bg-[#F5F7FA]/40 shadow-inner">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400 py-10">
                    <ShoppingBag className="w-16 h-16 text-slate-300 animate-pulse mb-2" />
                    <span>Your cart represents an empty bucket!</span>
                    <button
                      onClick={() => setCurrentStep(3)}
                      className="mt-4 px-5 py-2.5 bg-[#00B8CC] text-white rounded-full font-bold text-xs cursor-pointer"
                    >
                      Return to Shop Catalog
                    </button>
                  </div>
                ) : (
                  <div id="review-cart-items-list" className="space-y-4">
                    <AnimatePresence mode="popLayout" initial={false}>
                      {cart.map(item => {
                        const p = item.product;
                        const isSpecial = p.sale_price !== null;
                        const unitPrice = isSpecial ? p.sale_price! : p.price;
                        return (
                          <motion.div
                            key={p.id}
                            layout
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20, scale: 0.95 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                            className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-100 shadow-sm"
                          >
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-3xl">
                                {p.category_id === 'c3' ? '🥤' : p.category_id === 'c1' ? '🍟' : '🍫'}
                              </div>
                              <div>
                                <h4 className="font-extrabold text-slate-800 text-base">{p.name}</h4>
                                <p className="text-xs text-slate-400 font-semibold mt-0.5">
                                  Unit Cost: R{unitPrice.toFixed(2)}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-6">
                              {/* Quantity buttons adjusted */}
                              <div className="flex items-center bg-slate-50 rounded-full border border-slate-200 p-0.5 ring-1 ring-slate-100">
                                <motion.button
                                  whileTap={{ scale: 0.8 }}
                                  onClick={() => handleUpdateCartQty(p.id, -1)}
                                  className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-[#00B8CC] font-black shadow-sm cursor-pointer"
                                >
                                  −
                                </motion.button>
                                <AnimatePresence mode="wait">
                                  <motion.span 
                                    key={item.quantity}
                                    initial={{ scale: 0.7, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0.7, opacity: 0 }}
                                    transition={{ duration: 0.12 }}
                                    className="font-extrabold text-sm px-3.5 text-slate-700 min-w-[24px] text-center inline-block"
                                  >
                                    {item.quantity}
                                  </motion.span>
                                </AnimatePresence>
                                <motion.button
                                  whileTap={{ scale: 0.8 }}
                                  onClick={() => handleUpdateCartQty(p.id, 1)}
                                  className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-[#00B8CC] font-black shadow-sm cursor-pointer"
                                >
                                  +
                                </motion.button>
                              </div>

                              <span className="text-lg font-black text-slate-900 w-24 text-right">
                                R{(unitPrice * item.quantity).toFixed(2)}
                              </span>

                              <motion.button
                                whileTap={{ scale: 0.8 }}
                                onClick={() => handleRemoveFromCart(p.id)}
                                className="p-2 text-rose-500 hover:bg-rose-50 rounded-full transition-colors cursor-pointer border border-transparent hover:border-rose-100"
                              >
                                <Trash2 className="w-5 h-5" />
                              </motion.button>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                )}
              </div>

              {/* Bottom reviews actions Bento footer panel */}
              <div className="max-w-2xl mx-auto w-full select-none shrink-0 border-t border-slate-150 pt-4">
                <div className="flex justify-between items-baseline mb-5 text-slate-900">
                  <span className="text-lg font-bold">Accumulative bill estimate</span>
                  <div className="text-right">
                    <span className="text-3xl font-black text-[#00B8CC]">
                      R{cartTotal.toFixed(2)}
                    </span>
                    <p className="text-[10px] text-slate-400 font-bold uppercase mt-1 tracking-widest">
                      Inclusive of {settings.vat_rate}% South African VAT
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setCurrentStep(3)}
                    className="py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full font-black text-center text-sm transition-all cursor-pointer flex items-center justify-center gap-1"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Return to Shelf catalog</span>
                  </button>
                  <button
                    onClick={() => {
                      if (cart.length === 0) {
                        alert('Empty cart!');
                        return;
                      }
                      setCurrentStep(5); // S5: Pick Payment Method screen
                    }}
                    className="py-4 bg-[#00B8CC] hover:bg-[#009aaa] text-white rounded-full font-black text-center text-sm transition-all shadow-md shadow-cyan-100 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>Proceed to Confirm</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* ==================== SCREEN 6: CHECKOUT / CONFIRM SCREEN ==================== */}
          {currentStep === 6 && (
            <motion.div
              key="step-checkout"
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              className="h-full bg-[#F5F7FA] p-8 flex flex-col justify-between overflow-hidden"
            >
              <div className="text-center select-none shrink-0 mb-3">
                <span className="inline-block bg-[#00B8CC]/10 text-[#00B8CC] text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full mb-1">
                  Final security verification
                </span>
                <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-none leading-tight">Confirm & complete order</h2>
                <p className="text-slate-500 text-xs mt-1 font-semibold uppercase tracking-wider">
                  Reference tracker TS-{String(LocalDb.getOrders().length + 1).padStart(4, '0')}
                </p>
              </div>

              {/* Split recap layouts */}
              <div className="flex-1 grid grid-cols-5 gap-6 my-4 select-none min-h-0">
                {/* Left side items review checklist (3 columns) */}
                <div className="col-span-3 bg-white rounded-3xl p-5 border border-slate-250/20 shadow-sm flex flex-col justify-between overflow-hidden">
                  <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-400 mb-3 shrink-0">Purchase Checklist</h3>
                  
                  <div className="flex-1 overflow-y-auto space-y-2.5 min-h-0 pr-1 select-none">
                    {cart.map(item => (
                      <div key={item.product.id} className="flex justify-between items-center text-sm border-b border-slate-50 pb-2">
                        <div>
                          <span className="font-bold text-slate-800">{item.product.name}</span>
                          <span className="text-slate-400 text-xs ml-1.5">x{item.quantity}</span>
                        </div>
                        <span className="font-bold text-slate-700">
                          R{((item.product.sale_price !== null ? item.product.sale_price : item.product.price) * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-slate-100 pt-3 flex justify-between items-baseline shrink-0">
                    <span className="text-xs font-black text-slate-400 uppercase">Grand Total sum</span>
                    <span className="text-2xl font-black text-[#00B8CC]">R{cartTotal.toFixed(2)}</span>
                  </div>
                </div>

                {/* Right side Payment-method specific big warning block (2 columns) */}
                <div className="col-span-2 bg-white rounded-3xl p-5 border border-slate-250/20 shadow-sm flex flex-col justify-between text-center">
                  <div className="my-auto space-y-4">
                    {selectedPayment === 'cash' && (
                      <div className="space-y-3 animate-fade-in">
                        <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 mx-auto">
                          <DollarSign className="w-9 h-9" />
                        </div>
                        <h4 className="font-black text-xl text-emerald-600 tracking-tight">CASH IN BANK</h4>
                        <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100 text-sm font-bold text-emerald-800 leading-normal">
                          Please deposit cash into the cash box now and press Complete.
                        </div>
                      </div>
                    )}

                    {selectedPayment === 'tab' && (
                      <div className="space-y-3 animate-fade-in">
                        <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 mx-auto">
                          <Users className="w-8 h-8" />
                        </div>
                        <h4 className="font-black text-xl text-blue-600 tracking-tight">LEDGER TRANSACTIONS</h4>
                        <div className="bg-blue-50 rounded-2xl p-4 border border-blue-100 text-sm font-bold text-blue-800 leading-normal">
                          The amount <span className="text-blue-600">R{cartTotal.toFixed(2)}</span> will be added to your monthly tab.
                        </div>
                        {selectedCustomer && (
                          <p className="text-xs text-slate-400 font-semibold uppercase">
                            New balance will be: R{(selectedCustomer.current_balance + cartTotal).toFixed(2)}
                          </p>
                        )}
                      </div>
                    )}

                    {selectedPayment === 'card' && (
                      <div className="space-y-3 animate-fade-in">
                        <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center text-orange-600 mx-auto">
                          <CreditCard className="w-8 h-8" />
                        </div>
                        <h4 className="font-black text-xl text-orange-600 tracking-tight">CARD READER</h4>
                        <div className="bg-orange-50 text-orange-850 rounded-2xl p-4 border border-orange-100 text-sm font-bold text-orange-800 leading-normal animate-pulse">
                          Please use the provided machine to make your card payment.
                        </div>
                      </div>
                    )}
                  </div>

                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider leading-relaxed">
                    Personal ledger safety matches POPIA 1st Floor regulations.
                  </p>
                </div>
              </div>

              {/* Actions Footer row */}
              <div className="grid grid-cols-2 gap-4 shrink-0">
                <button
                  onClick={resetKiosk}
                  disabled={isProcessing}
                  className={`py-4 bg-rose-50 text-rose-600 rounded-full font-black text-sm uppercase tracking-wider transition-all cursor-pointer box-border border border-rose-100 flex items-center justify-center gap-1.5 ${isProcessing ? 'opacity-50 cursor-not-allowed' : 'hover:bg-rose-100'}`}
                >
                  <X className="w-4 h-4" />
                  <span>Cancel & Start Over</span>
                </button>
                <button
                  onClick={handleCompleteOrder}
                  disabled={isProcessing}
                  className={`py-4 text-white rounded-full font-black text-sm uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 duration-200 ${
                    isProcessing 
                      ? 'bg-emerald-600 shadow-none cursor-not-allowed' 
                      : 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-100 hover:scale-[1.01] active:scale-95 cursor-pointer'
                  }`}
                >
                  {isProcessing ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                        className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                      />
                      <span>Processing Secure Order...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-5 h-5" />
                      <span>Confirm & Complete Order</span>
                    </>
                  )}
                </button>
              </div>

              {/* Secure Processing overlay */}
              {isProcessing && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center text-white"
                >
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 150, damping: 20 }}
                    className="bg-slate-800 p-8 rounded-3xl border border-slate-700/50 flex flex-col items-center max-w-sm text-center shadow-2xl relative overflow-hidden"
                  >
                    {/* Glass sheen effect */}
                    <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />

                    {/* Processing spinner loop */}
                    <div className="relative w-16 h-16 mb-4">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
                        className="w-16 h-16 border-4 border-cyan-500/20 border-t-cyan-400 rounded-full"
                      />
                      <motion.div
                        animate={{ rotate: -360 }}
                        transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                        className="absolute inset-2 border-4 border-transparent border-t-[#00B8CC]/40 rounded-full"
                      />
                      <Sparkles className="w-6 h-6 text-cyan-400 absolute inset-0 m-auto animate-pulse" />
                    </div>
                    
                    <motion.h3 
                      animate={{ scale: [0.97, 1.03, 0.97] }}
                      transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                      className="font-black text-xl tracking-tight mb-2 text-slate-100"
                    >
                      Processing Order
                    </motion.h3>
                    
                    <p className="text-slate-400 text-xs font-semibold uppercase tracking-widest animate-pulse mb-4">
                      Completing secure connection...
                    </p>

                    <div className="w-48 bg-slate-700/50 h-1.5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: "0%" }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 1.5, ease: "easeInOut" }}
                        className="bg-gradient-to-r from-cyan-450 to-[#00B8CC] h-full rounded-full"
                      />
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* ==================== SCREEN 7: ORDER CONFIRMED / THANK YOU ==================== */}
          {currentStep === 7 && completedOrder && (
            <motion.div
              key="step-done"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="h-full bg-white p-8 flex flex-col justify-between items-center text-center overflow-hidden relative"
            >
              {/* Floating celebratory snack emojis */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {[
                  { emoji: '🥤', delay: 0.1, x: '15%', y: '25%' },
                  { emoji: '🍫', delay: 0.3, x: '85%', y: '20%' },
                  { emoji: '🍟', delay: 0.2, x: '10%', y: '65%' },
                  { emoji: '🍬', delay: 0.5, x: '90%', y: '60%' },
                  { emoji: '🍪', delay: 0.4, x: '22%', y: '45%' },
                  { emoji: '🥨', delay: 0.6, x: '78%', y: '40%' },
                  { emoji: '🎉', delay: 0.0, x: '50%', y: '15%' }
                ].map((item, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ scale: 0, opacity: 0, y: 100 }}
                    animate={{ 
                      scale: [0, 1.2, 1], 
                      opacity: [0, 1, 0.8, 1], 
                      y: [0, -15, 0, -5, 0] 
                    }}
                    transition={{ 
                      delay: item.delay, 
                      duration: 3, 
                      ease: "easeInOut",
                      repeat: Infinity,
                      repeatType: "reverse"
                    }}
                    style={{ left: item.x, top: item.y }}
                    className="absolute text-5xl select-none pointer-events-none"
                  >
                    {item.emoji}
                  </motion.div>
                ))}
              </div>

              {/* Checkmark banner */}
              <div className="space-y-3 my-auto select-none flex flex-col items-center z-10">
                <motion.div
                  initial={{ scale: 0, rotate: -45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                  className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-500 mb-2 shadow-inner shadow-emerald-100"
                >
                  <ShieldCheck className="w-12 h-12" />
                </motion.div>
                
                <motion.div
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.15, type: "spring", stiffness: 120, damping: 15 }}
                >
                  {selectedPayment === 'cash' && (
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-tight max-w-2xl">
                      Thank you, <span className="text-[#00B8CC]">{selectedCustomer?.name || 'Teammate'}</span>! Enjoy your snacks!
                    </h2>
                  )}

                  {selectedPayment === 'tab' && (
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-tight max-w-2xl">
                      Thank you, <span className="text-[#00B8CC]">{selectedCustomer?.name || 'Teammate'}</span>! R{completedOrder.total.toFixed(2)} added to your tab. Enjoy your snacks!
                    </h2>
                  )}

                  {selectedPayment === 'card' && (
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-tight max-w-2xl">
                      Thank you, <span className="text-[#00B8CC]">{selectedCustomer?.name || 'Teammate'}</span>! Enjoy your snacks!
                    </h2>
                  )}
                </motion.div>

                <motion.div
                  initial={{ scale: 0.9, opacity: 0, y: 15 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, type: "spring", stiffness: 120, damping: 15 }}
                  className="bg-slate-50 border border-slate-100 p-5 rounded-2xl text-left max-w-sm w-full space-y-2 mt-4 text-xs select-none shadow-sm"
                >
                  <div className="flex justify-between font-bold border-b border-slate-100 pb-1.5 text-slate-400">
                    <span>RECEIPT RECON</span>
                    <span>Ref: {completedOrder.order_reference}</span>
                  </div>
                  <div className="flex justify-between font-semibold">
                    <span className="text-slate-500">Store name:</span>
                    <span className="font-extrabold text-slate-800">{settings.shop_name}</span>
                  </div>
                  {settings.vat_number && (
                    <div className="flex justify-between font-semibold">
                      <span className="text-slate-500">VAT Standard (No):</span>
                      <span className="font-mono text-slate-800">{settings.vat_number} ({settings.vat_rate}%)</span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold">
                    <span className="text-slate-500">Customer Account:</span>
                    <span className="font-extrabold text-slate-800 truncate">{selectedCustomer?.name || 'Casual walk-in'}</span>
                  </div>
                  <div className="flex justify-between font-semibold">
                    <span className="text-slate-500">Processed payment:</span>
                    <span className="font-black text-cyan-600 uppercase">{completedOrder.payment_method}</span>
                  </div>
                  <div className="flex justify-between font-semibold">
                    <span className="text-slate-500">Order placed:</span>
                    <span className="text-slate-600">{new Date(completedOrder.created_at).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-100 pt-1.5 font-black text-slate-900 text-sm">
                    <span>Grand Total paid:</span>
                    <span className="text-[#00B8CC]">R{completedOrder.total.toFixed(2)}</span>
                  </div>
                </motion.div>

                {/* POPIA notice layout */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.45, duration: 0.5 }}
                  className="text-[10px] text-slate-400 font-semibold max-w-md mt-6 leading-relaxed select-none"
                >
                  🔒 {settings.receipt_footer || 'Your personal information is collected solely for order and billing purposes.'}
                </motion.p>
              </div>

              {/* Countdown timer ticker */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55 }}
                className="flex flex-col items-center space-y-2 mt-4 shrink-0"
              >
                <div className="select-none bg-slate-50 border border-slate-100 px-6 py-2 rounded-full text-xs font-semibold text-slate-400">
                  Auto-resetting back to Welcome page in <span className="text-[#00B8CC] font-bold">{orderCountdown}s</span> seconds
                </div>
                <button
                  onClick={resetKiosk}
                  className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-full text-xs cursor-pointer select-none"
                >
                  Start New Transaction Now
                </button>
              </motion.div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* ==================== CREATE PROFILE POPUP DIALOG (Screen 3) ==================== */}
      {isCreateProfileOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-55 pointer-events-auto">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-md p-6 border border-slate-100 relative animate-fade-in">
            <button 
              onClick={() => setIsCreateProfileOpen(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-50 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            
            <form onSubmit={handleCreateProfile} className="space-y-4">
              <div className="text-center mb-2">
                <Users className="w-10 h-10 text-[#00B8CC] mx-auto mb-2" />
                <h3 className="font-extrabold text-lg text-slate-800">Register Staff Ledger</h3>
                <p className="text-xs text-slate-400">Create a self-service account on Floor 1</p>
              </div>

              {newProfileError && (
                <div className="p-3 bg-rose-50 text-rose-600 rounded-xl text-xs font-bold">
                  {newProfileError}
                </div>
              )}

              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="First name"
                  value={newProfileName}
                  onChange={e => setNewProfileName(e.target.value)}
                  className="w-full bg-slate-50 rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-[#00B8CC]"
                  required
                />
                
                <input
                  type="text"
                  placeholder="Last name (Surname)"
                  value={newProfileSurname}
                  onChange={e => setNewProfileSurname(e.target.value)}
                  className="w-full bg-slate-50 rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-[#00B8CC]"
                  required
                />

                <select
                  value={newProfileDept}
                  onChange={e => setNewProfileDept(e.target.value)}
                  className="w-full bg-slate-50 rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-500 outline-none focus:ring-2 focus:ring-[#00B8CC]"
                  required
                >
                  <option value="">Select your Department...</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>

                <input
                  type="password"
                  maxLength={4}
                  placeholder="Enter 4-digit Passcode PIN"
                  value={newProfilePin}
                  onChange={e => setNewProfilePin(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-slate-50 text-center rounded-xl border border-slate-200 px-4 py-3 text-lg font-black tracking-widest text-[#00B8CC] outline-none focus:ring-2 focus:ring-[#00B8CC]"
                  required
                />
                <span className="block text-[10px] text-slate-400 font-bold text-center uppercase tracking-wider">
                  ⚠️ This pin is required to check out transactions securely.
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateProfileOpen(false)}
                  className="py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full font-bold text-xs cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-3 bg-[#00B8CC] hover:bg-[#009aaa] text-white rounded-full font-bold text-xs cursor-pointer text-center shadow-lg shadow-cyan-50"
                >
                  Confirm Registration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== PASSCODE CHALLENGE MODAL DIALOG (Screen 3) ==================== */}
      {isPasscodeModalOpen && tempCustomerSelection && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-55 pointer-events-auto select-none">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-sm p-6 border border-slate-100 text-center relative animate-fade-in">
            <button 
              onClick={() => {
                setIsPasscodeModalOpen(false);
                setPasscodeDigits('');
                setTempCustomerSelection(null);
              }}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-50 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-4">
              <span className="text-2xl font-black">🤐</span>
              <h3 className="font-extrabold text-lg text-slate-800 tracking-tight mt-1">Hello, {tempCustomerSelection.name}</h3>
              <p className="text-xs text-slate-400 font-semibold uppercase mt-0.5 tracking-wide">Enter 4-digit Passcode PIN</p>
            </div>

            {/* Hidden circles password */}
            <div className="flex justify-center gap-3 mb-6">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className={`w-3.5 h-3.5 rounded-full border-2 transition-all ${
                    i < passcodeDigits.length 
                      ? 'bg-[#00B8CC] border-[#00B8CC] scale-110 shadow-sm' 
                      : 'bg-slate-50 border-slate-200'
                  }`}
                />
              ))}
            </div>

            {passcodeError && (
              <div className="p-2 mb-4 bg-rose-50 text-rose-600 text-[11px] font-bold rounded-lg animate-shake">
                {passcodeError}
              </div>
            )}

            {/* 10 number pad grid touchscreen */}
            <div className="grid grid-cols-3 gap-2 max-w-[260px] mx-auto mb-4">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
                <button
                  key={num}
                  onClick={() => handlePasscodeChallengeNum(num)}
                  className="h-12 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 font-black text-lg flex items-center justify-center cursor-pointer border border-slate-100 shadow-sm"
                >
                  {num}
                </button>
              ))}
              <button
                onClick={() => setPasscodeDigits('')}
                className="h-12 rounded-xl bg-orange-50 text-orange-600 hover:bg-orange-100 font-bold flex items-center justify-center text-xs cursor-pointer"
              >
                Clear
              </button>
              <button
                onClick={() => handlePasscodeChallengeNum('0')}
                className="h-12 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 font-black text-lg flex items-center justify-center cursor-pointer border border-slate-100 shadow-sm"
              >
                0
              </button>
              <button
                onClick={() => setPasscodeDigits(prev => prev.slice(0, -1))}
                className="h-12 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-500 font-bold flex items-center justify-center text-sm cursor-pointer"
              >
                ⌫
              </button>
            </div>

            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2 animate-pulse">
              Default passcode PIN is '1234' on seeded profiles
            </p>
          </div>
        </div>
      )}

      {/* ==================== PRODUCT DETAIL / NUTRITIONAL INFO DIALOG (Screen 4 Long Press) ==================== */}
      {productDetailObj && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-55 pointer-events-auto">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-sm p-6 border border-slate-100 relative animate-fade-in text-slate-800">
            <button 
              onClick={() => setProductDetailObj(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-50 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="text-center space-y-3">
              {productDetailObj.image_url ? (
                <div className="w-full h-32 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center overflow-hidden mb-2 select-none">
                  <img src={productDetailObj.image_url} alt={productDetailObj.name} className="w-full h-full object-cover" />
                </div>
              ) : (
                <span className="text-6xl select-none block pb-2">
                  {productDetailObj.category_id === 'c3' ? '🥤' : productDetailObj.category_id === 'c1' ? '🍟' : '🍫'}
                </span>
              )}
              <h3 className="font-extrabold text-xl tracking-tight text-slate-900 leading-tight">
                {productDetailObj.name}
              </h3>
              <div className="inline-block bg-[#00B8CC]/10 text-[#00B8CC] px-3.5 py-1 rounded-full text-xs font-black uppercase">
                {categories.find(c => c.id === productDetailObj.category_id)?.name || 'General treats'}
              </div>

              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-left text-xs text-slate-500 leading-relaxed font-semibold">
                <span className="block font-black text-slate-700 uppercase mb-1.5 text-[10px] tracking-widest">Description & Specs</span>
                This delicious, high-quality office treat is sourced for local 1st Floor staff members. Includes dynamic pricing, immediate automated inventory decrement on scan checkout, and monthly payroll deduction ledger eligibility support. Store inside normal dry temperatures.
              </div>

              <div className="flex justify-between items-center text-sm font-bold border-t border-slate-100 pt-3 text-slate-500">
                <span>Standard cost:</span>
                <span className="text-slate-900 text-base">R{productDetailObj.price.toFixed(2)}</span>
              </div>
              
              <button
                onClick={() => {
                  handleAddToCart(productDetailObj);
                  setProductDetailObj(null);
                }}
                className="w-full py-3 bg-[#00B8CC] hover:bg-[#009aaa] text-white rounded-full font-black text-sm uppercase transition-all shadow-md shadow-cyan-100 cursor-pointer"
              >
                Add this snack
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Login Dialog */}
      <AdminLogin 
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        onLoginSuccess={(role) => {
          // Store basic state tokens in browser & alert SUCCESS transitions
          localStorage.setItem('tuckshop_admin_role', role);
          localStorage.setItem('tuckshop_admin_expires', new Date(Date.now() + 20 * 60 * 1000).toISOString()); // 20m sessions timeout
          onBackToManager();
        }}
      />
    </div>
  );
}
