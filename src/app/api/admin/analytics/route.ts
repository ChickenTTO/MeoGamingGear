import { NextRequest, NextResponse } from "next/server";
import { checkWritableRuntime, requireAdminApi } from "@/lib/auth";
import { getStore } from "@/lib/db";

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const daysParam = Number(request.nextUrl.searchParams.get("days") ?? "7");
  const rangeDays = daysParam === 30 || daysParam === 0 ? daysParam : 7;

  try {
    const store = getStore();
    const analytics = await store.getAnalyticsSummary(rangeDays);
    return NextResponse.json({ analytics });
  } catch (error) {
    console.error("[admin/analytics GET] error:", error);
    return NextResponse.json(
      { error: "Không thể tải dữ liệu thống kê." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const writableError = checkWritableRuntime();
  if (writableError) return writableError;

  try {
    const store = getStore();
    await store.clearAnalytics();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin/analytics DELETE] error:", error);
    return NextResponse.json(
      { error: "Không thể xóa dữ liệu thống kê." },
      { status: 500 }
    );
  }
}
