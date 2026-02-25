export type VendorProductMock = {
  id: string;
  sku: string;
  title: string;
  category: string;
  price: number;
  stock: number;
  status: "active" | "draft";
  imageUrl: string;
  lastUpdated: string;
};

export type VendorCampaignMock = {
  id: string;
  title: string;
  status: "active" | "scheduled" | "draft";
  discountLabel: string;
  period: string;
  channels: string;
  targetedProducts: number;
};

export type VendorReviewMock = {
  id: string;
  productId: string;
  productTitle: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
  responseStatus: "responded" | "pending";
};

export type VendorPayoutMock = {
  id: string;
  period: string;
  grossSales: number;
  fees: number;
  netAmount: number;
  status: "paid" | "processing";
};

export const vendorMockProducts: VendorProductMock[] = [
  {
    id: "prd_honey",
    sku: "KTC-FOOD-001",
    title: "Natural Mountain Honey (500g)",
    category: "Food",
    price: 68,
    stock: 40,
    status: "active",
    imageUrl: "/products/Natural%20Mountain%20Honey.jpg",
    lastUpdated: "2026-02-20",
  },
  {
    id: "prd_tea",
    sku: "KTC-FOOD-002",
    title: "Black Tea (450g)",
    category: "Food",
    price: 42,
    stock: 65,
    status: "active",
    imageUrl: "/products/Black%20Tea.jpg",
    lastUpdated: "2026-02-21",
  },
  {
    id: "prd_flour",
    sku: "KTC-FOOD-003",
    title: "All-Purpose Flour (1kg)",
    category: "Food",
    price: 17,
    stock: 130,
    status: "active",
    imageUrl: "/products/All-Purpose%20Flour.png",
    lastUpdated: "2026-02-19",
  },
  {
    id: "prd_lentils",
    sku: "KTC-FOOD-004",
    title: "Red Lentils (900g)",
    category: "Food",
    price: 29,
    stock: 95,
    status: "active",
    imageUrl: "/products/lentils.jpg",
    lastUpdated: "2026-02-19",
  },
  {
    id: "prd_dates",
    sku: "KTC-FOOD-005",
    title: "Premium Dates (700g)",
    category: "Food",
    price: 54,
    stock: 22,
    status: "active",
    imageUrl: "/products/Premium%20Dates.jpg",
    lastUpdated: "2026-02-18",
  },
  {
    id: "prd_jam",
    sku: "KTC-FOOD-006",
    title: "Apricot Jam (450g)",
    category: "Food",
    price: 33,
    stock: 76,
    status: "active",
    imageUrl: "/products/Apricot%20Jam.jpg",
    lastUpdated: "2026-02-18",
  },
  {
    id: "prd_detergent",
    sku: "KTC-HOME-001",
    title: "Laundry Detergent (2L)",
    category: "Home",
    price: 57,
    stock: 18,
    status: "active",
    imageUrl: "/products/Laundry%20Detergent.jpg",
    lastUpdated: "2026-02-20",
  },
  {
    id: "prd_glass_cleaner",
    sku: "KTC-HOME-002",
    title: "Glass Cleaner Spray (750ml)",
    category: "Home",
    price: 26,
    stock: 75,
    status: "active",
    imageUrl: "/products/Glass%20Cleaner%20Spray.jpg",
    lastUpdated: "2026-02-21",
  },
  {
    id: "prd_dish_soap",
    sku: "KTC-HOME-003",
    title: "Dishwashing Liquid (1L)",
    category: "Home",
    price: 21,
    stock: 112,
    status: "active",
    imageUrl: "/products/Dishwashing%20Liquid.jpg",
    lastUpdated: "2026-02-18",
  },
  {
    id: "prd_sponges",
    sku: "KTC-HOME-004",
    title: "Kitchen Sponges (6-pack)",
    category: "Home",
    price: 12,
    stock: 140,
    status: "active",
    imageUrl: "/products/Kitchen%20Sponges.jpg",
    lastUpdated: "2026-02-17",
  },
  {
    id: "prd_storage_box",
    sku: "KTC-HOME-005",
    title: "Storage Box Set (3 pcs)",
    category: "Home",
    price: 49,
    stock: 60,
    status: "active",
    imageUrl: "/products/storage-box.jpg",
    lastUpdated: "2026-02-18",
  },
  {
    id: "prd_air_freshener",
    sku: "KTC-HOME-006",
    title: "Air Freshener Spray (300ml)",
    category: "Home",
    price: 18,
    stock: 0,
    status: "draft",
    imageUrl: "/products/Air%20Freshener%20Spray.jpg",
    lastUpdated: "2026-02-15",
  },
];

