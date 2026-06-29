import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, ArrowLeft, CheckCircle2, Ticket, Calculator, Loader2 } from 'lucide-react';
import { CartItem, Product, Order } from '../types';
import { apiClient } from '../lib/apiClient';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  currentUser?: any;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onOrderSuccess?: (order: Order) => void;
}

const PROVINCES = [
  'Koshi Province',
  'Madhesh Province',
  'Bagmati Province',
  'Gandaki Province',
  'Lumbini Province',
  'Karnali Province',
  'Sudurpashchim Province'
];

const DISTRICTS_BY_PROVINCE: Record<string, string[]> = {
  'Koshi Province': ['Morang', 'Sunsari', 'Jhapa', 'Ilam', 'Udayapur'],
  'Madhesh Province': ['Parsa', 'Dhanusha', 'Bara', 'Rautahat', 'Siraha'],
  'Bagmati Province': ['Kathmandu', 'Lalitpur', 'Bhaktapur', 'Chitwan', 'Kavrepalanchok', 'Makwanpur'],
  'Gandaki Province': ['Kaski', 'Mustang', 'Tanahu', 'Syangja', 'Gorkha'],
  'Lumbini Province': ['Rupandehi', 'Kapilvastu', 'Banke', 'Dang', 'Bardiya'],
  'Karnali Province': ['Surkhet', 'Jumla', 'Dolpa'],
  'Sudurpashchim Province': ['Kailali', 'Kanchanpur', 'Doti']
};

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  currentUser,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onOrderSuccess
}: CartDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'completed'>('cart');
  
  // Checkout States
  const [province, setProvince] = useState(PROVINCES[2]); // Bagmati default
  const [district, setDistrict] = useState('Kathmandu');
  const [streetAddress, setStreetAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [fullName, setFullName] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  const [shippingFee, setShippingFee] = useState(150); // initial default
  const [paymentMethod, setPaymentMethod] = useState('eSewa');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  // Auto-fill customer profile details if logged in
  useEffect(() => {
    if (currentUser) {
      setFullName(currentUser.name || '');
      setEmailAddress(currentUser.email || '');
      setPhone(currentUser.phone || '');
      if (currentUser.shippingAddress) {
        setStreetAddress(currentUser.shippingAddress.street || '');
        if (currentUser.shippingAddress.state) setProvince(currentUser.shippingAddress.state);
        if (currentUser.shippingAddress.city) setDistrict(currentUser.shippingAddress.city);
      }
    }
  }, [currentUser, step]);

  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  
  // Calculate weight based on simple item heuristics
  const calculatedWeightKg = cart.reduce((sum, item) => {
    const itemCat = item.product.category?.toLowerCase() || '';
    let itemWeight = 1; // default 1kg
    if (itemCat.includes('steel') || itemCat.includes('bar') || itemCat.includes('iron')) itemWeight = 12;
    if (itemCat.includes('cement') || itemCat.includes('heavy')) itemWeight = 50;
    if (itemCat.includes('paint') || itemCat.includes('chemical')) itemWeight = 5;
    return sum + (itemWeight * itemQuantityWeightModifier(item.quantity));
  }, 0);

  function itemQuantityWeightModifier(qty: number) {
    return qty;
  }

  // Calculate live shipping surcharge
  useEffect(() => {
    if (cart.length === 0) return;
    apiClient.calculateShipping({
      province,
      district,
      totalWeightKg: calculatedWeightKg,
      totalOrderValue: subtotal
    }).then(res => {
      setShippingFee(res.shippingFee);
    }).catch(err => {
      console.error('Shipping calculation failed', err);
      setShippingFee(250); // fallback flat fee
    });
  }, [province, district, calculatedWeightKg, subtotal, cart]);

  // Apply discount coupon
  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');
    if (!couponCode) return;

    try {
      const res = await apiClient.validateCoupon(couponCode, subtotal);
      const discountVal = res.discountType === 'percentage' 
        ? Math.round(subtotal * (res.discountValue / 100)) 
        : res.discountValue;
      setCouponDiscount(discountVal);
      setCouponSuccess(`Coupon approved! Saved NPR ${discountVal.toLocaleString()}`);
    } catch (err: any) {
      setCouponDiscount(0);
      setCouponError(err.message || 'Invalid Coupon Code');
    }
  };

  // Tax calculation (13% VAT standard on construction goods in Nepal)
  const taxableAmount = Math.max(0, subtotal - couponDiscount);
  const vatAmount = Math.round(taxableAmount * 0.13);
  const totalPayable = taxableAmount + vatAmount + shippingFee;

  // Dispatch final Checkout order to backend
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !emailAddress || !phone || !streetAddress) {
      alert('Please fill out all project shipping and billing forms.');
      return;
    }

    setIsSubmitting(true);
    try {
      const orderPayload = {
        items: cart.map(item => ({
          productId: item.product.id,
          productName: item.product.name,
          quantity: item.quantity,
          price: item.product.price
        })),
        amount: subtotal,
        tax: vatAmount,
        shippingFee: shippingFee,
        discount: couponDiscount,
        total: totalPayable,
        customerName: fullName,
        customerEmail: emailAddress,
        customerPhone: phone,
        shippingAddress: `${streetAddress}, ${district}, ${province}, Nepal`,
        paymentMethod: paymentMethod
      };

      const orderResult = await apiClient.createOrder(orderPayload);
      setCompletedOrder(orderResult);
      if (onOrderSuccess) onOrderSuccess(orderResult);
      setStep('completed');
      onClearCart();
    } catch (err: any) {
      alert(err.message || 'Failed to place order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reset steps on closure
  const handleDrawerClose = () => {
    setStep('cart');
    setCouponCode('');
    setCouponDiscount(0);
    setCouponError('');
    setCouponSuccess('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={handleDrawerClose}
            className="fixed inset-0 bg-black z-50 cursor-pointer"
          />

          {/* Cart Sidebar panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-[#111318] shadow-2xl z-50 flex flex-col text-white border-l border-white/5"
          >
            {/* Header */}
            <div className="p-md border-b border-white/5 flex items-center justify-between bg-[#050608] text-white">
              <div className="flex items-center gap-xs">
                <ShoppingBag className="w-5 h-5 text-[#D4AF37]" />
                <h3 className="font-bold text-headline-sm">
                  {step === 'cart' ? 'Your Shopping Cart' : step === 'checkout' ? 'Project Checkout' : 'Order Confirmed'}
                </h3>
                {step === 'cart' && (
                  <span className="bg-[#D4AF37] text-black text-xs px-2 py-0.5 rounded-full font-bold">
                    {cart.reduce((sum, item) => sum + item.quantity, 0)}
                  </span>
                )}
              </div>
              <button
                onClick={handleDrawerClose}
                className="hover:bg-white/5 p-2 rounded-full transition-colors text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Switcher */}
            <div className="flex-grow overflow-y-auto p-md space-y-md no-scrollbar">
              
              {/* STEP 1: CART LIST */}
              {step === 'cart' && (
                <>
                  {cart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-12">
                      <div className="w-16 h-16 rounded-full bg-[#050608] border border-white/5 flex items-center justify-center text-slate-500 mb-md">
                        <ShoppingBag className="w-8 h-8" />
                      </div>
                      <h4 className="font-bold text-headline-sm text-white mb-xs">Your cart is empty</h4>
                      <p className="text-slate-400 text-xs max-w-xs leading-relaxed">
                        Explore our premium steel, cement and hardware tools and add bulk products to your project depot.
                      </p>
                      <button
                        onClick={handleDrawerClose}
                        className="mt-md px-6 py-2.5 bg-[#D4AF37] text-black font-bold rounded-lg hover:bg-amber-500 transition-all text-xs shadow cursor-pointer"
                      >
                        Start Procurement
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {cart.map((item) => (
                        <div
                          key={item.product.id}
                          className="flex gap-sm p-sm bg-[#050608] border border-white/5 rounded-xl hover:border-white/10 transition-all"
                        >
                          <div className="w-16 h-16 bg-[#111318] rounded-lg p-1 border border-white/5 flex-shrink-0 flex items-center justify-center">
                            <img
                              src={item.product.image}
                              alt={item.product.name}
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                          <div className="flex-grow flex flex-col justify-between">
                            <div>
                              <span className="text-[9px] font-bold text-[#D4AF37] uppercase tracking-wider">
                                {item.product.category}
                              </span>
                              <h4 className="font-bold text-white text-xs line-clamp-1">
                                {item.product.name}
                              </h4>
                              <p className="text-slate-400 font-bold text-xs mt-0.5 font-mono">
                                NPR {item.product.price.toLocaleString()}
                              </p>
                            </div>

                            <div className="flex items-center justify-between mt-xs">
                              {/* Quantity selector */}
                              <div className="flex items-center border border-white/10 rounded bg-[#111318]">
                                <button
                                  onClick={() => onUpdateQuantity(item.product.id, -1)}
                                  className="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="px-2.5 text-xs font-bold text-white min-w-[20px] text-center font-mono">
                                  {item.quantity}
                                </span>
                                <button
                                  onClick={() => onUpdateQuantity(item.product.id, 1)}
                                  className="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              {/* Remove item */}
                              <button
                                onClick={() => onRemoveItem(item.product.id)}
                                className="text-slate-500 hover:text-rose-400 transition-colors p-1 cursor-pointer"
                                title="Remove item"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* STEP 2: DETAILS CHECKOUT FORM */}
              {step === 'checkout' && (
                <form onSubmit={handlePlaceOrder} className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Construction Depot Delivery Destination</h4>
                  
                  {/* Name, Email, Phone */}
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Contractor Full Name</label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full bg-[#050608] border border-white/5 p-2 rounded text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                        placeholder="e.g., Sunil Bajracharya"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Project Email</label>
                        <input
                          type="email"
                          required
                          value={emailAddress}
                          onChange={(e) => setEmailAddress(e.target.value)}
                          className="w-full bg-[#050608] border border-white/5 p-2 rounded text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Project Phone</label>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full bg-[#050608] border border-white/5 p-2 rounded text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Province and District Selection */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Province</label>
                      <select
                        value={province}
                        onChange={(e) => {
                          const prov = e.target.value;
                          setProvince(prov);
                          setDistrict(DISTRICTS_BY_PROVINCE[prov][0]);
                        }}
                        className="w-full bg-[#050608] border border-white/5 p-2 rounded text-xs text-white focus:outline-none"
                      >
                        {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">District</label>
                      <select
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full bg-[#050608] border border-white/5 p-2 rounded text-xs text-white focus:outline-none"
                      >
                        {DISTRICTS_BY_PROVINCE[province]?.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                  </div>

                  {/* Street address */}
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Street Address / Landmark</label>
                    <input
                      type="text"
                      required
                      value={streetAddress}
                      onChange={(e) => setStreetAddress(e.target.value)}
                      placeholder="e.g., Ward 9, New Baneshwor, Opp. Plaza"
                      className="w-full bg-[#050608] border border-white/5 p-2 rounded text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                    />
                  </div>

                  {/* Weight specifications and live logistics info */}
                  <div className="bg-slate-900 border border-white/5 p-3 rounded-xl flex items-center justify-between text-xs text-slate-400">
                    <div className="flex items-center gap-2">
                      <Calculator className="w-4 h-4 text-[#D4AF37]" />
                      <span>Logistics Weight Estimate:</span>
                    </div>
                    <span className="font-mono font-bold text-white">{calculatedWeightKg.toFixed(1)} KG</span>
                  </div>

                  {/* Coupon validation form */}
                  <div className="border-t border-white/5 pt-3">
                    <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Project Coupon Code</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        placeholder="e.g., CONTRACTOR10"
                        className="flex-grow bg-[#050608] border border-white/5 p-2 rounded text-xs text-white focus:outline-none uppercase"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        className="px-3.5 py-2 bg-slate-800 hover:bg-slate-750 text-white font-bold text-xs rounded transition-all cursor-pointer flex items-center gap-1"
                      >
                        <Ticket className="w-3.5 h-3.5" /> Apply
                      </button>
                    </div>
                    {couponError && <p className="text-[10px] text-rose-400 mt-1">{couponError}</p>}
                    {couponSuccess && <p className="text-[10px] text-emerald-400 mt-1">{couponSuccess}</p>}
                  </div>

                  {/* Payment selection */}
                  <div className="border-t border-white/5 pt-3">
                    <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">Payment Method Gateway</label>
                    <div className="grid grid-cols-2 gap-2">
                      {['eSewa', 'Khalti', 'Bank Transfer', 'Cash on Delivery'].map((method) => (
                        <label
                          key={method}
                          className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                            paymentMethod === method 
                              ? 'bg-slate-800 border-[#D4AF37] text-white' 
                              : 'bg-[#050608] border-white/5 text-slate-400 hover:border-white/10'
                          }`}
                        >
                          <input
                            type="radio"
                            name="paymentMethod"
                            checked={paymentMethod === method}
                            onChange={() => setPaymentMethod(method)}
                            className="hidden"
                          />
                          <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                            paymentMethod === method ? 'border-[#D4AF37] bg-[#D4AF37]' : 'border-slate-600'
                          }`}>
                            {paymentMethod === method && <span className="w-1.5 h-1.5 rounded-full bg-slate-900" />}
                          </span>
                          {method}
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Checkout Actions */}
                  <div className="pt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setStep('cart')}
                      className="px-4 py-3 bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-xs uppercase tracking-wider rounded-lg transition-all flex items-center gap-1 cursor-pointer border border-white/5"
                    >
                      <ArrowLeft className="w-4 h-4" /> Back
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-grow bg-secondary text-black py-3 rounded-lg font-extrabold text-xs uppercase tracking-wider shadow hover:bg-[#A67C00] active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" /> Authorizing Checkout...
                        </>
                      ) : (
                        <>
                          Confirm &amp; Dispatch Order <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>

                </form>
              )}

              {/* STEP 3: ORDER COMPLETED */}
              {step === 'completed' && completedOrder && (
                <div className="text-center py-12 space-y-6">
                  <div className="w-20 h-20 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/5">
                    <CheckCircle2 className="w-12 h-12" />
                  </div>
                  <div>
                    <h4 className="text-xl font-serif font-bold text-white tracking-wide">Procurement Order Placed!</h4>
                    <p className="text-xs text-slate-400 mt-1">Your bulk request has been registered under {completedOrder.id}</p>
                  </div>

                  {/* Tax Invoice PDF Row */}
                  <div className="bg-slate-900 border border-white/5 p-4 rounded-xl max-w-sm mx-auto space-y-3">
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Your commercial VAT tax invoice has been compiled. You can print or download it directly to back up your expense accounts.
                    </p>
                    <a 
                      href={`/api/orders/${completedOrder.id}/invoice?print=true`} 
                      target="_blank" 
                      rel="noreferrer"
                      className="w-full py-2.5 bg-[#D4AF37] hover:bg-amber-500 text-slate-950 font-extrabold text-xs uppercase tracking-widest rounded-lg transition-all flex items-center justify-center gap-1.5 shadow"
                    >
                      Download Tax Invoice
                    </a>
                  </div>

                  <button
                    onClick={handleDrawerClose}
                    className="px-6 py-2 bg-slate-800 hover:bg-slate-750 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
                  >
                    Return to Catalog
                  </button>
                </div>
              )}

            </div>

            {/* Footer Summary (ONLY during step 1: cart) */}
            {step === 'cart' && cart.length > 0 && (
              <div className="p-md bg-[#050608] border-t border-white/5 space-y-md text-slate-300">
                <div className="space-y-xs">
                  <div className="flex justify-between items-center text-xs text-slate-400">
                    <span>Subtotal</span>
                    <span className="font-bold text-white font-mono">NPR {subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs text-slate-400">
                    <span>Standard Shipping Surcharge</span>
                    <span className="font-bold text-white font-mono">NPR {shippingFee.toLocaleString()}</span>
                  </div>
                  <div className="border-t border-white/5 pt-xs flex justify-between items-center">
                    <span className="font-bold text-white text-sm">Estimated Total</span>
                    <span className="font-bold text-secondary text-base font-mono">
                      NPR {(subtotal + shippingFee).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="space-y-sm">
                  <button
                    onClick={() => setStep('checkout')}
                    className="w-full bg-secondary text-black py-3 rounded-lg font-extrabold text-xs uppercase tracking-wider shadow hover:bg-[#A67C00] active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Proceed to Checkout <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={onClearCart}
                    className="w-full bg-transparent border border-white/10 text-slate-400 hover:bg-white/5 py-2 rounded-lg font-medium text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Clear All Items
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
