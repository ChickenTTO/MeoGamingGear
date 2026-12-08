export type CategoryId =
  | "all"
  | "ban-phim-co-75"
  | "ban-phim-he"
  | "chuot-gaming"
  | "tai-nghe-gaming";

export type ProductCategoryId = Exclude<CategoryId, "all">;

export type HardwareSilhouetteType =
  | "keyboard-he-flagship"
  | "keyboard-he-68"
  | "keyboard-he-75"
  | "keyboard-75-f"
  | "keyboard-75-s"
  | "mouse-ergo-pro"
  | "mouse-symm"
  | "headset-studio"
  | "headset-pro";

export interface Product {
  id: string;
  slug: string;
  name: string;
  categoryId: ProductCategoryId;
  categoryLabel: string;
  /** Text-only status marker rendered in Copper New (#b64400) for HE/Flagship or Ash (#86868b) otherwise */
  statusLabel: string;
  statusTone: "copper" | "ash";
  isFlagship?: boolean;
  /** Formatted VND price string with tabular numerals */
  priceDisplay: string;
  /** Concise 1-line summary shown on product cards */
  shortSummary: string;
  /** Extended factual overview for the Quick-View Modal */
  modalDescription: string;
  /** Quick factual tags displayed inside the Quick-View Modal */
  highlights: string[];
  /**
   * Drop a real studio image into `public/images/products/<filename>` matching this path.
   * The app automatically checks whether the file exists and switches from the rim-lit
   * studio hardware silhouette to `next/image` with zero broken image requests.
   */
  image: string;
  silhouette: HardwareSilhouetteType;
  /** Individual channel links — update per-product URLs anytime */
  shopeeUrl: string;
  tiktokUrl: string;
  zaloUrl: string;
}

export interface CategoryOption {
  id: CategoryId;
  label: string;
}

export interface TrustPillar {
  id: string;
  icon: "shield" | "truck" | "headphones";
  kicker: string;
  title: string;
  description: string;
}

export interface HighlightSlideConfig {
  productId: string;
  eyebrow: string;
  description: string;
}

export interface StoreChannel {
  id: "shopee" | "tiktok" | "facebook" | "zalo";
  name: string;
  handle: string;
  description: string;
  ctaLabel: string;
  url: string;
  badgeText: string;
}

export const BRAND_INFO = {
  name: "MÈO GAMING GEAR",
  slogan: "Gõ là thích – Click là mê!",
  heroStatement: "Gõ là thích – Click là mê.",
  shopDescription:
    "Chuyên bàn phím cơ, chuột gaming và các sản phẩm Gaming – Nhận Order",
  logoPath: "/images/logo.png",
  address: "8A/21/273 Đằng Hải – Hải An – Hải Phòng",
  hotlineDisplay: "0386.156.266",
  hotlineTel: "tel:0386156266",
  email: "meogaminggear96@gmail.com",
  emailHref: "mailto:meogaminggear96@gmail.com",
  channels: {
    shopee: "https://shope.ee/2L5zk6Dswj",
    tiktok: "https://www.tiktok.com/@meogaminggear",
    facebook: "https://www.facebook.com/meogaminggear96",
    zalo: "https://zalo.me/0386156266",
  },
} as const;

export const FLAGSHIP_HERO = {
  eyebrow: "SẢN PHẨM CHỦ LỰC · BÀN PHÍM HE",
  productName: "ATK RS7 Air",
  displayStatement: "Gõ là thích – Click là mê.",
  subtitle:
    "ATK RS7 Air – Bàn phím HE hiệu năng cao, tốc độ phản hồi vượt trội, làm chủ mọi trận đấu trong từng cú chạm.",
  priceLabel: "Giá tham khảo: 1.800.000₫",
  productId: "atk-rs7-air",
} as const;

export const CATEGORIES: CategoryOption[] = [
  { id: "all", label: "Tất cả" },
  { id: "ban-phim-co-75", label: "Bàn phím cơ 75%" },
  { id: "ban-phim-he", label: "Bàn phím HE" },
  { id: "chuot-gaming", label: "Chuột Gaming" },
  { id: "tai-nghe-gaming", label: "Tai nghe Gaming" },
];

