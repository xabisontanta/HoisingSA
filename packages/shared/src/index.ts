// Export all types
export * from './types';

// Export all validators
export * from './validators';

// Export all utilities
export * from './utils';

// Re-export commonly used items for convenience
export {
  // Types
  type User,
  type Landlord,
  type Listing,
  type ListingPhoto,
  type ListingFeature,
  type Subscription,
  type Payment,
  type MlInspection,
  type Review,
  type Inquiry,
  type ApiResponse,
  type PaginatedResponse,
  type ListingFilters,
  type SearchParams,
  type AuthTokens,
  type AuthUser,
  type CreateListingData,
  type UpdateListingData,
  type PaymentIntent,
  type SubscriptionCheckout,
  type ImageAnalysisRequest,
  type ImageAnalysisResult,
  type DashboardStats,
  type PlatformStats,
  
  // Enums
  UserRole,
  ListingType,
  ListingStatus,
  SubscriptionPlan,
  SubscriptionStatus,
  BillingCycle,
  PaymentProvider,
  PaymentStatus,
  QualityLabel,
  InspectionStatus,
  ReviewStatus,
  InquiryStatus,
} from './types';

export {
  // Validation schemas
  schemas,
  emailSchema,
  phoneSchema,
  passwordSchema,
  uuidSchema,
  loginSchema,
  registerSchema,
  createListingSchema,
  updateListingSchema,
  listingFiltersSchema,
  searchParamsSchema,
  createSubscriptionSchema,
  createReviewSchema,
  createInquirySchema,
  
  // Validation functions
  validateImageFile,
  validateImageUrl,
  validateSouthAfricanId,
  validateCoordinatesInSouthAfrica,
} from './validators';

export {
  // Date utilities
  formatDate,
  formatDateTime,
  formatRelativeTime,
  addDays,
  isDateExpired,
  
  // Currency utilities
  formatCurrency,
  formatNumber,
  
  // String utilities
  slugify,
  truncateText,
  capitalizeFirst,
  capitalizeWords,
  
  // Array utilities
  chunk,
  unique,
  groupBy,
  
  // Object utilities
  omit,
  pick,
  isEmpty,
  
  // Geolocation utilities
  calculateDistance,
  isWithinRadius,
  
  // Listing utilities
  getListingTypeLabel,
  getListingTypeIcon,
  
  // Subscription utilities
  getSubscriptionPlanLabel,
  getBillingCycleLabel,
  calculateSubscriptionPrice,
  
  // Validation utilities
  isValidEmail,
  isValidSouthAfricanPhone,
  isValidUrl,
  
  // File utilities
  formatFileSize,
  getFileExtension,
  isImageFile,
  
  // Color utilities
  generateAvatarColor,
  
  // Rating utilities
  formatRating,
  getRatingStars,
  
  // Search utilities
  highlightSearchTerm,
  createSearchQuery,
  
  // Error utilities
  getErrorMessage,
  isNetworkError,
  
  // Function utilities
  debounce,
  throttle,
  
  // Storage utilities
  safeLocalStorage,
  
  // Constants
  SOUTH_AFRICAN_PROVINCES,
  MAJOR_SA_CITIES,
  DEFAULT_COORDINATES,
} from './utils';
