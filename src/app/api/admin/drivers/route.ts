import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { checkWritableRuntime, requireAdminApi } from "@/lib/auth";
import { getStore } from "@/lib/db";
import {
  slugifyVietnamese,
  type DriverActionLink,
  type DriverFilterTab,
  type DriverKind,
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

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const writableError = checkWritableRuntime();
  if (writableError) return writableError;

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const title = String(body.title ?? "").trim();
    const primaryAction = normalizeAction(body.primaryAction);

    if (!title) {
      return NextResponse.json(
        { error: "Vui lòng nhập tên driver / phần mềm." },
        { status: 400 }
      );
    }
    if (!primaryAction) {
      return NextResponse.json(
        { error: "Vui lòng nhập nhãn và đường link tải chính." },
        { status: 400 }
      );
    }

    const store = getStore();
    const all = await store.getAllData();
    const existingIds = new Set(all.drivers.map((d) => d.id));
    const baseId = slugifyVietnamese(title) || `driver-${Date.now()}`;
    let id = baseId;
    while (existingIds.has(id)) {
      id = `${baseId}-${crypto.randomBytes(2).toString("hex")}`;
    }

    const maxSort = all.drivers.reduce(
      (max, d) => (d.sortOrder > max ? d.sortOrder : max),
      -1
    );

    const created = await store.createDriver({
      id,
      kicker: String(body.kicker ?? "").trim() || "DRIVER CHÍNH THỨC",
      title,
      brand: String(body.brand ?? "").trim() || "Khác",
      description: String(body.description ?? "").trim(),
      fileMeta: String(body.fileMeta ?? "").trim(),
      productIds: Array.isArray(body.productIds)
        ? body.productIds.map(String).filter(Boolean)
        : [],
      compatibleModels: Array.isArray(body.compatibleModels)
        ? body.compatibleModels.map((x) => String(x).trim()).filter(Boolean)
        : [],
      tabs: Array.isArray(body.tabs) && body.tabs.length > 0
        ? (body.tabs as DriverFilterTab[])
        : ["featured"],
      isFeaturedProductDriver: Boolean(body.isFeaturedProductDriver),
      primaryAction,
      secondaryAction: normalizeAction(body.secondaryAction),
      searchKeywords: Array.isArray(body.searchKeywords)
        ? body.searchKeywords.map((x) => String(x).trim()).filter(Boolean)
        : [],
      sortOrder: maxSort + 1,
      isVisible: body.isVisible !== false,
    });

    revalidatePath("/");
    return NextResponse.json({ driver: created }, { status: 201 });
  } catch (error) {
    console.error("[admin/drivers POST] error:", error);
    return NextResponse.json(
      { error: "Không thể thêm mục driver mới." },
      { status: 500 }
    );
  }
}
