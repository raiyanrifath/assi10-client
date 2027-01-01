import type { CategoryDTO, ProductDTO, ReviewDTO, UserProfile, UserRole } from "./types";

const img = (name: string) => `/images/${name}`;

export const demoCategories: CategoryDTO[] = [
  { id: "c1", name: "UI Kits", slug: "ui-kits", description: "Interface kits and component libraries", iconName: "layout", productCount: 2 },
  { id: "c2", name: "Design Systems", slug: "design-systems", description: "Tokens, components and guidelines", iconName: "palette", productCount: 1 },
  { id: "c3", name: "Templates", slug: "templates", description: "Website and landing templates", iconName: "globe", productCount: 1 },
  { id: "c4", name: "Icons & 3D", slug: "icons-3d", description: "Icon packs and 3D assets", iconName: "box", productCount: 1 },
  { id: "c5", name: "Code Starters", slug: "code-starters", description: "Developer starter packages", iconName: "code", productCount: 1 },
];

function product(partial: Partial<ProductDTO> & Pick<ProductDTO, "id" | "title" | "slug" | "thumbnailUrl" | "regularPrice">): ProductDTO {
  const discount = partial.discountPrice ?? null;
  return {
    sellerId: "s1",
    seller: { id: "s1", name: "Demo Creator", storeName: "Pixel Studio", isVerifiedSeller: true, publishedCount: 6 },
    categorySlug: "ui-kits",
    categoryName: "UI Kits",
    shortDescription: "Sample product shown only in demo preview mode.",
    fullDescription: "This is labelled sample data for local design preview. In production every product, price and review comes from the PixelMart server and MongoDB.",
    previewImages: [partial.thumbnailUrl],
    fileType: "ZIP",
    fileSize: "48 MB",
    discountPrice: discount,
    effectivePrice: discount ?? partial.regularPrice,
    tags: ["ui", "figma", "react"],
    status: "approved",
    totalSales: 120,
    averageRating: 4.8,
    reviewCount: 24,
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-20T00:00:00.000Z",
    ...partial,
  };
}

export const demoProducts: ProductDTO[] = [
  product({ id: "p1", title: "SaaS Dashboard UI Kit", slug: "saas-dashboard-ui-kit", thumbnailUrl: img("product_saas_uikit_1797525489341.jpg"), regularPrice: 79, discountPrice: 59, totalSales: 342 }),
  product({ id: "p2", title: "Design System Pro", slug: "design-system-pro", thumbnailUrl: img("product_design_system_1797525491755.jpg"), regularPrice: 129, categorySlug: "design-systems", categoryName: "Design Systems", totalSales: 268 }),
  product({ id: "p3", title: "Framer Portfolio Template", slug: "framer-portfolio-template", thumbnailUrl: img("product_framer_template_1797525491485.jpg"), regularPrice: 49, discountPrice: 39, categorySlug: "templates", categoryName: "Templates", fileType: "Figma", totalSales: 191 }),
  product({ id: "p4", title: "3D Icon Pack — 240 Assets", slug: "3d-icon-pack", thumbnailUrl: img("product_3d_icon_pack_1797525491021.jpg"), regularPrice: 39, categorySlug: "icons-3d", categoryName: "Icons & 3D", fileType: "PNG", totalSales: 154 }),
  product({ id: "p5", title: "Next.js Code Starter", slug: "nextjs-code-starter", thumbnailUrl: img("product_code_starter_1797525492438.jpg"), regularPrice: 99, discountPrice: 74, categorySlug: "code-starters", categoryName: "Code Starters", totalSales: 227 }),
  product({ id: "p6", title: "Marketplace Hero Showcase Pack", slug: "marketplace-hero-showcase", thumbnailUrl: img("hero_marketplace_showcase_1797525489014.jpg"), regularPrice: 59, totalSales: 98 }),
];

export const demoReviews: ReviewDTO[] = demoProducts.slice(0, 4).map((p, i) => ({
  id: `r${i + 1}`,
  productId: p.id,
  productTitle: p.title,
  productSlug: p.slug,
  productThumbnail: p.thumbnailUrl,
  buyerId: `b${i + 1}`,
  buyerName: ["Sample Buyer A", "Sample Buyer B", "Sample Buyer C", "Sample Buyer D"][i],
  rating: 5 - (i % 2),
  comment: "Sample review shown only in demo preview mode.",
  isRemoved: false,
  createdAt: "2026-12-15T00:00:00.000Z",
  updatedAt: "2026-12-15T00:00:00.000Z",
}));

export const demoCreators = [
  { id: "s1", name: "Demo Creator", image: null, storeName: "Pixel Studio", storeBio: "Sample creator for demo preview.", isVerifiedSeller: true, publishedCount: 6, totalSales: 1280, averageRating: 4.9 },
  { id: "s2", name: "Sample Designer", image: null, storeName: "Studio North", storeBio: "Sample creator for demo preview.", isVerifiedSeller: true, publishedCount: 4, totalSales: 640, averageRating: 4.7 },
  { id: "s3", name: "Preview Maker", image: null, storeName: "Asset Lab", storeBio: "Sample creator for demo preview.", isVerifiedSeller: false, publishedCount: 3, totalSales: 210, averageRating: 4.6 },
];

export function demoUser(role: UserRole): UserProfile {
  return {
    id: `demo-${role}`,
    name: `Demo ${role[0].toUpperCase()}${role.slice(1)}`,
    email: `${role}@demo.pixelmart.local`,
    image: null,
    role,
    isBlocked: false,
    isVerifiedSeller: role === "seller",
    storeName: role === "seller" ? "Pixel Studio" : null,
    wishlist: ["p2"],
    createdAt: "2026-11-01T00:00:00.000Z",
  };
}

export const demoHome = {
  featuredProducts: demoProducts,
  trendingProducts: [...demoProducts].sort((a, b) => b.totalSales - a.totalSales).slice(0, 4),
  recentProducts: [...demoProducts].reverse().slice(0, 4),
  featuredCreators: demoCreators,
  reviews: demoReviews,
  categories: demoCategories,
  stats: { totalProducts: demoProducts.length, totalSales: 1280, averageRating: 4.8, totalCreators: demoCreators.length },
};
