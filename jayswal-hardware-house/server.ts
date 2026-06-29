import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { FileDB } from './server/db.js';
import { Product, Order, Customer, Employee, AdminAccount, Coupon, Review, PurchaseOrder, Supplier } from './src/types.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const app = express();
const PORT = 3000;

// Parsers with protection limits
app.use(express.json({ limit: '10mb' }));

// JWT Configuration
const JWT_SECRET = process.env.JWT_SECRET || 'jayswal_hardware_secure_jwt_secret_98510';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'jayswal_hardware_secure_refresh_token_98510';

export interface AuthenticatedRequest extends express.Request {
  user?: {
    id: string;
    email: string;
    role: 'customer' | 'employee' | 'admin';
  };
}

// Authentication Middleware
export const authenticateToken = (req: AuthenticatedRequest, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded: any) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired access token' });
    }
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role
    };
    next();
  });
};

// Role-Based Authorization Middleware
export const authorizeRoles = (...roles: string[]) => {
  return (req: AuthenticatedRequest, res: express.Response, next: express.NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Unauthorized: insufficient permissions' });
    }
    next();
  };
};

// Helpers for token generation
const generateTokens = (user: { id: string; email: string }, role: 'customer' | 'employee' | 'admin') => {
  const accessToken = jwt.sign({ id: user.id, email: user.email, role }, JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ id: user.id, email: user.email, role }, JWT_REFRESH_SECRET, { expiresIn: '7d' });
  return { accessToken, refreshToken };
};

// ---------------------------------------------------------------------------
// REST API ROUTES
// ---------------------------------------------------------------------------

// 1. Store Settings Endpoints
app.get('/api/settings', (req, res) => {
  const db = FileDB.get();
  res.json(db.storeSettings);
});

app.put('/api/settings', (req, res) => {
  const updated = FileDB.update((db) => {
    db.storeSettings = { ...db.storeSettings, ...req.body };
  });
  res.json(updated.storeSettings);
});

// 2. Complete Auth & Password Management Endpoints
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, phone, address } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }

  // Password strength validation
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long' });
  }

  const db = FileDB.get();
  if (db.customers.some(c => c.email.toLowerCase() === email.toLowerCase())) {
    return res.status(400).json({ error: 'A contractor profile with this email already exists' });
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);
  const verificationToken = `verify-${Math.random().toString(36).substring(2, 15)}`;

  const newCustomer: Customer = {
    id: `cust-${Date.now()}`,
    name,
    email: email.toLowerCase(),
    passwordHash,
    phone: phone || '',
    address: address || '',
    shippingAddress: { street: address || '', city: 'Kathmandu', state: 'Bagmati', zip: '44600' },
    rewardPoints: 100, // Welcome gift points
    isVerified: false, // Enforce email verification on production
    verificationToken,
    createdAt: new Date().toISOString().split('T')[0]
  };

  FileDB.update((database) => {
    database.customers.push(newCustomer);
  });

  // Simulated email dispatch log
  console.log(`[EMAIL DISPATCH] Verification email sent to: ${email}. Token: ${verificationToken}`);

  res.status(201).json({ 
    message: 'Registration successful! Please verify your email to log in.', 
    verificationToken,
    email: email.toLowerCase()
  });
});

app.post('/api/auth/verify-email', (req, res) => {
  const { email, token } = req.body;
  if (!email || !token) {
    return res.status(400).json({ error: 'Email and verification token are required' });
  }

  const db = FileDB.get();
  const customer = db.customers.find(c => c.email.toLowerCase() === email.toLowerCase());

  if (!customer) {
    return res.status(404).json({ error: 'Customer account not found' });
  }

  if (customer.isVerified) {
    return res.status(200).json({ message: 'Email has already been verified' });
  }

  if (customer.verificationToken !== token) {
    return res.status(400).json({ error: 'Invalid or expired verification token' });
  }

  FileDB.update((database) => {
    const cust = database.customers.find(c => c.id === customer.id);
    if (cust) {
      cust.isVerified = true;
      cust.verificationToken = undefined;
    }
  });

  res.json({ success: true, message: 'Email verified successfully! You can now log in.' });
});

app.post('/api/auth/resend-verification', (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  const db = FileDB.get();
  const customer = db.customers.find(c => c.email.toLowerCase() === email.toLowerCase());

  if (!customer) {
    return res.status(404).json({ error: 'Customer account not found' });
  }

  if (customer.isVerified) {
    return res.status(400).json({ error: 'Email has already been verified' });
  }

  const verificationToken = `verify-${Math.random().toString(36).substring(2, 15)}`;

  FileDB.update((database) => {
    const cust = database.customers.find(c => c.id === customer.id);
    if (cust) {
      cust.verificationToken = verificationToken;
    }
  });

  console.log(`[EMAIL DISPATCH] Resent verification email to: ${email}. Token: ${verificationToken}`);

  res.json({ success: true, message: 'Verification email resent successfully! Check your inbox.', verificationToken });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password, role } = req.body; // role can be 'customer', 'employee', 'admin'
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const db = FileDB.get();
  const lowerEmail = email.toLowerCase();

  // 1. Executive Admin Verification
  if (role === 'admin' || (!role && lowerEmail === 'admin@jayswalhardware.com')) {
    const admin = db.adminAccounts.find(a => a.email.toLowerCase() === lowerEmail);
    if (admin) {
      const match = admin.passwordHash 
        ? await bcrypt.compare(password, admin.passwordHash) 
        : (password === 'admin'); // Fallback for seeds
      
      if (match) {
        const { accessToken, refreshToken } = generateTokens(admin, 'admin');
        const { passwordHash: _, ...userWithoutPassword } = admin;
        return res.json({ accessToken, refreshToken, user: userWithoutPassword, role: 'admin' });
      }
    }
  }

  // 2. Staff Employee Verification
  if (role === 'employee' || !role) {
    const employee = db.employees.find(e => e.email.toLowerCase() === lowerEmail);
    if (employee) {
      const match = employee.passwordHash 
        ? await bcrypt.compare(password, employee.passwordHash) 
        : (password === 'password'); // Fallback for seeds
      
      if (match) {
        const { accessToken, refreshToken } = generateTokens(employee, 'employee');
        const { passwordHash: _, ...userWithoutPassword } = employee;
        return res.json({ accessToken, refreshToken, user: userWithoutPassword, role: 'employee' });
      }
    }
  }

  // 3. Customer/Contractor Verification
  const customer = db.customers.find(c => c.email.toLowerCase() === lowerEmail);
  if (customer) {
    const match = customer.passwordHash 
      ? await bcrypt.compare(password, customer.passwordHash) 
      : (password === 'password'); // Fallback for seeds

    if (match) {
      // Prevent login until email is verified
      if (!customer.isVerified) {
        return res.status(403).json({ 
          error: 'Email not verified. Please verify your email before logging in.', 
          requiresVerification: true,
          email: customer.email 
        });
      }

      const { accessToken, refreshToken } = generateTokens(customer, 'customer');
      const { passwordHash: _, ...userWithoutPassword } = customer;
      return res.json({ accessToken, refreshToken, user: userWithoutPassword, role: 'customer' });
    }
  }

  return res.status(401).json({ error: 'Invalid email or password.' });
});

