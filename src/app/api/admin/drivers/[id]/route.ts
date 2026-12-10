import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { checkWritableRuntime, requireAdminApi } from "@/lib/auth";
import { getStore } from "@/lib/db";
import type {
  DriverActionLink,
  DriverFilterTab,
  DriverKind,
  DriverRecord,
} from "@/lib/types";

const VALID_KINDS = new Set<DriverKind>([
  "driver",
  "video",
  "web-via",
  "guide-doc",
  "folder",
]);

function normalizeAction(raw: unknown): DriverActionLink | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const label = String(obj.label ?? "").trim();
  const url = String(obj.url ?? "").trim();
  if (!label || !url) return null;
  const kind = VALID_KINDS.has(obj.kind as DriverKind)
    ? (obj.kind as DriverKind)
    : "driver";
  const meta = String(obj.meta ?? "").trim();
  return meta ? { label, url, kind, meta } : { label, url, kind };
}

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
    const patch: Partial<DriverRecord> = {};

    if (typeof body.kicker === "string") patch.kicker = body.kicker.trim();
    if (typeof body.title === "string") {
      const t = body.title.trim();
      if (!t) {
        return NextResponse.json(
          { error: "Tên driver không được để trống." },
          { status: 400 }
        );
      }
      patch.title = t;
    }
    if (typeof body.brand === "string") patch.brand = body.brand.trim();
    if (typeof body.description === "string")
      patch.description = body.description.trim();
    if (typeof body.fileMeta === "string") patch.fileMeta = body.fileMeta.trim();
    if (Array.isArray(body.productIds)) {
      patch.productIds = body.productIds.map(String).filter(Boolean);
    }
    if (Array.isArray(body.compatibleModels)) {
      patch.compatibleModels = body.compatibleModels
        .map((x) => String(x).trim())
        .filter(Boolean);
    }
    if (Array.isArray(body.tabs)) {
      patch.tabs = body.tabs as DriverFilterTab[];
    }
    if (typeof body.isFeaturedProductDriver === "boolean") {
      patch.isFeaturedProductDriver = body.isFeaturedProductDriver;
    }
    if (body.primaryAction !== undefined) {
      const normalized = normalizeAction(body.primaryAction);
      if (!normalized) {
        return NextResponse.json(
          { error: "Link tải chính không hợp lệ." },
          { status: 400 }
        );
      }
      patch.primaryAction = normalized;
    }
    if (body.secondaryAction !== undefined) {
      patch.secondaryAction = normalizeAction(body.secondaryAction);
    }
    if (Array.isArray(body.searchKeywords)) {
      patch.searchKeywords = body.searchKeywords
        .map((x) => String(x).trim())
        .filter(Boolean);
    }
    if (typeof body.sortOrder === "number") patch.sortOrder = body.sortOrder;
    if (typeof body.isVisible === "boolean") patch.isVisible = body.isVisible;

    const store = getStore();
    const updated = await store.updateDriver(id, patch);
    if (!updated) {
      return NextResponse.json(
        { error: "Không tìm thấy mục driver." },
        { status: 404 }
      );
    }

    revalidatePath("/");
    return NextResponse.json({ driver: updated });
  } catch (error) {
    console.error("[admin/drivers PATCH] error:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật mục driver." },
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
    const deleted = await store.deleteDriver(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Không tìm thấy mục driver để xóa." },
        { status: 404 }
      );
    }

    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin/drivers DELETE] error:", error);
    return NextResponse.json(
      { error: "Không thể xóa mục driver." },
      { status: 500 }
    );
  }
}