export const vendorMockCampaigns: VendorCampaignMock[] = [
  {
    id: "cmp_001",
    title: "Nowruz Home Essentials",
    status: "active",
    discountLabel: "15% off",
    period: "Mar 10 - Mar 24",
    channels: "Homepage + Product cards",
    targetedProducts: 6,
  },
  {
    id: "cmp_002",
    title: "Weekend Pantry Boost",
    status: "scheduled",
    discountLabel: "Buy 2 Get 1",
    period: "Mar 28 - Mar 30",
    channels: "Catalog banners",
    targetedProducts: 4,
  },
  {
    id: "cmp_003",
    title: "Low-Stock Recovery",
    status: "draft",
    discountLabel: "10% flash deal",
    period: "Not scheduled",
    channels: "Draft only",
    targetedProducts: 3,
  },
];

export const vendorMockReviews: VendorReviewMock[] = [
  {
    id: "rev_1001",
    productId: "prd_honey",
    productTitle: "Natural Mountain Honey (500g)",
    customerName: "Mina R.",
    rating: 5,
    comment: "Great quality and authentic taste. Packaging was excellent.",
    createdAt: "2026-02-20",
    responseStatus: "responded",
  },
  {
    id: "rev_1002",
    productId: "prd_detergent",
    productTitle: "Laundry Detergent (2L)",
    customerName: "Alisher K.",
    rating: 4,
    comment: "Good cleaning power. Delivery took one extra day.",
    createdAt: "2026-02-19",
    responseStatus: "pending",
  },
  {
    id: "rev_1003",
    productId: "prd_lentils",
    productTitle: "Red Lentils (900g)",
    customerName: "Sara J.",
    rating: 5,
    comment: "Very fresh and cooks quickly. Will order again.",
    createdAt: "2026-02-18",
    responseStatus: "responded",
  },
  {
    id: "rev_1004",
    productId: "prd_dates",
    productTitle: "Premium Dates (700g)",
    customerName: "Omid P.",
    rating: 3,
    comment: "Taste was good but some pieces were too dry.",
    createdAt: "2026-02-17",
    responseStatus: "pending",
  },
];

export const vendorMockPayouts: VendorPayoutMock[] = [
  {
    id: "pay_2026_02_1",
    period: "Feb 1 - Feb 7",
    grossSales: 2750,
    fees: 270,
    netAmount: 2480,
    status: "paid",
  },
  {
    id: "pay_2026_02_2",
    period: "Feb 8 - Feb 14",
    grossSales: 3120,
    fees: 310,
    netAmount: 2810,
    status: "paid",
  },
  {
    id: "pay_2026_02_3",
    period: "Feb 15 - Feb 21",
    grossSales: 2980,
    fees: 294,
    netAmount: 2686,
    status: "processing",
  },
];

export const vendorOnboardingChecklist = [
  { id: "step_store", title: "Store profile", status: "completed" },
  { id: "step_bank", title: "Bank and payout", status: "completed" },
  { id: "step_shipping", title: "Shipping zones", status: "in_progress" },
  { id: "step_policy", title: "Return policy", status: "pending" },
] as const;

export function getVendorProductById(productId: string) {
  return vendorMockProducts.find((product) => product.id === productId) ?? null;
}