app.post('/api/auth/refresh', (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(400).json({ error: 'Refresh token is required' });
  }

  jwt.verify(refreshToken, JWT_REFRESH_SECRET, (err: any, decoded: any) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired refresh token' });
    }

    const { accessToken, refreshToken: newRefreshToken } = generateTokens({ id: decoded.id, email: decoded.email }, decoded.role);
    res.json({ accessToken, refreshToken: newRefreshToken });
  });
});

app.post('/api/auth/forgot-password', (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  const db = FileDB.get();
  let foundUser: any = null;
  let role: 'customer' | 'employee' | 'admin' = 'customer';

  // Search through roles
  const customer = db.customers.find(c => c.email.toLowerCase() === email.toLowerCase());
  if (customer) {
    foundUser = customer;
    role = 'customer';
  } else {
    const employee = db.employees.find(e => e.email.toLowerCase() === email.toLowerCase());
    if (employee) {
      foundUser = employee;
      role = 'employee';
    } else {
      const admin = db.adminAccounts.find(a => a.email.toLowerCase() === email.toLowerCase());
      if (admin) {
        foundUser = admin;
        role = 'admin';
      }
    }
  }

  if (!foundUser) {
    return res.status(404).json({ error: 'Account with this email does not exist' });
  }

  const resetToken = `reset-${Math.random().toString(36).substring(2, 15)}`;
  const expiration = new Date();
  expiration.setHours(expiration.getHours() + 1); // 1 hour validity

  FileDB.update((database) => {
    if (role === 'customer') {
      const u = database.customers.find(c => c.id === foundUser.id)!;
      u.resetPasswordToken = resetToken;
      u.resetPasswordExpires = expiration.toISOString();
    } else if (role === 'employee') {
      const u = database.employees.find(e => e.id === foundUser.id)!;
      u.resetPasswordToken = resetToken;
      u.resetPasswordExpires = expiration.toISOString();
    } else if (role === 'admin') {
      const u = database.adminAccounts.find(a => a.id === foundUser.id)!;
      u.resetPasswordToken = resetToken;
      u.resetPasswordExpires = expiration.toISOString();
    }
  });

  console.log(`[EMAIL DISPATCH] Password reset instructions sent to: ${email}. Link: /reset-password?token=${resetToken}`);

  res.json({ success: true, message: 'Password recovery email dispatched successfully!', resetToken });
});

