import crypto from "node:crypto";
import { Pool } from "pg";
import {
  buildSeedAdminUser,
  buildSeedCategories,
  buildSeedDrivers,
  buildSeedHighlightSlides,
  buildSeedProducts,
  buildSeedSettings,
} from "../seed-data";
import type {
  AdminUserRecord,
  AnalyticsSummary,
  CategoryRecord,
  ClickChannel,
  ClickEventRecord,
  DriverActionLink,
  DriverFilterTab,
  DriverRecord,
  HardwareSilhouetteType,
  HighlightSlideRecord,
  ProductRecord,
  ProductStatusTone,
  SiteSettingsRecord,
  StockStatus,
} from "../types";
import { buildAnalyticsSummary } from "./analytics-helper";

const globalForPg = globalThis as unknown as {
  __meoPgPool?: Pool;
  __meoPgInitPromise?: Promise<void>;
};

function getPool(): Pool {
  if (!globalForPg.__meoPgPool) {
    const connectionString = process.env.DATABASE_URL!;
    const needsSsl =
      connectionString.includes("sslmode=require") ||
      connectionString.includes("neon.tech") ||
      process.env.PGSSLMODE === "require";

    globalForPg.__meoPgPool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 10_000,
      ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
    });
  }
  return globalForPg.__meoPgPool;
}

