import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, ShoppingCart, AlertCircle, Banknote, RefreshCcw, 
  Trash2, PlusCircle, CheckCircle2, PackageCheck, Truck, Users, 
  Settings, LogOut, ArrowUpRight, BarChart3, Database, Save, Edit, 
  UserPlus, Info, Check, MapPin, Phone, Mail, Award, Key, X, ListCollapse, Plus
} from 'lucide-react';
import { Product, Order, StoreSettings, AdminAccount } from '../types';

interface AdminViewProps {
  onRestockNotification: () => void;
  products: Product[];
  onUpdateProducts: (newProducts: Product[]) => void;
  categories: string[];
  onUpdateCategories: (newCategories: string[]) => void;
  storeSettings: StoreSettings;
  onUpdateStoreSettings: (newSettings: StoreSettings) => void;
  adminAccounts: AdminAccount[];
  onUpdateAdminAccounts: (newAccounts: AdminAccount[]) => void;
  currentAdmin: AdminAccount;
  onSetCurrentAdmin: (admin: AdminAccount) => void;
  orders: Order[];
  onUpdateOrders: (newOrders: Order[]) => void;
}

export default function AdminView({ 
  onRestockNotification,
  products,
  onUpdateProducts,
  categories,
  onUpdateCategories,
  storeSettings,
  onUpdateStoreSettings,
  adminAccounts,
  onUpdateAdminAccounts,
  currentAdmin,
  onSetCurrentAdmin,
  orders,
  onUpdateOrders
}: AdminViewProps) {
  
  const [selectedTab, setSelectedTab] = useState<'overview' | 'inventory' | 'categories' | 'orders' | 'settings'>('overview');

  // Dynamic search and filter for inventory
  const [invSearchQuery, setInvSearchQuery] = useState('');
  const [invCategoryFilter, setInvCategoryFilter] = useState('All');

  // Product Add / Edit form states
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '',
    category: categories[0] || 'CPVC Pipes',
    price: 0,
    originalPrice: undefined,
    image: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400&auto=format&fit=crop&q=60',
    brand: '',
    stock: 20,
    warehouse: 'KTM CENTRAL DEPOT',
    description: '',
    specs: {}
  });

  // Category management states
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategory, setEditingCategory] = useState<{ index: number; oldName: string; currentName: string } | null>(null);

  // Admin Account creation states
  const [newAdmin, setNewAdmin] = useState({
    name: '',
    email: '',
    role: 'Store Manager'
  });

  // KPI Calculations
  const totalSalesVolume = orders.reduce((sum, o) => sum + o.amount, 0);
  const activeOrdersCount = orders.filter(o => o.status !== 'Delivered').length;
  
  // Compute low stock list from the actual list of products
  const lowStockThreshold = 15;
  const computedAlerts = products
    .filter(p => (p.stock || 0) < lowStockThreshold)
    .map(p => ({
      id: p.id,
      name: p.name,
      inStock: p.stock || 0,
      threshold: lowStockThreshold,
      status: (p.stock || 0) < 5 ? 'Critical' as const : 'Warning' as const
    }));

  const criticalStockCount = computedAlerts.filter(a => a.status === 'Critical').length;

  // Handler to restock a product
  const handleRestockProduct = (productId: string, amount: number = 100) => {
    const updated = products.map(p => {
      if (p.id === productId) {
        return {
          ...p,
          stock: (p.stock || 0) + amount
        };
      }
      return p;
    });
    onUpdateProducts(updated);
    onRestockNotification();
    alert(`ERP Synced: ${amount} units added to stock for product SKU ${productId}.`);
  };

  // Status progression action
  const handleNextStatus = (orderId: string) => {
    const updated = orders.map(o => {
      if (o.id === orderId) {
        let nextStatus: Order['status'] = 'Delivered';
        if (o.status === 'Pending') nextStatus = 'Packed';
        else if (o.status === 'Packed') nextStatus = 'Shipped';
        else if (o.status === 'Shipped') nextStatus = 'Delivered';
        
        return { ...o, status: nextStatus };
      }
      return o;
    });
    onUpdateOrders(updated);
  };

  // Delete product
  const handleDeleteProduct = (productId: string) => {
    if (confirm("Are you sure you want to delete this product from the master catalog?")) {
      const filtered = products.filter(p => p.id !== productId);
      onUpdateProducts(filtered);
    }
  };

  // Create Product
  const handleCreateProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price) {
      alert("Please fill in Product Name and Price");
      return;
    }
    const slug = newProduct.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const created: Product = {
      id: slug || `prod-${Date.now()}`,
      name: newProduct.name,
      category: newProduct.category || 'CPVC Pipes',
      price: Number(newProduct.price),
      originalPrice: newProduct.originalPrice ? Number(newProduct.originalPrice) : undefined,
      image: newProduct.image || 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400&auto=format&fit=crop&q=60',
      brand: newProduct.brand || 'Generic',
      stock: Number(newProduct.stock || 0),
      warehouse: newProduct.warehouse || 'KTM CENTRAL DEPOT',
      description: newProduct.description || '',
      specs: newProduct.specs || {},
      rating: 5,
      reviewsCount: 0
    };

    onUpdateProducts([created, ...products]);
    setShowAddForm(false);
    setNewProduct({
      name: '',
      category: categories[0] || 'CPVC Pipes',
      price: 0,
      originalPrice: undefined,
      image: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400&auto=format&fit=crop&q=60',
      brand: '',
      stock: 20,
      warehouse: 'KTM CENTRAL DEPOT',
      description: '',
      specs: {}
    });
    alert(`Success: ${created.name} is now added to the dynamic catalog.`);
  };

  // Update existing product details
  const handleEditProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const updated = products.map(p => {
      if (p.id === editingProduct.id) {
        return editingProduct;
      }
      return p;
    });
    onUpdateProducts(updated);
    setEditingProduct(null);
    alert("Dynamic Catalog Refreshed: Product information updated successfully.");
  };

  // Categories management handlers
  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newCategoryName.trim();
    if (!cleanName) return;
    if (categories.some(c => c.toLowerCase() === cleanName.toLowerCase())) {
      alert("Category already exists!");
      return;
    }
    onUpdateCategories([...categories, cleanName]);
    setNewCategoryName('');
  };

  const handleRenameCategory = (index: number) => {
    if (!editingCategory) return;
    const cleanNewName = editingCategory.currentName.trim();
    if (!cleanNewName) return;
    
    // 1. Rename inside categories array
    const updatedCats = [...categories];
    updatedCats[index] = cleanNewName;
    
    // 2. Cascade update products with the old category name to the new category name
    const updatedProducts = products.map(p => {
      if (p.category.toLowerCase() === editingCategory.oldName.toLowerCase()) {
        return {
          ...p,
          category: cleanNewName
        };
      }
      return p;
    });

    onUpdateCategories(updatedCats);
    onUpdateProducts(updatedProducts);
    setEditingCategory(null);
    alert(`Category renamed from "${editingCategory.oldName}" to "${cleanNewName}". Cascaded to all associated items.`);
  };

  const handleDeleteCategory = (catName: string) => {
    const count = products.filter(p => p.category.toLowerCase() === catName.toLowerCase()).length;
    if (count > 0) {
      if (!confirm(`Warning: There are ${count} products listed in "${catName}". Deleting this category will leave these products uncategorized. Do you want to proceed?`)) {
        return;
      }
    }
    const filteredCats = categories.filter(c => c !== catName);
    onUpdateCategories(filteredCats);
    alert(`Category "${catName}" removed.`);
  };

  // Create new admin operator account
  const handleCreateAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdmin.name || !newAdmin.email) {
      alert("Please enter Name and Email");
      return;
    }
    const account: AdminAccount = {
      id: `admin-${Date.now()}`,
      name: newAdmin.name,
      email: newAdmin.email,
      role: newAdmin.role,
      createdAt: new Date().toISOString().split('T')[0]
    };
    onUpdateAdminAccounts([...adminAccounts, account]);
    setNewAdmin({ name: '', email: '', role: 'Store Manager' });
    alert(`Authorized Credentials issued for ${account.name} (${account.role}).`);
  };

  // Filter products for the control list table
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(invSearchQuery.toLowerCase()) || 
                          p.brand.toLowerCase().includes(invSearchQuery.toLowerCase()) ||
                          p.id.toLowerCase().includes(invSearchQuery.toLowerCase());
    const matchesCategory = invCategoryFilter === 'All' || p.category.toLowerCase() === invCategoryFilter.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="bg-[#050608] min-h-screen text-slate-100">
      <div className="w-full max-w-container-max mx-auto px-gutter py-lg">
        
        {/* Main layout container with sidebar and content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg items-start">
          
          {/* Sidebar controls (Span 3) */}
          <div className="lg:col-span-3 bg-[#111318] rounded-2xl border border-white/5 p-md space-y-md shadow-sm">
            
            <div className="flex items-center gap-sm pb-md border-b border-white/5">
              <div className="w-10 h-10 bg-secondary text-black rounded-full flex items-center justify-center font-bold text-lg shadow-inner">
                {currentAdmin.name.substring(0, 2).toUpperCase()}
              </div>
              <div>
                <h3 className="font-bold text-white text-sm">{currentAdmin.name}</h3>
                <p className="text-[10px] text-secondary font-bold uppercase tracking-wider">{currentAdmin.role}</p>
              </div>
            </div>

            {/* Sidebar navigation list */}
            <nav className="space-y-sm">
              <button
                onClick={() => setSelectedTab('overview')}
                className={`w-full flex items-center justify-between px-md py-3 rounded-lg text-xs font-bold transition-all ${
                  selectedTab === 'overview' 
                    ? 'bg-secondary text-black shadow' 
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-xs">
                  <BarChart3 className="w-4 h-4" />
                  <span>Overview Dashboard</span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
              </button>

              <button
                onClick={() => setSelectedTab('inventory')}
                className={`w-full flex items-center justify-between px-md py-3 rounded-lg text-xs font-bold transition-all ${
                  selectedTab === 'inventory' 
                    ? 'bg-secondary text-black shadow' 
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-xs">
                  <Database className="w-4 h-4" />
                  <span>Stock &amp; Inventory</span>
                </div>
                <span className="bg-error text-white text-[10px] px-2 py-0.5 rounded-full font-bold">
                  {computedAlerts.length}
                </span>
              </button>

              <button
                onClick={() => setSelectedTab('categories')}
                className={`w-full flex items-center justify-between px-md py-3 rounded-lg text-xs font-bold transition-all ${
                  selectedTab === 'categories' 
                    ? 'bg-secondary text-black shadow' 
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-xs">
                  <ListCollapse className="w-4 h-4" />
                  <span>Categories Control</span>
                </div>
                <span className="bg-white/10 text-slate-200 text-[10px] px-2 py-0.5 rounded-full font-bold">
                  {categories.length}
                </span>
              </button>

              <button
                onClick={() => setSelectedTab('orders')}
                className={`w-full flex items-center justify-between px-md py-3 rounded-lg text-xs font-bold transition-all ${
                  selectedTab === 'orders' 
                    ? 'bg-secondary text-black shadow' 
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-xs">
                  <ShoppingCart className="w-4 h-4" />
                  <span>Contractor Orders</span>
                </div>
                <span className="bg-white/10 text-slate-200 text-[10px] px-2 py-0.5 rounded-full font-bold">
                  {activeOrdersCount}
                </span>
              </button>

              <button
                onClick={() => setSelectedTab('settings')}
                className={`w-full flex items-center justify-between px-md py-3 rounded-lg text-xs font-bold transition-all ${
                  selectedTab === 'settings' 
                    ? 'bg-secondary text-black shadow' 
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-xs">
                  <Settings className="w-4 h-4" />
                  <span>System Settings</span>
                </div>
                <Key className="w-3.5 h-3.5 opacity-60" />
              </button>
            </nav>

            <div className="pt-md border-t border-white/5 space-y-sm">
              <div className="px-md py-2 bg-white/5 rounded-xl text-center">
                <span className="text-[10px] text-slate-400 block">Logged in as</span>
                <span className="font-bold text-white text-xs block truncate">{currentAdmin.email}</span>
              </div>
              
              <button 
                onClick={() => {
                  alert('Terminating merchant session. Returning to storefront.');
                  window.location.reload();
                }}
                className="w-full flex items-center gap-xs px-md py-2.5 rounded-lg text-xs font-medium text-error hover:bg-red-950/20 transition-colors mt-lg text-left"
              >
                <LogOut className="w-4 h-4" />
                <span>Return Storefront</span>
              </button>
            </div>
          </div>

          {/* Main Dashboard Panel (Span 9) */}
          <div className="lg:col-span-9 space-y-lg">
            
            {/* Header info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-md pb-4 border-b border-white/5">
              <div>
                <h1 className="font-display-lg text-headline-md sm:text-headline-lg font-bold text-white">
                  {selectedTab === 'overview' && 'Sales & Fulfillment Overview'}
                  {selectedTab === 'inventory' && 'Universal Stock Registry'}
                  {selectedTab === 'categories' && 'Dynamic Categories Engine'}
                  {selectedTab === 'orders' && 'Order Freight Dispatch'}
                  {selectedTab === 'settings' && 'Contact & System Settings'}
                </h1>
                <p className="text-slate-400 text-sm">Active Admin Session: <span className="text-secondary font-bold">{currentAdmin.name}</span>. Real-time updates verified with Kathmandu Central Depot.</p>
              </div>

              <div className="flex gap-sm">
                <button 
                  onClick={() => {
                    alert('Synchronizing local memory cache with persistent LocalStorage database...');
                  }}
                  className="px-4 py-2 bg-white/5 text-slate-200 border border-white/10 text-xs font-bold rounded-lg hover:bg-white/10 transition-colors shadow-sm flex items-center gap-xs cursor-pointer"
                >
                  <RefreshCcw className="w-3.5 h-3.5" /> Force ERP Sync
                </button>
              </div>
            </div>

            {/* KPI Cards row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-md">
              {/* Card 1: Today's sales */}
              <div className="bg-[#111318] p-md rounded-2xl border border-white/5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Orders Volume</span>
                  <div className="w-8 h-8 rounded-full bg-green-950/30 text-green-400 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <h3 className="font-display-lg text-headline-sm font-bold text-white">NPR {totalSalesVolume.toLocaleString()}</h3>
                  <p className="text-[10px] text-green-400 font-bold mt-1">▲ Verified orders registry</p>
                </div>
              </div>

              {/* Card 2: Active orders */}
              <div className="bg-[#111318] p-md rounded-2xl border border-white/5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Shipments</span>
                  <div className="w-8 h-8 rounded-full bg-blue-950/30 text-blue-400 flex items-center justify-center">
                    <ShoppingCart className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <h3 className="font-display-lg text-headline-sm font-bold text-white">{activeOrdersCount} processing</h3>
                  <p className="text-[10px] text-slate-400 font-medium mt-1">Pending freight dispatch</p>
                </div>
              </div>

              {/* Card 3: Stock alerts */}
              <div className="bg-[#111318] p-md rounded-2xl border border-white/5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Critical Alerts</span>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${criticalStockCount > 0 ? 'bg-red-950/30 text-red-400' : 'bg-green-950/30 text-green-400'}`}>
                    <AlertCircle className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <h3 className="font-display-lg text-headline-sm font-bold text-white">{computedAlerts.length} items low</h3>
                  <p className="text-[10px] text-error font-bold mt-1">Requires restock command</p>
                </div>
              </div>

              {/* Card 4: Experience Years */}
              <div className="bg-[#111318] p-md rounded-2xl border border-white/5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Brand Experience</span>
                  <div className="w-8 h-8 rounded-full bg-amber-950/30 text-amber-400 flex items-center justify-center">
                    <Award className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <h3 className="font-display-lg text-headline-sm font-bold text-white">{storeSettings.experienceYears} Years</h3>
                  <p className="text-[10px] text-amber-400 font-bold mt-1">Dynamic site parameters</p>
                </div>
              </div>
            </div>

            {/* 1. Overview Tab content */}
            {selectedTab === 'overview' && (
              <div className="space-y-lg">
                {/* SVG Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg">
                  <div className="lg:col-span-7 bg-[#111318] p-md sm:p-lg rounded-2xl border border-white/5 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-white text-sm">Revenue Trends (Weekly Analysis)</h4>
                        <p className="text-[10px] text-slate-400">Nepal Fiscal Year 2026 Q2</p>
                      </div>
                      <span className="bg-green-950/40 text-green-400 border border-green-500/20 text-[10px] px-2 py-0.5 rounded font-bold uppercase">
                        STABLE GROWTH
                      </span>
                    </div>

                    <div className="h-64 relative bg-[#050608] rounded-xl border border-white/5 p-sm flex items-end">
                      <svg viewBox="0 0 500 200" className="w-full h-full overflow-visible">
                        <line x1="0" y1="40" x2="500" y2="40" stroke="#1e293b" strokeWidth="1" strokeDasharray="4" />
                        <line x1="0" y1="100" x2="500" y2="100" stroke="#1e293b" strokeWidth="1" strokeDasharray="4" />
                        <line x1="0" y1="160" x2="500" y2="160" stroke="#1e293b" strokeWidth="1" strokeDasharray="4" />
                        <path d="M 10 180 L 10 140 L 110 130 L 210 90 L 310 100 L 410 50 L 490 30 L 490 180 Z" fill="rgba(212, 175, 55, 0.08)" />
                        <path d="M 10 140 L 110 130 L 210 90 L 310 100 L 410 50 L 490 30" fill="none" stroke="#D4AF37" strokeWidth="3" strokeLinecap="round" />
                        <circle cx="10" cy="140" r="5" fill="#D4AF37" stroke="#000000" strokeWidth="2" />
                        <circle cx="110" cy="130" r="5" fill="#D4AF37" stroke="#000000" strokeWidth="2" />
                        <circle cx="210" cy="90" r="5" fill="#ff8928" stroke="#000000" strokeWidth="2" />
                        <circle cx="310" cy="100" r="5" fill="#D4AF37" stroke="#000000" strokeWidth="2" />
                        <circle cx="410" cy="50" r="5" fill="#D4AF37" stroke="#000000" strokeWidth="2" />
                        <circle cx="490" cy="30" r="6" fill="#ff8928" stroke="#000000" strokeWidth="3" />
                        <text x="10" y="195" fill="#94a3b8" fontSize="10" textAnchor="middle">W1</text>
                        <text x="110" y="195" fill="#94a3b8" fontSize="10" textAnchor="middle">W2</text>
                        <text x="210" y="195" fill="#94a3b8" fontSize="10" textAnchor="middle">W3</text>
                        <text x="310" y="195" fill="#94a3b8" fontSize="10" textAnchor="middle">W4</text>
                        <text x="410" y="195" fill="#94a3b8" fontSize="10" textAnchor="middle">W5</text>
                        <text x="490" y="195" fill="#94a3b8" fontSize="10" textAnchor="middle">W6</text>
                      </svg>
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-[#111318] p-md sm:p-lg rounded-2xl border border-white/5 shadow-sm space-y-4 flex flex-col justify-between">
                    <div>
                      <h4 className="font-bold text-white text-sm">Dynamic Categories Presence</h4>
                      <p className="text-[10px] text-slate-400">Total volume representation</p>
                    </div>

                    <div className="space-y-sm">
                      {categories.map((cat, i) => {
                        const count = products.filter(p => p.category.toLowerCase() === cat.toLowerCase()).length;
                        const percentage = products.length ? Math.round((count / products.length) * 100) : 0;
                        return (
                          <div key={cat} className="space-y-1">
                            <div className="flex justify-between text-xs font-semibold">
                              <span className="text-slate-300">{cat}</span>
                              <span className="text-secondary">{count} items ({percentage}%)</span>
                            </div>
                            <div className="w-full bg-[#050608] h-2 rounded-full overflow-hidden">
                              <div className="bg-secondary h-full" style={{ width: `${percentage}%` }}></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Low Stock Alerts Summary */}
                <div className="bg-[#111318] p-md rounded-2xl border border-white/5 shadow-sm space-y-md">
                  <h4 className="font-bold text-white text-sm flex items-center gap-xs">
                    <AlertCircle className="text-error w-4 h-4" /> Live Warehouse Stock Alerts (Computed)
                  </h4>
                  {computedAlerts.length === 0 ? (
                    <div className="p-md text-center text-slate-400 bg-[#050608] rounded-xl text-xs">
                      ✔ All products stock levels are completely healthy! No immediate restocks required.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm">
                      {computedAlerts.slice(0, 6).map((a) => (
                        <div key={a.id} className="p-md border border-white/5 rounded-xl bg-[#050608] flex items-center justify-between">
                          <div>
                            <h5 className="font-bold text-white text-xs">{a.name}</h5>
                            <p className="text-[10px] text-slate-400 mt-1">In Stock: <span className="font-bold text-error">{a.inStock}</span> / Min: {a.threshold}</p>
                          </div>
                          <button 
                            onClick={() => handleRestockProduct(a.id, 100)}
                            className="px-2.5 py-1 bg-secondary text-black text-[10px] font-bold rounded hover:bg-[#A67C00] shadow-sm flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" /> Restock 100
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 2. Stock & Inventory Control Tab content */}
            {selectedTab === 'inventory' && (
              <div className="bg-[#111318] p-md rounded-2xl border border-white/5 shadow-sm space-y-md">
                
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-md">
                  <h3 className="font-bold text-white text-base">Store Products Master Registry</h3>
                  <button 
                    onClick={() => {
                      setEditingProduct(null);
                      setShowAddForm(!showAddForm);
                    }}
                    className="px-4 py-2 bg-secondary text-black text-xs font-bold rounded-lg hover:bg-[#A67C00] flex items-center gap-1 cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4" /> Add New Product Form
                  </button>
                </div>

                {/* Inline Add Product Form */}
                {showAddForm && (
                  <form onSubmit={handleCreateProductSubmit} className="bg-[#050608] p-md rounded-xl border border-white/10 space-y-md">
                    <div className="flex justify-between items-center border-b border-white/5 pb-2">
                      <h4 className="font-bold text-secondary text-sm">Add New Product Details</h4>
                      <button type="button" onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-white">
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-md">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Product Name *</label>
                        <input 
                          type="text" 
                          required
                          value={newProduct.name}
                          onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                          placeholder="e.g. Bosch Professional Angle Grinder" 
                          className="w-full bg-[#111318] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Category *</label>
                        <select 
                          value={newProduct.category}
                          onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                          className="w-full bg-[#111318] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                        >
                          {categories.map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Brand Name *</label>
                        <input 
                          type="text" 
                          value={newProduct.brand}
                          onChange={(e) => setNewProduct({...newProduct, brand: e.target.value})}
                          placeholder="e.g. Bosch, Makita" 
                          className="w-full bg-[#111318] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Price (NPR) *</label>
                        <input 
                          type="number" 
                          required
                          value={newProduct.price || ''}
                          onChange={(e) => setNewProduct({...newProduct, price: Number(e.target.value)})}
                          placeholder="NPR 7500" 
                          className="w-full bg-[#111318] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Original Price (Strikeout Option)</label>
                        <input 
                          type="number" 
                          value={newProduct.originalPrice || ''}
                          onChange={(e) => setNewProduct({...newProduct, originalPrice: e.target.value ? Number(e.target.value) : undefined})}
                          placeholder="NPR 9500" 
                          className="w-full bg-[#111318] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Initial Stock Level *</label>
                        <input 
                          type="number" 
                          value={newProduct.stock}
                          onChange={(e) => setNewProduct({...newProduct, stock: Number(e.target.value)})}
                          className="w-full bg-[#111318] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Product Photo URL</label>
                        <input 
                          type="text" 
                          value={newProduct.image}
                          onChange={(e) => setNewProduct({...newProduct, image: e.target.value})}
                          placeholder="https://..." 
                          className="w-full bg-[#111318] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Warehouse Location Code</label>
                        <input 
                          type="text" 
                          value={newProduct.warehouse}
                          onChange={(e) => setNewProduct({...newProduct, warehouse: e.target.value})}
                          placeholder="e.g. TRIPURESHWOR CENTRAL DEPOT" 
                          className="w-full bg-[#111318] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Detailed Description</label>
                        <textarea 
                          value={newProduct.description}
                          onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                          placeholder="Enter product specification specs and warranty details..." 
                          rows={2}
                          className="w-full bg-[#111318] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                        ></textarea>
                      </div>
                    </div>

                    <div className="flex justify-end gap-sm pt-2">
                      <button 
                        type="button" 
                        onClick={() => setShowAddForm(false)}
                        className="px-4 py-2 bg-white/5 hover:bg-white/10 text-xs font-semibold rounded-lg text-slate-300"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit" 
                        className="px-5 py-2 bg-secondary hover:bg-[#A67C00] text-black font-bold text-xs rounded-lg flex items-center gap-1 cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" /> Save to Catalog
                      </button>
                    </div>
                  </form>
                )}

                {/* Inline Edit Product Form */}
                {editingProduct && (
                  <form onSubmit={handleEditProductSubmit} className="bg-amber-950/20 p-md rounded-xl border border-secondary/30 space-y-md">
                    <div className="flex justify-between items-center border-b border-white/5 pb-2">
                      <h4 className="font-bold text-secondary text-sm">Editing SKU: {editingProduct.id}</h4>
                      <button type="button" onClick={() => setEditingProduct(null)} className="text-slate-400 hover:text-white">
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-md">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Product Name *</label>
                        <input 
                          type="text" 
                          required
                          value={editingProduct.name}
                          onChange={(e) => setEditingProduct({...editingProduct, name: e.target.value})}
                          className="w-full bg-[#111318] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Category *</label>
                        <select 
                          value={editingProduct.category}
                          onChange={(e) => setEditingProduct({...editingProduct, category: e.target.value})}
                          className="w-full bg-[#111318] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                        >
                          {categories.map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Brand Name *</label>
                        <input 
                          type="text" 
                          value={editingProduct.brand}
                          onChange={(e) => setEditingProduct({...editingProduct, brand: e.target.value})}
                          className="w-full bg-[#111318] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Price (NPR) *</label>
                        <input 
                          type="number" 
                          required
                          value={editingProduct.price}
                          onChange={(e) => setEditingProduct({...editingProduct, price: Number(e.target.value)})}
                          className="w-full bg-[#111318] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Original Price (NPR)</label>
                        <input 
                          type="number" 
                          value={editingProduct.originalPrice || ''}
                          onChange={(e) => setEditingProduct({...editingProduct, originalPrice: e.target.value ? Number(e.target.value) : undefined})}
                          className="w-full bg-[#111318] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Current Stock Level *</label>
                        <input 
                          type="number" 
                          value={editingProduct.stock || 0}
                          onChange={(e) => setEditingProduct({...editingProduct, stock: Number(e.target.value)})}
                          className="w-full bg-[#111318] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Product Photo URL</label>
                        <input 
                          type="text" 
                          value={editingProduct.image}
                          onChange={(e) => setEditingProduct({...editingProduct, image: e.target.value})}
                          className="w-full bg-[#111318] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Warehouse Depot Location</label>
                        <input 
                          type="text" 
                          value={editingProduct.warehouse || ''}
                          onChange={(e) => setEditingProduct({...editingProduct, warehouse: e.target.value})}
                          className="w-full bg-[#111318] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Specs &amp; Descriptions</label>
                        <textarea 
                          value={editingProduct.description || ''}
                          onChange={(e) => setEditingProduct({...editingProduct, description: e.target.value})}
                          rows={2}
                          className="w-full bg-[#111318] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                        ></textarea>
                      </div>
                    </div>

                    <div className="flex justify-end gap-sm pt-2">
                      <button 
                        type="button" 
                        onClick={() => setEditingProduct(null)}
                        className="px-4 py-2 bg-white/5 hover:bg-white/10 text-xs font-semibold rounded-lg text-slate-300"
                      >
                        Discard
                      </button>
                      <button 
                        type="submit" 
                        className="px-5 py-2 bg-secondary hover:bg-[#A67C00] text-black font-bold text-xs rounded-lg flex items-center gap-1 cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" /> Save Changes
                      </button>
                    </div>
                  </form>
                )}

                {/* Filter and Search Bar */}
                <div className="flex flex-col sm:flex-row gap-sm bg-[#050608] p-sm rounded-xl border border-white/5">
                  <div className="flex-grow relative">
                    <input 
                      type="text" 
                      value={invSearchQuery}
                      onChange={(e) => setInvSearchQuery(e.target.value)}
                      placeholder="Search by SKU, Product name, or brand..." 
                      className="w-full bg-[#111318] text-xs text-white pl-8 pr-3 py-2 border border-white/10 rounded focus:outline-none focus:border-secondary"
                    />
                    <Database className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  </div>

                  <div className="w-full sm:w-48">
                    <select 
                      value={invCategoryFilter}
                      onChange={(e) => setInvCategoryFilter(e.target.value)}
                      className="w-full bg-[#111318] text-xs text-white border border-white/10 rounded px-3 py-2 focus:outline-none focus:border-secondary"
                    >
                      <option value="All">All Categories</option>
                      {categories.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Products Registry Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-[#050608] text-slate-300 border-b border-white/5">
                        <th className="p-sm">Product SKU / Info</th>
                        <th className="p-sm">Category &amp; Brand</th>
                        <th className="p-sm">Pricing (NPR)</th>
                        <th className="p-sm text-center">In Stock Level</th>
                        <th className="p-sm">Depot</th>
                        <th className="p-sm text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredProducts.map(p => {
                        const isLow = (p.stock || 0) < lowStockThreshold;
                        return (
                          <tr key={p.id} className="hover:bg-white/5">
                            <td className="p-sm">
                              <div className="flex items-center gap-sm">
                                <img src={p.image} alt="" className="w-10 h-10 object-contain bg-black rounded p-1 border border-white/10 flex-shrink-0" />
                                <div>
                                  <span className="font-bold text-white block truncate max-w-xs">{p.name}</span>
                                  <span className="text-[10px] text-slate-500 font-mono block uppercase">{p.id}</span>
                                </div>
                              </div>
                            </td>
                            <td className="p-sm">
                              <span className="bg-white/5 text-slate-300 px-2 py-0.5 rounded text-[10px] font-bold inline-block mr-1">{p.category}</span>
                              <span className="text-secondary text-[10px] font-bold block mt-1">{p.brand}</span>
                            </td>
                            <td className="p-sm">
                              <span className="font-bold text-white block">NPR {p.price.toLocaleString()}</span>
                              {p.originalPrice && <span className="text-[10px] text-slate-500 line-through">NPR {p.originalPrice.toLocaleString()}</span>}
                            </td>
                            <td className="p-sm text-center">
                              <span className={`inline-block px-2.5 py-1 rounded font-bold font-mono text-xs ${
                                isLow ? 'bg-red-950/40 text-red-400 border border-red-500/30' : 'bg-green-950/40 text-green-400 border border-green-500/20'
                              }`}>
                                {p.stock || 0} Units
                              </span>
                            </td>
                            <td className="p-sm font-semibold text-slate-400 uppercase text-[10px]">{p.warehouse || 'KTM DEPOT'}</td>
                            <td className="p-sm text-right">
                              <div className="flex items-center justify-end gap-sm">
                                <button 
                                  onClick={() => {
                                    setEditingProduct(p);
                                    setShowAddForm(false);
                                    window.scrollTo({ top: 300, behavior: 'smooth' });
                                  }}
                                  className="p-1.5 bg-white/5 hover:bg-secondary hover:text-black rounded transition-all cursor-pointer"
                                  title="Edit fully"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                                <button 
                                  onClick={() => handleRestockProduct(p.id, 50)}
                                  className="p-1.5 bg-green-950/20 hover:bg-green-500 hover:text-black text-green-400 rounded transition-all cursor-pointer"
                                  title="Quick Restock +50"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                                <button 
                                  onClick={() => handleDeleteProduct(p.id)}
                                  className="p-1.5 bg-red-950/20 hover:bg-red-500 hover:text-white text-red-400 rounded transition-all cursor-pointer"
                                  title="Delete Product"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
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
            )}

            {/* 3. Categories Control Tab content */}
            {selectedTab === 'categories' && (
              <div className="bg-[#111318] p-md rounded-2xl border border-white/5 shadow-sm space-y-md">
                
                <h3 className="font-bold text-white text-base">Modify &amp; Setup Store Categories</h3>
                <p className="text-xs text-slate-400">Renaming categories automatically updates all product categorizations down the line to ensure system consistency.</p>

                {/* Create Category form */}
                <form onSubmit={handleAddCategory} className="flex gap-sm bg-[#050608] p-sm rounded-xl border border-white/5 items-center">
                  <input 
                    type="text" 
                    required
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="Enter new category label (e.g. Adhesives, Safety)..." 
                    className="flex-grow bg-[#111318] text-xs text-white px-3 py-2.5 border border-white/10 rounded focus:outline-none focus:border-secondary"
                  />
                  <button 
                    type="submit" 
                    className="px-5 py-2.5 bg-secondary text-black font-bold text-xs rounded hover:bg-[#A67C00] flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" /> Add Category
                  </button>
                </form>

                {/* Category Editing Workspace */}
                {editingCategory && (
                  <div className="p-md bg-amber-950/20 rounded-xl border border-secondary/30 space-y-sm">
                    <h4 className="font-bold text-white text-xs">Renaming category: "{editingCategory.oldName}"</h4>
                    <div className="flex gap-sm">
                      <input 
                        type="text" 
                        value={editingCategory.currentName}
                        onChange={(e) => setEditingCategory({...editingCategory, currentName: e.target.value})}
                        className="flex-grow bg-[#111318] text-xs text-white px-3 py-2 border border-white/10 rounded focus:outline-none focus:border-secondary"
                      />
                      <button 
                        onClick={() => handleRenameCategory(editingCategory.index)}
                        className="px-4 py-2 bg-secondary text-black text-xs font-bold rounded hover:bg-[#A67C00]"
                      >
                        Apply Cascaded Rename
                      </button>
                      <button 
                        onClick={() => setEditingCategory(null)}
                        className="px-4 py-2 bg-white/10 text-xs font-semibold rounded text-slate-300"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Categories List table */}
                <div className="space-y-sm">
                  {categories.map((cat, index) => {
                    const linkedItemsCount = products.filter(p => p.category.toLowerCase() === cat.toLowerCase()).length;
                    return (
                      <div key={cat} className="flex items-center justify-between p-md border border-white/5 rounded-xl bg-[#050608]">
                        <div>
                          <span className="font-bold text-white text-sm block">{cat}</span>
                          <span className="text-slate-400 text-[10px] block mt-0.5">{linkedItemsCount} active products in this category</span>
                        </div>

                        <div className="flex items-center gap-sm">
                          <button 
                            onClick={() => setEditingCategory({ index, oldName: cat, currentName: cat })}
                            className="px-3 py-1 bg-white/5 border border-white/10 text-xs text-slate-300 rounded font-bold hover:bg-secondary hover:text-black transition-colors cursor-pointer"
                          >
                            Rename Category
                          </button>
                          <button 
                            onClick={() => handleDeleteCategory(cat)}
                            className="p-1.5 bg-red-950/20 hover:bg-red-500 hover:text-white text-red-400 rounded transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            )}

            {/* 4. Orders Tab list */}
            {selectedTab === 'orders' && (
              <div className="bg-[#111318] p-md rounded-2xl border border-white/5 shadow-sm space-y-md">
                <h4 className="font-bold text-white text-base">Authorized Carrier Shipments</h4>
                <div className="space-y-sm">
                  {orders.map((o) => (
                    <div 
                      key={o.id}
                      className="p-md border border-white/5 bg-[#050608] rounded-xl space-y-md hover:border-secondary transition-all"
                    >
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-sm">
                        <div>
                          <span className="font-bold text-secondary text-xs block">{o.id}</span>
                          <h4 className="font-bold text-white text-sm mt-0.5">{o.customerName}</h4>
                        </div>
                        <span className={`px-3 py-1 rounded text-xs font-bold uppercase ${
                          o.status === 'Delivered' ? 'bg-green-950/40 text-green-400 border border-green-500/20' :
                          o.status === 'Shipped' ? 'bg-blue-950/40 text-blue-400 border border-blue-500/20' :
                          o.status === 'Packed' ? 'bg-orange-950/40 text-orange-400 border border-orange-500/20' :
                          'bg-yellow-950/40 text-yellow-400 border border-yellow-500/20'
                        }`}>
                          Fulfillment: {o.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-md text-xs text-slate-400 pt-md border-t border-white/5">
                        <div className="flex items-center gap-xs">
                          <Truck className="w-4 h-4 text-outline" />
                          <span>Dispatch Point: Kathmandu Central Hub</span>
                        </div>
                        <div className="flex items-center gap-xs">
                          <PackageCheck className="w-4 h-4 text-outline" />
                          <span>Aggregate value: NPR {o.amount.toLocaleString()}</span>
                        </div>
                        {o.status !== 'Delivered' ? (
                          <button 
                            onClick={() => handleNextStatus(o.id)}
                            className="bg-secondary text-black py-1.5 rounded font-bold text-[10px] hover:bg-[#A67C00] transition-colors w-full sm:w-auto px-4 cursor-pointer"
                          >
                            Mark Next Dispatch Stage
                          </button>
                        ) : (
                          <div className="text-green-400 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4" /> Delivered to contractor site
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. System Settings & Contact Info Tab content */}
            {selectedTab === 'settings' && (
              <div className="space-y-lg">
                
                {/* Contact, Location & Experience Form */}
                <div className="bg-[#111318] p-md sm:p-lg rounded-2xl border border-white/5 shadow-sm space-y-md">
                  <div className="flex items-center gap-2 border-b border-white/5 pb-2">
                    <Settings className="text-secondary w-5 h-5" />
                    <h3 className="font-bold text-white text-base">Contact, Location &amp; Metadata Controls</h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Brand Corporate Name</label>
                      <input 
                        type="text"
                        value={storeSettings.brandName}
                        onChange={(e) => onUpdateStoreSettings({ ...storeSettings, brandName: e.target.value })}
                        className="w-full bg-[#050608] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Brand Tagline</label>
                      <input 
                        type="text"
                        value={storeSettings.tagline}
                        onChange={(e) => onUpdateStoreSettings({ ...storeSettings, tagline: e.target.value })}
                        className="w-full bg-[#050608] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Official Telephone</label>
                      <input 
                        type="text"
                        value={storeSettings.phone}
                        onChange={(e) => onUpdateStoreSettings({ ...storeSettings, phone: e.target.value })}
                        className="w-full bg-[#050608] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">WhatsApp Mobile Number</label>
                      <input 
                        type="text"
                        value={storeSettings.whatsappNumber}
                        onChange={(e) => {
                          const num = e.target.value;
                          onUpdateStoreSettings({ 
                            ...storeSettings, 
                            whatsappNumber: num,
                            whatsapp: `https://wa.me/${num}` 
                          });
                        }}
                        className="w-full bg-[#050608] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Corporate Email Address</label>
                      <input 
                        type="email"
                        value={storeSettings.email}
                        onChange={(e) => onUpdateStoreSettings({ ...storeSettings, email: e.target.value })}
                        className="w-full bg-[#050608] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Years of Engineering Experience (Metric)</label>
                      <input 
                        type="number"
                        value={storeSettings.experienceYears}
                        onChange={(e) => onUpdateStoreSettings({ ...storeSettings, experienceYears: Number(e.target.value) })}
                        className="w-full bg-[#050608] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Physical Location / Address</label>
                      <input 
                        type="text"
                        value={storeSettings.address}
                        onChange={(e) => onUpdateStoreSettings({ ...storeSettings, address: e.target.value })}
                        className="w-full bg-[#050608] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Google Maps Search Query URL</label>
                      <input 
                        type="text"
                        value={storeSettings.mapsQuery}
                        onChange={(e) => onUpdateStoreSettings({ ...storeSettings, mapsQuery: e.target.value })}
                        className="w-full bg-[#050608] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary"
                        placeholder="Tripureshwor Kathmandu Jayswal Hardware"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <button 
                      type="button" 
                      onClick={() => alert("Settings successfully committed and synchronized across storefront pages!")}
                      className="px-4 py-2 bg-secondary hover:bg-[#A67C00] text-black font-bold text-xs rounded-lg cursor-pointer"
                    >
                      Commit &amp; Synchronize Settings
                    </button>
                  </div>
                </div>

                {/* Administrators and switching registry */}
                <div className="bg-[#111318] p-md sm:p-lg rounded-2xl border border-white/5 shadow-sm space-y-md">
                  <div className="flex items-center gap-2 border-b border-white/5 pb-2">
                    <Users className="text-secondary w-5 h-5" />
                    <h3 className="font-bold text-white text-base">Administrative Accounts Credentials</h3>
                  </div>

                  <p className="text-xs text-slate-400">Configure corporate admin operators and toggle active operator context sessions below.</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-lg pt-2">
                    
                    {/* Switch session and operator registry list */}
                    <div className="space-y-sm">
                      <label className="block text-[10px] uppercase font-bold text-slate-400">Active Operator Session</label>
                      <select 
                        value={currentAdmin.id}
                        onChange={(e) => {
                          const target = adminAccounts.find(a => a.id === e.target.value);
                          if (target) onSetCurrentAdmin(target);
                        }}
                        className="w-full bg-[#050608] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-secondary mb-md"
                      >
                        {adminAccounts.map(account => (
                          <option key={account.id} value={account.id}>{account.name} ({account.role})</option>
                        ))}
                      </select>

                      <div className="space-y-xs">
                        <span className="block text-[10px] uppercase font-bold text-slate-400">Credentials Registry</span>
                        <div className="divide-y divide-white/5 border border-white/5 rounded-xl bg-[#050608] p-sm space-y-2">
                          {adminAccounts.map(acc => (
                            <div key={acc.id} className="flex items-center justify-between text-xs pt-2 first:pt-0">
                              <div>
                                <span className="font-bold text-white block">{acc.name}</span>
                                <span className="text-[10px] text-slate-400 block">{acc.email}</span>
                              </div>
                              <span className="bg-white/5 text-slate-300 px-2 py-0.5 rounded text-[9px] font-bold">{acc.role}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Create new Administrator Account form */}
                    <form onSubmit={handleCreateAdminSubmit} className="p-md rounded-xl bg-[#050608] border border-white/5 space-y-md">
                      <h4 className="font-bold text-white text-xs flex items-center gap-1">
                        <UserPlus className="w-4 h-4 text-secondary" /> Authorize Admin Credentials
                      </h4>

                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Full Operator Name</label>
                        <input 
                          type="text"
                          required
                          value={newAdmin.name}
                          onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })}
                          placeholder="e.g. Shyam Jayswal"
                          className="w-full bg-[#111318] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Authorized Email</label>
                        <input 
                          type="email"
                          required
                          value={newAdmin.email}
                          onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                          placeholder="s.jayswal@jayswal.com"
                          className="w-full bg-[#111318] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Operational Role</label>
                        <select 
                          value={newAdmin.role}
                          onChange={(e) => setNewAdmin({ ...newAdmin, role: e.target.value })}
                          className="w-full bg-[#111318] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none"
                        >
                          <option value="Super Admin">Super Admin</option>
                          <option value="Store Manager">Store Manager</option>
                          <option value="Inventory Specialist">Inventory Specialist</option>
                          <option value="Logistics Coordinator">Logistics Coordinator</option>
                        </select>
                      </div>

                      <button 
                        type="submit"
                        className="w-full py-2 bg-secondary hover:bg-[#A67C00] text-black font-bold text-xs rounded-lg flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Provision Credentials
                      </button>
                    </form>

                  </div>
                </div>

              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
