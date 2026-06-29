import { Product, Order, StockAlert, Review } from './types';

export const CATALOG_PRODUCTS: Product[] = [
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
    warehouse: 'Tripureshwor Warehouse',
    description: 'SDR 11 CPVC hot and cold water plumbing pipe, lead-free and highly durable, capable of handling high temperature and water pressure in residential houses.',
    rating: 4.8,
    reviewsCount: 45,
    barcode: '8904221105432',
    specs: {
      'Material': 'Chlorinated Polyvinyl Chloride (CPVC)',
      'Pipe Size': '3/4 inch (20 mm)',
      'Length': '3 Meters (10 Feet)',
      'Pressure Rating': 'SDR 11 (PN 22.5)',
      'Max Temperature': '93°C',
      'Warranty': '10 Years Limited',
      'Country of Origin': 'India'
    }
  },
  {
    id: 'mangalam-ppr-pn20-32',
    name: 'Mangalam PPR Pipe PN20 - 32mm',
    category: 'PPR Pipes',
    price: 1850,
    image: 'https://images.unsplash.com/photo-1542013936693-8848e5740a7a?w=600&auto=format&fit=crop&q=60',
    brand: 'Mangalam Pipes',
    stock: 85,
    warehouse: 'Balaju Yard',
    description: 'Premium Polypropylene Random (PPR) pipe designed for supreme resistance to hot water plumbing. Ideal for concealed bathroom plumbing pipelines.',
    rating: 4.7,
    reviewsCount: 22,
    barcode: '9771120220325',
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
    warehouse: 'Lalitpur Yard',
    description: 'Premium SWR PVC pipe for leakage-free wastewater drainage and rainwater harvesting. Features integrated ring-fit push mechanism for easy installation.',
    rating: 4.9,
    reviewsCount: 38,
    barcode: '9778901201042',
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
    warehouse: 'Tripureshwor Warehouse',
    description: 'Heavy-duty bronze ball valve with full-bore quarter-turn operation and stainless steel lever handle. Offers complete flow cutoff with zero leakage.',
    rating: 4.9,
    reviewsCount: 64,
    barcode: '8905542310103',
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
    warehouse: 'Tripureshwor Warehouse',
    description: 'Elegant chrome-plated brass single lever basin mixer with high-quality ceramic cartridge for silky smooth operations. Dynamic aerator included.',
    rating: 4.8,
    reviewsCount: 88,
    barcode: '8907722105432',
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
    stock: 5,
    warehouse: 'Balaju Yard',
    description: 'Heavy duty, triple-layer food grade HDPE water storage tank. Features threaded secure airtight lid, anti-bacterial inner lining, and complete UV protection.',
    rating: 4.7,
    reviewsCount: 19,
    barcode: '9775532010001',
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
    warehouse: 'Tripureshwor Warehouse',
    description: 'Highly efficient 1.0 HP domestic self-priming monoblock water pump. Equipped with thermal overload protector, brass impeller, and premium iron casting.',
    rating: 4.6,
    reviewsCount: 52,
    barcode: '8902231201008',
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
    warehouse: 'Tripureshwor Warehouse',
    description: 'High-strength fast-setting clear solvent cement for jointing uPVC pipes and SWR drainage fittings. Includes convenient applicator brush.',
    rating: 4.9,
    reviewsCount: 122,
    barcode: '8904221109012',
    specs: {
      'Product Type': 'uPVC Solvent Cement',
      'Volume': '500 ml Tin',
      'Setting Time': 'Under 2 Minutes',
      'Application Range': 'Pressure & Non-pressure PVC Lines',
      'Warranty': 'Shelf life 2 Years',
      'Country of Origin': 'India'
    }
  }
];

