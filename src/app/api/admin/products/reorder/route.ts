import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { checkWritableRuntime, requireAdminApi } from "@/lib/auth";
import { getStore } from "@/lib/db";

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const writableError = checkWritableRuntime();
  if (writableError) return writableError;

  try {
    const body = (await request.json()) as { orderedIds?: unknown };
    if (!Array.isArray(body.orderedIds)) {
      return NextResponse.json(
        { error: "Danh sách thứ tự không hợp lệ." },
        { status: 400 }
      );
    }
    const orderedIds = body.orderedIds.map(String).filter(Boolean);
    const store = getStore();
    await store.reorderProducts(orderedIds);
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin/products/reorder] error:", error);
    return NextResponse.json(
      { error: "Không thể sắp xếp lại sản phẩm." },
      { status: 500 }
    );
  }
}
