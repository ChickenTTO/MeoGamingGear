import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import {
  buildFullSeedSnapshot,
  buildSeedAdminUser,
  buildSeedSettings,
  type LocalDbSnapshot,
} from "../seed-data";
import type {
  AdminUserRecord,
  AnalyticsSummary,
  CategoryRecord,
  ClickChannel,
  DriverRecord,
  HighlightSlideRecord,
  ProductRecord,
  SiteSettingsRecord,
} from "../types";
import { buildAnalyticsSummary } from "./analytics-helper";

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "local-db.json");

function ensureLocalDbFile(): LocalDbSnapshot {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    const seeded = buildFullSeedSnapshot();
    fs.writeFileSync(DATA_FILE, JSON.stringify(seeded, null, 2), "utf8");
    return seeded;
  }

  try {
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as LocalDbSnapshot;
    let mutated = false;
    if (!parsed.adminUsers || parsed.adminUsers.length === 0) {
      parsed.adminUsers = [buildSeedAdminUser()];
      mutated = true;
    }
    if (
      parsed.settings &&
      (parsed.settings.videoSectionUrl === undefined ||
        parsed.settings.videoSectionVisible === undefined)
    ) {
      const defaults = buildSeedSettings();
      parsed.settings = {
        ...defaults,
        ...parsed.settings,
        videoSectionVisible:
          parsed.settings.videoSectionVisible ?? defaults.videoSectionVisible,
        videoSectionUrl:
          parsed.settings.videoSectionUrl ?? defaults.videoSectionUrl,
        videoSectionKicker:
          parsed.settings.videoSectionKicker ?? defaults.videoSectionKicker,
        videoSectionTitle:
          parsed.settings.videoSectionTitle ?? defaults.videoSectionTitle,
        videoSectionDescription:
          parsed.settings.videoSectionDescription ??
          defaults.videoSectionDescription,
        videoSectionHighlights:
          parsed.settings.videoSectionHighlights ??
          defaults.videoSectionHighlights,
        videoSectionCtaLabel:
          parsed.settings.videoSectionCtaLabel ?? defaults.videoSectionCtaLabel,
        videoSectionCtaUrl:
          parsed.settings.videoSectionCtaUrl ?? defaults.videoSectionCtaUrl,
      };
      mutated = true;
    }
    if (mutated) {
      writeLocalDbFile(parsed);
    }
    return parsed;
  } catch {
    const seeded = buildFullSeedSnapshot();
    fs.writeFileSync(DATA_FILE, JSON.stringify(seeded, null, 2), "utf8");
    return seeded;
  }
}

function writeLocalDbFile(snapshot: LocalDbSnapshot): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DATA_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(snapshot, null, 2), "utf8");
  fs.renameSync(tmpFile, DATA_FILE);
}

function enrichProductsWithCategoryLabels(
  products: ProductRecord[],
  categories: CategoryRecord[]
): ProductRecord[] {
  const catMap = new Map(categories.map((c) => [c.id, c.label]));
  return [...products]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((p) => ({
      ...p,
      categoryLabel: catMap.get(p.categoryId) ?? p.categoryLabel ?? p.categoryId,
    }));
}