export const FREQUENTLY_BOUGHT: { id: string; name: string; price: number; image: string }[] = [
  {
    id: 'teflon-tape-jumbo',
    name: 'Teflon PTFE Thread Seal Tape - Jumbo Pack',
    price: 150,
    image: 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=600&auto=format&fit=crop&q=60'
  },
  {
    id: 'm-seal-epoxy-90g',
    name: 'Pidilite M-Seal Epoxy Compound Sealant - 90g',
    price: 80,
    image: 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=600&auto=format&fit=crop&q=60'
  },
  {
    id: 'flexible-waste-hose-15',
    name: 'Stainless Steel Flexible Braided Connection Hose 1.5ft',
    price: 320,
    image: 'https://images.unsplash.com/photo-1542013936693-8848e5740a7a?w=600&auto=format&fit=crop&q=60'
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'JH-8902',
    customerName: 'Amit Shrestha',
    customerEmail: 'amit.shrestha@example.com',
    customerPhone: '+977-9841234567',
    items: [
      {
        productId: 'jaquar-basin-mixer-continental',
        productName: 'Jaquar Continental Prime Single Lever Basin Mixer',
        price: 6850,
        quantity: 2
      }
    ],
    amount: 13700,
    discount: 1000,
    tax: 1651,
    shippingFee: 500,
    total: 14851,
    paymentMethod: 'Cash on Delivery',
    paymentStatus: 'Paid',
    status: 'Delivered',
    shippingAddress: 'New Baneshwor, Kathmandu',
    date: '2026-06-28'
  },
  {
    id: 'JH-8903',
    customerName: 'Sagar Pokharel',
    customerEmail: 'sagar.pokharel@example.com',
    customerPhone: '+977-9851012345',
    items: [
      {
        productId: 'astral-cpvc-sdr11-34',
        productName: 'Astral CPVC Pro Pipe SDR 11 - 3/4 inch',
        price: 1250,
        quantity: 30
      }
    ],
    amount: 37500,
    discount: 2500,
    tax: 4550,
    shippingFee: 1500,
    total: 41050,
    paymentMethod: 'Bank Transfer',
    paymentStatus: 'Paid',
    status: 'Shipped',
    shippingAddress: 'Pokhara Sector 4, Gandaki',
    date: '2026-06-28'
  },
  {
    id: 'JH-8904',
    customerName: 'Nischal Karki',
    customerEmail: 'nischal.karki@example.com',
    customerPhone: '+977-9860123456',
    items: [
      {
        productId: 'zoloto-ball-valve-1in',
        productName: 'Zoloto Bronze Ball Valve Screwed - 1 inch',
        price: 3450,
        quantity: 4
      }
    ],
    amount: 13800,
    discount: 800,
    tax: 1690,
    shippingFee: 400,
    total: 15090,
    paymentMethod: 'eSewa',
    paymentStatus: 'Paid',
    status: 'Packed',
    shippingAddress: 'Tripureshwor, Kathmandu',
    date: '2026-06-29'
  },
  {
    id: 'JH-8905',
    customerName: 'Pooja Thapa',
    customerEmail: 'pooja.thapa@example.com',
    customerPhone: '+977-9811223344',
    items: [
      {
        productId: 'kirloskar-water-pump-1hp',
        productName: 'Kirloskar Jalraaj Ultra 1.0 HP Self-Priming Water Pump',
        price: 8950,
        quantity: 1
      }
    ],
    amount: 8950,
    discount: 0,
    tax: 1163,
    shippingFee: 500,
    total: 10613,
    paymentMethod: 'Khalti',
    paymentStatus: 'Pending',
    status: 'Pending',
    shippingAddress: 'Patan, Lalitpur',
    date: '2026-06-29'
  }
];

export const INITIAL_ALERTS: StockAlert[] = [
  {
    id: 'alert-tank',
    name: 'Hilltake Triple-Layer Water Tank - 1000L',
    inStock: '5 Units',
    threshold: '10 Units',
    status: 'Critical'
  },
  {
    id: 'alert-valves',
    name: 'Zoloto Bronze Ball Valve - 1 inch',
    inStock: '18 Units',
    threshold: '25 Units',
    status: 'Warning'
  },
  {
    id: 'alert-cpvc-pipe',
    name: 'Astral CPVC Pro Pipe SDR 11 - 3/4 inch',
    inStock: '120 Lengths',
    threshold: '300 Lengths',
    status: 'Warning'
  }
];

export const CUSTOMER_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    productId: 'jaquar-basin-mixer-continental',
    author: 'Rajesh Karki',
    location: 'Kathmandu',
    rating: 5,
    comment: 'The chrome plating is elegant and has superb durability. Smooth water flow and perfect fit. Delivery by Jayswal Hardware to our hotel project in Tripureshwor was extremely fast!',
    date: '2026-06-15',
    isVerified: true
  },
  {
    id: 'rev-2',
    productId: 'astral-cpvc-sdr11-34',
    author: 'Sunil Bajracharya',
    location: 'Tripureshwor',
    rating: 5,
    comment: 'Excellent CPVC pipes. Strong build and completely lead-free. Perfect for high temperature water supply from our solar water heaters. Very reliable.',
    date: '2026-06-20',
    isVerified: true
  },
  {
    id: 'rev-3',
    productId: 'kirloskar-water-pump-1hp',
    author: 'Suman Thapa',
    location: 'Lalitpur',
    rating: 4.5,
    comment: 'Very quiet and powerful self-priming pump. Easily lifts water to our 4-storey residential building. Highly recommend Kirloskar pumps supplied by Jayswal.',
    date: '2026-06-25',
    isVerified: true
  }
];
