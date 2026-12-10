import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quản trị — MÈO GAMING GEAR",
  description: "Trang quản trị nội dung và sản phẩm MÈO GAMING GEAR.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-[#08090c] text-[#f5f5f7] antialiased">
      {children}
    </div>
  );
}
