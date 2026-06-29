import fs from 'fs';
import path from 'path';
import { 
  Product, Category, Brand, Customer, Employee, Order, Invoice,
  Coupon, Review, WishlistItem, Supplier, PurchaseOrder, InventoryHistory, StoreSettings, AdminAccount 
} from '../src/types';

// Let's define the Schema for our local server DB
export interface DBStructure {
  storeSettings: StoreSettings;
  categories: string[];
  products: Product[];
  customers: Customer[];
  employees: Employee[];
  adminAccounts: AdminAccount[];
  orders: Order[];
  coupons: Coupon[];
  reviews: Review[];
  wishlist: WishlistItem[];
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  inventoryHistory: InventoryHistory[];
  notifications: { id: string; title: string; message: string; type: string; isRead: boolean; createdAt: string }[];
}

const DB_FILE = path.join(process.cwd(), 'server', 'db.json');

// Ensure directories exist
function ensureDirectoryExistence(filePath: string) {
  const dirname = path.dirname(filePath);
  if (fs.existsSync(dirname)) {
    return true;
  }
  ensureDirectoryExistence(dirname);
  fs.mkdirSync(dirname);
}

// Initial Core Dataset (Plumbing Seeds)
const INITIAL_DB: DBStructure = {
  storeSettings: {
    phone: "+977-1-4262345",
    whatsapp: "https://wa.me/9851012345",
    whatsappNumber: "9851012345",
    email: "info@jayswalhardware.com",
    address: "Tripureshwor, Kathmandu, Nepal (Opposite Dasharath Stadium)",
    experienceYears: 20,
    mapsQuery: "Tripureshwor Kathmandu Jayswal Hardware",
    brandName: "Jayswal Hardware House",
    tagline: "Tripureshwor's Premier Plumbing & Bathroom Hardware Hub",
    taxRate: 0.13,
    shippingRate: 500
  },
  categories: ['CPVC Pipes', 'PPR Pipes', 'PVC Pipes', 'Valves', 'Faucets', 'Water Tanks', 'Water Pumps', 'Plumbing Tools'],
  products: [
    {
      id: 'astral-cpvc-sdr11-34',
      name: 'Astral CPVC Pro Pipe SDR 11 - 3/4 inch',
      category: 'CPVC Pipes',
      price: 1250,
      originalPrice: 1450,
      image: 'https://images.unsplash.com/photo-1581094288338-2314dddb7ecc?w=600&auto=format&fit=crop&q=60',
      isSale: true,
      isPopular: true,
      brand: 'Astral Pipes',
      stock: 120,
      warehouse: 'KTM CENTRAL DEPOT',
      rating: 4.8,
      reviewsCount: 45,
      barcode: '8904221105432',
      description: 'SDR 11 CPVC hot and cold water plumbing pipe, lead-free and highly durable, capable of handling high temperature and water pressure in residential houses.',
      specs: {
        'Material': 'Chlorinated Polyvinyl Chloride (CPVC)',
        'Pipe Size': '3/4 inch (20 mm)',
        'Length': '3 Meters (10 Feet)',
        'Pressure Rating': 'SDR 11 (PN 22.5)',
        'Max Temperature': '93°C',
        'Warranty': '10 Years Limited',
        'Country of Origin': 'India'
      },
      thumbnails: [
        'https://images.unsplash.com/photo-1581094288338-2314dddb7ecc?w=600&auto=format&fit=crop&q=60',
        'https://images.unsplash.com/photo-1542013936693-8848e5740a7a?w=600&auto=format&fit=crop&q=60'
      ]
    },
    {
      id: 'mangalam-ppr-pn20-32',
      name: 'Mangalam PPR Pipe PN20 - 32mm',
      category: 'PPR Pipes',
      price: 1850,
      image: 'https://images.unsplash.com/photo-1542013936693-8848e5740a7a?w=600&auto=format&fit=crop&q=60',
      brand: 'Mangalam Pipes',
      stock: 85,
      warehouse: 'BALAJU YARD',
      rating: 4.7,
      reviewsCount: 22,
      barcode: '9771120220325',
      description: 'Premium Polypropylene Random (PPR) pipe designed for supreme resistance to hot water plumbing. Ideal for concealed bathroom plumbing pipelines.',
      specs: {
        'Material': 'Polypropylene Random Copolymer (PP-R)',
        'Pipe Size': '32 mm (Equivalent to 1 inch)',
        'Length': '4 Meters',
        'Pressure Rating': 'PN 20',
        'Max Temperature': '95°C',
        'Warranty': '15 Years',
        'Country of Origin': 'Nepal'
      }
    },
    {
      id: 'panchakanya-pvc-4in',
      name: 'Panchakanya PVC Soil Waste Rain (SWR) Pipe - 4 inch',
      category: 'PVC Pipes',
      price: 2650,
      originalPrice: 2900,
      image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600&auto=format&fit=crop&q=60',
      isSale: true,
      brand: 'Panchakanya',
      stock: 42,
      warehouse: 'BALAJU YARD',
      rating: 4.9,
      reviewsCount: 38,
      barcode: '9778901201042',
      description: 'Premium SWR PVC pipe for leakage-free wastewater drainage and rainwater harvesting. Features integrated ring-fit push mechanism for easy installation.',
      specs: {
        'Material': 'Unplasticized Polyvinyl Chloride (uPVC)',
        'Pipe Size': '4 inches (110 mm)',
        'Length': '3 Meters',
        'Type': 'Ring-Fit SWR',
        'Warranty': '5 Years',
        'Country of Origin': 'Nepal'
      }
    },
    {
      id: 'zoloto-ball-valve-1in',
      name: 'Zoloto Bronze Ball Valve Screwed - 1 inch',
      category: 'Valves',
      price: 3450,
      image: 'https://images.unsplash.com/photo-1508873696983-2df519f0397e?w=600&auto=format&fit=crop&q=60',
      isPopular: true,
      brand: 'Zoloto',
      stock: 18,
      warehouse: 'KTM CENTRAL DEPOT',
      rating: 4.9,
      reviewsCount: 64,
      barcode: '8905542310103',
      description: 'Heavy-duty bronze ball valve with full-bore quarter-turn operation and stainless steel lever handle. Offers complete flow cutoff with zero leakage.',
      specs: {
        'Material': 'Bronze Body, Stainless Steel Trim',
        'Thread Size': '1 inch BSP Female',
        'Pressure Rating': 'PN 25',
        'Operation': 'Quarter-Turn Lever Handle',
        'Warranty': '2 Years',
        'Country of Origin': 'India'
      }
    },
    {
      id: 'jaquar-basin-mixer-continental',
      name: 'Jaquar Continental Prime Single Lever Basin Mixer',
      category: 'Faucets',
      price: 6850,
      originalPrice: 7800,
      image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&auto=format&fit=crop&q=60',
      isSale: true,
      brand: 'Jaquar',
      stock: 25,
      warehouse: 'KTM CENTRAL DEPOT',
      rating: 4.8,
      reviewsCount: 88,
      barcode: '8907722105432',
      description: 'Elegant chrome-plated brass single lever basin mixer with high-quality ceramic cartridge for silky smooth operations. Dynamic aerator included.',
      specs: {
        'Material': 'Solid Brass Body',
        'Finish': 'Chrome Plated',
        'Inlet Connection': '1/2 inch Female Thread',
        'Flow Rate': '8.3 LPM at 3 Bar',
        'Warranty': '10 Years Warranty',
        'Country of Origin': 'India'
      }
    },
    {
      id: 'hilltake-hdpe-tank-1000',
      name: 'Hilltake Triple-Layer Food-Grade Water Tank - 1000L',
      category: 'Water Tanks',
      price: 13500,
      image: 'https://images.unsplash.com/photo-1542044896530-05d85be9b11a?w=600&auto=format&fit=crop&q=60',
      brand: 'Hilltake',
      stock: 5, // Low stock alert trigger
      warehouse: 'BALAJU YARD',
      rating: 4.7,
      reviewsCount: 19,
      barcode: '9775532010001',
      description: 'Heavy duty, triple-layer food grade HDPE water storage tank. Features threaded secure airtight lid, anti-bacterial inner lining, and complete UV protection.',
      specs: {
        'Material': 'Triple-Layer Food-Grade HDPE',
        'Capacity': '1000 Liters',
        'Diameter': '1050 mm',
        'Height': '1250 mm',
        'Warranty': '10 Years',
        'Country of Origin': 'Nepal'
      }
    },
    {
      id: 'kirloskar-water-pump-1hp',
      name: 'Kirloskar Jalraaj Ultra 1.0 HP Self-Priming Water Pump',
      category: 'Water Pumps',
      price: 8950,
      image: 'https://images.unsplash.com/photo-1585338107529-13afc5f02586?w=600&auto=format&fit=crop&q=60',
      brand: 'Kirloskar',
      stock: 12,
      warehouse: 'KTM CENTRAL DEPOT',
      rating: 4.6,
      reviewsCount: 52,
      barcode: '8902231201008',
      description: 'Highly efficient 1.0 HP domestic self-priming monoblock water pump. Equipped with thermal overload protector, brass impeller, and premium iron casting.',
      specs: {
        'Power Rating': '1.0 HP / 0.75 kW',
        'Inlet/Outlet Size': '25 mm x 25 mm (1\" x 1\")',
        'Max Head Lift': '36 Meters',
        'Flow Rate': '3100 Liters per hour',
        'Warranty': '1 Year Brand Warranty',
        'Country of Origin': 'India'
      }
    },
    {
      id: 'astral-pvc-solvent-cement-500',
      name: 'Astral Solv uPVC Solvent Cement - 500ml',
      category: 'Plumbing Tools',
      price: 420,
      image: 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=600&auto=format&fit=crop&q=60',
      brand: 'Astral Pipes',
      stock: 140,
      warehouse: 'KTM CENTRAL DEPOT',
      rating: 4.9,
      reviewsCount: 122,
      barcode: '8904221109012',
      description: 'High-strength fast-setting clear solvent cement for jointing uPVC pipes and SWR drainage fittings. Includes convenient applicator brush.',
      specs: {
        'Product Type': 'uPVC Solvent Cement',
        'Volume': '500 ml Tin',
        'Setting Time': 'Under 2 Minutes',
        'Application Range': 'Pressure & Non-pressure PVC Lines',
        'Warranty': 'Shelf life 2 Years',
        'Country of Origin': 'India'
      }
    }
  ],
  customers: [
    {
      id: 'cust-1',
      name: 'Amit Shrestha',
      email: 'amit@gmail.com',
      passwordHash: '$2a$10$wK7M2Wd3S1g5C9rB4t5uOez.96p3S6S7GcozYk6rC3h7A/hK/C5jH0aW', // password
      phone: '9841234567',
      address: 'Baneshwor, Kathmandu',
      shippingAddress: {
        street: 'Naya Baneshwor Marg 12',
        city: 'Kathmandu',
        state: 'Bagmati',
        zip: '44600'
      },
      rewardPoints: 240,
      isVerified: true,
      createdAt: '2026-01-10'
    },
    {
      id: 'cust-2',
      name: 'Sagar Pokharel',
      email: 'sagar@gmail.com',
      passwordHash: '$2a$10$wK7M2Wd3S1g5C9rB4t5uOez.96p3S6S7GcozYk6rC3h7A/hK/C5jH0aW', // password
      phone: '9851098765',
      address: 'Sanepa, Lalitpur',
      shippingAddress: {
        street: 'Kupandole Heights',
        city: 'Lalitpur',
        state: 'Bagmati',
        zip: '44700'
      },
      rewardPoints: 450,
      isVerified: true,
      createdAt: '2026-03-22'
    }
  ],
  employees: [
    {
      id: 'emp-1',
      name: 'Ramesh Adhikari',
      email: 'ramesh@jayswalhardware.com',
      passwordHash: '$2a$10$wK7M2Wd3S1g5C9rB4t5uOez.96p3S6S7GcozYk6rC3h7A/hK/C5jH0aW', // password
      role: 'Warehouse Staff',
      warehouse: 'KTM CENTRAL DEPOT',
      isVerified: true,
      createdAt: '2026-02-15'
    },
    {
      id: 'emp-2',
      name: 'Sushil Gupta',
      email: 'sushil@jayswalhardware.com',
      passwordHash: '$2a$10$wK7M2Wd3S1g5C9rB4t5uOez.96p3S6S7GcozYk6rC3h7A/hK/C5jH0aW', // password
      role: 'Store Manager',
      warehouse: 'KTM CENTRAL DEPOT',
      isVerified: true,
      createdAt: '2026-01-20'
    }
  ],
  adminAccounts: [
    {
      id: 'admin-1',
      name: 'Admin Operator',
      email: 'admin@jayswalhardware.com',
      passwordHash: '$2a$10$mK8W3Xf4Y2h6D0sC5t6uPe3.10q4T7T8HdozYk6rC3h7A/hK/C5jH0aW', // admin
      role: 'Super Admin',
      createdAt: '2026-06-01'
    }
  ],
  orders: [
    {
      id: 'JH-8902',
      customerId: 'cust-1',
      customerName: 'Amit Shrestha',
      customerEmail: 'amit@gmail.com',
      customerPhone: '9841234567',
      items: [
        { productId: 'jaquar-basin-mixer-continental', productName: 'Jaquar Continental Prime Single Lever Basin Mixer', price: 6850, quantity: 1 },
        { productId: 'zoloto-ball-valve-1in', productName: 'Zoloto Bronze Ball Valve Screwed - 1 inch', price: 3450, quantity: 1 }
      ],
      amount: 10300,
      discount: 400,
      tax: 1287,
      shippingFee: 500,
      total: 11687,
      paymentMethod: 'eSewa',
      paymentStatus: 'Paid',
      status: 'Delivered',
      shippingAddress: 'Naya Baneshwor Marg 12, Kathmandu',
      date: '2026-06-25'
    },
    {
      id: 'JH-8903',
      customerId: 'cust-2',
      customerName: 'Sagar Pokharel',
      customerEmail: 'sagar@gmail.com',
      customerPhone: '9851098765',
      items: [
        { productId: 'astral-cpvc-sdr11-34', productName: 'Astral CPVC Pro Pipe SDR 11 - 3/4 inch', price: 1250, quantity: 30 }
      ],
      amount: 37500,
      discount: 0,
      tax: 4875,
      shippingFee: 500,
      total: 42875,
      paymentMethod: 'Bank Transfer',
      paymentStatus: 'Paid',
      status: 'Shipped',
      shippingAddress: 'Kupandole Heights, Lalitpur',
      date: '2026-06-27'
    },
    {
      id: 'JH-8904',
      customerName: 'Guest Contractor',
      customerEmail: 'contractor@nepalbuild.com',
      items: [
        { productId: 'zoloto-ball-valve-1in', productName: 'Zoloto Bronze Ball Valve Screwed - 1 inch', price: 3450, quantity: 2 }
      ],
      amount: 6900,
      discount: 0,
      tax: 897,
      shippingFee: 500,
      total: 8297,
      paymentMethod: 'Cash on Delivery',
      paymentStatus: 'Pending',
      status: 'Packed',
      shippingAddress: 'Baluwatar Chowk, Kathmandu',
      date: '2026-06-28'
    }
  ],
  coupons: [
    { code: 'WELCOME10', discountType: 'percentage', discountValue: 10, minOrderValue: 2000, expiryDate: '2027-12-31', isActive: true },
    { code: 'NEPALBUILD', discountType: 'percentage', discountValue: 15, minOrderValue: 10000, expiryDate: '2027-12-31', isActive: true },
    { code: 'FESTIVE500', discountType: 'fixed', discountValue: 500, minOrderValue: 5000, expiryDate: '2027-12-31', isActive: true }
  ],
  reviews: [
    { id: 'rev-1', productId: 'jaquar-basin-mixer-continental', author: 'Rajesh Karki', rating: 5, comment: 'The chrome plating is elegant and has superb durability. Smooth water flow and perfect fit. Delivery by Jayswal Hardware to our hotel project in Tripureshwor was extremely fast!', date: '2026-06-20', isVerified: true },
    { id: 'rev-2', productId: 'astral-cpvc-sdr11-34', author: 'Suman Thapa', rating: 4.5, comment: 'Excellent CPVC pipes. Strong build and completely lead-free. Perfect for high temperature water supply.', date: '2026-06-22', isVerified: true }
  ],
  wishlist: [
    { productId: 'jaquar-basin-mixer-continental', customerId: 'cust-1' }
  ],
  suppliers: [
    { id: 'sup-1', name: 'Astral Pipes Nepal distributor', contactPerson: 'Arun Gupta', email: 'arun@astralnepal.com', phone: '01-4432109', address: 'Teku, Kathmandu' },
    { id: 'sup-2', name: 'Mangalam Industries Pvt Ltd', contactPerson: 'Vijay Shah', email: 'vijay@mangalam.com.np', phone: '01-4244000', address: 'Tripureshwor, Kathmandu' },
    { id: 'sup-3', name: 'Hilltake Tanks Group', contactPerson: 'Niranjan Shrestha', email: 'niranjan@hilltake.com', phone: '01-5543210', address: 'Hetauda, Nepal' }
  ],
  purchaseOrders: [
    {
      id: 'PO-2026-001',
      supplierId: 'sup-1',
      supplierName: 'Astral Pipes Nepal distributor',
      items: [
        { productId: 'astral-cpvc-sdr11-34', productName: 'Astral CPVC Pro Pipe SDR 11 - 3/4 inch', quantity: 200, unitPrice: 1000 }
      ],
      totalAmount: 200000,
      status: 'Received',
      orderedDate: '2026-06-05',
      receivedDate: '2026-06-10'
    },
    {
      id: 'PO-2026-002',
      supplierId: 'sup-2',
      supplierName: 'Mangalam Industries Pvt Ltd',
      items: [
        { productId: 'mangalam-ppr-pn20-32', productName: 'Mangalam PPR Pipe PN20 - 32mm', quantity: 100, unitPrice: 1500 }
      ],
      totalAmount: 150000,
      status: 'Sent',
      orderedDate: '2026-06-25'
    }
  ],
  inventoryHistory: [
    { id: 'log-1', productId: 'astral-cpvc-sdr11-34', productName: 'Astral CPVC Pro Pipe SDR 11 - 3/4 inch', changeQuantity: 200, type: 'Purchase Order', warehouse: 'KTM CENTRAL DEPOT', updatedBy: 'Sushil Gupta', timestamp: '2026-06-10T10:00:00Z' },
    { id: 'log-2', productId: 'astral-cpvc-sdr11-34', productName: 'Astral CPVC Pro Pipe SDR 11 - 3/4 inch', changeQuantity: -30, type: 'Sales Order', warehouse: 'KTM CENTRAL DEPOT', updatedBy: 'System API', timestamp: '2026-06-27T14:30:00Z' }
  ],
  notifications: [
    { id: 'notif-1', title: 'Low Stock Alert', message: 'Hilltake Triple-Layer Food-Grade Water Tank - 1000L is down to 5 units (Threshold: 10). Please issue purchase order.', type: 'low_stock', isRead: false, createdAt: '2026-06-28T09:00:00Z' },
    { id: 'notif-2', title: 'New Customer Order', message: 'Order JH-8903 placed by Sagar Pokharel for NPR 42,875.', type: 'order', isRead: false, createdAt: '2026-06-27T14:30:00Z' }
  ]
};

export class FileDB {
  static get(): DBStructure {
    if (!fs.existsSync(DB_FILE)) {
      ensureDirectoryExistence(DB_FILE);
      fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DB, null, 2), 'utf-8');
      return INITIAL_DB;
    }
    try {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(data);
    } catch (e) {
      console.error('Error reading file DB, restoring initial', e);
      return INITIAL_DB;
    }
  }

  static save(data: DBStructure) {
    try {
      ensureDirectoryExistence(DB_FILE);
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (e) {
      console.error('Error saving file DB', e);
    }
  }

  // Handy helpers to mutate state
  static update(mutator: (db: DBStructure) => void) {
    const db = this.get();
    mutator(db);
    this.save(db);
    return db;
  }
}
