"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  Images,
  Loader2,
  Minus,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { StockStatusBadge } from "@/components/StockStatusBadge";
import {
  computeDiscountPercent,
  isProductOutOfStock,
  normalizeVndPriceDisplay,
  type CategoryRecord,
  type HardwareSilhouetteType,
  type ProductRecord,
  type ProductStatusTone,
  type SiteSettingsRecord,
  type StockStatus,
} from "@/lib/types";
import {
  GalleryImagesUploader,
  SingleImageUploader,
} from "./AdminImageUploader";

interface ProductsManagerProps {
  products: ProductRecord[];
  categories: CategoryRecord[];
  settings: SiteSettingsRecord;
  onRefresh: () => Promise<void>;
  onToast: (message: string, tone?: "success" | "error") => void;
}

const SILHOUETTE_OPTIONS: { value: HardwareSilhouetteType; label: string }[] = [
  { value: "keyboard-he-flagship", label: "Bàn phím HE Flagship" },
  { value: "keyboard-he-75", label: "Bàn phím HE 75%" },
  { value: "keyboard-he-68", label: "Bàn phím HE 68%" },
  { value: "keyboard-75-f", label: "Bàn phím cơ 75% (có núm xoay)" },
  { value: "keyboard-75-s", label: "Bàn phím cơ 75% (có màn hình)" },
  { value: "mouse-ergo-pro", label: "Chuột Gaming Công thái học" },
  { value: "mouse-symm", label: "Chuột Gaming Đối xứng" },
  { value: "headset-studio", label: "Tai nghe Gaming Studio" },
  { value: "headset-pro", label: "Tai nghe Gaming Pro" },
];

interface ProductFormState {
  id: string | null;
  name: string;
  categoryId: string;
  statusLabel: string;
  statusTone: ProductStatusTone;
  priceDisplay: string;
  originalPriceDisplay: string;
  stockQuantity: number;
  stockStatus: StockStatus;
  isVisible: boolean;
  shortSummary: string;
  modalDescription: string;
  highlightsText: string;
  image: string;
  galleryImages: string[];
  silhouette: HardwareSilhouetteType;
  shopeeUrl: string;
  tiktokUrl: string;
  zaloUrl: string;
}

function createEmptyForm(categories: CategoryRecord[]): ProductFormState {
  const firstCat = categories[0];
  return {
    id: null,
    name: "",
    categoryId: firstCat?.id ?? "ban-phim-co-75",
    statusLabel: firstCat?.label?.toUpperCase() ?? "SẢN PHẨM MỚI",
    statusTone: "copper",
    priceDisplay: "",
    originalPriceDisplay: "",
    stockQuantity: 10,
    stockStatus: "in_stock",
    isVisible: true,
    shortSummary: "",
    modalDescription: "",
    highlightsText:
      "Bảo hành 6 – 12 tháng chính hãng tại shop\nĐóng gói cẩn thận · Giao hàng nhanh/hỏa tốc\nHỗ trợ hướng dẫn kết nối & cài đặt tận tình",
    image: "",
    galleryImages: [],
    silhouette: "keyboard-75-f",
    shopeeUrl: "",
    tiktokUrl: "",
    zaloUrl: "",
  };
}

function productToForm(p: ProductRecord): ProductFormState {
  return {
    id: p.id,
    name: p.name,
    categoryId: p.categoryId,
    statusLabel: p.statusLabel,
    statusTone: p.statusTone,
    priceDisplay: p.priceDisplay,
    originalPriceDisplay: p.originalPriceDisplay || "",
    stockQuantity: p.stockQuantity,
    stockStatus: p.stockStatus,
    isVisible: p.isVisible,
    shortSummary: p.shortSummary,
    modalDescription: p.modalDescription,
    highlightsText: (p.highlights ?? []).join("\n"),
    image: p.image,
    galleryImages: [...(p.galleryImages ?? [])],
    silhouette: p.silhouette,
    shopeeUrl: p.shopeeUrl,
    tiktokUrl: p.tiktokUrl,
    zaloUrl: p.zaloUrl,
  };
}

