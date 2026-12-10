"use client";

import { useRef, useState, type DragEvent } from "react";
import { ImagePlus, Loader2, Upload, X } from "lucide-react";

interface SingleImageUploaderProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
  helperText?: string;
}

export function SingleImageUploader({
  label,
  value,
  onChange,
  placeholder = "/images/products/... hoặc dán link ảnh HTTPS",
  helperText,
}: SingleImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Tải ảnh lên thất bại.");
      }
      onChange(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Tải ảnh lên thất bại.");
    } finally {
      setUploading(false);
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  }

  return (
    <div className="space-y-[8px]">
      <label className="block text-[13px] font-medium text-[#d4d6de]">
        {label}
      </label>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={`flex flex-col sm:flex-row items-stretch sm:items-center gap-[12px] rounded-[14px] border border-dashed p-[12px] transition-colors ${
          dragActive
            ? "border-[#0071e3] bg-[#0071e3]/10"
            : "border-[#313543] bg-[#0c0e13]"
        }`}
      >
        {/* Thumbnail */}
        <div className="relative h-[74px] w-[96px] shrink-0 overflow-hidden rounded-[10px] border border-[#262934] bg-black flex items-center justify-center">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt="Xem trước ảnh"
              className="h-full w-full object-contain p-[4px]"
            />
          ) : (
            <ImagePlus className="h-[22px] w-[22px] text-[#5c6070]" />
          )}
        </div>

        {/* Upload Button + URL Input */}
        <div className="flex-1 min-w-0 space-y-[8px]">
          <div className="flex flex-wrap items-center gap-[8px]">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFile(file);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-[6px] rounded-[10px] bg-[#1e222d] border border-[#323747] px-[12px] py-[7px] text-[12px] font-medium text-white hover:bg-[#272c3a] disabled:opacity-60 cursor-pointer"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-[14px] w-[14px] animate-spin" />
                  <span>Đang tải ảnh...</span>
                </>
              ) : (
                <>
                  <Upload className="h-[14px] w-[14px]" />
                  <span>Chọn ảnh / Kéo thả vào đây</span>
                </>
              )}
            </button>

            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="inline-flex items-center gap-[4px] rounded-[10px] border border-[#2c2f3a] px-[10px] py-[7px] text-[12px] text-[#a0a4b2] hover:text-rose-300 hover:border-rose-500/40 cursor-pointer"
              >
                <X className="h-[13px] w-[13px]" />
                <span>Xóa ảnh</span>
              </button>
            )}
          </div>

          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full rounded-[10px] border border-[#272a35] bg-[#090b0f] px-[11px] py-[7px] text-[12px] text-[#d8dae2] placeholder:text-[#5d6170] outline-none focus:border-[#0071e3]"
          />
        </div>
      </div>

      {helperText && (
        <p className="text-[11px] text-[#858997]">{helperText}</p>
      )}
      {error && (
        <p className="text-[12px] text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-[10px] px-[10px] py-[6px]">
          {error}
        </p>
      )}
    </div>
  );
}

interface GalleryImagesUploaderProps {
  images: string[];
  onChange: (urls: string[]) => void;
  onPromoteToPrimary?: (url: string) => void;
}

export function GalleryImagesUploader({
  images,
  onChange,
  onPromoteToPrimary,
}: GalleryImagesUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [urlDraft, setUrlDraft] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(fileList: FileList) {
    setError(null);
    setUploading(true);
    const uploaded: string[] = [];

    try {
      for (const file of Array.from(fileList)) {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: formData,
        });
        const data = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !data.url) {
          throw new Error(data.error || `Tải ảnh ${file.name} thất bại.`);
        }
        uploaded.push(data.url);
      }

      if (uploaded.length > 0) {
        onChange([...images, ...uploaded]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Tải ảnh phụ thất bại.");
    } finally {
      setUploading(false);
    }
  }

  function handleAddManualUrl() {
    const clean = urlDraft.trim();
    if (!clean) return;
    if (!images.includes(clean)) {
      onChange([...images, clean]);
    }
    setUrlDraft("");
  }

  function handleRemove(idx: number) {
    onChange(images.filter((_, i) => i !== idx));
  }

  return (
    <div className="space-y-[10px]">
      <div className="flex items-center justify-between gap-[8px]">
        <label className="text-[13px] font-medium text-[#d4d6de]">
          Album ảnh phụ ({images.length})
        </label>
        <div>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                void handleFiles(e.target.files);
              }
              e.target.value = "";
            }}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-[6px] rounded-[10px] bg-[#1e222d] border border-[#323747] px-[11px] py-[6px] text-[12px] font-medium text-white hover:bg-[#272c3a] disabled:opacity-60 cursor-pointer"
          >
            {uploading ? (
              <>
                <Loader2 className="h-[13px] w-[13px] animate-spin" />
                <span>Đang tải...</span>
              </>
            ) : (
              <>
                <ImagePlus className="h-[13px] w-[13px]" />
                <span>+ Thêm nhiều ảnh</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Thumbnails grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-[10px]">
          {images.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-[10px] border border-[#2c2f3a] bg-black"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`Ảnh phụ ${idx + 1}`}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                title="Xóa ảnh này"
                className="absolute top-[5px] right-[5px] inline-flex h-[22px] w-[22px] items-center justify-center rounded-full bg-black/80 text-white hover:bg-rose-600 cursor-pointer"
              >
                <X className="h-[12px] w-[12px]" />
              </button>
              {onPromoteToPrimary && (
                <button
                  type="button"
                  onClick={() => onPromoteToPrimary(url)}
                  className="absolute bottom-[5px] inset-x-[5px] rounded-[6px] bg-black/80 px-[6px] py-[3px] text-[10px] font-medium text-sky-300 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black cursor-pointer"
                >
                  Đặt ảnh chính
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Optional manual URL paste */}
      <div className="flex items-center gap-[8px]">
        <input
          type="text"
          value={urlDraft}
          onChange={(e) => setUrlDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAddManualUrl();
            }
          }}
          placeholder="Hoặc dán link ảnh phụ rồi bấm Thêm..."
          className="flex-1 rounded-[10px] border border-[#272a35] bg-[#090b0f] px-[11px] py-[7px] text-[12px] text-[#d8dae2] placeholder:text-[#5d6170] outline-none focus:border-[#0071e3]"
        />
        <button
          type="button"
          onClick={handleAddManualUrl}
          className="rounded-[10px] border border-[#323747] bg-[#171a22] px-[12px] py-[7px] text-[12px] font-medium text-[#d8dae2] hover:bg-[#222634] cursor-pointer"
        >
          Thêm
        </button>
      </div>

      {error && (
        <p className="text-[12px] text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-[10px] px-[10px] py-[6px]">
          {error}
        </p>
      )}
    </div>
  );
}
