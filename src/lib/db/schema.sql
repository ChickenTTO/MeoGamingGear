-- ============================================================================
-- MÈO GAMING GEAR — PostgreSQL Schema (Neon / Standard PostgreSQL)
-- Bảng được tự động khởi tạo & nạp dữ liệu mẫu ngay lần chạy đầu tiên.
-- ============================================================================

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
