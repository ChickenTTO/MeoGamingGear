import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { checkWritableRuntime, requireAdminApi } from "@/lib/auth";
import { getStore } from "@/lib/db";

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
    const body = (await request.json()) as {
      label?: string;
      isVisible?: boolean;
      sortOrder?: number;
    };

    const patch: { label?: string; isVisible?: boolean; sortOrder?: number } = {};
    if (typeof body.label === "string") {
      const trimmed = body.label.trim();
      if (!trimmed) {
        return NextResponse.json(
          { error: "Tên danh mục không được để trống." },
          { status: 400 }
        );
      }
      patch.label = trimmed;
    }
    if (typeof body.isVisible === "boolean") patch.isVisible = body.isVisible;
    if (typeof body.sortOrder === "number") patch.sortOrder = body.sortOrder;

    const store = getStore();
    const updated = await store.updateCategory(id, patch);
    if (!updated) {
      return NextResponse.json(
        { error: "Không tìm thấy danh mục." },
        { status: 404 }
      );
    }

    revalidatePath("/");
    return NextResponse.json({ category: updated });
  } catch (error) {
    console.error("[admin/categories PATCH] error:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật danh mục." },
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
    const all = await store.getAllData();
    const linkedProducts = all.products.filter((p) => p.categoryId === id);
    if (linkedProducts.length > 0) {
      return NextResponse.json(
        {
          error: `Danh mục này đang có ${linkedProducts.length} sản phẩm. Vui lòng chuyển sản phẩm sang danh mục khác trước khi xóa.`,
        },
        { status: 400 }
      );
    }

    const deleted = await store.deleteCategory(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Không tìm thấy danh mục để xóa." },
        { status: 404 }
      );
    }

    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin/categories DELETE] error:", error);
    return NextResponse.json(
      { error: "Không thể xóa danh mục." },
      { status: 500 }
    );
  }
}
