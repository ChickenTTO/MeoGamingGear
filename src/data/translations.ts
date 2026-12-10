import type { Language } from "@/context/LanguageContext";
import type { CategoryId } from "./products";
import type { DriverFilterTab } from "./drivers";

export interface ProductTranslation {
  statusLabel: string;
  shortSummary: string;
  modalDescription: string;
  highlights: string[];
}

export interface HighlightTranslation {
  eyebrow: string;
  description: string;
}

export interface DriverTranslation {
  kicker: string;
  title: string;
  description: string;
  fileMeta?: string;
  primaryLabel: string;
  secondaryLabel?: string;
}

export interface ChannelTranslation {
  badgeText: string;
  description: string;
  ctaLabel: string;
}

export interface TrustPillarTranslation {
  kicker: string;
  title: string;
  description: string;
}

export const UI_COPY = {
  vi: {
    nav: {
      ariaLabel: "Điều hướng chính",
      flagship: "Flagship",
      products: "Sản phẩm",
      trust: "Cam kết",
      driver: "Driver",
      channels: "Kênh mua hàng",
      contact: "Liên hệ",
      buyOnShopee: "Mua trên Shopee",
      openMenu: "Mở menu",
      closeMenu: "Đóng menu",
      zaloConsult: "Tư vấn Zalo",
      switchLangAria: "Chuyển ngôn ngữ sang Tiếng Anh",
    },
    hero: {
      displayStatement: "Gõ là thích – Click là mê.",
      subtitle:
        "ATK RS7 Air – Bàn phím HE hiệu năng cao, tốc độ phản hồi vượt trội, làm chủ mọi trận đấu trong từng cú chạm.",
      priceLabel: "Giá tham khảo: 1.800.000₫",
      buyOnShopee: "Mua trên Shopee",
      tiktokShop: "Tư vấn TikTok Shop",
      zaloConsult: "Tư vấn Zalo",
      inspectAria: "Xem nhanh thông tin",
      rotateHintDesktop:
        "Giữ & kéo chuột trái/phải trên hình để xoay xem chi tiết sản phẩm",
      rotateHintMobile: "Vuốt trái/phải để xoay xem sản phẩm",
    },
    highlights: {
      sectionAria: "Điểm nổi bật",
      title: "Điểm nổi bật.",
      buyOnShopee: "Mua trên Shopee",
      quickView: "Xem nhanh",
      prevAria: "Sản phẩm nổi bật trước",
      nextAria: "Sản phẩm nổi bật tiếp theo",
      tabsAria: "Chọn sản phẩm nổi bật",
      viewItemAria: "Xem",
      pauseAria: "Tạm dừng tự động chuyển",
      resumeAria: "Tiếp tục tự động chuyển",
    },
    productsSection: {
      kicker: "DANH MỤC TRƯNG BÀY",
      title: "Chọn đúng gear. Làm chủ mọi pha xử lý.",
      subtitle:
        "Toàn bộ các mẫu bàn phím cơ, bàn phím HE, chuột và tai nghe gaming đang trưng bày tại MÈO GAMING GEAR.",
      filterAria: "Lọc theo danh mục sản phẩm",
      countUnit: "sản phẩm",
      priceLabel: "Giá tham khảo",
      quickView: "Xem nhanh",
      buyNow: "Mua ngay",
      quickViewAria: "Xem nhanh",
    },
    modal: {
      closeAria: "Đóng cửa sổ xem nhanh",
      driverHeading: "DRIVER & PHẦN MỀM TƯƠNG THÍCH",
      buyOnShopee: "Mua trên Shopee",
      zaloConsult: "Tư vấn Zalo",
      watchOnTikTok: "Xem trên TikTok (@meogaminggear)",
    },
    trustSection: {
      kicker: "CAM KẾT DỊCH VỤ",
      title: "An tâm từ lúc đặt hàng đến từng phím gõ.",
    },
    driverSection: {
      kicker: "DRIVER & PHẦN MỀM CHÍNH THỨC",
      title: "Tải đúng driver. Tối ưu từng cú chạm.",
      subtitle:
        "Toàn bộ phần mềm tùy chỉnh phím, chuột, tai nghe và video hướng dẫn đã được phân loại sẵn theo từng sản phẩm từ kho Google Drive của MÈO GAMING GEAR.",
      searchSrLabel: "Tìm kiếm driver theo tên sản phẩm hoặc hãng",
      searchPlaceholder: "Tìm driver: RS7 Air, F75, Mad68, AK820...",
      clearSearchAria: "Xóa từ khóa tìm kiếm",
      searchResultLabel: "Kết quả tìm kiếm",
      countUnit: "mục",
      tabsAria: "Phân loại driver theo danh mục",
      emptyTitlePrefix: "Chưa tìm thấy driver khớp với",
      emptyDescription:
        "Bạn có thể mở trực tiếp kho Google Drive tổng hợp hoặc nhắn Zalo để MÈO GAMING GEAR gửi đúng link tải cho dòng máy của bạn.",
      resetSearch: "Xem tất cả driver",
      zaloInstallHelp: "Nhắn Zalo hỗ trợ cài đặt",
      footerPrefix: "Cần tìm file bản cũ hoặc hướng dẫn kết nối riêng? Truy cập toàn bộ thư mục",
      footerFolderName: "App bàn phím",
      footerSuffix: "hoặc nhắn shop hỗ trợ trực tiếp.",
      openDrive: "Mở kho Google Drive",
      zaloSupportLink: "Hỗ trợ cài đặt qua Zalo",
    },
    storefront: {
      kickerSuffix: "KÊNH CHÍNH THỨC",
      slogan: "Gõ là thích – Click là mê!",
      shopIntro:
        "Chuyên bàn phím cơ, chuột gaming và các sản phẩm Gaming – Nhận Order. Đặt hàng trực tiếp qua các kênh chính thức hoặc nhắn tin để được tư vấn mẫu gear phù hợp nhất.",
      buyOnShopee: "Mua trên Shopee",
      zaloHotlineLabel: "Zalo / Hotline",
      footerDescription:
        "Chuyên bàn phím cơ, chuột gaming và các sản phẩm Gaming – Nhận Order.",
      contactHeading: "THÔNG TIN LIÊN HỆ",
      channelsHeading: "KÊNH CHÍNH THỨC",
      hotlinePrefix: "Hotline / Zalo:",
      rights: "Bảo lưu mọi quyền.",
      shippingNote: "Hải Phòng · Giao hàng nhanh / hỏa tốc toàn quốc",
    },
    scrollTop: {
      ariaLabel: "Quay lại đầu trang",
      tooltip: "Lên đầu trang",
    },
    galaxyExplorer: {
      launchLabel: "Galaxy 3D",
      launchAria: "Mở chế độ khám phá mô hình Galaxy 3D toàn màn hình",
      hudTitle: "MÈO GALAXY",
      hudHint: "Kéo để xoay 360° · Cuộn để phóng to / thu nhỏ · ESC để quay lại",
      exitLabel: "Quay lại trang",
      exitAria: "Thoát chế độ khám phá Galaxy 3D",
      pauseAria: "Tạm dừng chuyển động thiên hà",
      resumeAria: "Tiếp tục chuyển động thiên hà",
      presets: {
        overview: "Toàn cảnh",
        blackhole: "Lỗ đen",
        planet: "Hành tinh vòng",
        arm: "Cánh xoắn ốc",
      },
      quality: {
        auto: "Tự động",
        high: "Cao",
        balanced: "Cân bằng",
        lite: "Mượt",
        switchAria: "Chuyển mức chất lượng đồ họa 3D (Tự động / Cao / Cân bằng / Mượt)",
      },
    },
  },
  en: {
    nav: {
      ariaLabel: "Main navigation",
      flagship: "Flagship",
      products: "Products",
      trust: "Guarantee",
      driver: "Drivers",
      channels: "Channels",
      contact: "Contact",
      buyOnShopee: "Buy on Shopee",
      openMenu: "Open menu",
      closeMenu: "Close menu",
      zaloConsult: "Zalo Support",
      switchLangAria: "Switch language to Vietnamese",
    },
    hero: {
      displayStatement: "Love to type – Live to click.",
      subtitle:
        "ATK RS7 Air – High-performance Hall Effect keyboard with ultra-fast response, built to command every match with every touch.",
      priceLabel: "Reference price: 1.800.000₫",
      buyOnShopee: "Buy on Shopee",
      tiktokShop: "TikTok Shop Consult",
      zaloConsult: "Zalo Support",
      inspectAria: "Quick view details for",
      rotateHintDesktop:
        "Click & drag left/right on the keyboard to rotate and inspect",
      rotateHintMobile: "Swipe left/right to rotate and inspect",
    },
    highlights: {
      sectionAria: "Highlights",
      title: "Highlights.",
      buyOnShopee: "Buy on Shopee",
      quickView: "Quick View",
      prevAria: "Previous highlight",
      nextAria: "Next highlight",
      tabsAria: "Choose a featured product",
      viewItemAria: "View",
      pauseAria: "Pause autoplay",
      resumeAria: "Resume autoplay",
    },
    productsSection: {
      kicker: "PRODUCT SHOWCASE",
      title: "Pick your gear. Master every play.",
      subtitle:
        "Explore our curated lineup of 75% mechanical keyboards, Hall Effect keyboards, gaming mice, and gaming headsets at MÈO GAMING GEAR.",
      filterAria: "Filter products by category",
      countUnit: "products",
      priceLabel: "Reference price",
      quickView: "Quick View",
      buyNow: "Buy Now",
      quickViewAria: "Quick view",
    },
    modal: {
      closeAria: "Close quick view modal",
      driverHeading: "COMPATIBLE DRIVERS & SOFTWARE",
      buyOnShopee: "Buy on Shopee",
      zaloConsult: "Zalo Support",
      watchOnTikTok: "Watch on TikTok (@meogaminggear)",
    },
    trustSection: {
      kicker: "SERVICE COMMITMENT",
      title: "Confidence from order to every keystroke.",
    },
    driverSection: {
      kicker: "OFFICIAL DRIVERS & SOFTWARE",
      title: "Get the right driver. Tune every touch.",
      subtitle:
        "All keyboard, mouse, and headset software along with setup videos organized directly by product from MÈO GAMING GEAR's Google Drive hub.",
      searchSrLabel: "Search drivers by product or brand",
      searchPlaceholder: "Search drivers: RS7 Air, F75, Mad68, AK820...",
      clearSearchAria: "Clear search query",
      searchResultLabel: "Search results",
      countUnit: "items",
      tabsAria: "Filter drivers by category",
      emptyTitlePrefix: "No drivers found matching",
      emptyDescription:
        "Open our full Google Drive library directly or message Zalo so MÈO GAMING GEAR can send the exact software link for your device.",
      resetSearch: "View all drivers",
      zaloInstallHelp: "Message Zalo for setup help",
      footerPrefix: "Need an older version or dedicated pairing guide? Browse the full",
      footerFolderName: "App bàn phím",
      footerSuffix: "folder or message our team directly.",
      openDrive: "Open Google Drive",
      zaloSupportLink: "Setup help via Zalo",
    },
    storefront: {
      kickerSuffix: "OFFICIAL CHANNELS",
      slogan: "Love to type – Live to click!",
      shopIntro:
        "Specializing in mechanical keyboards, gaming mice, and gaming gear – Pre-orders accepted. Order directly via our official channels or message us for personalized gear recommendations.",
      buyOnShopee: "Buy on Shopee",
      zaloHotlineLabel: "Zalo / Hotline",
      footerDescription:
        "Specializing in mechanical keyboards, gaming mice, and gaming gear – Pre-orders accepted.",
      contactHeading: "CONTACT INFO",
      channelsHeading: "OFFICIAL CHANNELS",
      hotlinePrefix: "Hotline / Zalo:",
      rights: "All rights reserved.",
      shippingNote: "Hai Phong · Fast & express delivery nationwide",
    },
    scrollTop: {
      ariaLabel: "Back to top",
      tooltip: "Back to top",
    },
    galaxyExplorer: {
      launchLabel: "3D Galaxy",
      launchAria: "Open full-screen interactive 3D Galaxy model explorer",
      hudTitle: "MÈO GALAXY",
      hudHint: "Drag to orbit 360° · Scroll to zoom · Press ESC to return",
      exitLabel: "Back to Store",
      exitAria: "Exit 3D Galaxy explorer mode",
      pauseAria: "Pause galaxy motion",
      resumeAria: "Resume galaxy motion",
      presets: {
        overview: "Overview",
        blackhole: "Black Hole",
        planet: "Ringed Giant",
        arm: "Spiral Arm",
      },
      quality: {
        auto: "Auto",
        high: "High",
        balanced: "Balanced",
        lite: "Smooth",
        switchAria: "Switch 3D graphics quality (Auto / High / Balanced / Smooth)",
      },
    },
  },
} as const;