export const PRODUCTS: Product[] = [
  {
    id: "atk-rs7-air",
    slug: "atk-rs7-air",
    name: "ATK RS7 Air",
    categoryId: "ban-phim-he",
    categoryLabel: "Bàn phím HE",
    statusLabel: "FLAGSHIP · BÀN PHÍM HE",
    statusTone: "copper",
    isFlagship: true,
    priceDisplay: "1.800.000₫",
    shortSummary: "Bàn phím HE hiệu năng cao · Phản hồi vượt trội",
    modalDescription:
      "Sản phẩm chủ lực tại MÈO GAMING GEAR. ATK RS7 Air – Bàn phím HE hiệu năng cao, tốc độ phản hồi vượt trội, làm chủ mọi trận đấu trong từng cú chạm.",
    highlights: [
      "Sản phẩm chủ lực dòng Bàn phím HE",
      "Bảo hành 6 – 12 tháng theo chính sách shop",
      "Hỗ trợ hướng dẫn kết nối, cài đặt & tùy chỉnh bàn phím",
    ],
    image: "/images/products/atk-rs7-air.png",
    silhouette: "keyboard-he-flagship",
    shopeeUrl:
      "https://shopee.vn/-NEW-SEAL-B%C3%A0n-ph%C3%ADm-Gaming-ATK-RS7-RS6-Air-%E2%80%93-8K-Polling-Rate-RT-0-001mm-Esports-Hall-Effect-Keyboard-i.1040057440.54058896162?extraParams=%7B%22display_model_id%22%3A370948903390%2C%22model_selection_logic%22%3A3%7D&image_ids=vn-11134207-81ztc-mn32qhqq0lqa55",
    tiktokUrl: BRAND_INFO.channels.tiktok,
    zaloUrl: BRAND_INFO.channels.zalo,
  },
  {
    id: "aula-f75",
    slug: "aula-f75",
    name: "Aula F75",
    categoryId: "ban-phim-co-75",
    categoryLabel: "Bàn phím cơ 75%",
    statusLabel: "BÀN PHÍM CƠ 75%",
    statusTone: "ash",
    priceDisplay: "700.000₫ – 800.000₫",
    shortSummary: "Bàn phím cơ layout 75% · Đa phiên bản lựa chọn",
    modalDescription:
      "Mẫu bàn phím cơ 75% được ưa chuộng trong tầm giá phổ thông tại MÈO GAMING GEAR. Giá dao động theo từng phiên bản phối màu và switch, nhắn Zalo để shop tư vấn chi tiết.",
    highlights: [
      "Layout 75% gọn gàng cho bàn làm việc & góc gaming",
      "Giá theo từng phiên bản: 700.000₫ – 800.000₫",
      "Hỗ trợ cài đặt, kết nối & bảo hành 6 – 12 tháng",
    ],
    image: "/images/products/aula-f75.png",
    silhouette: "keyboard-75-f",
    shopeeUrl: BRAND_INFO.channels.shopee,
    tiktokUrl: BRAND_INFO.channels.tiktok,
    zaloUrl: BRAND_INFO.channels.zalo,
  },
  {
    id: "aula-s75",
    slug: "aula-s75",
    name: "Aula S75",
    categoryId: "ban-phim-co-75",
    categoryLabel: "Bàn phím cơ 75%",
    statusLabel: "BÀN PHÍM CƠ 75%",
    statusTone: "ash",
    priceDisplay: "800.000₫ – 1.000.000₫",
    shortSummary: "Bàn phím cơ layout 75% · Tối ưu trải nghiệm gõ",
    modalDescription:
      "Dòng bàn phím cơ 75% nổi bật với mức giá 800.000₫ – 1.000.000₫ tùy phiên bản. Được đóng gói cẩn thận, hỗ trợ giao nhanh/hỏa tốc và hướng dẫn tùy chỉnh tận tình.",
    highlights: [
      "Layout 75% cân bằng giữa chơi game và gõ văn bản",
      "Giá theo từng phiên bản: 800.000₫ – 1.000.000₫",
      "Bảo hành 6 – 12 tháng · Hỗ trợ cài đặt đầy đủ",
    ],
    image: "/images/products/aula-s75.png",
    silhouette: "keyboard-75-s",
    shopeeUrl: BRAND_INFO.channels.shopee,
    tiktokUrl: BRAND_INFO.channels.tiktok,
    zaloUrl: BRAND_INFO.channels.zalo,
  },
  {
    id: "madlions-mad68v2",
    slug: "madlions-mad68v2",
    name: "Madlions Mad68v2",
    categoryId: "ban-phim-he",
    categoryLabel: "Bàn phím HE",
    statusLabel: "BÀN PHÍM HE",
    statusTone: "copper",
    priceDisplay: "800.000₫",
    shortSummary: "Bàn phím HE nhỏ gọn · Tối ưu không gian rê chuột",
    modalDescription:
      "Lựa chọn bàn phím HE dễ tiếp cận dành cho game thủ yêu thích tốc độ phản hồi và bố cục gọn nhẹ. Liên hệ MÈO GAMING GEAR để được tư vấn và hỗ trợ tinh chỉnh phím.",
    highlights: [
      "Dòng Bàn phím HE nhỏ gọn cho góc chơi game",
      "Giá tham khảo: 800.000₫",
      "Hỗ trợ cài đặt & tùy chỉnh bàn phím tận tình",
    ],
    image: "/images/products/madlions-mad68v2.png",
    silhouette: "keyboard-he-68",
    shopeeUrl: BRAND_INFO.channels.shopee,
    tiktokUrl: BRAND_INFO.channels.tiktok,
    zaloUrl: BRAND_INFO.channels.zalo,
  },
  {
    id: "ace75",
    slug: "ace75",
    name: "ACE75",
    categoryId: "ban-phim-he",
    categoryLabel: "Bàn phím HE",
    statusLabel: "BÀN PHÍM HE",
    statusTone: "copper",
    priceDisplay: "1.450.000₫",
    shortSummary: "Bàn phím HE layout 75% · Hiệu năng ổn định",
    modalDescription:
      "Bàn phím HE bố cục 75% tiện dụng, đáp ứng nhu cầu thi đấu lẫn sử dụng hàng ngày. MÈO GAMING GEAR hỗ trợ hướng dẫn kết nối, thiết lập phần mềm và bảo hành minh bạch.",
    highlights: [
      "Bàn phím HE layout 75% tiện dụng",
      "Giá tham khảo: 1.450.000₫",
      "Đóng gói cẩn thận · Hỗ trợ giao nhanh/hỏa tốc",
    ],
    image: "/images/products/ace75.png",
    silhouette: "keyboard-he-75",
    shopeeUrl: BRAND_INFO.channels.shopee,
    tiktokUrl: BRAND_INFO.channels.tiktok,
    zaloUrl: BRAND_INFO.channels.zalo,
  },
  {
    id: "atk-x1v2",
    slug: "atk-x1v2",
    name: "ATK X1v2",
    categoryId: "chuot-gaming",
    categoryLabel: "Chuột Gaming",
    statusLabel: "CHUỘT GAMING",
    statusTone: "ash",
    priceDisplay: "900.000₫ – 1.350.000₫",
    shortSummary: "Chuột Gaming hiệu năng cao · Nhiều phiên bản",
    modalDescription:
      "Dòng chuột Gaming ATK X1v2 với nhiều tùy chọn phiên bản từ 900.000₫ – 1.350.000₫. Nhắn trực tiếp qua Zalo hoặc ghé gian hàng Shopee để chọn bản phù hợp nhất.",
    highlights: [
      "Dòng Chuột Gaming được game thủ tin chọn",
      "Giá theo từng phiên bản: 900.000₫ – 1.350.000₫",
      "Bảo hành 6 – 12 tháng · Tư vấn chọn phiên bản",
    ],
    image: "/images/products/atk-x1v2.png",
    silhouette: "mouse-ergo-pro",
    shopeeUrl: BRAND_INFO.channels.shopee,
    tiktokUrl: BRAND_INFO.channels.tiktok,
    zaloUrl: BRAND_INFO.channels.zalo,
  },
  {
    id: "atk-a9",
    slug: "atk-a9",
    name: "ATK A9",
    categoryId: "chuot-gaming",
    categoryLabel: "Chuột Gaming",
    statusLabel: "CHUỘT GAMING",
    statusTone: "ash",
    priceDisplay: "500.000₫ – 1.300.000₫",
    shortSummary: "Chuột Gaming linh hoạt · Dải phiên bản rộng",
    modalDescription:
      "ATK A9 mang đến nhiều mức cấu hình linh hoạt từ 500.000₫ – 1.300.000₫, dễ dàng lựa chọn theo ngân sách và nhu cầu chiến game. Hỗ trợ kiểm tra hàng & tư vấn chi tiết qua Zalo.",
    highlights: [
      "Đa dạng phiên bản phù hợp nhiều mức ngân sách",
      "Giá theo từng phiên bản: 500.000₫ – 1.300.000₫",
      "Giao hàng nhanh/hỏa tốc · Hỗ trợ kết nối tận tình",
    ],
    image: "/images/products/atk-a9.png",
    silhouette: "mouse-symm",
    shopeeUrl: BRAND_INFO.channels.shopee,
    tiktokUrl: BRAND_INFO.channels.tiktok,
    zaloUrl: BRAND_INFO.channels.zalo,
  },
  {
    id: "atk-n9",
    slug: "atk-n9",
    name: "ATK N9",
    categoryId: "tai-nghe-gaming",
    categoryLabel: "Tai nghe Gaming",
    statusLabel: "TAI NGHE GAMING",
    statusTone: "ash",
    priceDisplay: "650.000₫ – 1.000.000₫",
    shortSummary: "Tai nghe Gaming · Đa tùy chọn phiên bản",
    modalDescription:
      "Mẫu tai nghe Gaming ATK N9 với mức giá 650.000₫ – 1.000.000₫ tùy phiên bản. Được kiểm tra kỹ, đóng gói cẩn thận trước khi giao và đi kèm bảo hành 6 – 12 tháng.",
    highlights: [
      "Tai nghe Gaming cho nhu cầu giải trí & thi đấu",
      "Giá theo từng phiên bản: 650.000₫ – 1.000.000₫",
      "Bảo hành 6 – 12 tháng · Hướng dẫn kết nối chi tiết",
    ],
    image: "/images/products/atk-n9.png",
    silhouette: "headset-studio",
    shopeeUrl: BRAND_INFO.channels.shopee,
    tiktokUrl: BRAND_INFO.channels.tiktok,
    zaloUrl: BRAND_INFO.channels.zalo,
  },
  {
    id: "mchose-v9-pro-v2",
    slug: "mchose-v9-pro-v2",
    name: "Mchose V9 Pro V2",
    categoryId: "tai-nghe-gaming",
    categoryLabel: "Tai nghe Gaming",
    statusLabel: "TAI NGHE GAMING",
    statusTone: "ash",
    priceDisplay: "950.000₫",
    shortSummary: "Tai nghe Gaming phiên bản V2 · Giá rõ ràng",
    modalDescription:
      "Tai nghe Gaming Mchose V9 Pro V2 có giá tham khảo 950.000₫ tại MÈO GAMING GEAR. Hỗ trợ tư vấn trực tiếp, giao nhanh/hỏa tốc và bảo hành 6 – 12 tháng.",
    highlights: [
      "Tai nghe Gaming phiên bản V2 tối ưu cho góc máy",
      "Giá tham khảo: 950.000₫",
      "Đóng gói cẩn thận · Hỗ trợ giải đáp mọi thắc mắc",
    ],
    image: "/images/products/mchose-v9-pro-v2.png",
    silhouette: "headset-pro",
    shopeeUrl: BRAND_INFO.channels.shopee,
    tiktokUrl: BRAND_INFO.channels.tiktok,
    zaloUrl: BRAND_INFO.channels.zalo,
  },
];

