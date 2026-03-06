// Database Enums (matching Prisma schema)
export enum UserRole {
  LANDLORD = "LANDLORD",
  ADMIN = "ADMIN",
  VALIDATOR = "VALIDATOR",
  SUPER_ADMIN = "SUPER_ADMIN",
}

export enum ListingType {
  FLAT = "FLAT",
  BACKROOM = "BACKROOM",
  SHACK = "SHACK",
  HOUSE = "HOUSE",
  APARTMENT = "APARTMENT",
  ROOM = "ROOM",
}

export enum ListingStatus {
  DRAFT = "DRAFT",
  PUBLISHED = "PUBLISHED",
  PAUSED = "PAUSED",
  EXPIRED = "EXPIRED",
  REMOVED = "REMOVED",
  UNDER_REVIEW = "UNDER_REVIEW",
}

export enum SubscriptionPlan {
  BASIC = "BASIC",
  STANDARD = "STANDARD",
  PREMIUM = "PREMIUM",
  ENTERPRISE = "ENTERPRISE",
}

export enum SubscriptionStatus {
  PENDING = "PENDING",
  ACTIVE = "ACTIVE",
  EXPIRED = "EXPIRED",
  CANCELLED = "CANCELLED",
  SUSPENDED = "SUSPENDED",
}

export enum BillingCycle {
  MONTHLY = "MONTHLY",
  QUARTERLY = "QUARTERLY",
  YEARLY = "YEARLY",
}

export enum PaymentProvider {
  PAYFAST = "PAYFAST",
  PAYSTACK = "PAYSTACK",
  PAYJUST = "PAYJUST",
  STRIPE = "STRIPE",
}

export enum PaymentStatus {
  PENDING = "PENDING",
  PROCESSING = "PROCESSING",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
  CANCELLED = "CANCELLED",
  REFUNDED = "REFUNDED",
}

export enum QualityLabel {
  EXCELLENT = "EXCELLENT",
  GOOD = "GOOD",
  ACCEPTABLE = "ACCEPTABLE",
  POOR = "POOR",
  DANGEROUS = "DANGEROUS",
}

export enum InspectionStatus {
  PENDING = "PENDING",
  PROCESSING = "PROCESSING",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
  MANUAL_REVIEW = "MANUAL_REVIEW",
}

export enum ReviewStatus {
  PENDING = "PENDING",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
  FLAGGED = "FLAGGED",
}

export enum InquiryStatus {
  NEW = "NEW",
  READ = "READ",
  RESPONDED = "RESPONDED",
  CLOSED = "CLOSED",
}

