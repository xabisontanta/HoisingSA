import { z } from "zod";
import {
  UserRole,
  ListingType,
  ListingStatus,
  SubscriptionPlan,
  BillingCycle,
  PaymentProvider,
  QualityLabel,
} from "../types";

// Common validators
export const emailSchema = z.string().email("Invalid email address");
export const phoneSchema = z
  .string()
  .regex(/^\+27[0-9]{9}$/, "Invalid South African phone number");
export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters");
export const uuidSchema = z.string().uuid("Invalid UUID");

// Coordinate validators
export const latitudeSchema = z.number().min(-90).max(90);
export const longitudeSchema = z.number().min(-180).max(180);
export const coordinatesSchema = z.object({
  latitude: latitudeSchema,
  longitude: longitudeSchema,
});

// South African specific validators
export const southAfricanProvinces = [
  "Eastern Cape",
  "Free State",
  "Gauteng",
  "KwaZulu-Natal",
  "Limpopo",
  "Mpumalanga",
  "Northern Cape",
  "North West",
  "Western Cape",
] as const;

export const provinceSchema = z.enum(southAfricanProvinces);
export const postalCodeSchema = z
  .string()
  .regex(/^[0-9]{4}$/, "Invalid South African postal code");

// Currency and amount validators
export const currencySchema = z.enum(["ZAR", "USD", "EUR"]);
export const amountSchema = z.number().positive("Amount must be positive");
export const rentAmountSchema = z
  .number()
  .min(100, "Rent must be at least R100")
  .max(100000, "Rent cannot exceed R100,000");

// Authentication validators
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  displayName: z
    .string()
    .min(2, "Display name must be at least 2 characters")
    .optional(),
  firstName: z.string().min(1, "First name is required").optional(),
  lastName: z.string().min(1, "Last name is required").optional(),
  phone: phoneSchema.optional(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

// User and Landlord validators
export const updateUserSchema = z.object({
  email: emailSchema.optional(),
  role: z.nativeEnum(UserRole).optional(),
  isActive: z.boolean().optional(),
  isVerified: z.boolean().optional(),
});

export const updateLandlordSchema = z.object({
  displayName: z
    .string()
    .min(2, "Display name must be at least 2 characters")
    .optional(),
  firstName: z.string().min(1, "First name is required").optional(),
  lastName: z.string().min(1, "Last name is required").optional(),
  phone: phoneSchema.optional(),
  address: z
    .string()
    .min(5, "Address must be at least 5 characters")
    .optional(),
  city: z.string().min(2, "City must be at least 2 characters").optional(),
  province: provinceSchema.optional(),
  postalCode: postalCodeSchema.optional(),
  country: z.string().default("ZA").optional(),
});

// Listing validators
export const listingFeatureSchema = z.object({
  key: z.string().min(1, "Feature key is required"),
  value: z.string().min(1, "Feature value is required"),
  category: z.enum(["basic", "utilities", "amenities"]).optional(),
});

export const createListingSchema = z.object({
  title: z
    .string()
    .min(5, "Title must be at least 5 characters")
    .max(100, "Title cannot exceed 100 characters"),
  description: z
    .string()
    .max(2000, "Description cannot exceed 2000 characters")
    .optional(),
  listingType: z.nativeEnum(ListingType),
  rentAmount: rentAmountSchema,
  currency: currencySchema.default("ZAR"),
  deposit: amountSchema.optional(),
  address: z
    .string()
    .min(5, "Address must be at least 5 characters")
    .optional(),
  city: z.string().min(2, "City must be at least 2 characters").optional(),
  province: provinceSchema.optional(),
  postalCode: postalCodeSchema.optional(),
  latitude: latitudeSchema.optional(),
  longitude: longitudeSchema.optional(),
  availableFrom: z.date().optional(),
  features: z.array(listingFeatureSchema).optional(),
});

export const updateListingSchema = createListingSchema.partial().extend({
  status: z.nativeEnum(ListingStatus).optional(),
});

export const listingFiltersSchema = z.object({
  listingType: z.array(z.nativeEnum(ListingType)).optional(),
  minRent: amountSchema.optional(),
  maxRent: amountSchema.optional(),
  city: z.string().optional(),
  province: provinceSchema.optional(),
  bedrooms: z.number().int().min(0).max(10).optional(),
  bathrooms: z.number().int().min(0).max(10).optional(),
  hasElectricity: z.boolean().optional(),
  hasWater: z.boolean().optional(),
  hasParking: z.boolean().optional(),
  latitude: latitudeSchema.optional(),
  longitude: longitudeSchema.optional(),
  radius: z.number().min(1).max(100).optional(), // km
  north: latitudeSchema.optional(),
  south: latitudeSchema.optional(),
  east: longitudeSchema.optional(),
  west: longitudeSchema.optional(),
  sortBy: z
    .enum(["rent_asc", "rent_desc", "date_desc", "date_asc", "distance"])
    .optional(),
});

export const searchParamsSchema = listingFiltersSchema.extend({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
  query: z.string().optional(),
});

// Photo upload validators
export const photoUploadSchema = z.object({
  filename: z.string().min(1, "Filename is required"),
  contentType: z
    .string()
    .regex(/^image\/(jpeg|jpg|png|webp)$/, "Invalid image type"),
  size: z.number().max(10 * 1024 * 1024, "File size cannot exceed 10MB"), // 10MB
});

export const updatePhotoOrderSchema = z.object({
  photoId: uuidSchema,
  order: z.number().int().min(0),
});

// Subscription validators
export const subscriptionPlanDetails = {
  [SubscriptionPlan.BASIC]: {
    maxListings: 3,
    featuredListings: 0,
    prices: {
      [BillingCycle.MONTHLY]: 99.99,
      [BillingCycle.QUARTERLY]: 269.99,
      [BillingCycle.YEARLY]: 999.99,
    },
  },
  [SubscriptionPlan.STANDARD]: {
    maxListings: 10,
    featuredListings: 2,
    prices: {
      [BillingCycle.MONTHLY]: 199.99,
      [BillingCycle.QUARTERLY]: 539.99,
      [BillingCycle.YEARLY]: 1999.99,
    },
  },
  [SubscriptionPlan.PREMIUM]: {
    maxListings: 50,
    featuredListings: 10,
    prices: {
      [BillingCycle.MONTHLY]: 499.99,
      [BillingCycle.QUARTERLY]: 1349.99,
      [BillingCycle.YEARLY]: 4999.99,
    },
  },
  [SubscriptionPlan.ENTERPRISE]: {
    maxListings: -1, // unlimited
    featuredListings: -1, // unlimited
    prices: {
      [BillingCycle.MONTHLY]: 999.99,
      [BillingCycle.QUARTERLY]: 2699.99,
      [BillingCycle.YEARLY]: 9999.99,
    },
  },
};

export const createSubscriptionSchema = z.object({
  plan: z.nativeEnum(SubscriptionPlan),
  billingCycle: z.nativeEnum(BillingCycle),
  paymentProvider: z.nativeEnum(PaymentProvider),
  successUrl: z.string().url("Invalid success URL"),
  cancelUrl: z.string().url("Invalid cancel URL"),
});

// Payment validators
export const paymentIntentSchema = z.object({
  amount: amountSchema,
  currency: currencySchema,
  provider: z.nativeEnum(PaymentProvider),
  metadata: z.record(z.any()).optional(),
});

// Review validators
export const createReviewSchema = z.object({
  listingId: uuidSchema,
  reviewerName: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .optional(),
  reviewerEmail: emailSchema.optional(),
  rating: z
    .number()
    .int()
    .min(1, "Rating must be at least 1")
    .max(5, "Rating cannot exceed 5"),
  title: z.string().max(100, "Title cannot exceed 100 characters").optional(),
  comment: z
    .string()
    .max(1000, "Comment cannot exceed 1000 characters")
    .optional(),
});

// Inquiry validators
export const createInquirySchema = z.object({
  listingId: uuidSchema,
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: emailSchema,
  phone: phoneSchema.optional(),
  message: z
    .string()
    .min(10, "Message must be at least 10 characters")
    .max(1000, "Message cannot exceed 1000 characters"),
});

// ML Analysis validators
export const imageAnalysisRequestSchema = z.object({
  listingId: uuidSchema,
  imageUrls: z
    .array(z.string().url())
    .min(1, "At least one image URL is required"),
  listingType: z.nativeEnum(ListingType),
  features: z.record(z.string()).optional(),
});

export const imageAnalysisResultSchema = z.object({
  score: z.number().min(0).max(1),
  label: z.nativeEnum(QualityLabel),
  confidence: z.number().min(0).max(1),
  flags: z.array(z.string()),
  suggestions: z.array(z.string()),
  metadata: z.object({
    imageCount: z.number().int().min(0),
    averageImageQuality: z.number().min(0).max(1),
    structuralElements: z.array(z.string()),
    safetyFeatures: z.array(z.string()),
    detectedIssues: z.array(z.string()),
  }),
});

// Pagination validators
export const paginationSchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
});

