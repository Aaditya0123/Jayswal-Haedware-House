import React, { useState } from 'react';
import { Search, ShoppingCart, Heart, Globe, User, ShieldCheck, Store, Moon, Sun, KeyRound, LogOut, Check } from 'lucide-react';
import { Product, ScreenMode, StoreSettings } from '../types';

interface HeaderProps {
  currentMode: ScreenMode;
  onNavigate: (mode: ScreenMode, productId?: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  categories: string[];
  storeSettings: StoreSettings;
  products: Product[];
  
  // Custom added props for full-stack specification requirements
  language: 'en' | 'ne';
  onToggleLanguage: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  currentUser: any;
  currentRole: 'guest' | 'customer' | 'employee' | 'admin';
  onLogout: () => void;
  onOpenLoginModal: () => void;
}

export default function Header({
  currentMode,
  onNavigate,
  cartCount,
  onOpenCart,
  selectedCategory,
  onSelectCategory,
  categories,
  storeSettings,
  products,
  language,
  onToggleLanguage,
  darkMode,
  onToggleDarkMode,
  currentUser,
  currentRole,
  onLogout,
  onOpenLoginModal,
}: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [showRoleMenu, setShowRoleMenu] = useState(false);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (val.trim().length > 1) {
      const filtered = products.filter(
        (p) =>
          p.name.toLowerCase().includes(val.toLowerCase()) ||
          p.category.toLowerCase().includes(val.toLowerCase()) ||
          (p.brand && p.brand.toLowerCase().includes(val.toLowerCase()))
      );
      setSearchResults(filtered);
    } else {
      setSearchResults([]);
    }
  };

  const handleResultClick = (product: Product) => {
    onNavigate('detail', product.id);
    setSearchQuery('');
    setSearchResults([]);
  };

  // Translation helpers
  const t = {
    en: {
      searchPlaceholder: "Search 50,000+ premium hardware, steel, and machinery items...",
      storefront: "Storefront",
      adminPanel: "Admin Panel",
      customerPortal: "My Account",
      employeePortal: "Staff Desk",
      compare: "Compare Items",
      guest: "Guest Profile",
      login: "Login / Access",
      logout: "Log Out Session",
      nepali: "नेपाली",
      english: "English",
      cartTitle: "Cart items"
    },
    ne: {
      searchPlaceholder: "५०,०००+ प्रिमियम निर्माण सामग्री, औजार र डन्डीहरू खोज्नुहोस्...",
      storefront: "गृहपृष्ठ",
      adminPanel: "व्यवस्थापक प्यानल",
      customerPortal: "मेरो खाता",
      employeePortal: "कर्मचारी डेस्क",
      compare: "तुलना गर्नुहोस्",
      guest: "पाहुना प्रोफाइल",
      login: "लगइन / प्रवेश",
      logout: "लगआउट गर्नुहोस्",
      nepali: "नेपाली",
      english: "English",
      cartTitle: "कार्ट वस्तुहरू"
    }
  }[language];

  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40 shadow-xl transition-colors">
      <div className="flex flex-col w-full max-w-7xl mx-auto px-4 py-3 sm:py-4">
        
        {/* Top brand & control line */}
        <div className="flex items-center justify-between gap-3 sm:gap-6 mb-3 sm:mb-4">
          
          {/* Brand Logo with exact Hexagon geometric shape and custom star inside */}
          <div 
            onClick={() => onNavigate('home')} 
            className="flex items-center gap-2 sm:gap-3 cursor-pointer select-none group"
          >
            {/* Logo hexagon graphic custom styled with CSS */}
            <div className="w-10 h-10 sm:w-11 sm:h-11 relative bg-slate-950 border border-slate-800 flex items-center justify-center rounded-lg shadow-inner overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-tr from-[#D4AF37]/10 to-transparent"></div>
              <svg viewBox="0 0 100 100" className="w-7 h-7 sm:w-8 sm:h-8">
                <polygon points="50,5 95,25 95,75 50,95 5,75 5,25" fill="#020617" stroke="#D4AF37" strokeWidth="5" />
                <circle cx="50" cy="50" r="20" fill="#D4AF37" />
                <polygon points="50,33 55,45 68,45 58,54 62,67 50,59 38,67 42,54 32,45 45,45" fill="#020617" />
              </svg>
            </div>
            
            <div className="flex flex-col">
              <span className="font-serif italic text-base sm:text-xl font-bold text-white tracking-wide leading-none">
                {storeSettings.brandName}
              </span>
              <span className="text-[8px] sm:text-[10px] text-[#D4AF37] tracking-wider font-bold uppercase mt-1">
                {storeSettings.tagline}
              </span>
            </div>
          </div>

