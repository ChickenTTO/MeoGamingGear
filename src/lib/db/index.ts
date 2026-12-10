import fs from "node:fs";
import path from "node:path";
import { buildFullSeedSnapshot } from "../seed-data";
import type {
  ProductRecord,
  StorefrontPayload,
  SystemRuntimeInfo,
} from "../types";
import { localStore } from "./local-store";
import { postgresStore } from "./postgres-store";

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim());
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
}

export function isVercelReadOnlyRuntime(): boolean {
  return Boolean(process.env.VERCEL === "1" || process.env.VERCEL === "true");
}

export function getSystemRuntimeInfo(): SystemRuntimeInfo {
  const hasDatabaseUrl = isDatabaseConfigured();
  const hasCloudinary = isCloudinaryConfigured();
  const isProduction = process.env.NODE_ENV === "production";

  return {
    databaseMode: hasDatabaseUrl
      ? "neon-postgres"
      : isVercelReadOnlyRuntime()
        ? "readonly-fallback"
        : "local-json",
    storageMode: hasCloudinary
      ? "cloudinary"
      : isVercelReadOnlyRuntime()
        ? "unconfigured-production"
        : "local-uploads",
    hasDatabaseUrl,
    hasCloudinary,
    isProduction,
  };
}

export function getStore() {
  if (isDatabaseConfigured()) {
    return postgresStore;
  }
  return localStore;
}

export function checkImageAvailability(
  products: ProductRecord[]
): Record<string, boolean> {
  const publicDir = path.join(process.cwd(), "public");
  const availability: Record<string, boolean> = {};

  for (const product of products) {
    const img = (product.image || "").trim();
    if (!img) {
      availability[product.id] = false;
      continue;
    }
    if (img.startsWith("http://") || img.startsWith("https://")) {
      availability[product.id] = true;
      continue;
    }
    const relativePath = img.replace(/^\/+/, "");
    const fullPath = path.join(publicDir, relativePath);
    availability[product.id] = fs.existsSync(fullPath);
  }

  return availability;
}

export async function getStorefrontPayload(): Promise<StorefrontPayload> {
  try {
    // On Vercel production without DATABASE_URL, avoid writing to read-only filesystem
    if (!isDatabaseConfigured() && isVercelReadOnlyRuntime()) {
      const seed = buildFullSeedSnapshot();
      const visibleCategories = seed.categories.filter((c) => c.isVisible);
      const visibleProducts = seed.products.filter((p) => p.isVisible);
      return {
        settings: seed.settings,
        categories: visibleCategories,
        products: visibleProducts,
        highlightSlides: seed.highlightSlides.filter((s) => s.isVisible),
        drivers: seed.drivers.filter((d) => d.isVisible),
        imageAvailability: checkImageAvailability(visibleProducts),
      };
    }

    const store = getStore();
    const data = await store.getAllData();
    const visibleCategories = data.categories.filter((c) => c.isVisible);
    const visibleProducts = data.products.filter((p) => p.isVisible);
    const visibleProductIds = new Set(visibleProducts.map((p) => p.id));
    const visibleHighlights = data.highlightSlides.filter(
      (s) => s.isVisible && visibleProductIds.has(s.productId)
    );
    const visibleDrivers = data.drivers.filter((d) => d.isVisible);

    return {
      settings: data.settings,
      categories: visibleCategories,
      products: visibleProducts,
      highlightSlides: visibleHighlights,
      drivers: visibleDrivers,
      imageAvailability: checkImageAvailability(visibleProducts),
    };
  } catch (error) {
    console.error("[Storefront] Falling back to static seed data:", error);
    const seed = buildFullSeedSnapshot();
    const visibleProducts = seed.products.filter((p) => p.isVisible);
    return {
      settings: seed.settings,
      categories: seed.categories.filter((c) => c.isVisible),
      products: visibleProducts,
      highlightSlides: seed.highlightSlides.filter((s) => s.isVisible),
      drivers: seed.drivers.filter((d) => d.isVisible),
      imageAvailability: checkImageAvailability(visibleProducts),
    };
  }
}