export const HIGHLIGHT_SLIDES: HighlightSlideConfig[] = [
  {
    productId: "atk-rs7-air",
    eyebrow: "BÀN PHÍM HE · FLAGSHIP",
    description:
      "Bàn phím HE hiệu năng cao, tốc độ phản hồi vượt trội, làm chủ mọi trận đấu trong từng cú chạm.",
  },
  {
    productId: "aula-f75",
    eyebrow: "BÀN PHÍM CƠ 75%",
    description:
      "Bàn phím cơ 75% gọn gàng, cảm giác gõ êm ái, lựa chọn quốc dân cho mọi góc máy.",
  },
  {
    productId: "aula-s75",
    eyebrow: "BÀN PHÍM CƠ 75%",
    description:
      "Bàn phím cơ 75% nâng cấp tinh tế, thiết kế hiện đại cho cả chơi game lẫn làm việc.",
  },
  {
    productId: "ace75",
    eyebrow: "BÀN PHÍM HE",
    description:
      "Bàn phím HE 75% hiệu năng ổn định, phản hồi chính xác cho các tựa game tốc độ cao.",
  },
  {
    productId: "madlions-mad68v2",
    eyebrow: "BÀN PHÍM HE",
    description:
      "Bàn phím HE gọn nhẹ, dễ tiếp cận cho game thủ muốn trải nghiệm tốc độ phản hồi nhanh.",
  },
  {
    productId: "atk-x1v2",
    eyebrow: "CHUỘT GAMING",
    description:
      "Chuột gaming form công thái học linh hoạt, kiểm soát chuẩn xác trong từng pha vẩy chuột.",
  },
  {
    productId: "mchose-v9-pro-v2",
    eyebrow: "TAI NGHE GAMING",
    description:
      "Tai nghe gaming âm thanh rõ nét, đeo êm lâu không mỏi cho những phiên chơi dài.",
  },
];