async function runSchemaAndSeed(): Promise<void> {
  const pool = getPool();

  await pool.query(`
    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      id TEXT PRIMARY KEY DEFAULT 'default',
      name TEXT NOT NULL,
      slogan TEXT NOT NULL,
      hero_statement TEXT NOT NULL,
      hero_subtitle TEXT NOT NULL,
      hero_product_id TEXT NOT NULL,
      hero_price_label TEXT NOT NULL,
      shop_description TEXT NOT NULL,
      logo_path TEXT NOT NULL,
      address TEXT NOT NULL,
      hotline_display TEXT NOT NULL,
      email TEXT NOT NULL,
      shopee_url TEXT NOT NULL,
      shopee_handle TEXT NOT NULL,
      tiktok_url TEXT NOT NULL,
      tiktok_handle TEXT NOT NULL,
      facebook_url TEXT NOT NULL,
      facebook_handle TEXT NOT NULL,
      zalo_url TEXT NOT NULL,
      drive_root_url TEXT NOT NULL,
      show_stock_count BOOLEAN NOT NULL DEFAULT TRUE,
      video_section_visible BOOLEAN NOT NULL DEFAULT TRUE,
      video_section_url TEXT NOT NULL DEFAULT '/videos/showcase-demo.mp4',
      video_section_kicker TEXT NOT NULL DEFAULT 'VIDEO GIỚI THIỆU',
      video_section_title TEXT NOT NULL DEFAULT 'Trải nghiệm thực tế cùng Mèo Gaming Gear.',
      video_section_description TEXT NOT NULL DEFAULT '',
      video_section_highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
      video_section_cta_label TEXT NOT NULL DEFAULT 'Khám phá sản phẩm',
      video_section_cta_url TEXT NOT NULL DEFAULT '#san-pham',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS video_section_visible BOOLEAN NOT NULL DEFAULT TRUE;
    ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS video_section_url TEXT NOT NULL DEFAULT '/videos/showcase-demo.mp4';
    ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS video_section_kicker TEXT NOT NULL DEFAULT 'VIDEO GIỚI THIỆU';
    ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS video_section_title TEXT NOT NULL DEFAULT 'Trải nghiệm thực tế cùng Mèo Gaming Gear.';
    ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS video_section_description TEXT NOT NULL DEFAULT '';
    ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS video_section_highlights JSONB NOT NULL DEFAULT '[]'::jsonb;
    ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS video_section_cta_label TEXT NOT NULL DEFAULT 'Khám phá sản phẩm';
    ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS video_section_cta_url TEXT NOT NULL DEFAULT '#san-pham';

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_visible BOOLEAN NOT NULL DEFAULT TRUE
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category_id TEXT NOT NULL,
      status_label TEXT NOT NULL DEFAULT '',
      status_tone TEXT NOT NULL DEFAULT 'ash',
      is_flagship BOOLEAN NOT NULL DEFAULT FALSE,
      price_display TEXT NOT NULL,
      original_price_display TEXT NOT NULL DEFAULT '',
      stock_quantity INTEGER NOT NULL DEFAULT 0,
      stock_status TEXT NOT NULL DEFAULT 'in_stock',
      is_visible BOOLEAN NOT NULL DEFAULT TRUE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      short_summary TEXT NOT NULL DEFAULT '',
      modal_description TEXT NOT NULL DEFAULT '',
      highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
      image TEXT NOT NULL DEFAULT '',
      gallery_images JSONB NOT NULL DEFAULT '[]'::jsonb,
      silhouette TEXT NOT NULL DEFAULT 'keyboard-75-f',
      shopee_url TEXT NOT NULL DEFAULT '',
      tiktok_url TEXT NOT NULL DEFAULT '',
      zalo_url TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_products_category_id ON products (category_id);
    CREATE INDEX IF NOT EXISTS idx_products_sort_order ON products (sort_order);

    CREATE TABLE IF NOT EXISTS highlight_slides (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      eyebrow TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_visible BOOLEAN NOT NULL DEFAULT TRUE
    );

    CREATE TABLE IF NOT EXISTS driver_entries (
      id TEXT PRIMARY KEY,
      kicker TEXT NOT NULL DEFAULT '',
      title TEXT NOT NULL,
      brand TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      file_meta TEXT NOT NULL DEFAULT '',
      product_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
      compatible_models JSONB NOT NULL DEFAULT '[]'::jsonb,
      tabs JSONB NOT NULL DEFAULT '[]'::jsonb,
      is_featured_product_driver BOOLEAN NOT NULL DEFAULT FALSE,
      primary_action JSONB NOT NULL,
      secondary_action JSONB,
      search_keywords JSONB NOT NULL DEFAULT '[]'::jsonb,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_visible BOOLEAN NOT NULL DEFAULT TRUE
    );

    CREATE TABLE IF NOT EXISTS click_events (
      id TEXT PRIMARY KEY,
      product_id TEXT,
      product_name TEXT,
      channel TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'storefront',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_click_events_created_at ON click_events (created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_click_events_channel ON click_events (channel);
    CREATE INDEX IF NOT EXISTS idx_click_events_product_id ON click_events (product_id);
  `);

  const metaRes = await pool.query<{ value: string }>(
    "SELECT value FROM app_meta WHERE key = 'seeded_v1'"
  );

  if (metaRes.rowCount === 0) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const admin = buildSeedAdminUser();
      await client.query(
        `INSERT INTO admin_users (id, username, password_hash, updated_at)
         VALUES ($1, $2, $3, NOW())
         ON CONFLICT (id) DO NOTHING`,
        [admin.id, admin.username, admin.passwordHash]
      );

      const s = buildSeedSettings();
      await client.query(
        `INSERT INTO site_settings (
          id, name, slogan, hero_statement, hero_subtitle, hero_product_id,
          hero_price_label, shop_description, logo_path, address, hotline_display,
          email, shopee_url, shopee_handle, tiktok_url, tiktok_handle,
          facebook_url, facebook_handle, zalo_url, drive_root_url, show_stock_count,
          video_section_visible, video_section_url, video_section_kicker,
          video_section_title, video_section_description, video_section_highlights,
          video_section_cta_label, video_section_cta_url
        ) VALUES (
          'default', $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
          $11, $12, $13, $14, $15, $16, $17, $18, $19, $20,
          $21, $22, $23, $24, $25, $26::jsonb, $27, $28
        ) ON CONFLICT (id) DO NOTHING`,
        [
          s.name,
          s.slogan,
          s.heroStatement,
          s.heroSubtitle,
          s.heroProductId,
          s.heroPriceLabel,
          s.shopDescription,
          s.logoPath,
          s.address,
          s.hotlineDisplay,
          s.email,
          s.shopeeUrl,
          s.shopeeHandle,
          s.tiktokUrl,
          s.tiktokHandle,
          s.facebookUrl,
          s.facebookHandle,
          s.zaloUrl,
          s.driveRootUrl,
          s.showStockCount,
          s.videoSectionVisible,
          s.videoSectionUrl,
          s.videoSectionKicker,
          s.videoSectionTitle,
          s.videoSectionDescription,
          JSON.stringify(s.videoSectionHighlights),
          s.videoSectionCtaLabel,
          s.videoSectionCtaUrl,
        ]
      );

      for (const cat of buildSeedCategories()) {
        await client.query(
          `INSERT INTO categories (id, label, sort_order, is_visible)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (id) DO NOTHING`,
          [cat.id, cat.label, cat.sortOrder, cat.isVisible]
        );
      }

      for (const p of buildSeedProducts()) {
        await client.query(
          `INSERT INTO products (
            id, slug, name, category_id, status_label, status_tone, is_flagship,
            price_display, original_price_display, stock_quantity, stock_status,
            is_visible, sort_order, short_summary, modal_description, highlights,
            image, gallery_images, silhouette, shopee_url, tiktok_url, zalo_url
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7,
            $8, $9, $10, $11,
            $12, $13, $14, $15, $16::jsonb,
            $17, $18::jsonb, $19, $20, $21, $22
          ) ON CONFLICT (id) DO NOTHING`,
          [
            p.id,
            p.slug,
            p.name,
            p.categoryId,
            p.statusLabel,
            p.statusTone,
            p.isFlagship,
            p.priceDisplay,
            p.originalPriceDisplay,
            p.stockQuantity,
            p.stockStatus,
            p.isVisible,
            p.sortOrder,
            p.shortSummary,
            p.modalDescription,
            JSON.stringify(p.highlights),
            p.image,
            JSON.stringify(p.galleryImages),
            p.silhouette,
            p.shopeeUrl,
            p.tiktokUrl,
            p.zaloUrl,
          ]
        );
      }

      for (const slide of buildSeedHighlightSlides()) {
        await client.query(
          `INSERT INTO highlight_slides (id, product_id, eyebrow, description, sort_order, is_visible)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (id) DO NOTHING`,
          [
            slide.id,
            slide.productId,
            slide.eyebrow,
            slide.description,
            slide.sortOrder,
            slide.isVisible,
          ]
        );
      }

      for (const d of buildSeedDrivers()) {
        await client.query(
          `INSERT INTO driver_entries (
            id, kicker, title, brand, description, file_meta,
            product_ids, compatible_models, tabs, is_featured_product_driver,
            primary_action, secondary_action, search_keywords, sort_order, is_visible
          ) VALUES (
            $1, $2, $3, $4, $5, $6,
            $7::jsonb, $8::jsonb, $9::jsonb, $10,
            $11::jsonb, $12::jsonb, $13::jsonb, $14, $15
          ) ON CONFLICT (id) DO NOTHING`,
          [
            d.id,
            d.kicker,
            d.title,
            d.brand,
            d.description,
            d.fileMeta,
            JSON.stringify(d.productIds),
            JSON.stringify(d.compatibleModels),
            JSON.stringify(d.tabs),
            d.isFeaturedProductDriver,
            JSON.stringify(d.primaryAction),
            d.secondaryAction ? JSON.stringify(d.secondaryAction) : null,
            JSON.stringify(d.searchKeywords),
            d.sortOrder,
            d.isVisible,
          ]
        );
      }

      await client.query(
        `INSERT INTO app_meta (key, value) VALUES ('seeded_v1', 'true'), ('video_showcase_migrated_v1', 'true')
         ON CONFLICT (key) DO NOTHING`
      );
      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  } else {
    // Safety net: ensure an admin account exists even if table was manually cleared
    const adminCount = await pool.query<{ cnt: string }>(
      "SELECT COUNT(*)::text AS cnt FROM admin_users"
    );
    if (Number(adminCount.rows[0]?.cnt ?? 0) === 0) {
      const admin = buildSeedAdminUser();
      await pool.query(
        `INSERT INTO admin_users (id, username, password_hash, updated_at)
         VALUES ($1, $2, $3, NOW())
         ON CONFLICT (id) DO NOTHING`,
        [admin.id, admin.username, admin.passwordHash]
      );
    }

    // One-time migration: populate default demo video & Vietnamese intro copy on existing DBs
    const videoMigRes = await pool.query<{ value: string }>(
      "SELECT value FROM app_meta WHERE key = 'video_showcase_migrated_v1'"
    );
    if (videoMigRes.rowCount === 0) {
      const defaults = buildSeedSettings();
      await pool.query(
        `UPDATE site_settings
         SET
           video_section_visible = $1,
           video_section_url = $2,
           video_section_kicker = $3,
           video_section_title = $4,
           video_section_description = $5,
           video_section_highlights = $6::jsonb,
           video_section_cta_label = $7,
           video_section_cta_url = $8,
           updated_at = NOW()
         WHERE id = 'default'
           AND (video_section_description = '' OR video_section_description IS NULL)`,
        [
          defaults.videoSectionVisible,
          defaults.videoSectionUrl,
          defaults.videoSectionKicker,
          defaults.videoSectionTitle,
          defaults.videoSectionDescription,
          JSON.stringify(defaults.videoSectionHighlights),
          defaults.videoSectionCtaLabel,
          defaults.videoSectionCtaUrl,
        ]
      );
      await pool.query(
        `INSERT INTO app_meta (key, value) VALUES ('video_showcase_migrated_v1', 'true')
         ON CONFLICT (key) DO NOTHING`
      );
    }
  }
}