          {/* Integrated Live Search bar */}
          <div className="flex-grow max-w-xl relative mx-1 sm:mx-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 sm:w-5 sm:h-5 pointer-events-none" />
              <input
                value={searchQuery}
                onChange={handleSearchChange}
                className="w-full pl-9 pr-4 py-1.5 sm:py-2 bg-slate-950 text-slate-200 rounded-lg border border-slate-800 focus:ring-2 focus:ring-[#D4AF37]/50 placeholder-slate-500 text-xs sm:text-sm transition-all focus:outline-none"
                placeholder={t.searchPlaceholder}
                type="text"
              />
            </div>

            {/* Live Search Results Popup dropdown */}
            {searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900 rounded-lg shadow-2xl border border-slate-800 z-50 overflow-hidden max-h-80 overflow-y-auto">
                <div className="bg-slate-950 text-[10px] text-[#D4AF37] font-bold uppercase tracking-wider px-4 py-2 border-b border-slate-800">
                  Products Found ({searchResults.length})
                </div>
                {searchResults.map((product) => (
                  <div
                    key={product.id}
                    onClick={() => handleResultClick(product)}
                    className="flex items-center gap-3 p-2.5 hover:bg-slate-800 cursor-pointer transition-colors border-b border-slate-800 last:border-b-0"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-9 h-9 object-contain bg-slate-950 p-1 rounded border border-slate-800"
                    />
                    <div className="flex-grow">
                      <h4 className="text-xs sm:text-sm font-bold text-white line-clamp-1">{product.name}</h4>
                      <p className="text-[10px] sm:text-xs text-slate-400">
                        {product.category} • <span className="font-bold text-[#D4AF37]">NPR {product.price.toLocaleString()}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Header Action Buttons & Toggle Panel */}
          <div className="flex items-center gap-1.5 sm:gap-3 text-slate-200">
            
            {/* Compare Products icon */}
            <button 
              onClick={() => onNavigate('compare')}
              className={`hover:bg-slate-800 p-1.5 sm:p-2 rounded-lg transition-colors flex items-center justify-center relative ${currentMode === 'compare' ? 'bg-slate-800 text-[#D4AF37]' : ''}`}
              title={t.compare}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 002 2h2a2 2 0 002-2z" />
              </svg>
            </button>

            {/* Language switch */}
            <button 
              onClick={onToggleLanguage}
              className="hover:bg-slate-800 px-2 py-1 rounded-lg text-[11px] sm:text-xs font-bold border border-slate-800 text-slate-300 flex items-center gap-1 cursor-pointer"
              title="Change Language"
            >
              <Globe className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>{language === 'en' ? 'नेपाली' : 'English'}</span>
            </button>

            {/* Dark Mode toggle (Placeholder with instant Visual feedback) */}
            <button 
              onClick={onToggleDarkMode}
              className="hover:bg-slate-800 p-1.5 sm:p-2 rounded-lg transition-colors flex items-center justify-center cursor-pointer"
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {darkMode ? <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-[#D4AF37]" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-[#D4AF37]" />}
            </button>
            
            {/* Shopping Cart Trigger */}
            <div className="relative">
              <button
                onClick={onOpenCart}
                className="hover:bg-slate-800 p-1.5 sm:p-2 rounded-lg transition-colors flex items-center justify-center cursor-pointer"
                title={t.cartTitle}
              >
                <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5 text-slate-300" />
              </button>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#D4AF37] text-slate-950 text-[10px] px-1.5 py-0.5 rounded-full font-bold animate-pulse">
                  {cartCount}
                </span>
              )}
            </div>

            {/* Role Profile & Active Context Switching Menu */}
            <div className="relative">
              <button 
                onClick={() => setShowRoleMenu(!showRoleMenu)}
                className={`flex items-center gap-1 hover:bg-slate-800 px-2 py-1 rounded-lg transition-all border cursor-pointer ${
                  currentRole !== 'guest' ? 'border-[#D4AF37] bg-slate-950' : 'border-slate-800'
                }`}
                title="Staff & User Identity Desk"
              >
                <User className="w-4 h-4 text-slate-300" />
                <span className="text-[10px] font-bold uppercase hidden md:inline-block max-w-[80px] truncate">
                  {currentRole === 'guest' ? t.guest : currentUser?.name}
                </span>
              </button>

              {showRoleMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl z-50 p-1.5 animate-fadeIn">
                  <div className="px-3 py-1.5 text-[10px] text-slate-500 font-extrabold uppercase tracking-wider border-b border-slate-800 mb-1">
                    Choose Identity (Role Desk)
                  </div>
                  
                  {/* Option 1: Guest */}
                  <button
                    onClick={() => {
                      onLogout();
                      setShowRoleMenu(false);
                      onNavigate('home');
                    }}
                    className={`w-full flex items-center justify-between text-left text-xs px-3 py-2 rounded-lg transition-colors hover:bg-slate-800 text-slate-300 ${
                      currentRole === 'guest' ? 'bg-slate-800 font-bold text-white' : ''
                    }`}
                  >
                    <span>{t.guest}</span>
                    {currentRole === 'guest' && <Check className="w-3.5 h-3.5 text-[#D4AF37]" />}
                  </button>

                  {/* Option 2: Register/Login Customer */}
                  <button
                    onClick={() => {
                      setShowRoleMenu(false);
                      onOpenLoginModal();
                    }}
                    className={`w-full flex items-center justify-between text-left text-xs px-3 py-2 rounded-lg transition-colors hover:bg-slate-800 text-slate-300 ${
                      currentRole === 'customer' ? 'bg-slate-800 font-bold text-[#D4AF37]' : ''
                    }`}
                  >
                    <div className="flex flex-col">
                      <span>{t.customerPortal}</span>
                      <span className="text-[8px] text-slate-500 font-normal">Registered clients</span>
                    </div>
                    {currentRole === 'customer' && <Check className="w-3.5 h-3.5 text-[#D4AF37]" />}
                  </button>

                  {/* Option 3: Employee Desk */}
                  <button
                    onClick={() => {
                      setShowRoleMenu(false);
                      onOpenLoginModal();
                    }}
                    className={`w-full flex items-center justify-between text-left text-xs px-3 py-2 rounded-lg transition-colors hover:bg-slate-800 text-slate-300 ${
                      currentRole === 'employee' ? 'bg-slate-800 font-bold text-cyan-400' : ''
                    }`}
                  >
                    <div className="flex flex-col">
                      <span>{t.employeePortal}</span>
                      <span className="text-[8px] text-slate-500 font-normal">Logistics/Wms desk</span>
                    </div>
                    {currentRole === 'employee' && <Check className="w-3.5 h-3.5 text-[#D4AF37]" />}
                  </button>

                  {/* Option 4: Executive Admin */}
                  <button
                    onClick={() => {
                      setShowRoleMenu(false);
                      onOpenLoginModal();
                    }}
                    className={`w-full flex items-center justify-between text-left text-xs px-3 py-2 rounded-lg transition-colors hover:bg-slate-800 text-slate-300 ${
                      currentRole === 'admin' ? 'bg-slate-800 font-bold text-[#D4AF37]' : ''
                    }`}
                  >
                    <div className="flex flex-col">
                      <span>{t.adminPanel}</span>
                      <span className="text-[8px] text-slate-500 font-normal">Executive KPIs & settings</span>
                    </div>
                    {currentRole === 'admin' && <Check className="w-3.5 h-3.5 text-[#D4AF37]" />}
                  </button>

                  {currentRole !== 'guest' && (
                    <div className="border-t border-slate-800 mt-1.5 pt-1.5">
                      <button
                        onClick={() => {
                          onLogout();
                          setShowRoleMenu(false);
                          onNavigate('home');
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-red-400 hover:bg-red-950/20 rounded-lg text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>{t.logout}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex items-center justify-between border-t border-slate-800 pt-3">
          <nav className="flex items-center gap-4 sm:gap-6 overflow-x-auto no-scrollbar py-1">
            <button
              onClick={() => onNavigate('home')}
              className={`text-xs sm:text-sm font-bold pb-1 transition-all whitespace-nowrap ${
                currentMode === 'home'
                  ? 'text-white border-b-2 border-[#D4AF37]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t.storefront}
            </button>
            {categories.map((cat) => {
              const isActive = selectedCategory === cat && currentMode === 'category';
              return (
                <button
                  key={cat}
                  onClick={() => onSelectCategory(cat)}
                  className={`text-xs sm:text-sm whitespace-nowrap transition-all pb-1 font-semibold ${
                    isActive
                      ? 'text-white border-b-2 border-[#D4AF37]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </nav>

          {/* Quick Dashboard shortcut linkers when authenticated */}
          <div className="flex items-center gap-2">
            {currentRole === 'customer' && (
              <button 
                onClick={() => onNavigate('customer')} 
                className="px-2.5 py-1 bg-[#D4AF37]/10 text-[#D4AF37] hover:bg-[#D4AF37]/20 text-[10px] font-extrabold rounded uppercase tracking-wider transition-all"
              >
                {t.customerPortal}
              </button>
            )}
            {currentRole === 'employee' && (
              <button 
                onClick={() => onNavigate('employee')} 
                className="px-2.5 py-1 bg-cyan-950/40 text-cyan-400 hover:bg-cyan-950/70 text-[10px] font-extrabold rounded uppercase tracking-wider transition-all"
              >
                {t.employeePortal}
              </button>
            )}
            {currentRole === 'admin' && (
              <button 
                onClick={() => onNavigate('admin')} 
                className="px-2.5 py-1 bg-[#D4AF37] text-slate-950 hover:bg-[#C09E30] text-[10px] font-extrabold rounded uppercase tracking-wider transition-all"
              >
                {t.adminPanel}
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