export const TRUST_PILLARS: TrustPillar[] = [
  {
    id: "bao-hanh",
    icon: "shield",
    kicker: "CHÍNH SÁCH BẢO HÀNH",
    title: "Bảo hành 6 – 12 tháng",
    description: "Bảo hành 6–12 tháng đối với từng loại sản phẩm.",
  },
  {
    id: "giao-hang",
    icon: "truck",
    kicker: "VẬN CHUYỂN AN TOÀN",
    title: "Giao hàng nhanh chóng",
    description: "Đóng gói cẩn thận, hỗ trợ giao hàng nhanh/hỏa tốc.",
  },
  {
    id: "ho-tro",
    icon: "headphones",
    kicker: "ĐỒNG HÀNH SAU BÁN",
    title: "Hỗ trợ tận tình",
    description:
      "Hướng dẫn kết nối, giải đáp mọi thắc mắc, cài đặt và tùy chỉnh bàn phím.",
  },
];

export const STORE_CHANNELS: StoreChannel[] = [
  {
    id: "shopee",
    name: "Shopee",
    handle: "shope.ee/2L5zk6Dswj",
    description:
      "Đặt mua trực tuyến nhanh gọn, xem sẵn các phiên bản sản phẩm và ưu đãi sàn.",
    ctaLabel: "Ghé gian hàng Shopee",
    url: BRAND_INFO.channels.shopee,
    badgeText: "KÊNH ĐẶT HÀNG CHÍNH THỨC",
  },
  {
    id: "tiktok",
    name: "TikTok",
    handle: "@meogaminggear",
    description:
      "Xem video trên tay thực tế, sound test bàn phím và cập nhật các mẫu gear mới.",
    ctaLabel: "Xem kênh TikTok",
    url: BRAND_INFO.channels.tiktok,
    badgeText: "VIDEO & SHOWCASE",
  },
  {
    id: "facebook",
    name: "Facebook Page",
    handle: "meogaminggear96",
    description:
      "Theo dõi thông tin hàng sẵn, lịch nhận Order và nhắn tin trực tiếp với shop.",
    ctaLabel: "Mở Facebook Page",
    url: BRAND_INFO.channels.facebook,
    badgeText: "CẬP NHẬT & NHẬN ORDER",
  },
  {
    id: "zalo",
    name: "Zalo / Hotline",
    handle: "0386.156.266",
    description:
      "Tư vấn chọn gear theo nhu cầu, báo giá nhanh, hỗ trợ kết nối và cài đặt phím.",
    ctaLabel: "Nhắn Zalo tư vấn",
    url: BRAND_INFO.channels.zalo,
    badgeText: "TƯ VẤN TRỰC TIẾP",
  },
];
