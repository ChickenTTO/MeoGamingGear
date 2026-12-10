"use client";

import { isProductOutOfStock, type ProductRecord } from "@/lib/types";

interface StockStatusBadgeProps {
  product: Pick<ProductRecord, "stockStatus" | "stockQuantity">;
  showStockCount: boolean;
  size?: "sm" | "md";
}

export function StockStatusBadge({
  product,
  showStockCount,
  size = "sm",
}: StockStatusBadgeProps) {
  const outOfStock = isProductOutOfStock(product);
  const paddingCls =
    size === "md"
      ? "px-[11px] py-[4px] text-[12px]"
      : "px-[9px] py-[3px] text-[11px]";

  if (outOfStock) {
    return (
      <span
        className={`inline-flex items-center gap-[5px] rounded-full-5 bg-rose-500/15 border border-rose-400/35 font-medium text-rose-300 whitespace-nowrap ${paddingCls}`}
      >
        <span className="h-[6px] w-[6px] rounded-full bg-rose-400 shrink-0" />
        Hết hàng
      </span>
    );
  }

  if (product.stockStatus === "pre_order") {
    return (
      <span
        className={`inline-flex items-center gap-[5px] rounded-full-5 bg-sky-500/15 border border-sky-400/35 font-medium text-sky-300 whitespace-nowrap ${paddingCls}`}
      >
        <span className="h-[6px] w-[6px] rounded-full bg-sky-400 shrink-0" />
        Nhận Order
      </span>
    );
  }

  const isLowStock = showStockCount && product.stockQuantity <= 3;
  if (isLowStock) {
    return (
      <span
        className={`inline-flex items-center gap-[5px] rounded-full-5 bg-amber-500/15 border border-amber-400/35 font-medium text-amber-300 whitespace-nowrap tabular-spec ${paddingCls}`}
      >
        <span className="h-[6px] w-[6px] rounded-full bg-amber-400 shrink-0" />
        Sắp hết · Còn {product.stockQuantity}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-[5px] rounded-full-5 bg-emerald-500/15 border border-emerald-400/35 font-medium text-emerald-300 whitespace-nowrap tabular-spec ${paddingCls}`}
    >
      <span className="h-[6px] w-[6px] rounded-full bg-emerald-400 shrink-0" />
      {showStockCount ? `Còn ${product.stockQuantity}` : "Còn hàng"}
    </span>
  );
}
