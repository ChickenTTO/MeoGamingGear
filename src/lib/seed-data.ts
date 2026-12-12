import bcrypt from "bcryptjs";
import {
  BRAND_INFO,
  CATEGORIES,
  FLAGSHIP_HERO,
  HIGHLIGHT_SLIDES,
  PRODUCTS,
} from "@/data/products";
import { DRIVE_ROOT_URL, DRIVER_ENTRIES } from "@/data/drivers";
import type {
  AdminUserRecord,
  CategoryRecord,
  ClickEventRecord,
  DriverRecord,
  HighlightSlideRecord,
  ProductRecord,
  SiteSettingsRecord,
} from "./types";

export interface LocalDbSnapshot {
  version: number;
  adminUsers: AdminUserRecord[];
  settings: SiteSettingsRecord;
  categories: CategoryRecord[];
  products: ProductRecord[];
  highlightSlides: HighlightSlideRecord[];
  drivers: DriverRecord[];
  clickEvents: ClickEventRecord[];
}

export function getDefaultAdminCredentials() {
  return {
    username: (process.env.ADMIN_DEFAULT_USERNAME || "Admin").trim(),
    password: process.env.ADMIN_DEFAULT_PASSWORD || "Hgg@123@#",
  };
}

export function buildSeedSettings(): SiteSettingsRecord {
  return {
    name: BRAND_INFO.name,
    slogan: BRAND_INFO.slogan,
    heroStatement: FLAGSHIP_HERO.displayStatement,
    heroSubtitle: FLAGSHIP_HERO.subtitle,
    heroProductId: FLAGSHIP_HERO.productId,
    heroPriceLabel: FLAGSHIP_HERO.priceLabel,
    shopDescription: BRAND_INFO.shopDescription,
    logoPath: BRAND_INFO.logoPath,
    address: BRAND_INFO.address,
    hotlineDisplay: BRAND_INFO.hotlineDisplay,
    email: BRAND_INFO.email,
    shopeeUrl: BRAND_INFO.channels.shopee,
    shopeeHandle: "shope.ee/2L5zk6Dswj",
    tiktokUrl: BRAND_INFO.channels.tiktok,
    tiktokHandle: "@meogaminggear",
    facebookUrl: BRAND_INFO.channels.facebook,
    facebookHandle: "meogaminggear96",
    zaloUrl: BRAND_INFO.channels.zalo,
    driveRootUrl: DRIVE_ROOT_URL,
    showStockCount: true,
    videoSectionVisible: true,
    videoSectionUrl: "/videos/showcase-demo.mp4",
    videoSectionKicker: "VIDEO GIỚI THIỆU",
    videoSectionTitle: "Trải nghiệm thực tế cùng Mèo Gaming Gear.",
    videoSectionDescription:
      "Mỗi sản phẩm tại Mèo Gaming Gear đều được kiểm tra kỹ cảm giác gõ, độ phản hồi và độ hoàn thiện trước khi giao đến tay anh em game thủ.\n\nTừ bàn phím cơ, bàn phím Hall Effect Rapid Trigger cho đến chuột gaming siêu nhẹ — tất cả đều có sẵn để trải nghiệm và hỗ trợ tư vấn, cài đặt tận tâm.",
    videoSectionHighlights: [
      "Trải nghiệm thực tế cảm giác gõ & độ phản hồi",
      "Kiểm tra kỹ ngoại quan & chức năng trước khi giao",
      "Tư vấn chọn gear chuẩn nhu cầu, hỗ trợ Driver trọn đời",
    ],
    videoSectionCtaLabel: "Khám phá sản phẩm",
    videoSectionCtaUrl: "#san-pham",
    updatedAt: new Date().toISOString(),
  };
}

export function buildSeedCategories(): CategoryRecord[] {
  return CATEGORIES.filter((cat) => cat.id !== "all").map((cat, idx) => ({
    id: cat.id,
    label: cat.label,
    sortOrder: idx,
    isVisible: true,
  }));
}

export function buildSeedProducts(): ProductRecord[] {
  const now = new Date().toISOString();
  return PRODUCTS.map((p, idx) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    categoryId: p.categoryId,
    categoryLabel: p.categoryLabel,
    statusLabel: p.statusLabel,
    statusTone: p.statusTone,
    isFlagship: Boolean(p.isFlagship),
    priceDisplay: p.priceDisplay,
    originalPriceDisplay: "",
    stockQuantity: p.isFlagship ? 8 : 10,
    stockStatus: "in_stock",
    isVisible: true,
    sortOrder: idx,
    shortSummary: p.shortSummary,
    modalDescription: p.modalDescription,
    highlights: [...p.highlights],
    image: p.image,
    galleryImages: [],
    silhouette: p.silhouette,
    shopeeUrl: p.shopeeUrl,
    tiktokUrl: p.tiktokUrl,
    zaloUrl: p.zaloUrl,
    createdAt: now,
    updatedAt: now,
  }));
}

export function buildSeedHighlightSlides(): HighlightSlideRecord[] {
  return HIGHLIGHT_SLIDES.map((s, idx) => ({
    id: `slide-${s.productId}`,
    productId: s.productId,
    eyebrow: s.eyebrow,
    description: s.description,
    sortOrder: idx,
    isVisible: true,
  }));
}

export function buildSeedDrivers(): DriverRecord[] {
  return DRIVER_ENTRIES.map((d, idx) => ({
    id: d.id,
    kicker: d.kicker,
    title: d.title,
    brand: d.brand,
    description: d.description,
    fileMeta: d.fileMeta,
    productIds: [...d.productIds],
    compatibleModels: [...d.compatibleModels],
    tabs: [...d.tabs],
    isFeaturedProductDriver: Boolean(d.isFeaturedProductDriver),
    primaryAction: { ...d.primaryAction },
    secondaryAction: d.secondaryAction ? { ...d.secondaryAction } : null,
    searchKeywords: [...d.searchKeywords],
    sortOrder: idx,
    isVisible: true,
  }));
}

export function buildSeedAdminUser(): AdminUserRecord {
  const { username, password } = getDefaultAdminCredentials();
  return {
    id: "default-admin",
    username,
    passwordHash: bcrypt.hashSync(password, 10),
    updatedAt: new Date().toISOString(),
  };
}

export function buildFullSeedSnapshot(): LocalDbSnapshot {
  return {
    version: 1,
    adminUsers: [buildSeedAdminUser()],
    settings: buildSeedSettings(),
    categories: buildSeedCategories(),
    products: buildSeedProducts(),
    highlightSlides: buildSeedHighlightSlides(),
    drivers: buildSeedDrivers(),
    clickEvents: [],
  };
}
