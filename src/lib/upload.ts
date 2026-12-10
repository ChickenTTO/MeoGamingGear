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
