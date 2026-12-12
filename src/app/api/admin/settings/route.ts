import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { checkWritableRuntime, requireAdminApi } from "@/lib/auth";
import { getStore } from "@/lib/db";
import type { SiteSettingsRecord } from "@/lib/types";

const STRING_FIELDS: (keyof SiteSettingsRecord)[] = [
  "name",
  "slogan",
  "heroStatement",
  "heroSubtitle",
  "heroProductId",
  "heroPriceLabel",
  "shopDescription",
  "logoPath",
  "address",
  "hotlineDisplay",
  "email",
  "shopeeUrl",
  "shopeeHandle",
  "tiktokUrl",
  "tiktokHandle",
  "facebookUrl",
  "facebookHandle",
  "zaloUrl",
  "driveRootUrl",
  "videoSectionUrl",
  "videoSectionKicker",
  "videoSectionTitle",
  "videoSectionDescription",
  "videoSectionCtaLabel",
  "videoSectionCtaUrl",
];

export async function PUT(request: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const writableError = checkWritableRuntime();
  if (writableError) return writableError;

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const patch: Partial<SiteSettingsRecord> = {};

    for (const key of STRING_FIELDS) {
      if (typeof body[key] === "string") {
        (patch as Record<string, unknown>)[key] = (body[key] as string).trim();
      }
    }
    if (typeof body.showStockCount === "boolean") {
      patch.showStockCount = body.showStockCount;
    }
    if (typeof body.videoSectionVisible === "boolean") {
      patch.videoSectionVisible = body.videoSectionVisible;
    }
    if (Array.isArray(body.videoSectionHighlights)) {
      patch.videoSectionHighlights = body.videoSectionHighlights
        .map((item) => String(item).trim())
        .filter(Boolean)
        .slice(0, 8);
    }

    const store = getStore();
    const updated = await store.updateSiteSettings(patch);
    revalidatePath("/");
    return NextResponse.json({ settings: updated });
  } catch (error) {
    console.error("[admin/settings PUT] error:", error);
    return NextResponse.json(
      { error: "Không thể lưu cài đặt cửa hàng." },
      { status: 500 }
    );
  }
}
