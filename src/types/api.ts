// Types mirrored 1:1 from the Spring Boot backend (com.ApnaMart.*)

export type UserRole = "ROLE_ADMIN" | "ROLE_CUSTOMER" | "ROLE_SELLER";

export type AccountStatus =
  | "PENDING_VERIFICATION"
  | "ACTIVE"
  | "SUSPENDED"
  | "DEACTIVATED"
  | "BANNED"
  | "CLOSED";

export type OrderStatus =
  | "PENDING"
  | "PLACED"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentStatus = "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
export type PaymentMethod = "RAZORPAY" | "STRIPE";
export type HomeCategorySection = "ELECTRIC_CATEGORIES" | "GRID" | "SHOP_BY_CATEGORIES" | "DEALS";

export interface ApiMessage {
  message: string;
}

export interface AuthResponse {
  jwt: string;
  message: string;
  role: UserRole;
}

export interface Address {
  id?: number;
  name: string;
  locality: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  mobile: string;
}

export interface User {
  id: number;
  email: string;
  userName: string;
  mobile: string;
  role: UserRole;
  address: Address[];
}

export interface Category {
  id: number;
  name: string;
  categoryId: string;
  parentCategory: Category | null;
  level: number;
}

export interface BusinessDetails {
  businessName?: string;
  businessEmail?: string;
  businessMobile?: string;
  businessAddress?: string;
  logo?: string;
  banner?: string;
}

export interface BankDetails {
  accountNumber?: string;
  accountHolderName?: string;
  bankName?: string;
  ifscCode?: string;
}

export interface Seller {
  id: number;
  sellerName: string;
  mobile: string;
  email: string;
  password?: string;
  businessDetails: BusinessDetails;
  bankDetails: BankDetails;
  pickupAddress: Address;
  GSTIN?: string;
  role: UserRole;
  isEmailVerified: boolean;
  accountStatus: AccountStatus;
}

export interface Review {
  id: number;
  reviewText: string;
  rating: number;
  productImages: string[] | null;
  user: User;
  createdAt: string;
}

export interface Product {
  id: number;
  title: string;
  description: string;
  mrpPrice: number;
  sellingPrice: number;
  discountPercent: number;
  quantity: number;
  color: string;
  images: string[];
  numRatings: number;
  category: Category | null;
  seller: Seller | null;
  createdAt: string;
  sizes: string;
  reviews: Review[];
}

export interface Page<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
}

export interface CartItem {
  id: number;
  product: Product;
  size: string;
  quantity: number;
  mrpPrice: number;
  sellingPrice: number;
  userId: number;
}

export interface Cart {
  id: number;
  user: User;
  cartItems: CartItem[];
  totalSellingPrice: number;
  totalItem: number;
  totalMrpPrice: number;
  discount: number;
  couponCode: string | null;
}

export interface Wishlist {
  id: number;
  user: User;
  products: Product[];
}

export interface OrderItem {
  id: number;
  product: Product;
  size: string;
  quantity: number;
  mrpPrice: number;
  sellingPrice: number;
  userId: number;
}

export interface Order {
  id: number;
  orderId: string;
  user: User;
  sellerId: number;
  orderItems: OrderItem[];
  shippingAddress: Address;
  totalMrpPrice: number;
  totalSellingPrice: number;
  discount: number;
  orderStatus: OrderStatus;
  totalItem: number;
  paymentStatus: PaymentStatus;
  orderDate: string;
  deliverDate: string;
}

export interface Coupon {
  id: number;
  code: string;
  discountPercentage: number;
  validityStartDate: string;
  validityEndDate: string;
  minimumOrderValue: number;
  active: boolean;
}

export interface HomeCategory {
  id: number;
  name: string;
  image: string;
  categoryId: string;
  section: HomeCategorySection;
}

export interface Deal {
  id: number;
  discount: number;
  category: HomeCategory | null;
}

export interface HomeData {
  grid: HomeCategory[];
  shopByCategories: HomeCategory[];
  electricCategories: HomeCategory[];
  dealCategories: HomeCategory[];
  deals: Deal[];
}

export interface SellerReport {
  id: number;
  seller: Seller;
  totalEarnings: number;
  totalSales: number;
  totalRefunds: number;
  totalTax: number;
  netEarnings: number;
  totalOrders: number;
  canceledOrders: number;
  totalTransactions: number;
}

export interface Transaction {
  id: number;
  customer: User;
  seller: Seller;
  date: string;
  order: Order;
}

export interface CreateProductRequest {
  title: string;
  description: string;
  mrpPrice: number;
  sellingPrice: number;
  quantity: number;
  color: string;
  images: string[];
  category: string;
  category2: string;
  category3: string;
  sizes: string;
}

export interface ProductQuery {
  category?: string;
  brand?: string;
  color?: string;
  size?: string;
  minPrice?: number;
  maxPrice?: number;
  minDiscount?: number;
  sort?: string;
  stock?: string;
  PageNumber?: number;
}