// Admin validators
export const adminStatsSchema = z.object({
  startDate: z.date().optional(),
  endDate: z.date().optional(),
  groupBy: z.enum(["day", "week", "month", "year"]).default("month"),
});

// Webhook validators
export const webhookEventSchema = z.object({
  id: z.string(),
  type: z.string(),
  data: z.record(z.any()),
  timestamp: z.number(),
  signature: z.string(),
});

// File validation helpers
export const validateImageFile = (file: File): boolean => {
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
  const maxSize = 10 * 1024 * 1024; // 10MB

  return allowedTypes.includes(file.type) && file.size <= maxSize;
};

export const validateImageUrl = (url: string): boolean => {
  try {
    const urlObj = new URL(url);
    return urlObj.protocol === "https:" || urlObj.protocol === "http:";
  } catch {
    return false;
  }
};

// Custom validation functions
export const validateSouthAfricanId = (id: string): boolean => {
  // Basic South African ID validation (13 digits)
  const idRegex = /^[0-9]{13}$/;
  return idRegex.test(id);
};

export const validateCoordinatesInSouthAfrica = (
  lat: number,
  lng: number,
): boolean => {
  // Rough bounds for South Africa
  return lat >= -35 && lat <= -22 && lng >= 16 && lng <= 33;
};

// Export all schemas for easy access
export const schemas = {
  // Auth
  login: loginSchema,
  register: registerSchema,
  changePassword: changePasswordSchema,

  // User/Landlord
  updateUser: updateUserSchema,
  updateLandlord: updateLandlordSchema,

  // Listings
  createListing: createListingSchema,
  updateListing: updateListingSchema,
  listingFilters: listingFiltersSchema,
  searchParams: searchParamsSchema,

  // Photos
  photoUpload: photoUploadSchema,
  updatePhotoOrder: updatePhotoOrderSchema,

  // Subscriptions
  createSubscription: createSubscriptionSchema,

  // Payments
  paymentIntent: paymentIntentSchema,

  // Reviews
  createReview: createReviewSchema,

  // Inquiries
  createInquiry: createInquirySchema,

  // ML Analysis
  imageAnalysisRequest: imageAnalysisRequestSchema,
  imageAnalysisResult: imageAnalysisResultSchema,

  // Common
  pagination: paginationSchema,
  coordinates: coordinatesSchema,

  // Admin
  adminStats: adminStatsSchema,

  // Webhooks
  webhookEvent: webhookEventSchema,
};
