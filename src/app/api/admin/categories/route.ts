import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { checkWritableRuntime, requireAdminApi } from "@/lib/auth";
import { getStore } from "@/lib/db";
import { slugifyVietnamese } from "@/lib/types";

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const writableError = checkWritableRuntime();
  if (writableError) return writableError;

  try {
    const body = (await request.json()) as {
      label?: string;
      id?: string;
      isVisible?: boolean;
    };
    const label = (body.label ?? "").trim();
    if (!label) {
      return NextResponse.json(
        { error: "Vui lòng nhập tên danh mục." },
        { status: 400 }
      );
    }

    const store = getStore();
    const all = await store.getAllData();
    const existing = new Set(all.categories.map((c) => c.id));
    const base = slugifyVietnamese(body.id || label) || `danh-muc-${Date.now()}`;
    let id = base === "all" ? "danh-muc-khac" : base;
    while (existing.has(id)) {
      id = `${base}-${crypto.randomBytes(2).toString("hex")}`;
    }

    const maxSort = all.categories.reduce(
      (max, c) => (c.sortOrder > max ? c.sortOrder : max),
      -1
    );

    const created = await store.createCategory({
      id,
      label,
      sortOrder: maxSort + 1,
      isVisible: body.isVisible !== false,
    });

    revalidatePath("/");
    return NextResponse.json({ category: created }, { status: 201 });
  } catch (error) {
    console.error("[admin/categories POST] error:", error);
    return NextResponse.json(
      { error: "Không thể thêm danh mục." },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const writableError = checkWritableRuntime();
  if (writableError) return writableError;

  try {
    const body = (await request.json()) as { orderedIds?: unknown };
    if (!Array.isArray(body.orderedIds)) {
      return NextResponse.json(
        { error: "Thứ tự danh mục không hợp lệ." },
        { status: 400 }
      );
    }
    const store = getStore();
    await store.reorderCategories(body.orderedIds.map(String).filter(Boolean));
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin/categories PUT] error:", error);
    return NextResponse.json(
      { error: "Không thể sắp xếp danh mục." },
      { status: 500 }
    );
  }
}
