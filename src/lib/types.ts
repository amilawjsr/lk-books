import type { CourierRates } from "./sri-lanka";

export type AuthProvider = "google" | "apple" | "outlook";
export type UserRole = "buyer" | "seller" | "admin";
export type BookCondition = "New Arrival" | "Like New" | "Pre-Loved" | "Vintage";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarInitials: string;
  avatarUrl?: string;
  authProvider: AuthProvider;
  role: UserRole;
  isSeller: boolean;
  sellerProfile?: {
    storeName: string;
    bio: string;
    district: string;
    city: string;
    phone: string;
    payoutMethod: "bank_lk" | "paypal";
    payoutAccount: string;
    verified: boolean;
    rating: number;
    totalSales: number;
  };
  buyerProfile?: {
    defaultDistrict: string;
    defaultCity: string;
    defaultAddress: string;
    phone: string;
    wishlistIds: string[];
  };
  createdAt: string;
}

export interface BookListing {
  id: string;
  title: string;
  author: string;
  isbn?: string;
  category: string;
  condition: BookCondition;
  language: "English" | "Sinhala" | "Tamil" | "Bilingual";
  priceLkr: number;
  originalPriceLkr?: number;
  district: string;
  city: string;
  description: string;
  coverImage: string;
  pages?: number;
  publishedYear?: number;
  sellerId: string;
  sellerName: string;
  sellerStoreName: string;
  sellerVerified: boolean;
  status: "active" | "sold" | "archived";
  featured: boolean;
  views: number;
  createdAt: string;
}

export interface OrderRecord {
  id: string;
  bookId: string;
  bookTitle: string;
  bookAuthor: string;
  bookCover: string;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  buyerDistrict: string;
  buyerCity: string;
  buyerAddress: string;
  buyerPhone: string;
  sellerId: string;
  sellerName: string;
  sellerStoreName: string;
  sellerDistrict: string;
  sellerCity: string;
  bookPriceLkr: number;
  courierFeeLkr: number;
  courierLabel: string;
  totalBuyerPayLkr: number;
  totalBuyerPayUsd: number;
  platformCommissionLkr: number;
  sellerNetPayoutLkr: number;
  paypalOrderId: string;
  paypalCaptureId: string;
  paymentMode: "paypal_live" | "paypal_sandbox";
  paymentStatus: "paid" | "refunded";
  fulfillmentStatus: "processing" | "dispatched" | "delivered";
  payoutStatus: "pending_payout" | "settled";
  payoutReference?: string;
  payoutSettledAt?: string;
  createdAt: string;
}

export interface PlatformSettings {
  commissionRate: number;
  usdToLkrRate: number;
  paypalMerchantEmail: string;
  courierRates: CourierRates;
}

export interface DatabaseSchema {
  users: UserProfile[];
  books: BookListing[];
  orders: OrderRecord[];
  settings: PlatformSettings;
}
