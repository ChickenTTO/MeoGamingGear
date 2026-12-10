import { ShowcaseClient } from "@/components/ShowcaseClient";
import { getStorefrontPayload } from "@/lib/db";

export const revalidate = 60;

export default async function HomePage() {
  const payload = await getStorefrontPayload();
  return <ShowcaseClient data={payload} />;
}