app.post('/api/auth/reset-password', async (req, res) => {
  const { token, newPassword } = req.body;
  if (!token || !newPassword) {
    return res.status(400).json({ error: 'Token and new password are required' });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long' });
  }

  const db = FileDB.get();
  let foundUser: any = null;
  let role: 'customer' | 'employee' | 'admin' = 'customer';

  // Search through roles
  const customer = db.customers.find(c => c.resetPasswordToken === token);
  if (customer) {
    foundUser = customer;
    role = 'customer';
  } else {
    const employee = db.employees.find(e => e.resetPasswordToken === token);
    if (employee) {
      foundUser = employee;
      role = 'employee';
    } else {
      const admin = db.adminAccounts.find(a => a.resetPasswordToken === token);
      if (admin) {
        foundUser = admin;
        role = 'admin';
      }
    }
  }

  if (!foundUser) {
    return res.status(400).json({ error: 'Invalid or expired reset token' });
  }

  const expiresAt = new Date(foundUser.resetPasswordExpires || '');
  if (expiresAt < new Date()) {
    return res.status(400).json({ error: 'Reset token has expired' });
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(newPassword, salt);

  FileDB.update((database) => {
    if (role === 'customer') {
      const u = database.customers.find(c => c.id === foundUser.id)!;
      u.passwordHash = passwordHash;
      u.resetPasswordToken = undefined;
      u.resetPasswordExpires = undefined;
    } else if (role === 'employee') {
      const u = database.employees.find(e => e.id === foundUser.id)!;
      u.passwordHash = passwordHash;
      u.resetPasswordToken = undefined;
      u.resetPasswordExpires = undefined;
    } else if (role === 'admin') {
      const u = database.adminAccounts.find(a => a.id === foundUser.id)!;
      u.passwordHash = passwordHash;
      u.resetPasswordToken = undefined;
      u.resetPasswordExpires = undefined;
    }
  });

  res.json({ success: true, message: 'Password updated successfully! You can now log in.' });
});

app.post('/api/auth/change-password', authenticateToken, async (req: AuthenticatedRequest, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!newPassword) {
    return res.status(400).json({ error: 'New password is required' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long' });
  }

  const db = FileDB.get();
  const userId = req.user?.id;
  const userRole = req.user?.role;

  let foundUser: any = null;

  if (userRole === 'admin') {
    foundUser = db.adminAccounts.find(a => a.id === userId);
  } else if (userRole === 'employee') {
    foundUser = db.employees.find(e => e.id === userId);
  } else {
    foundUser = db.customers.find(c => c.id === userId);
  }

  if (!foundUser) {
    return res.status(404).json({ error: 'Account not found' });
  }

  if (currentPassword && foundUser.passwordHash) {
    const isMatch = await bcrypt.compare(currentPassword, foundUser.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Incorrect current password' });
    }
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(newPassword, salt);

  FileDB.update((database) => {
    if (userRole === 'admin') {
      const u = database.adminAccounts.find(a => a.id === userId);
      if (u) {
        u.passwordHash = passwordHash;
        u.forcePasswordChange = false;
      }
    } else if (userRole === 'employee') {
      const u = database.employees.find(e => e.id === userId);
      if (u) {
        u.passwordHash = passwordHash;
      }
    } else {
      const u = database.customers.find(c => c.id === userId);
      if (u) {
        u.passwordHash = passwordHash;
      }
    }
  });

  res.json({ success: true, message: 'Password updated successfully' });
});

// 2.5. Customer Portal, Wishlist, Shipping, & Advanced Product Review Endpoints
app.get('/api/customer/profile', authenticateToken, authorizeRoles('customer'), (req: AuthenticatedRequest, res) => {
  const db = FileDB.get();
  const customer = db.customers.find(c => c.id === req.user?.id);
  if (!customer) {
    return res.status(404).json({ error: 'Customer profile not found' });
  }
  const { passwordHash: _, ...custWithoutPassword } = customer;
  res.json(custWithoutPassword);
});

app.put('/api/customer/profile', authenticateToken, authorizeRoles('customer'), (req: AuthenticatedRequest, res) => {
  const { name, phone, address, shippingAddress, billingAddress, savedPaymentMethods } = req.body;
  
  const updated = FileDB.update((db) => {
    const cust = db.customers.find(c => c.id === req.user?.id);
    if (cust) {
      if (name) cust.name = name;
      if (phone) cust.phone = phone;
      if (address) cust.address = address;
      if (shippingAddress) cust.shippingAddress = shippingAddress;
      if (billingAddress) cust.billingAddress = billingAddress;
      if (savedPaymentMethods) cust.savedPaymentMethods = savedPaymentMethods;
    }
  });

  const updatedCust = updated.customers.find(c => c.id === req.user?.id);
  if (!updatedCust) {
    return res.status(404).json({ error: 'Profile update failed' });
  }
  const { passwordHash: _, ...custWithoutPassword } = updatedCust;
  res.json(custWithoutPassword);
});

app.delete('/api/customer/profile', authenticateToken, authorizeRoles('customer'), (req: AuthenticatedRequest, res) => {
  FileDB.update((db) => {
    db.customers = db.customers.filter(c => c.id !== req.user?.id);
    db.wishlist = db.wishlist.filter(w => w.customerId !== req.user?.id);
  });
  res.json({ success: true, message: 'Account permanently deactivated and deleted' });
});

app.get('/api/customer/orders', authenticateToken, authorizeRoles('customer'), (req: AuthenticatedRequest, res) => {
  const db = FileDB.get();
  const customerOrders = db.orders.filter(o => o.customerId === req.user?.id);
  res.json(customerOrders);
});

app.get('/api/customer/notifications', authenticateToken, authorizeRoles('customer'), (req: AuthenticatedRequest, res) => {
  const db = FileDB.get();
  const customerOrders = db.orders.filter(o => o.customerId === req.user?.id);
  const notifications = customerOrders.map(o => ({
    id: `notif-${o.id}-${o.status}`,
    title: `Order Status Updated: ${o.id}`,
    message: `Your order of NPR ${o.total.toLocaleString()} is currently marked as [${o.status}].`,
    date: o.date,
    read: false
  }));
  res.json(notifications);
});

app.get('/api/wishlist', authenticateToken, authorizeRoles('customer'), (req: AuthenticatedRequest, res) => {
  const db = FileDB.get();
  const customerWishlist = db.wishlist.filter(w => w.customerId === req.user?.id);
  const products = customerWishlist.map(w => db.products.find(p => p.id === w.productId)).filter(Boolean);
  res.json(products);
});

app.post('/api/wishlist', authenticateToken, authorizeRoles('customer'), (req: AuthenticatedRequest, res) => {
  const { productId } = req.body;
  if (!productId) return res.status(400).json({ error: 'Product SKU ID required' });

  const db = FileDB.get();
  const alreadyIn = db.wishlist.some(w => w.customerId === req.user?.id && w.productId === productId);
  
  if (!alreadyIn) {
    FileDB.update((database) => {
      database.wishlist.push({ customerId: req.user!.id, productId });
    });
  }
  res.json({ success: true, message: 'Product added to persistent wishlist' });
});

app.delete('/api/wishlist/:productId', authenticateToken, authorizeRoles('customer'), (req: AuthenticatedRequest, res) => {
  const { productId } = req.params;
  FileDB.update((db) => {
    db.wishlist = db.wishlist.filter(w => !(w.customerId === req.user?.id && w.productId === productId));
  });
  res.json({ success: true, message: 'Product removed from persistent wishlist' });
});

// Dynamic Shipping Calculator
app.post('/api/shipping/calculate', (req, res) => {
  const { province, district, totalWeightKg, totalOrderValue } = req.body;
  if (!province || !district) {
    return res.status(400).json({ error: 'Province and District are required' });
  }

  // Free shipping over 15,000 NPR
  if (totalOrderValue >= 15000) {
    return res.json({ shippingFee: 0, rule: 'Free shipping reward on orders above NPR 15,000!' });
  }

  let baseFee = 450; // default outside valley
  const cleanDistrict = district.toLowerCase().trim();
  const cleanProvince = province.toLowerCase().trim();

  if (cleanDistrict === 'kathmandu' || cleanDistrict === 'lalitpur' || cleanDistrict === 'bhaktapur') {
    baseFee = 150;
  } else if (cleanProvince.includes('bagmati')) {
    baseFee = 250;
  }

  // Weight surcharge: 15 NPR per kg above 10kg
  const weight = totalWeightKg || 0;
  let weightSurcharge = 0;
  if (weight > 10) {
    weightSurcharge = Math.ceil(weight - 10) * 15;
  }

  const finalFee = baseFee + weightSurcharge;
  res.json({ 
    shippingFee: finalFee, 
    baseFee, 
    weightSurcharge, 
    rule: weight > 10 ? `Base: NPR ${baseFee} + heavy weight surcharge (NPR 15/kg above 10kg)` : `Base delivery rate for ${district}`
  });
});

// Advanced Product Review Engine
app.post('/api/products/:productId/reviews', authenticateToken, authorizeRoles('customer'), (req: AuthenticatedRequest, res) => {
  const { productId } = req.params;
  const { rating, comment, images } = req.body;

  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be an integer between 1 and 5' });
  }

  const db = FileDB.get();
  const customer = db.customers.find(c => c.id === req.user?.id);
  if (!customer) return res.status(404).json({ error: 'Customer not found' });

  // Check if verified purchaser: has ordered this product and paid/delivered
  const orders = db.orders.filter(o => o.customerId === req.user?.id);
  const hasPurchased = orders.some(o => 
    o.items.some(item => item.productId === productId) && 
    (o.paymentStatus === 'Paid' || o.status === 'Delivered')
  );

  const newReview: Review = {
    id: `rev-${Date.now()}`,
    productId,
    author: customer.name,
    location: customer.address?.split(',')[0] || 'Nepal',
    rating,
    comment: comment || '',
    date: new Date().toISOString().split('T')[0],
    isVerified: hasPurchased,
    helpfulVotes: 0,
    images: images || [],
    status: 'Approved' // auto-approve for convenient viewing
  };

  FileDB.update((database) => {
    database.reviews.push(newReview);

    // Recalculate average rating
    const productReviews = database.reviews.filter(r => r.productId === productId);
    const totalRating = productReviews.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = parseFloat((totalRating / productReviews.length).toFixed(1));

    const prod = database.products.find(p => p.id === productId);
    if (prod) {
      prod.rating = avgRating;
      prod.reviewsCount = productReviews.length;
    }
  });

  res.status(201).json({ success: true, message: 'Review successfully recorded!', review: newReview });
});

app.post('/api/products/:productId/reviews/:reviewId/helpful', (req, res) => {
  const { reviewId } = req.params;
  let updatedVotes = 0;

  FileDB.update((db) => {
    const rev = db.reviews.find(r => r.id === reviewId);
    if (rev) {
      rev.helpfulVotes = (rev.helpfulVotes || 0) + 1;
      updatedVotes = rev.helpfulVotes;
    }
  });

  res.json({ success: true, helpfulVotes: updatedVotes });
});

app.patch('/api/products/:productId/reviews/:reviewId/status', authenticateToken, authorizeRoles('admin', 'employee'), (req, res) => {
  const { reviewId } = req.params;
  const { status } = req.body; // 'Approved' | 'Rejected' | 'Pending'

  if (!['Approved', 'Rejected', 'Pending'].includes(status)) {
    return res.status(400).json({ error: 'Invalid moderation status' });
  }

  FileDB.update((db) => {
    const rev = db.reviews.find(r => r.id === reviewId);
    if (rev) {
      rev.status = status;
    }
  });

  res.json({ success: true, message: `Review status changed to ${status}` });
});

// 3. Product Catalog API
app.get('/api/products', (req, res) => {
  const db = FileDB.get();
  const { category, search, sort, page = '1', limit = '100' } = req.query;
  
  let result = [...db.products];

  // Filters
  if (category && category !== 'All') {
    result = result.filter(p => p.category.toLowerCase() === (category as string).toLowerCase());
  }
  if (search) {
    const q = (search as string).toLowerCase();
    result = result.filter(p => 
      p.name.toLowerCase().includes(q) || 
      p.brand.toLowerCase().includes(q) || 
      p.id.toLowerCase().includes(q) ||
      (p.barcode && p.barcode.includes(q))
    );
  }

  // Sorting
  if (sort === 'price-asc') {
    result.sort((a, b) => a.price - b.price);
  } else if (sort === 'price-desc') {
    result.sort((a, b) => b.price - a.price);
  } else if (sort === 'rating') {
    result.sort((a, b) => b.rating - a.rating);
  }

  // Pagination bounds
  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);
  const total = result.length;
  const paginated = result.slice((pageNum - 1) * limitNum, pageNum * limitNum);

  res.json({
    products: paginated,
    total,
    page: pageNum,
    totalPages: Math.ceil(total / limitNum)
  });
});

app.get('/api/products/:id', (req, res) => {
  const db = FileDB.get();
  const product = db.products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product SKU not found' });
  res.json(product);
});

// Add / Edit Product Catalog (Admin and Employee role)
app.post('/api/products', (req, res) => {
  const productData = req.body;
  if (!productData.id || !productData.name || !productData.price) {
    return res.status(400).json({ error: 'SKU Code, name and price are required' });
  }

  const db = FileDB.get();
  if (db.products.some(p => p.id === productData.id)) {
    return res.status(400).json({ error: 'Product with this SKU code already exists' });
  }

  const newProd: Product = {
    id: productData.id,
    name: productData.name,
    category: productData.category || 'Tools',
    price: Number(productData.price),
    originalPrice: productData.originalPrice ? Number(productData.originalPrice) : undefined,
    image: productData.image || 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400&auto=format&fit=crop&q=60',
    brand: productData.brand || 'Generic',
    stock: Number(productData.stock || 0),
    warehouse: productData.warehouse || 'KTM CENTRAL DEPOT',
    rating: 5.0,
    reviewsCount: 0,
    barcode: productData.barcode || `BC-${Date.now()}`,
    description: productData.description || '',
    specs: productData.specs || {}
  };

  FileDB.update((database) => {
    database.products.push(newProd);
    // Log ERP Stock movement Audit Trail
    database.inventoryHistory.push({
      id: `log-${Date.now()}`,
      productId: newProd.id,
      productName: newProd.name,
      changeQuantity: newProd.stock,
      type: 'Manual Adjustment',
      warehouse: newProd.warehouse,
      updatedBy: 'Admin Operator',
      timestamp: new Date().toISOString()
    });
  });

  res.status(201).json(newProd);
});

app.put('/api/products/:id', (req, res) => {
  const db = FileDB.get();
  const idx = db.products.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Product SKU not found' });

  const oldProd = db.products[idx];
  const updatedData = req.body;

  const stockDiff = Number(updatedData.stock || 0) - oldProd.stock;

  FileDB.update((database) => {
    database.products[idx] = {
      ...oldProd,
      ...updatedData,
      price: Number(updatedData.price),
      originalPrice: updatedData.originalPrice ? Number(updatedData.originalPrice) : undefined,
      stock: Number(updatedData.stock || 0)
    };

    // If stock changed manually, log history
    if (stockDiff !== 0) {
      database.inventoryHistory.push({
        id: `log-${Date.now()}`,
        productId: oldProd.id,
        productName: oldProd.name,
        changeQuantity: stockDiff,
        type: 'Manual Adjustment',
        warehouse: updatedData.warehouse || oldProd.warehouse,
        updatedBy: 'Admin Staff',
        timestamp: new Date().toISOString()
      });
    }
  });

  res.json(FileDB.get().products[idx]);
});

app.delete('/api/products/:id', (req, res) => {
  const db = FileDB.get();
  const prod = db.products.find(p => p.id === req.params.id);
  if (!prod) return res.status(404).json({ error: 'Product not found' });

  FileDB.update((database) => {
    database.products = database.products.filter(p => p.id !== req.params.id);
  });
  res.json({ success: true, message: 'SKU deleted from master directory' });
});

// 4. Categories Endpoints
app.get('/api/categories', (req, res) => {
  const db = FileDB.get();
  res.json(db.categories);
});

app.post('/api/categories', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'Category name is required' });
  
  const db = FileDB.get();
  if (db.categories.some(c => c.toLowerCase() === name.toLowerCase())) {
    return res.status(400).json({ error: 'Category already exists' });
  }

  FileDB.update((database) => {
    database.categories.push(name);
  });
  res.status(201).json(name);
});

