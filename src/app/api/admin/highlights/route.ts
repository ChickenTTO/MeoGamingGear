import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { checkWritableRuntime, requireAdminApi } from "@/lib/auth";
import { getStore } from "@/lib/db";
import type { HighlightSlideRecord } from "@/lib/types";

export async function PUT(request: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const writableError = checkWritableRuntime();
  if (writableError) return writableError;

  try {
    const body = (await request.json()) as { slides?: unknown };
    if (!Array.isArray(body.slides)) {
      return NextResponse.json(
        { error: "Danh sách slide không hợp lệ." },
        { status: 400 }
      );
    }

    const slides: HighlightSlideRecord[] = body.slides
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
      .map((item, idx) => ({
        id:
          String(item.id || "").trim() ||
          `slide-${String(item.productId || idx)}-${crypto.randomBytes(2).toString("hex")}`,
        productId: String(item.productId || "").trim(),
        eyebrow: String(item.eyebrow || "").trim(),
        description: String(item.description || "").trim(),
        sortOrder: idx,
        isVisible: item.isVisible !== false,
      }))
      .filter((s) => Boolean(s.productId));

    const store = getStore();
    const saved = await store.saveHighlightSlides(slides);
    revalidatePath("/");
    return NextResponse.json({ highlightSlides: saved });
  } catch (error) {
    console.error("[admin/highlights PUT] error:", error);
    return NextResponse.json(
      { error: "Không thể lưu danh sách slide nổi bật." },
      { status: 500 }
    );
  }
}