async function ensureInitialized(): Promise<Pool> {
  if (!globalForPg.__meoPgInitPromise) {
    globalForPg.__meoPgInitPromise = runSchemaAndSeed().catch((err) => {
      globalForPg.__meoPgInitPromise = undefined;
      throw err;
    });
  }
  await globalForPg.__meoPgInitPromise;
  return getPool();
}

function mapProductRow(
  row: Record<string, unknown>,
  catMap: Map<string, string>
): ProductRecord {
  const categoryId = String(row.category_id ?? "");
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    categoryId,
    categoryLabel: catMap.get(categoryId) ?? categoryId,
    statusLabel: String(row.status_label ?? ""),
    statusTone: (row.status_tone === "copper" ? "copper" : "ash") as ProductStatusTone,
    isFlagship: Boolean(row.is_flagship),
    priceDisplay: String(row.price_display ?? ""),
    originalPriceDisplay: String(row.original_price_display ?? ""),
    stockQuantity: Number(row.stock_quantity ?? 0),
    stockStatus: (row.stock_status === "pre_order" ||
    row.stock_status === "out_of_stock"
      ? row.stock_status
      : "in_stock") as StockStatus,
    isVisible: Boolean(row.is_visible),
    sortOrder: Number(row.sort_order ?? 0),
    shortSummary: String(row.short_summary ?? ""),
    modalDescription: String(row.modal_description ?? ""),
    highlights: Array.isArray(row.highlights)
      ? row.highlights.map(String)
      : [],
    image: String(row.image ?? ""),
    galleryImages: Array.isArray(row.gallery_images)
      ? row.gallery_images.map(String)
      : [],
    silhouette: (row.silhouette || "keyboard-75-f") as HardwareSilhouetteType,
    shopeeUrl: String(row.shopee_url ?? ""),
    tiktokUrl: String(row.tiktok_url ?? ""),
    zaloUrl: String(row.zalo_url ?? ""),
    createdAt: row.created_at ? new Date(String(row.created_at)).toISOString() : undefined,
    updatedAt: row.updated_at ? new Date(String(row.updated_at)).toISOString() : undefined,
  };
}

