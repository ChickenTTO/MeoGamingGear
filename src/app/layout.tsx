import type { Metadata, Viewport } from "next";
import { Courgette, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const courgette = Courgette({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  variable: "--font-cursive",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "MÈO GAMING GEAR — Gõ là thích – Click là mê!",
  description:
    "Chuyên bàn phím cơ, chuột gaming, tai nghe gaming và các sản phẩm Gaming – Nhận Order. Flagship ATK RS7 Air, bảo hành 6 – 12 tháng, giao hàng nhanh/hỏa tốc và hỗ trợ tùy chỉnh tận tình tại Hải Phòng & toàn quốc.",
  keywords: [
    "MÈO GAMING GEAR",
    "bàn phím cơ",
    "bàn phím HE",
    "ATK RS7 Air",
    "Aula F75",
    "Aula S75",
    "Madlions Mad68v2",
    "ACE75",
    "ATK X1v2",
    "ATK A9",
    "ATK N9",
    "Mchose V9 Pro V2",
    "chuột gaming",
    "tai nghe gaming",
    "gaming gear Hải Phòng",
  ],
  authors: [{ name: "MÈO GAMING GEAR" }],
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: "MÈO GAMING GEAR",
    title: "MÈO GAMING GEAR — Gõ là thích – Click là mê!",
    description:
      "Chuyên bàn phím cơ, chuột gaming và các sản phẩm Gaming – Nhận Order. Sản phẩm chủ lực ATK RS7 Air, bảo hành 6 – 12 tháng, giao hàng hỏa tốc.",
    images: [
      {
        url: "/images/logo.png",
        width: 1024,
        height: 1024,
        alt: "MÈO GAMING GEAR — Gõ là thích – Click là mê!",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MÈO GAMING GEAR — Gõ là thích – Click là mê!",
    description:
      "Chuyên bàn phím cơ, chuột gaming và các sản phẩm Gaming – Nhận Order.",
    images: ["/images/logo.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${inter.variable} ${courgette.variable}`}
      suppressHydrationWarning
    >
      <body
        suppressHydrationWarning
        className="bg-obsidian text-porcelain font-sf-pro-text antialiased"
      >
        {children}
      </body>
    </html>
  );
}