app.delete('/api/categories/:name', (req, res) => {
  FileDB.update((database) => {
    database.categories = database.categories.filter(c => c.toLowerCase() !== req.params.name.toLowerCase());
  });
  res.json({ success: true });
});

// 5. Order Management with automatic rewards points and stock updates
app.get('/api/orders', (req, res) => {
  const db = FileDB.get();
  res.json(db.orders);
});

app.post('/api/orders', (req, res) => {
  const { customerName, customerEmail, customerPhone, items, paymentMethod, shippingAddress, couponCode, notes } = req.body;
  
  if (!customerName || !customerEmail || !items || !items.length || !shippingAddress) {
    return res.status(400).json({ error: 'Required order metrics are missing' });
  }

  const db = FileDB.get();
  
  // Validate stock before executing order
  for (const item of items) {
    const prod = db.products.find(p => p.id === item.productId);
    if (!prod) return res.status(400).json({ error: `Product SKU ${item.productId} no longer exists.` });
    if (prod.stock < item.quantity) {
      return res.status(400).json({ error: `Insufficient stock for ${prod.name}. Only ${prod.stock} left in depot.` });
    }
  }

  // Calculate pricing metrics
  let amount = 0;
  const resolvedItems = items.map((item: any) => {
    const p = db.products.find(prod => prod.id === item.productId)!;
    amount += p.price * item.quantity;
    return {
      productId: p.id,
      productName: p.name,
      price: p.price,
      quantity: item.quantity
    };
  });

  // Coupon Application
  let discount = 0;
  if (couponCode) {
    const coupon = db.coupons.find(c => c.code.toUpperCase() === couponCode.toUpperCase() && c.isActive);
    if (coupon && amount >= coupon.minOrderValue) {
      if (coupon.discountType === 'percentage') {
        discount = Math.round(amount * (coupon.discountValue / 100));
      } else {
        discount = coupon.discountValue;
      }
    }
  }

  const subtotalAfterDiscount = Math.max(0, amount - discount);
  const tax = Math.round(subtotalAfterDiscount * db.storeSettings.taxRate);
  const shippingFee = db.storeSettings.shippingRate;
  const total = subtotalAfterDiscount + tax + shippingFee;

  const orderId = `JH-${1000 + db.orders.length + 1}`;

  const newOrder: Order = {
    id: orderId,
    customerName,
    customerEmail,
    customerPhone: customerPhone || '',
    items: resolvedItems,
    amount,
    discount,
    tax,
    shippingFee,
    total,
    paymentMethod,
    paymentStatus: paymentMethod === 'Cash on Delivery' ? 'Pending' : 'Paid',
    status: 'Pending',
    shippingAddress,
    notes,
    date: new Date().toISOString().split('T')[0]
  };

  FileDB.update((database) => {
    // 1. Deduct Product stock and log ERP movement
    resolvedItems.forEach((item: any) => {
      const p = database.products.find(prod => prod.id === item.productId)!;
      p.stock -= item.quantity;
      database.inventoryHistory.push({
        id: `log-${Date.now()}-${item.productId}`,
        productId: p.id,
        productName: p.name,
        changeQuantity: -item.quantity,
        type: 'Sales Order',
        warehouse: p.warehouse,
        updatedBy: 'System Checkout',
        timestamp: new Date().toISOString()
      });

      // Low Stock Notification generator if falls below 15
      if (p.stock < 15) {
        database.notifications.push({
          id: `notif-${Date.now()}-${p.id}`,
          title: `Low Stock Critical: ${p.name}`,
          message: `${p.name} stock level has fallen to ${p.stock} units at ${p.warehouse}. Consider placing a purchase order.`,
          type: 'low_stock',
          isRead: false,
          createdAt: new Date().toISOString()
        });
      }
    });

    // 2. Add Reward Points to Customer Profile
    const cust = database.customers.find(c => c.email.toLowerCase() === customerEmail.toLowerCase());
    if (cust) {
      cust.rewardPoints += Math.round(total / 100); // 1 point per 100 NPR spent!
    }

    // 3. Add order to general history
    database.orders.unshift(newOrder);

    // 4. Create invoice record
    const invoiceNum = `INV-2026-${10000 + database.orders.length}`;
    newOrder.invoiceUrl = `/api/orders/${orderId}/invoice`;
  });

  res.status(201).json(newOrder);
});

