"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import type { CategoryRecord, ProductRecord } from "@/lib/types";

interface CategoriesManagerProps {
  categories: CategoryRecord[];
  products: ProductRecord[];
  onRefresh: () => Promise<void>;
  onToast: (message: string, tone?: "success" | "error") => void;
}

export function CategoriesManager({
  categories,
  products,
  onRefresh,
  onToast,
}: CategoriesManagerProps) {
  const [newLabel, setNewLabel] = useState("");
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingLabel, setEditingLabel] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    const label = newLabel.trim();
    if (!label) return;
    setAdding(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Thêm danh mục thất bại.");
      setNewLabel("");
      await onRefresh();
      onToast(`Đã thêm danh mục "${label}".`, "success");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Lỗi thêm danh mục.", "error");
    } finally {
      setAdding(false);
    }
  }

  async function handleUpdate(id: string, patch: Partial<CategoryRecord>, msg: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/categories/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Cập nhật danh mục thất bại.");
      setEditingId(null);
      await onRefresh();
      onToast(msg, "success");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Lỗi cập nhật.", "error");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(cat: CategoryRecord) {
    const ok = window.confirm(`Bạn muốn xóa danh mục "${cat.label}"?`);
    if (!ok) return;
    setBusyId(cat.id);
    try {
      const res = await fetch(`/api/admin/categories/${encodeURIComponent(cat.id)}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Xóa danh mục thất bại.");
      await onRefresh();
      onToast(`Đã xóa danh mục "${cat.label}".`, "success");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Không thể xóa.", "error");
    } finally {
      setBusyId(null);
    }
  }

  async function handleMove(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= categories.length) return;
    const copy = [...categories];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);

    setBusyId(moved.id);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: copy.map((c) => c.id) }),
      });
      if (!res.ok) throw new Error("Không thể đổi thứ tự danh mục.");
      await onRefresh();
      onToast("Đã cập nhật thứ tự danh mục.", "success");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Lỗi đổi thứ tự.", "error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-[20px] max-w-[820px]">
      <div>
        <h2 className="text-[22px] font-semibold text-white">
          Quản lý Danh mục
        </h2>
        <p className="mt-[4px] text-[13px] text-[#989ba6]">
          Thêm các nhóm sản phẩm mới (VD: Lót chuột, Keycap, Switch, Tay cầm...) hoặc sắp xếp thứ tự tab lọc ngoài trang chủ.
        </p>
      </div>

      {/* Add Category Bar */}
      <form
        onSubmit={handleAdd}
        className="flex flex-col sm:flex-row gap-[10px] rounded-[16px] border border-[#22252f] bg-[#111318] p-[16px]"
      >
        <input
          type="text"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          placeholder="Nhập tên danh mục mới (VD: Lót chuột Gaming, Keycap...)"
          className="flex-1 rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[14px] py-[10px] text-[14px] text-white placeholder:text-[#666a78] outline-none focus:border-[#0071e3]"
        />
        <button
          type="submit"
          disabled={adding || !newLabel.trim()}
          className="inline-flex items-center justify-center gap-[6px] rounded-[10px] bg-[#0071e3] px-[18px] py-[10px] text-[14px] font-semibold text-white hover:bg-[#0077ed] disabled:opacity-50 cursor-pointer"
        >
          {adding ? (
            <Loader2 className="h-[15px] w-[15px] animate-spin" />
          ) : (
            <Plus className="h-[16px] w-[16px]" />
          )}
          <span>Thêm danh mục</span>
        </button>
      </form>

      {/* Categories List */}
      <div className="space-y-[10px]">
        {categories.map((cat, idx) => {
          const count = products.filter((p) => p.categoryId === cat.id).length;
          const isEditing = editingId === cat.id;
          const isBusy = busyId === cat.id;

          return (
            <div
              key={cat.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-[12px] rounded-[14px] border border-[#22252f] bg-[#111318] p-[14px]"
            >
              <div className="flex-1 min-w-0">
                {isEditing ? (
                  <div className="flex items-center gap-[8px]">
                    <input
                      type="text"
                      value={editingLabel}
                      onChange={(e) => setEditingLabel(e.target.value)}
                      autoFocus
                      className="flex-1 rounded-[9px] border border-[#0071e3] bg-[#090b0f] px-[10px] py-[7px] text-[14px] text-white outline-none"
                    />
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        void handleUpdate(
                          cat.id,
                          { label: editingLabel },
                          `Đã đổi tên danh mục thành "${editingLabel}".`
                        )
                      }
                      className="inline-flex items-center gap-[4px] rounded-[9px] bg-[#0071e3] px-[12px] py-[7px] text-[12px] font-semibold text-white cursor-pointer"
                    >
                      <Check className="h-[14px] w-[14px]" />
                      <span>Lưu</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-[9px] border border-[#323645] px-[10px] py-[7px] text-[12px] text-[#989ba6] cursor-pointer"
                    >
                      Hủy
                    </button>
                  </div>
                ) : (
                  <div>
                    <div className="flex flex-wrap items-center gap-[8px]">
                      <span className="text-[15px] font-semibold text-white">
                        {cat.label}
                      </span>
                      <span className="rounded-full bg-[#1a1d26] border border-[#2b3040] px-[8px] py-[2px] text-[11px] text-[#b4b8c5] tabular-spec">
                        {count} sản phẩm
                      </span>
                      {!cat.isVisible && (
                        <span className="rounded-full bg-zinc-700/40 px-[8px] py-[2px] text-[11px] text-zinc-300">
                          Đang ẩn
                        </span>
                      )}
                    </div>
                    <p className="mt-[2px] text-[11px] text-[#747886]">
                      Mã định danh: {cat.id}
                    </p>
                  </div>
                )}
              </div>

              {!isEditing && (
                <div className="flex items-center gap-[8px]">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(cat.id);
                      setEditingLabel(cat.label);
                    }}
                    className="rounded-[9px] border border-[#323747] bg-[#1a1e28] px-[11px] py-[6px] text-[12px] font-medium text-white hover:bg-[#242938] cursor-pointer"
                  >
                    Đổi tên
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() =>
                      void handleUpdate(
                        cat.id,
                        { isVisible: !cat.isVisible },
                        cat.isVisible
                          ? `Đã ẩn danh mục "${cat.label}".`
                          : `Đã hiện danh mục "${cat.label}".`
                      )
                    }
                    className={`inline-flex h-[32px] items-center gap-[5px] rounded-[9px] border px-[10px] text-[12px] cursor-pointer ${
                      cat.isVisible
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                        : "border-[#323645] bg-[#171a22] text-[#989ba6]"
                    }`}
                  >
                    {cat.isVisible ? (
                      <Eye className="h-[14px] w-[14px]" />
                    ) : (
                      <EyeOff className="h-[14px] w-[14px]" />
                    )}
                    <span>{cat.isVisible ? "Hiện" : "Ẩn"}</span>
                  </button>

                  <div className="inline-flex items-center rounded-[9px] border border-[#2a2e3b] bg-[#0b0d11] p-[2px]">
                    <button
                      type="button"
                      disabled={isBusy || idx === 0}
                      onClick={() => void handleMove(idx, -1)}
                      className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-[6px] text-[#b4b8c5] hover:bg-[#1e222e] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="h-[13px] w-[13px]" />
                    </button>
                    <button
                      type="button"
                      disabled={isBusy || idx === categories.length - 1}
                      onClick={() => void handleMove(idx, 1)}
                      className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-[6px] text-[#b4b8c5] hover:bg-[#1e222e] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="h-[13px] w-[13px]" />
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleDelete(cat)}
                    title={
                      count > 0
                        ? "Cần chuyển hết sản phẩm sang danh mục khác trước khi xóa"
                        : "Xóa danh mục"
                    }
                    className="inline-flex h-[32px] w-[32px] items-center justify-center rounded-[9px] border border-rose-500/25 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                  >
                    <Trash2 className="h-[14px] w-[14px]" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
