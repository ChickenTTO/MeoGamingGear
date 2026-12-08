import fs from "node:fs";
import path from "node:path";
import { PRODUCTS } from "@/data/products";
import { ShowcaseClient } from "@/components/ShowcaseClient";

function getProductImageAvailability(): Record<string, boolean> {
  const publicDir = path.join(process.cwd(), "public");
  const availability: Record<string, boolean> = {};

  for (const product of PRODUCTS) {
    const relativePath = product.image.replace(/^\/+/, "");
    const fullPath = path.join(publicDir, relativePath);
    availability[product.id] = fs.existsSync(fullPath);
  }

  return availability;
}

export default function HomePage() {
  const imageAvailability = getProductImageAvailability();
  return <ShowcaseClient imageAvailability={imageAvailability} />;
}