export const CATEGORY_LABELS_EN: Record<CategoryId, string> = {
  all: "All",
  "ban-phim-co-75": "75% Mechanical",
  "ban-phim-he": "HE Keyboards",
  "chuot-gaming": "Gaming Mice",
  "tai-nghe-gaming": "Gaming Headsets",
};

export const DRIVER_TAB_LABELS_EN: Record<DriverFilterTab, string> = {
  featured: "Featured Gear",
  keyboard: "Keyboards",
  mouse: "Gaming Mice",
  headset: "Headsets",
  guide: "Guides & VIA",
  "order-brands": "Other Brands (Order)",
};

export const HIGHLIGHT_EN: Record<string, HighlightTranslation> = {
  "atk-rs7-air": {
    eyebrow: "HE KEYBOARD · FLAGSHIP",
    description:
      "High-performance Hall Effect keyboard with rapid response, dominating every match with every touch.",
  },
  "aula-f75": {
    eyebrow: "75% MECHANICAL KEYBOARD",
    description:
      "Compact 75% mechanical keyboard with smooth, pleasant acoustics — a crowd-favorite for any desk setup.",
  },
  "aula-s75": {
    eyebrow: "75% MECHANICAL KEYBOARD",
    description:
      "Refined 75% mechanical upgrade featuring a modern design balanced for both gaming and daily work.",
  },
  ace75: {
    eyebrow: "HALL EFFECT KEYBOARD",
    description:
      "Reliable 75% Hall Effect performance with crisp, accurate actuation for fast-paced competitive titles.",
  },
  "madlions-mad68v2": {
    eyebrow: "HALL EFFECT KEYBOARD",
    description:
      "Compact, accessible Hall Effect keyboard built for gamers stepping into high-speed magnetic responsiveness.",
  },
  "atk-x1v2": {
    eyebrow: "GAMING MOUSE",
    description:
      "Versatile ergonomic gaming mouse engineered for precise control through every flick and micro-adjustment.",
  },
  "mchose-v9-pro-v2": {
    eyebrow: "GAMING HEADSET",
    description:
      "Clear, detailed gaming audio with long-wearing comfort designed for extended gaming sessions.",
  },
};