// Core Entity Interfaces
export interface User {
  id: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  isVerified: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Landlord {
  id: string;
  userId: string;
  displayName?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  address?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  country?: string;
  isVerified: boolean;
  rating?: number;
  totalRatings: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Listing {
  id: string;
  landlordId: string;
  title: string;
  description?: string;
  listingType: ListingType;
  rentAmount: number;
  currency: string;
  deposit?: number;
  address?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  latitude?: number;
  longitude?: number;
  status: ListingStatus;
  isActive: boolean;
  isFeatured: boolean;
  viewCount: number;
  availableFrom?: Date;
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
  expiresAt?: Date;
}

export interface ListingPhoto {
  id: string;
  listingId: string;
  url: string;
  key: string;
  filename?: string;
  mimeType?: string;
  size?: number;
  width?: number;
  height?: number;
  isPrimary: boolean;
  order: number;
  createdAt: Date;
}

export interface ListingFeature {
  id: string;
  listingId: string;
  key: string;
  value: string;
  category?: string;
}

export interface Subscription {
  id: string;
  landlordId: string;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  paymentProvider: PaymentProvider;
  providerSubId?: string;
  amount: number;
  currency: string;
  billingCycle: BillingCycle;
  startDate: Date;
  endDate: Date;
  autoRenew: boolean;
  maxListings: number;
  featuredListings: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Payment {
  id: string;
  landlordId: string;
  subscriptionId?: string;
  amount: number;
  currency: string;
  paymentProvider: PaymentProvider;
  providerId: string;
  providerData?: Record<string, any>;
  status: PaymentStatus;
  paymentMethod?: string;
  description?: string;
  failureReason?: string;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface MlInspection {
  id: string;
  listingId: string;
  version: string;
  score?: number;
  label?: QualityLabel;
  confidence?: number;
  flags: string[];
  suggestions: string[];
  metadata?: Record<string, any>;
  status: InspectionStatus;
  analyzedAt?: Date;
  createdAt: Date;
}

export interface Review {
  id: string;
  listingId: string;
  landlordId: string;
  reviewerName?: string;
  reviewerEmail?: string;
  rating: number;
  title?: string;
  comment?: string;
  isVerified: boolean;
  status: ReviewStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface Inquiry {
  id: string;
  listingId: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  status: InquiryStatus;
  createdAt: Date;
  updatedAt: Date;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Search and Filter Types
export interface ListingFilters {
  listingType?: ListingType[];
  minRent?: number;
  maxRent?: number;
  city?: string;
  province?: string;
  bedrooms?: number;
  bathrooms?: number;
  hasElectricity?: boolean;
  hasWater?: boolean;
  hasParking?: boolean;
  latitude?: number;
  longitude?: number;
  radius?: number; // in kilometers
  north?: number;
  south?: number;
  east?: number;
  west?: number;
  sortBy?: "rent_asc" | "rent_desc" | "date_desc" | "date_asc" | "distance";
}

export interface SearchParams extends ListingFilters {
  page?: number;
  limit?: number;
  query?: string;
}

// Authentication Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  displayName?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface AuthUser extends User {
  landlord?: Landlord;
}

// Form Data Types
export interface CreateListingData {
  title: string;
  description?: string;
  listingType: ListingType;
  rentAmount: number;
  deposit?: number;
  address?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  latitude?: number;
  longitude?: number;
  availableFrom?: Date;
  features?: Array<{
    key: string;
    value: string;
    category?: string;
  }>;
}

export interface UpdateListingData extends Partial<CreateListingData> {
  status?: ListingStatus;
}

// Payment Gateway Types
export interface PaymentIntent {
  id: string;
  amount: number;
  currency: string;
  provider: PaymentProvider;
  clientSecret?: string;
  redirectUrl?: string;
  metadata?: Record<string, any>;
}

export interface SubscriptionCheckout {
  plan: SubscriptionPlan;
  billingCycle: BillingCycle;
  paymentProvider: PaymentProvider;
  successUrl: string;
  cancelUrl: string;
}

// ML Analysis Types
export interface ImageAnalysisRequest {
  listingId: string;
  imageUrls: string[];
  listingType: ListingType;
  features?: Record<string, string>;
}

export interface ImageAnalysisResult {
  score: number;
  label: QualityLabel;
  confidence: number;
  flags: string[];
  suggestions: string[];
  metadata: {
    imageCount: number;
    averageImageQuality: number;
    structuralElements: string[];
    safetyFeatures: string[];
    detectedIssues: string[];
  };
}

// Notification Types
export interface NotificationData {
  type: "email" | "sms" | "push";
  recipient: string;
  subject?: string;
  message: string;
  template?: string;
  data?: Record<string, any>;
}

// File Upload Types
export interface FileUploadRequest {
  filename: string;
  contentType: string;
  size: number;
}

export interface FileUploadResponse {
  uploadUrl: string;
  fileUrl: string;
  key: string;
  expiresIn: number;
}

// Geolocation Types
export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface LocationInfo extends Coordinates {
  address?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  country?: string;
}

// Statistics and Analytics Types
export interface DashboardStats {
  totalListings: number;
  activeListings: number;
  totalViews: number;
  totalInquiries: number;
  averageRating: number;
  subscriptionStatus: SubscriptionStatus;
  subscriptionExpiresAt?: Date;
  remainingListings: number;
}

export interface PlatformStats {
  totalUsers: number;
  totalLandlords: number;
  totalListings: number;
  listingsByType: Record<ListingType, number>;
  listingsByProvince: Record<string, number>;
  averageRent: Record<ListingType, number>;
  subscriptionRevenue: number;
  activeSubscriptions: number;
}

// Error Types
export interface ValidationError {
  field: string;
  message: string;
  code?: string;
}

export interface ApiError {
  code: string;
  message: string;
  details?: any;
  validationErrors?: ValidationError[];
}
