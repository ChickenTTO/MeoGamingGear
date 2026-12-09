"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { MotionConfig } from "framer-motion";
import { LanguageProvider } from "@/context/LanguageContext";
import { FLAGSHIP_HERO, PRODUCTS, type Product } from "@/data/products";
import { Navbar } from "./Navbar";
import { HeroFlagship } from "./HeroFlagship";
import { ProductHighlightsCarousel } from "./ProductHighlightsCarousel";
import { ProductShowcase } from "./ProductShowcase";
import { TrustPillars } from "./TrustPillars";
import { DriverHub } from "./DriverHub";
import { StorefrontAndFooter } from "./StorefrontAndFooter";
import { ProductQuickViewModal } from "./ProductQuickViewModal";
import { ScrollToTopButton } from "./ScrollToTopButton";
import { RgbCursorTrail } from "./RgbCursorTrail";

const GalaxyBackground = dynamic(
  () => import("./GalaxyBackground").then((mod) => mod.GalaxyBackground),
  { ssr: false }
);

interface ShowcaseClientProps {
  imageAvailability: Record<string, boolean>;
}

export function ShowcaseClient({ imageAvailability }: ShowcaseClientProps) {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const flagshipProduct =
    PRODUCTS.find((p) => p.id === FLAGSHIP_HERO.productId) ?? PRODUCTS[0];

  return (
    <LanguageProvider>
      <MotionConfig reducedMotion="user">
        <div className="relative min-h-screen bg-transparent text-porcelain">
          <GalaxyBackground />

          <Navbar />

          <main className="relative z-10">
            <HeroFlagship
              flagshipProduct={flagshipProduct}
              hasLocalImage={Boolean(imageAvailability[flagshipProduct.id])}
              onInspectFlagship={setSelectedProduct}
            />

            <ProductHighlightsCarousel
              imageAvailability={imageAvailability}
              isModalOpen={selectedProduct !== null}
              onQuickView={setSelectedProduct}
            />

            <ProductShowcase
              imageAvailability={imageAvailability}
              onQuickView={setSelectedProduct}
            />

            <TrustPillars />
            <DriverHub />
            <StorefrontAndFooter />
          </main>

          <ScrollToTopButton />
          <RgbCursorTrail />

          <ProductQuickViewModal
            product={selectedProduct}
            hasLocalImage={
              selectedProduct
                ? Boolean(imageAvailability[selectedProduct.id])
                : false
            }
            onClose={() => setSelectedProduct(null)}
          />
        </div>
      </MotionConfig>
    </LanguageProvider>
  );
}
