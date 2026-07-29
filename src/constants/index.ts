export const QK = {
  products: (query: unknown) => ["products", query] as const,
  product: (id: string | number) => ["product", String(id)] as const,
  productReviews: (id: string | number) => ["product-reviews", String(id)] as const,
  search: (q: string) => ["product-search", q] as const,
  cart: ["cart"] as const,
  wishlist: ["wishlist"] as const,
  orders: ["orders"] as const,
  order: (id: string | number) => ["order", String(id)] as const,
  userProfile: ["user-profile"] as const,
  sellerProfile: ["seller-profile"] as const,
  sellerProducts: ["seller-products"] as const,
  sellerOrders: ["seller-orders"] as const,
  sellerReport: ["seller-report"] as const,
  sellerTransactions: ["seller-transactions"] as const,
  sellers: (status?: string) => ["sellers", status ?? "all"] as const,
  coupons: ["coupons"] as const,
  homeCategories: ["home-categories"] as const,
  transactions: ["transactions"] as const,
};

export const ORDER_STATUS_FLOW = [
  "PENDING",
  "PLACED",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
] as const;

export const SORT_OPTIONS = [
  { value: "", label: "Relevance" },
  { value: "price_low", label: "Price: Low to High" },
  { value: "price_high", label: "Price: High to Low" },
];

export const TOP_CATEGORIES = [
  "electronics",
  "fashion",
  "home",
  "grocery",
  "beauty",
  "sports",
  "books",
  "toys",
];