function mapSettingsRow(row: Record<string, unknown>): SiteSettingsRecord {
  return {
    name: String(row.name),
    slogan: String(row.slogan),
    heroStatement: String(row.hero_statement),
    heroSubtitle: String(row.hero_subtitle),
    heroProductId: String(row.hero_product_id),
    heroPriceLabel: String(row.hero_price_label),
    shopDescription: String(row.shop_description),
    logoPath: String(row.logo_path),
    address: String(row.address),
    hotlineDisplay: String(row.hotline_display),
    email: String(row.email),
    shopeeUrl: String(row.shopee_url),
    shopeeHandle: String(row.shopee_handle),
    tiktokUrl: String(row.tiktok_url),
    tiktokHandle: String(row.tiktok_handle),
    facebookUrl: String(row.facebook_url),
    facebookHandle: String(row.facebook_handle),
    zaloUrl: String(row.zalo_url),
    driveRootUrl: String(row.drive_root_url),
    showStockCount: Boolean(row.show_stock_count),
    videoSectionVisible:
      row.video_section_visible === undefined
        ? true
        : Boolean(row.video_section_visible),
    videoSectionUrl: String(row.video_section_url ?? ""),
    videoSectionKicker: String(row.video_section_kicker ?? ""),
    videoSectionTitle: String(row.video_section_title ?? ""),
    videoSectionDescription: String(row.video_section_description ?? ""),
    videoSectionHighlights: Array.isArray(row.video_section_highlights)
      ? row.video_section_highlights.map(String)
      : [],
    videoSectionCtaLabel: String(row.video_section_cta_label ?? ""),
    videoSectionCtaUrl: String(row.video_section_cta_url ?? ""),
    updatedAt: row.updated_at ? new Date(String(row.updated_at)).toISOString() : undefined,
  };
}

function mapDriverRow(row: Record<string, unknown>): DriverRecord {
  return {
    id: String(row.id),
    kicker: String(row.kicker ?? ""),
    title: String(row.title ?? ""),
    brand: String(row.brand ?? ""),
    description: String(row.description ?? ""),
    fileMeta: String(row.file_meta ?? ""),
    productIds: Array.isArray(row.product_ids) ? row.product_ids.map(String) : [],
    compatibleModels: Array.isArray(row.compatible_models)
      ? row.compatible_models.map(String)
      : [],
    tabs: Array.isArray(row.tabs) ? (row.tabs as DriverFilterTab[]) : [],
    isFeaturedProductDriver: Boolean(row.is_featured_product_driver),
    primaryAction: row.primary_action as DriverActionLink,
    secondaryAction: (row.secondary_action as DriverActionLink | null) ?? null,
    searchKeywords: Array.isArray(row.search_keywords)
      ? row.search_keywords.map(String)
      : [],
    sortOrder: Number(row.sort_order ?? 0),
    isVisible: Boolean(row.is_visible),
  };
}

