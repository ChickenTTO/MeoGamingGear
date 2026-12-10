import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { checkWritableRuntime, requireAdminApi } from "@/lib/auth";
import { getStore } from "@/lib/db";
import {
  normalizeVndPriceDisplay,
  slugifyVietnamese,
  type HardwareSilhouetteType,
  type ProductStatusTone,
  type StockStatus,
} from "@/lib/types";

export async function GET() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const store = getStore();
    const data = await store.getAllData();
    return NextResponse.json({ products: data.products });
  } catch (error) {
    console.error("[admin/products GET] error:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách sản phẩm." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const writableError = checkWritableRuntime();
  if (writableError) return writableError;

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const name = String(body.name ?? "").trim();
    if (!name) {
      return NextResponse.json(
        { error: "Vui lòng nhập tên sản phẩm." },
        { status: 400 }
      );
    }

    const store = getStore();
    const all = await store.getAllData();

    const baseSlug = slugifyVietnamese(String(body.slug || name)) || `sp-${Date.now()}`;
    const existingIds = new Set(all.products.map((p) => p.id));
    const existingSlugs = new Set(all.products.map((p) => p.slug));
    let id = baseSlug;
    while (existingIds.has(id) || existingSlugs.has(id)) {
      id = `${baseSlug}-${crypto.randomBytes(2).toString("hex")}`;
    }

    const categoryId =
      String(body.categoryId ?? "").trim() ||
      all.categories[0]?.id ||
      "ban-phim-co-75";

    const rawPrice = String(body.priceDisplay ?? "").trim();
    const priceDisplay = normalizeVndPriceDisplay(rawPrice) || "Liên hệ";
    const originalPriceDisplay = normalizeVndPriceDisplay(
      String(body.originalPriceDisplay ?? "")
    );

    const stockQuantity = Math.max(0, Math.floor(Number(body.stockQuantity ?? 0) || 0));
    const rawStockStatus = String(body.stockStatus ?? "in_stock");
    const stockStatus: StockStatus =
      rawStockStatus === "pre_order" || rawStockStatus === "out_of_stock"
        ? rawStockStatus
        : stockQuantity === 0
          ? "out_of_stock"
          : "in_stock";

    const statusTone: ProductStatusTone =
      body.statusTone === "copper" ? "copper" : "ash";

    const highlights = Array.isArray(body.highlights)
      ? body.highlights.map((x) => String(x).trim()).filter(Boolean)
      : [];

    const galleryImages = Array.isArray(body.galleryImages)
      ? body.galleryImages.map((x) => String(x).trim()).filter(Boolean)
      : [];

    const maxSort = all.products.reduce(
      (max, p) => (p.sortOrder > max ? p.sortOrder : max),
      -1
    );

    const created = await store.createProduct({
      id,
      slug: id,
      name,
      categoryId,
      statusLabel:
        String(body.statusLabel ?? "").trim() ||
        all.categories.find((c) => c.id === categoryId)?.label.toUpperCase() ||
        "SẢN PHẨM MỚI",
      statusTone,
      isFlagship: Boolean(body.isFlagship),
      priceDisplay,
      originalPriceDisplay,
      stockQuantity,
      stockStatus,
      isVisible: body.isVisible !== false,
      sortOrder: maxSort + 1,
      shortSummary: String(body.shortSummary ?? "").trim(),
      modalDescription: String(body.modalDescription ?? "").trim(),
      highlights,
      image: String(body.image ?? "").trim(),
      galleryImages,
      silhouette: (String(body.silhouette || "keyboard-75-f") as HardwareSilhouetteType),
      shopeeUrl: String(body.shopeeUrl ?? "").trim(),
      tiktokUrl: String(body.tiktokUrl ?? "").trim(),
      zaloUrl: String(body.zaloUrl ?? "").trim(),
    });

    revalidatePath("/");
    return NextResponse.json({ product: created }, { status: 201 });
  } catch (error) {
    console.error("[admin/products POST] error:", error);
    return NextResponse.json(
      { error: "Không thể tạo sản phẩm mới." },
      { status: 500 }
    );
  }
}
