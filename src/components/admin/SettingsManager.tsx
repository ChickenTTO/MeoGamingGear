"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Check,
  Cloud,
  Database,
  KeyRound,
  Loader2,
  ShieldCheck,
  Store,
} from "lucide-react";
import type { SiteSettingsRecord, SystemRuntimeInfo } from "@/lib/types";
import { SingleImageUploader } from "./AdminImageUploader";

interface SettingsManagerProps {
  settings: SiteSettingsRecord;
  adminUsername: string;
  system: SystemRuntimeInfo;
  onRefresh: () => Promise<void>;
  onToast: (message: string, tone?: "success" | "error") => void;
}

export function SettingsManager({
  settings,
  adminUsername,
  system,
  onRefresh,
  onToast,
}: SettingsManagerProps) {
  const [form, setForm] = useState<SiteSettingsRecord>(settings);
  const [saving, setSaving] = useState(false);

  // Account credentials form
  const [newUsername, setNewUsername] = useState(adminUsername);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  useEffect(() => {
    setNewUsername(adminUsername);
  }, [adminUsername]);

  async function handleSaveSettings(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Lưu cài đặt thất bại.");
      await onRefresh();
      onToast("Đã lưu toàn bộ thông tin cửa hàng!", "success");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Lỗi lưu cài đặt.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleChangeCredentials(e: FormEvent) {
    e.preventDefault();
    if (!currentPassword) {
      onToast("Vui lòng nhập mật khẩu hiện tại.", "error");
      return;
    }
    if (newPassword && newPassword !== confirmPassword) {
      onToast("Mật khẩu mới nhập lại không khớp.", "error");
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch("/api/admin/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newUsername,
          newPassword: newPassword || undefined,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Đổi thông tin đăng nhập thất bại.");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      await onRefresh();
      onToast("Đã cập nhật tài khoản & mật khẩu quản trị!", "success");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Lỗi đổi mật khẩu.", "error");
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div className="space-y-[24px] max-w-[920px]">
      <div>
        <h2 className="text-[22px] font-semibold text-white">
          Cài đặt Cửa hàng &amp; Bảo mật
        </h2>
        <p className="mt-[4px] text-[13px] text-[#989ba6]">
          Tùy chỉnh hiển thị tồn kho, logo, hotline, địa chỉ, các kênh Shopee/TikTok/Zalo mặc định và mật khẩu quản trị.
        </p>
      </div>

      {/* Shop Settings Form */}
      <form
        onSubmit={handleSaveSettings}
        className="rounded-[18px] border border-[#22252f] bg-[#111318] p-[20px] space-y-[20px]"
      >
        <div className="flex items-center gap-[8px]">
          <Store className="h-[18px] w-[18px] text-sky-400" />
          <h3 className="text-[16px] font-semibold text-white">
            Thông tin Cửa hàng &amp; Tùy chọn hiển thị
          </h3>
        </div>

        {/* Highlighted Toggle: Show Exact Stock Count */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-[12px] rounded-[14px] border border-sky-500/25 bg-sky-500/8 p-[14px]">
          <div>
            <p className="text-[14px] font-semibold text-white">
              Hiện con số tồn kho chính xác ngoài trang web
            </p>
            <p className="mt-[2px] text-[12px] text-[#a7acb9]">
              {form.showStockCount
                ? "Đang BẬT: Khách sẽ thấy cụ thể số lượng đang có (VD: Còn 12, Sắp hết · Còn 2)."
                : "Đang TẮT: Khách chỉ thấy trạng thái chung (Còn hàng / Nhận Order / Hết hàng), không lộ số tồn kho."}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={form.showStockCount}
            onClick={() =>
              setForm((f) => ({ ...f, showStockCount: !f.showStockCount }))
            }
            className={`relative inline-flex h-[28px] w-[52px] shrink-0 items-center rounded-full transition-colors cursor-pointer ${
              form.showStockCount ? "bg-[#0071e3]" : "bg-[#2e3240]"
            }`}
          >
            <span
              className={`inline-block h-[22px] w-[22px] rounded-full bg-white shadow transition-transform ${
                form.showStockCount ? "translate-x-[27px]" : "translate-x-[3px]"
              }`}
            />
          </button>
        </div>

        {/* Logo Uploader */}
        <SingleImageUploader
          label="Logo thương hiệu"
          value={form.logoPath}
          onChange={(url) => setForm((f) => ({ ...f, logoPath: url }))}
          placeholder="/images/logo.png"
        />

        {/* Brand & Contact */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
          <div>
            <label className="block text-[13px] font-medium text-[#d4d6de] mb-[5px]">
              Tên thương hiệu / Shop
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[9px] text-[14px] text-white outline-none focus:border-[#0071e3]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#d4d6de] mb-[5px]">
              Slogan
            </label>
            <input
              type="text"
              value={form.slogan}
              onChange={(e) =>
                setForm((f) => ({ ...f, slogan: e.target.value }))
              }
              className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[9px] text-[14px] text-white outline-none focus:border-[#0071e3]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#d4d6de] mb-[5px]">
            Giới thiệu ngắn về shop
          </label>
          <input
            type="text"
            value={form.shopDescription}
            onChange={(e) =>
              setForm((f) => ({ ...f, shopDescription: e.target.value }))
            }
            className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[9px] text-[14px] text-white outline-none focus:border-[#0071e3]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-[12px]">
          <div>
            <label className="block text-[13px] font-medium text-[#d4d6de] mb-[5px]">
              Hotline / Zalo hiển thị
            </label>
            <input
              type="text"
              value={form.hotlineDisplay}
              onChange={(e) =>
                setForm((f) => ({ ...f, hotlineDisplay: e.target.value }))
              }
              className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[9px] text-[14px] text-white outline-none focus:border-[#0071e3]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#d4d6de] mb-[5px]">
              Email liên hệ
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[9px] text-[14px] text-white outline-none focus:border-[#0071e3]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#d4d6de] mb-[5px]">
              Địa chỉ cửa hàng
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) =>
                setForm((f) => ({ ...f, address: e.target.value }))
              }
              className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[9px] text-[14px] text-white outline-none focus:border-[#0071e3]"
            />
          </div>
        </div>

        {/* Channel Links */}
        <div className="border-t border-[#22252f] pt-[16px] space-y-[12px]">
          <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-sky-400">
            Liên kết các kênh chính thức mặc định
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
            <div>
              <label className="block text-[12px] text-[#b4b8c5] mb-[4px]">
                Link gian hàng Shopee
              </label>
              <input
                type="url"
                value={form.shopeeUrl}
                onChange={(e) =>
                  setForm((f) => ({ ...f, shopeeUrl: e.target.value }))
                }
                className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[9px] text-[13px] text-white outline-none focus:border-[#0071e3]"
              />
            </div>
            <div>
              <label className="block text-[12px] text-[#b4b8c5] mb-[4px]">
                Tên hiển thị Shopee (Handle)
              </label>
              <input
                type="text"
                value={form.shopeeHandle}
                onChange={(e) =>
                  setForm((f) => ({ ...f, shopeeHandle: e.target.value }))
                }
                className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[9px] text-[13px] text-white outline-none focus:border-[#0071e3]"
              />
            </div>

            <div>
              <label className="block text-[12px] text-[#b4b8c5] mb-[4px]">
                Link kênh TikTok
              </label>
              <input
                type="url"
                value={form.tiktokUrl}
                onChange={(e) =>
                  setForm((f) => ({ ...f, tiktokUrl: e.target.value }))
                }
                className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[9px] text-[13px] text-white outline-none focus:border-[#0071e3]"
              />
            </div>
            <div>
              <label className="block text-[12px] text-[#b4b8c5] mb-[4px]">
                Tên kênh TikTok (VD: @meogaminggear)
              </label>
              <input
                type="text"
                value={form.tiktokHandle}
                onChange={(e) =>
                  setForm((f) => ({ ...f, tiktokHandle: e.target.value }))
                }
                className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[9px] text-[13px] text-white outline-none focus:border-[#0071e3]"
              />
            </div>

            <div>
              <label className="block text-[12px] text-[#b4b8c5] mb-[4px]">
                Link Facebook Page
              </label>
              <input
                type="url"
                value={form.facebookUrl}
                onChange={(e) =>
                  setForm((f) => ({ ...f, facebookUrl: e.target.value }))
                }
                className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[9px] text-[13px] text-white outline-none focus:border-[#0071e3]"
              />
            </div>
            <div>
              <label className="block text-[12px] text-[#b4b8c5] mb-[4px]">
                Tên Facebook Page
              </label>
              <input
                type="text"
                value={form.facebookHandle}
                onChange={(e) =>
                  setForm((f) => ({ ...f, facebookHandle: e.target.value }))
                }
                className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[9px] text-[13px] text-white outline-none focus:border-[#0071e3]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[12px] text-[#b4b8c5] mb-[4px]">
                Link Zalo tư vấn (VD: https://zalo.me/0386156266)
              </label>
              <input
                type="url"
                value={form.zaloUrl}
                onChange={(e) =>
                  setForm((f) => ({ ...f, zaloUrl: e.target.value }))
                }
                className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[9px] text-[13px] text-white outline-none focus:border-[#0071e3]"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-[6px]">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-[6px] rounded-[11px] bg-[#0071e3] px-[20px] py-[10px] text-[14px] font-semibold text-white hover:bg-[#0077ed] disabled:opacity-60 cursor-pointer"
          >
            {saving ? (
              <Loader2 className="h-[15px] w-[15px] animate-spin" />
            ) : (
              <Check className="h-[15px] w-[15px]" />
            )}
            <span>Lưu cài đặt cửa hàng</span>
          </button>
        </div>
      </form>

      {/* Admin Security Form */}
      <form
        onSubmit={handleChangeCredentials}
        className="rounded-[18px] border border-[#22252f] bg-[#111318] p-[20px] space-y-[14px]"
      >
        <div className="flex items-center gap-[8px]">
          <KeyRound className="h-[18px] w-[18px] text-amber-400" />
          <h3 className="text-[16px] font-semibold text-white">
            Đổi tài khoản &amp; mật khẩu quản trị
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
          <div>
            <label className="block text-[12px] text-[#b4b8c5] mb-[4px]">
              Tên đăng nhập
            </label>
            <input
              type="text"
              required
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[9px] text-[13px] text-white outline-none focus:border-[#0071e3]"
            />
          </div>
          <div>
            <label className="block text-[12px] text-[#b4b8c5] mb-[4px]">
              Mật khẩu hiện tại *
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Nhập mật khẩu đang dùng"
              className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[9px] text-[13px] text-white outline-none focus:border-[#0071e3]"
            />
          </div>
          <div>
            <label className="block text-[12px] text-[#b4b8c5] mb-[4px]">
              Mật khẩu mới (tối thiểu 6 ký tự)
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Để trống nếu chỉ đổi tên đăng nhập"
              className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[9px] text-[13px] text-white outline-none focus:border-[#0071e3]"
            />
          </div>
          <div>
            <label className="block text-[12px] text-[#b4b8c5] mb-[4px]">
              Nhập lại mật khẩu mới
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Xác nhận mật khẩu mới"
              className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[9px] text-[13px] text-white outline-none focus:border-[#0071e3]"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingPassword}
            className="inline-flex items-center gap-[6px] rounded-[10px] border border-amber-500/35 bg-amber-500/15 px-[16px] py-[9px] text-[13px] font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-60 cursor-pointer"
          >
            {savingPassword ? (
              <Loader2 className="h-[14px] w-[14px] animate-spin" />
            ) : (
              <ShieldCheck className="h-[15px] w-[15px]" />
            )}
            <span>Cập nhật bảo mật</span>
          </button>
        </div>
      </form>

      {/* Infrastructure Status Card */}
      <div className="rounded-[18px] border border-[#22252f] bg-[#111318] p-[20px]">
        <h3 className="text-[14px] font-semibold text-white mb-[12px]">
          Trạng thái kết nối hạ tầng (Neon PostgreSQL &amp; Cloudinary)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
          <div className="flex items-center gap-[12px] rounded-[12px] border border-[#232734] bg-[#0b0d11] p-[12px]">
            <Database className="h-[20px] w-[20px] text-sky-400 shrink-0" />
            <div>
              <p className="text-[12px] text-[#989ba6]">Cơ sở dữ liệu</p>
              <p className="text-[13px] font-semibold text-white">
                {system.databaseMode === "neon-postgres"
                  ? "Đã kết nối Neon PostgreSQL"
                  : system.databaseMode === "local-json"
                    ? "Kho dữ liệu Local (.data/local-db.json)"
                    : "Chưa cấu hình DATABASE_URL trên Vercel"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-[12px] rounded-[12px] border border-[#232734] bg-[#0b0d11] p-[12px]">
            <Cloud className="h-[20px] w-[20px] text-emerald-400 shrink-0" />
            <div>
              <p className="text-[12px] text-[#989ba6]">Lưu trữ hình ảnh</p>
              <p className="text-[13px] font-semibold text-white">
                {system.storageMode === "cloudinary"
                  ? "Đã kết nối Cloudinary CDN"
                  : system.storageMode === "local-uploads"
                    ? "Lưu ảnh Local (public/uploads/)"
                    : "Chưa cấu hình Cloudinary trên Vercel"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