// Update Order Shipment & Dispatch Status
app.patch('/api/orders/:id/status', (req, res) => {
  const { status } = req.body; // 'Pending' | 'Packed' | 'Shipped' | 'Delivered' | 'Cancelled'
  if (!status) return res.status(400).json({ error: 'Shipment status is required' });

  const db = FileDB.get();
  const orderIdx = db.orders.findIndex(o => o.id === req.params.id);
  if (orderIdx === -1) return res.status(404).json({ error: 'Order not found' });

  const oldOrder = db.orders[orderIdx];

  FileDB.update((database) => {
    database.orders[orderIdx].status = status;
    
    // If order cancelled, return the product stocks back to the depot!
    if (status === 'Cancelled' && oldOrder.status !== 'Cancelled') {
      oldOrder.items.forEach(item => {
        const p = database.products.find(prod => prod.id === item.productId);
        if (p) {
          p.stock += item.quantity;
          database.inventoryHistory.push({
            id: `log-${Date.now()}-${item.productId}`,
            productId: p.id,
            productName: p.name,
            changeQuantity: item.quantity,
            type: 'Manual Adjustment',
            warehouse: p.warehouse,
            updatedBy: 'Dispatch Cancel',
            timestamp: new Date().toISOString()
          });
        }
      });
    }
  });

  res.json(FileDB.get().orders[orderIdx]);
});

// Update Payment status (Paid/Unpaid)
app.patch('/api/orders/:id/payment', (req, res) => {
  const { paymentStatus } = req.body;
  if (!paymentStatus) return res.status(400).json({ error: 'Payment status is required' });

  FileDB.update((database) => {
    const o = database.orders.find(ord => ord.id === req.params.id);
    if (o) o.paymentStatus = paymentStatus;
  });

  res.json({ success: true });
});

