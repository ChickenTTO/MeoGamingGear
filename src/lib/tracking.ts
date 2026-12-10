"use client";

import type { ClickChannel } from "./types";

export interface TrackClickInput {
  productId?: string | null;
  productName?: string | null;
  channel: ClickChannel;
  source: string;
}

/**
 * Fires a lightweight non-blocking click tracking request so external links
 * (Shopee, TikTok, Zalo, Facebook) open instantly without delay.
 */
export function trackChannelClick(input: TrackClickInput): void {
  if (typeof window === "undefined") return;

  const payload = JSON.stringify({
    productId: input.productId ?? null,
    productName: input.productName ?? null,
    channel: input.channel,
    source: input.source,
  });

  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon("/api/track-click", blob)) {
        return;
      }
    }
    void fetch("/api/track-click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    });
  } catch {
    // Analytics must never interrupt user navigation
  }
}
