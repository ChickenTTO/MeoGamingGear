import { NextRequest, NextResponse } from "next/server";
import { getStore, isDatabaseConfigured, isVercelReadOnlyRuntime } from "@/lib/db";
import type { ClickChannel } from "@/lib/types";

const ALLOWED_CHANNELS = new Set<ClickChannel>([
  "shopee",
  "tiktok",
  "zalo",
  "facebook",
]);

export async function POST(request: NextRequest) {
  try {
    if (!isDatabaseConfigured() && isVercelReadOnlyRuntime()) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const body = (await request.json()) as {
      productId?: string | null;
      productName?: string | null;
      channel?: string;
      source?: string;
    };

    const channel = (body.channel || "").toLowerCase() as ClickChannel;
    if (!ALLOWED_CHANNELS.has(channel)) {
      return NextResponse.json({ error: "Kênh không hợp lệ" }, { status: 400 });
    }

    const store = getStore();
    await store.recordClickEvent({
      productId: body.productId ? String(body.productId).slice(0, 120) : null,
      productName: body.productName ? String(body.productName).slice(0, 200) : null,
      channel,
      source: body.source ? String(body.source).slice(0, 80) : "storefront",
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[track-click] error:", error);
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
