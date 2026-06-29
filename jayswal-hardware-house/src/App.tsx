import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import HomeView from './components/HomeView';
import DetailView from './components/DetailView';
import AdminView from './components/AdminView';
import CartDrawer from './components/CartDrawer';
import CustomerDashboard from './components/CustomerDashboard';
import { ScreenMode, Product, CartItem, StoreSettings, AdminAccount, Order } from './types';
import { CATALOG_PRODUCTS, INITIAL_ORDERS } from './data';
import { ArrowLeft, MessageSquare, ShieldCheck, ShoppingCart, KeyRound } from 'lucide-react';
import { apiClient } from './lib/apiClient';

export default function App() {
  // ---------------------------------------------------------------------------
  // 1. Dynamic State Initialization (Persisted with localStorage)
  // ---------------------------------------------------------------------------
  
  // Catalog products
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('jh_products');
    return saved ? JSON.parse(saved) : CATALOG_PRODUCTS;
  });

  // Category listing
  const [categories, setCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem('jh_categories');
    return saved ? JSON.parse(saved) : ['CPVC Pipes', 'PPR Pipes', 'PVC Pipes', 'Valves', 'Faucets', 'Water Tanks', 'Water Pumps', 'Plumbing Tools'];
  });

  // Corporate Contacts, Location and Metadata
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(() => {
    const saved = localStorage.getItem('jh_store_settings');
    return saved ? JSON.parse(saved) : {
      phone: "+977-1-4262345",
      whatsapp: "https://wa.me/9851012345",
      whatsappNumber: "9851012345",
      email: "info@jayswalhardware.com",
      address: "Tripureshwor, Kathmandu, Nepal (Opposite Dasharath Stadium)",
      experienceYears: 20,
      mapsQuery: "Tripureshwor Kathmandu Jayswal Hardware",
      brandName: "Jayswal Hardware House",
      tagline: "Tripureshwor's Premier Plumbing & Bathroom Hardware Hub"
    };
  });

  // Administrative Accounts Registry
  const [adminAccounts, setAdminAccounts] = useState<AdminAccount[]>(() => {
    const saved = localStorage.getItem('jh_admin_accounts');
    return saved ? JSON.parse(saved) : [
      {
        id: "admin-1",
        name: "Admin Operator",
        email: "admin@jayswalhardware.com",
        role: "Super Admin",
        createdAt: "2026-06-01"
      }
    ];
  });

  // Active Context Operator
  const [currentAdmin, setCurrentAdmin] = useState<AdminAccount>(() => {
    const saved = localStorage.getItem('jh_current_admin');
    if (saved) return JSON.parse(saved);
    const initialAdmins = [
      {
        id: "admin-1",
        name: "Admin Operator",
        email: "admin@jayswalhardware.com",
        role: "Super Admin",
        createdAt: "2026-06-01"
      }
    ];
    return initialAdmins[0];
  });

  // Order management
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('jh_orders');
    return saved ? JSON.parse(saved) : INITIAL_ORDERS;
  });

  // Navigation & View controllers
  const [currentMode, setCurrentMode] = useState<ScreenMode>('home');
  const [selectedProductId, setSelectedProductId] = useState<string>('astral-cpvc-sdr11-34');
  const [selectedCategory, setSelectedCategory] = useState<string>('CPVC Pipes');

  // Interactive Shopping Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  // Custom full-stack capability states (persisted via localStorage)
  const [language, setLanguage] = useState<'en' | 'ne'>(() => {
    const saved = localStorage.getItem('jh_language');
    return (saved as 'en' | 'ne') || 'en';
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('jh_dark_mode');
    return saved ? saved === 'true' : true;
  });

  const [currentRole, setCurrentRole] = useState<'guest' | 'customer' | 'employee' | 'admin'>(() => {
    const saved = localStorage.getItem('jh_current_role');
    return (saved as 'guest' | 'customer' | 'employee' | 'admin') || 'guest';
  });

  const [currentUser, setCurrentUser] = useState<any>(() => {
    const saved = localStorage.getItem('jh_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [loginModalOpen, setLoginModalOpen] = useState(false);

  // Full-Stack integrated authentication states
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot' | 'verify' | 'reset'>('login');
  const [loginRole, setLoginRole] = useState<'customer' | 'employee' | 'admin'>('customer');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStatus, setForgotStatus] = useState(false);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');

  // OTP Verification & password reset tokens
  const [verificationCode, setVerificationCode] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Force Password Change states
  const [forceNewPassword, setForceNewPassword] = useState('');
  const [forceConfirmPassword, setForceConfirmPassword] = useState('');
  const [forceChangeError, setForceChangeError] = useState('');
  const [forceChangeSuccess, setForceChangeSuccess] = useState('');

  // ---------------------------------------------------------------------------
  // 2. LocalStorage Persistence Sync Hooks
  // ---------------------------------------------------------------------------
  useEffect(() => {
    localStorage.setItem('jh_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('jh_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('jh_store_settings', JSON.stringify(storeSettings));
  }, [storeSettings]);

  useEffect(() => {
    localStorage.setItem('jh_admin_accounts', JSON.stringify(adminAccounts));
  }, [adminAccounts]);

  useEffect(() => {
    localStorage.setItem('jh_current_admin', JSON.stringify(currentAdmin));
  }, [currentAdmin]);

  useEffect(() => {
    localStorage.setItem('jh_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('jh_language', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('jh_dark_mode', String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('jh_current_role', currentRole);
  }, [currentRole]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('jh_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('jh_current_user');
    }
  }, [currentUser]);

  // Handler functions
  const handleToggleLanguage = () => {
    setLanguage((prev) => (prev === 'en' ? 'ne' : 'en'));
  };

  const handleToggleDarkMode = () => {
    setDarkMode((prev) => !prev);
  };

  const handleLogout = () => {
    setCurrentRole('guest');
    setCurrentUser(null);
  };

  const handleSimulatedAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (authMode === 'login') {
      try {
        const data = await apiClient.login({
          email: loginEmail,
          password: loginPassword,
          role: loginRole
        });

        setCurrentRole(loginRole);
        setCurrentUser(data.user);
        setLoginModalOpen(false);
        setLoginPassword('');
        setAuthError('');

        if (loginRole === 'admin') {
          setCurrentMode('admin');
        } else if (loginRole === 'employee') {
          setCurrentMode('admin');
        } else {
          setCurrentMode('customer');
        }
      } catch (err: any) {
        if (err.verified === false) {
          setAuthMode('verify');
          setAuthError('Your contractor account has not been verified yet. Enter the OTP code sent to your email.');
        } else {
          setAuthError(err.error || 'Authentication failed. Please verify credentials.');
        }
      }
    } else if (authMode === 'register') {
      try {
        await apiClient.register({
          name: regName,
          email: regEmail,
          phone: regPhone,
          password: regPassword
        });
        setLoginEmail(regEmail);
        setAuthMode('verify');
        setAuthError('Account registered successfully! Enter the verification code sent to your email.');
      } catch (err: any) {
        setAuthError(err.message || 'Registration failed.');
      }
    } else if (authMode === 'verify') {
      try {
        const targetEmail = loginEmail || regEmail;
        await apiClient.verifyEmail(targetEmail, verificationCode);
        setAuthMode('login');
        setAuthError('Verification complete! Your corporate contractor account is now active. Please sign in.');
      } catch (err: any) {
        setAuthError(err.message || 'Failed to verify. Please check your verification code.');
      }
    } else if (authMode === 'forgot') {
      try {
        await apiClient.forgotPassword(forgotEmail);
        setAuthMode('reset');
        setAuthError('A secure reset token has been dispatched. Enter the token and your new password.');
      } catch (err: any) {
        setAuthError(err.message || 'Failed to dispatch reset instructions.');
      }
    } else if (authMode === 'reset') {
      try {
        await apiClient.resetPassword(resetToken, newPassword);
        setAuthMode('login');
        setAuthError('Password updated successfully. You can now login with your new credentials.');
      } catch (err: any) {
        setAuthError(err.message || 'Failed to reset password.');
      }
    }
  };

  const handleForcePasswordChangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForceChangeError('');
    setForceChangeSuccess('');

    if (forceNewPassword.length < 6) {
      setForceChangeError('Password must be at least 6 characters long.');
      return;
    }

    if (forceNewPassword !== forceConfirmPassword) {
      setForceChangeError('Passwords do not match.');
      return;
    }

    if (forceNewPassword === 'Admin@123456') {
      setForceChangeError('You must choose a password different from the default one.');
      return;
    }

    try {
      await apiClient.changePassword(forceNewPassword);
      setForceChangeSuccess('Password changed successfully! Setting up your workspace...');
      
      const updatedUser = { ...currentUser, forcePasswordChange: false };
      setCurrentUser(updatedUser);
      localStorage.setItem('jh_current_user', JSON.stringify(updatedUser));
      
      setForceNewPassword('');
      setForceConfirmPassword('');
    } catch (err: any) {
      setForceChangeError(err.message || 'Failed to update password. Please try again.');
    }
  };

  // ---------------------------------------------------------------------------
  // 3. Navigation and Cart Handlers
  // ---------------------------------------------------------------------------
  const handleNavigate = (mode: ScreenMode, productId?: string) => {
    setCurrentMode(mode);
    if (productId) {
      setSelectedProductId(productId);
    }
    // Scroll to top on navigation to give professional feeling
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategory = (category: string) => {
    setSelectedCategory(category);
    setCurrentMode('category');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Add individual product to cart
  const handleAddToCart = (product: Product, quantity: number = 1) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product.id === product.id);
      if (existing) {
        return prevCart.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prevCart, { product, quantity }];
    });
  };

  // Add multiple (companion) products to cart
  const handleAddMultipleToCart = (productsList: { id: string; name: string; price: number; image: string }[]) => {
    productsList.forEach((prod) => {
      const mockProduct: Product = {
        id: prod.id,
        name: prod.name,
        price: prod.price,
        image: prod.image,
        category: 'Accessories',
        brand: 'Authorized',
        description: 'Premium matching accessory for industrial power tools.',
        stock: 45,
        warehouse: 'Kathmandu central Hub',
        rating: 4.8,
        reviewsCount: 16
      };
      handleAddToCart(mockProduct, 1);
    });
    setCartOpen(true);
  };

  // Update quantities
  const handleUpdateQuantity = (productId: string, delta: number) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.product.id === productId) {
            const nextQty = item.quantity + delta;
            return { ...item, quantity: nextQty };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  // Remove single item
  const handleRemoveItem = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
  };

  // Clear cart on complete
  const handleClearCart = () => {
    setCart([]);
  };

  // Filter products by active category
  const filteredCategoryProducts = products.filter(
    (p) => p.category.toLowerCase().includes(selectedCategory.toLowerCase())
  );

  // Active product details
  const activeProduct = products.find((p) => p.id === selectedProductId) || products[0];

  return (
    <div className="min-h-screen bg-surface-container-low flex flex-col font-sans text-on-surface antialiased select-none">
      
      {/* Dynamic Header */}
      <Header
        currentMode={currentMode}
        onNavigate={handleNavigate}
        cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
        onOpenCart={() => setCartOpen(true)}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        categories={categories}
        storeSettings={storeSettings}
        products={products}
        language={language}
        onToggleLanguage={handleToggleLanguage}
        darkMode={darkMode}
        onToggleDarkMode={handleToggleDarkMode}
        currentUser={currentUser}
        currentRole={currentRole}
        onLogout={handleLogout}
        onOpenLoginModal={() => setLoginModalOpen(true)}
      />

      {/* Screen view router */}
      <main className="flex-grow">
        
        {/* 1. Landing/Home Page */}
        {currentMode === 'home' && (
          <HomeView
            onNavigate={handleNavigate}
            onAddToCart={handleAddToCart}
            onSelectCategory={handleSelectCategory}
            products={products}
            categories={categories}
            storeSettings={storeSettings}
          />
        )}

        {/* 2. Product Detail Page */}
        {currentMode === 'detail' && activeProduct && (
          <DetailView
            product={activeProduct}
            currentUser={currentUser}
            onNavigateBack={() => handleNavigate('home')}
            onAddToCart={handleAddToCart}
            onAddMultipleToCart={handleAddMultipleToCart}
          />
        )}

        {/* 3. Admin Overview Dashboard */}
        {currentMode === 'admin' && (
          <AdminView 
            onRestockNotification={() => {
              // Restock notification callback
            }}
            products={products}
            onUpdateProducts={setProducts}
            categories={categories}
            onUpdateCategories={setCategories}
            storeSettings={storeSettings}
            onUpdateStoreSettings={setStoreSettings}
            adminAccounts={adminAccounts}
            onUpdateAdminAccounts={setAdminAccounts}
            currentAdmin={currentAdmin}
            onSetCurrentAdmin={setCurrentAdmin}
            orders={orders}
            onUpdateOrders={setOrders}
          />
        )}

        {/* 3.5 Customer Portal Dashboard */}
        {currentMode === 'customer' && currentUser && (
          <div className="w-full max-w-7xl mx-auto px-4 py-8">
            <CustomerDashboard
              customer={currentUser}
              onUpdateCustomer={(updated) => {
                setCurrentUser(updated);
                localStorage.setItem('jh_current_user', JSON.stringify(updated));
              }}
              onNavigate={handleNavigate}
              onAddToCart={(prod) => {
                handleAddToCart(prod, 1);
                alert(`${prod.name} added to cart.`);
              }}
              onLogout={handleLogout}
            />
          </div>
        )}

        {/* 4. Category View Results */}
        {currentMode === 'category' && (
          <div className="w-full max-w-container-max mx-auto px-gutter py-xl space-y-lg">
            
            {/* Header section with back button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-md pb-md border-b border-white/5">
              <div>
                <button
                  onClick={() => handleNavigate('home')}
                  className="flex items-center gap-xs text-xs font-bold text-slate-400 hover:text-secondary uppercase tracking-widest mb-2"
                >
                  <ArrowLeft className="w-4 h-4" /> Back to Home
                </button>
                <h1 className="font-display-lg text-headline-lg font-bold text-white">
                  {selectedCategory} Equipment &amp; Supplies
                </h1>
                <p className="text-slate-400 text-sm mt-1">
                  Premium industrial supplies vetted for Nepali development projects.
                </p>
              </div>
              
              <div className="text-xs text-slate-300 font-medium bg-[#111318] px-3 py-1.5 rounded-lg border border-white/5">
                Showing {filteredCategoryProducts.length} items
              </div>
            </div>

            {/* Catalog Grid */}
            {filteredCategoryProducts.length === 0 ? (
              <div className="bg-[#111318] border border-white/5 rounded-2xl p-xl text-center max-w-xl mx-auto space-y-md shadow-sm">
                <span className="material-symbols-outlined text-[64px] text-slate-500 select-none">inventory_2</span>
                <h3 className="font-bold text-white text-headline-sm">No items currently active in online catalog</h3>
                <p className="text-xs text-slate-400">
                  We supply all custom metrics and materials offline! Please use our WhatsApp Sales Support or submit a Bulk Inquiry to receive current quotes directly at your site.
                </p>
                <button
                  onClick={() => handleNavigate('home')}
                  className="px-6 py-2.5 bg-secondary text-black font-bold text-xs rounded shadow hover:bg-[#A67C00] transition-colors"
                >
                  Explore Core Inventory
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-md">
                {filteredCategoryProducts.map((product) => (
                  <div
                    key={product.id}
                    className="bg-[#111318] rounded-xl border border-white/5 hover:shadow-lg transition-all group flex flex-col h-full text-white"
                  >
                    {/* Image block */}
                    <div className="relative h-52 bg-[#050608] overflow-hidden rounded-t-xl p-4 flex items-center justify-center">
                      <img
                        src={product.image}
                        alt={product.name}
                        onClick={() => handleNavigate('detail', product.id)}
                        className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-500 cursor-pointer"
                      />
                      {product.isSale && (
                        <span className="absolute top-3 left-3 bg-error text-white text-[9px] px-2 py-0.5 rounded font-bold uppercase">
                          Sale
                        </span>
                      )}
                    </div>

                    {/* Meta Info */}
                    <div className="p-md flex flex-col flex-grow">
                      <span className="text-[9px] font-bold text-secondary uppercase tracking-wider mb-1">
                        {product.brand || 'Premium Material'}
                      </span>
                      <h4
                        onClick={() => handleNavigate('detail', product.id)}
                        className="font-display-lg font-bold text-white hover:text-secondary cursor-pointer transition-colors text-sm sm:text-base line-clamp-2 mb-2"
                      >
                        {product.name}
                      </h4>

                      <div className="mt-auto pt-4">
                        <div className="flex items-center gap-xs mb-3">
                          <span className="font-bold text-secondary text-base">
                            NPR {product.price.toLocaleString()}
                          </span>
                          {product.originalPrice && (
                            <span className="text-xs text-slate-500 line-through">
                              NPR {product.originalPrice.toLocaleString()}
                            </span>
                          )}
                        </div>

                        <button
                          onClick={() => {
                            handleAddToCart(product);
                            alert(`${product.name} added to your shopping cart.`);
                          }}
                          className="w-full py-2 bg-secondary text-black text-xs font-bold rounded hover:bg-[#A67C00] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                        >
                          Quick Add <ShoppingCart className="w-4.5 h-4.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </main>

      {/* Corporate detailed footer */}
      <Footer onNavigate={(mode) => handleNavigate(mode)} storeSettings={storeSettings} />

      {/* Floating interactive WhatsApp Assistance Button */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-sm">
        
        {/* Support helper label */}
        <div className="bg-[#111318]/95 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-[10px] font-extrabold uppercase shadow-xl border border-white/10 flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-green-400" />
          <span>Talk to Engineering Sales</span>
        </div>
        
        <a
          href={storeSettings.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center w-14 h-14 bg-green-600 hover:bg-green-700 text-white rounded-full shadow-2xl transition-all duration-300 transform hover:scale-110 hover:-rotate-12 active:scale-95 group relative"
          title="Talk to Engineering Support on WhatsApp"
        >
          {/* Signal Indicator Ping */}
          <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
          </span>
          <MessageSquare className="w-7 h-7" />
        </a>
      </div>

      {/* Cart Drawer sliding pane */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        currentUser={currentUser}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      {/* Force Password Change modal */}
      {currentUser && currentUser.forcePasswordChange && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-scaleIn">
            
            {/* Header */}
            <div className="bg-slate-950 p-5 border-b border-slate-800 flex items-center gap-3">
              <div className="w-10 h-10 rounded bg-[#D4AF37] flex items-center justify-center text-slate-950 font-bold font-serif italic text-lg shadow-lg">
                JH
              </div>
              <div>
                <h3 className="font-bold text-white text-base">Security Policy Mandate</h3>
                <p className="text-xs text-[#D4AF37] font-semibold tracking-wider uppercase">Password Update Required</p>
              </div>
            </div>

            {/* Content */}
            <form onSubmit={handleForcePasswordChangeSubmit} className="p-6 space-y-4">
              <p className="text-xs text-slate-300 leading-relaxed">
                Welcome, <span className="font-semibold text-white">{currentUser.name}</span>. You are logged in with the default administrator credentials.
                To secure the plumbing ERP database and executive dashboard, you are <span className="text-[#D4AF37] font-bold">strictly required</span> to update your password before proceeding.
              </p>

              {forceChangeError && (
                <div className="p-3 bg-red-950/50 border border-red-900/50 rounded-xl text-xs text-red-400 font-medium">
                  {forceChangeError}
                </div>
              )}

              {forceChangeSuccess && (
                <div className="p-3 bg-emerald-950/50 border border-emerald-900/50 rounded-xl text-xs text-emerald-400 font-medium">
                  {forceChangeSuccess}
                </div>
              )}

              <div className="space-y-2">
                <label className="block text-[10px] uppercase font-bold text-slate-400">New Secure Password</label>
                <input 
                  type="password" 
                  required
                  value={forceNewPassword}
                  onChange={(e) => setForceNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#D4AF37] placeholder-slate-600 transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] uppercase font-bold text-slate-400">Confirm New Password</label>
                <input 
                  type="password" 
                  required
                  value={forceConfirmPassword}
                  onChange={(e) => setForceConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#D4AF37] placeholder-slate-600 transition-colors"
                />
              </div>

              <div className="pt-2">
                <button 
                  type="submit"
                  className="w-full py-3 bg-[#D4AF37] hover:bg-[#Bca02c] text-slate-950 font-bold text-xs rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
                >
                  Confirm Password Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Simulated authentication dialog modal */}
      {loginModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            
            {/* Header banner */}
            <div className="bg-slate-950 p-5 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded bg-gradient-to-tr from-[#D4AF37] to-amber-300 flex items-center justify-center text-slate-950 font-bold font-serif italic text-sm">
                  JH
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">Jayswal Identity Desk</h3>
                  <p className="text-[10px] text-[#D4AF37] font-semibold tracking-wider uppercase">Gatekeeper Service</p>
                </div>
              </div>
              <button 
                onClick={() => {
                  setLoginModalOpen(false);
                  setAuthMode('login');
                }}
                className="text-slate-400 hover:text-white transition-colors text-lg"
              >
                ✕
              </button>
            </div>

            {/* Form body */}
            <form onSubmit={handleSimulatedAuthSubmit} className="p-6 space-y-5">
              
              {authError && (
                <div className={`p-3 text-xs rounded-lg font-bold ${
                  authError.toLowerCase().includes('success') || authError.toLowerCase().includes('complete') || authError.toLowerCase().includes('active')
                    ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                    : 'bg-[#D4AF37]/10 border border-[#D4AF37]/20 text-[#D4AF37]'
                }`}>
                  {authError}
                </div>
              )}
              
              {/* Login Mode view */}
              {authMode === 'login' && (
                <>
                  {/* Role Selector Buttons */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Desk Role Level</label>
                    <div className="grid grid-cols-3 gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800">
                      {(['customer', 'employee', 'admin'] as const).map((role) => (
                        <button
                          key={role}
                          type="button"
                          onClick={() => {
                            setLoginRole(role);
                            if (role === 'admin') {
                              setLoginEmail('admin@jayswalhardware.com');
                              setLoginPassword('Admin@123456');
                            } else {
                              setLoginEmail('');
                              setLoginPassword('');
                            }
                          }}
                          className={`py-2 text-[10px] font-extrabold uppercase tracking-wide rounded-md transition-all ${
                            loginRole === role 
                              ? 'bg-[#D4AF37] text-slate-950 shadow' 
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {role}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Input fields */}
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Account Email Address</label>
                      <input 
                        type="email" 
                        required
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="e.g., manager@jayswal.com"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white focus:ring-1 focus:ring-[#D4AF37] focus:outline-none focus:border-transparent"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="block text-[10px] font-bold uppercase text-slate-400">Security Password</label>
                        <button 
                          type="button"
                          onClick={() => setAuthMode('forgot')}
                          className="text-[10px] font-bold text-[#D4AF37] hover:underline"
                        >
                          Forgot Password?
                        </button>
                      </div>
                      <input 
                        type="password" 
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white focus:ring-1 focus:ring-[#D4AF37] focus:outline-none focus:border-transparent"
                      />
                    </div>
                  </div>

                  {/* default login credential notes */}
                  {loginRole === 'admin' && (
                    <div className="p-2.5 bg-amber-950/15 border border-amber-500/10 rounded-lg text-[10px] text-amber-300">
                      <span className="font-bold uppercase tracking-wider block mb-0.5">💡 default admin account:</span>
                      Use <span className="font-bold text-white underline">admin@jayswalhardware.com</span> with password <span className="font-bold text-white underline">Admin@123456</span> to access full settings. (Password change enforced on first login).
                    </div>
                  )}

                  {/* Actions */}
                  <div className="space-y-3.5 pt-1">
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-[#D4AF37] hover:bg-amber-500 text-slate-950 font-extrabold text-xs uppercase tracking-wider rounded-lg transition-colors shadow-md cursor-pointer"
                    >
                      Authenticate Session
                    </button>

                    <div className="text-center text-[11px] text-slate-400">
                      Need a contractor profile?{' '}
                      <button 
                        type="button"
                        onClick={() => setAuthMode('register')}
                        className="font-bold text-white hover:underline hover:text-[#D4AF37] transition-all"
                      >
                        Register Here
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* Register Mode view */}
              {authMode === 'register' && (
                <>
                  <div className="text-xs text-slate-400">
                    Join Jayswal Hardware House as a partner contractor to trace order history, print invoices, and claim rewards on bulk orders.
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Company / Contractor Name</label>
                      <input 
                        type="text" 
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="e.g., Kathmandu Construction Group"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white focus:ring-1 focus:ring-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Email Address</label>
                      <input 
                        type="email" 
                        required
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="e.g., procurement@kathmanduconst.com"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white focus:ring-1 focus:ring-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Phone Number</label>
                      <input 
                        type="tel"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="e.g., +977-9851000000"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white focus:ring-1 focus:ring-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Create Password</label>
                      <input 
                        type="password" 
                        required
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Minimum 6 characters"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white focus:ring-1 focus:ring-[#D4AF37] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-3 pt-2">
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-[#D4AF37] hover:bg-amber-500 text-slate-950 font-extrabold text-xs uppercase tracking-wider rounded-lg transition-colors shadow-md cursor-pointer"
                    >
                      Create Registered Account
                    </button>

                    <div className="text-center text-[11px] text-slate-400">
                      Already have an account?{' '}
                      <button 
                        type="button"
                        onClick={() => setAuthMode('login')}
                        className="font-bold text-white hover:underline hover:text-[#D4AF37] transition-all"
                      >
                        Sign In Instead
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* Forgot password mode */}
              {authMode === 'forgot' && (
                <>
                  <div className="text-xs text-slate-400 leading-relaxed">
                    Provide your registered account email below. Our system will generate and dispatch a secure reset key directly to your email inbox.
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Account Email Address</label>
                    <input 
                      type="email" 
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="procurement@kathmanduconst.com"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white focus:ring-1 focus:ring-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-3 pt-2">
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-secondary text-black font-extrabold text-xs uppercase tracking-wider rounded-lg transition-colors shadow-md cursor-pointer"
                    >
                      Dispatch Password Reset Token
                    </button>

                    <div className="text-center text-[11px] text-slate-400">
                      Return to{' '}
                      <button 
                        type="button"
                        onClick={() => {
                          setAuthMode('login');
                          setAuthError('');
                        }}
                        className="font-bold text-[#D4AF37] hover:underline cursor-pointer"
                      >
                        Sign In Screen
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* Email verification OTP mode */}
              {authMode === 'verify' && (
                <>
                  <div className="text-xs text-slate-400 leading-relaxed">
                    A secure 6-digit verification code has been dispatched to your email address. Please input it below to activate your contractor account.
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Verification OTP Token</label>
                    <input 
                      type="text" 
                      required
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      placeholder="e.g., 123456"
                      maxLength={6}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-center font-mono font-bold tracking-widest text-white focus:ring-1 focus:ring-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-3 pt-2">
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-secondary text-black font-extrabold text-xs uppercase tracking-wider rounded-lg transition-colors shadow-md cursor-pointer"
                    >
                      Verify Contractor Code
                    </button>

                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await apiClient.resendVerification(loginEmail || regEmail);
                          setAuthError('Verification token resent successfully! Check your inbox.');
                        } catch (err: any) {
                          setAuthError(err.message || 'Failed to resend token.');
                        }
                      }}
                      className="w-full text-center text-[11px] text-[#D4AF37] font-bold hover:underline cursor-pointer mt-1 block"
                    >
                      Resend Verification OTP
                    </button>
                  </div>
                </>
              )}

              {/* Reset Password Form mode */}
              {authMode === 'reset' && (
                <>
                  <div className="text-xs text-slate-400 leading-relaxed">
                    Complete your credentials reset by pasting the security token received in your email and setting a new secure password.
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Reset Security Token</label>
                      <input 
                        type="text" 
                        required
                        value={resetToken}
                        onChange={(e) => setResetToken(e.target.value)}
                        placeholder="Paste verification token"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white focus:ring-1 focus:ring-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">New Secure Password</label>
                      <input 
                        type="password" 
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Minimum 6 characters"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white focus:ring-1 focus:ring-[#D4AF37] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-3 pt-2">
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-secondary text-black font-extrabold text-xs uppercase tracking-wider rounded-lg transition-colors shadow-md cursor-pointer"
                    >
                      Confirm Password Update
                    </button>
                  </div>
                </>
              )}

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
