"use client";

import { useRef, useState, type DragEvent } from "react";
import { Film, Loader2, RotateCcw, Upload, X } from "lucide-react";

const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
const DEMO_VIDEO_URL = "/videos/showcase-demo.mp4";
const ALLOWED_EXT_REGEX = /\.(mp4|webm|mov|ogg)$/i;

interface SignedTargetResponse {
  mode?: "cloudinary-direct" | "local-api";
  uploadUrl?: string;
  apiKey?: string;
  timestamp?: number;
  folder?: string;
  signature?: string;
  error?: string;
}

interface AdminVideoUploaderProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  helperText?: string;
}

function optimizeCloudinaryVideoUrl(url: string): string {
  if (!url.includes("/video/upload/")) return url;
  if (url.includes("/video/upload/q_auto")) return url;
  return url.replace("/video/upload/", "/video/upload/q_auto/");
}

function uploadWithProgress(
  url: string,
  formData: FormData,
  onProgress: (percent: number) => void
): Promise<{ status: number; text: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);

    xhr.upload.addEventListener("progress", (evt) => {
      if (evt.lengthComputable && evt.total > 0) {
        const pct = Math.min(99, Math.round((evt.loaded / evt.total) * 100));
        onProgress(pct);
      }
    });

    xhr.addEventListener("load", () => {
      onProgress(100);
      resolve({ status: xhr.status, text: xhr.responseText });
    });

    xhr.addEventListener("error", () => {
      reject(new Error("Kết nối mạng bị gián đoạn khi tải video lên."));
    });

    xhr.addEventListener("abort", () => {
      reject(new Error("Đã hủy tải video lên."));
    });

    xhr.send(formData);
  });
}

export function AdminVideoUploader({
  label,
  value,
  onChange,
  helperText,
}: AdminVideoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setError(null);

    if (file.size === 0) {
      setError("Tệp video trống hoặc không hợp lệ.");
      return;
    }

    if (file.size > MAX_VIDEO_BYTES) {
      setError(
        "Video vượt quá 100MB. Vui lòng nén video nhẹ hơn hoặc dán link MP4/WebM trực tiếp."
      );
      return;
    }

    const isVideoMime = file.type.startsWith("video/");
    const isAllowedExt = ALLOWED_EXT_REGEX.test(file.name);
    if (!isVideoMime && !isAllowedExt) {
      setError("Chỉ hỗ trợ định dạng video MP4, WebM, MOV hoặc OGG.");
      return;
    }

    setUploading(true);
    setProgress(2);

    try {
      const signRes = await fetch("/api/admin/upload-video/sign", {
        method: "POST",
      });
      const signData = (await signRes.json()) as SignedTargetResponse;

      if (!signRes.ok || !signData.mode || !signData.uploadUrl) {
        throw new Error(signData.error || "Không thể khởi tạo tải video.");
      }

      if (signData.mode === "cloudinary-direct") {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("api_key", signData.apiKey || "");
        formData.append("timestamp", String(signData.timestamp || ""));
        formData.append("folder", signData.folder || "");
        formData.append("signature", signData.signature || "");

        const res = await uploadWithProgress(
          signData.uploadUrl,
          formData,
          setProgress
        );
        const parsed = JSON.parse(res.text || "{}") as {
          secure_url?: string;
          error?: { message?: string };
        };

        if (res.status < 200 || res.status >= 300 || !parsed.secure_url) {
          throw new Error(
            parsed.error?.message || "Tải video lên Cloudinary thất bại."
          );
        }

        onChange(optimizeCloudinaryVideoUrl(parsed.secure_url));
      } else {
        const formData = new FormData();
        formData.append("file", file);

        const res = await uploadWithProgress(
          signData.uploadUrl,
          formData,
          setProgress
        );
        const parsed = JSON.parse(res.text || "{}") as {
          url?: string;
          error?: string;
        };

        if (res.status < 200 || res.status >= 300 || !parsed.url) {
          throw new Error(parsed.error || "Tải video lên thất bại.");
        }

        onChange(parsed.url);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Tải video lên thất bại.");
    } finally {
      setUploading(false);
      setProgress(0);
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
        className={`flex flex-col md:flex-row items-stretch md:items-center gap-[14px] rounded-[14px] border border-dashed p-[14px] transition-colors ${
          dragActive
            ? "border-[#0071e3] bg-[#0071e3]/10"
            : "border-[#313543] bg-[#0c0e13]"
        }`}
      >
        {/* Live Looping Video Preview */}
        <div className="relative aspect-video w-full md:w-[210px] shrink-0 overflow-hidden rounded-[12px] border border-[#262934] bg-black flex items-center justify-center">
          {value ? (
            <video
              key={value}
              src={value}
              autoPlay
              loop
              muted
              playsInline
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center gap-[6px] text-[#5c6070]">
              <Film className="h-[24px] w-[24px]" />
              <span className="text-[11px]">Chưa có video</span>
            </div>
          )}
        </div>

        {/* Upload Button + Progress + URL Input */}
        <div className="flex-1 min-w-0 space-y-[10px]">
          <div className="flex flex-wrap items-center gap-[8px]">
            <input
              ref={inputRef}
              type="file"
              accept="video/mp4,video/webm,video/quicktime,video/ogg,.mp4,.webm,.mov,.ogg"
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
                  <span>Đang tải video... {progress}%</span>
                </>
              ) : (
                <>
                  <Upload className="h-[14px] w-[14px]" />
                  <span>Chọn video / Kéo thả vào đây</span>
                </>
              )}
            </button>

            {value !== DEMO_VIDEO_URL && (
              <button
                type="button"
                disabled={uploading}
                onClick={() => onChange(DEMO_VIDEO_URL)}
                className="inline-flex items-center gap-[5px] rounded-[10px] border border-[#2c2f3a] px-[10px] py-[7px] text-[12px] text-[#a0a4b2] hover:text-sky-300 hover:border-sky-500/40 cursor-pointer"
              >
                <RotateCcw className="h-[13px] w-[13px]" />
                <span>Dùng video demo</span>
              </button>
            )}

            {value && (
              <button
                type="button"
                disabled={uploading}
                onClick={() => onChange("")}
                className="inline-flex items-center gap-[4px] rounded-[10px] border border-[#2c2f3a] px-[10px] py-[7px] text-[12px] text-[#a0a4b2] hover:text-rose-300 hover:border-rose-500/40 cursor-pointer"
              >
                <X className="h-[13px] w-[13px]" />
                <span>Xóa video</span>
              </button>
            )}
          </div>

          {uploading && (
            <div className="h-[5px] w-full overflow-hidden rounded-full bg-[#1a1e28]">
              <div
                className="h-full rounded-full bg-[#0071e3] transition-[width] duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/videos/showcase-demo.mp4 hoặc dán link video MP4/WebM (HTTPS)"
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
