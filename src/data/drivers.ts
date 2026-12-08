export type DriverFilterTab =
  | "featured"
  | "keyboard"
  | "mouse"
  | "headset"
  | "guide"
  | "order-brands";

export type DriverKind = "driver" | "video" | "web-via" | "guide-doc" | "folder";

export interface DriverActionLink {
  label: string;
  url: string;
  kind: DriverKind;
  meta?: string;
}

export interface DriverEntry {
  id: string;
  /** Short category kicker shown at top-left */
  kicker: string;
  /** Primary display title of the driver / software / guide */
  title: string;
  /** Brand grouping for search and visual context */
  brand: string;
  /** Concise description in Vietnamese */
  description: string;
  /** Exact filename(s) or package info from Google Drive */
  fileMeta: string;
  /** Compatible product IDs from src/data/products.ts (if matches showcased gear) */
  productIds: string[];
  /** Human-readable compatible model tags */
  compatibleModels: string[];
  /** Tabs under which this item appears */
  tabs: DriverFilterTab[];
  /** Highlights showcased-product drivers in Copper New (#b64400) */
  isFeaturedProductDriver?: boolean;
  /** Primary download / open action */
  primaryAction: DriverActionLink;
  /** Optional secondary link (backup version, video guide, or Drive folder) */
  secondaryAction?: DriverActionLink;
  /** Extra keywords for instant search (Vietnamese / model aliases) */
  searchKeywords: string[];
}

export const DRIVE_ROOT_URL =
  "https://drive.google.com/drive/folders/1DTC0pGts9tZT9FGJy8rVn0p-LTWYoVty";

export const DRIVER_TABS: { id: DriverFilterTab; label: string }[] = [
  { id: "featured", label: "Sản phẩm trên web" },
  { id: "keyboard", label: "Bàn phím" },
  { id: "mouse", label: "Chuột Gaming" },
  { id: "headset", label: "Tai nghe" },
  { id: "guide", label: "Hướng dẫn & VIA" },
  { id: "order-brands", label: "Hãng khác (Order)" },
];