export const localStore = {
  async getAdminByUsername(username: string): Promise<AdminUserRecord | null> {
    const db = ensureLocalDbFile();
    const target = username.trim().toLowerCase();
    return (
      db.adminUsers.find((u) => u.username.trim().toLowerCase() === target) ??
      null
    );
  },

  async getAdminById(id: string): Promise<AdminUserRecord | null> {
    const db = ensureLocalDbFile();
    return db.adminUsers.find((u) => u.id === id) ?? null;
  },

  async updateAdminCredentials(
    id: string,
    username: string,
    passwordHash: string
  ): Promise<AdminUserRecord> {
    const db = ensureLocalDbFile();
    const idx = db.adminUsers.findIndex((u) => u.id === id);
    const updated: AdminUserRecord = {
      id,
      username: username.trim(),
      passwordHash,
      updatedAt: new Date().toISOString(),
    };
    if (idx >= 0) db.adminUsers[idx] = updated;
    else db.adminUsers.push(updated);
    writeLocalDbFile(db);
    return updated;
  },

  async getAllData() {
    const db = ensureLocalDbFile();
    const categories = [...db.categories].sort((a, b) => a.sortOrder - b.sortOrder);
    const products = enrichProductsWithCategoryLabels(db.products, categories);
    const highlightSlides = [...db.highlightSlides].sort(
      (a, b) => a.sortOrder - b.sortOrder
    );
    const drivers = [...db.drivers].sort((a, b) => a.sortOrder - b.sortOrder);
    return {
      settings: db.settings,
      categories,
      products,
      highlightSlides,
      drivers,
    };
  },

  async createProduct(
    input: Omit<ProductRecord, "categoryLabel" | "createdAt" | "updatedAt">
  ): Promise<ProductRecord> {
    const db = ensureLocalDbFile();
    const now = new Date().toISOString();
    const cat = db.categories.find((c) => c.id === input.categoryId);
    const record: ProductRecord = {
      ...input,
      categoryLabel: cat?.label ?? input.categoryId,
      createdAt: now,
      updatedAt: now,
    };
    db.products.push(record);
    writeLocalDbFile(db);
    return record;
  },

  async updateProduct(
    id: string,
    patch: Partial<ProductRecord>
  ): Promise<ProductRecord | null> {
    const db = ensureLocalDbFile();
    const idx = db.products.findIndex((p) => p.id === id);
    if (idx < 0) return null;
    const current = db.products[idx];
    const nextCategoryId = patch.categoryId ?? current.categoryId;
    const cat = db.categories.find((c) => c.id === nextCategoryId);
    const updated: ProductRecord = {
      ...current,
      ...patch,
      id: current.id,
      categoryLabel: cat?.label ?? patch.categoryLabel ?? current.categoryLabel,
      updatedAt: new Date().toISOString(),
    };
    db.products[idx] = updated;
    writeLocalDbFile(db);
    return updated;
  },

  async deleteProduct(id: string): Promise<boolean> {
    const db = ensureLocalDbFile();
    const before = db.products.length;
    db.products = db.products.filter((p) => p.id !== id);
    db.highlightSlides = db.highlightSlides.filter((s) => s.productId !== id);
    writeLocalDbFile(db);
    return db.products.length < before;
  },

  async reorderProducts(orderedIds: string[]): Promise<void> {
    const db = ensureLocalDbFile();
    const orderMap = new Map(orderedIds.map((id, idx) => [id, idx]));
    db.products = db.products.map((p) => ({
      ...p,
      sortOrder: orderMap.has(p.id) ? orderMap.get(p.id)! : p.sortOrder + 1000,
    }));
    writeLocalDbFile(db);
  },

  async createCategory(input: CategoryRecord): Promise<CategoryRecord> {
    const db = ensureLocalDbFile();
    db.categories.push(input);
    writeLocalDbFile(db);
    return input;
  },

  async updateCategory(
    id: string,
    patch: Partial<CategoryRecord>
  ): Promise<CategoryRecord | null> {
    const db = ensureLocalDbFile();
    const idx = db.categories.findIndex((c) => c.id === id);
    if (idx < 0) return null;
    const updated: CategoryRecord = {
      ...db.categories[idx],
      ...patch,
      id: db.categories[idx].id,
    };
    db.categories[idx] = updated;
    writeLocalDbFile(db);
    return updated;
  },

  async deleteCategory(id: string): Promise<boolean> {
    const db = ensureLocalDbFile();
    const before = db.categories.length;
    db.categories = db.categories.filter((c) => c.id !== id);
    writeLocalDbFile(db);
    return db.categories.length < before;
  },

  async reorderCategories(orderedIds: string[]): Promise<void> {
    const db = ensureLocalDbFile();
    const orderMap = new Map(orderedIds.map((id, idx) => [id, idx]));
    db.categories = db.categories.map((c) => ({
      ...c,
      sortOrder: orderMap.has(c.id) ? orderMap.get(c.id)! : c.sortOrder + 1000,
    }));
    writeLocalDbFile(db);
  },

  async saveHighlightSlides(
    slides: HighlightSlideRecord[]
  ): Promise<HighlightSlideRecord[]> {
    const db = ensureLocalDbFile();
    db.highlightSlides = slides.map((s, idx) => ({
      ...s,
      sortOrder: idx,
    }));
    writeLocalDbFile(db);
    return db.highlightSlides;
  },

  async createDriver(input: DriverRecord): Promise<DriverRecord> {
    const db = ensureLocalDbFile();
    db.drivers.push(input);
    writeLocalDbFile(db);
    return input;
  },

  async updateDriver(
    id: string,
    patch: Partial<DriverRecord>
  ): Promise<DriverRecord | null> {
    const db = ensureLocalDbFile();
    const idx = db.drivers.findIndex((d) => d.id === id);
    if (idx < 0) return null;
    const updated: DriverRecord = {
      ...db.drivers[idx],
      ...patch,
      id: db.drivers[idx].id,
    };
    db.drivers[idx] = updated;
    writeLocalDbFile(db);
    return updated;
  },

  async deleteDriver(id: string): Promise<boolean> {
    const db = ensureLocalDbFile();
    const before = db.drivers.length;
    db.drivers = db.drivers.filter((d) => d.id !== id);
    writeLocalDbFile(db);
    return db.drivers.length < before;
  },

  async updateSiteSettings(
    patch: Partial<SiteSettingsRecord>
  ): Promise<SiteSettingsRecord> {
    const db = ensureLocalDbFile();
    db.settings = {
      ...db.settings,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    writeLocalDbFile(db);
    return db.settings;
  },

  async recordClickEvent(input: {
    productId: string | null;
    productName: string | null;
    channel: ClickChannel;
    source: string;
  }): Promise<void> {
    const db = ensureLocalDbFile();
    db.clickEvents.push({
      id: crypto.randomUUID(),
      productId: input.productId,
      productName: input.productName,
      channel: input.channel,
      source: input.source,
      createdAt: new Date().toISOString(),
    });
    // Keep at most 10,000 events locally
    if (db.clickEvents.length > 10000) {
      db.clickEvents = db.clickEvents.slice(-10000);
    }
    writeLocalDbFile(db);
  },

  async getAnalyticsSummary(rangeDays: number): Promise<AnalyticsSummary> {
    const db = ensureLocalDbFile();
    return buildAnalyticsSummary(db.clickEvents, rangeDays);
  },

  async clearAnalytics(): Promise<void> {
    const db = ensureLocalDbFile();
    db.clickEvents = [];
    writeLocalDbFile(db);
  },
};
