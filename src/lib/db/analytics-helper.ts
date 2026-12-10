import type {
  AnalyticsSummary,
  ClickEventRecord,
  DailyClickStat,
  ProductClickStat,
} from "../types";

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

function toVnDateKey(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  const shifted = new Date(d.getTime() + VN_OFFSET_MS);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const day = String(shifted.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatShortLabel(dateKey: string): string {
  const parts = dateKey.split("-");
  if (parts.length !== 3) return dateKey;
  return `${parts[2]}/${parts[1]}`;
}

export function buildAnalyticsSummary(
  events: ClickEventRecord[],
  rangeDays: number
): AnalyticsSummary {
  const now = new Date();
  const normalizedRange = rangeDays === 7 || rangeDays === 30 ? rangeDays : 0;

  let filtered = events;
  if (normalizedRange > 0) {
    const cutoff = now.getTime() - normalizedRange * 24 * 60 * 60 * 1000;
    filtered = events.filter((ev) => new Date(ev.createdAt).getTime() >= cutoff);
  }

  const totals = {
    all: 0,
    shopee: 0,
    tiktok: 0,
    zalo: 0,
    facebook: 0,
  };

  const dailyMap = new Map<string, DailyClickStat>();

  // Pre-fill calendar days for 7 or 30 day ranges so charts never have missing gaps
  const daysToPreFill = normalizedRange > 0 ? normalizedRange : 14;
  for (let i = daysToPreFill - 1; i >= 0; i--) {
    const dayDate = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const key = toVnDateKey(dayDate);
    dailyMap.set(key, {
      date: key,
      label: formatShortLabel(key),
      shopee: 0,
      tiktok: 0,
      zalo: 0,
      facebook: 0,
      total: 0,
    });
  }

  const productMap = new Map<string, ProductClickStat>();

  for (const ev of filtered) {
    totals.all += 1;
    if (ev.channel === "shopee") totals.shopee += 1;
    else if (ev.channel === "tiktok") totals.tiktok += 1;
    else if (ev.channel === "zalo") totals.zalo += 1;
    else if (ev.channel === "facebook") totals.facebook += 1;

    const dateKey = toVnDateKey(ev.createdAt);
    let bucket = dailyMap.get(dateKey);
    if (!bucket) {
      bucket = {
        date: dateKey,
        label: formatShortLabel(dateKey),
        shopee: 0,
        tiktok: 0,
        zalo: 0,
        facebook: 0,
        total: 0,
      };
      dailyMap.set(dateKey, bucket);
    }
    bucket[ev.channel] += 1;
    bucket.total += 1;

    if (ev.productId) {
      const existing = productMap.get(ev.productId) ?? {
        productId: ev.productId,
        productName: ev.productName || ev.productId,
        shopee: 0,
        tiktok: 0,
        zalo: 0,
        facebook: 0,
        total: 0,
      };
      if (ev.productName) existing.productName = ev.productName;
      existing[ev.channel] += 1;
      existing.total += 1;
      productMap.set(ev.productId, existing);
    }
  }

  const daily = Array.from(dailyMap.values()).sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  const topProducts = Array.from(productMap.values())
    .sort((a, b) => b.total - a.total || b.shopee - a.shopee)
    .slice(0, 20);

  const recentEvents = [...filtered]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 30);

  return {
    rangeDays: normalizedRange,
    totals,
    daily,
    topProducts,
    recentEvents,
  };
}