export const DRIVER_ENTRIES: DriverEntry[] = [
  // =========================================================================
  // 1. SHOWCASED PRODUCTS ON MÈO GAMING GEAR (9/9 PRODUCTS MATCHED)
  // =========================================================================
  {
    id: "atk-hub-latest",
    kicker: "DRIVER CHÍNH THỨC · HỆ SINH THÁI ATK",
    title: "ATK HUB v3.1.13",
    brand: "ATK",
    description:
      "Phần mềm trung tâm dùng chung cho bàn phím HE ATK RS7 Air, chuột gaming ATK X1v2 / ATK A9 và tai nghe gaming ATK N9. Hỗ trợ tùy chỉnh phím, DPI, LED và cập nhật firmware.",
    fileMeta: "atk-hub-3.1.13.rar · 145,8 MB",
    productIds: ["atk-rs7-air", "atk-x1v2", "atk-a9", "atk-n9"],
    compatibleModels: ["ATK RS7 Air", "ATK X1v2", "ATK A9", "ATK N9"],
    tabs: ["featured", "keyboard", "mouse", "headset"],
    isFeaturedProductDriver: true,
    primaryAction: {
      label: "Tải ATK HUB v3.1.13",
      url: "https://drive.google.com/file/d/1aQhHhBLem8RXyX7eBD2DKkEn5BAswscO/view",
      kind: "driver",
      meta: "145,8 MB",
    },
    secondaryAction: {
      label: "Bản ATK HUB dự phòng (163,4 MB)",
      url: "https://drive.google.com/file/d/1MQ4KQ0fPcAgl2rCzxKId7ed0V8SyyCWw/view",
      kind: "driver",
      meta: "163,4 MB",
    },
    searchKeywords: [
      "atk",
      "atk hub",
      "rs7",
      "rs7 air",
      "x1v2",
      "a9",
      "n9",
      "ban phim he",
      "chuot",
      "tai nghe",
    ],
  },
  {
    id: "fgg-hub-madlions",
    kicker: "DRIVER · BÀN PHÍM HE MADLIONS",
    title: "FGG-HUB v1.2.2 Setup",
    brand: "Madlions / FGG",
    description:
      "Phần mềm FGG-HUB chính thức cho dòng bàn phím HE Madlions Mad68v2 — tinh chỉnh Rapid Trigger, hành trình kích hoạt, LED RGB và macro phím.",
    fileMeta: "FGG-HUB-1.2.2-setup.rar · 331,4 MB",
    productIds: ["madlions-mad68v2"],
    compatibleModels: ["Madlions Mad68v2"],
    tabs: ["featured", "keyboard"],
    isFeaturedProductDriver: true,
    primaryAction: {
      label: "Tải FGG-HUB v1.2.2",
      url: "https://drive.google.com/file/d/1LzxKNkgVzuq-HaDN5udXexuCKUXUv0EG/view",
      kind: "driver",
      meta: "331,4 MB",
    },
    searchKeywords: [
      "madlions",
      "mad68",
      "mad68v2",
      "fgg",
      "fgg hub",
      "ban phim he",
      "rapid trigger",
    ],
  },
  {
    id: "mchose-hub",
    kicker: "DRIVER · HỆ SINH THÁI MCHOSE",
    title: "MCHOSE HUB Setup",
    brand: "MCHOSE",
    description:
      "Bộ phần mềm MCHOSE HUB dành cho bàn phím HE ACE75 và tai nghe gaming Mchose V9 Pro V2. Tùy chỉnh cấu hình thi đấu, EQ âm thanh và LED dễ dàng.",
    fileMeta: "MCHOSE HUB_setup.rar · 34,9 MB",
    productIds: ["ace75", "mchose-v9-pro-v2"],
    compatibleModels: ["ACE75", "Mchose V9 Pro V2"],
    tabs: ["featured", "keyboard", "headset"],
    isFeaturedProductDriver: true,
    primaryAction: {
      label: "Tải MCHOSE HUB",
      url: "https://drive.google.com/file/d/1q8uW1me13sL1Gregz7UxqJVEaLpOA2qx/view",
      kind: "driver",
      meta: "34,9 MB",
    },
    searchKeywords: [
      "mchose",
      "mchose hub",
      "ace75",
      "ace 75",
      "v9 pro",
      "v9 pro v2",
      "ban phim he",
      "tai nghe",
    ],
  },
  {
    id: "aula-f75-setup",
    kicker: "DRIVER · BÀN PHÍM CƠ 75%",
    title: "AULA F75 Setup v2.0",
    brand: "AULA",
    description:
      "Phần mềm chính thức cho bàn phím cơ Aula F75 bản tiêu chuẩn — tùy biến LED RGB, remap phím và lưu macro trực tiếp lên bộ nhớ phím.",
    fileMeta: "AULA F75 Setup v2.0 20230923.rar · 2,8 MB",
    productIds: ["aula-f75"],
    compatibleModels: ["Aula F75"],
    tabs: ["featured", "keyboard"],
    isFeaturedProductDriver: true,
    primaryAction: {
      label: "Tải AULA F75 v2.0",
      url: "https://drive.google.com/file/d/1CyIiM6zAiboWFz8j4XWNeAMJxAFkrvT_/view",
      kind: "driver",
      meta: "2,8 MB",
    },
    secondaryAction: {
      label: "Bản Aula F75 Max (8,2 MB)",
      url: "https://drive.google.com/file/d/1Dl6DYrwTx4IKVHlXQOHrBfhqfbuAn0XU/view",
      kind: "driver",
      meta: "8,2 MB",
    },
    searchKeywords: ["aula", "f75", "aula f75", "f75 max", "ban phim co 75"],
  },
  {
    id: "aula-f75-max-pack",
    kicker: "DRIVER & VIDEO · AULA F75 MAX",
    title: "Aula F75 Max + Video hướng dẫn",
    brand: "AULA",
    description:
      "Gói driver riêng dành cho phiên bản Aula F75 Max đi kèm video hướng dẫn chi tiết cách kết nối và cài đặt phần mềm.",
    fileMeta: "Aula F75 Max.rar (8,2 MB) · Video.mp4 (86,4 MB)",
    productIds: ["aula-f75"],
    compatibleModels: ["Aula F75 Max"],
    tabs: ["featured", "keyboard", "guide"],
    isFeaturedProductDriver: true,
    primaryAction: {
      label: "Tải driver F75 Max",
      url: "https://drive.google.com/file/d/1Dl6DYrwTx4IKVHlXQOHrBfhqfbuAn0XU/view",
      kind: "driver",
      meta: "8,2 MB",
    },
    secondaryAction: {
      label: "Xem video hướng dẫn",
      url: "https://drive.google.com/file/d/10Io8WPtkQQWjzEp7nnJ12EFXZjelyVH0/view",
      kind: "video",
      meta: "86,4 MB",
    },
    searchKeywords: ["aula", "f75 max", "aula f75", "video huong dan"],
  },
  {
    id: "aula-s75-pro-pack",
    kicker: "DRIVER & VIDEO · BÀN PHÍM CƠ 75%",
    title: "Aula S75 Pro + Video hướng dẫn",
    brand: "AULA",
    description:
      "Driver phần mềm dành cho dòng Aula S75 / S75 Pro kèm video hướng dẫn thao tác chi tiết trên ứng dụng để cài màn hình, GIF và phím tắt.",
    fileMeta: "Aula S75 Pro .rar (7,8 MB) · Video .mkv (58,1 MB)",
    productIds: ["aula-s75"],
    compatibleModels: ["Aula S75", "Aula S75 Pro"],
    tabs: ["featured", "keyboard", "guide"],
    isFeaturedProductDriver: true,
    primaryAction: {
      label: "Tải driver Aula S75 Pro",
      url: "https://drive.google.com/file/d/1e3xXIO3AtjtWmgFpxwQOejZdw0fihWML/view",
      kind: "driver",
      meta: "7,8 MB",
    },
    secondaryAction: {
      label: "Xem video hướng dẫn app",
      url: "https://drive.google.com/file/d/1aTP0oF6uRf7xOzP0SDxJX-mivH_9VxUJ/view",
      kind: "video",
      meta: "58,1 MB",
    },
    searchKeywords: ["aula", "s75", "aula s75", "s75 pro", "video huong dan", "ban phim co 75"],
  },

  // =========================================================================
  // 2. OTHER GAMING MICE IN GOOGLE DRIVE
  // =========================================================================
  {
    id: "aula-mice-suite",
    kicker: "DRIVER · CHUỘT AULA",
    title: "Bộ Driver Chuột AULA",
    brand: "AULA",
    description:
      "Tổng hợp phần mềm chỉnh DPI, polling rate và nút macro cho các dòng chuột gaming Aula SC580SE, S35 Pro, SC360 và SC620.",
    fileMeta: "4 gói cài đặt (.rar) · Thư mục Chuột Aula",
    productIds: [],
    compatibleModels: ["Aula SC580SE", "Aula S35 Pro", "Aula SC360", "Aula SC620"],
    tabs: ["mouse", "order-brands"],
    primaryAction: {
      label: "Mở thư mục Chuột Aula",
      url: "https://drive.google.com/drive/folders/1H0HqBLC2ix8-bzYQIueyQon8q0-HUbjt",
      kind: "folder",
    },
    secondaryAction: {
      label: "Tải nhanh SC620 v1.2.2",
      url: "https://drive.google.com/file/d/159ml4gvQBC_5KxZc0T4qsN4Zxltln6PU/view",
      kind: "driver",
      meta: "4,3 MB",
    },
    searchKeywords: ["chuot aula", "sc580se", "s35 pro", "sc360", "sc620", "mouse"],
  },
  {
    id: "smailwolf-m3-mouse",
    kicker: "DRIVER · CHUỘT GAMING",
    title: "SMAILWOLF M3 v1.3.2",
    brand: "SMAILWOLF",
    description:
      "Driver tinh chỉnh DPI, tốc độ phản hồi và cấu hình nút bấm cho chuột gaming SMAILWOLF M3.",
    fileMeta: "SMAILWOLF M3_1.3.2.rar · 4,3 MB",
    productIds: [],
    compatibleModels: ["SMAILWOLF M3"],
    tabs: ["mouse", "order-brands"],
    primaryAction: {
      label: "Tải SMAILWOLF M3",
      url: "https://drive.google.com/file/d/1GG66jeuu5oyLceIkXTsmMirgPEA2yY5R/view",
      kind: "driver",
      meta: "4,3 MB",
    },
    searchKeywords: ["smailwolf", "m3", "chuot", "mouse"],
  },
  {
    id: "ipi-piao-mouse",
    kicker: "DRIVER · CHUỘT GAMING",
    title: "IPI PIAO v1.0.0.9",
    brand: "IPI",
    description:
      "Phần mềm điều khiển chuột gaming IPI PIAO (bản cài đặt v1.0.0.9).",
    fileMeta: "IPI PIAO-1.0.0.9(1)鼠标驱动.zip · 9,9 MB",
    productIds: [],
    compatibleModels: ["IPI PIAO"],
    tabs: ["mouse", "order-brands"],
    primaryAction: {
      label: "Tải IPI PIAO v1.0.0.9",
      url: "https://drive.google.com/file/d/1xJ5klroJhZtH9RN3NjZ-mEwpWiQLdj2F/view",
      kind: "driver",
      meta: "9,9 MB",
    },
    searchKeywords: ["ipi", "piao", "chuot", "mouse"],
  },

  // =========================================================================
  // 3. GUIDES, VIDEO TUTORIALS & WEB VIA LINKS
  // =========================================================================
  {
    id: "guide-doc-22p",
    kicker: "TÀI LIỆU · TỔNG HỢP PHÍM TẮT",
    title: "Sổ tay Hướng dẫn sử dụng (22 trang)",
    brand: "MÈO GAMING GEAR",
    description:
      "Tổng hợp tổ hợp phím tắt, cách kết nối 3 mode và chỉnh LED cho nhiều dòng phím phổ biến: RK R75, Aula Fire 75/S87/S98 Pro, AJAZZ AK820/AK870/AK980, Monka, Ganss, Stars 75, VTER...",
    fileMeta: "Hướng dẫn sử dụng bàn phím Xinmeng M75.docx · 40 KB",
    productIds: [],
    compatibleModels: ["RK R75", "AJAZZ", "AULA", "Monka", "Ganss", "Stars 75", "VTER"],
    tabs: ["guide"],
    primaryAction: {
      label: "Mở tài liệu hướng dẫn",
      url: "https://drive.google.com/file/d/11QLzrm1IUaOD_hiMtvS7Vi36y-_HuRO1/view",
      kind: "guide-doc",
      meta: "22 trang",
    },
    secondaryAction: {
      label: "Mở thư mục Hướng dẫn cài GIF",
      url: "https://drive.google.com/drive/folders/1wf2TeDxfdN3-RMcbC7IPXL2tjwskK12-",
      kind: "folder",
    },
    searchKeywords: ["huong dan", "phim tat", "docx", "xinmeng", "rk r75", "stars 75", "ajazz", "monka"],
  },
  {
    id: "guide-gif-s87-ak980",
    kicker: "VIDEO HƯỚNG DẪN · CÀI MÀN & GIF",
    title: "Hướng dẫn cài ảnh GIF (Aula S87, Ajazz AK980)",
    brand: "Video hướng dẫn",
    description:
      "Video thao tác trực quan cách tải và đồng bộ ảnh động GIF lên màn hình mini trên bàn phím Aula S87 Pro và Ajazz AK980.",
    fileMeta: "Hướng dẫn cài ảnh gif Aula S87, Ajazz Ak980.mkv · 86,2 MB",
    productIds: [],
    compatibleModels: ["Aula S87 Pro", "Ajazz AK980"],
    tabs: ["guide"],
    primaryAction: {
      label: "Xem video cài ảnh GIF",
      url: "https://drive.google.com/file/d/1ConllJZ8t1JrXLq1-HJs4Sat4qWgGES5/view",
      kind: "video",
      meta: "86,2 MB",
    },
    secondaryAction: {
      label: "Video cài màn Aula S87 Pro",
      url: "https://drive.google.com/file/d/13XolQnnZJ-JuPrDjHqDPgHr00Y0tr0ps/view",
      kind: "video",
      meta: "97,1 MB",
    },
    searchKeywords: ["gif", "man hinh", "aula s87", "ajazz ak980", "video"],
  },
  {
    id: "guide-via-a75max",
    kicker: "VIDEO HƯỚNG DẪN · VIA / JSON",
    title: "Kết nối VIA cho A75 Max",
    brand: "Monka / VIA",
    description:
      "Video hướng dẫn nạp file JSON và kết nối cấu hình bàn phím qua giao diện VIA cho dòng A75 Max.",
    fileMeta: "Kết nối VIA A75 Max.mkv (50,1 MB) · VIA-A75MAX_K3610.json",
    productIds: [],
    compatibleModels: ["A75 Max"],
    tabs: ["guide", "keyboard"],
    primaryAction: {
      label: "Xem video kết nối VIA",
      url: "https://drive.google.com/file/d/1wJIy0STy7PgO79TguiFFtGxxg8CNLJxO/view",
      kind: "video",
      meta: "50,1 MB",
    },
    secondaryAction: {
      label: "Tải file VIA-A75MAX.json",
      url: "https://drive.google.com/file/d/1lDIZNedTpVrf9LbkeoFDXRZ8K6Xc-2m7/view",
      kind: "driver",
      meta: "6 KB",
    },
    searchKeywords: ["via", "a75 max", "json", "monka", "video"],
  },
  {
    id: "web-via-links",
    kicker: "WEB DRIVER · QMK / VIA TRỰC TUYẾN",
    title: "Link Web QMK / VIA (RK R75 & VTER Fighting 68)",
    brand: "Web Driver",
    description:
      "Cấu hình LED, macro và độ nhạy switch trực tiếp trên trình duyệt không cần cài app (trích xuất từ tài liệu hướng dẫn trong Drive).",
    fileMeta: "qmk.lewike.com · vter.driveall.cn",
    productIds: [],
    compatibleModels: ["RK R75", "VTER Fighting 68"],
    tabs: ["guide", "keyboard"],
    primaryAction: {
      label: "Mở Web QMK (RK R75)",
      url: "https://qmk.lewike.com/",
      kind: "web-via",
    },
    secondaryAction: {
      label: "Mở Web VIA (VTER Fighting 68)",
      url: "https://vter.driveall.cn/",
      kind: "web-via",
    },
    searchKeywords: ["web", "qmk", "via", "rk r75", "vter", "fighting 68", "lewike", "driveall"],
  },

  // =========================================================================
  // 4. ORDER BRANDS & OTHER KEYBOARD FAMILIES IN GOOGLE DRIVE
  // =========================================================================
  {
    id: "aula-other-keyboards",
    kicker: "KHO DRIVER · AULA SERIES",
    title: "Bàn phím AULA dòng khác (F99, F108, S87, S98, L99...)",
    brand: "AULA",
    description:
      "Đầy đủ bộ cài cho Aula F99, F108 / F108 Pro, Fire 75, Nova 75, S87 Pro, S98 Pro, L99 và bản Reset F87 Pro V2 cùng các video hướng dẫn kết nối.",
    fileMeta: "Thư mục App Aula · 10 gói cài + 6 thư mục con",
    productIds: [],
    compatibleModels: ["F99", "F108 Pro", "Fire 75", "Nova 75", "S87 Pro", "S98 Pro", "L99", "F87 Pro V2"],
    tabs: ["keyboard", "order-brands"],
    primaryAction: {
      label: "Mở thư mục App Aula",
      url: "https://drive.google.com/drive/folders/1rcJuv40ptPYIerk2oqNR84reqV8XoqEQ",
      kind: "folder",
    },
    secondaryAction: {
      label: "Tải nhanh Aula F99 v2.0",
      url: "https://drive.google.com/file/d/1eMkBWmHdWtAC_KljMlGzQld7JIS_Wz-6/view",
      kind: "driver",
      meta: "2,5 MB",
    },
    searchKeywords: ["aula", "f99", "f108", "f108 pro", "fire 75", "nova 75", "s87 pro", "s98 pro", "l99", "f87"],
  },
  {
    id: "ajazz-series",
    kicker: "KHO DRIVER · AJAZZ SERIES",
    title: "Bộ Driver Bàn phím AJAZZ",
    brand: "AJAZZ",
    description:
      "Bao gồm đầy đủ driver cho AK820 (bản màn, không màn, LED đơn, Pro, Max Plus), AK650, AK870, AK980 Plus/Pro và MK87.",
    fileMeta: "Thư mục APP AJAZZ · 10 file (.rar)",
    productIds: [],
    compatibleModels: ["AK820 / Pro / Max Plus", "AK650", "AK870", "AK980 Plus / Pro", "MK87"],
    tabs: ["keyboard", "order-brands"],
    primaryAction: {
      label: "Mở thư mục APP AJAZZ",
      url: "https://drive.google.com/drive/folders/1DPvQtMfonMrYsD5V7bEP6-nzmz2gE1BN",
      kind: "folder",
    },
    secondaryAction: {
      label: "Tải nhanh AK820 Pro RGB v1.2",
      url: "https://drive.google.com/file/d/1-dZ6MxHMMh2_0GugXBw0-trBtMqwrKtD/view",
      kind: "driver",
      meta: "27,7 MB",
    },
    searchKeywords: ["ajazz", "ak820", "ak820 pro", "ak820 max plus", "ak650", "ak870", "ak980", "mk87"],
  },
  {
    id: "leobog-series",
    kicker: "KHO DRIVER · LEOBOG SERIES",
    title: "Bộ Driver & Firmware LEOBOG",
    brand: "LEOBOG",
    description:
      "Driver cho Hi75, Hi75C, Hi8 SE, AMG65 (kèm firmware màn hình LCD v1.31) và LEOBOG ONE v2.0.",
    fileMeta: "Thư mục LEOBOG · 5 driver + Firmware AMG65",
    productIds: [],
    compatibleModels: ["Hi75", "Hi75C", "Hi8 SE", "AMG65", "LEOBOG ONE"],
    tabs: ["keyboard", "order-brands"],
    primaryAction: {
      label: "Mở thư mục LEOBOG",
      url: "https://drive.google.com/drive/folders/1Dk5_p-7Taxuf8A2e8TEqCOm2x_6TxZ5k",
      kind: "folder",
    },
    secondaryAction: {
      label: "Tải nhanh LEOBOG Hi75",
      url: "https://drive.google.com/file/d/1AbSwdK3vQh3q0UFkAoLwxWrgWjv6J7e-/view",
      kind: "driver",
      meta: "1,9 MB",
    },
    searchKeywords: ["leobog", "hi75", "hi75c", "hi8", "hi8se", "amg65", "firmware"],
  },
  {
    id: "xinmeng-attackshark-series",
    kicker: "KHO DRIVER · XINMENG & ATTACK SHARK",
    title: "Bộ Driver XINMENG & Attack Shark",
    brand: "XINMENG",
    description:
      "Gồm M75 (bản Pro & bản Thường), M87, X98 Pro, Attack Shark K86 RGB kèm file cấu hình LED & GIF mẫu.",
    fileMeta: "Thư mục APP XINMENG · 8 file",
    productIds: [],
    compatibleModels: ["Xinmeng M75 / Pro", "M87", "X98 Pro", "Attack Shark K86 RGB"],
    tabs: ["keyboard", "order-brands"],
    primaryAction: {
      label: "Mở thư mục APP XINMENG",
      url: "https://drive.google.com/drive/folders/1_dqSediB-QWxegGvBTfcsjOAo_dMOe8-",
      kind: "folder",
    },
    secondaryAction: {
      label: "Tải nhanh M75 bản Pro",
      url: "https://drive.google.com/file/d/1hW-iQzP9c6UQ7C2bby0Pq7MOoJooQ_Jn/view",
      kind: "driver",
      meta: "6,5 MB",
    },
    searchKeywords: ["xinmeng", "m75", "m87", "x98pro", "attack shark", "k86"],
  },
  {
    id: "monka-series",
    kicker: "KHO DRIVER · MONKA SERIES",
    title: "Bộ Driver Bàn phím Monka",
    brand: "Monka",
    description:
      "Driver cho Monka 3075 Pro, MK3067 Pro, MK3098 Pro, Monka K75, Monka K100 và file JSON VIA cho A75 Max.",
    fileMeta: "Thư mục APP Monka · 6 file",
    productIds: [],
    compatibleModels: ["3075 Pro", "MK3067 Pro", "MK3098 Pro", "K75", "K100", "A75 Max"],
    tabs: ["keyboard", "order-brands"],
    primaryAction: {
      label: "Mở thư mục APP Monka",
      url: "https://drive.google.com/drive/folders/1bsKByR-qvPwnbyccmhzNRK2MJV2K-s9U",
      kind: "folder",
    },
    secondaryAction: {
      label: "Tải nhanh Monka K75",
      url: "https://drive.google.com/file/d/1n0wEpPlSp1Vw-WcGQRQ5KaNIMCMLrWBa/view",
      kind: "driver",
      meta: "4,8 MB",
    },
    searchKeywords: ["monka", "3075", "mk3067", "mk3098", "k75", "k100", "a75max"],
  },
  {
    id: "weikav-series",
    kicker: "KHO DRIVER · WEIKAV SERIES",
    title: "Bộ Driver Weikav & Đồng bộ giờ màn hình",
    brand: "Weikav",
    description:
      "Driver WK75, WK87, D75 3M, file VIA Stars 75, công cụ TFTTimeSync đồng bộ giờ màn hình WK75 Pro kèm video hướng dẫn chỉnh giờ.",
    fileMeta: "Thư mục Weikav · 6 file + WK75",
    productIds: [],
    compatibleModels: ["WK75 / Pro", "WK87", "D75", "Stars 75 (VIA)"],
    tabs: ["keyboard", "guide", "order-brands"],
    primaryAction: {
      label: "Mở thư mục Weikav",
      url: "https://drive.google.com/drive/folders/1--OU-YFU4sYj-_qhudSdWzdCiGpRzT3n",
      kind: "folder",
    },
    secondaryAction: {
      label: "Video chỉnh lại giờ WK75",
      url: "https://drive.google.com/file/d/1lgoEi00qLicV3M85R_E2Wri8IkDHHski/view",
      kind: "video",
      meta: "36,4 MB",
    },
    searchKeywords: ["weikav", "wk75", "wk87", "d75", "stars75", "chinh gio", "tfttimesync"],
  },
  {
    id: "heiji-yunzii-series",
    kicker: "KHO DRIVER · HEIJI SNAKE & YUNZII",
    title: "Heiji Snake (AL65, AL75, YG102) & Yunzii AL80",
    brand: "Heiji Snake / Yunzii",
    description:
      "Driver cho Heiji Snake AL65, AL75 3M, YG102 và bộ phần mềm màn hình LCD + QMK của bàn phím Yunzii AL80.",
    fileMeta: "APP Heiji Snake (3 file) · Yunzii Al80 (2 file)",
    productIds: [],
    compatibleModels: ["AL65", "AL75", "YG102", "Yunzii AL80"],
    tabs: ["keyboard", "order-brands"],
    primaryAction: {
      label: "Mở thư mục Heiji Snake",
      url: "https://drive.google.com/drive/folders/1kcLN5kytlZb7kB22vRDBxpb6iD3ebBuL",
      kind: "folder",
    },
    secondaryAction: {
      label: "Mở thư mục Yunzii AL80",
      url: "https://drive.google.com/drive/folders/1GaIDKHVy-9DDKlMD0bzRCN6m-q-W9ltZ",
      kind: "folder",
    },
    searchKeywords: ["heiji", "snake", "al65", "al75", "yg102", "yunzii", "al80"],
  },
  {
    id: "vgn-rk-other-hubs",
    kicker: "KHO DRIVER · VGN, RK, GANSS & KHÁC",
    title: "VGN VHUB, Royal Kludge (RK), GANSS, LINGBAO...",
    brand: "Đa hãng",
    description:
      "Gồm VGN VHUB v3.0.4 (139 MB), App RK (31,9 MB), GANSS GS3075T, LINGBAO K98, BK98, FG87, K75Pro, Kw75s và A3 tại thư mục gốc.",
    fileMeta: "VGN VHUB · App RK · GANSS · LINGBAO · BK98 · FG87",
    productIds: [],
    compatibleModels: ["VGN", "RK (Royal Kludge)", "GANSS GS3075T", "LINGBAO K98", "BK98", "FG87", "K75 Pro"],
    tabs: ["keyboard", "order-brands"],
    primaryAction: {
      label: "Tải VGN VHUB v3.0.4",
      url: "https://drive.google.com/file/d/1loLeazrvC3i1lB_9IasJo541K83Nt8lT/view",
      kind: "driver",
      meta: "139 MB",
    },
    secondaryAction: {
      label: "Tải App RK (31,9 MB)",
      url: "https://drive.google.com/file/d/1lIuZu-W5gRR5sA8FEtT7DtZT7-Ei2O5D/view",
      kind: "driver",
      meta: "31,9 MB",
    },
    searchKeywords: ["vgn", "vhub", "rk", "royal kludge", "ganss", "gs3075t", "lingbao", "k98", "bk98", "fg87", "k75pro", "kw75s", "a3"],
  },
];

/** Helper: return all verified drivers directly matching a showcased product ID */
export function getDriversForProduct(productId: string): DriverEntry[] {
  return DRIVER_ENTRIES.filter((entry) => entry.productIds.includes(productId));
}