export function ProductsManager({
  products,
  categories,
  settings,
  onRefresh,
  onToast,
}: ProductsManagerProps) {
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [savingForm, setSavingForm] = useState(false);
  const [form, setForm] = useState<ProductFormState>(() =>
    createEmptyForm(categories)
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter !== "all" && p.categoryId !== catFilter) return false;
      if (statusFilter === "in_stock" && (p.stockStatus !== "in_stock" || p.stockQuantity <= 0))
        return false;
      if (statusFilter === "pre_order" && p.stockStatus !== "pre_order")
        return false;
      if (statusFilter === "out_of_stock" && !isProductOutOfStock(p))
        return false;
      if (statusFilter === "hidden" && p.isVisible) return false;

      if (q) {
        const hay = `${p.name} ${p.categoryLabel} ${p.priceDisplay} ${p.shortSummary}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [products, search, catFilter, statusFilter]);

  function openCreateModal() {
    setForm(createEmptyForm(categories));
    setModalOpen(true);
  }

  function openEditModal(product: ProductRecord) {
    setForm(productToForm(product));
    setModalOpen(true);
  }

  async function patchProductQuick(
    id: string,
    patch: Record<string, unknown>,
    successMsg: string
  ) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Cập nhật thất bại.");
      }
      await onRefresh();
      onToast(successMsg, "success");
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : "Cập nhật thất bại.",
        "error"
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleQuickStockDelta(product: ProductRecord, delta: number) {
    const nextQty = Math.max(0, product.stockQuantity + delta);
    let nextStatus = product.stockStatus;
    if (nextQty === 0 && product.stockStatus === "in_stock") {
      nextStatus = "out_of_stock";
    } else if (nextQty > 0 && product.stockStatus === "out_of_stock") {
      nextStatus = "in_stock";
    }
    await patchProductQuick(
      product.id,
      { stockQuantity: nextQty, stockStatus: nextStatus },
      `Đã cập nhật tồn kho ${product.name}: ${nextQty}`
    );
  }

  async function handleDeleteProduct(product: ProductRecord) {
    const ok = window.confirm(
      `Bạn chắc chắn muốn xóa sản phẩm "${product.name}"? Hành động này không thể hoàn tác.`
    );
    if (!ok) return;

    setBusyId(product.id);
    try {
      const res = await fetch(
        `/api/admin/products/${encodeURIComponent(product.id)}`,
        { method: "DELETE" }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Xóa sản phẩm thất bại.");
      await onRefresh();
      onToast(`Đã xóa sản phẩm "${product.name}".`, "success");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Lỗi khi xóa.", "error");
    } finally {
      setBusyId(null);
    }
  }

  async function handleMoveOrder(productId: string, direction: -1 | 1) {
    const idx = products.findIndex((p) => p.id === productId);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= products.length) return;

    const copy = [...products];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);

    setReordering(true);
    try {
      const res = await fetch("/api/admin/products/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: copy.map((p) => p.id) }),
      });
      if (!res.ok) throw new Error("Không thể đổi thứ tự.");
      await onRefresh();
      onToast("Đã cập nhật thứ tự hiển thị sản phẩm.", "success");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Lỗi đổi thứ tự.", "error");
    } finally {
      setReordering(false);
    }
  }

  async function handleSubmitForm(e: FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) {
      onToast("Vui lòng nhập tên sản phẩm.", "error");
      return;
    }

    setSavingForm(true);
    try {
      const payload = {
        name: form.name.trim(),
        categoryId: form.categoryId,
        statusLabel: form.statusLabel.trim(),
        statusTone: form.statusTone,
        priceDisplay: normalizeVndPriceDisplay(form.priceDisplay) || "Liên hệ",
        originalPriceDisplay: normalizeVndPriceDisplay(
          form.originalPriceDisplay
        ),
        stockQuantity: Math.max(0, Math.floor(Number(form.stockQuantity) || 0)),
        stockStatus: form.stockStatus,
        isVisible: form.isVisible,
        shortSummary: form.shortSummary.trim(),
        modalDescription: form.modalDescription.trim(),
        highlights: form.highlightsText
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
        image: form.image.trim(),
        galleryImages: form.galleryImages,
        silhouette: form.silhouette,
        shopeeUrl: form.shopeeUrl.trim(),
        tiktokUrl: form.tiktokUrl.trim(),
        zaloUrl: form.zaloUrl.trim(),
      };

      const isEdit = Boolean(form.id);
      const url = isEdit
        ? `/api/admin/products/${encodeURIComponent(form.id!)}`
        : "/api/admin/products";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Lưu sản phẩm thất bại.");
      }

      await onRefresh();
      setModalOpen(false);
      onToast(
        isEdit
          ? `Đã cập nhật "${payload.name}" và đồng bộ lên web!`
          : `Đã thêm sản phẩm mới "${payload.name}" lên web!`,
        "success"
      );
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : "Lưu sản phẩm thất bại.",
        "error"
      );
    } finally {
      setSavingForm(false);
    }
  }

  // Live preview computed fields
  const previewPrice =
    normalizeVndPriceDisplay(form.priceDisplay) || "1.800.000₫";
  const previewOriginal = normalizeVndPriceDisplay(form.originalPriceDisplay);
  const previewDiscount = computeDiscountPercent(previewPrice, previewOriginal);
  const previewOutOfStock = isProductOutOfStock({
    stockQuantity: form.stockQuantity,
    stockStatus: form.stockStatus,
  });

  const isFiltered = Boolean(
    search.trim() || catFilter !== "all" || statusFilter !== "all"
  );

  return (
    <div className="space-y-[20px]">
      {/* Header + Add CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-[12px]">
        <div>
          <h2 className="text-[22px] font-semibold text-white">
            Quản lý Sản phẩm
          </h2>
          <p className="mt-[4px] text-[13px] text-[#989ba6]">
            Chỉnh nhanh tồn kho, giá bán, ảnh và link Shopee — thay đổi tự cập nhật lên trang web ngay lập tức.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-[8px] rounded-[12px] bg-[#0071e3] px-[18px] py-[10px] text-[14px] font-semibold text-white hover:bg-[#0077ed] transition-colors cursor-pointer shrink-0"
        >
          <Plus className="h-[17px] w-[17px]" />
          <span>Thêm sản phẩm mới</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-[10px] rounded-[16px] border border-[#22252f] bg-[#111318] p-[14px]">
        <div className="md:col-span-5 relative">
          <Search className="pointer-events-none absolute left-[12px] top-1/2 -translate-y-1/2 h-[15px] w-[15px] text-[#7a7e8c]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên sản phẩm, giá..."
            className="w-full rounded-[10px] border border-[#292d3a] bg-[#0b0d11] pl-[36px] pr-[12px] py-[9px] text-[13px] text-white placeholder:text-[#666a78] outline-none focus:border-[#0071e3]"
          />
        </div>

        <div className="md:col-span-4">
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="w-full rounded-[10px] border border-[#292d3a] bg-[#0b0d11] px-[12px] py-[9px] text-[13px] text-white outline-none focus:border-[#0071e3]"
          >
            <option value="all">Tất cả danh mục ({products.length})</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-[10px] border border-[#292d3a] bg-[#0b0d11] px-[12px] py-[9px] text-[13px] text-white outline-none focus:border-[#0071e3]"
          >
            <option value="all">Mọi trạng thái</option>
            <option value="in_stock">Đang còn hàng</option>
            <option value="pre_order">Nhận Order</option>
            <option value="out_of_stock">Hết hàng</option>
            <option value="hidden">Đang ẩn</option>
          </select>
        </div>
      </div>

      {/* Product List */}
      {filtered.length === 0 ? (
        <div className="rounded-[18px] border border-[#22252f] bg-[#111318] p-[36px] text-center">
          <p className="text-[15px] font-medium text-white">
            Không có sản phẩm nào khớp bộ lọc.
          </p>
          <p className="mt-[6px] text-[13px] text-[#8d91a0]">
            Thử xóa bộ lọc hoặc bấm nút &ldquo;Thêm sản phẩm mới&rdquo; ở trên.
          </p>
        </div>
      ) : (
        <div className="space-y-[12px]">
          {filtered.map((product, idx) => {
            const isBusy = busyId === product.id;
            const discountPct = computeDiscountPercent(
              product.priceDisplay,
              product.originalPriceDisplay
            );
            const hasCustomShopee =
              product.shopeeUrl && product.shopeeUrl !== settings.shopeeUrl;

            return (
              <div
                key={product.id}
                className={`rounded-[16px] border p-[14px] sm:p-[16px] transition-colors ${
                  product.isVisible
                    ? "border-[#22252f] bg-[#111318] hover:border-[#323747]"
                    : "border-[#262228] bg-[#111014]/75 opacity-75"
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center gap-[14px]">
                  {/* Left: Thumbnail + Info */}
                  <div className="flex items-start gap-[12px] flex-1 min-w-0">
                    <div className="relative h-[68px] w-[88px] shrink-0 overflow-hidden rounded-[12px] border border-[#282b36] bg-black flex items-center justify-center">
                      {product.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-full w-full object-contain p-[4px]"
                        />
                      ) : (
                        <span className="text-[11px] text-[#666a78]">
                          Chưa có ảnh
                        </span>
                      )}
                      {product.galleryImages.length > 0 && (
                        <span className="absolute bottom-[3px] right-[3px] rounded bg-black/80 px-[5px] py-[1px] text-[10px] text-[#d4d6de]">
                          +{product.galleryImages.length}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-[8px]">
                        <h3 className="text-[15px] font-semibold text-white truncate">
                          {product.name}
                        </h3>
                        <span className="rounded-full bg-[#1a1d26] border border-[#2b3040] px-[8px] py-[2px] text-[11px] text-[#b4b8c5]">
                          {product.categoryLabel}
                        </span>
                        {!product.isVisible && (
                          <span className="rounded-full bg-zinc-700/40 border border-zinc-600/50 px-[8px] py-[2px] text-[11px] text-zinc-300">
                            Đang ẩn
                          </span>
                        )}
                        {settings.heroProductId === product.id && (
                          <span className="inline-flex items-center gap-[4px] rounded-full bg-amber-500/15 border border-amber-400/35 px-[8px] py-[2px] text-[11px] font-medium text-amber-300">
                            <Sparkles className="h-[11px] w-[11px]" />
                            Flagship Hero
                          </span>
                        )}
                      </div>

                      <div className="mt-[6px] flex flex-wrap items-baseline gap-[8px]">
                        <span className="text-[14px] font-semibold text-sky-300 tabular-price">
                          {product.priceDisplay}
                        </span>
                        {product.originalPriceDisplay && (
                          <span className="text-[12px] text-[#7c808f] line-through tabular-price">
                            {product.originalPriceDisplay}
                          </span>
                        )}
                        {discountPct !== null && (
                          <span className="rounded bg-rose-500/20 px-[5px] py-[1px] text-[10px] font-semibold text-rose-300">
                            -{discountPct}%
                          </span>
                        )}
                      </div>

                      <div className="mt-[6px] flex flex-wrap items-center gap-[8px] text-[12px] text-[#8d91a0]">
                        <StockStatusBadge
                          product={product}
                          showStockCount={settings.showStockCount}
                        />
                        {hasCustomShopee ? (
                          <a
                            href={product.shopeeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-[4px] text-sky-400 hover:underline"
                          >
                            <span>Link Shopee riêng</span>
                            <ExternalLink className="h-[11px] w-[11px]" />
                          </a>
                        ) : (
                          <span className="text-[#747886]">
                            Dùng link Shopee mặc định
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: 1-Click Stock, Status, Visibility & Actions */}
                  <div className="flex flex-wrap items-center gap-[8px] lg:justify-end">
                    {/* Quick Stock Counter */}
                    <div className="inline-flex items-center rounded-[10px] border border-[#2a2e3b] bg-[#0b0d11] p-[2px]">
                      <button
                        type="button"
                        disabled={isBusy || product.stockQuantity <= 0}
                        onClick={() => void handleQuickStockDelta(product, -1)}
                        aria-label="Giảm tồn kho 1"
                        className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-[8px] text-[#c4c8d4] hover:bg-[#1e222e] hover:text-white disabled:opacity-40 cursor-pointer"
                      >
                        <Minus className="h-[14px] w-[14px]" />
                      </button>
                      <span
                        title="Số lượng tồn kho hiện có"
                        className="min-w-[44px] px-[6px] text-center text-[13px] font-semibold text-white tabular-spec"
                      >
                        {isBusy ? (
                          <Loader2 className="mx-auto h-[13px] w-[13px] animate-spin text-sky-400" />
                        ) : (
                          product.stockQuantity
                        )}
                      </span>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleQuickStockDelta(product, 1)}
                        aria-label="Tăng tồn kho 1"
                        className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-[8px] text-[#c4c8d4] hover:bg-[#1e222e] hover:text-white disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="h-[14px] w-[14px]" />
                      </button>
                    </div>

                    {/* Quick Stock Status Dropdown */}
                    <select
                      disabled={isBusy}
                      value={product.stockStatus}
                      onChange={(e) =>
                        void patchProductQuick(
                          product.id,
                          { stockStatus: e.target.value },
                          `Đã đổi trạng thái kho của ${product.name}`
                        )
                      }
                      aria-label="Trạng thái hàng"
                      className="rounded-[10px] border border-[#2a2e3b] bg-[#0b0d11] px-[10px] py-[7px] text-[12px] text-[#e1e3ea] outline-none focus:border-[#0071e3] cursor-pointer"
                    >
                      <option value="in_stock">Có sẵn</option>
                      <option value="pre_order">Nhận Order</option>
                      <option value="out_of_stock">Hết hàng</option>
                    </select>

                    {/* Toggle Visibility */}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        void patchProductQuick(
                          product.id,
                          { isVisible: !product.isVisible },
                          product.isVisible
                            ? `Đã ẩn "${product.name}" khỏi trang web.`
                            : `Đã hiện lại "${product.name}" lên trang web.`
                        )
                      }
                      title={
                        product.isVisible
                          ? "Đang hiển thị — bấm để ẩn"
                          : "Đang ẩn — bấm để hiện"
                      }
                      className={`inline-flex h-[34px] items-center gap-[5px] rounded-[10px] border px-[10px] text-[12px] font-medium transition-colors cursor-pointer ${
                        product.isVisible
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                          : "border-[#323645] bg-[#171a22] text-[#989ba6] hover:text-white"
                      }`}
                    >
                      {product.isVisible ? (
                        <>
                          <Eye className="h-[14px] w-[14px]" />
                          <span className="hidden sm:inline">Hiện</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-[14px] w-[14px]" />
                          <span className="hidden sm:inline">Ẩn</span>
                        </>
                      )}
                    </button>

                    {/* Reorder Up/Down (only when not filtered) */}
                    {!isFiltered && (
                      <div className="inline-flex items-center rounded-[10px] border border-[#2a2e3b] bg-[#0b0d11] p-[2px]">
                        <button
                          type="button"
                          disabled={reordering || idx === 0}
                          onClick={() => void handleMoveOrder(product.id, -1)}
                          title="Đưa lên trước"
                          className="inline-flex h-[28px] w-[28px] items-center justify-center rounded-[7px] text-[#b4b8c5] hover:bg-[#1e222e] hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="h-[14px] w-[14px]" />
                        </button>
                        <button
                          type="button"
                          disabled={reordering || idx === filtered.length - 1}
                          onClick={() => void handleMoveOrder(product.id, 1)}
                          title="Đẩy xuống sau"
                          className="inline-flex h-[28px] w-[28px] items-center justify-center rounded-[7px] text-[#b4b8c5] hover:bg-[#1e222e] hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="h-[14px] w-[14px]" />
                        </button>
                      </div>
                    )}

                    {/* Edit */}
                    <button
                      type="button"
                      onClick={() => openEditModal(product)}
                      className="inline-flex h-[34px] items-center gap-[5px] rounded-[10px] border border-[#323747] bg-[#1a1e28] px-[12px] text-[12px] font-medium text-white hover:bg-[#242938] cursor-pointer"
                    >
                      <Pencil className="h-[13px] w-[13px]" />
                      <span>Sửa</span>
                    </button>

                    {/* Delete */}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleDeleteProduct(product)}
                      title="Xóa sản phẩm"
                      className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-[10px] border border-rose-500/25 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                    >
                      <Trash2 className="h-[14px] w-[14px]" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Product Modal with Live Preview */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 backdrop-blur-md p-[12px] sm:p-[24px]"
          onClick={() => !savingForm && setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto w-full max-w-[1060px] rounded-[22px] border border-[#2a2e3b] bg-[#111318] shadow-2xl"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#22252f] px-[20px] py-[16px]">
              <div>
                <h3 className="text-[18px] font-semibold text-white">
                  {form.id ? `Chỉnh sửa: ${form.name}` : "Thêm sản phẩm mới"}
                </h3>
                <p className="text-[12px] text-[#8d91a0]">
                  Điền thông tin bên trái — xem trước thẻ hiển thị ngoài trang web ngay bên phải.
                </p>
              </div>
              <button
                type="button"
                onClick={() => !savingForm && setModalOpen(false)}
                className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#2c2f3a] bg-[#0c0e13] text-[#a0a4b2] hover:text-white cursor-pointer"
              >
                <X className="h-[17px] w-[17px]" />
              </button>
            </div>

            <form
              onSubmit={handleSubmitForm}
              className="grid grid-cols-1 lg:grid-cols-12 gap-[24px] p-[20px]"
            >
              {/* Left Column: Form Controls */}
              <div className="lg:col-span-8 space-y-[18px]">
                {/* Group 1: Images */}
                <div className="rounded-[16px] border border-[#22252f] bg-[#0c0e13]/70 p-[16px] space-y-[16px]">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-sky-400">
                    1. Hình ảnh sản phẩm
                  </p>
                  <SingleImageUploader
                    label="Ảnh đại diện chính"
                    value={form.image}
                    onChange={(url) => setForm((f) => ({ ...f, image: url }))}
                    helperText="Khuyên dùng ảnh tỷ lệ 4:3 hoặc nền tối/tách nền PNG để hiển thị đẹp nhất."
                  />
                  <GalleryImagesUploader
                    images={form.galleryImages}
                    onChange={(urls) =>
                      setForm((f) => ({ ...f, galleryImages: urls }))
                    }
                    onPromoteToPrimary={(url) =>
                      setForm((f) => ({
                        ...f,
                        image: url,
                        galleryImages: [
                          ...(f.image && f.image !== url ? [f.image] : []),
                          ...f.galleryImages.filter((x) => x !== url),
                        ],
                      }))
                    }
                  />
                </div>

                {/* Group 2: Basic info & Price & Stock */}
                <div className="rounded-[16px] border border-[#22252f] bg-[#0c0e13]/70 p-[16px] space-y-[14px]">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-sky-400">
                    2. Tên, Giá &amp; Tồn kho
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
                    <div>
                      <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
                        Tên sản phẩm *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, name: e.target.value }))
                        }
                        placeholder="VD: ATK RS7 Air"
                        className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#090b0f] px-[12px] py-[10px] text-[14px] text-white outline-none focus:border-[#0071e3]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
                        Danh mục *
                      </label>
                      <select
                        value={form.categoryId}
                        onChange={(e) => {
                          const cat = categories.find(
                            (c) => c.id === e.target.value
                          );
                          setForm((f) => ({
                            ...f,
                            categoryId: e.target.value,
                            statusLabel:
                              f.statusLabel || cat?.label.toUpperCase() || "",
                          }));
                        }}
                        className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#090b0f] px-[12px] py-[10px] text-[14px] text-white outline-none focus:border-[#0071e3]"
                      >
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
                    <div>
                      <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
                        Giá bán hiển thị *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.priceDisplay}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            priceDisplay: e.target.value,
                          }))
                        }
                        placeholder="Nhập số 1800000 hoặc 700.000₫ – 800.000₫"
                        className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#090b0f] px-[12px] py-[10px] text-[14px] text-white outline-none focus:border-[#0071e3]"
                      />
                      <p className="mt-[4px] text-[11px] text-[#858997]">
                        Nhập số thuần (VD: 1800000) sẽ tự định dạng thành 1.800.000₫.
                      </p>
                    </div>

                    <div>
                      <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
                        Giá gốc gạch ngang (tùy chọn khi sale)
                      </label>
                      <input
                        type="text"
                        value={form.originalPriceDisplay}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            originalPriceDisplay: e.target.value,
                          }))
                        }
                        placeholder="VD: 2200000 (để trống nếu không giảm giá)"
                        className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#090b0f] px-[12px] py-[10px] text-[14px] text-white outline-none focus:border-[#0071e3]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-[12px]">
                    <div>
                      <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
                        Số lượng đang có
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={form.stockQuantity}
                        onChange={(e) => {
                          const qty = Math.max(
                            0,
                            Number.parseInt(e.target.value || "0", 10) || 0
                          );
                          setForm((f) => ({
                            ...f,
                            stockQuantity: qty,
                            stockStatus:
                              qty === 0 && f.stockStatus === "in_stock"
                                ? "out_of_stock"
                                : qty > 0 && f.stockStatus === "out_of_stock"
                                  ? "in_stock"
                                  : f.stockStatus,
                          }));
                        }}
                        className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#090b0f] px-[12px] py-[10px] text-[14px] text-white outline-none focus:border-[#0071e3]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
                        Trạng thái hàng
                      </label>
                      <select
                        value={form.stockStatus}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            stockStatus: e.target.value as StockStatus,
                          }))
                        }
                        className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#090b0f] px-[12px] py-[10px] text-[14px] text-white outline-none focus:border-[#0071e3]"
                      >
                        <option value="in_stock">Có sẵn</option>
                        <option value="pre_order">Nhận Order</option>
                        <option value="out_of_stock">Hết hàng</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
                        Hiển thị ngoài web
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((f) => ({ ...f, isVisible: !f.isVisible }))
                        }
                        className={`flex w-full items-center justify-center gap-[8px] rounded-[10px] border px-[12px] py-[10px] text-[13px] font-medium cursor-pointer ${
                          form.isVisible
                            ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                            : "border-[#323645] bg-[#14171f] text-[#989ba6]"
                        }`}
                      >
                        {form.isVisible ? (
                          <>
                            <Eye className="h-[15px] w-[15px]" />
                            <span>Đang hiển thị</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-[15px] w-[15px]" />
                            <span>Đang ẩn</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-[12px]">
                    <div>
                      <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
                        Nhãn phụ trên thẻ
                      </label>
                      <input
                        type="text"
                        value={form.statusLabel}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            statusLabel: e.target.value,
                          }))
                        }
                        placeholder="VD: BÀN PHÍM HE · MỚI VỀ"
                        className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#090b0f] px-[12px] py-[10px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
                        Màu nhãn phụ
                      </label>
                      <select
                        value={form.statusTone}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            statusTone: e.target.value as ProductStatusTone,
                          }))
                        }
                        className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#090b0f] px-[12px] py-[10px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                      >
                        <option value="copper">Cam nổi bật (Flagship / HE)</option>
                        <option value="ash">Xám tinh tế (Tiêu chuẩn)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
                        Hình minh họa dự phòng
                      </label>
                      <select
                        value={form.silhouette}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            silhouette: e.target
                              .value as HardwareSilhouetteType,
                          }))
                        }
                        className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#090b0f] px-[12px] py-[10px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                      >
                        {SILHOUETTE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Group 3: Channel Links */}
                <div className="rounded-[16px] border border-[#22252f] bg-[#0c0e13]/70 p-[16px] space-y-[12px]">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-sky-400">
                    3. Link mua hàng (Shopee / TikTok / Zalo)
                  </p>
                  <p className="text-[12px] text-[#8d91a0]">
                    Gắn link trực tiếp tới sản phẩm trên Shopee của shop. Nếu bỏ trống, web tự động dùng link gian hàng mặc định trong mục Cài đặt.
                  </p>

                  <div>
                    <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
                      Link sản phẩm trên Shopee
                    </label>
                    <div className="flex items-center gap-[8px]">
                      <input
                        type="url"
                        value={form.shopeeUrl}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, shopeeUrl: e.target.value }))
                        }
                        placeholder="https://shopee.vn/..."
                        className="flex-1 rounded-[10px] border border-[#2b2f3d] bg-[#090b0f] px-[12px] py-[10px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                      />
                      {form.shopeeUrl && (
                        <a
                          href={form.shopeeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-[4px] rounded-[10px] border border-[#323747] bg-[#171a22] px-[12px] py-[10px] text-[12px] text-sky-300 hover:bg-[#222634]"
                        >
                          <span>Mở thử</span>
                          <ExternalLink className="h-[13px] w-[13px]" />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
                    <div>
                      <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
                        Link TikTok Shop (tùy chọn)
                      </label>
                      <input
                        type="url"
                        value={form.tiktokUrl}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, tiktokUrl: e.target.value }))
                        }
                        placeholder="Để trống = dùng kênh TikTok shop"
                        className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#090b0f] px-[12px] py-[10px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                      />
                    </div>
                    <div>
                      <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
                        Link Zalo tư vấn (tùy chọn)
                      </label>
                      <input
                        type="url"
                        value={form.zaloUrl}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, zaloUrl: e.target.value }))
                        }
                        placeholder="Để trống = dùng Zalo mặc định"
                        className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#090b0f] px-[12px] py-[10px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                      />
                    </div>
                  </div>
                </div>

                {/* Group 4: Marketing Copy */}
                <div className="rounded-[16px] border border-[#22252f] bg-[#0c0e13]/70 p-[16px] space-y-[12px]">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-sky-400">
                    4. Mô tả &amp; Điểm nổi bật
                  </p>

                  <div>
                    <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
                      Mô tả ngắn 1 dòng (hiện ngoài thẻ sản phẩm)
                    </label>
                    <input
                      type="text"
                      value={form.shortSummary}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, shortSummary: e.target.value }))
                      }
                      placeholder="VD: Bàn phím HE hiệu năng cao · Phản hồi vượt trội"
                      className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#090b0f] px-[12px] py-[10px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
                      Mô tả chi tiết (hiện khi bấm Xem nhanh)
                    </label>
                    <textarea
                      rows={3}
                      value={form.modalDescription}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          modalDescription: e.target.value,
                        }))
                      }
                      placeholder="Mô tả chi tiết ưu điểm, cảm giác gõ/dùng, bảo hành..."
                      className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#090b0f] px-[12px] py-[10px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
                      Các điểm nổi bật (mỗi dòng 1 ý)
                    </label>
                    <textarea
                      rows={4}
                      value={form.highlightsText}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          highlightsText: e.target.value,
                        }))
                      }
                      placeholder={"Rapid Trigger 0.001mm · 8K Polling Rate\nBảo hành 6 – 12 tháng\nHỗ trợ cài đặt & tinh chỉnh tận tình"}
                      className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#090b0f] px-[12px] py-[10px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                    />
                  </div>
                </div>
              </div>

              {/* Right Column: Live Storefront Card Preview */}
              <div className="lg:col-span-4">
                <div className="lg:sticky lg:top-[20px] space-y-[16px]">
                  <div className="rounded-[16px] border border-[#22252f] bg-[#0c0e13] p-[16px]">
                    <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#989ba6] mb-[12px]">
                      Xem trước ngoài trang web
                    </p>

                    {/* Preview Card mirroring ProductShowcase */}
                    <div className="rounded-[24px] border border-[#333336] bg-black p-[18px]">
                      <div className="flex items-center justify-between gap-[8px]">
                        <span
                          className={`text-[11px] font-semibold uppercase truncate ${
                            form.statusTone === "copper"
                              ? "text-[#e67a35]"
                              : "text-[#86868b]"
                          }`}
                        >
                          {form.statusLabel || "NHÃN SẢN PHẨM"}
                        </span>
                        <StockStatusBadge
                          product={{
                            stockQuantity: form.stockQuantity,
                            stockStatus: form.stockStatus,
                          }}
                          showStockCount={settings.showStockCount}
                        />
                      </div>

                      <div className="relative mt-[12px] aspect-[4/3] w-full overflow-hidden rounded-[18px] border border-[#1d1d1f] bg-[#050507] flex items-center justify-center">
                        {previewDiscount !== null && (
                          <span className="absolute top-[8px] left-[8px] z-10 rounded-full bg-rose-600/90 px-[8px] py-[2px] text-[10px] font-semibold text-white">
                            -{previewDiscount}%
                          </span>
                        )}
                        {form.galleryImages.length > 0 && (
                          <span className="absolute bottom-[8px] right-[8px] z-10 inline-flex items-center gap-[3px] rounded-full bg-black/80 border border-white/15 px-[7px] py-[2px] text-[10px] text-white">
                            <Images className="h-[10px] w-[10px]" />
                            +{form.galleryImages.length} ảnh
                          </span>
                        )}
                        {form.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={form.image}
                            alt={form.name || "Xem trước"}
                            className="h-full w-full object-contain p-[10px]"
                          />
                        ) : (
                          <span className="text-[12px] text-[#5e6270]">
                            Ảnh sản phẩm sẽ hiện tại đây
                          </span>
                        )}
                      </div>

                      <div className="mt-[14px]">
                        <p className="text-[17px] font-semibold text-[#f5f5f7]">
                          {form.name || "Tên sản phẩm"}
                        </p>
                        <p className="mt-[4px] text-[13px] text-[#b4b4be] line-clamp-1">
                          {form.shortSummary ||
                            "Mô tả ngắn 1 dòng sẽ hiển thị ở đây..."}
                        </p>
                      </div>

                      <div className="mt-[14px] border-t border-[#2a2a2e] pt-[12px]">
                        <div className="flex items-baseline justify-between gap-[8px]">
                          <span className="text-[11px] text-[#9c9ca6]">
                            Giá tham khảo
                          </span>
                          <div className="flex items-baseline gap-[6px]">
                            {previewOriginal && (
                              <span className="text-[11px] text-[#86868b] line-through tabular-price">
                                {previewOriginal}
                              </span>
                            )}
                            <span className="text-[14px] font-semibold text-white tabular-price">
                              {previewPrice}
                            </span>
                          </div>
                        </div>

                        <div className="mt-[12px] flex items-center gap-[8px]">
                          <span className="flex-1 rounded-full border border-[#6e6e73] py-[6px] text-center text-[11px] text-[#f5f5f7]">
                            Xem nhanh
                          </span>
                          {previewOutOfStock ? (
                            <span className="flex-1 rounded-full bg-amber-600 py-[6px] text-center text-[11px] font-medium text-white">
                              Đặt trước / Zalo
                            </span>
                          ) : (
                            <span className="flex-1 rounded-full bg-[#0071e3] py-[6px] text-center text-[11px] font-medium text-white">
                              Mua ngay
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Save / Cancel Actions */}
                  <div className="flex items-center gap-[10px]">
                    <button
                      type="button"
                      disabled={savingForm}
                      onClick={() => setModalOpen(false)}
                      className="flex-1 rounded-[12px] border border-[#2f3340] bg-[#161922] px-[14px] py-[11px] text-[14px] font-medium text-[#d4d6de] hover:bg-[#1f2330] cursor-pointer"
                    >
                      Hủy
                    </button>
                    <button
                      type="submit"
                      disabled={savingForm}
                      className="flex-1 inline-flex items-center justify-center gap-[6px] rounded-[12px] bg-[#0071e3] px-[14px] py-[11px] text-[14px] font-semibold text-white hover:bg-[#0077ed] disabled:opacity-60 cursor-pointer"
                    >
                      {savingForm ? (
                        <>
                          <Loader2 className="h-[15px] w-[15px] animate-spin" />
                          <span>Đang lưu...</span>
                        </>
                      ) : (
                        <>
                          <Check className="h-[15px] w-[15px]" />
                          <span>Lưu sản phẩm</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
