"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { DRIVER_TABS, type DriverFilterTab, type DriverKind } from "@/data/drivers";
import type {
  DriverRecord,
  ProductRecord,
  SiteSettingsRecord,
} from "@/lib/types";

interface DriversManagerProps {
  drivers: DriverRecord[];
  products: ProductRecord[];
  settings: SiteSettingsRecord;
  onRefresh: () => Promise<void>;
  onToast: (message: string, tone?: "success" | "error") => void;
}

const KIND_OPTIONS: { value: DriverKind; label: string }[] = [
  { value: "driver", label: "File tải Driver" },
  { value: "video", label: "Video hướng dẫn" },
  { value: "web-via", label: "Web cấu hình (VIA / Web Driver)" },
  { value: "guide-doc", label: "Tài liệu hướng dẫn" },
  { value: "folder", label: "Thư mục Google Drive" },
];

interface DriverFormState {
  id: string | null;
  kicker: string;
  title: string;
  brand: string;
  description: string;
  fileMeta: string;
  productIds: string[];
  compatibleModelsText: string;
  tabs: DriverFilterTab[];
  isFeaturedProductDriver: boolean;
  primaryLabel: string;
  primaryUrl: string;
  primaryKind: DriverKind;
  primaryMeta: string;
  secondaryLabel: string;
  secondaryUrl: string;
  secondaryKind: DriverKind;
  secondaryMeta: string;
  keywordsText: string;
  isVisible: boolean;
}

function createEmptyDriverForm(): DriverFormState {
  return {
    id: null,
    kicker: "DRIVER CHÍNH THỨC",
    title: "",
    brand: "",
    description: "",
    fileMeta: "",
    productIds: [],
    compatibleModelsText: "",
    tabs: ["featured", "keyboard"],
    isFeaturedProductDriver: true,
    primaryLabel: "Tải Driver",
    primaryUrl: "",
    primaryKind: "driver",
    primaryMeta: "",
    secondaryLabel: "",
    secondaryUrl: "",
    secondaryKind: "video",
    secondaryMeta: "",
    keywordsText: "",
    isVisible: true,
  };
}

function driverToForm(d: DriverRecord): DriverFormState {
  return {
    id: d.id,
    kicker: d.kicker,
    title: d.title,
    brand: d.brand,
    description: d.description,
    fileMeta: d.fileMeta,
    productIds: [...d.productIds],
    compatibleModelsText: d.compatibleModels.join(", "),
    tabs: [...d.tabs],
    isFeaturedProductDriver: d.isFeaturedProductDriver,
    primaryLabel: d.primaryAction.label,
    primaryUrl: d.primaryAction.url,
    primaryKind: d.primaryAction.kind,
    primaryMeta: d.primaryAction.meta || "",
    secondaryLabel: d.secondaryAction?.label || "",
    secondaryUrl: d.secondaryAction?.url || "",
    secondaryKind: d.secondaryAction?.kind || "video",
    secondaryMeta: d.secondaryAction?.meta || "",
    keywordsText: d.searchKeywords.join(", "),
    isVisible: d.isVisible,
  };
}

