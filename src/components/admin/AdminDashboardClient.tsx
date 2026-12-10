"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Download,
  ExternalLink,
  FolderKanban,
  LayoutTemplate,
  LogOut,
  Menu,
  Package,
  RefreshCw,
  Settings,
  X,
} from "lucide-react";
import { isProductOutOfStock, type AdminBootstrapPayload } from "@/lib/types";
import { AnalyticsPanel } from "./AnalyticsPanel";
import { CategoriesManager } from "./CategoriesManager";
import { DriversManager } from "./DriversManager";
import { HomepageManager } from "./HomepageManager";
import { ProductsManager } from "./ProductsManager";
import { SettingsManager } from "./SettingsManager";

type AdminTab =
  | "products"
  | "analytics"
  | "categories"
  | "homepage"
  | "drivers"
  | "settings";

interface AdminDashboardClientProps {
  initialData: AdminBootstrapPayload;
}

export function AdminDashboardClient({
  initialData,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [data, setData] = useState<AdminBootstrapPayload>(initialData);
  const [activeTab, setActiveTab] = useState<AdminTab>("products");
  const [rangeDays, setRangeDays] = useState<number>(initialData.analytics.rangeDays || 7);
  const [refreshing, setRefreshing] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    tone: "success" | "error";
  } | null>(null);

  const showToast = useCallback(
    (message: string, tone: "success" | "error" = "success") => {
      setToast({ message, tone });
      window.setTimeout(() => {
        setToast((cur) => (cur?.message === message ? null : cur));
      }, 3600);
    },
    []
  );

  const refreshData = useCallback(
    async (overrideDays?: number) => {
      const targetDays = overrideDays ?? rangeDays;
      setRefreshing(true);
      try {
        const res = await fetch(`/api/admin/bootstrap?days=${targetDays}`, {
          cache: "no-store",
        });
        if (res.status === 401) {
          router.refresh();
          return;
        }
        if (!res.ok) throw new Error("Không thể tải lại dữ liệu.");
        const next = (await res.json()) as AdminBootstrapPayload;
        setData(next);
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "Lỗi làm mới dữ liệu.",
          "error"
        );
      } finally {
        setRefreshing(false);
      }
    },
    [rangeDays, router, showToast]
  );

  async function handleChangeAnalyticsRange(days: number) {
    setRangeDays(days);
    await refreshData(days);
  }

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.refresh();
  }

  const outOfStockCount = data.products.filter((p) =>
    isProductOutOfStock(p)
  ).length;
  const logoSrc = (data.settings.logoPath || "/images/logo.png").trim();

  const navItems: {
    id: AdminTab;
    label: string;
    icon: typeof Package;
    badge?: string;
  }[] = [
    {
      id: "products",
      label: "Sản phẩm",
      icon: Package,
      badge: String(data.products.length),
    },
    {
      id: "analytics",
      label: "Thống kê Click",
      icon: BarChart3,
      badge:
        data.analytics.totals.all > 0
          ? String(data.analytics.totals.all)
          : undefined,
    },
    {
      id: "categories",
      label: "Danh mục",
      icon: FolderKanban,
      badge: String(data.categories.length),
    },
    {
      id: "homepage",
      label: "Trang chủ & Nổi bật",
      icon: LayoutTemplate,
    },
    {
      id: "drivers",
      label: "Driver Hub",
      icon: Download,
      badge: String(data.drivers.length),
    },
    {
      id: "settings",
      label: "Cài đặt Shop",
      icon: Settings,
    },
  ];

  const needsVercelConfigWarning =
    data.system.databaseMode === "readonly-fallback" ||
    data.system.storageMode === "unconfigured-production";

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#08090c] text-[#f5f5f7]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[258px] lg:shrink-0 lg:flex-col border-r border-[#1e212b] bg-[#0d0f14] p-[18px] sticky top-0 h-screen">
        {/* Brand Header */}
        <div className="flex items-center gap-[10px] pb-[18px] border-b border-[#1e212b]">
          <div className="relative h-[38px] w-[38px] shrink-0 overflow-hidden rounded-[10px] border border-[#2a2e3b] bg-black">
            <Image
              src={logoSrc}
              alt={data.settings.name}
              fill
              unoptimized={
                logoSrc.startsWith("/uploads/") || logoSrc.startsWith("http")
              }
              className="object-contain p-[3px]"
            />
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-white truncate">
              {data.settings.name}
            </p>
            <p className="text-[11px] text-[#858997]">
              Quản trị · {data.adminUsername}
            </p>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="mt-[16px] flex-1 space-y-[5px]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center justify-between rounded-[11px] px-[12px] py-[10px] text-[13px] font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#0071e3] text-white"
                    : "text-[#aeb2c0] hover:bg-[#161922] hover:text-white"
                }`}
              >
                <span className="flex items-center gap-[10px]">
                  <Icon className="h-[16px] w-[16px]" />
                  <span>{item.label}</span>
                </span>
                {item.badge && (
                  <span
                    className={`rounded-full px-[7px] py-[1px] text-[11px] tabular-spec ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[#1a1e28] text-[#989ba6]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="space-y-[8px] border-t border-[#1e212b] pt-[14px]">
          {outOfStockCount > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab("products")}
              className="w-full rounded-[10px] border border-amber-500/30 bg-amber-500/10 px-[10px] py-[7px] text-left text-[12px] text-amber-200 hover:bg-amber-500/15 cursor-pointer"
            >
              Có {outOfStockCount} sản phẩm đang hết hàng
            </button>
          )}
          <Link
            href="/"
            target="_blank"
            className="flex w-full items-center justify-center gap-[6px] rounded-[10px] border border-[#2a2e3b] bg-[#14171f] px-[12px] py-[9px] text-[13px] font-medium text-[#d8dae2] hover:bg-[#1c202c]"
          >
            <span>Xem trang web</span>
            <ExternalLink className="h-[13px] w-[13px]" />
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex w-full items-center justify-center gap-[6px] rounded-[10px] border border-rose-500/20 bg-rose-500/8 px-[12px] py-[9px] text-[13px] font-medium text-rose-300 hover:bg-rose-500/15 cursor-pointer"
          >
            <LogOut className="h-[14px] w-[14px]" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar (Mobile + Desktop Utility) */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-[10px] border-b border-[#1e212b] bg-[#0d0f14]/92 backdrop-blur-md px-[16px] sm:px-[24px] py-[12px]">
          <div className="flex items-center gap-[10px]">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Mở menu quản trị"
              className="inline-flex lg:hidden h-[36px] w-[36px] items-center justify-center rounded-[10px] border border-[#2a2e3b] bg-[#14171f] text-white cursor-pointer"
            >
              <Menu className="h-[18px] w-[18px]" />
            </button>
            <span className="text-[14px] font-semibold text-white lg:hidden">
              {navItems.find((n) => n.id === activeTab)?.label}
            </span>
            <div className="hidden lg:flex items-center gap-[8px] text-[12px] text-[#8d91a0]">
              <span
                className={`h-[8px] w-[8px] rounded-full ${
                  data.system.databaseMode === "neon-postgres"
                    ? "bg-emerald-400"
                    : data.system.databaseMode === "local-json"
                      ? "bg-sky-400"
                      : "bg-amber-400"
                }`}
              />
              <span>
                {data.system.databaseMode === "neon-postgres"
                  ? "Neon PostgreSQL"
                  : data.system.databaseMode === "local-json"
                    ? "Chế độ Local Test"
                    : "Chưa kết nối Neon DB"}
              </span>
              <span>·</span>
              <span>
                {data.system.storageMode === "cloudinary"
                  ? "Cloudinary CDN"
                  : "Upload Local"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-[8px]">
            <button
              type="button"
              disabled={refreshing}
              onClick={() => void refreshData()}
              className="inline-flex items-center gap-[6px] rounded-[10px] border border-[#2a2e3b] bg-[#14171f] px-[12px] py-[7px] text-[12px] font-medium text-[#d4d6de] hover:text-white cursor-pointer"
            >
              <RefreshCw
                className={`h-[13px] w-[13px] ${refreshing ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Làm mới</span>
            </button>

            <Link
              href="/"
              target="_blank"
              className="inline-flex lg:hidden items-center gap-[5px] rounded-[10px] bg-[#0071e3] px-[12px] py-[7px] text-[12px] font-medium text-white"
            >
              <span>Web</span>
              <ExternalLink className="h-[12px] w-[12px]" />
            </Link>
          </div>
        </header>

        {/* Mobile Slide-Out Drawer */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-[270px] h-full bg-[#0d0f14] border-r border-[#1e212b] p-[18px] flex flex-col"
            >
              <div className="flex items-center justify-between pb-[14px] border-b border-[#1e212b]">
                <span className="text-[14px] font-semibold text-white">
                  {data.settings.name}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex h-[32px] w-[32px] items-center justify-center rounded-[8px] border border-[#2a2e3b] text-[#989ba6]"
                >
                  <X className="h-[16px] w-[16px]" />
                </button>
              </div>

              <nav className="mt-[14px] flex-1 space-y-[6px]">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-[11px] px-[12px] py-[10px] text-[14px] font-medium ${
                        active
                          ? "bg-[#0071e3] text-white"
                          : "text-[#aeb2c0] hover:bg-[#161922]"
                      }`}
                    >
                      <span className="flex items-center gap-[10px]">
                        <Icon className="h-[16px] w-[16px]" />
                        <span>{item.label}</span>
                      </span>
                      {item.badge && (
                        <span className="text-[11px] opacity-80">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex w-full items-center justify-center gap-[6px] rounded-[10px] border border-rose-500/25 bg-rose-500/10 px-[12px] py-[10px] text-[13px] font-medium text-rose-300"
              >
                <LogOut className="h-[14px] w-[14px]" />
                <span>Đăng xuất</span>
              </button>
            </div>
          </div>
        )}

        {/* Content Body */}
        <main className="flex-1 p-[16px] sm:p-[24px] lg:p-[28px] max-w-[1260px] w-full mx-auto space-y-[18px]">
          {needsVercelConfigWarning && (
            <div className="rounded-[14px] border border-amber-500/35 bg-amber-500/10 p-[14px] text-[13px] text-amber-200 flex items-start gap-[10px]">
              <AlertCircle className="h-[18px] w-[18px] shrink-0 mt-[1px]" />
              <div>
                <p className="font-semibold">
                  Chưa điền đủ biến môi trường Neon PostgreSQL / Cloudinary trên Vercel
                </p>
                <p className="mt-[2px] text-[12px] text-amber-200/85">
                  Hãy thêm <code>DATABASE_URL</code>, <code>CLOUDINARY_CLOUD_NAME</code>,{" "}
                  <code>CLOUDINARY_API_KEY</code> và <code>CLOUDINARY_API_SECRET</code> trong Vercel &rarr; Settings &rarr; Environment Variables rồi Redeploy để lưu dữ liệu và tải ảnh thật.
                </p>
              </div>
            </div>
          )}

          {activeTab === "products" && (
            <ProductsManager
              products={data.products}
              categories={data.categories}
              settings={data.settings}
              onRefresh={() => refreshData()}
              onToast={showToast}
            />
          )}

          {activeTab === "analytics" && (
            <AnalyticsPanel
              analytics={data.analytics}
              products={data.products}
              rangeDays={rangeDays}
              onChangeRange={handleChangeAnalyticsRange}
              onGoToProducts={() => setActiveTab("products")}
              onToast={showToast}
            />
          )}

          {activeTab === "categories" && (
            <CategoriesManager
              categories={data.categories}
              products={data.products}
              onRefresh={() => refreshData()}
              onToast={showToast}
            />
          )}

          {activeTab === "homepage" && (
            <HomepageManager
              settings={data.settings}
              products={data.products}
              highlightSlides={data.highlightSlides}
              onRefresh={() => refreshData()}
              onToast={showToast}
            />
          )}

          {activeTab === "drivers" && (
            <DriversManager
              drivers={data.drivers}
              products={data.products}
              settings={data.settings}
              onRefresh={() => refreshData()}
              onToast={showToast}
            />
          )}

          {activeTab === "settings" && (
            <SettingsManager
              settings={data.settings}
              adminUsername={data.adminUsername}
              system={data.system}
              onRefresh={() => refreshData()}
              onToast={showToast}
            />
          )}
        </main>
      </div>

      {/* Floating Toast Notification */}
      {toast && (
        <div className="fixed bottom-[20px] right-[20px] z-[60] max-w-[380px]">
          <div
            className={`flex items-center gap-[10px] rounded-[14px] border px-[16px] py-[12px] text-[13px] font-medium shadow-2xl backdrop-blur-xl ${
              toast.tone === "error"
                ? "border-rose-500/45 bg-rose-950/90 text-rose-100"
                : "border-emerald-500/45 bg-emerald-950/90 text-emerald-100"
            }`}
          >
            {toast.tone === "error" ? (
              <AlertCircle className="h-[17px] w-[17px] shrink-0 text-rose-400" />
            ) : (
              <CheckCircle2 className="h-[17px] w-[17px] shrink-0 text-emerald-400" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
