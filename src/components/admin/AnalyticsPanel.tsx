"use client";

import { useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  MessageCircle,
  MousePointerClick,
  Package,
  Share2,
  ShoppingBag,
  Trash2,
  Video,
} from "lucide-react";
import {
  isProductOutOfStock,
  type AnalyticsSummary,
  type ProductRecord,
} from "@/lib/types";

interface AnalyticsPanelProps {
  analytics: AnalyticsSummary;
  products: ProductRecord[];
  rangeDays: number;
  onChangeRange: (days: number) => Promise<void>;
  onGoToProducts: () => void;
  onToast: (message: string, tone?: "success" | "error") => void;
}

export function AnalyticsPanel({
  analytics,
  products,
  rangeDays,
  onChangeRange,
  onGoToProducts,
  onToast,
}: AnalyticsPanelProps) {
  const [clearing, setClearing] = useState(false);

  const visibleCount = products.filter((p) => p.isVisible).length;
  const outOfStockProducts = products.filter((p) => isProductOutOfStock(p));
  const lowStockProducts = products.filter(
    (p) =>
      p.stockStatus === "in_stock" && p.stockQuantity > 0 && p.stockQuantity <= 3
  );

  const maxDaily = Math.max(1, ...analytics.daily.map((d) => d.total));

  async function handleClearStats() {
    const ok = window.confirm(
      "Xóa toàn bộ lịch sử thống kê lượt click? (Hữu ích khi bạn vừa test xong và muốn bắt đầu đếm lại từ 0)."
    );
    if (!ok) return;
    setClearing(true);
    try {
      const res = await fetch("/api/admin/analytics", { method: "DELETE" });
      if (!res.ok) throw new Error("Không thể xóa thống kê.");
      await onChangeRange(rangeDays);
      onToast("Đã đặt lại số liệu thống kê về 0.", "success");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Lỗi xóa thống kê.", "error");
    } finally {
      setClearing(false);
    }
  }

  return (
    <div className="space-y-[22px]">
      {/* Header + Range Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-[12px]">
        <div>
          <h2 className="text-[22px] font-semibold text-white">
            Tổng quan &amp; Thống kê Lượt bấm mua hàng
          </h2>
          <p className="mt-[4px] text-[13px] text-[#989ba6]">
            Theo dõi khách hàng bấm sang Shopee, TikTok, Zalo và sản phẩm nào được quan tâm nhiều nhất.
          </p>
        </div>

        <div className="flex items-center gap-[8px]">
          <div className="inline-flex rounded-[11px] border border-[#262a36] bg-[#111318] p-[3px]">
            {[
              { days: 7, label: "7 ngày" },
              { days: 30, label: "30 ngày" },
              { days: 0, label: "Tất cả" },
            ].map((item) => (
              <button
                key={item.days}
                type="button"
                onClick={() => void onChangeRange(item.days)}
                className={`rounded-[8px] px-[12px] py-[6px] text-[12px] font-medium transition-colors cursor-pointer ${
                  rangeDays === item.days
                    ? "bg-[#0071e3] text-white"
                    : "text-[#989ba6] hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {analytics.totals.all > 0 && (
            <button
              type="button"
              disabled={clearing}
              onClick={() => void handleClearStats()}
              title="Đặt lại thống kê về 0"
              className="inline-flex h-[34px] items-center gap-[5px] rounded-[10px] border border-rose-500/25 bg-rose-500/10 px-[10px] text-[12px] text-rose-300 hover:bg-rose-500/20 cursor-pointer"
            >
              <Trash2 className="h-[13px] w-[13px]" />
              <span className="hidden sm:inline">Đặt lại</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-[12px]">
        <div className="rounded-[16px] border border-[#22252f] bg-[#111318] p-[16px]">
          <div className="flex items-center justify-between text-[#989ba6]">
            <span className="text-[12px]">Tổng lượt click</span>
            <MousePointerClick className="h-[16px] w-[16px] text-sky-400" />
          </div>
          <p className="mt-[10px] text-[26px] font-semibold text-white tabular-spec">
            {analytics.totals.all}
          </p>
          <p className="mt-[2px] text-[11px] text-[#7a7e8c]">
            Tất cả kênh mua hàng
          </p>
        </div>

        <div className="rounded-[16px] border border-[#22252f] bg-[#111318] p-[16px]">
          <div className="flex items-center justify-between text-[#989ba6]">
            <span className="text-[12px]">Mua trên Shopee</span>
            <ShoppingBag className="h-[16px] w-[16px] text-orange-400" />
          </div>
          <p className="mt-[10px] text-[26px] font-semibold text-orange-300 tabular-spec">
            {analytics.totals.shopee}
          </p>
          <p className="mt-[2px] text-[11px] text-[#7a7e8c]">
            Lượt sang gian hàng Shopee
          </p>
        </div>

        <div className="rounded-[16px] border border-[#22252f] bg-[#111318] p-[16px]">
          <div className="flex items-center justify-between text-[#989ba6]">
            <span className="text-[12px]">Tư vấn Zalo</span>
            <MessageCircle className="h-[16px] w-[16px] text-sky-400" />
          </div>
          <p className="mt-[10px] text-[26px] font-semibold text-sky-300 tabular-spec">
            {analytics.totals.zalo}
          </p>
          <p className="mt-[2px] text-[11px] text-[#7a7e8c]">
            Tư vấn &amp; đặt trước
          </p>
        </div>

        <div className="rounded-[16px] border border-[#22252f] bg-[#111318] p-[16px]">
          <div className="flex items-center justify-between text-[#989ba6]">
            <span className="text-[12px]">TikTok Shop</span>
            <Video className="h-[16px] w-[16px] text-pink-400" />
          </div>
          <p className="mt-[10px] text-[26px] font-semibold text-pink-300 tabular-spec">
            {analytics.totals.tiktok}
          </p>
          <p className="mt-[2px] text-[11px] text-[#7a7e8c]">
            Xem kênh &amp; sản phẩm
          </p>
        </div>

        <div className="col-span-2 lg:col-span-1 rounded-[16px] border border-[#22252f] bg-[#111318] p-[16px]">
          <div className="flex items-center justify-between text-[#989ba6]">
            <span className="text-[12px]">Sản phẩm trên web</span>
            <Package className="h-[16px] w-[16px] text-emerald-400" />
          </div>
          <p className="mt-[10px] text-[26px] font-semibold text-emerald-300 tabular-spec">
            {visibleCount} / {products.length}
          </p>
          <p className="mt-[2px] text-[11px] text-[#7a7e8c]">
            Facebook click: {analytics.totals.facebook}
          </p>
        </div>
      </div>

      {/* Low Stock / Out of Stock Alert Box */}
      {(outOfStockProducts.length > 0 || lowStockProducts.length > 0) && (
        <div className="rounded-[16px] border border-amber-500/30 bg-amber-500/8 p-[16px] flex flex-col sm:flex-row sm:items-center justify-between gap-[12px]">
          <div className="flex items-start gap-[10px]">
            <AlertTriangle className="h-[18px] w-[18px] text-amber-400 shrink-0 mt-[2px]" />
            <div className="text-[13px]">
              <p className="font-semibold text-amber-200">
                Cảnh báo tồn kho cần chú ý
              </p>
              <p className="mt-[2px] text-[#d6ccb4]">
                {outOfStockProducts.length > 0 && (
                  <span>
                    Hết hàng ({outOfStockProducts.length}):{" "}
                    {outOfStockProducts.map((p) => p.name).join(", ")}.{" "}
                  </span>
                )}
                {lowStockProducts.length > 0 && (
                  <span>
                    Sắp hết ({lowStockProducts.length}):{" "}
                    {lowStockProducts
                      .map((p) => `${p.name} (còn ${p.stockQuantity})`)
                      .join(", ")}
                    .
                  </span>
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoToProducts}
            className="shrink-0 rounded-[10px] border border-amber-400/40 bg-amber-500/20 px-[12px] py-[7px] text-[12px] font-semibold text-amber-200 hover:bg-amber-500/30 cursor-pointer"
          >
            Cập nhật kho ngay
          </button>
        </div>
      )}

      {/* Daily Clicks Bar Chart */}
      <div className="rounded-[18px] border border-[#22252f] bg-[#111318] p-[20px]">
        <div className="flex flex-wrap items-center justify-between gap-[10px] mb-[16px]">
          <div className="flex items-center gap-[8px]">
            <BarChart3 className="h-[17px] w-[17px] text-sky-400" />
            <h3 className="text-[15px] font-semibold text-white">
              Biểu đồ lượt bấm theo ngày
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-[12px] text-[11px] text-[#989ba6]">
            <span className="inline-flex items-center gap-[5px]">
              <span className="h-[8px] w-[8px] rounded-full bg-orange-400" />
              Shopee
            </span>
            <span className="inline-flex items-center gap-[5px]">
              <span className="h-[8px] w-[8px] rounded-full bg-sky-400" />
              Zalo
            </span>
            <span className="inline-flex items-center gap-[5px]">
              <span className="h-[8px] w-[8px] rounded-full bg-pink-400" />
              TikTok
            </span>
            <span className="inline-flex items-center gap-[5px]">
              <span className="h-[8px] w-[8px] rounded-full bg-indigo-400" />
              Facebook
            </span>
          </div>
        </div>

        <div className="overflow-x-auto pb-[4px]">
          <div className="flex items-end gap-[6px] min-w-[420px] h-[180px] pt-[18px]">
            {analytics.daily.map((day) => {
              const heightPct =
                day.total > 0 ? Math.max(8, (day.total / maxDaily) * 100) : 2;
              return (
                <div
                  key={day.date}
                  title={`${day.label}: ${day.total} lượt (Shopee: ${day.shopee}, Zalo: ${day.zalo}, TikTok: ${day.tiktok}, FB: ${day.facebook})`}
                  className="group flex-1 flex flex-col items-center justify-end h-full gap-[6px]"
                >
                  <span className="text-[10px] text-[#8d91a0] tabular-spec opacity-75 group-hover:opacity-100">
                    {day.total > 0 ? day.total : ""}
                  </span>
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full max-w-[30px] rounded-t-[6px] overflow-hidden flex flex-col justify-end transition-all ${
                      day.total > 0 ? "bg-[#1e2432]" : "bg-[#1a1d26]"
                    }`}
                  >
                    {day.facebook > 0 && (
                      <div
                        style={{ flexGrow: day.facebook }}
                        className="bg-indigo-400 w-full"
                      />
                    )}
                    {day.tiktok > 0 && (
                      <div
                        style={{ flexGrow: day.tiktok }}
                        className="bg-pink-400 w-full"
                      />
                    )}
                    {day.zalo > 0 && (
                      <div
                        style={{ flexGrow: day.zalo }}
                        className="bg-sky-400 w-full"
                      />
                    )}
                    {day.shopee > 0 && (
                      <div
                        style={{ flexGrow: day.shopee }}
                        className="bg-orange-400 w-full"
                      />
                    )}
                  </div>
                  <span className="text-[10px] text-[#7a7e8c] tabular-spec">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top Clicked Products Table */}
      <div className="rounded-[18px] border border-[#22252f] bg-[#111318] p-[20px]">
        <div className="flex items-center gap-[8px] mb-[14px]">
          <Share2 className="h-[17px] w-[17px] text-orange-400" />
          <h3 className="text-[15px] font-semibold text-white">
            Top sản phẩm được khách bấm mua nhiều nhất
          </h3>
        </div>

        {analytics.topProducts.length === 0 ? (
          <div className="rounded-[12px] border border-dashed border-[#2a2e3b] bg-[#0b0d11] p-[24px] text-center">
            <p className="text-[13px] text-[#989ba6]">
              Chưa có lượt click sản phẩm nào trong khoảng thời gian này.
            </p>
            <p className="mt-[4px] text-[12px] text-[#6d7180]">
              Khi khách bấm &ldquo;Mua ngay&rdquo;, &ldquo;Mua trên Shopee&rdquo;, &ldquo;Tư vấn Zalo&rdquo; hoặc &ldquo;Xem trên TikTok&rdquo; ngoài trang chủ, thống kê sẽ tự động xuất hiện tại đây.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#22252f] text-[11px] uppercase text-[#858997]">
                  <th className="py-[10px] pr-[12px]">#</th>
                  <th className="py-[10px] pr-[12px]">Sản phẩm</th>
                  <th className="py-[10px] px-[10px] text-right">Shopee</th>
                  <th className="py-[10px] px-[10px] text-right">Zalo</th>
                  <th className="py-[10px] px-[10px] text-right">TikTok</th>
                  <th className="py-[10px] pl-[10px] text-right">Tổng</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1d2029]">
                {analytics.topProducts.map((row, i) => (
                  <tr key={row.productId} className="hover:bg-[#161922]">
                    <td className="py-[11px] pr-[12px] text-[#7a7e8c] tabular-spec">
                      {i + 1}
                    </td>
                    <td className="py-[11px] pr-[12px] font-medium text-white">
                      {row.productName}
                    </td>
                    <td className="py-[11px] px-[10px] text-right text-orange-300 tabular-spec">
                      {row.shopee}
                    </td>
                    <td className="py-[11px] px-[10px] text-right text-sky-300 tabular-spec">
                      {row.zalo}
                    </td>
                    <td className="py-[11px] px-[10px] text-right text-pink-300 tabular-spec">
                      {row.tiktok}
                    </td>
                    <td className="py-[11px] pl-[10px] text-right font-semibold text-white tabular-spec">
                      {row.total}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
