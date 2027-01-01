import { z } from 'zod';

export type UserRole = 'buyer' | 'seller' | 'admin';
export type ProductStatus = 'pending' | 'approved' | 'rejected' | 'archived';
export type SellerApplicationStatus = 'pending' | 'approved' | 'rejected';
export type OrderPaymentStatus = 'pending' | 'paid' | 'failed' | 'cancelled';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  isBlocked: boolean;
  isVerifiedSeller: boolean;
  storeName?: string | null;
  storeBio?: string | null;
  wishlist?: string[];
  createdAt: string;
  updatedAt?: string;
}

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconName: string;
  productCount: number;
}

export interface DigitalFileMeta {
  originalName: string;
  fileType: string;
  fileSizeBytes: number;
  mimeType: string;
}

export interface ProductSellerSummary {
  id: string;
  name: string;
  image?: string | null;
  storeName?: string | null;
  storeBio?: string | null;
  isVerifiedSeller: boolean;
  publishedCount?: number;
}

export interface ProductDTO {
  id: string;
  sellerId: string;
  seller?: ProductSellerSummary;
  title: string;
  slug: string;
  categorySlug: string;
  categoryName: string;
  shortDescription: string;
  fullDescription: string;
  thumbnailUrl: string;
  previewImages: string[];
  fileType: string;
  fileSize: string;
  digitalFile?: DigitalFileMeta;
  regularPrice: number;
  discountPrice?: number | null;
  effectivePrice: number;
  tags: string[];
  status: ProductStatus;
  rejectionReason?: string | null;
  totalSales: number;
  averageRating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewDTO {
  id: string;
  productId: string;
  productTitle?: string;
  productSlug?: string;
  productThumbnail?: string;
  buyerId: string;
  buyerName: string;
  buyerImage?: string | null;
  orderId?: string;
  rating: number;
  comment: string;
  isRemoved: boolean;
  moderationReason?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SellerApplicationDTO {
  id: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  userImage?: string | null;
  storeName: string;
  storeDescription: string;
  portfolioUrl?: string | null;
  specialties: string[];
  experienceYears?: number;
  status: SellerApplicationStatus;
  adminNote?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItemDTO {
  productId: string;
  productSlug?: string;
  sellerId: string;
  title: string;
  thumbnailUrl: string;
  fileType: string;
  fileSize: string;
  unitPrice: number;
  commissionAmount: number;
  sellerNetAmount: number;
  downloadedAt?: string | null;
}

export interface OrderDTO {
  id: string;
  orderNumber: string;
  buyerId: string;
  buyerName?: string;
  buyerEmail: string;
  items: OrderItemDTO[];
  couponCode?: string | null;
  discountAmount: number;
  subtotal: number;
  totalAmount: number;
  paymentStatus: OrderPaymentStatus;
  stripeSessionId?: string | null;
  transactionId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentDTO {
  id: string;
  transactionId: string;
  orderId: string;
  orderNumber?: string;
  buyerId: string;
  buyerName?: string;
  buyerEmail?: string;
  gateway: 'stripe';
  amount: number;
  currency: string;
  status: 'pending' | 'succeeded' | 'failed' | 'cancelled';
  validatedAt?: string | null;
  createdAt: string;
}

export interface CouponDTO {
  id: string;
  code: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minOrderAmount: number;
  maxUses?: number | null;
  usedCount: number;
  expiresAt?: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
}

export interface AIRecommendationItem {
  product: ProductDTO;
  matchReason: string;
  fitScoreLabel: string;
}

export interface AIRecommendationResponse {
  query: string;
  summary: string;
  recommendations: AIRecommendationItem[];
}

// ============================================================
// Shared Zod Validation Schemas
// ============================================================

export const passwordSchema = z
  .string()
  .min(6, 'Password must be at least 6 characters')
  .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
  .regex(/[a-z]/, 'Password must include at least one lowercase letter');

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Enter a valid email address'),
  image: z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .refine(
      (val) =>
        !val ||
        val.startsWith('https://') ||
        val.startsWith('http://') ||
        val.startsWith('/'),
      'Profile photo must be a valid URL'
    ),
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const sellerApplicationSchema = z.object({
  storeName: z.string().trim().min(3, 'Store name must be at least 3 characters').max(80),
  storeDescription: z
    .string()
    .trim()
    .min(20, 'Tell buyers about your catalog in at least 20 characters')
    .max(1000),
  portfolioUrl: z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .refine(
      (val) => !val || val.startsWith('https://') || val.startsWith('http://'),
      'Portfolio URL must start with http:// or https://'
    ),
  specialties: z.array(z.string().trim().min(1)).min(1, 'Select at least one specialty'),
  experienceYears: z.coerce.number().min(0).max(50).optional(),
});

export const productFormSchema = z
  .object({
    title: z.string().trim().min(3, 'Product name must be at least 3 characters').max(120),
    categorySlug: z.string().trim().min(1, 'Category is required'),
    shortDescription: z.string().trim().min(12, 'Short description must be at least 12 characters').max(220),
    fullDescription: z.string().trim().min(30, 'Full description must be at least 30 characters').max(6000),
    thumbnailUrl: z.string().trim().min(1, 'Thumbnail image is required'),
    previewImages: z.array(z.string().trim()).max(6).default([]),
    regularPrice: z.coerce.number().min(1, 'Regular price must be at least $1').max(9999),
    discountPrice: z
      .union([z.coerce.number().min(0).max(9999), z.literal(''), z.null(), z.undefined()])
      .transform((v) => (v === '' || v === undefined || v === null ? null : Number(v))),
    tags: z.array(z.string().trim().min(1)).min(1, 'Add at least one tag').max(10),
    fileType: z.string().trim().min(1, 'File type is required').max(40),
    fileSize: z.string().trim().min(1, 'File size is required').max(30),
  })
  .refine(
    (data) => data.discountPrice === null || data.discountPrice < data.regularPrice,
    {
      message: 'Discount price must be lower than regular price',
      path: ['discountPrice'],
    }
  );

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(8, 'Review must be at least 8 characters').max(1500),
});

export const couponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3, 'Code must be at least 3 characters')
    .max(24)
    .regex(/^[A-Za-z0-9_-]+$/, 'Only letters, numbers, dashes, and underscores allowed'),
  discountType: z.enum(['percent', 'fixed']),
  discountValue: z.coerce.number().positive('Discount value must be greater than 0'),
  minOrderAmount: z.coerce.number().min(0).default(0),
  maxUses: z
    .union([z.coerce.number().int().positive(), z.literal(''), z.null(), z.undefined()])
    .transform((v) => (v === '' || v === undefined || v === null ? null : Number(v))),
  expiresAt: z.string().optional().nullable(),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(80),
  email: z.string().trim().email('Valid email is required'),
  subject: z.string().trim().min(4, 'Subject is required').max(140),
  message: z.string().trim().min(15, 'Please share at least 15 characters').max(3000),
});
