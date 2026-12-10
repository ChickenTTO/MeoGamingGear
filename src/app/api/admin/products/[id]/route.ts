import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { checkWritableRuntime, requireAdminApi } from "@/lib/auth";
import { getStore } from "@/lib/db";
import {
  normalizeVndPriceDisplay,
  type HardwareSilhouetteType,
  type ProductRecord,
  type ProductStatusTone,
  type StockStatus,
} from "@/lib/types";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const writableError = checkWritableRuntime();
  if (writableError) return writableError;

  const { id } = await context.params;

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const patch: Partial<ProductRecord> = {};

    if (typeof body.name === "string") {
      const trimmed = body.name.trim();
      if (!trimmed) {
        return NextResponse.json(
          { error: "Tên sản phẩm không được để trống." },
          { status: 400 }
        );
      }
      patch.name = trimmed;
    }

    if (typeof body.categoryId === "string" && body.categoryId.trim()) {
      patch.categoryId = body.categoryId.trim();
    }
    if (typeof body.statusLabel === "string") {
      patch.statusLabel = body.statusLabel.trim();
    }
    if (body.statusTone === "copper" || body.statusTone === "ash") {
      patch.statusTone = body.statusTone as ProductStatusTone;
    }
    if (typeof body.isFlagship === "boolean") {
      patch.isFlagship = body.isFlagship;
    }
    if (typeof body.priceDisplay === "string") {
      patch.priceDisplay =
        normalizeVndPriceDisplay(body.priceDisplay) || "Liên hệ";
    }
    if (typeof body.originalPriceDisplay === "string") {
      patch.originalPriceDisplay = normalizeVndPriceDisplay(
        body.originalPriceDisplay
      );
    }
    if (body.stockQuantity !== undefined) {
      patch.stockQuantity = Math.max(
        0,
        Math.floor(Number(body.stockQuantity) || 0)
      );
    }
    if (
      body.stockStatus === "in_stock" ||
      body.stockStatus === "pre_order" ||
      body.stockStatus === "out_of_stock"
    ) {
      patch.stockStatus = body.stockStatus as StockStatus;
    }
    if (typeof body.isVisible === "boolean") {
      patch.isVisible = body.isVisible;
    }
    if (typeof body.sortOrder === "number" && Number.isFinite(body.sortOrder)) {
      patch.sortOrder = body.sortOrder;
    }
    if (typeof body.shortSummary === "string") {
      patch.shortSummary = body.shortSummary.trim();
    }
    if (typeof body.modalDescription === "string") {
      patch.modalDescription = body.modalDescription.trim();
    }
    if (Array.isArray(body.highlights)) {
      patch.highlights = body.highlights
        .map((x) => String(x).trim())
        .filter(Boolean);
    }
    if (typeof body.image === "string") {
      patch.image = body.image.trim();
    }
    if (Array.isArray(body.galleryImages)) {
      patch.galleryImages = body.galleryImages
        .map((x) => String(x).trim())
        .filter(Boolean);
    }
    if (typeof body.silhouette === "string" && body.silhouette.trim()) {
      patch.silhouette = body.silhouette.trim() as HardwareSilhouetteType;
    }
    if (typeof body.shopeeUrl === "string") {
      patch.shopeeUrl = body.shopeeUrl.trim();
    }
    if (typeof body.tiktokUrl === "string") {
      patch.tiktokUrl = body.tiktokUrl.trim();
    }
    if (typeof body.zaloUrl === "string") {
      patch.zaloUrl = body.zaloUrl.trim();
    }

    const store = getStore();
    const updated = await store.updateProduct(id, patch);
    if (!updated) {
      return NextResponse.json(
        { error: "Không tìm thấy sản phẩm." },
        { status: 404 }
      );
    }

    revalidatePath("/");
    return NextResponse.json({ product: updated });
  } catch (error) {
    console.error("[admin/products PATCH] error:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật sản phẩm." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const writableError = checkWritableRuntime();
  if (writableError) return writableError;

  const { id } = await context.params;

  try {
    const store = getStore();
    const deleted = await store.deleteProduct(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Không tìm thấy sản phẩm để xóa." },
        { status: 404 }
      );
    }

    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin/products DELETE] error:", error);
    return NextResponse.json(
      { error: "Không thể xóa sản phẩm." },
      { status: 500 }
    );
  }
}