export const PRODUCTS_EN: Record<string, ProductTranslation> = {
  "atk-rs7-air": {
    statusLabel: "FLAGSHIP · HE KEYBOARD",
    shortSummary: "High-performance HE keyboard · Ultra-fast response",
    modalDescription:
      "Flagship showcase at MÈO GAMING GEAR. ATK RS7 Air – High-performance Hall Effect keyboard with rapid response, built to command every match with every touch.",
    highlights: [
      "Flagship Hall Effect keyboard showcase model",
      "6 – 12 month warranty per product policy",
      "Full pairing, setup & keyboard customization support",
    ],
  },
  "aula-f75": {
    statusLabel: "75% MECHANICAL",
    shortSummary: "75% mechanical layout · Multiple color & switch editions",
    modalDescription:
      "Popular 75% mechanical keyboard at an accessible price point at MÈO GAMING GEAR. Pricing varies by colorway and switch edition — message Zalo for personalized recommendations.",
    highlights: [
      "Compact 75% layout for gaming and work desks",
      "Edition pricing: 700.000₫ – 800.000₫",
      "Setup assistance & 6 – 12 month warranty",
    ],
  },
  "aula-s75": {
    statusLabel: "75% MECHANICAL",
    shortSummary: "75% mechanical layout · Refined typing feel",
    modalDescription:
      "Standout 75% mechanical series priced from 800.000₫ – 1.000.000₫ depending on edition. Carefully packed with fast/express shipping and full customization guidance.",
    highlights: [
      "Balanced 75% layout for gaming and productivity",
      "Edition pricing: 800.000₫ – 1.000.000₫",
      "6 – 12 month warranty · Full setup guidance",
    ],
  },
  "madlions-mad68v2": {
    statusLabel: "HE KEYBOARD",
    shortSummary: "Compact HE keyboard · Extra desk space for mouse flicks",
    modalDescription:
      "Accessible Hall Effect keyboard for gamers wanting rapid actuation in a compact footprint. Reach out to MÈO GAMING GEAR for advice and magnetic tuning support.",
    highlights: [
      "Compact Hall Effect keyboard for competitive desks",
      "Reference price: 800.000₫",
      "Dedicated software & keyboard tuning support",
    ],
  },
  ace75: {
    statusLabel: "HE KEYBOARD",
    shortSummary: "75% Hall Effect layout · Consistent performance",
    modalDescription:
      "Practical 75% Hall Effect keyboard suited for competitive play and daily use. Backed by MÈO GAMING GEAR with connection guides, software setup, and clear warranty.",
    highlights: [
      "Versatile 75% Hall Effect keyboard layout",
      "Reference price: 1.450.000₫",
      "Careful packaging · Fast & express shipping",
    ],
  },
  "atk-x1v2": {
    statusLabel: "GAMING MOUSE",
    shortSummary: "High-performance gaming mouse · Multiple editions",
    modalDescription:
      "ATK X1v2 gaming mouse lineup available across editions from 900.000₫ – 1.350.000₫. Message Zalo or visit our Shopee store to pick the best variant for your grip.",
    highlights: [
      "Trusted competitive gaming mouse series",
      "Edition pricing: 900.000₫ – 1.350.000₫",
      "6 – 12 month warranty · Edition consultation",
    ],
  },
  "atk-a9": {
    statusLabel: "GAMING MOUSE",
    shortSummary: "Flexible gaming mouse · Wide range of configurations",
    modalDescription:
      "ATK A9 offers flexible configurations from 500.000₫ – 1.300.000₫ to match different budgets and playstyles. Detailed consultation and pairing support available via Zalo.",
    highlights: [
      "Wide edition range to fit every budget",
      "Edition pricing: 500.000₫ – 1.300.000₫",
      "Fast/express delivery · Friendly pairing support",
    ],
  },
  "atk-n9": {
    statusLabel: "GAMING HEADSET",
    shortSummary: "Gaming headset · Multiple variant options",
    modalDescription:
      "ATK N9 gaming headset priced from 650.000₫ – 1.000.000₫ by edition. Carefully inspected and securely packed before dispatch with 6 – 12 month warranty coverage.",
    highlights: [
      "Gaming headset for entertainment & competitive play",
      "Edition pricing: 650.000₫ – 1.000.000₫",
      "6 – 12 month warranty · Clear connection guidance",
    ],
  },
  "mchose-v9-pro-v2": {
    statusLabel: "GAMING HEADSET",
    shortSummary: "V2 gaming headset · Clear straightforward pricing",
    modalDescription:
      "Mchose V9 Pro V2 gaming headset available at a reference price of 950.000₫ at MÈO GAMING GEAR. Comes with direct support, fast/express shipping, and 6 – 12 month warranty.",
    highlights: [
      "V2 gaming headset refined for daily gaming setups",
      "Reference price: 950.000₫",
      "Careful packaging · Dedicated post-sale Q&A",
    ],
  },
};

