import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ArrowLeft, Star, ShoppingCart, Send, FileText, CheckCircle2, 
  MapPin, ClipboardList, PackageCheck, AlertTriangle, ChevronRight,
  ShieldCheck, ArrowRight, UserPlus, ThumbsUp
} from 'lucide-react';
import { Product, CartItem, Review } from '../types.js';
import { FREQUENTLY_BOUGHT, CUSTOMER_REVIEWS } from '../data.js';
import { apiClient } from '../lib/apiClient.js';

interface DetailViewProps {
  product: Product;
  currentUser?: any;
  onNavigateBack: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onAddMultipleToCart: (products: { id: string; name: string; price: number; image: string }[]) => void;
}

export default function DetailView({ 
  product, 
  currentUser,
  onNavigateBack, 
  onAddToCart,
  onAddMultipleToCart
}: DetailViewProps) {
  // Gallery state
  const [activeThumbIndex, setActiveThumbIndex] = useState(0);
  const images = product.thumbnails && product.thumbnails.length > 0 
    ? product.thumbnails 
    : [product.image];

  // Cart quantity state
  const [quantity, setQuantity] = useState(1);

  // Bundle selection state
  const [selectedBundleIds, setSelectedBundleIds] = useState<string[]>([FREQUENTLY_BOUGHT[0].id, FREQUENTLY_BOUGHT[1].id]);

  // Reviews state
  const [reviews, setReviews] = useState<Review[]>([]);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReview, setNewReview] = useState({
    author: currentUser?.name || '',
    location: currentUser?.address?.split(',')[0] || '',
    rating: 5,
    comment: ''
  });

  // Fetch reviews on mount or product change
  useEffect(() => {
    apiClient.getReviews(product.id)
      .then(fetched => {
        if (fetched && fetched.length > 0) {
          setReviews(fetched);
        } else {
          // fallback to initial mock seed if no reviews in db yet
          const mocks = CUSTOMER_REVIEWS.filter(r => r.productId === product.id);
          setReviews(mocks.length > 0 ? mocks : CUSTOMER_REVIEWS.slice(0, 2));
        }
      })
      .catch(err => {
        console.error('Failed to load reviews from database:', err);
        setReviews(CUSTOMER_REVIEWS.filter(r => r.productId === product.id));
      });
  }, [product.id]);

  // Update form fields when user auth state changes
  useEffect(() => {
    if (currentUser) {
      setNewReview(prev => ({
        ...prev,
        author: currentUser.name,
        location: currentUser.address?.split(',')[0] || ''
      }));
    }
  }, [currentUser]);

  // RFQ dialog state
  const [rfqSubmitted, setRfqSubmitted] = useState(false);
  const [showRfqForm, setShowRfqForm] = useState(false);

  // Toggle bundle items
  const handleToggleBundle = (id: string) => {
    if (selectedBundleIds.includes(id)) {
      setSelectedBundleIds(selectedBundleIds.filter(i => i !== id));
    } else {
      setSelectedBundleIds([...selectedBundleIds, id]);
    }
  };

  // Add selected bundle products to global cart
  const handleAddBundleToCart = () => {
    const selectedItems = FREQUENTLY_BOUGHT.filter(item => selectedBundleIds.includes(item.id));
    
    // Convert to a format ready for cart
    const formattedProducts = selectedItems.map(item => ({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      category: 'Accessories'
    }));

    onAddMultipleToCart(formattedProducts);
    alert('Bundle accessories added to your cart successfully!');
  };

  // Write and persist new review to backend
  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      alert('Please log in as a contractor/customer to publish a product review.');
      return;
    }
    if (!newReview.comment) return;

    try {
      const savedReview = await apiClient.submitReview(
        product.id,
        newReview.rating,
        newReview.comment,
        []
      );
      setReviews(prev => [savedReview, ...prev]);
      setShowReviewForm(false);
      setNewReview(prev => ({ ...prev, comment: '' }));
      alert('Your review has been successfully recorded and published!');
    } catch (err: any) {
      alert(err.message || 'Failed to submit review.');
    }
  };

  // Handle helpful vote upvote
  const handleUpvoteReview = async (reviewId: string) => {
    try {
      const res = await apiClient.upvoteReview(product.id, reviewId);
      setReviews(prev => prev.map(r => r.id === reviewId ? { ...r, helpfulVotes: res.helpfulVotes } : r));
    } catch (err) {
      console.error('Failed to upvote review:', err);
    }
  };

  // Submit Rfq
  const handleRfqSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRfqSubmitted(true);
    setTimeout(() => {
      setRfqSubmitted(false);
      setShowRfqForm(false);
    }, 2000);
  };

  // Calculations for bundle
  const selectedBundleTotal = FREQUENTLY_BOUGHT
    .filter(item => selectedBundleIds.includes(item.id))
    .reduce((sum, item) => sum + item.price, 0);

  return (
    <div className="bg-surface-container-lowest min-h-screen pb-xl">
      
      {/* Breadcrumb row */}
      <div className="w-full bg-surface-container-low border-b border-outline-variant/30 py-3">
        <div className="w-full max-w-container-max mx-auto px-gutter flex items-center justify-between">
          <button 
            onClick={onNavigateBack}
            className="flex items-center gap-xs text-sm font-bold text-primary hover:text-secondary transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Catalog
          </button>
          
          <div className="hidden sm:flex items-center gap-1 text-xs text-on-surface-variant font-medium">
            <span>Home</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span>Plumbing Catalog</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span>{product.category || 'Supplies'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white font-semibold">{product.name}</span>
          </div>
        </div>
      </div>

      {/* Main product showcase section */}
      <div className="w-full max-w-container-max mx-auto px-gutter mt-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl">
          
          {/* Left Column: Image gallery (Span 5) */}
          <div className="lg:col-span-5 space-y-md">
            
            {/* Main Visual box with zoom placeholder effect */}
            <div className="bg-[#111318] border border-white/5 rounded-2xl p-sm flex items-center justify-center h-80 sm:h-[400px] relative group overflow-hidden">
              <img 
                src={images[activeThumbIndex]} 
                alt={product.name}
                className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-110" 
              />
              <div className="absolute bottom-3 right-3 bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-full text-[10px] text-white font-bold tracking-wider flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                <span>ZOOM OVERLAY ACTIVE</span>
              </div>
            </div>

            {/* Thumbnails list */}
            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-sm">
                {images.map((thumb, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveThumbIndex(idx)}
                    className={`bg-[#111318] border rounded-xl p-2 h-20 sm:h-24 flex items-center justify-center transition-all cursor-pointer ${
                      activeThumbIndex === idx 
                        ? 'border-secondary ring-2 ring-secondary/20' 
                        : 'border-white/5 hover:border-secondary'
                    }`}
                  >
                    <img src={thumb} alt="thumbnail" className="max-h-full max-w-full object-contain" />
                  </button>
                ))}
              </div>
            )}

            {/* Warehouse stock metadata */}
            <div className="p-md bg-surface-container border border-white/5 rounded-xl space-y-2">
              <div className="flex items-center gap-xs text-xs font-bold text-white">
                <MapPin className="w-4 h-4 text-secondary" />
                <span>WAREHOUSE LOGISTICS</span>
              </div>
              <p className="text-xs text-slate-400">
                Stock is currently stored at <span className="font-bold text-white">{product.warehouse || 'Tripureshwor Warehouse, Kathmandu'}</span>. Safe, heavy cargo dispatch can be processed immediately.
              </p>
            </div>
          </div>

          {/* Right Column: Product details content (Span 7) */}
          <div className="lg:col-span-7 space-y-lg">
            
             {/* Header info */}
            <div>
              <div className="flex items-center gap-xs flex-wrap mb-2">
                <span className="bg-secondary/10 text-secondary text-xs font-bold px-3 py-1 rounded border border-secondary/20">
                  {product.brand || 'Authorized Dealer'}
                </span>
                <span className="text-xs text-slate-400">• {product.category}</span>
              </div>
              
              <h1 className="font-display-lg text-headline-md sm:text-headline-lg font-extrabold text-white leading-tight mb-3">
                {product.name}
              </h1>

              {/* Star rating summary */}
              <div className="flex items-center gap-md py-1">
                <div className="flex items-center gap-0.5 text-secondary">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`w-4 h-4 ${
                        i < Math.floor(product.rating || 4.5) 
                          ? 'fill-secondary' 
                          : 'text-slate-600'
                      }`} 
                    />
                  ))}
                  <span className="font-bold text-white text-sm ml-1">
                    {product.rating || 4.5}
                  </span>
                </div>
                <span className="text-xs text-slate-400 font-medium">
                  {reviews.length} Verified Customer Reviews
                </span>
                <span className="text-green-400 bg-green-950/40 border border-green-500/20 px-2.5 py-0.5 rounded-full text-xs font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 100% Genuine
                </span>
              </div>
            </div>

            {/* Price Section */}
            <div className="p-md bg-surface-container rounded-2xl flex flex-wrap items-center justify-between gap-md border border-white/5">
              <div>
                <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">
                  MSRP Contractor Rate
                </div>
                <div className="flex items-center gap-md">
                  <span className="font-display-lg text-headline-lg font-extrabold text-secondary">
                    NPR {product.price.toLocaleString()}
                  </span>
                  {product.originalPrice && (
                    <>
                      <span className="text-base text-slate-500 line-through font-medium">
                        NPR {product.originalPrice.toLocaleString()}
                      </span>
                      <span className="bg-error text-white font-bold text-xs px-2.5 py-1 rounded-md">
                        -{Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% DISCOUNT
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div>
                <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                  product.stock && product.stock > 0
                    ? 'bg-green-950/40 text-green-400 border border-green-500/20'
                    : 'bg-yellow-950/40 text-yellow-400 border border-yellow-500/20'
                }`}>
                  {product.stock && product.stock > 0 
                    ? `In Stock (${product.stock} Units Available)` 
                    : 'Low Stock Alert'}
                </span>
                <p className="text-[10px] text-slate-400 mt-1.5 text-right">Inside Kathmandu Valley</p>
              </div>
            </div>

            {/* Description */}
            <p className="text-on-surface-variant text-sm sm:text-base leading-relaxed">
              {product.description}
            </p>

            {/* Actions panel */}
            <div className="space-y-md border-t border-b border-white/5 py-md">
              <div className="flex flex-wrap items-center gap-md">
                
                {/* Quantity input */}
                <div className="flex items-center border border-white/10 rounded-lg bg-[#050608] overflow-hidden h-12">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 text-slate-300 hover:bg-white/5 transition-all text-xl font-bold h-full"
                  >
                    -
                  </button>
                  <span className="px-5 font-bold text-white text-sm min-w-[36px] text-center">
                    {quantity}
                  </span>
                  <button 
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-4 text-slate-300 hover:bg-white/5 transition-all text-xl font-bold h-full"
                  >
                    +
                  </button>
                </div>

                {/* Primary Add to Cart */}
                <button 
                  onClick={() => {
                    onAddToCart(product, quantity);
                    alert(`${quantity} unit(s) of ${product.name} added to your cart.`);
                  }}
                  className="flex-grow min-w-[180px] bg-secondary text-black font-bold h-12 rounded-lg hover:bg-[#A67C00] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md text-sm md:text-base"
                >
                  <ShoppingCart className="w-5 h-5" /> Add to Cart
                </button>

                {/* Submit RFQ / Bulk Order button */}
                <button 
                  onClick={() => setShowRfqForm(true)}
                  className="px-6 bg-transparent border-2 border-secondary text-secondary hover:bg-secondary hover:text-black font-bold h-12 rounded-lg transition-all text-sm cursor-pointer flex items-center gap-2"
                >
                  <ClipboardList className="w-4 h-4" /> Bulk Order / RFQ
                </button>
              </div>

              {/* Warranties pill metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-sm text-xs text-on-surface-variant mt-md">
                <div className="flex items-center gap-xs bg-surface-container-low p-2 rounded-lg">
                  <ShieldCheck className="w-4 h-4 text-green-600" />
                  <span>6 Months Bosch Warranty</span>
                </div>
                <div className="flex items-center gap-xs bg-surface-container-low p-2 rounded-lg">
                  <PackageCheck className="w-4 h-4 text-green-600" />
                  <span>Verified Safe Transit</span>
                </div>
                <div className="flex items-center gap-xs bg-surface-container-low p-2 rounded-lg">
                  <AlertTriangle className="w-4 h-4 text-yellow-600" />
                  <span>Bulk Discount Eligible</span>
                </div>
              </div>
            </div>

            {/* Technical specs table */}
            {product.specs && Object.keys(product.specs).length > 0 && (
              <div className="space-y-md">
                <h3 className="font-display-lg text-headline-sm font-bold text-white flex items-center gap-xs">
                  <FileText className="w-4 h-4 text-secondary" /> Technical Specifications
                </h3>
                <div className="border border-white/5 rounded-xl overflow-hidden shadow-sm bg-[#111318]">
                  <table className="w-full text-left border-collapse text-xs md:text-sm">
                    <thead>
                      <tr className="bg-[#050608] border-b border-white/5 font-bold text-white">
                        <th className="p-sm">Parameters</th>
                        <th className="p-sm">Rating / Performance Metric</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {Object.entries(product.specs).map(([key, value]) => (
                        <tr key={key} className="hover:bg-white/5">
                          <td className="p-sm font-semibold text-white">{key}</td>
                          <td className="p-sm text-slate-400">{value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* Frequently Bought Together Segment */}
      <section className="w-full max-w-container-max mx-auto px-gutter mt-xl border-t border-white/5 pt-xl">
        <div className="bg-surface-container border border-white/5 rounded-2xl p-md sm:p-lg">
          <h3 className="font-display-lg text-headline-sm font-bold text-white mb-md">
            Frequently Bought Together (Save on Shipping)
          </h3>

          <div className="flex flex-col xl:flex-row gap-lg items-center justify-between">
            
            {/* Visual flow chain */}
            <div className="flex flex-wrap items-center gap-md">
              {/* Product 1: The current drill */}
              <div className="flex items-center gap-sm">
                <div className="w-20 h-20 bg-[#050608] border border-white/5 p-2 rounded-xl flex items-center justify-center">
                  <img src={product.image} alt={product.name} className="max-h-full max-w-full object-contain" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-xs line-clamp-1 max-w-[150px]">{product.name}</h4>
                  <p className="text-secondary font-bold text-xs">NPR {product.price.toLocaleString()}</p>
                </div>
              </div>

              {/* Add Symbol */}
              <div className="text-xl font-bold text-slate-600">+</div>

              {/* Accessories */}
              {FREQUENTLY_BOUGHT.map((item) => (
                <div key={item.id} className="flex items-center gap-sm">
                  <div className="w-20 h-20 bg-[#050608] border border-white/5 p-2 rounded-xl flex items-center justify-center relative">
                    <img src={item.image} alt={item.name} className="max-h-full max-w-full object-contain" />
                    {/* Checkbox */}
                    <input 
                      type="checkbox"
                      checked={selectedBundleIds.includes(item.id)}
                      onChange={() => handleToggleBundle(item.id)}
                      className="absolute top-1 left-1 w-4 h-4 rounded text-secondary border-white/10 bg-black focus:ring-secondary cursor-pointer"
                    />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs line-clamp-1 max-w-[150px]">{item.name}</h4>
                    <p className="text-secondary font-bold text-xs">NPR {item.price.toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Calculated Bundle summary box */}
            <div className="p-md bg-[#050608] border border-white/10 rounded-xl min-w-[280px] text-center xl:text-left shadow-sm">
              <span className="text-[10px] font-bold text-secondary uppercase tracking-widest block mb-1">PRO BUNDLE SAVINGS</span>
              <div className="text-xs text-slate-400 mb-2">
                Selected {selectedBundleIds.length} accessories
              </div>
              
              <div className="mb-4">
                <span className="text-headline-md font-extrabold text-white block">
                  Total: NPR {(product.price + selectedBundleTotal).toLocaleString()}
                </span>
              </div>

              <button 
                onClick={handleAddBundleToCart}
                className="w-full py-2.5 bg-secondary text-black font-bold rounded-lg hover:bg-[#A67C00] active:scale-98 transition-all text-xs flex items-center justify-center gap-2 cursor-pointer shadow"
              >
                Add Selected Bundle to Cart <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* Customer Reviews segment */}
      <section className="w-full max-w-container-max mx-auto px-gutter mt-xl border-t border-white/5 pt-xl space-y-md">
        
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display-lg text-headline-sm font-bold text-white">
              Contractor &amp; Customer Reviews
            </h3>
            <p className="text-xs text-slate-400">Read genuine feedback from active construction projects in Nepal.</p>
          </div>
          
          <button 
            onClick={() => setShowReviewForm(!showReviewForm)}
            className="px-4 py-2 bg-secondary text-black text-xs font-bold rounded hover:bg-[#A67C00] transition-colors cursor-pointer"
          >
            {showReviewForm ? 'Cancel Review' : 'Write a Review'}
          </button>
        </div>

        {/* Dynamic Star Distribution Breakdown Chart */}
        {(() => {
          const totalReviews = reviews.length;
          const averageRating = totalReviews > 0 
            ? (reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1) 
            : '0.0';
          
          const ratingDistribution = [5, 4, 3, 2, 1].map(stars => {
            const count = reviews.filter(r => r.rating === stars).length;
            const percentage = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
            return { stars, count, percentage };
          });

          return (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-surface-container border border-white/5 p-6 rounded-2xl">
              <div className="flex flex-col items-center justify-center text-center border-b md:border-b-0 md:border-r border-white/10 pb-6 md:pb-0">
                <span className="text-5xl font-extrabold font-mono text-white">{averageRating}</span>
                <div className="flex gap-0.5 my-2">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`w-5 h-5 ${
                        i < Math.round(Number(averageRating)) ? 'fill-secondary text-secondary' : 'text-slate-600'
                      }`} 
                    />
                  ))}
                </div>
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">{totalReviews} Global Ratings</span>
              </div>

              <div className="md:col-span-2 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Rating Distribution</h4>
                {ratingDistribution.map((dist) => (
                  <div key={dist.stars} className="flex items-center gap-3 text-xs">
                    <span className="w-12 font-bold text-slate-400 text-right">{dist.stars} Star</span>
                    <div className="flex-grow h-2.5 bg-black/40 rounded-full overflow-hidden border border-white/5">
                      <div 
                        className="h-full bg-[#D4AF37] rounded-full transition-all duration-500" 
                        style={{ width: `${dist.percentage}%` }}
                      ></div>
                    </div>
                    <span className="w-10 text-slate-400 font-semibold text-right">{dist.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {/* Review Form slide down */}
        {showReviewForm && (
          <form 
            onSubmit={handleReviewSubmit}
            className="bg-surface-container border border-white/10 p-md rounded-xl space-y-md max-w-xl"
          >
            <h4 className="font-bold text-white text-sm">Write Your Genuine Feedback</h4>
            
            {currentUser ? (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-lg font-bold">
                Logged in as verified contractor: {currentUser.name}
              </div>
            ) : (
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs rounded-lg font-bold">
                Please log in to submit reviews connected to your corporate account.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Your Name</label>
                <input 
                  type="text" 
                  required
                  disabled={!!currentUser}
                  value={newReview.author}
                  onChange={(e) => setNewReview({ ...newReview, author: e.target.value })}
                  placeholder="e.g., Sunil Bajracharya"
                  className="w-full bg-[#050608] border border-white/10 p-2 rounded text-xs focus:ring-1 focus:ring-secondary text-white disabled:opacity-60"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Your Location (City)</label>
                <input 
                  type="text"
                  disabled={!!currentUser}
                  value={newReview.location}
                  onChange={(e) => setNewReview({ ...newReview, location: e.target.value })}
                  placeholder="e.g., Tripureshwor, Kathmandu"
                  className="w-full bg-[#050608] border border-white/10 p-2 rounded text-xs focus:ring-1 focus:ring-secondary text-white disabled:opacity-60"
                />
              </div>
            </div>

            {/* Rating selector */}
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Your Star Rating</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setNewReview({ ...newReview, rating: star })}
                    className="p-1 cursor-pointer transition-transform hover:scale-110"
                  >
                    <Star className={`w-5 h-5 ${star <= newReview.rating ? 'fill-[#D4AF37] text-[#D4AF37]' : 'text-slate-600'}`} />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Your Comment Details</label>
              <textarea 
                required
                value={newReview.comment}
                onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                placeholder="Share your experience using this product..."
                rows={3}
                className="w-full bg-[#050608] border border-white/10 p-2 rounded text-xs focus:ring-1 focus:ring-secondary text-white"
              />
            </div>

            <button 
              type="submit"
              disabled={!currentUser}
              className="px-6 py-2 bg-secondary text-black text-xs font-bold rounded shadow hover:bg-[#A67C00] transition-all disabled:opacity-50 cursor-pointer"
            >
              Publish Review
            </button>
          </form>
        )}

        {/* Reviews list */}
        <div className="space-y-sm">
          {reviews.length === 0 ? (
            <div className="text-center py-6 text-slate-500 text-xs">
              No reviews published yet for this hardware item. Be the first to publish a review!
            </div>
          ) : (
            reviews.map((rev) => (
              <div 
                key={rev.id}
                className="bg-surface-container border border-white/5 p-md rounded-xl space-y-2 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-white text-sm">{rev.author}</span>
                    <span className="text-xs text-slate-400 ml-2">({rev.location || 'Nepal'})</span>
                  </div>
                  <span className="text-xs text-slate-500">{rev.date}</span>
                </div>

                {/* Stars */}
                <div className="flex gap-0.5 text-[#D4AF37]">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`w-3.5 h-3.5 ${
                        i < rev.rating ? 'fill-[#D4AF37] text-[#D4AF37]' : 'text-slate-600'
                      }`} 
                    />
                  ))}
                </div>

                <p className="text-slate-300 text-sm leading-relaxed">
                  {rev.comment}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-white/5 mt-2">
                  {rev.isVerified ? (
                    <div className="text-[10px] text-emerald-400 font-bold uppercase flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> VERIFIED CONTRACTOR PURCHASE
                    </div>
                  ) : (
                    <div></div>
                  )}
                  
                  <button
                    onClick={() => handleUpvoteReview(rev.id)}
                    className="flex items-center gap-1.5 px-2.5 py-1 hover:bg-white/5 border border-white/10 rounded-full text-[10px] text-slate-400 hover:text-white transition-all cursor-pointer"
                  >
                    <ThumbsUp className="w-3 h-3 text-[#D4AF37]" /> Helpful ({rev.helpfulVotes || 0})
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

      </section>

      {/* RFQ Floating form dialog */}
      {showRfqForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-[#111318] w-full max-w-lg rounded-xl shadow-2xl overflow-hidden border border-white/10">
            
            {/* Header */}
            <div className="bg-[#050608] text-white p-md flex items-center justify-between border-b border-white/5">
              <h3 className="font-bold text-headline-sm font-display-lg text-[#D4AF37]">Direct Contractor RFQ</h3>
              <button 
                onClick={() => setShowRfqForm(false)}
                className="text-white/80 hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleRfqSubmit} className="p-md space-y-md">
              {rfqSubmitted ? (
                <div className="py-xl text-center space-y-md flex flex-col items-center">
                  <div className="w-16 h-16 bg-green-950/55 text-green-400 rounded-full flex items-center justify-center border border-green-500/20">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h4 className="font-bold text-headline-sm text-white">RFQ Received!</h4>
                  <p className="text-slate-400 text-sm max-w-sm">
                    Thank you! An engineer from Jayswal Hardware House has received your specifications for {product.name} and will contact you shortly.
                  </p>
                </div>
              ) : (
                <>
                  <p className="text-xs text-slate-400">
                    Ready to place a high-volume request? Provide your desired quantities below, and our team will get back to you with custom freight logistics.
                  </p>
                  
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Company Name</label>
                    <input 
                      type="text" 
                      required 
                      placeholder="e.g., Nepal Hydropower Constructors"
                      className="w-full bg-[#050608] border border-white/10 text-white px-sm py-2 rounded focus:ring-2 focus:ring-[#D4AF37]/50 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-sm">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Quantity Requested</label>
                      <input 
                        type="number" 
                        required
                        min="5"
                        placeholder="e.g., 20"
                        className="w-full bg-[#050608] border border-white/10 text-white px-sm py-2 rounded focus:ring-2 focus:ring-[#D4AF37]/50 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Required Delivery Date</label>
                      <input 
                        type="date" 
                        required
                        className="w-full bg-[#050608] border border-white/10 text-white px-sm py-2 rounded focus:ring-2 focus:ring-[#D4AF37]/50 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Project Delivery Site</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g., Pokhara Sector 4, Gandaki"
                      className="w-full bg-[#050608] border border-white/10 text-white px-sm py-2 rounded focus:ring-2 focus:ring-[#D4AF37]/50 text-xs"
                    />
                  </div>

                  <div className="flex justify-end gap-sm pt-md border-t border-white/10">
                    <button 
                      type="button"
                      onClick={() => setShowRfqForm(false)}
                      className="px-4 py-2 border border-white/10 text-slate-400 rounded hover:bg-white/5 text-xs"
                    >
                      Close
                    </button>
                    <button 
                      type="submit"
                      className="px-6 py-2 bg-secondary text-black rounded font-bold hover:bg-[#A67C00] text-xs shadow-md"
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