export const postgresStore = {
  async getAdminByUsername(username: string): Promise<AdminUserRecord | null> {
    const pool = await ensureInitialized();
    const res = await pool.query(
      "SELECT id, username, password_hash, updated_at FROM admin_users WHERE LOWER(username) = LOWER($1) LIMIT 1",
      [username.trim()]
    );
    const row = res.rows[0];
    if (!row) return null;
    return {
      id: String(row.id),
      username: String(row.username),
      passwordHash: String(row.password_hash),
      updatedAt: new Date(String(row.updated_at)).toISOString(),
    };
  },

  async getAdminById(id: string): Promise<AdminUserRecord | null> {
    const pool = await ensureInitialized();
    const res = await pool.query(
      "SELECT id, username, password_hash, updated_at FROM admin_users WHERE id = $1 LIMIT 1",
      [id]
    );
    const row = res.rows[0];
    if (!row) return null;
    return {
      id: String(row.id),
      username: String(row.username),
      passwordHash: String(row.password_hash),
      updatedAt: new Date(String(row.updated_at)).toISOString(),
    };
  },

  async updateAdminCredentials(
    id: string,
    username: string,
    passwordHash: string
  ): Promise<AdminUserRecord> {
    const pool = await ensureInitialized();
    const res = await pool.query(
      `INSERT INTO admin_users (id, username, password_hash, updated_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (id) DO UPDATE
       SET username = EXCLUDED.username,
           password_hash = EXCLUDED.password_hash,
           updated_at = NOW()
       RETURNING id, username, password_hash, updated_at`,
      [id, username.trim(), passwordHash]
    );
    const row = res.rows[0];
    return {
      id: String(row.id),
      username: String(row.username),
      passwordHash: String(row.password_hash),
      updatedAt: new Date(String(row.updated_at)).toISOString(),
    };
  },

  async getAllData() {
    const pool = await ensureInitialized();
    const [settingsRes, categoriesRes, productsRes, slidesRes, driversRes] =
      await Promise.all([
        pool.query("SELECT * FROM site_settings WHERE id = 'default' LIMIT 1"),
        pool.query("SELECT * FROM categories ORDER BY sort_order ASC, id ASC"),
        pool.query("SELECT * FROM products ORDER BY sort_order ASC, created_at ASC"),
        pool.query("SELECT * FROM highlight_slides ORDER BY sort_order ASC, id ASC"),
        pool.query("SELECT * FROM driver_entries ORDER BY sort_order ASC, id ASC"),
      ]);

    const settings = settingsRes.rows[0]
      ? mapSettingsRow(settingsRes.rows[0])
      : buildSeedSettings();

    const categories: CategoryRecord[] = categoriesRes.rows.map((r) => ({
      id: String(r.id),
      label: String(r.label),
      sortOrder: Number(r.sort_order ?? 0),
      isVisible: Boolean(r.is_visible),
    }));

    const catMap = new Map(categories.map((c) => [c.id, c.label]));
    const products = productsRes.rows.map((r) => mapProductRow(r, catMap));

    const highlightSlides: HighlightSlideRecord[] = slidesRes.rows.map((r) => ({
      id: String(r.id),
      productId: String(r.product_id),
      eyebrow: String(r.eyebrow ?? ""),
      description: String(r.description ?? ""),
      sortOrder: Number(r.sort_order ?? 0),
      isVisible: Boolean(r.is_visible),
    }));

    const drivers = driversRes.rows.map(mapDriverRow);

    return { settings, categories, products, highlightSlides, drivers };
  },

  async createProduct(
    input: Omit<ProductRecord, "categoryLabel" | "createdAt" | "updatedAt">
  ): Promise<ProductRecord> {
    const pool = await ensureInitialized();
    const res = await pool.query(
      `INSERT INTO products (
        id, slug, name, category_id, status_label, status_tone, is_flagship,
        price_display, original_price_display, stock_quantity, stock_status,
        is_visible, sort_order, short_summary, modal_description, highlights,
        image, gallery_images, silhouette, shopee_url, tiktok_url, zalo_url
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7,
        $8, $9, $10, $11,
        $12, $13, $14, $15, $16::jsonb,
        $17, $18::jsonb, $19, $20, $21, $22
      ) RETURNING *`,
      [
        input.id,
        input.slug,
        input.name,
        input.categoryId,
        input.statusLabel,
        input.statusTone,
        input.isFlagship,
        input.priceDisplay,
        input.originalPriceDisplay,
        input.stockQuantity,
        input.stockStatus,
        input.isVisible,
        input.sortOrder,
        input.shortSummary,
        input.modalDescription,
        JSON.stringify(input.highlights),
        input.image,
        JSON.stringify(input.galleryImages),
        input.silhouette,
        input.shopeeUrl,
        input.tiktokUrl,
        input.zaloUrl,
      ]
    );
    const catRes = await pool.query("SELECT id, label FROM categories");
    const catMap = new Map(catRes.rows.map((r) => [String(r.id), String(r.label)]));
    return mapProductRow(res.rows[0], catMap);
  },

  async updateProduct(
    id: string,
    patch: Partial<ProductRecord>
  ): Promise<ProductRecord | null> {
    const pool = await ensureInitialized();
    const existingRes = await pool.query("SELECT * FROM products WHERE id = $1", [id]);
    if (existingRes.rowCount === 0) return null;

    const catRes = await pool.query("SELECT id, label FROM categories");
    const catMap = new Map(catRes.rows.map((r) => [String(r.id), String(r.label)]));
    const cur = mapProductRow(existingRes.rows[0], catMap);
    const next: ProductRecord = { ...cur, ...patch, id: cur.id };

    const res = await pool.query(
      `UPDATE products SET
        slug = $2,
        name = $3,
        category_id = $4,
        status_label = $5,
        status_tone = $6,
        is_flagship = $7,
        price_display = $8,
        original_price_display = $9,
        stock_quantity = $10,
        stock_status = $11,
        is_visible = $12,
        sort_order = $13,
        short_summary = $14,
        modal_description = $15,
        highlights = $16::jsonb,
        image = $17,
        gallery_images = $18::jsonb,
        silhouette = $19,
        shopee_url = $20,
        tiktok_url = $21,
        zalo_url = $22,
        updated_at = NOW()
      WHERE id = $1
      RETURNING *`,
      [
        next.id,
        next.slug,
        next.name,
        next.categoryId,
        next.statusLabel,
        next.statusTone,
        next.isFlagship,
        next.priceDisplay,
        next.originalPriceDisplay,
        next.stockQuantity,
        next.stockStatus,
        next.isVisible,
        next.sortOrder,
        next.shortSummary,
        next.modalDescription,
        JSON.stringify(next.highlights),
        next.image,
        JSON.stringify(next.galleryImages),
        next.silhouette,
        next.shopeeUrl,
        next.tiktokUrl,
        next.zaloUrl,
      ]
    );
    return mapProductRow(res.rows[0], catMap);
  },

  async deleteProduct(id: string): Promise<boolean> {
    const pool = await ensureInitialized();
    await pool.query("DELETE FROM highlight_slides WHERE product_id = $1", [id]);
    const res = await pool.query("DELETE FROM products WHERE id = $1", [id]);
    return (res.rowCount ?? 0) > 0;
  },

  async reorderProducts(orderedIds: string[]): Promise<void> {
    const pool = await ensureInitialized();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      for (let i = 0; i < orderedIds.length; i++) {
        await client.query("UPDATE products SET sort_order = $2 WHERE id = $1", [
          orderedIds[i],
          i,
        ]);
      }
      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },

  async createCategory(input: CategoryRecord): Promise<CategoryRecord> {
    const pool = await ensureInitialized();
    const res = await pool.query(
      `INSERT INTO categories (id, label, sort_order, is_visible)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [input.id, input.label, input.sortOrder, input.isVisible]
    );
    const r = res.rows[0];
    return {
      id: String(r.id),
      label: String(r.label),
      sortOrder: Number(r.sort_order ?? 0),
      isVisible: Boolean(r.is_visible),
    };
  },

  async updateCategory(
    id: string,
    patch: Partial<CategoryRecord>
  ): Promise<CategoryRecord | null> {
    const pool = await ensureInitialized();
    const existingRes = await pool.query("SELECT * FROM categories WHERE id = $1", [id]);
    if (existingRes.rowCount === 0) return null;
    const r = existingRes.rows[0];
    const next: CategoryRecord = {
      id: String(r.id),
      label: patch.label ?? String(r.label),
      sortOrder: patch.sortOrder ?? Number(r.sort_order ?? 0),
      isVisible: patch.isVisible ?? Boolean(r.is_visible),
    };
    const res = await pool.query(
      `UPDATE categories SET label = $2, sort_order = $3, is_visible = $4
       WHERE id = $1 RETURNING *`,
      [next.id, next.label, next.sortOrder, next.isVisible]
    );
    const row = res.rows[0];
    return {
      id: String(row.id),
      label: String(row.label),
      sortOrder: Number(row.sort_order ?? 0),
      isVisible: Boolean(row.is_visible),
    };
  },

  async deleteCategory(id: string): Promise<boolean> {
    const pool = await ensureInitialized();
    const res = await pool.query("DELETE FROM categories WHERE id = $1", [id]);
    return (res.rowCount ?? 0) > 0;
  },

  async reorderCategories(orderedIds: string[]): Promise<void> {
    const pool = await ensureInitialized();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      for (let i = 0; i < orderedIds.length; i++) {
        await client.query("UPDATE categories SET sort_order = $2 WHERE id = $1", [
          orderedIds[i],
          i,
        ]);
      }
      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },

  async saveHighlightSlides(
    slides: HighlightSlideRecord[]
  ): Promise<HighlightSlideRecord[]> {
    const pool = await ensureInitialized();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("DELETE FROM highlight_slides");
      const saved: HighlightSlideRecord[] = [];
      for (let i = 0; i < slides.length; i++) {
        const s = slides[i];
        const id = s.id || `slide-${s.productId}-${i}`;
        await client.query(
          `INSERT INTO highlight_slides (id, product_id, eyebrow, description, sort_order, is_visible)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [id, s.productId, s.eyebrow, s.description, i, s.isVisible]
        );
        saved.push({ ...s, id, sortOrder: i });
      }
      await client.query("COMMIT");
      return saved;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },

  async createDriver(input: DriverRecord): Promise<DriverRecord> {
    const pool = await ensureInitialized();
    const res = await pool.query(
      `INSERT INTO driver_entries (
        id, kicker, title, brand, description, file_meta,
        product_ids, compatible_models, tabs, is_featured_product_driver,
        primary_action, secondary_action, search_keywords, sort_order, is_visible
      ) VALUES (
        $1, $2, $3, $4, $5, $6,
        $7::jsonb, $8::jsonb, $9::jsonb, $10,
        $11::jsonb, $12::jsonb, $13::jsonb, $14, $15
      ) RETURNING *`,
      [
        input.id,
        input.kicker,
        input.title,
        input.brand,
        input.description,
        input.fileMeta,
        JSON.stringify(input.productIds),
        JSON.stringify(input.compatibleModels),
        JSON.stringify(input.tabs),
        input.isFeaturedProductDriver,
        JSON.stringify(input.primaryAction),
        input.secondaryAction ? JSON.stringify(input.secondaryAction) : null,
        JSON.stringify(input.searchKeywords),
        input.sortOrder,
        input.isVisible,
      ]
    );
    return mapDriverRow(res.rows[0]);
  },

  async updateDriver(
    id: string,
    patch: Partial<DriverRecord>
  ): Promise<DriverRecord | null> {
    const pool = await ensureInitialized();
    const existingRes = await pool.query(
      "SELECT * FROM driver_entries WHERE id = $1",
      [id]
    );
    if (existingRes.rowCount === 0) return null;
    const cur = mapDriverRow(existingRes.rows[0]);
    const next: DriverRecord = { ...cur, ...patch, id: cur.id };

    const res = await pool.query(
      `UPDATE driver_entries SET
        kicker = $2,
        title = $3,
        brand = $4,
        description = $5,
        file_meta = $6,
        product_ids = $7::jsonb,
        compatible_models = $8::jsonb,
        tabs = $9::jsonb,
        is_featured_product_driver = $10,
        primary_action = $11::jsonb,
        secondary_action = $12::jsonb,
        search_keywords = $13::jsonb,
        sort_order = $14,
        is_visible = $15
      WHERE id = $1 RETURNING *`,
      [
        next.id,
        next.kicker,
        next.title,
        next.brand,
        next.description,
        next.fileMeta,
        JSON.stringify(next.productIds),
        JSON.stringify(next.compatibleModels),
        JSON.stringify(next.tabs),
        next.isFeaturedProductDriver,
        JSON.stringify(next.primaryAction),
        next.secondaryAction ? JSON.stringify(next.secondaryAction) : null,
        JSON.stringify(next.searchKeywords),
        next.sortOrder,
        next.isVisible,
      ]
    );
    return mapDriverRow(res.rows[0]);
  },

  async deleteDriver(id: string): Promise<boolean> {
    const pool = await ensureInitialized();
    const res = await pool.query("DELETE FROM driver_entries WHERE id = $1", [id]);
    return (res.rowCount ?? 0) > 0;
  },

  async updateSiteSettings(
    patch: Partial<SiteSettingsRecord>
  ): Promise<SiteSettingsRecord> {
    const pool = await ensureInitialized();
    const existingRes = await pool.query(
      "SELECT * FROM site_settings WHERE id = 'default' LIMIT 1"
    );
    const cur = existingRes.rows[0]
      ? mapSettingsRow(existingRes.rows[0])
      : buildSeedSettings();
    const s: SiteSettingsRecord = { ...cur, ...patch };

    const res = await pool.query(
      `INSERT INTO site_settings (
        id, name, slogan, hero_statement, hero_subtitle, hero_product_id,
        hero_price_label, shop_description, logo_path, address, hotline_display,
        email, shopee_url, shopee_handle, tiktok_url, tiktok_handle,
        facebook_url, facebook_handle, zalo_url, drive_root_url, show_stock_count,
        video_section_visible, video_section_url, video_section_kicker,
        video_section_title, video_section_description, video_section_highlights,
        video_section_cta_label, video_section_cta_url, updated_at
      ) VALUES (
        'default', $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
        $11, $12, $13, $14, $15, $16, $17, $18, $19, $20,
        $21, $22, $23, $24, $25, $26::jsonb, $27, $28, NOW()
      )
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        slogan = EXCLUDED.slogan,
        hero_statement = EXCLUDED.hero_statement,
        hero_subtitle = EXCLUDED.hero_subtitle,
        hero_product_id = EXCLUDED.hero_product_id,
        hero_price_label = EXCLUDED.hero_price_label,
        shop_description = EXCLUDED.shop_description,
        logo_path = EXCLUDED.logo_path,
        address = EXCLUDED.address,
        hotline_display = EXCLUDED.hotline_display,
        email = EXCLUDED.email,
        shopee_url = EXCLUDED.shopee_url,
        shopee_handle = EXCLUDED.shopee_handle,
        tiktok_url = EXCLUDED.tiktok_url,
        tiktok_handle = EXCLUDED.tiktok_handle,
        facebook_url = EXCLUDED.facebook_url,
        facebook_handle = EXCLUDED.facebook_handle,
        zalo_url = EXCLUDED.zalo_url,
        drive_root_url = EXCLUDED.drive_root_url,
        show_stock_count = EXCLUDED.show_stock_count,
        video_section_visible = EXCLUDED.video_section_visible,
        video_section_url = EXCLUDED.video_section_url,
        video_section_kicker = EXCLUDED.video_section_kicker,
        video_section_title = EXCLUDED.video_section_title,
        video_section_description = EXCLUDED.video_section_description,
        video_section_highlights = EXCLUDED.video_section_highlights,
        video_section_cta_label = EXCLUDED.video_section_cta_label,
        video_section_cta_url = EXCLUDED.video_section_cta_url,
        updated_at = NOW()
      RETURNING *`,
      [
        s.name,
        s.slogan,
        s.heroStatement,
        s.heroSubtitle,
        s.heroProductId,
        s.heroPriceLabel,
        s.shopDescription,
        s.logoPath,
        s.address,
        s.hotlineDisplay,
        s.email,
        s.shopeeUrl,
        s.shopeeHandle,
        s.tiktokUrl,
        s.tiktokHandle,
        s.facebookUrl,
        s.facebookHandle,
        s.zaloUrl,
        s.driveRootUrl,
        s.showStockCount,
        s.videoSectionVisible,
        s.videoSectionUrl,
        s.videoSectionKicker,
        s.videoSectionTitle,
        s.videoSectionDescription,
        JSON.stringify(s.videoSectionHighlights ?? []),
        s.videoSectionCtaLabel,
        s.videoSectionCtaUrl,
      ]
    );
    return mapSettingsRow(res.rows[0]);
  },

  async recordClickEvent(input: {
    productId: string | null;
    productName: string | null;
    channel: ClickChannel;
    source: string;
  }): Promise<void> {
    const pool = await ensureInitialized();
    await pool.query(
      `INSERT INTO click_events (id, product_id, product_name, channel, source, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())`,
      [
        crypto.randomUUID(),
        input.productId,
        input.productName,
        input.channel,
        input.source,
      ]
    );
  },

  async getAnalyticsSummary(rangeDays: number): Promise<AnalyticsSummary> {
    const pool = await ensureInitialized();
    const res =
      rangeDays === 7 || rangeDays === 30
        ? await pool.query(
            `SELECT id, product_id, product_name, channel, source, created_at
             FROM click_events
             WHERE created_at >= NOW() - ($1::int || ' days')::interval
             ORDER BY created_at DESC
             LIMIT 10000`,
            [rangeDays]
          )
        : await pool.query(
            `SELECT id, product_id, product_name, channel, source, created_at
             FROM click_events
             ORDER BY created_at DESC
             LIMIT 10000`
          );

    const events: ClickEventRecord[] = res.rows.map((r) => ({
      id: String(r.id),
      productId: r.product_id ? String(r.product_id) : null,
      productName: r.product_name ? String(r.product_name) : null,
      channel: String(r.channel) as ClickChannel,
      source: String(r.source ?? "storefront"),
      createdAt: new Date(String(r.created_at)).toISOString(),
    }));
    return buildAnalyticsSummary(events, rangeDays);
  },

  async clearAnalytics(): Promise<void> {
    const pool = await ensureInitialized();
    await pool.query("TRUNCATE TABLE click_events");
  },
};