export const TRUST_PILLARS_EN: Record<string, TrustPillarTranslation> = {
  "bao-hanh": {
    kicker: "WARRANTY POLICY",
    title: "6 – 12 Month Warranty",
    description: "6–12 month warranty coverage tailored to each product category.",
  },
  "giao-hang": {
    kicker: "SAFE & FAST SHIPPING",
    title: "Fast Delivery",
    description: "Carefully packaged with fast and express shipping support.",
  },
  "ho-tro": {
    kicker: "DEDICATED AFTER-SALES",
    title: "Dedicated Support",
    description:
      "Connection setup guides, answering all questions, software setup, and keyboard customization.",
  },
};

export const STORE_CHANNELS_EN: Record<string, ChannelTranslation> = {
  shopee: {
    badgeText: "OFFICIAL ORDER STORE",
    description:
      "Order online effortlessly, browse available variants, and apply platform vouchers.",
    ctaLabel: "Visit Shopee Store",
  },
  tiktok: {
    badgeText: "VIDEOS & SHOWCASE",
    description:
      "Watch hands-on videos, keyboard sound tests, and updates on newly arrived gaming gear.",
    ctaLabel: "Watch on TikTok",
  },
  facebook: {
    badgeText: "UPDATES & PRE-ORDERS",
    description:
      "Follow in-stock drops, pre-order schedules, and message our page directly.",
    ctaLabel: "Open Facebook Page",
  },
  zalo: {
    badgeText: "DIRECT CONSULTATION",
    description:
      "Get personalized gear advice, quick quotes, pairing help, and keyboard customization.",
    ctaLabel: "Chat on Zalo",
  },
};

