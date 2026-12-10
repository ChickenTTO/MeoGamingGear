import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  getStore,
  getSystemRuntimeInfo,
  isDatabaseConfigured,
  isVercelReadOnlyRuntime,
} from "@/lib/db";
import { buildAnalyticsSummary } from "@/lib/db/analytics-helper";
import { buildFullSeedSnapshot } from "@/lib/seed-data";
import type { AdminBootstrapPayload } from "@/lib/types";

export async function GET(request: NextRequest) {
  const { session, errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const daysParam = Number(request.nextUrl.searchParams.get("days") ?? "7");
  const rangeDays = daysParam === 30 || daysParam === 0 ? daysParam : 7;

  try {
    const system = getSystemRuntimeInfo();

    if (!isDatabaseConfigured() && isVercelReadOnlyRuntime()) {
      const seed = buildFullSeedSnapshot();
      const payload: AdminBootstrapPayload = {
        adminUsername: session.username,
        settings: seed.settings,
        categories: seed.categories,
        products: seed.products,
        highlightSlides: seed.highlightSlides,
        drivers: seed.drivers,
        analytics: buildAnalyticsSummary([], rangeDays),
        system,
      };
      return NextResponse.json(payload);
    }

    const store = getStore();
    const [allData, analytics] = await Promise.all([
      store.getAllData(),
      store.getAnalyticsSummary(rangeDays),
    ]);

    const payload: AdminBootstrapPayload = {
      adminUsername: session.username,
      settings: allData.settings,
      categories: allData.categories,
      products: allData.products,
      highlightSlides: allData.highlightSlides,
      drivers: allData.drivers,
      analytics,
      system,
    };

    return NextResponse.json(payload);
  } catch (error) {
    console.error("[admin/bootstrap] error:", error);
    return NextResponse.json(
      { error: "Không thể tải dữ liệu quản trị." },
      { status: 500 }
    );
  }
}
