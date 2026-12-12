import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { isCloudinaryConfigured, isVercelReadOnlyRuntime } from "./db";
import { slugifyVietnamese } from "./types";

const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 MB
const ALLOWED_MIME_TYPES = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/jpg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/avif", "avif"],
  ["image/gif", "gif"],
]);

export interface UploadResult {
  url: string;
  storage: "cloudinary" | "local-uploads";
}

function optimizeCloudinaryUrl(secureUrl: string): string {
  if (!secureUrl.includes("/upload/")) return secureUrl;
  if (secureUrl.includes("/upload/f_auto")) return secureUrl;
  return secureUrl.replace("/upload/", "/upload/f_auto,q_auto/");
}

export async function uploadImageFile(file: File): Promise<UploadResult> {
  if (!file || file.size === 0) {
    throw new Error("Vui lòng chọn một tệp ảnh hợp lệ.");
  }

  if (file.size > MAX_FILE_BYTES) {
    throw new Error("Ảnh vượt quá dung lượng tối đa 8MB. Vui lòng chọn ảnh nhẹ hơn.");
  }

  const ext = ALLOWED_MIME_TYPES.get(file.type.toLowerCase());
  if (!ext) {
    throw new Error("Chỉ hỗ trợ định dạng ảnh JPG, PNG, WebP, AVIF hoặc GIF.");
  }

  // 1. Upload to Cloudinary if credentials are configured
  if (isCloudinaryConfigured()) {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME!.trim();
    const apiKey = process.env.CLOUDINARY_API_KEY!.trim();
    const apiSecret = process.env.CLOUDINARY_API_SECRET!.trim();
    const folder = (process.env.CLOUDINARY_FOLDER || "meo-gaming-gear").trim();
    const timestamp = Math.floor(Date.now() / 1000);

    const paramsToSign = `folder=${folder}&timestamp=${timestamp}`;
    const signature = crypto
      .createHash("sha1")
      .update(`${paramsToSign}${apiSecret}`)
      .digest("hex");

    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    const dataUri = `data:${file.type};base64,${base64}`;

    const formData = new FormData();
    formData.append("file", dataUri);
    formData.append("api_key", apiKey);
    formData.append("timestamp", String(timestamp));
    formData.append("folder", folder);
    formData.append("signature", signature);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
      {
        method: "POST",
        body: formData,
      }
    );

    const data = (await response.json()) as {
      secure_url?: string;
      error?: { message?: string };
    };

    if (!response.ok || !data.secure_url) {
      throw new Error(
        data.error?.message || "Upload ảnh lên Cloudinary thất bại. Kiểm tra lại API key."
      );
    }

    return {
      url: optimizeCloudinaryUrl(data.secure_url),
      storage: "cloudinary",
    };
  }

  // 2. If running on Vercel without Cloudinary, filesystem is read-only
  if (isVercelReadOnlyRuntime()) {
    throw new Error(
      "Chưa cấu hình Cloudinary trên Vercel (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET). Bạn có thể điền biến môi trường Cloudinary hoặc dán link ảnh trực tiếp."
    );
  }

  // 3. Local dev fallback: save into public/uploads/
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(uploadsDir, { recursive: true });

  const baseName = slugifyVietnamese(file.name.replace(/\.[^.]+$/, "")) || "image";
  const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
  const fileName = `${uniqueSuffix}-${baseName}.${ext}`;
  const fullPath = path.join(uploadsDir, fileName);

  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(fullPath, buffer);

  return {
    url: `/uploads/${fileName}`,
    storage: "local-uploads",
  };
}

const MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100 MB (Cloudinary free tier video limit)
const ALLOWED_VIDEO_MIME_TYPES = new Map<string, string>([
  ["video/mp4", "mp4"],
  ["video/webm", "webm"],
  ["video/quicktime", "mov"],
  ["video/ogg", "ogg"],
]);
const ALLOWED_VIDEO_EXTENSIONS = new Set(["mp4", "webm", "mov", "ogg"]);

function resolveVideoExtension(file: File): string | null {
  const fromMime = ALLOWED_VIDEO_MIME_TYPES.get(file.type.toLowerCase());
  if (fromMime) return fromMime;
  const extMatch = file.name.toLowerCase().match(/\.([a-z0-9]+)$/);
  if (extMatch && ALLOWED_VIDEO_EXTENSIONS.has(extMatch[1])) {
    return extMatch[1];
  }
  return null;
}