export function DriversManager({
  drivers,
  products,
  settings,
  onRefresh,
  onToast,
}: DriversManagerProps) {
  const [search, setSearch] = useState("");
  const [driveRootUrl, setDriveRootUrl] = useState(settings.driveRootUrl);
  const [savingRoot, setSavingRoot] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [form, setForm] = useState<DriverFormState>(createEmptyDriverForm);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return drivers;
    return drivers.filter((d) =>
      `${d.title} ${d.brand} ${d.kicker} ${d.compatibleModels.join(" ")}`
        .toLowerCase()
        .includes(q)
    );
  }, [drivers, search]);

  async function handleSaveDriveRoot(e: FormEvent) {
    e.preventDefault();
    setSavingRoot(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ driveRootUrl }),
      });
      if (!res.ok) throw new Error("Lưu link kho Drive thất bại.");
      await onRefresh();
      onToast("Đã cập nhật link thư mục Google Drive tổng.", "success");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Lỗi lưu link.", "error");
    } finally {
      setSavingRoot(false);
    }
  }

  async function handleToggleVisible(d: DriverRecord) {
    setBusyId(d.id);
    try {
      const res = await fetch(`/api/admin/drivers/${encodeURIComponent(d.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isVisible: !d.isVisible }),
      });
      if (!res.ok) throw new Error("Cập nhật thất bại.");
      await onRefresh();
      onToast(
        d.isVisible ? `Đã ẩn "${d.title}".` : `Đã hiện "${d.title}".`,
        "success"
      );
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Lỗi cập nhật.", "error");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(d: DriverRecord) {
    if (!window.confirm(`Xóa mục driver "${d.title}"?`)) return;
    setBusyId(d.id);
    try {
      const res = await fetch(`/api/admin/drivers/${encodeURIComponent(d.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Xóa thất bại.");
      await onRefresh();
      onToast(`Đã xóa "${d.title}".`, "success");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Lỗi xóa.", "error");
    } finally {
      setBusyId(null);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.primaryUrl.trim()) {
      onToast("Vui lòng nhập tên driver và đường link tải chính.", "error");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        kicker: form.kicker.trim() || "DRIVER CHÍNH THỨC",
        title: form.title.trim(),
        brand: form.brand.trim() || "Khác",
        description: form.description.trim(),
        fileMeta: form.fileMeta.trim(),
        productIds: form.productIds,
        compatibleModels: form.compatibleModelsText
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        tabs: form.tabs.length > 0 ? form.tabs : ["featured"],
        isFeaturedProductDriver: form.isFeaturedProductDriver,
        primaryAction: {
          label: form.primaryLabel.trim() || "Tải Driver",
          url: form.primaryUrl.trim(),
          kind: form.primaryKind,
          meta: form.primaryMeta.trim() || undefined,
        },
        secondaryAction:
          form.secondaryLabel.trim() && form.secondaryUrl.trim()
            ? {
                label: form.secondaryLabel.trim(),
                url: form.secondaryUrl.trim(),
                kind: form.secondaryKind,
                meta: form.secondaryMeta.trim() || undefined,
              }
            : null,
        searchKeywords: form.keywordsText
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        isVisible: form.isVisible,
      };

      const isEdit = Boolean(form.id);
      const res = await fetch(
        isEdit
          ? `/api/admin/drivers/${encodeURIComponent(form.id!)}`
          : "/api/admin/drivers",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Lưu driver thất bại.");

      await onRefresh();
      setModalOpen(false);
      onToast(
        isEdit ? `Đã cập nhật "${payload.title}".` : `Đã thêm "${payload.title}".`,
        "success"
      );
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Lỗi lưu driver.", "error");
    } finally {
      setSaving(false);
    }
  }

  function toggleTab(tab: DriverFilterTab) {
    setForm((f) => ({
      ...f,
      tabs: f.tabs.includes(tab)
        ? f.tabs.filter((t) => t !== tab)
        : [...f.tabs, tab],
    }));
  }

  function toggleProduct(productId: string) {
    setForm((f) => ({
      ...f,
      productIds: f.productIds.includes(productId)
        ? f.productIds.filter((id) => id !== productId)
        : [...f.productIds, productId],
    }));
  }

  return (
    <div className="space-y-[20px]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-[12px]">
        <div>
          <h2 className="text-[22px] font-semibold text-white">
            Quản lý Driver Hub ({drivers.length})
          </h2>
          <p className="mt-[4px] text-[13px] text-[#989ba6]">
            Thêm hoặc cập nhật link phần mềm, driver bàn phím/chuột/tai nghe và video hướng dẫn cho khách hàng.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setForm(createEmptyDriverForm());
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-[8px] rounded-[12px] bg-[#0071e3] px-[18px] py-[10px] text-[14px] font-semibold text-white hover:bg-[#0077ed] cursor-pointer shrink-0"
        >
          <Plus className="h-[16px] w-[16px]" />
          <span>Thêm Driver mới</span>
        </button>
      </div>

      {/* Root Google Drive Link */}
      <form
        onSubmit={handleSaveDriveRoot}
        className="flex flex-col sm:flex-row gap-[10px] rounded-[16px] border border-[#22252f] bg-[#111318] p-[14px]"
      >
        <div className="flex-1">
          <label className="block text-[12px] text-[#989ba6] mb-[4px]">
            Đường link thư mục Google Drive tổng (nút &ldquo;Mở Google Drive tổng&rdquo;)
          </label>
          <input
            type="url"
            value={driveRootUrl}
            onChange={(e) => setDriveRootUrl(e.target.value)}
            className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[8px] text-[13px] text-white outline-none focus:border-[#0071e3]"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={savingRoot}
            className="inline-flex items-center gap-[6px] rounded-[10px] border border-[#323747] bg-[#1a1e28] px-[14px] py-[8px] text-[13px] font-medium text-white hover:bg-[#242938] cursor-pointer"
          >
            {savingRoot ? (
              <Loader2 className="h-[14px] w-[14px] animate-spin" />
            ) : (
              <Check className="h-[14px] w-[14px]" />
            )}
            <span>Lưu link Drive</span>
          </button>
        </div>
      </form>

      {/* Search */}
      <div className="relative max-w-[440px]">
        <Search className="pointer-events-none absolute left-[12px] top-1/2 -translate-y-1/2 h-[15px] w-[15px] text-[#7a7e8c]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm driver theo tên, hãng, mẫu phím/chuột..."
          className="w-full rounded-[10px] border border-[#292d3a] bg-[#111318] pl-[36px] pr-[12px] py-[9px] text-[13px] text-white placeholder:text-[#666a78] outline-none focus:border-[#0071e3]"
        />
      </div>

      {/* Drivers List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-[12px]">
        {filtered.map((entry) => {
          const isBusy = busyId === entry.id;
          return (
            <div
              key={entry.id}
              className={`rounded-[16px] border p-[16px] flex flex-col justify-between gap-[12px] ${
                entry.isVisible
                  ? "border-[#22252f] bg-[#111318]"
                  : "border-[#262228] bg-[#111014]/70 opacity-70"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-[8px]">
                  <p className="text-[11px] font-semibold uppercase text-amber-400">
                    {entry.brand} · {entry.kicker}
                  </p>
                  <div className="flex items-center gap-[6px]">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleToggleVisible(entry)}
                      className="inline-flex h-[28px] w-[28px] items-center justify-center rounded-[8px] border border-[#2c303e] bg-[#0b0d11] text-[#b4b8c5] hover:text-white cursor-pointer"
                      title={entry.isVisible ? "Đang hiện" : "Đang ẩn"}
                    >
                      {entry.isVisible ? (
                        <Eye className="h-[13px] w-[13px] text-emerald-400" />
                      ) : (
                        <EyeOff className="h-[13px] w-[13px]" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setForm(driverToForm(entry));
                        setModalOpen(true);
                      }}
                      className="inline-flex h-[28px] w-[28px] items-center justify-center rounded-[8px] border border-[#2c303e] bg-[#1a1e28] text-white hover:bg-[#252a38] cursor-pointer"
                    >
                      <Pencil className="h-[13px] w-[13px]" />
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleDelete(entry)}
                      className="inline-flex h-[28px] w-[28px] items-center justify-center rounded-[8px] border border-rose-500/25 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                    >
                      <Trash2 className="h-[13px] w-[13px]" />
                    </button>
                  </div>
                </div>

                <h3 className="mt-[6px] text-[15px] font-semibold text-white">
                  {entry.title}
                </h3>
                <p className="mt-[4px] text-[12px] text-[#989ba6] line-clamp-2">
                  {entry.description}
                </p>

                {entry.compatibleModels.length > 0 && (
                  <div className="mt-[8px] flex flex-wrap gap-[5px]">
                    {entry.compatibleModels.map((m) => (
                      <span
                        key={m}
                        className="rounded-full border border-[#2a2e3b] bg-[#0b0d11] px-[8px] py-[2px] text-[11px] text-[#d4d6de]"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="border-t border-[#22252f] pt-[10px] flex flex-wrap items-center justify-between gap-[8px] text-[12px]">
                <span className="text-[#858997] truncate max-w-[220px]">
                  {entry.fileMeta || "Link trực tiếp"}
                </span>
                <a
                  href={entry.primaryAction.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-[4px] text-sky-400 hover:underline"
                >
                  <span>{entry.primaryAction.label}</span>
                  <ExternalLink className="h-[12px] w-[12px]" />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 backdrop-blur-md p-[12px] sm:p-[24px]"
          onClick={() => !saving && setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="my-auto w-full max-w-[760px] rounded-[20px] border border-[#2a2e3b] bg-[#111318] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#22252f] px-[20px] py-[14px]">
              <h3 className="text-[17px] font-semibold text-white">
                {form.id ? `Chỉnh sửa Driver: ${form.title}` : "Thêm mục Driver mới"}
              </h3>
              <button
                type="button"
                onClick={() => !saving && setModalOpen(false)}
                className="inline-flex h-[32px] w-[32px] items-center justify-center rounded-full border border-[#2c2f3a] text-[#a0a4b2] hover:text-white cursor-pointer"
              >
                <X className="h-[16px] w-[16px]" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-[20px] space-y-[14px]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
                <div>
                  <label className="block text-[12px] font-medium text-[#d4d6de] mb-[4px]">
                    Tên phần mềm / Driver *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, title: e.target.value }))
                    }
                    placeholder="VD: ATK HUB v3.1.13"
                    className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#090b0f] px-[12px] py-[9px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#d4d6de] mb-[4px]">
                    Hãng sản xuất
                  </label>
                  <input
                    type="text"
                    value={form.brand}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, brand: e.target.value }))
                    }
                    placeholder="VD: ATK, AULA, MCHOSE..."
                    className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#090b0f] px-[12px] py-[9px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
                <div>
                  <label className="block text-[12px] font-medium text-[#d4d6de] mb-[4px]">
                    Nhãn tiêu đề nhỏ (Kicker)
                  </label>
                  <input
                    type="text"
                    value={form.kicker}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, kicker: e.target.value }))
                    }
                    className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#090b0f] px-[12px] py-[9px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#d4d6de] mb-[4px]">
                    Tên file &amp; dung lượng
                  </label>
                  <input
                    type="text"
                    value={form.fileMeta}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, fileMeta: e.target.value }))
                    }
                    placeholder="VD: setup.rar · 145 MB"
                    className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#090b0f] px-[12px] py-[9px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#d4d6de] mb-[4px]">
                  Mô tả ngắn
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, description: e.target.value }))
                  }
                  className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#090b0f] px-[12px] py-[9px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                />
              </div>

              {/* Primary Download Link */}
              <div className="rounded-[12px] border border-[#22252f] bg-[#0c0e13] p-[12px] space-y-[10px]">
                <p className="text-[12px] font-semibold text-sky-400">
                  Link tải / mở chính *
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-[10px]">
                  <input
                    type="text"
                    required
                    value={form.primaryLabel}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, primaryLabel: e.target.value }))
                    }
                    placeholder="Nhãn nút (VD: Tải ATK HUB)"
                    className="rounded-[9px] border border-[#2b2f3d] bg-[#090b0f] px-[10px] py-[8px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                  />
                  <select
                    value={form.primaryKind}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        primaryKind: e.target.value as DriverKind,
                      }))
                    }
                    className="rounded-[9px] border border-[#2b2f3d] bg-[#090b0f] px-[10px] py-[8px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                  >
                    {KIND_OPTIONS.map((k) => (
                      <option key={k.value} value={k.value}>
                        {k.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={form.primaryMeta}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, primaryMeta: e.target.value }))
                    }
                    placeholder="Dung lượng (VD: 145 MB)"
                    className="rounded-[9px] border border-[#2b2f3d] bg-[#090b0f] px-[10px] py-[8px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                  />
                </div>
                <input
                  type="url"
                  required
                  value={form.primaryUrl}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, primaryUrl: e.target.value }))
                  }
                  placeholder="https://drive.google.com/..."
                  className="w-full rounded-[9px] border border-[#2b2f3d] bg-[#090b0f] px-[10px] py-[8px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                />
              </div>

              {/* Secondary Link (Optional) */}
              <div className="rounded-[12px] border border-[#22252f] bg-[#0c0e13] p-[12px] space-y-[10px]">
                <p className="text-[12px] font-semibold text-[#989ba6]">
                  Link phụ (tùy chọn: video hướng dẫn / bản dự phòng)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-[10px]">
                  <input
                    type="text"
                    value={form.secondaryLabel}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, secondaryLabel: e.target.value }))
                    }
                    placeholder="Nhãn link phụ (VD: Video hướng dẫn)"
                    className="rounded-[9px] border border-[#2b2f3d] bg-[#090b0f] px-[10px] py-[8px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                  />
                  <select
                    value={form.secondaryKind}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        secondaryKind: e.target.value as DriverKind,
                      }))
                    }
                    className="rounded-[9px] border border-[#2b2f3d] bg-[#090b0f] px-[10px] py-[8px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                  >
                    {KIND_OPTIONS.map((k) => (
                      <option key={k.value} value={k.value}>
                        {k.label}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  type="url"
                  value={form.secondaryUrl}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, secondaryUrl: e.target.value }))
                  }
                  placeholder="Để trống nếu không có link phụ"
                  className="w-full rounded-[9px] border border-[#2b2f3d] bg-[#090b0f] px-[10px] py-[8px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                />
              </div>

              {/* Tabs & Compatible Models */}
              <div>
                <label className="block text-[12px] font-medium text-[#d4d6de] mb-[6px]">
                  Hiển thị trong các mục lọc
                </label>
                <div className="flex flex-wrap gap-[8px]">
                  {DRIVER_TABS.map((tab) => {
                    const active = form.tabs.includes(tab.id);
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => toggleTab(tab.id)}
                        className={`rounded-full border px-[11px] py-[5px] text-[12px] cursor-pointer ${
                          active
                            ? "border-[#0071e3] bg-[#0071e3]/20 text-sky-300"
                            : "border-[#2c303e] bg-[#0b0d11] text-[#989ba6]"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#d4d6de] mb-[6px]">
                  Gắn với sản phẩm trên web (hiện trong cửa sổ Xem nhanh sản phẩm)
                </label>
                <div className="flex flex-wrap gap-[6px]">
                  {products.map((p) => {
                    const active = form.productIds.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => toggleProduct(p.id)}
                        className={`rounded-full border px-[10px] py-[4px] text-[12px] cursor-pointer ${
                          active
                            ? "border-emerald-500/45 bg-emerald-500/15 text-emerald-300"
                            : "border-[#2c303e] bg-[#0b0d11] text-[#989ba6]"
                        }`}
                      >
                        {p.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
                <div>
                  <label className="block text-[12px] font-medium text-[#d4d6de] mb-[4px]">
                    Nhãn thiết bị tương thích (cách nhau bởi dấu phẩy)
                  </label>
                  <input
                    type="text"
                    value={form.compatibleModelsText}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        compatibleModelsText: e.target.value,
                      }))
                    }
                    placeholder="ATK RS7 Air, ATK X1v2..."
                    className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#090b0f] px-[12px] py-[9px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#d4d6de] mb-[4px]">
                    Từ khóa tìm kiếm phụ (cách nhau dấu phẩy)
                  </label>
                  <input
                    type="text"
                    value={form.keywordsText}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, keywordsText: e.target.value }))
                    }
                    placeholder="atk, rs7, rapid trigger..."
                    className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#090b0f] px-[12px] py-[9px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-[10px] pt-[8px] border-t border-[#22252f]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-[10px] border border-[#2f3340] px-[16px] py-[9px] text-[13px] text-[#d4d6de] cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-[6px] rounded-[10px] bg-[#0071e3] px-[18px] py-[9px] text-[13px] font-semibold text-white hover:bg-[#0077ed] disabled:opacity-60 cursor-pointer"
                >
                  {saving ? (
                    <Loader2 className="h-[14px] w-[14px] animate-spin" />
                  ) : (
                    <Check className="h-[14px] w-[14px]" />
                  )}
                  <span>Lưu Driver</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