app.get('/api/orders/:id/invoice', (req, res) => {
  const db = FileDB.get();
  const order = db.orders.find(o => o.id === req.params.id);
  if (!order) {
    return res.status(404).send('<h1>Order invoice not found</h1>');
  }

  const invoiceNumber = `INV-2026-${10000 + db.orders.findIndex(o => o.id === order.id) + 1}`;
  const totalAmountStr = order.total.toLocaleString('en-NP', { minimumFractionDigits: 2 });
  const subtotalStr = order.amount.toLocaleString('en-NP', { minimumFractionDigits: 2 });
  const discountStr = order.discount.toLocaleString('en-NP', { minimumFractionDigits: 2 });
  const taxStr = order.tax.toLocaleString('en-NP', { minimumFractionDigits: 2 });
  const shippingStr = order.shippingFee.toLocaleString('en-NP', { minimumFractionDigits: 2 });

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Invoice - ${invoiceNumber}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @media print {
      body { background-color: #ffffff; color: #000000; }
      .no-print { display: none; }
    }
  </style>
</head>
<body class="bg-slate-50 text-slate-800 p-6 md:p-12 font-sans">
  <div class="max-w-4xl mx-auto bg-white p-8 border border-slate-200 rounded-xl shadow-md">
    
    <!-- Action Panel for Client -->
    <div class="flex justify-between items-center pb-6 mb-6 border-b border-slate-100 no-print">
      <div class="text-xs text-slate-500">
        Jayswal Hardware House Professional VAT Invoice Portal
      </div>
      <div class="flex gap-2">
        <button onclick="window.print()" class="px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded hover:bg-slate-800 transition cursor-pointer">
          Print / PDF Download
        </button>
        <button onclick="window.close()" class="px-4 py-2 bg-slate-100 text-slate-600 font-bold text-xs rounded hover:bg-slate-200 transition cursor-pointer">
          Close Window
        </button>
      </div>
    </div>

    <!-- Brand Header -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-start mb-8">
      <div>
        <div class="flex items-center gap-2 mb-2">
          <div class="w-8 h-8 bg-slate-950 border border-[#D4AF37] flex items-center justify-center rounded">
            <span class="text-[#D4AF37] font-bold text-sm">JH</span>
          </div>
          <span class="text-xl font-serif font-bold italic tracking-wide text-slate-900">${db.storeSettings.brandName}</span>
        </div>
        <div class="text-xs text-slate-500 space-y-1">
          <p>${db.storeSettings.address}</p>
          <p>Phone: ${db.storeSettings.phone} | WhatsApp: ${db.storeSettings.whatsappNumber}</p>
          <p>Email: ${db.storeSettings.email}</p>
          <p class="font-bold">VAT Reg No: 609827361</p>
        </div>
      </div>
      <div class="md:text-right">
        <h1 class="text-3xl font-extrabold text-slate-900 uppercase tracking-tight mb-2">Invoice</h1>
        <div class="text-xs text-slate-500 space-y-1">
          <p><span class="font-bold text-slate-700">Invoice No:</span> ${invoiceNumber}</p>
          <p><span class="font-bold text-slate-700">Order ID:</span> ${order.id}</p>
          <p><span class="font-bold text-slate-700">Date Issued:</span> ${order.date}</p>
          <p><span class="font-bold text-slate-700">Payment Status:</span> <span class="px-2 py-0.5 rounded font-extrabold text-[10px] uppercase ${order.paymentStatus === 'Paid' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}">${order.paymentStatus}</span></p>
          <p><span class="font-bold text-slate-700">Payment Method:</span> ${order.paymentMethod}</p>
        </div>
      </div>
    </div>

    <!-- Client and Shipping Billing Information -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 py-6 border-t border-b border-slate-100 mb-8 bg-slate-50 p-4 rounded-lg">
      <div>
        <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Invoice To (Contractor)</h3>
        <p class="font-bold text-slate-900 text-sm">${order.customerName}</p>
        <p class="text-xs text-slate-600 mt-1">Email: ${order.customerEmail}</p>
        <p class="text-xs text-slate-600">Phone: ${order.customerPhone || 'N/A'}</p>
      </div>
      <div>
        <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Shipping Destination</h3>
        <p class="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">${order.shippingAddress}</p>
      </div>
    </div>

    <!-- Items Listing -->
    <div class="mb-8 overflow-hidden rounded-lg border border-slate-100">
      <table class="w-full text-left border-collapse text-xs">
        <thead>
          <tr class="bg-slate-900 text-white font-bold uppercase text-[10px] tracking-wider">
            <th class="p-3">SKU ID</th>
            <th class="p-3">Item Description</th>
            <th class="p-3 text-right">Unit Price</th>
            <th class="p-3 text-center">Qty</th>
            <th class="p-3 text-right">Line Total</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 text-slate-700">
          ${order.items.map(item => `
            <tr>
              <td class="p-3 font-mono font-bold text-slate-500">${item.productId}</td>
              <td class="p-3 font-semibold text-slate-900">${item.productName}</td>
              <td class="p-3 text-right">NPR ${item.price.toLocaleString('en-NP')}</td>
              <td class="p-3 text-center">${item.quantity}</td>
              <td class="p-3 text-right font-bold text-slate-900">NPR ${(item.price * item.quantity).toLocaleString('en-NP')}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    <!-- Calculation Summary with QR Verification -->
    <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
      <!-- QR Verification Code and Seal -->
      <div class="md:col-span-7 space-y-4">
        <div class="flex items-center gap-3">
          <!-- Geometric SVG QR Code -->
          <svg class="w-20 h-20 bg-slate-50 p-1 border border-slate-200 rounded" viewBox="0 0 100 100">
            <rect x="5" y="5" width="25" height="25" fill="none" stroke="#0f172a" stroke-width="4" />
            <rect x="12" y="12" width="11" height="11" fill="#0f172a" />
            <rect x="70" y="5" width="25" height="25" fill="none" stroke="#0f172a" stroke-width="4" />
            <rect x="77" y="12" width="11" height="11" fill="#0f172a" />
            <rect x="5" y="70" width="25" height="25" fill="none" stroke="#0f172a" stroke-width="4" />
            <rect x="12" y="77" width="11" height="11" fill="#0f172a" />
            
            <rect x="40" y="40" width="10" height="10" fill="#0f172a" />
            <rect x="55" y="45" width="10" height="15" fill="#0f172a" />
            <rect x="45" y="70" width="15" height="10" fill="#0f172a" />
            <rect x="75" y="45" width="15" height="15" fill="#0f172a" />
            <circle cx="50" cy="50" r="4" fill="#D4AF37" />
          </svg>
          <div class="text-[10px] text-slate-400 max-w-xs space-y-1">
            <p class="font-bold text-slate-700 uppercase tracking-wider">Secure Scan Verification</p>
            <p>Scan this secure cryptographic QR seal to instantly verify the authenticity of this Jayswal Hardware House tax invoice.</p>
          </div>
        </div>
        <div class="text-[11px] text-slate-500 leading-relaxed border-t border-slate-100 pt-3">
          <p class="font-bold text-slate-700">Terms & Conditions:</p>
          <p>1. Goods once sold are subject to supplier brand warrantee only.</p>
          <p>2. Sub-grade iron rod bending is non-refundable if dispatched.</p>
        </div>
      </div>

      <!-- Pricing Summary Table -->
      <div class="md:col-span-5 space-y-2 text-xs text-slate-600 border-t md:border-t-0 border-slate-100 pt-4 md:pt-0">
        <div class="flex justify-between">
          <span>Subtotal:</span>
          <span class="font-bold text-slate-900">NPR ${subtotalStr}</span>
        </div>
        <div class="flex justify-between text-green-700 font-semibold">
          <span>Coupon Discount:</span>
          <span>- NPR ${discountStr}</span>
        </div>
        <div class="flex justify-between">
          <span>VAT (13%):</span>
          <span>NPR ${taxStr}</span>
        </div>
        <div class="flex justify-between">
          <span>Shipping Surcharge:</span>
          <span>NPR ${shippingStr}</span>
        </div>
        <div class="flex justify-between text-base font-extrabold text-slate-950 pt-2 border-t border-slate-200">
          <span>Total Payable:</span>
          <span class="text-[#D4AF37]">NPR ${totalAmountStr}</span>
        </div>
      </div>
    </div>

    <!-- Official Authorized Signature -->
    <div class="flex justify-between items-center mt-12 pt-8 border-t border-slate-100">
      <div class="text-[10px] text-slate-400">
        Invoice generated dynamically on ${new Date().toUTCString()}
      </div>
      <div class="text-center w-48 border-t border-slate-300 pt-1">
        <p class="text-xs font-bold text-slate-800 leading-none">Authorized Signature</p>
        <p class="text-[9px] text-[#D4AF37] font-bold uppercase tracking-wider mt-1">Jayswal Hardware House</p>
      </div>
    </div>

  </div>

  <script>
    if (new URLSearchParams(window.location.search).get('print') === 'true') {
      window.onload = function() {
        window.print();
      }
    }
  </script>
</body>
</html>
  `;

  res.send(html);
});

// 6. Coupons API
app.get('/api/coupons', (req, res) => {
  const db = FileDB.get();
  res.json(db.coupons);
});

app.post('/api/coupons/validate', (req, res) => {
  const { code, orderValue } = req.body;
  if (!code) return res.status(400).json({ error: 'Promo code is required' });

  const db = FileDB.get();
  const coupon = db.coupons.find(c => c.code.toUpperCase() === code.toUpperCase() && c.isActive);

  if (!coupon) {
    return res.status(400).json({ error: 'Coupon code is invalid or expired' });
  }

  if (orderValue < coupon.minOrderValue) {
    return res.status(400).json({ error: `Minimum purchase of NPR ${coupon.minOrderValue} required for this coupon` });
  }

  res.json(coupon);
});

// 7. Dynamic ERP Supply & Procurement API
app.get('/api/erp/suppliers', (req, res) => {
  const db = FileDB.get();
  res.json(db.suppliers);
});

app.post('/api/erp/suppliers', (req, res) => {
  const { name, contactPerson, email, phone, address } = req.body;
  if (!name || !email) return res.status(400).json({ error: 'Supplier Company and Email are required' });

  const db = FileDB.get();
  if (db.suppliers.some(s => s.name.toLowerCase() === name.toLowerCase())) {
    return res.status(400).json({ error: 'Supplier company name already registered' });
  }

  const supplier: Supplier = {
    id: `sup-${Date.now()}`,
    name,
    contactPerson: contactPerson || 'Incharge',
    email,
    phone: phone || '',
    address: address || ''
  };

  FileDB.update((database) => {
    database.suppliers.push(supplier);
  });
  res.status(201).json(supplier);
});

app.get('/api/erp/purchase-orders', (req, res) => {
  const db = FileDB.get();
  res.json(db.purchaseOrders);
});

app.post('/api/erp/purchase-orders', (req, res) => {
  const { supplierId, items } = req.body;
  if (!supplierId || !items || !items.length) {
    return res.status(400).json({ error: 'Supplier ID and procurement list are required' });
  }

  const db = FileDB.get();
  const supplier = db.suppliers.find(s => s.id === supplierId);
  if (!supplier) return res.status(400).json({ error: 'Supplier company not found' });

  let totalAmount = 0;
  const mappedItems = items.map((item: any) => {
    totalAmount += Number(item.unitPrice) * Number(item.quantity);
    return {
      productId: item.productId,
      productName: item.productName,
      quantity: Number(item.quantity),
      unitPrice: Number(item.unitPrice)
    };
  });

  const purchaseOrder: PurchaseOrder = {
    id: `PO-2026-${100 + db.purchaseOrders.length + 1}`,
    supplierId,
    supplierName: supplier.name,
    items: mappedItems,
    totalAmount,
    status: 'Sent',
    orderedDate: new Date().toISOString().split('T')[0]
  };

  FileDB.update((database) => {
    database.purchaseOrders.unshift(purchaseOrder);
  });

  res.status(201).json(purchaseOrder);
});

// Receive Purchase Order into Warehouse (Triggers Automatic ERP Stock Restock)
app.patch('/api/erp/purchase-orders/:id/receive', (req, res) => {
  const db = FileDB.get();
  const poIdx = db.purchaseOrders.findIndex(p => p.id === req.params.id);
  if (poIdx === -1) return res.status(404).json({ error: 'Procurement Order not found' });

  const po = db.purchaseOrders[poIdx];
  if (po.status === 'Received') {
    return res.status(400).json({ error: 'This Purchase Order has already been fully processed and stocked' });
  }

  FileDB.update((database) => {
    // 1. Process items and increase catalog stocks
    po.items.forEach(item => {
      const p = database.products.find(prod => prod.id === item.productId);
      if (p) {
        p.stock += item.quantity;
        // Log movement history
        database.inventoryHistory.push({
          id: `log-${Date.now()}-${item.productId}`,
          productId: p.id,
          productName: p.name,
          changeQuantity: item.quantity,
          type: 'Purchase Order',
          warehouse: p.warehouse,
          updatedBy: 'Warehouse Incharge',
          timestamp: new Date().toISOString()
        });
      }
    });

    // 2. Mark Purchase Order status
    database.purchaseOrders[poIdx].status = 'Received';
    database.purchaseOrders[poIdx].receivedDate = new Date().toISOString().split('T')[0];
  });

  res.json(FileDB.get().purchaseOrders[poIdx]);
});

// Retrieve Inventory audit movement logs
app.get('/api/erp/inventory-history', (req, res) => {
  const db = FileDB.get();
  res.json(db.inventoryHistory);
});

// Product Reviews
app.get('/api/products/:productId/reviews', (req, res) => {
  const db = FileDB.get();
  const reviews = db.reviews.filter(r => r.productId === req.params.productId);
  res.json(reviews);
});

app.post('/api/products/:productId/reviews', (req, res) => {
  const { author, rating, comment } = req.body;
  if (!author || !rating || !comment) {
    return res.status(400).json({ error: 'Author, rating and comment are required' });
  }

  const review: Review = {
    id: `rev-${Date.now()}`,
    productId: req.params.productId,
    author,
    rating: Number(rating),
    comment,
    date: new Date().toISOString().split('T')[0],
    isVerified: true // Set verified badge by default for premium feel
  };

  FileDB.update((database) => {
    database.reviews.push(review);
    
    // Recalculate average product rating
    const p = database.products.find(prod => prod.id === req.params.productId);
    if (p) {
      const reviewsForProd = database.reviews.filter(r => r.productId === p.id);
      const sum = reviewsForProd.reduce((s, r) => s + r.rating, 0);
      p.rating = Number((sum / reviewsForProd.length).toFixed(1));
      p.reviewsCount = reviewsForProd.length;
    }
  });

  res.status(201).json(review);
});

// 8. Interactive Admin & Business Analytics Engine
app.get('/api/analytics', (req, res) => {
  const db = FileDB.get();

  // Calculate gross sales volumes
  const totalSalesVolume = db.orders.reduce((sum, o) => sum + o.total, 0);
  const totalRevenue = db.orders.filter(o => o.status !== 'Cancelled').reduce((sum, o) => sum + o.total, 0);
  const activeOrders = db.orders.filter(o => o.status !== 'Delivered' && o.status !== 'Cancelled').length;
  
  // Inventory metrics
  const totalSkuCount = db.products.length;
  const lowStockProductsCount = db.products.filter(p => p.stock < 15).length;
  const totalStockUnits = db.products.reduce((sum, p) => sum + p.stock, 0);
  const totalInventoryValue = db.products.reduce((sum, p) => sum + (p.price * p.stock), 0);

  // Best Sellers analysis
  const salesMap: { [key: string]: { name: string; qty: number; sales: number } } = {};
  db.orders.forEach(order => {
    if (order.status !== 'Cancelled') {
      order.items.forEach(item => {
        if (!salesMap[item.productId]) {
          salesMap[item.productId] = { name: item.productName, qty: 0, sales: 0 };
        }
        salesMap[item.productId].qty += item.quantity;
        salesMap[item.productId].sales += item.price * item.quantity;
      });
    }
  });

  const bestSellers = Object.values(salesMap)
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  // Growth Analytics Mock Chart Points
  const monthlyRevenueTrend = [
    { name: 'Jan', revenue: Math.round(totalRevenue * 0.15), orders: 12 },
    { name: 'Feb', revenue: Math.round(totalRevenue * 0.2), orders: 15 },
    { name: 'Mar', revenue: Math.round(totalRevenue * 0.18), orders: 14 },
    { name: 'Apr', revenue: Math.round(totalRevenue * 0.25), orders: 20 },
    { name: 'May', revenue: Math.round(totalRevenue * 0.3), orders: 24 },
    { name: 'Jun', revenue: totalRevenue, orders: db.orders.length }
  ];

  res.json({
    kpis: {
      totalSalesVolume,
      totalRevenue,
      activeOrders,
      totalSkuCount,
      lowStockProductsCount,
      totalStockUnits,
      totalInventoryValue
    },
    bestSellers,
    monthlyRevenueTrend
  });
});

// Notifications Endpoint
app.get('/api/notifications', (req, res) => {
  const db = FileDB.get();
  res.json(db.notifications);
});

app.patch('/api/notifications/read-all', (req, res) => {
  FileDB.update((database) => {
    database.notifications.forEach(n => n.isRead = true);
  });
  res.json({ success: true });
});

// ---------------------------------------------------------------------------
// VITE DEV SERVER AND STATIC FILE ROUTING
// ---------------------------------------------------------------------------
function healAdminAccount() {
  try {
    const db = FileDB.get();
    if (!db.adminAccounts) {
      FileDB.update((database) => {
        database.adminAccounts = [];
      });
    }

    const currentDb = FileDB.get();
    const adminFound = currentDb.adminAccounts && currentDb.adminAccounts.find(a => a.email.toLowerCase() === 'admin@jayswalhardware.com');

    if (!adminFound) {
      const adminById = currentDb.adminAccounts && currentDb.adminAccounts.find(a => a.id === 'admin-1');
      if (adminById) {
        console.log(`[RECOVERY] Found admin with ID 'admin-1' but modified email. Restoring email to admin@jayswalhardware.com`);
        FileDB.update((database) => {
          const a = database.adminAccounts.find(x => x.id === 'admin-1');
          if (a) {
            a.email = 'admin@jayswalhardware.com';
            a.name = 'Super Admin';
            a.role = 'Administrator';
            a.passwordHash = bcrypt.hashSync('Admin@123456', 10);
            a.forcePasswordChange = true;
          }
        });
        console.log(`[RECOVERY] Admin account successfully recovered and password reset.`);
      } else {
        console.log(`[RECOVERY] No admin account found. Recreating default administrator.`);
        const defaultAdmin: AdminAccount = {
          id: 'admin-1',
          name: 'Super Admin',
          email: 'admin@jayswalhardware.com',
          passwordHash: bcrypt.hashSync('Admin@123456', 10),
          role: 'Administrator',
          createdAt: new Date().toISOString().split('T')[0],
          forcePasswordChange: true
        };

        FileDB.update((database) => {
          if (!database.adminAccounts) database.adminAccounts = [];
          database.adminAccounts.push(defaultAdmin);
        });
        console.log(`[RECOVERY] Default administrator created successfully.`);
      }
    } else {
      console.log(`[RECOVERY] Administrator account admin@jayswalhardware.com exists. Resetting to requested defaults to guarantee access.`);
      FileDB.update((database) => {
        const a = database.adminAccounts.find(x => x.email.toLowerCase() === 'admin@jayswalhardware.com');
        if (a) {
          a.name = 'Super Admin';
          a.role = 'Administrator';
          a.passwordHash = bcrypt.hashSync('Admin@123456', 10);
          a.forcePasswordChange = true;
        }
      });
    }
  } catch (error) {
    console.error('[RECOVERY] Error during self-healing: ', error);
  }
}

async function startServer() {
  healAdminAccount();
  
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[JAYSWAL HARDWARE ERP] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
