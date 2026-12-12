"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  Film,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import type {
  HighlightSlideRecord,
  ProductRecord,
  SiteSettingsRecord,
} from "@/lib/types";
import { AdminVideoUploader } from "./AdminVideoUploader";

interface HomepageManagerProps {
  settings: SiteSettingsRecord;
  products: ProductRecord[];
  highlightSlides: HighlightSlideRecord[];
  onRefresh: () => Promise<void>;
  onToast: (message: string, tone?: "success" | "error") => void;
}

export function HomepageManager({
  settings,
  products,
  highlightSlides,
  onRefresh,
  onToast,
}: HomepageManagerProps) {
  const [heroProductId, setHeroProductId] = useState(settings.heroProductId);
  const [heroStatement, setHeroStatement] = useState(settings.heroStatement);
  const [heroSubtitle, setHeroSubtitle] = useState(settings.heroSubtitle);
  const [heroPriceLabel, setHeroPriceLabel] = useState(settings.heroPriceLabel);
  const [savingHero, setSavingHero] = useState(false);

  const [slides, setSlides] = useState<HighlightSlideRecord[]>(highlightSlides);
  const [savingSlides, setSavingSlides] = useState(false);

  const [videoVisible, setVideoVisible] = useState(
    settings.videoSectionVisible ?? true
  );
  const [videoUrl, setVideoUrl] = useState(settings.videoSectionUrl ?? "");
  const [videoKicker, setVideoKicker] = useState(
    settings.videoSectionKicker ?? ""
  );
  const [videoTitle, setVideoTitle] = useState(
    settings.videoSectionTitle ?? ""
  );
  const [videoDescription, setVideoDescription] = useState(
    settings.videoSectionDescription ?? ""
  );
  const [videoHighlightsText, setVideoHighlightsText] = useState(
    (settings.videoSectionHighlights ?? []).join("\n")
  );
  const [videoCtaLabel, setVideoCtaLabel] = useState(
    settings.videoSectionCtaLabel ?? ""
  );
  const [videoCtaUrl, setVideoCtaUrl] = useState(
    settings.videoSectionCtaUrl ?? ""
  );
  const [savingVideo, setSavingVideo] = useState(false);

  useEffect(() => {
    setHeroProductId(settings.heroProductId);
    setHeroStatement(settings.heroStatement);
    setHeroSubtitle(settings.heroSubtitle);
    setHeroPriceLabel(settings.heroPriceLabel);
    setVideoVisible(settings.videoSectionVisible ?? true);
    setVideoUrl(settings.videoSectionUrl ?? "");
    setVideoKicker(settings.videoSectionKicker ?? "");
    setVideoTitle(settings.videoSectionTitle ?? "");
    setVideoDescription(settings.videoSectionDescription ?? "");
    setVideoHighlightsText((settings.videoSectionHighlights ?? []).join("\n"));
    setVideoCtaLabel(settings.videoSectionCtaLabel ?? "");
    setVideoCtaUrl(settings.videoSectionCtaUrl ?? "");
  }, [settings]);

  useEffect(() => {
    setSlides(highlightSlides);
  }, [highlightSlides]);

  async function handleSaveHero(e: FormEvent) {
    e.preventDefault();
    setSavingHero(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          heroProductId,
          heroStatement,
          heroSubtitle,
          heroPriceLabel,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Lưu khối Hero thất bại.");
      await onRefresh();
      onToast("Đã cập nhật khối Flagship đầu trang!", "success");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Lỗi lưu Hero.", "error");
    } finally {
      setSavingHero(false);
    }
  }

  function handleAddSlide() {
    const used = new Set(slides.map((s) => s.productId));
    const candidate =
      products.find((p) => !used.has(p.id)) ?? products[0];
    if (!candidate) return;
    setSlides((prev) => [
      ...prev,
      {
        id: `slide-${candidate.id}-${Date.now()}`,
        productId: candidate.id,
        eyebrow: candidate.statusLabel || candidate.categoryLabel.toUpperCase(),
        description: candidate.shortSummary,
        sortOrder: prev.length,
        isVisible: true,
      },
    ]);
  }

  function updateSlide(idx: number, patch: Partial<HighlightSlideRecord>) {
    setSlides((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  }

  function moveSlide(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= slides.length) return;
    setSlides((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  }

  function removeSlide(idx: number) {
    setSlides((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSaveSlides() {
    setSavingSlides(true);
    try {
      const res = await fetch("/api/admin/highlights", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slides }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Lưu slide nổi bật thất bại.");
      await onRefresh();
      onToast("Đã cập nhật Carousel Điểm nổi bật!", "success");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Lỗi lưu slide.", "error");
    } finally {
      setSavingSlides(false);
    }
  }

  async function handleSaveVideoSection(e: FormEvent) {
    e.preventDefault();
    setSavingVideo(true);
    try {
      const videoSectionHighlights = videoHighlightsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, 8);

      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          videoSectionVisible: videoVisible,
          videoSectionUrl: videoUrl,
          videoSectionKicker: videoKicker,
          videoSectionTitle: videoTitle,
          videoSectionDescription: videoDescription,
          videoSectionHighlights,
          videoSectionCtaLabel: videoCtaLabel,
          videoSectionCtaUrl: videoCtaUrl,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Lưu khối Video giới thiệu thất bại.");
      }
      await onRefresh();
      onToast("Đã cập nhật khối Video giới thiệu trên trang chủ!", "success");
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : "Lỗi lưu khối Video.",
        "error"
      );
    } finally {
      setSavingVideo(false);
    }
  }

  return (
    <div className="space-y-[24px] max-w-[920px]">
      <div>
        <h2 className="text-[22px] font-semibold text-white">
          Trang chủ, Slide Nổi bật &amp; Video giới thiệu
        </h2>
        <p className="mt-[4px] text-[13px] text-[#989ba6]">
          Quản lý sản phẩm Flagship đầu trang, Carousel Điểm nổi bật và khối Video tự chạy kèm lời giới thiệu phía trên Danh mục sản phẩm.
        </p>
      </div>

      {/* Section 1: Hero Flagship */}
      <form
        onSubmit={handleSaveHero}
        className="rounded-[18px] border border-[#22252f] bg-[#111318] p-[20px] space-y-[16px]"
      >
        <div className="flex items-center gap-[8px]">
          <Sparkles className="h-[18px] w-[18px] text-amber-400" />
          <h3 className="text-[16px] font-semibold text-white">
            1. Khối Flagship đầu trang (Hero)
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-[14px]">
          <div>
            <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
              Sản phẩm chủ lực hiển thị
            </label>
            <select
              value={heroProductId}
              onChange={(e) => {
                const prod = products.find((p) => p.id === e.target.value);
                setHeroProductId(e.target.value);
                if (prod) {
                  setHeroPriceLabel(`Giá tham khảo: ${prod.priceDisplay}`);
                }
              }}
              className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[10px] text-[14px] text-white outline-none focus:border-[#0071e3]"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.priceDisplay}
                </option>
              ))}
            </select>
            <p className="mt-[4px] text-[11px] text-[#858997]">
              Chọn &ldquo;ATK RS7 Air&rdquo; sẽ giữ hiệu ứng xoay 3D 360°; chọn mẫu khác sẽ hiển thị ảnh HD của sản phẩm đó.
            </p>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
              Dòng giá hiển thị dưới Hero
            </label>
            <input
              type="text"
              value={heroPriceLabel}
              onChange={(e) => setHeroPriceLabel(e.target.value)}
              placeholder="VD: Giá tham khảo: 1.800.000₫"
              className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[10px] text-[14px] text-white outline-none focus:border-[#0071e3]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
            Câu tiêu đề lớn (Slogan đầu trang)
          </label>
          <input
            type="text"
            value={heroStatement}
            onChange={(e) => setHeroStatement(e.target.value)}
            placeholder="Gõ là thích – Click là mê."
            className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[10px] text-[14px] text-white outline-none focus:border-[#0071e3]"
          />
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
            Dòng mô tả phụ dưới tiêu đề
          </label>
          <textarea
            rows={2}
            value={heroSubtitle}
            onChange={(e) => setHeroSubtitle(e.target.value)}
            className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[10px] text-[14px] text-white outline-none focus:border-[#0071e3]"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingHero}
            className="inline-flex items-center gap-[6px] rounded-[11px] bg-[#0071e3] px-[18px] py-[10px] text-[13px] font-semibold text-white hover:bg-[#0077ed] disabled:opacity-60 cursor-pointer"
          >
            {savingHero ? (
              <Loader2 className="h-[15px] w-[15px] animate-spin" />
            ) : (
              <Check className="h-[15px] w-[15px]" />
            )}
            <span>Lưu cấu hình Hero</span>
          </button>
        </div>
      </form>

      {/* Section 2: Highlight Carousel */}
      <div className="rounded-[18px] border border-[#22252f] bg-[#111318] p-[20px] space-y-[16px]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-[10px]">
          <div>
            <h3 className="text-[16px] font-semibold text-white">
              2. Carousel &ldquo;Điểm nổi bật&rdquo; ({slides.length} slide)
            </h3>
            <p className="text-[12px] text-[#8d91a0]">
              Chọn các sản phẩm hot muốn chạy slide nổi bật phía trên danh mục sản phẩm.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddSlide}
            disabled={products.length === 0}
            className="inline-flex items-center gap-[6px] rounded-[10px] border border-[#323747] bg-[#1a1e28] px-[14px] py-[8px] text-[13px] font-medium text-white hover:bg-[#242938] cursor-pointer"
          >
            <Plus className="h-[15px] w-[15px]" />
            <span>Thêm slide</span>
          </button>
        </div>

        <div className="space-y-[12px]">
          {slides.map((slide, idx) => (
            <div
              key={slide.id}
              className="rounded-[14px] border border-[#242834] bg-[#0c0e13] p-[14px] space-y-[10px]"
            >
              <div className="flex flex-wrap items-center justify-between gap-[8px]">
                <span className="text-[12px] font-semibold text-sky-400">
                  Slide #{idx + 1}
                </span>

                <div className="flex items-center gap-[6px]">
                  <button
                    type="button"
                    onClick={() =>
                      updateSlide(idx, { isVisible: !slide.isVisible })
                    }
                    className={`inline-flex items-center gap-[4px] rounded-[8px] border px-[9px] py-[5px] text-[11px] cursor-pointer ${
                      slide.isVisible
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                        : "border-[#323645] bg-[#171a22] text-[#989ba6]"
                    }`}
                  >
                    {slide.isVisible ? (
                      <Eye className="h-[13px] w-[13px]" />
                    ) : (
                      <EyeOff className="h-[13px] w-[13px]" />
                    )}
                    <span>{slide.isVisible ? "Hiện" : "Ẩn"}</span>
                  </button>

                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveSlide(idx, -1)}
                    className="inline-flex h-[28px] w-[28px] items-center justify-center rounded-[7px] border border-[#2a2e3b] text-[#b4b8c5] hover:text-white disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="h-[13px] w-[13px]" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === slides.length - 1}
                    onClick={() => moveSlide(idx, 1)}
                    className="inline-flex h-[28px] w-[28px] items-center justify-center rounded-[7px] border border-[#2a2e3b] text-[#b4b8c5] hover:text-white disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="h-[13px] w-[13px]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSlide(idx)}
                    className="inline-flex h-[28px] w-[28px] items-center justify-center rounded-[7px] border border-rose-500/25 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                  >
                    <Trash2 className="h-[13px] w-[13px]" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-[10px]">
                <div>
                  <label className="block text-[12px] text-[#989ba6] mb-[4px]">
                    Sản phẩm
                  </label>
                  <select
                    value={slide.productId}
                    onChange={(e) => {
                      const prod = products.find(
                        (p) => p.id === e.target.value
                      );
                      updateSlide(idx, {
                        productId: e.target.value,
                        eyebrow: prod?.statusLabel || slide.eyebrow,
                      });
                    }}
                    className="w-full rounded-[9px] border border-[#2b2f3d] bg-[#090b0f] px-[10px] py-[8px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.priceDisplay})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] text-[#989ba6] mb-[4px]">
                    Nhãn nhỏ phía trên (Eyebrow)
                  </label>
                  <input
                    type="text"
                    value={slide.eyebrow}
                    onChange={(e) =>
                      updateSlide(idx, { eyebrow: e.target.value })
                    }
                    className="w-full rounded-[9px] border border-[#2b2f3d] bg-[#090b0f] px-[10px] py-[8px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] text-[#989ba6] mb-[4px]">
                  Mô tả ngắn trên slide
                </label>
                <input
                  type="text"
                  value={slide.description}
                  onChange={(e) =>
                    updateSlide(idx, { description: e.target.value })
                  }
                  className="w-full rounded-[9px] border border-[#2b2f3d] bg-[#090b0f] px-[10px] py-[8px] text-[13px] text-white outline-none focus:border-[#0071e3]"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end pt-[4px]">
          <button
            type="button"
            disabled={savingSlides}
            onClick={() => void handleSaveSlides()}
            className="inline-flex items-center gap-[6px] rounded-[11px] bg-[#0071e3] px-[18px] py-[10px] text-[13px] font-semibold text-white hover:bg-[#0077ed] disabled:opacity-60 cursor-pointer"
          >
            {savingSlides ? (
              <Loader2 className="h-[15px] w-[15px] animate-spin" />
            ) : (
              <Check className="h-[15px] w-[15px]" />
            )}
            <span>Lưu danh sách Slide nổi bật</span>
          </button>
        </div>
      </div>

      {/* Section 3: Featured Looping Video Showcase */}
      <form
        onSubmit={handleSaveVideoSection}
        className="rounded-[18px] border border-[#22252f] bg-[#111318] p-[20px] space-y-[16px]"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-[10px]">
          <div>
            <div className="flex items-center gap-[8px]">
              <Film className="h-[18px] w-[18px] text-sky-400" />
              <h3 className="text-[16px] font-semibold text-white">
                3. Video giới thiệu (2 cột: Video trái · Nội dung phải)
              </h3>
            </div>
            <p className="mt-[3px] text-[12px] text-[#8d91a0]">
              Xuất hiện giữa Carousel Điểm nổi bật và Danh mục sản phẩm. Video tự động phát lặp lại mượt mà không cần bấm nút.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setVideoVisible((prev) => !prev)}
            className={`inline-flex shrink-0 items-center gap-[6px] rounded-[10px] border px-[12px] py-[7px] text-[12px] font-medium cursor-pointer ${
              videoVisible
                ? "border-emerald-500/35 bg-emerald-500/12 text-emerald-300"
                : "border-[#323645] bg-[#171a22] text-[#989ba6]"
            }`}
          >
            {videoVisible ? (
              <Eye className="h-[14px] w-[14px]" />
            ) : (
              <EyeOff className="h-[14px] w-[14px]" />
            )}
            <span>{videoVisible ? "Đang hiển thị" : "Đang ẩn"}</span>
          </button>
        </div>

        <AdminVideoUploader
          label="Tệp video hiển thị bên trái (MP4 / WebM / MOV, tối đa 100MB)"
          value={videoUrl}
          onChange={setVideoUrl}
          helperText="Khuyến nghị tỷ lệ ngang 16:9 (1280×720 hoặc 1920×1080) để hiển thị đẹp nhất trong khung viền RGB."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-[14px]">
          <div>
            <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
              Nhãn nhỏ phía trên tiêu đề (Eyebrow)
            </label>
            <input
              type="text"
              value={videoKicker}
              onChange={(e) => setVideoKicker(e.target.value)}
              placeholder="VD: VIDEO GIỚI THIỆU"
              className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[10px] text-[14px] text-white outline-none focus:border-[#0071e3]"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
              Tiêu đề giới thiệu bên phải
            </label>
            <input
              type="text"
              value={videoTitle}
              onChange={(e) => setVideoTitle(e.target.value)}
              placeholder="VD: Trải nghiệm thực tế cùng Mèo Gaming Gear."
              className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[10px] text-[14px] text-white outline-none focus:border-[#0071e3]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
            Nội dung giới thiệu về video (xuống dòng để tách đoạn)
          </label>
          <textarea
            rows={4}
            value={videoDescription}
            onChange={(e) => setVideoDescription(e.target.value)}
            placeholder="Nhập đoạn giới thiệu về video, sản phẩm hoặc trải nghiệm thực tế..."
            className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[10px] text-[14px] text-white outline-none focus:border-[#0071e3]"
          />
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
            Các ý nổi bật (mỗi dòng 1 ý — để trống nếu không muốn hiển thị)
          </label>
          <textarea
            rows={3}
            value={videoHighlightsText}
            onChange={(e) => setVideoHighlightsText(e.target.value)}
            placeholder={"VD:\nTrải nghiệm thực tế cảm giác gõ & độ phản hồi\nKiểm tra kỹ ngoại quan trước khi giao"}
            className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[10px] text-[13px] text-white outline-none focus:border-[#0071e3]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-[14px]">
          <div>
            <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
              Chữ trên nút hành động (tùy chọn, để trống sẽ ẩn nút)
            </label>
            <input
              type="text"
              value={videoCtaLabel}
              onChange={(e) => setVideoCtaLabel(e.target.value)}
              placeholder="VD: Khám phá sản phẩm"
              className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[10px] text-[14px] text-white outline-none focus:border-[#0071e3]"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#d4d6de] mb-[6px]">
              Đường dẫn khi bấm nút
            </label>
            <input
              type="text"
              value={videoCtaUrl}
              onChange={(e) => setVideoCtaUrl(e.target.value)}
              placeholder="VD: #san-pham hoặc https://shope.ee/..."
              className="w-full rounded-[10px] border border-[#2b2f3d] bg-[#0b0d11] px-[12px] py-[10px] text-[14px] text-white outline-none focus:border-[#0071e3]"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingVideo}
            className="inline-flex items-center gap-[6px] rounded-[11px] bg-[#0071e3] px-[18px] py-[10px] text-[13px] font-semibold text-white hover:bg-[#0077ed] disabled:opacity-60 cursor-pointer"
          >
            {savingVideo ? (
              <Loader2 className="h-[15px] w-[15px] animate-spin" />
            ) : (
              <Check className="h-[15px] w-[15px]" />
            )}
            <span>Lưu khối Video giới thiệu</span>
          </button>
        </div>
      </form>
    </div>
  );
}
