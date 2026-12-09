"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { Orbit } from "lucide-react";
import { LanguageProvider, useLanguage } from "@/context/LanguageContext";
import { FLAGSHIP_HERO, PRODUCTS, type Product } from "@/data/products";
import { getUiCopy } from "@/data/translations";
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
import { APPLE_EASE } from "./motion";

const GalaxyBackground = dynamic(
  () => import("./GalaxyBackground").then((mod) => mod.GalaxyBackground),
  { ssr: false }
);

interface ShowcaseClientProps {
  imageAvailability: Record<string, boolean>;
}

function GalaxyExplorerLauncher({
  visible,
  onLaunch,
}: {
  visible: boolean;
  onLaunch: () => void;
}) {
  const { lang } = useLanguage();
  const copy = getUiCopy(lang).galaxyExplorer;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="galaxy-3d-launcher"
          initial={{ opacity: 0, scale: 0.85, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: 16 }}
          transition={{ duration: 0.36, ease: APPLE_EASE }}
          className="fixed left-16 bottom-16 sm:left-24 sm:bottom-24 z-40"
        >
          <motion.button
            type="button"
            onClick={onLaunch}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            aria-label={copy.launchAria}
            className="rgb-hover-pill group relative inline-flex h-[44px] sm:h-[46px] items-center gap-8 rounded-full-5 bg-graphite/90 backdrop-blur-[16px] border border-steel px-14 sm:px-16 text-utility-nav sm:text-body font-medium text-porcelain cursor-pointer"
          >
            <Orbit
              className="h-[16px] w-[16px] shrink-0 text-[#38f2ff] transition-transform duration-500 group-hover:rotate-180"
              strokeWidth={1.8}
            />
            <span className="whitespace-nowrap">{copy.launchLabel}</span>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ShowcaseClient({ imageAvailability }: ShowcaseClientProps) {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isGalaxyExplorerOpen, setIsGalaxyExplorerOpen] = useState(false);

  const flagshipProduct =
    PRODUCTS.find((p) => p.id === FLAGSHIP_HERO.productId) ?? PRODUCTS[0];

  return (
    <LanguageProvider>
      <MotionConfig reducedMotion="user">
        <div className="relative min-h-screen bg-transparent text-porcelain">
          <GalaxyBackground
            explorerMode={isGalaxyExplorerOpen}
            onExitExplorer={() => setIsGalaxyExplorerOpen(false)}
          />

          <div
            className={`transition-opacity duration-500 ${
              isGalaxyExplorerOpen
                ? "pointer-events-none opacity-0"
                : "opacity-100"
            }`}
          >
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
          </div>

          <GalaxyExplorerLauncher
            visible={!isGalaxyExplorerOpen && selectedProduct === null}
            onLaunch={() => setIsGalaxyExplorerOpen(true)}
          />

          {!isGalaxyExplorerOpen && <RgbCursorTrail />}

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
