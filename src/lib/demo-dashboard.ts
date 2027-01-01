import { demoProducts } from "./demo";
import type { OrderDTO } from "./types";

export const demoOrders: OrderDTO[] = [
  {
    id: "demo-order-1",
    orderNumber: "PM-DEMO-1001",
    buyerId: "demo-buyer",
    buyerName: "Demo Buyer",
    buyerEmail: "buyer@demo.pixelmart.local",
    items: demoProducts.slice(0, 2).map((p) => ({
      productId: p.id,
      productSlug: p.slug,
      sellerId: p.sellerId,
      title: p.title,
      thumbnailUrl: p.thumbnailUrl,
      fileType: p.fileType,
      fileSize: p.fileSize,
      unitPrice: p.effectivePrice,
      commissionAmount: Math.round(p.effectivePrice * 10) / 100,
      sellerNetAmount: Math.round(p.effectivePrice * 90) / 100,
    })),
    discountAmount: 20,
    subtotal: 138,
    totalAmount: 118,
    paymentStatus: "paid",
    transactionId: "demo-transaction",
    createdAt: "2026-12-20T00:00:00.000Z",
    updatedAt: "2026-12-20T00:00:00.000Z",
  },
];

export const demoOverviewBuyer = {
  stats: { totalPurchases: 1, totalSpent: 118, downloadableProducts: 2, totalReviews: 0, wishlistCount: 1 },
  recentPurchases: demoOrders,
  recentDownloads: demoOrders[0].items.map((item) => ({
    orderNumber: demoOrders[0].orderNumber,
    productId: item.productId,
    productSlug: item.productSlug,
    title: item.title,
    thumbnailUrl: item.thumbnailUrl,
    fileType: item.fileType,
    fileSize: item.fileSize,
    downloadedAt: "2026-12-21T00:00:00.000Z",
  })),
};

const months = ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan"];

export const demoOverviewSeller = {
  stats: {
    totalProducts: 6,
    approvedProducts: 5,
    pendingProducts: 1,
    rejectedProducts: 0,
    totalSales: 1280,
    grossRevenue: 8420,
    platformCommission: 842,
    estimatedEarnings: 7578,
    averageRating: 4.8,
  },
  monthlyChart: months.map((month, i) => ({ month, sales: 80 + i * 35, gross: 900 + i * 320, earnings: 810 + i * 288 })),
  bestSellingProducts: demoProducts.slice(0, 3),
};

export const demoOverviewAdmin = {
  stats: {
    totalUsers: 248,
    totalSellers: 36,
    totalBuyers: 211,
    totalAdmins: 1,
    totalProducts: 164,
    pendingProductApprovals: 7,
    pendingSellerApplications: 3,
    pendingApprovals: 10,
    totalOrders: 932,
    paidOrders: 901,
    verifiedGrossRevenue: 48620,
  },
  monthlyRevenueChart: months.map((month, i) => ({ month, orders: 90 + i * 28, revenue: 4200 + i * 1150 })),
  userRegistrationsChart: months.map((month, i) => ({ month, registrations: 22 + i * 9 })),
  categoryDistribution: [
    { name: "UI Kits", count: 48, sales: 620 },
    { name: "Templates", count: 39, sales: 410 },
    { name: "Design Systems", count: 27, sales: 355 },
    { name: "Icons & 3D", count: 31, sales: 298 },
    { name: "Code Starters", count: 19, sales: 244 },
  ],
};