export const DRIVERS_EN: Record<string, DriverTranslation> = {
  "atk-hub-latest": {
    kicker: "OFFICIAL DRIVER · ATK ECOSYSTEM",
    title: "ATK HUB v3.1.13",
    description:
      "Unified hub software for ATK RS7 Air HE keyboard, ATK X1v2 / ATK A9 gaming mice, and ATK N9 headset. Configure keymaps, DPI, lighting, and firmware.",
    primaryLabel: "Download ATK HUB v3.1.13",
    secondaryLabel: "Backup ATK HUB package (163.4 MB)",
  },
  "fgg-hub-madlions": {
    kicker: "DRIVER · MADLIONS HE KEYBOARD",
    title: "FGG-HUB v1.2.2 Setup",
    description:
      "Official FGG-HUB software for Madlions Mad68v2 — tune Rapid Trigger, actuation point, RGB lighting, and custom macros.",
    primaryLabel: "Download FGG-HUB v1.2.2",
  },
  "mchose-hub": {
    kicker: "DRIVER · MCHOSE ECOSYSTEM",
    title: "MCHOSE HUB Setup",
    description:
      "Official MCHOSE HUB suite for the ACE75 HE keyboard and Mchose V9 Pro V2 gaming headset. Customize tournament profiles, EQ, and RGB effortlessly.",
    primaryLabel: "Download MCHOSE HUB",
  },
  "aula-f75-setup": {
    kicker: "DRIVER · 75% MECHANICAL",
    title: "AULA F75 Setup v2.0",
    description:
      "Official software for the standard Aula F75 mechanical keyboard — customize RGB effects, key remapping, and onboard macros.",
    primaryLabel: "Download AULA F75 v2.0",
    secondaryLabel: "Aula F75 Max edition (8.2 MB)",
  },
  "aula-f75-max-pack": {
    kicker: "DRIVER & VIDEO · AULA F75 MAX",
    title: "Aula F75 Max + Setup Video",
    description:
      "Dedicated driver package for the Aula F75 Max edition paired with a step-by-step video walkthrough for pairing and software setup.",
    primaryLabel: "Download F75 Max Driver",
    secondaryLabel: "Watch setup video",
  },
  "aula-s75-pro-pack": {
    kicker: "DRIVER & VIDEO · 75% MECHANICAL",
    title: "Aula S75 Pro + Setup Video",
    description:
      "Driver suite for Aula S75 / S75 Pro complete with an application tutorial video for setting up mini screen visuals, GIFs, and shortcuts.",
    primaryLabel: "Download Aula S75 Pro Driver",
    secondaryLabel: "Watch app tutorial video",
  },
  "aula-mice-suite": {
    kicker: "DRIVER · AULA MICE",
    title: "AULA Gaming Mouse Drivers",
    description:
      "Software collection for DPI, polling rate, and button macros across Aula SC580SE, S35 Pro, SC360, and SC620 mice.",
    fileMeta: "4 installer packages (.rar) · Chuột Aula folder",
    primaryLabel: "Open Aula Mice Folder",
    secondaryLabel: "Quick download SC620 v1.2.2",
  },
  "smailwolf-m3-mouse": {
    kicker: "DRIVER · GAMING MOUSE",
    title: "SMAILWOLF M3 v1.3.2",
    description:
      "Driver utility to configure DPI stages, polling response, and button mappings for the SMAILWOLF M3 mouse.",
    primaryLabel: "Download SMAILWOLF M3",
  },
  "ipi-piao-mouse": {
    kicker: "DRIVER · GAMING MOUSE",
    title: "IPI PIAO v1.0.0.9",
    description: "Configuration software for the IPI PIAO gaming mouse (v1.0.0.9).",
    primaryLabel: "Download IPI PIAO v1.0.0.9",
  },
  "guide-doc-22p": {
    kicker: "GUIDE · SHORTCUT HANDBOOK",
    title: "Keyboard User Manual Collection (22 pages)",
    description:
      "Shortcut tables, tri-mode pairing, and LED controls for popular models: RK R75, Aula Fire 75/S87/S98 Pro, AJAZZ AK820/AK870/AK980, Monka, Ganss, Stars 75, VTER...",
    fileMeta: "22-page DOCX handbook · 40 KB",
    primaryLabel: "Open Handbook Document",
    secondaryLabel: "Open GIF Setup Guide Folder",
  },
  "guide-gif-s87-ak980": {
    kicker: "VIDEO GUIDE · SCREEN & GIF",
    title: "GIF Upload Guide (Aula S87, Ajazz AK980)",
    description:
      "Step-by-step video showing how to upload and sync animated GIFs onto the mini displays of Aula S87 Pro and Ajazz AK980.",
    primaryLabel: "Watch GIF Setup Video",
    secondaryLabel: "Aula S87 Pro screen video",
  },
  "guide-via-a75max": {
    kicker: "VIDEO GUIDE · VIA / JSON",
    title: "VIA Setup for A75 Max",
    description:
      "Walkthrough video explaining how to load the JSON definition and connect the A75 Max keyboard in VIA.",
    primaryLabel: "Watch VIA Setup Video",
    secondaryLabel: "Download VIA-A75MAX.json",
  },
  "web-via-links": {
    kicker: "WEB DRIVER · ONLINE QMK / VIA",
    title: "Web QMK / VIA Portals (RK R75 & VTER Fighting 68)",
    description:
      "Configure lighting, macros, and switch sensitivity directly in your browser with no installation required (extracted from our Drive handbook).",
    primaryLabel: "Open Web QMK (RK R75)",
    secondaryLabel: "Open Web VIA (VTER Fighting 68)",
  },
  "aula-other-keyboards": {
    kicker: "DRIVER ARCHIVE · AULA SERIES",
    title: "Other AULA Keyboards (F99, F108, S87, S98, L99...)",
    description:
      "Complete installers for Aula F99, F108 / F108 Pro, Fire 75, Nova 75, S87 Pro, S98 Pro, L99, and F87 Pro V2 Reset with pairing videos.",
    fileMeta: "App Aula folder · 10 packages + 6 subfolders",
    primaryLabel: "Open App Aula Folder",
    secondaryLabel: "Quick download Aula F99 v2.0",
  },
  "ajazz-series": {
    kicker: "DRIVER ARCHIVE · AJAZZ SERIES",
    title: "AJAZZ Keyboard Drivers",
    description:
      "Includes drivers for AK820 (Screen, No-Screen, Single LED, Pro, Max Plus), AK650, AK870, AK980 Plus/Pro, and MK87.",
    fileMeta: "APP AJAZZ folder · 10 files (.rar)",
    primaryLabel: "Open APP AJAZZ Folder",
    secondaryLabel: "Quick download AK820 Pro RGB v1.2",
  },
  "leobog-series": {
    kicker: "DRIVER ARCHIVE · LEOBOG SERIES",
    title: "LEOBOG Drivers & Firmware",
    description:
      "Drivers for Hi75, Hi75C, Hi8 SE, AMG65 (including LCD screen firmware v1.31), and LEOBOG ONE v2.0.",
    fileMeta: "LEOBOG folder · 5 drivers + AMG65 Firmware",
    primaryLabel: "Open LEOBOG Folder",
    secondaryLabel: "Quick download LEOBOG Hi75",
  },
  "xinmeng-attackshark-series": {
    kicker: "DRIVER ARCHIVE · XINMENG & ATTACK SHARK",
    title: "XINMENG & Attack Shark Drivers",
    description:
      "Covers M75 (Pro & Standard), M87, X98 Pro, Attack Shark K86 RGB plus sample LED & GIF profiles.",
    fileMeta: "APP XINMENG folder · 8 files",
    primaryLabel: "Open APP XINMENG Folder",
    secondaryLabel: "Quick download M75 Pro",
  },
  "monka-series": {
    kicker: "DRIVER ARCHIVE · MONKA SERIES",
    title: "Monka Keyboard Drivers",
    description:
      "Drivers for Monka 3075 Pro, MK3067 Pro, MK3098 Pro, Monka K75, Monka K100, and the VIA JSON file for A75 Max.",
    fileMeta: "APP Monka folder · 6 files",
    primaryLabel: "Open APP Monka Folder",
    secondaryLabel: "Quick download Monka K75",
  },
  "weikav-series": {
    kicker: "DRIVER ARCHIVE · WEIKAV SERIES",
    title: "Weikav Drivers & Screen Time Sync",
    description:
      "WK75, WK87, D75 3M drivers, Stars 75 VIA package, TFTTimeSync clock sync utility for WK75 Pro, and video guide.",
    fileMeta: "Weikav folder · 6 files + WK75 subfolder",
    primaryLabel: "Open Weikav Folder",
    secondaryLabel: "WK75 clock sync video",
  },
  "heiji-yunzii-series": {
    kicker: "DRIVER ARCHIVE · HEIJI SNAKE & YUNZII",
    title: "Heiji Snake (AL65, AL75, YG102) & Yunzii AL80",
    description:
      "Drivers for Heiji Snake AL65, AL75 3M, YG102 alongside LCD screen software & QMK package for Yunzii AL80.",
    fileMeta: "APP Heiji Snake (3 files) · Yunzii Al80 (2 files)",
    primaryLabel: "Open Heiji Snake Folder",
    secondaryLabel: "Open Yunzii AL80 Folder",
  },
  "vgn-rk-other-hubs": {
    kicker: "DRIVER ARCHIVE · VGN, RK, GANSS & MORE",
    title: "VGN VHUB, Royal Kludge (RK), GANSS, LINGBAO...",
    description:
      "Includes VGN VHUB v3.0.4 (139 MB), App RK (31.9 MB), GANSS GS3075T, LINGBAO K98, BK98, FG87, K75Pro, Kw75s, and A3.",
    primaryLabel: "Download VGN VHUB v3.0.4",
    secondaryLabel: "Download App RK (31.9 MB)",
  },
};

export function getUiCopy(lang: Language) {
  return UI_COPY[lang];
}
