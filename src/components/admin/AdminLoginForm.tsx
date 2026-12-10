"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
  User,
} from "lucide-react";

interface AdminLoginFormProps {
  shopName: string;
  logoPath: string;
}

export function AdminLoginForm({ shopName, logoPath }: AdminLoginFormProps) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const logoSrc = (logoPath || "/images/logo.png").trim();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password) {
      setError("Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Tên đăng nhập hoặc mật khẩu không đúng.");
        setSubmitting(false);
        return;
      }

      router.refresh();
    } catch {
      setError("Lỗi kết nối tới máy chủ. Vui lòng thử lại.");
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-[16px] py-[32px] overflow-hidden">
      {/* Subtle ambient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-60"
        style={{
          background:
            "radial-gradient(circle at 20% 20%, rgba(0, 113, 227, 0.16), transparent 42%), radial-gradient(circle at 80% 80%, rgba(230, 122, 53, 0.12), transparent 42%)",
        }}
      />

      <div className="relative z-10 w-full max-w-[420px]">
        <div className="rounded-[24px] border border-[#262830] bg-[#111318]/95 p-[28px] sm:p-[32px] shadow-[0_24px_80px_rgba(0,0,0,0.65)] backdrop-blur-xl">
          {/* Header */}
          <div className="flex flex-col items-center text-center">
            <div className="relative h-[64px] w-[64px] overflow-hidden rounded-[16px] border border-[#2c2f3a] bg-[#090a0d] p-[6px]">
              <Image
                src={logoSrc}
                alt={shopName}
                fill
                unoptimized={
                  logoSrc.startsWith("/uploads/") || logoSrc.startsWith("http")
                }
                className="object-contain p-[6px]"
              />
            </div>

            <div className="mt-[16px] inline-flex items-center gap-[6px] rounded-full border border-sky-500/25 bg-sky-500/10 px-[12px] py-[4px] text-[11px] font-semibold uppercase tracking-[0.06em] text-sky-300">
              <ShieldCheck className="h-[13px] w-[13px]" />
              <span>Khu vực quản trị</span>
            </div>

            <h1 className="mt-[12px] text-[22px] font-semibold tracking-[-0.02em] text-white">
              {shopName}
            </h1>
            <p className="mt-[6px] text-[13px] text-[#989ba6]">
              Đăng nhập để quản lý sản phẩm, kho hàng, link Shopee &amp; thống kê
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="mt-[24px] space-y-[16px]">
            <div>
              <label
                htmlFor="admin-username"
                className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]"
              >
                Tên đăng nhập
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-[14px] top-1/2 -translate-y-1/2 h-[16px] w-[16px] text-[#7a7e8c]" />
                <input
                  id="admin-username"
                  type="text"
                  autoComplete="username"
                  autoFocus
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Nhập tên tài khoản..."
                  className="w-full rounded-[12px] border border-[#2c2f3a] bg-[#0b0d11] pl-[42px] pr-[14px] py-[11px] text-[14px] text-white placeholder:text-[#666a78] outline-none transition-colors focus:border-[#0071e3] focus:ring-2 focus:ring-[#0071e3]/25"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]"
              >
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-[14px] top-1/2 -translate-y-1/2 h-[16px] w-[16px] text-[#7a7e8c]" />
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu..."
                  className="w-full rounded-[12px] border border-[#2c2f3a] bg-[#0b0d11] pl-[42px] pr-[44px] py-[11px] text-[14px] text-white placeholder:text-[#666a78] outline-none transition-colors focus:border-[#0071e3] focus:ring-2 focus:ring-[#0071e3]/25"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  className="absolute right-[10px] top-1/2 -translate-y-1/2 inline-flex h-[30px] w-[30px] items-center justify-center rounded-[8px] text-[#8d91a0] hover:text-white cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-[16px] w-[16px]" />
                  ) : (
                    <Eye className="h-[16px] w-[16px]" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-[12px] border border-rose-500/35 bg-rose-500/12 px-[14px] py-[10px] text-[13px] text-rose-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-[4px] inline-flex w-full items-center justify-center gap-[8px] rounded-[12px] bg-[#0071e3] px-[16px] py-[12px] text-[14px] font-semibold text-white transition-colors hover:bg-[#0077ed] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-[16px] w-[16px] animate-spin" />
                  <span>Đang đăng nhập...</span>
                </>
              ) : (
                <span>Đăng nhập quản trị</span>
              )}
            </button>
          </form>

          <div className="mt-[20px] border-t border-[#22252e] pt-[16px] text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-[6px] text-[13px] text-[#989ba6] hover:text-white transition-colors"
            >
              <ArrowLeft className="h-[14px] w-[14px]" />
              <span>Quay lại trang web cửa hàng</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