export function optimizeCloudinaryVideoUrl(secureUrl: string): string {
  if (!secureUrl.includes("/video/upload/")) return secureUrl;
  if (secureUrl.includes("/video/upload/q_auto")) return secureUrl;
  return secureUrl.replace("/video/upload/", "/video/upload/q_auto/");
}

export type VideoUploadTarget =
  | {
      mode: "cloudinary-direct";
      uploadUrl: string;
      cloudName: string;
      apiKey: string;
      timestamp: number;
      folder: string;
      signature: string;
    }
  | {
      mode: "local-api";
      uploadUrl: string;
    };

export function createVideoUploadTarget(): VideoUploadTarget {
  if (isCloudinaryConfigured()) {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME!.trim();
    const apiKey = process.env.CLOUDINARY_API_KEY!.trim();
    const apiSecret = process.env.CLOUDINARY_API_SECRET!.trim();
    const baseFolder = (process.env.CLOUDINARY_FOLDER || "meo-gaming-gear").trim();
    const folder = `${baseFolder}/videos`;
    const timestamp = Math.floor(Date.now() / 1000);

    const paramsToSign = `folder=${folder}&timestamp=${timestamp}`;
    const signature = crypto
      .createHash("sha1")
      .update(`${paramsToSign}${apiSecret}`)
      .digest("hex");

    return {
      mode: "cloudinary-direct",
      uploadUrl: `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/video/upload`,
      cloudName,
      apiKey,
      timestamp,
      folder,
      signature,
    };
  }

  if (isVercelReadOnlyRuntime()) {
    throw new Error(
      "Chưa cấu hình Cloudinary trên Vercel (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET). Bạn có thể điền biến môi trường Cloudinary hoặc dán link video MP4/WebM trực tiếp."
    );
  }

  return {
    mode: "local-api",
    uploadUrl: "/api/admin/upload-video",
  };
}

export async function uploadVideoFile(file: File): Promise<UploadResult> {
  if (!file || file.size === 0) {
    throw new Error("Vui lòng chọn một tệp video hợp lệ.");
  }

  if (file.size > MAX_VIDEO_BYTES) {
    throw new Error(
      "Video vượt quá dung lượng tối đa 100MB. Vui lòng nén nhẹ hơn hoặc dán link video trực tiếp."
    );
  }

  const ext = resolveVideoExtension(file);
  if (!ext) {
    throw new Error("Chỉ hỗ trợ định dạng video MP4, WebM, MOV hoặc OGG.");
  }

  if (isCloudinaryConfigured()) {
    const target = createVideoUploadTarget();
    if (target.mode === "cloudinary-direct") {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", target.apiKey);
      formData.append("timestamp", String(target.timestamp));
      formData.append("folder", target.folder);
      formData.append("signature", target.signature);

      const response = await fetch(target.uploadUrl, {
        method: "POST",
        body: formData,
      });

      const data = (await response.json()) as {
        secure_url?: string;
        error?: { message?: string };
      };

      if (!response.ok || !data.secure_url) {
        throw new Error(
          data.error?.message ||
            "Upload video lên Cloudinary thất bại. Kiểm tra lại API key."
        );
      }

      return {
        url: optimizeCloudinaryVideoUrl(data.secure_url),
        storage: "cloudinary",
      };
    }
  }

  if (isVercelReadOnlyRuntime()) {
    throw new Error(
      "Chưa cấu hình Cloudinary trên Vercel. Vui lòng cấu hình Cloudinary hoặc dán link video trực tiếp."
    );
  }

  const uploadsDir = path.join(process.cwd(), "public", "uploads", "videos");
  await fs.mkdir(uploadsDir, { recursive: true });

  const baseName =
    slugifyVietnamese(file.name.replace(/\.[^.]+$/, "")) || "video";
  const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
  const fileName = `${uniqueSuffix}-${baseName}.${ext}`;
  const fullPath = path.join(uploadsDir, fileName);

  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(fullPath, buffer);

  return {
    url: `/uploads/videos/${fileName}`,
    storage: "local-uploads",
  };
}
