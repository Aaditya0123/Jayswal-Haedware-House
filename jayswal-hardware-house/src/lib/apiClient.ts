import { Product, Order, Customer, Employee, AdminAccount, Coupon, Review, PurchaseOrder, Supplier, StoreSettings } from '../types';

const API_BASE = '/api';

// Helper to construct authenticated headers
const getHeaders = (headers: HeadersInit = {}): HeadersInit => {
  const token = localStorage.getItem('accessToken');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...headers
  };
};

// High-integrity fetch client with auto-JWT refresh loop
async function fetchWithAuth(url: string, options: RequestInit = {}): Promise<Response> {
  options.headers = getHeaders(options.headers);
  let res = await fetch(url, options);

  // Catch expired Access Tokens (status 403) and try to refresh using the refresh token
  if (res.status === 403) {
    const refreshToken = localStorage.getItem('refreshToken');
    if (refreshToken) {
      try {
        const refreshRes = await fetch(`${API_BASE}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken })
        });
        
        if (refreshRes.ok) {
          const data = await refreshRes.json();
          localStorage.setItem('accessToken', data.accessToken);
          localStorage.setItem('refreshToken', data.refreshToken);
          
          // Re-inject the refreshed token and retry request
          options.headers = getHeaders(options.headers);
          res = await fetch(url, options);
        } else {
          // Stale refresh token. Clear sessions.
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
        }
      } catch (err) {
        console.error('Session refresh error:', err);
      }
    }
  }
  return res;
}

export const apiClient = {
  // Store settings
  async getSettings(): Promise<StoreSettings> {
    const res = await fetch(`${API_BASE}/settings`);
    if (!res.ok) throw new Error('Failed to load settings');
    return res.json();
  },
  async updateSettings(settings: Partial<StoreSettings>): Promise<StoreSettings> {
    const res = await fetchWithAuth(`${API_BASE}/settings`, {
      method: 'PUT',
      body: JSON.stringify(settings)
    });
    return res.json();
  },

  // Auth Operations
  async login(credentials: { email: string; password?: string; role?: string }) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: credentials.email,
        password: credentials.password || 'password',
        role: credentials.role
      })
    });
    if (!res.ok) {
      const err = await res.json();
      throw err; // propagates specific error like verification flags
    }
    const data = await res.json();
    if (data.accessToken) {
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
    }
    return data;
  },
  
  async register(customerData: any) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(customerData)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Registration failed');
    }
    return res.json();
  },

  async verifyEmail(email: string, token: string) {
    const res = await fetch(`${API_BASE}/auth/verify-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, token })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Email verification failed');
    }
    return res.json();
  },

  async resendVerification(email: string) {
    const res = await fetch(`${API_BASE}/auth/resend-verification`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to resend verification link');
    }
    return res.json();
  },

  async forgotPassword(email: string) {
    const res = await fetch(`${API_BASE}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Password recovery dispatch failed');
    }
    return res.json();
  },

  async resetPassword(token: string, newPassword: string) {
    const res = await fetch(`${API_BASE}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, newPassword })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Password reset failed');
    }
    return res.json();
  },

  async changePassword(newPassword: string, currentPassword?: string) {
    const res = await fetchWithAuth(`${API_BASE}/auth/change-password`, {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to update password');
    }
    return res.json();
  },

  // Customer Dashboard Profile Services
  async getCustomerProfile(): Promise<Customer> {
    const res = await fetchWithAuth(`${API_BASE}/customer/profile`);
    if (!res.ok) throw new Error('Failed to fetch profile details');
    return res.json();
  },

  async updateCustomerProfile(profile: Partial<Customer>): Promise<Customer> {
    const res = await fetchWithAuth(`${API_BASE}/customer/profile`, {
      method: 'PUT',
      body: JSON.stringify(profile)
    });
    if (!res.ok) throw new Error('Failed to update profile info');
    return res.json();
  },

  async deleteCustomerProfile(): Promise<any> {
    const res = await fetchWithAuth(`${API_BASE}/customer/profile`, {
      method: 'DELETE'
    });
    if (!res.ok) throw new Error('Failed to delete account');
    return res.json();
  },

  async getCustomerOrders(): Promise<Order[]> {
    const res = await fetchWithAuth(`${API_BASE}/customer/orders`);
    if (!res.ok) throw new Error('Failed to fetch personal orders');
    return res.json();
  },

  async getCustomerNotifications(): Promise<any[]> {
    const res = await fetchWithAuth(`${API_BASE}/customer/notifications`);
    if (!res.ok) throw new Error('Failed to load notifications');
    return res.json();
  },

  // Wishlist Services
  async getWishlist(): Promise<Product[]> {
    const res = await fetchWithAuth(`${API_BASE}/wishlist`);
    if (!res.ok) throw new Error('Failed to fetch persistent wishlist');
    return res.json();
  },

  async addToWishlist(productId: string): Promise<any> {
    const res = await fetchWithAuth(`${API_BASE}/wishlist`, {
      method: 'POST',
      body: JSON.stringify({ productId })
    });
    if (!res.ok) throw new Error('Failed to add to wishlist');
    return res.json();
  },

  async removeFromWishlist(productId: string): Promise<any> {
    const res = await fetchWithAuth(`${API_BASE}/wishlist/${productId}`, {
      method: 'DELETE'
    });
    if (!res.ok) throw new Error('Failed to remove from wishlist');
    return res.json();
  },

  // Nepalese Shipping Surcharge Calculator
  async calculateShipping(params: { province: string; district: string; totalWeightKg: number; totalOrderValue: number }): Promise<any> {
    const res = await fetch(`${API_BASE}/shipping/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });
    if (!res.ok) throw new Error('Failed to calculate shipping surcharge');
    return res.json();
  },

  // Products Catalog API
  async getProducts(params?: { category?: string; search?: string; sort?: string }): Promise<{ products: Product[]; total: number }> {
    const query = new URLSearchParams();
    if (params?.category) query.set('category', params.category);
    if (params?.search) query.set('search', params.search);
    if (params?.sort) query.set('sort', params.sort);

    const res = await fetch(`${API_BASE}/products?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to load products');
    return res.json();
  },
  async createProduct(product: Partial<Product>): Promise<Product> {
    const res = await fetchWithAuth(`${API_BASE}/products`, {
      method: 'POST',
      body: JSON.stringify(product)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to create product SKU');
    }
    return res.json();
  },
  async updateProduct(id: string, product: Partial<Product>): Promise<Product> {
    const res = await fetchWithAuth(`${API_BASE}/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(product)
    });
    if (!res.ok) throw new Error('Failed to update product SKU');
    return res.json();
  },
  async deleteProduct(id: string): Promise<void> {
    const res = await fetchWithAuth(`${API_BASE}/products/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete product SKU');
  },

  // Categories API
  async getCategories(): Promise<string[]> {
    const res = await fetch(`${API_BASE}/categories`);
    if (!res.ok) throw new Error('Failed to load categories');
    return res.json();
  },
  async createCategory(name: string): Promise<string> {
    const res = await fetchWithAuth(`${API_BASE}/categories`, {
      method: 'POST',
      body: JSON.stringify({ name })
    });
    return res.json();
  },
  async deleteCategory(name: string): Promise<void> {
    await fetchWithAuth(`${API_BASE}/categories/${name}`, { method: 'DELETE' });
  },

  // Orders Admin / Placement API
  async getOrders(): Promise<Order[]> {
    const res = await fetchWithAuth(`${API_BASE}/orders`);
    if (!res.ok) throw new Error('Failed to load orders');
    return res.json();
  },
  async createOrder(orderData: any): Promise<Order> {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to process order checkout');
    }
    return res.json();
  },
  async updateOrderStatus(id: string, status: string): Promise<Order> {
    const res = await fetchWithAuth(`${API_BASE}/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    return res.json();
  },

  // Coupons API
  async validateCoupon(code: string, orderValue: number): Promise<Coupon> {
    const res = await fetch(`${API_BASE}/coupons/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, orderValue })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Invalid Coupon Code');
    }
    return res.json();
  },

  // ERP Supply Procurement APIs
  async getSuppliers(): Promise<Supplier[]> {
    const res = await fetchWithAuth(`${API_BASE}/erp/suppliers`);
    return res.json();
  },
  async createSupplier(supplier: Partial<Supplier>): Promise<Supplier> {
    const res = await fetchWithAuth(`${API_BASE}/erp/suppliers`, {
      method: 'POST',
      body: JSON.stringify(supplier)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to register supplier');
    }
    return res.json();
  },
  async getPurchaseOrders(): Promise<PurchaseOrder[]> {
    const res = await fetchWithAuth(`${API_BASE}/erp/purchase-orders`);
    return res.json();
  },
  async createPurchaseOrder(supplierId: string, items: any[]): Promise<PurchaseOrder> {
    const res = await fetchWithAuth(`${API_BASE}/erp/purchase-orders`, {
      method: 'POST',
      body: JSON.stringify({ supplierId, items })
    });
    return res.json();
  },
  async receivePurchaseOrder(id: string): Promise<PurchaseOrder> {
    const res = await fetchWithAuth(`${API_BASE}/erp/purchase-orders/${id}/receive`, { method: 'PATCH' });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to process restock');
    }
    return res.json();
  },
  async getInventoryHistory(): Promise<any[]> {
    const res = await fetchWithAuth(`${API_BASE}/erp/inventory-history`);
    return res.json();
  },

  // Product Reviews Full-Stack Services
  async getReviews(productId: string): Promise<Review[]> {
    const res = await fetch(`${API_BASE}/products/${productId}/reviews`);
    return res.json();
  },
  async submitReview(productId: string, rating: number, comment: string, images?: string[]): Promise<Review> {
    const res = await fetchWithAuth(`${API_BASE}/products/${productId}/reviews`, {
      method: 'POST',
      body: JSON.stringify({ rating, comment, images })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to submit review');
    }
    return res.json();
  },
  async upvoteReview(productId: string, reviewId: string): Promise<any> {
    const res = await fetch(`${API_BASE}/products/${productId}/reviews/${reviewId}/helpful`, {
      method: 'POST'
    });
    return res.json();
  },
  async moderateReviewStatus(productId: string, reviewId: string, status: 'Approved' | 'Rejected' | 'Pending'): Promise<any> {
    const res = await fetchWithAuth(`${API_BASE}/products/${productId}/reviews/${reviewId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    return res.json();
  },

  // Admin and Business Analytics KPIs
  async getAnalytics(): Promise<any> {
    const res = await fetchWithAuth(`${API_BASE}/analytics`);
    return res.json();
  },

  // Low Stock Warnings & Notifications
  async getNotifications(): Promise<any[]> {
    const res = await fetchWithAuth(`${API_BASE}/notifications`);
    return res.json();
  },
  async readAllNotifications(): Promise<void> {
    await fetchWithAuth(`${API_BASE}/notifications/read-all`, { method: 'PATCH' });
  }
};
