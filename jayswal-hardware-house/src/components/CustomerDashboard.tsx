import React, { useState, useEffect } from 'react';
import { User, MapPin, CreditCard, Heart, ShoppingBag, Bell, Award, Trash2, Download, Check, AlertCircle, Sparkles, RefreshCw, LogOut, CheckCircle } from 'lucide-react';
import { Product, Order, Customer, ScreenMode } from '../types';
import { apiClient } from '../lib/apiClient';

interface CustomerDashboardProps {
  customer: Customer;
  onUpdateCustomer: (updated: Customer) => void;
  onNavigate: (mode: ScreenMode, productId?: string) => void;
  onAddToCart: (product: Product) => void;
  onLogout: () => void;
}

export default function CustomerDashboard({
  customer,
  onUpdateCustomer,
  onNavigate,
  onAddToCart,
  onLogout
}: CustomerDashboardProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'addresses' | 'payments' | 'wishlist' | 'orders' | 'loyalty' | 'notifications'>('orders');
  const [profile, setProfile] = useState<Customer>(customer);
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Address Editing state
  const [shippingAddress, setShippingAddress] = useState(customer.shippingAddress || { street: '', city: '', state: '', zip: '' });
  const [billingAddress, setBillingAddress] = useState(customer.billingAddress || { street: '', city: '', state: '', zip: '' });

  // Payment states
  const [paymentMethods, setPaymentMethods] = useState<any[]>(customer.savedPaymentMethods || [
    { id: 'pay-1', type: 'eSewa Profile', details: '984*****67', cardHolder: customer.name },
    { id: 'pay-2', type: 'Visa Business', details: '**** **** **** 8912', cardHolder: customer.name }
  ]);
  const [newPayType, setNewPayType] = useState('eSewa');
  const [newPayDetails, setNewPayDetails] = useState('');

  // Fetch orders, wishlist and notifications on mount
  useEffect(() => {
    fetchDashboardData();
  }, [customer.id]);

  const fetchDashboardData = async () => {
    try {
      const [personalOrders, personalWishlist, userNotifications] = await Promise.all([
        apiClient.getCustomerOrders(),
        apiClient.getWishlist(),
        apiClient.getCustomerNotifications()
      ]);
      setOrders(personalOrders);
      setWishlist(personalWishlist);
      setNotifications(userNotifications);
    } catch (err) {
      console.error('Failed to load dashboard metrics', err);
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage(null);
    try {
      const updated = await apiClient.updateCustomerProfile({
        name: profile.name,
        phone: profile.phone,
        address: profile.address,
        shippingAddress,
        billingAddress,
        savedPaymentMethods: paymentMethods
      });
      onUpdateCustomer(updated);
      setProfile(updated);
      setMessage({ text: 'Contractor profile updated successfully!', type: 'success' });
    } catch (err: any) {
      setMessage({ text: err.message || 'Failed to save changes.', type: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm('CRITICAL: Are you absolutely sure you want to permanently deactivate and delete your contractor profile? This action is irreversible and you will lose all rewards points.')) {
      try {
        await apiClient.deleteCustomerProfile();
        onLogout();
      } catch (err: any) {
        alert(err.message || 'Deactivation failed.');
      }
    }
  };

  const handleAddPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPayDetails) return;
    const newMethod = {
      id: `pay-${Date.now()}`,
      type: newPayType === 'eSewa' ? 'eSewa Profile' : newPayType === 'Khalti' ? 'Khalti Wallet' : 'Visa/Mastercard',
      details: newPayDetails,
      cardHolder: profile.name
    };
    const updatedPay = [...paymentMethods, newMethod];
    setPaymentMethods(updatedPay);
    setNewPayDetails('');
    // Save to server
    apiClient.updateCustomerProfile({ savedPaymentMethods: updatedPay })
      .then(updated => onUpdateCustomer(updated));
  };

  const handleRemovePayment = (id: string) => {
    const updatedPay = paymentMethods.filter(p => p.id !== id);
    setPaymentMethods(updatedPay);
    apiClient.updateCustomerProfile({ savedPaymentMethods: updatedPay })
      .then(updated => onUpdateCustomer(updated));
  };

  const handleRemoveFromWishlist = async (productId: string) => {
    try {
      await apiClient.removeFromWishlist(productId);
      setWishlist(wishlist.filter(p => p.id !== productId));
    } catch (err) {
      console.error('Failed to update wishlist', err);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 text-slate-100 min-h-screen">
      
      {/* Dashboard Brand Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8 shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-tr from-[#D4AF37]/5 to-transparent"></div>
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-16 h-16 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-center text-[#D4AF37] shadow-inner font-extrabold text-2xl">
            {profile.name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-serif font-bold italic text-white tracking-wide">{profile.name}</h1>
              {profile.isVerified ? (
                <span className="flex items-center gap-0.5 px-2 py-0.5 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold text-[9px] uppercase tracking-widest rounded-full">
                  <Check className="w-2.5 h-2.5" /> Verified Contractor
                </span>
              ) : (
                <span className="px-2 py-0.5 bg-rose-500/15 border border-rose-500/30 text-rose-400 font-bold text-[9px] uppercase tracking-widest rounded-full">
                  Pending Verification
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-1">{profile.email} | Registered customer since {profile.createdAt}</p>
          </div>
        </div>

        {/* Loyalty Points Showcase */}
        <div className="flex gap-4 items-center bg-slate-950/80 border border-slate-800 p-4 rounded-xl relative z-10 w-full md:w-auto">
          <div className="w-10 h-10 bg-[#D4AF37]/10 border border-[#D4AF37]/30 flex items-center justify-center rounded-lg text-[#D4AF37]">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Jayswal Loyalty Points</div>
            <div className="text-xl font-mono font-bold text-white flex items-center gap-1.5">
              {profile.rewardPoints} <span className="text-xs text-[#D4AF37] font-bold">PTS</span>
            </div>
          </div>
          <div className="ml-auto text-[10px] text-slate-400 border-l border-slate-800 pl-4">
            <span className="text-[#D4AF37] font-bold">1 PTS</span> = 1 NPR rebate
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Navigation Sidebar */}
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-1 h-fit">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-3 pb-3 border-b border-slate-850 mb-3">
            Dashboard Menu
          </div>
          
          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'orders' 
                ? 'bg-slate-800 text-[#D4AF37] border-l-2 border-[#D4AF37]' 
                : 'text-slate-400 hover:bg-slate-850 hover:text-white'
            }`}
          >
            <ShoppingBag className="w-4 h-4" /> Order History ({orders.length})
          </button>

          <button
            onClick={() => setActiveTab('wishlist')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'wishlist' 
                ? 'bg-slate-800 text-[#D4AF37] border-l-2 border-[#D4AF37]' 
                : 'text-slate-400 hover:bg-slate-850 hover:text-white'
            }`}
          >
            <Heart className="w-4 h-4" /> Saved Wishlist ({wishlist.length})
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'profile' 
                ? 'bg-slate-800 text-[#D4AF37] border-l-2 border-[#D4AF37]' 
                : 'text-slate-400 hover:bg-slate-850 hover:text-white'
            }`}
          >
            <User className="w-4 h-4" /> Personal Information
          </button>

          <button
            onClick={() => setActiveTab('addresses')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'addresses' 
                ? 'bg-slate-800 text-[#D4AF37] border-l-2 border-[#D4AF37]' 
                : 'text-slate-400 hover:bg-slate-850 hover:text-white'
            }`}
          >
            <MapPin className="w-4 h-4" /> Shipping &amp; Billing
          </button>

          <button
            onClick={() => setActiveTab('payments')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'payments' 
                ? 'bg-slate-800 text-[#D4AF37] border-l-2 border-[#D4AF37]' 
                : 'text-slate-400 hover:bg-slate-850 hover:text-white'
            }`}
          >
            <CreditCard className="w-4 h-4" /> Payment Profiles
          </button>

          <button
            onClick={() => setActiveTab('notifications')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'notifications' 
                ? 'bg-slate-800 text-[#D4AF37] border-l-2 border-[#D4AF37]' 
                : 'text-slate-400 hover:bg-slate-850 hover:text-white'
            }`}
          >
            <Bell className="w-4 h-4" /> Alerts &amp; Logs ({notifications.length})
          </button>

          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all pt-6"
          >
            <LogOut className="w-4 h-4" /> Exit Session
          </button>
        </div>

        {/* Content Panel */}
        <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg min-h-[450px]">
          
          {/* Status feedback message */}
          {message && (
            <div className={`p-4 rounded-xl mb-6 flex items-start gap-3 border ${
              message.type === 'success' 
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
            }`}>
              {message.type === 'success' ? <CheckCircle className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
              <div className="text-xs font-semibold">{message.text}</div>
            </div>
          )}

          {/* 1. ORDERS HISTORY VIEW */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-slate-800">
                <h2 className="text-lg font-serif font-bold text-white flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-[#D4AF37]" /> Your Plumbing Supplies &amp; Bathroom Fittings Orders
                </h2>
                <button onClick={fetchDashboardData} className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-[#D4AF37] rounded-lg transition-all">
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>

              {orders.length === 0 ? (
                <div className="text-center py-12 text-slate-500 border border-dashed border-slate-800 rounded-2xl">
                  <ShoppingBag className="w-12 h-12 mx-auto mb-3 opacity-25" />
                  <p className="text-sm font-semibold">No recent bulk orders detected.</p>
                  <p className="text-xs text-slate-500 mt-1">Browse the storefront catalogs to initiate a bulk order procurement.</p>
                  <button onClick={() => onNavigate('home')} className="mt-4 px-4 py-2 bg-slate-800 hover:bg-slate-750 text-white font-bold text-xs rounded-lg transition-colors">
                    Explore Inventory Catalog
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div key={order.id} className="border border-slate-800 rounded-xl p-5 bg-slate-950/40 hover:border-[#D4AF37]/35 transition-all">
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-slate-900 pb-3 mb-3">
                        <div>
                          <div className="font-mono text-sm font-bold text-[#D4AF37]">{order.id}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">Dispatched Order Date: {order.date}</div>
                        </div>
                        <div className="flex gap-2">
                          <span className={`px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest rounded-full ${
                            order.status === 'Delivered' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25' :
                            order.status === 'Cancelled' ? 'bg-rose-500/15 text-rose-400 border border-rose-500/25' :
                            'bg-amber-500/15 text-amber-400 border border-amber-500/25'
                          }`}>
                            Status: {order.status}
                          </span>
                          <span className={`px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest rounded-full ${
                            order.paymentStatus === 'Paid' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25' :
                            'bg-amber-500/15 text-amber-400 border border-amber-500/25'
                          }`}>
                            Payment: {order.paymentStatus}
                          </span>
                        </div>
                      </div>

                      {/* Items Row */}
                      <div className="space-y-2 mb-4">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center text-xs text-slate-300">
                            <span className="font-semibold">{item.productName} <span className="text-slate-500 font-normal">x {item.quantity}</span></span>
                            <span className="font-mono">NPR {(item.price * item.quantity).toLocaleString()}</span>
                          </div>
                        ))}
                      </div>

                      {/* Pricing Footer */}
                      <div className="flex justify-between items-center pt-3 border-t border-slate-900">
                        <div className="text-[10px] text-slate-500">
                          Payment Method: <span className="text-slate-300 font-semibold">{order.paymentMethod}</span>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] text-slate-500">Order Total</div>
                          <div className="text-base font-mono font-bold text-white">NPR {order.total.toLocaleString()}</div>
                        </div>
                      </div>

                      {/* Tax Invoice PDF Download */}
                      <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-slate-900/40">
                        <a 
                          href={`/api/orders/${order.id}/invoice?print=true`} 
                          target="_blank" 
                          rel="noreferrer"
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-[#D4AF37] hover:text-slate-950 text-slate-200 font-bold text-[10px] uppercase tracking-wider rounded-lg transition-all"
                        >
                          <Download className="w-3.5 h-3.5" /> Download / Print Tax Invoice
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 2. SAVED WISHLIST VIEW */}
          {activeTab === 'wishlist' && (
            <div className="space-y-6">
              <div className="pb-4 border-b border-slate-800">
                <h2 className="text-lg font-serif font-bold text-white flex items-center gap-2">
                  <Heart className="w-5 h-5 text-rose-500" /> Your Plumbing &amp; Sanitary Wishlist
                </h2>
              </div>

              {wishlist.length === 0 ? (
                <div className="text-center py-12 text-slate-500 border border-dashed border-slate-800 rounded-2xl">
                  <Heart className="w-12 h-12 mx-auto mb-3 opacity-25" />
                  <p className="text-sm font-semibold">Your wishlist is currently empty.</p>
                  <p className="text-xs text-slate-500 mt-1">Add plumbing pipes, valves, or designer bathroom fittings to access them later.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {wishlist.map((prod) => (
                    <div key={prod.id} className="flex gap-4 border border-slate-800 bg-slate-950/20 p-4 rounded-xl hover:border-slate-700 transition-all">
                      <img src={prod.image} alt={prod.name} className="w-16 h-16 object-cover bg-slate-900 border border-slate-800 rounded-lg" />
                      <div className="flex-grow min-w-0">
                        <h4 className="text-xs font-bold text-white truncate">{prod.name}</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">Brand: {prod.brand}</p>
                        <p className="text-sm font-mono font-bold text-[#D4AF37] mt-1">NPR {prod.price.toLocaleString()}</p>
                        
                        <div className="flex gap-2 mt-3">
                          <button
                            onClick={() => {
                              onAddToCart(prod);
                              handleRemoveFromWishlist(prod.id);
                            }}
                            className="px-2.5 py-1 bg-[#D4AF37] text-slate-950 font-extrabold text-[9px] uppercase tracking-wider rounded transition hover:bg-amber-500"
                          >
                            Add to Cart
                          </button>
                          <button
                            onClick={() => handleRemoveFromWishlist(prod.id)}
                            className="p-1 text-rose-400 hover:bg-rose-500/10 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 3. PROFILE DETAILS */}
          {activeTab === 'profile' && (
            <form onSubmit={handleProfileSubmit} className="space-y-6">
              <div className="pb-4 border-b border-slate-800">
                <h2 className="text-lg font-serif font-bold text-white flex items-center gap-2">
                  <User className="w-5 h-5 text-[#D4AF37]" /> Edit Contractor Profile Details
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Company / Contractor Name</label>
                  <input
                    type="text"
                    required
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white focus:ring-1 focus:ring-[#D4AF37] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={profile.phone || ''}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white focus:ring-1 focus:ring-[#D4AF37] focus:outline-none"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Company Physical Address</label>
                  <input
                    type="text"
                    value={profile.address || ''}
                    onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white focus:ring-1 focus:ring-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-between items-center pt-6 border-t border-slate-800">
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  className="px-4 py-2 bg-rose-500/10 border border-rose-500/25 hover:bg-rose-500 text-rose-400 hover:text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-all"
                >
                  Delete Profile Permanently
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 bg-[#D4AF37] hover:bg-amber-500 text-slate-950 font-extrabold text-xs uppercase tracking-wider rounded-lg transition-colors shadow-md cursor-pointer disabled:opacity-50"
                >
                  {isSaving ? 'Saving Changes...' : 'Save Profile Changes'}
                </button>
              </div>
            </form>
          )}

          {/* 4. ADDRESSES VIEW */}
          {activeTab === 'addresses' && (
            <div className="space-y-6">
              <div className="pb-4 border-b border-slate-800">
                <h2 className="text-lg font-serif font-bold text-white flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-[#D4AF37]" /> Manage Project Delivery Addresses
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Shipping */}
                <div className="border border-slate-800 p-5 rounded-xl bg-slate-950/10">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#D4AF37] mb-3 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4" /> Default Shipping Destination
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Street Address</label>
                      <input
                        type="text"
                        value={shippingAddress.street}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                        placeholder="e.g., Ward 4, New Baneshwor"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] text-slate-400 mb-1">District / City</label>
                        <input
                          type="text"
                          value={shippingAddress.city}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 mb-1">State / Province</label>
                        <input
                          type="text"
                          value={shippingAddress.state}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Billing */}
                <div className="border border-slate-800 p-5 rounded-xl bg-slate-950/10">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#D4AF37] mb-3 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4" /> Tax Invoice Billing Address
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Street Address</label>
                      <input
                        type="text"
                        value={billingAddress.street}
                        onChange={(e) => setBillingAddress({ ...billingAddress, street: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] text-slate-400 mb-1">District / City</label>
                        <input
                          type="text"
                          value={billingAddress.city}
                          onChange={(e) => setBillingAddress({ ...billingAddress, city: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 mb-1">State / Province</label>
                        <input
                          type="text"
                          value={billingAddress.state}
                          onChange={(e) => setBillingAddress({ ...billingAddress, state: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              <div className="flex justify-end pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={handleProfileSubmit}
                  className="px-6 py-2 bg-[#D4AF37] hover:bg-amber-500 text-slate-950 font-extrabold text-xs uppercase tracking-wider rounded-lg transition-all"
                >
                  Save Address Profiles
                </button>
              </div>
            </div>
          )}

          {/* 5. PAYMENTS VIEW */}
          {activeTab === 'payments' && (
            <div className="space-y-6">
              <div className="pb-4 border-b border-slate-800">
                <h2 className="text-lg font-serif font-bold text-white flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-[#D4AF37]" /> Manage Saved Wallets &amp; Cards
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* List Payments */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Saved Accounts</h3>
                  {paymentMethods.map((p) => (
                    <div key={p.id} className="flex justify-between items-center p-3.5 border border-slate-800 bg-slate-950/35 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-slate-900 border border-slate-800 rounded flex items-center justify-center text-[#D4AF37]">
                          <CreditCard className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-white">{p.type}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{p.details} ({p.cardHolder})</div>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleRemovePayment(p.id)}
                        className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add Payment */}
                <form onSubmit={handleAddPayment} className="border border-slate-800 p-5 rounded-xl bg-slate-950/10 space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Add New Payment Profile</h3>
                  
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">Account Type</label>
                    <select
                      value={newPayType}
                      onChange={(e) => setNewPayType(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                    >
                      <option value="eSewa">eSewa Wallet</option>
                      <option value="Khalti">Khalti Wallet</option>
                      <option value="Card">Corporate Credit Card</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">Phone Number or Card Number</label>
                    <input
                      type="text"
                      required
                      value={newPayDetails}
                      onChange={(e) => setNewPayDetails(e.target.value)}
                      placeholder="e.g., 9851000000 or **** **** **** 1234"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-slate-800 hover:bg-slate-750 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-all"
                  >
                    Save Method Profile
                  </button>
                </form>

              </div>
            </div>
          )}

          {/* 6. NOTIFICATIONS VIEW */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <div className="pb-4 border-b border-slate-800">
                <h2 className="text-lg font-serif font-bold text-white flex items-center gap-2">
                  <Bell className="w-5 h-5 text-[#D4AF37]" /> Personal Project Notifications
                </h2>
              </div>

              {notifications.length === 0 ? (
                <div className="text-center py-12 text-slate-500 border border-dashed border-slate-800 rounded-2xl">
                  <Bell className="w-12 h-12 mx-auto mb-3 opacity-25" />
                  <p className="text-sm font-semibold">No notifications detected.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {notifications.map((n) => (
                    <div key={n.id} className="p-4 border border-slate-800 bg-slate-950/20 rounded-xl flex gap-3">
                      <div className="w-8 h-8 bg-[#D4AF37]/10 flex items-center justify-center rounded-lg text-[#D4AF37] flex-shrink-0">
                        <Bell className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white">{n.title}</h4>
                        <p className="text-xs text-slate-400 mt-1">{n.message}</p>
                        <p className="text-[9px] text-slate-500 mt-2">{n.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
