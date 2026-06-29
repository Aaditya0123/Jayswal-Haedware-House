import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, MoveRight, HardHat, Wrench, Paintbrush, Droplet, ShoppingCart, Truck, Package, Shield, Headphones, Check } from 'lucide-react';
import { Product, StoreSettings } from '../types';

interface HomeViewProps {
  onNavigate: (mode: 'home' | 'detail' | 'admin' | 'category', productId?: string) => void;
  onAddToCart: (product: Product) => void;
  onSelectCategory: (category: string) => void;
  products: Product[];
  categories: string[];
  storeSettings: StoreSettings;
}

export default function HomeView({ 
  onNavigate, 
  onAddToCart, 
  onSelectCategory,
  products,
  categories,
  storeSettings
}: HomeViewProps) {
  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [inquirySubmitted, setInquirySubmitted] = useState(false);
  const [inquiryForm, setInquiryForm] = useState({
    name: '',
    email: '',
    phone: '',
    project: '',
    message: '',
  });

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setInquirySubmitted(true);
    setTimeout(() => {
      setInquirySubmitted(false);
      setShowInquiryModal(false);
      setInquiryForm({ name: '', email: '', phone: '', project: '', message: '' });
    }, 2500);
  };

  // Find the primary plumbing product
  const defaultPlumbingProduct = products.find((p) => p.id === 'astral-cpvc-sdr11-34') || products[0];

  return (
    <div className="relative">
      
      {/* Hero Section */}
      <section className="relative min-h-[500px] lg:h-[600px] bg-primary overflow-hidden flex items-center py-12 lg:py-0">
        
        {/* Slanted Graphic Background for Desktop */}
        <div className="absolute right-0 top-0 w-1/2 h-full hidden lg:block skew-x-12 origin-top translate-x-20 overflow-hidden">
          <div 
            className="w-full h-full -skew-x-12 bg-cover bg-center brightness-90 hover:brightness-100 transition-all duration-700" 
            style={{ backgroundImage: "url('https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=1200&auto=format&fit=crop&q=80')" }}
          />
        </div>
        
        {/* Soft color overlay gradients */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/80 to-transparent"></div>
        
        {/* Hero Content Container */}
        <div className="relative w-full max-w-container-max mx-auto px-gutter z-10">
          <div className="max-w-2xl">
            <motion.span 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-block px-4 py-1.5 rounded-full bg-secondary-container text-on-secondary-container font-label-lg text-xs font-bold mb-6"
            >
              EST. 2004 | NEPAL'S PREMIER PLUMBING SUPPLIERS
            </motion.span>
            
            <motion.h1 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="font-display-lg text-on-primary text-display-lg-mobile sm:text-headline-lg lg:text-display-lg mb-6 leading-tight"
            >
              Advanced Plumbing Systems &amp; Elegant Fittings.
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-on-primary/80 font-body-lg text-sm sm:text-base mb-8 leading-relaxed"
            >
              From premium CPVC/PPR/PVC pipe systems and heavy-duty industrial valves to designer bathroom cocks, faucets, and high-capacity water tanks, we supply certified, leakproof products for construction projects across Nepal.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-wrap gap-md"
            >
              <button 
                onClick={() => {
                  if (defaultPlumbingProduct) {
                    onNavigate('detail', defaultPlumbingProduct.id);
                  } else {
                    onSelectCategory('CPVC Pipes');
                  }
                }}
                className="px-8 py-4 bg-secondary-container text-on-secondary-container font-bold rounded-lg hover:brightness-90 transition-all flex items-center gap-2 cursor-pointer shadow-lg"
              >
                Explore Catalog <ArrowRight className="w-5 h-5" />
              </button>
              <button 
                onClick={() => setShowInquiryModal(true)}
                className="px-8 py-4 bg-transparent border-2 border-on-primary text-on-primary font-bold rounded-lg hover:bg-on-primary hover:text-primary transition-all cursor-pointer"
              >
                Bulk Inquiries
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Counter Section */}
      <section className="py-xl bg-surface-container-lowest border-b border-outline-variant/30">
        <div className="max-w-container-max mx-auto px-gutter">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-lg">
            <div className="text-center">
              <div className="text-secondary font-display-lg text-[40px] font-extrabold mb-2">{storeSettings.experienceYears}+</div>
              <div className="text-slate-400 font-label-lg uppercase tracking-wider text-xs font-bold">Years of Experience</div>
            </div>
            <div className="text-center">
              <div className="text-secondary font-display-lg text-[40px] font-extrabold mb-2">{products.reduce((acc, p) => acc + (p.stock || 0), 0) || "5k"}+</div>
              <div className="text-slate-400 font-label-lg uppercase tracking-wider text-xs font-bold">Products in Stock</div>
            </div>
            <div className="text-center">
              <div className="text-secondary font-display-lg text-[40px] font-extrabold mb-2">{categories.length}</div>
              <div className="text-slate-400 font-label-lg uppercase tracking-wider text-xs font-bold">Major Categories</div>
            </div>
            <div className="text-center">
              <div className="text-secondary font-display-lg text-[40px] font-extrabold mb-2">100%</div>
              <div className="text-slate-400 font-label-lg uppercase tracking-wider text-xs font-bold">Genuine Guarantee</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories Bento Grid */}
      <section className="py-xl">
        <div className="max-w-container-max mx-auto px-gutter">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-lg gap-sm">
            <div>
              <h2 className="font-display-lg text-headline-lg text-white mb-2">Professional Plumbing Categories</h2>
              <p className="text-slate-400 text-sm">Industrial and residential plumbing solutions for developers and contractors in Nepal.</p>
            </div>
            <button 
              onClick={() => onSelectCategory('CPVC Pipes')}
              className="text-secondary font-bold hover:underline flex items-center gap-2 text-sm cursor-pointer"
            >
              View All Categories <MoveRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-md">
            
            {/* CPVC Pipes Card */}
            <div 
              onClick={() => onSelectCategory('CPVC Pipes')}
              className="md:col-span-2 md:row-span-2 group relative overflow-hidden rounded-xl bg-primary-container text-on-primary-container p-lg cursor-pointer h-80 md:h-[384px] flex flex-col justify-between"
            >
              <div 
                className="absolute inset-0 opacity-40 group-hover:scale-105 transition-transform duration-700 bg-cover bg-center" 
                style={{ backgroundImage: "url('https://images.unsplash.com/photo-1581094288338-2314dddb7ecc?w=600&auto=format&fit=crop&q=60')" }}
              ></div>
              <div className="absolute inset-0 bg-gradient-to-t from-primary to-transparent opacity-60"></div>
              <div className="relative z-10 flex flex-col h-full justify-between">
                <span className="material-symbols-outlined text-4xl text-secondary-container">construction</span>
                <div>
                  <h3 className="font-display-lg text-headline-md text-white mb-2">High-Pressure Pipes</h3>
                  <p className="text-sm text-white/90 max-w-xs">Certified CPVC, PPR, and PVC pipe systems with standard pressure ratings for hot, cold, and wastewater plumbing.</p>
                </div>
              </div>
            </div>

            {/* Valves Card */}
            <div 
              onClick={() => onSelectCategory('Valves')}
              className="md:col-span-2 group relative overflow-hidden rounded-xl bg-secondary-container text-on-secondary-container p-md cursor-pointer h-44 flex flex-col justify-between"
            >
              <div 
                className="absolute inset-0 opacity-30 group-hover:scale-105 transition-transform duration-700 bg-cover bg-center" 
                style={{ backgroundImage: "url('https://images.unsplash.com/photo-1508873696983-2df519f0397e?w=600&auto=format&fit=crop&q=60')" }}
              ></div>
              <div className="relative z-10 flex items-start gap-md">
                <span className="material-symbols-outlined text-4xl text-on-secondary-container bg-white/20 p-2 rounded-lg">settings_input_component</span>
                <div>
                  <h3 className="font-display-lg text-headline-sm">Industrial Valves &amp; Controls</h3>
                  <p className="text-xs font-semibold opacity-95">Authentic Zoloto bronze and brass ball valves, gate valves, check valves, and pressure regulators.</p>
                </div>
              </div>
              <div className="relative z-10 flex items-center justify-between text-xs font-bold mt-2">
                <span>Standard PN16 / PN25 rated</span>
                <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">Explore <MoveRight className="w-3 h-3" /></span>
              </div>
            </div>

            {/* Faucets Card */}
            <div 
              onClick={() => onSelectCategory('Faucets')}
              className="group relative overflow-hidden rounded-xl bg-surface-container-high p-md cursor-pointer border border-white/5 flex flex-col justify-between h-44 hover:border-secondary transition-all"
            >
              <div className="relative z-10 flex flex-col gap-sm">
                <Droplet className="text-secondary w-8 h-8" />
                <h3 className="font-display-lg text-headline-sm text-white">Designer Taps</h3>
                <p className="text-xs text-slate-400">Jaquar brass chrome faucets, mixers, and luxury shower heads.</p>
              </div>
              <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:rotate-12 transition-transform duration-500">
                <span className="material-symbols-outlined text-[100px] select-none">water_tap</span>
              </div>
            </div>

            {/* Water Tanks Card */}
            <div 
              onClick={() => onSelectCategory('Water Tanks')}
              className="group relative overflow-hidden rounded-xl bg-surface-container-high p-md cursor-pointer border border-white/5 flex flex-col justify-between h-44 hover:border-secondary transition-all"
            >
              <div className="relative z-10 flex flex-col gap-sm">
                <span className="material-symbols-outlined text-secondary text-3xl">database</span>
                <h3 className="font-display-lg text-headline-sm text-white">Water Tanks</h3>
                <p className="text-xs text-slate-400">Triple-layer food-grade Hilltake water storage solutions.</p>
              </div>
              <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                <span className="material-symbols-outlined text-[100px] select-none">water</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Top Selling Inventory */}
      <section className="py-xl bg-surface-container-low">
        <div className="max-w-container-max mx-auto px-gutter">
          <div className="text-center mb-xl">
            <h2 className="font-display-lg text-headline-lg md:text-headline-lg text-white">Top Selling Inventory</h2>
            <p className="text-slate-400 max-w-xl mx-auto mt-2 text-sm md:text-base">
              Vetted professional equipment and premium supplies trusted on construction sites across Nepal.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-md">
            {products.slice(0, 4).map((product) => (
              <div 
                key={product.id}
                className="bg-surface-container rounded-xl border border-white/5 hover:shadow-lg transition-all group flex flex-col h-full"
              >
                {/* Image panel */}
                <div className="relative h-56 bg-surface-container-high overflow-hidden rounded-t-xl p-4 flex items-center justify-center">
                  <img 
                    src={product.image} 
                    alt={product.name}
                    onClick={() => onNavigate('detail', product.id)}
                    className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-500 cursor-pointer"
                  />
                  {product.isSale && (
                    <span className="absolute top-3 left-3 bg-error text-white text-[10px] px-2 py-1 rounded font-bold uppercase tracking-widest">
                      Sale
                    </span>
                  )}
                  {product.isPopular && (
                    <span className="absolute top-3 right-3 bg-secondary text-black text-[10px] px-2 py-1 rounded font-bold uppercase">
                      Popular
                    </span>
                  )}
                </div>

                {/* Content info */}
                <div className="p-md flex flex-col flex-grow">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    {product.category}
                  </span>
                  <h4 
                    onClick={() => onNavigate('detail', product.id)}
                    className="font-display-lg text-headline-sm text-white mb-2 line-clamp-2 hover:text-[#D4AF37] cursor-pointer transition-colors"
                  >
                    {product.name}
                  </h4>
                  
                  <div className="mt-auto pt-4">
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-headline-md text-secondary font-bold">
                        NPR {product.price.toLocaleString()}
                      </span>
                      {product.originalPrice && (
                        <span className="text-sm text-slate-500 line-through">
                          NPR {product.originalPrice.toLocaleString()}
                        </span>
                      )}
                    </div>

                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddToCart(product);
                      }}
                      className="w-full py-3 bg-secondary hover:bg-[#A67C00] text-black font-bold rounded-lg transition-colors flex items-center justify-center gap-2 text-sm cursor-pointer"
                    >
                      Quick Add <ShoppingCart className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* Quick link to show the main product details */}
          {defaultPlumbingProduct && (
            <div className="mt-12 text-center">
              <div className="inline-block bg-surface-container border border-white/5 p-md rounded-2xl max-w-2xl text-left shadow-sm">
                <div className="flex flex-col sm:flex-row items-center gap-md">
                  <div className="w-24 h-24 bg-[#050608] rounded-lg p-2 flex-shrink-0 flex items-center justify-center">
                    <img src={defaultPlumbingProduct.image} alt={defaultPlumbingProduct.name} className="max-h-full max-w-full object-contain" />
                  </div>
                  <div>
                    <span className="text-[10px] bg-secondary text-black px-2 py-0.5 rounded font-bold uppercase">Featured Plumbing Product</span>
                    <h4 className="font-bold text-white text-base mt-1 mb-2">{defaultPlumbingProduct.name}</h4>
                    <p className="text-xs text-slate-400 mb-3">Check pipe pressure ratings, thread sizes, full specifications, and contractor bulk deals.</p>
                    <button 
                      onClick={() => onNavigate('detail', defaultPlumbingProduct.id)}
                      className="text-secondary font-bold text-sm flex items-center gap-1 hover:underline"
                    >
                      View Live Product Page <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Trust & Delivery Segment */}
      <section className="py-xl">
        <div className="max-w-container-max mx-auto px-gutter">
          <div className="bg-primary text-on-primary rounded-2xl overflow-hidden shadow-xl flex flex-col lg:flex-row items-stretch">
            
            {/* Left Column info */}
            <div className="flex-1 p-lg flex flex-col justify-center">
              <h2 className="font-display-lg text-headline-lg text-white mb-6">Nationwide Logistics Network</h2>
              <p className="text-on-primary/80 font-body-lg mb-8 text-sm md:text-base leading-relaxed">
                From the busy construction blocks of Kathmandu Valley to large-scale hotel projects in Pokhara and Hetauda, our dedicated logistics team ensures your plumbing pipes, pumps, and sanitation equipment arrive safely and on schedule.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
                <div className="flex items-start gap-sm">
                  <Truck className="text-secondary-container w-6 h-6 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-bold text-white text-sm md:text-base">Next-Day Delivery</h4>
                    <p className="text-xs text-white/70 mt-1">Inside Kathmandu Valley for all in-stock products.</p>
                  </div>
                </div>
                <div className="flex items-start gap-sm">
                  <Package className="text-secondary-container w-6 h-6 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-bold text-white text-sm md:text-base">Secured Packaging</h4>
                    <p className="text-xs text-white/70 mt-1">Heavy-duty industrial-grade packing to prevent transit damage.</p>
                  </div>
                </div>
                <div className="flex items-start gap-sm">
                  <Shield className="text-secondary-container w-6 h-6 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-bold text-white text-sm md:text-base">Real-time Tracking</h4>
                    <p className="text-xs text-white/70 mt-1">Receive automatic SMS updates at every stage of dispatch.</p>
                  </div>
                </div>
                <div className="flex items-start gap-sm">
                  <Headphones className="text-secondary-container w-6 h-6 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-bold text-white text-sm md:text-base">Project Support Logistics</h4>
                    <p className="text-xs text-white/70 mt-1">Custom schedules to deliver matching structural loads on project demand.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column photo visual */}
            <div className="lg:w-2/5 bg-surface-container-high min-h-[300px] relative overflow-hidden">
              <div 
                className="w-full h-full bg-cover bg-center grayscale hover:grayscale-0 transition-all duration-700 min-h-[300px]" 
                style={{ backgroundImage: "url('https://images.unsplash.com/photo-1542013936693-8848e5740a7a?w=600&auto=format&fit=crop&q=60')" }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Bulk Inquiry Form Modal Dialog */}
      {showInquiryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-[#111318] w-full max-w-lg rounded-xl shadow-2xl overflow-hidden border border-white/10">
            
            {/* Header */}
            <div className="bg-[#050608] text-white p-md flex items-center justify-between border-b border-white/5">
              <h3 className="font-bold text-headline-sm font-display-lg text-[#D4AF37]">Bulk Inquiry / RFQ Request</h3>
              <button 
                onClick={() => setShowInquiryModal(false)}
                className="text-white/80 hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleInquirySubmit} className="p-md space-y-md">
              {inquirySubmitted ? (
                <div className="py-xl text-center space-y-md flex flex-col items-center">
                  <div className="w-16 h-16 bg-green-950/55 text-green-400 rounded-full flex items-center justify-center border border-green-500/20">
                    <Check className="w-8 h-8" />
                  </div>
                  <h4 className="font-bold text-headline-sm text-white">Inquiry Sent Successfully</h4>
                  <p className="text-slate-400 text-sm max-w-sm">
                    Thank you! Our engineering support desk will review your requirements and reach out to you within 2 business hours.
                  </p>
                </div>
              ) : (
                <>
                  <p className="text-xs text-slate-400">
                    Please provide your estimated materials quantity. We offer customized commercial pricing, credit facilities, and secure logistical delivery.
                  </p>
                  
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Company / Full Name</label>
                    <input 
                      type="text" 
                      required 
                      value={inquiryForm.name}
                      onChange={(e) => setInquiryForm({ ...inquiryForm, name: e.target.value })}
                      placeholder="e.g., Kathmandu Construction Pvt. Ltd."
                      className="w-full bg-[#050608] border border-white/10 text-white px-sm py-2 rounded focus:ring-2 focus:ring-[#D4AF37]/50 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-sm">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Email Address</label>
                      <input 
                        type="email" 
                        required
                        value={inquiryForm.email}
                        onChange={(e) => setInquiryForm({ ...inquiryForm, email: e.target.value })}
                        placeholder="name@company.com"
                        className="w-full bg-[#050608] border border-white/10 text-white px-sm py-2 rounded focus:ring-2 focus:ring-[#D4AF37]/50 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Phone Number</label>
                      <input 
                        type="text" 
                        required
                        value={inquiryForm.phone}
                        onChange={(e) => setInquiryForm({ ...inquiryForm, phone: e.target.value })}
                        placeholder="+977-9851XXXXXX"
                        className="w-full bg-[#050608] border border-white/10 text-white px-sm py-2 rounded focus:ring-2 focus:ring-[#D4AF37]/50 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Estimated Project Location</label>
                    <input className="w-full bg-[#050608] border border-white/10 text-white px-sm py-2 rounded text-sm focus:ring-2 focus:ring-[#D4AF37]/50" placeholder="e.g., Tripureshwor, Kathmandu / Pokhara Hub" type="text" />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-bold text-xs uppercase mb-1">Inquiry / Material Details</label>
                    <textarea className="w-full bg-[#050608] border border-white/10 text-white rounded p-sm text-sm focus:ring-2 focus:ring-[#D4AF37]/50" placeholder="Please list required CPVC/PPR pipes, brass valves, chrome faucets, water tanks or pump counts..." rows={3}></textarea>
                  </div>

                  <div className="flex justify-end gap-sm pt-md border-t border-white/10">
                    <button 
                      type="button"
                      onClick={() => setShowInquiryModal(false)}
                      className="px-4 py-2 border border-white/10 text-slate-400 rounded hover:bg-white/5 text-sm"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="px-6 py-2 bg-secondary text-black rounded font-bold hover:bg-[#A67C00] text-sm shadow-md"
                    >
                      Submit RFQ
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
