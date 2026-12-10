import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getAdminSession } from "@/lib/auth";
import {
  getStore,
  getSystemRuntimeInfo,
  isDatabaseConfigured,
  isVercelReadOnlyRuntime,
} from "@/lib/db";
import { buildAnalyticsSummary } from "@/lib/db/analytics-helper";
import { buildFullSeedSnapshot, buildSeedSettings } from "@/lib/seed-data";
import type { AdminBootstrapPayload } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  const system = getSystemRuntimeInfo();

  if (!session) {
    let settings = buildSeedSettings();
    try {
      if (isDatabaseConfigured() || !isVercelReadOnlyRuntime()) {
        const all = await getStore().getAllData();
        settings = all.settings;
      }
    } catch {
      // Fallback to default brand info on login screen
    }

    return (
      <AdminLoginForm
        shopName={settings.name}
        logoPath={settings.logoPath}
      />
    );
  }

  let initialData: AdminBootstrapPayload;

  if (!isDatabaseConfigured() && isVercelReadOnlyRuntime()) {
    const seed = buildFullSeedSnapshot();
    initialData = {
      adminUsername: session.username,
      settings: seed.settings,
      categories: seed.categories,
      products: seed.products,
      highlightSlides: seed.highlightSlides,
      drivers: seed.drivers,
      analytics: buildAnalyticsSummary([], 7),
      system,
    };
  } else {
    const store = getStore();
    const [allData, analytics] = await Promise.all([
      store.getAllData(),
      store.getAnalyticsSummary(7),
    ]);
    initialData = {
      adminUsername: session.username,
      settings: allData.settings,
      categories: allData.categories,
      products: allData.products,
      highlightSlides: allData.highlightSlides,
      drivers: allData.drivers,
      analytics,
      system,
    };
  }

  return <AdminDashboardClient initialData={initialData} />;
}
