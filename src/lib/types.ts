import type { HardwareSilhouetteType } from "@/data/products";
import type {
  DriverActionLink,
  DriverFilterTab,
  DriverKind,
} from "@/data/drivers";

export type { HardwareSilhouetteType, DriverActionLink, DriverFilterTab, DriverKind };

export type StockStatus = "in_stock" | "pre_order" | "out_of_stock";
export type ProductStatusTone = "copper" | "ash";
export type ClickChannel = "shopee" | "tiktok" | "zalo" | "facebook";

export interface CategoryRecord {
  id: string;
  label: string;
  sortOrder: number;
  isVisible: boolean;
}

export interface ProductRecord {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  categoryLabel: string;
  statusLabel: string;
  statusTone: ProductStatusTone;
  isFlagship: boolean;
  priceDisplay: string;
  originalPriceDisplay: string;
  stockQuantity: number;
  stockStatus: StockStatus;
  isVisible: boolean;
  sortOrder: number;
  shortSummary: string;
  modalDescription: string;
  highlights: string[];
  image: string;
  galleryImages: string[];
  silhouette: HardwareSilhouetteType;
  shopeeUrl: string;
  tiktokUrl: string;
  zaloUrl: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface HighlightSlideRecord {
  id: string;
  productId: string;
  eyebrow: string;
  description: string;
  sortOrder: number;
  isVisible: boolean;
}

export interface DriverRecord {
  id: string;
  kicker: string;
  title: string;
  brand: string;
  description: string;
  fileMeta: string;
  productIds: string[];
  compatibleModels: string[];
  tabs: DriverFilterTab[];
  isFeaturedProductDriver: boolean;
  primaryAction: DriverActionLink;
  secondaryAction: DriverActionLink | null;
  searchKeywords: string[];
  sortOrder: number;
  isVisible: boolean;
}

export interface SiteSettingsRecord {
  name: string;
  slogan: string;
  heroStatement: string;
  heroSubtitle: string;
  heroProductId: string;
  heroPriceLabel: string;
  shopDescription: string;
  logoPath: string;
  address: string;
  hotlineDisplay: string;
  email: string;
  shopeeUrl: string;
  shopeeHandle: string;
  tiktokUrl: string;
  tiktokHandle: string;
  facebookUrl: string;
  facebookHandle: string;
  zaloUrl: string;
  driveRootUrl: string;
  showStockCount: boolean;
  videoSectionVisible: boolean;
  videoSectionUrl: string;
  videoSectionKicker: string;
  videoSectionTitle: string;
  videoSectionDescription: string;
  videoSectionHighlights: string[];
  videoSectionCtaLabel: string;
  videoSectionCtaUrl: string;
  updatedAt?: string;
}

export interface ClickEventRecord {
  id: string;
  productId: string | null;
  productName: string | null;
  channel: ClickChannel;
  source: string;
  createdAt: string;
}

export interface DailyClickStat {
  date: string; // YYYY-MM-DD
  label: string; // DD/MM
  shopee: number;
  tiktok: number;
  zalo: number;
  facebook: number;
  total: number;
}

export interface ProductClickStat {
  productId: string;
  productName: string;
  shopee: number;
  tiktok: number;
  zalo: number;
  facebook: number;
  total: number;
}

export interface AnalyticsSummary {
  rangeDays: number; // 7, 30, or 0 for all
  totals: {
    all: number;
    shopee: number;
    tiktok: number;
    zalo: number;
    facebook: number;
  };
  daily: DailyClickStat[];
  topProducts: ProductClickStat[];
  recentEvents: ClickEventRecord[];
}

export interface AdminUserRecord {
  id: string;
  username: string;
  passwordHash: string;
  updatedAt: string;
}

export interface SystemRuntimeInfo {
  databaseMode: "neon-postgres" | "local-json" | "readonly-fallback";
  storageMode: "cloudinary" | "local-uploads" | "unconfigured-production";
  hasDatabaseUrl: boolean;
  hasCloudinary: boolean;
  isProduction: boolean;
}

export interface StorefrontPayload {
  settings: SiteSettingsRecord;
  categories: CategoryRecord[];
  products: ProductRecord[];
  highlightSlides: HighlightSlideRecord[];
  drivers: DriverRecord[];
  imageAvailability: Record<string, boolean>;
}

export interface AdminBootstrapPayload {
  adminUsername: string;
  settings: SiteSettingsRecord;
  categories: CategoryRecord[];
  products: ProductRecord[];
  highlightSlides: HighlightSlideRecord[];
  drivers: DriverRecord[];
  analytics: AnalyticsSummary;
  system: SystemRuntimeInfo;
}

export function slugifyVietnamese(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/**
 * Formats a pure digit string like "1800000" into "1.800.000₫".
 * Leaves ranges like "700.000₫ – 800.000₫" or custom strings untouched.
 */
export function normalizeVndPriceDisplay(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  const pureDigits = trimmed.replace(/[.,\s₫đ]/gi, "");
  if (/^\d+$/.test(pureDigits) && !/[–\-~]/.test(trimmed)) {
    const num = Number.parseInt(pureDigits, 10);
    if (Number.isFinite(num) && num > 0) {
      return `${num.toLocaleString("vi-VN")}₫`;
    }
  }
  return trimmed;
}

/**
 * Extracts a single numeric price in VND if the price string represents a single amount
 * (not a price range like "700.000₫ – 800.000₫").
 */
export function parseSingleVndAmount(priceDisplay: string): number | null {
  const trimmed = priceDisplay.trim();
  if (!trimmed || /[–\-~]/.test(trimmed)) return null;
  const digits = trimmed.replace(/[^\d]/g, "");
  if (!digits) return null;
  const num = Number.parseInt(digits, 10);
  return Number.isFinite(num) && num > 0 ? num : null;
}

export function computeDiscountPercent(
  priceDisplay: string,
  originalPriceDisplay?: string | null
): number | null {
  if (!originalPriceDisplay) return null;
  const current = parseSingleVndAmount(priceDisplay);
  const original = parseSingleVndAmount(originalPriceDisplay);
  if (!current || !original || original <= current) return null;
  const pct = Math.round(((original - current) / original) * 100);
  return pct >= 1 && pct <= 99 ? pct : null;
}

export function isProductOutOfStock(
  product: Pick<ProductRecord, "stockStatus" | "stockQuantity">
): boolean {
  return (
    product.stockStatus === "out_of_stock" ||
    (product.stockStatus === "in_stock" && product.stockQuantity <= 0)
  );
}

export function getEffectiveChannelUrl(
  productUrl: string | undefined | null,
  fallbackShopUrl: string
): string {
  const clean = (productUrl ?? "").trim();
  return clean || fallbackShopUrl;
}

export function formatPhoneToTelHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  return `tel:${digits || "0386156266"}`;
}
