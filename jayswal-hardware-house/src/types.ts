export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  image: string;
  isSale?: boolean;
  isPopular?: boolean;
  brand: string;
  description: string;
  thumbnails?: string[];
  specs?: { [key: string]: string };
  stock: number;
  warehouse: string;
  rating: number;
  reviewsCount: number;
  barcode?: string;
  supplierId?: string;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  icon?: string;
}

export interface Brand {
  id: string;
  name: string;
  logoUrl?: string;
  country?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  passwordHash?: string;
  phone?: string;
  address?: string;
  shippingAddress?: {
    street: string;
    city: string;
    state: string;
    zip: string;
  };
  billingAddress?: {
    street: string;
    city: string;
    state: string;
    zip: string;
  };
  rewardPoints: number;
  isVerified: boolean;
  verificationToken?: string;
  resetPasswordToken?: string;
  resetPasswordExpires?: string;
  savedPaymentMethods?: { id: string; type: string; details: string; cardHolder: string }[];
  createdAt: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  passwordHash?: string;
  role: 'Store Manager' | 'Warehouse Staff' | 'Delivery Driver' | 'Sales Rep';
  warehouse: string;
  isVerified: boolean;
  resetPasswordToken?: string;
  resetPasswordExpires?: string;
  createdAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  customerId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  items: OrderItem[];
  amount: number;
  discount: number;
  tax: number;
  shippingFee: number;
  total: number;
  paymentMethod: 'Cash on Delivery' | 'eSewa' | 'Khalti' | 'Fonepay' | 'Bank Transfer';
  paymentStatus: 'Pending' | 'Paid' | 'Refunded';
  status: 'Pending' | 'Packed' | 'Shipped' | 'Delivered' | 'Cancelled';
  shippingAddress: string;
  notes?: string;
  date: string;
  invoiceUrl?: string;
}

export interface Invoice {
  id: string;
  orderId: string;
  invoiceNumber: string;
  issuedAt: string;
  dueDate: string;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderValue: number;
  expiryDate: string;
  isActive: boolean;
}

export interface Review {
  id: string;
  productId: string;
  author: string;
  location?: string;
  rating: number;
  comment: string;
  date: string;
  isVerified: boolean;
  helpfulVotes?: number;
  images?: string[];
  status?: 'Pending' | 'Approved' | 'Rejected';
}

export interface StockAlert {
  id: string;
  name: string;
  inStock: string;
  threshold: string;
  status: 'Critical' | 'Warning';
}

export interface WishlistItem {
  productId: string;
  customerId: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
}

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  supplierName: string;
  items: {
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
  }[];
  totalAmount: number;
  status: 'Draft' | 'Sent' | 'Received' | 'Cancelled';
  orderedDate: string;
  receivedDate?: string;
}

export interface InventoryHistory {
  id: string;
  productId: string;
  productName: string;
  changeQuantity: number;
  type: 'Purchase Order' | 'Sales Order' | 'Audit' | 'Manual Adjustment';
  warehouse: string;
  updatedBy: string;
  timestamp: string;
}

export interface StoreSettings {
  phone: string;
  whatsapp: string;
  whatsappNumber: string;
  email: string;
  address: string;
  experienceYears: number;
  mapsQuery: string;
  brandName: string;
  tagline: string;
  taxRate: number;
  shippingRate: number;
}

export interface AdminAccount {
  id: string;
  name: string;
  email: string;
  passwordHash?: string;
  role: 'Super Admin' | 'Inventory Admin' | 'Sales Admin' | 'Administrator' | 'Store Manager' | 'Inventory Specialist' | 'Logistics Coordinator';
  permissions?: string[];
  resetPasswordToken?: string;
  resetPasswordExpires?: string;
  createdAt: string;
  forcePasswordChange?: boolean;
}

export type ScreenMode = 'home' | 'detail' | 'admin' | 'category' | 'customer' | 'employee' | 'compare';
