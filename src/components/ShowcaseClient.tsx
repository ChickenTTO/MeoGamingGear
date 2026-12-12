"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { Gauge, Orbit } from "lucide-react";
import { LanguageProvider } from "@/context/LanguageContext";
import type { ProductRecord, StorefrontPayload } from "@/lib/types";
import type { GalaxyQualityTier } from "./galaxy/builders";
import {
  readSavedQualityPreference,
  saveQualityPreference,
  type GalaxyQualityPreference,
} from "./galaxy/quality";
import { Navbar } from "./Navbar";
import { HeroFlagship } from "./HeroFlagship";
import { ProductHighlightsCarousel } from "./ProductHighlightsCarousel";
import { FeaturedVideoSection } from "./FeaturedVideoSection";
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

const QUALITY_CYCLE: GalaxyQualityPreference[] = [
  "auto",
  "high",
  "balanced",
  "lite",
];

const QUALITY_LABELS: Record<GalaxyQualityPreference, string> = {
  auto: "Tự động",
  high: "Đẹp",
  balanced: "Cân bằng",
  lite: "Mượt",
};

interface ShowcaseClientProps {
  data: StorefrontPayload;
}

function GalaxyExplorerControls({
  visible,
  qualityPreference,
  activeTier,
  onLaunch,
  onCycleQuality,
}: {
  visible: boolean;
  qualityPreference: GalaxyQualityPreference;
  activeTier: GalaxyQualityTier;
  onLaunch: () => void;
  onCycleQuality: () => void;
}) {
  const qualityText =
    qualityPreference === "auto"
      ? `${QUALITY_LABELS.auto} · ${QUALITY_LABELS[activeTier]}`
      : QUALITY_LABELS[qualityPreference];

  const tierDotColor =
    activeTier === "high"
      ? "bg-[#38f2ff]"
      : activeTier === "balanced"
        ? "bg-[#2997ff]"
        : "bg-[#00f5a0]";

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="galaxy-3d-controls"
          initial={{ opacity: 0, scale: 0.85, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: 16 }}
          transition={{ duration: 0.36, ease: APPLE_EASE }}
          className="fixed left-16 bottom-16 sm:left-24 sm:bottom-24 z-40 flex items-center gap-8"
        >
          <motion.button
            type="button"
            onClick={onLaunch}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            aria-label="Khám phá dải ngân hà 3D"
            className="rgb-hover-pill group relative inline-flex h-[44px] sm:h-[46px] items-center gap-8 rounded-full-5 bg-graphite/92 backdrop-blur-[16px] border border-steel px-14 sm:px-16 text-utility-nav sm:text-body font-medium text-porcelain cursor-pointer"
          >
            <Orbit
              className="h-[16px] w-[16px] shrink-0 text-[#38f2ff] transition-transform duration-500 group-hover:rotate-180"
              strokeWidth={1.8}
            />
            <span className="whitespace-nowrap">Khám phá 3D</span>
          </motion.button>

          <motion.button
            type="button"
            onClick={onCycleQuality}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            aria-label="Chuyển chất lượng đồ họa 3D"
            title="Chuyển chất lượng đồ họa 3D"
            className="rgb-hover-pill inline-flex h-[44px] sm:h-[46px] items-center gap-7 rounded-full-5 bg-graphite/92 backdrop-blur-[16px] border border-steel px-12 sm:px-14 text-[11px] sm:text-utility-nav font-medium text-porcelain/90 hover:text-porcelain cursor-pointer"
          >
            <span
              aria-hidden="true"
              className={`h-[6px] w-[6px] rounded-full shrink-0 ${tierDotColor}`}
            />
            <Gauge
              className="h-[14px] w-[14px] shrink-0 text-porcelain/80 hidden sm:block"
              strokeWidth={1.75}
            />
            <span className="whitespace-nowrap">{qualityText}</span>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ShowcaseClient({ data }: ShowcaseClientProps) {
  const {
    settings,
    categories,
    products,
    highlightSlides,
    drivers,
    imageAvailability,
  } = data;

  const [selectedProduct, setSelectedProduct] = useState<ProductRecord | null>(
    null
  );
  const [isGalaxyExplorerOpen, setIsGalaxyExplorerOpen] = useState(false);
  const [qualityPreference, setQualityPreference] =
    useState<GalaxyQualityPreference>("auto");
  const [activeTier, setActiveTier] = useState<GalaxyQualityTier>("balanced");

  useEffect(() => {
    setQualityPreference(readSavedQualityPreference());
  }, []);

  const handleQualityChange = (next: GalaxyQualityPreference) => {
    setQualityPreference(next);
    saveQualityPreference(next);
  };

  const handleCycleQuality = () => {
    const idx = QUALITY_CYCLE.indexOf(qualityPreference);
    handleQualityChange(QUALITY_CYCLE[(idx + 1) % QUALITY_CYCLE.length]);
  };

  const flagshipProduct =
    products.find((p) => p.id === settings.heroProductId) ??
    products.find((p) => p.isFlagship) ??
    products[0] ??
    null;

  return (
    <LanguageProvider>
      <MotionConfig reducedMotion="user">
        <div className="relative min-h-screen bg-transparent text-porcelain">
          <GalaxyBackground
            explorerMode={isGalaxyExplorerOpen}
            paused={selectedProduct !== null}
            qualityPreference={qualityPreference}
            onQualityChange={handleQualityChange}
            onActiveTierChange={setActiveTier}
            onExitExplorer={() => setIsGalaxyExplorerOpen(false)}
          />

          <div
            className={`transition-opacity duration-500 ${
              isGalaxyExplorerOpen
                ? "pointer-events-none opacity-0"
                : "opacity-100"
            }`}
          >
            <Navbar settings={settings} />

            <main className="relative z-10">
              <HeroFlagship
                settings={settings}
                flagshipProduct={flagshipProduct}
                hasLocalImage={
                  flagshipProduct
                    ? Boolean(imageAvailability[flagshipProduct.id])
                    : false
                }
                onInspectFlagship={setSelectedProduct}
              />

              <ProductHighlightsCarousel
                settings={settings}
                products={products}
                highlightSlides={highlightSlides}
                imageAvailability={imageAvailability}
                isModalOpen={selectedProduct !== null}
                onQuickView={setSelectedProduct}
              />

              <FeaturedVideoSection settings={settings} />

              <ProductShowcase
                settings={settings}
                categories={categories}
                products={products}
                imageAvailability={imageAvailability}
                onQuickView={setSelectedProduct}
              />

              <TrustPillars />
              <DriverHub settings={settings} drivers={drivers} />
              <StorefrontAndFooter settings={settings} />
            </main>

            <ScrollToTopButton />
          </div>

          <GalaxyExplorerControls
            visible={!isGalaxyExplorerOpen && selectedProduct === null}
            qualityPreference={qualityPreference}
            activeTier={activeTier}
            onLaunch={() => setIsGalaxyExplorerOpen(true)}
            onCycleQuality={handleCycleQuality}
          />

          <ProductQuickViewModal
            settings={settings}
            product={selectedProduct}
            drivers={drivers}
            hasLocalImage={
              selectedProduct
                ? Boolean(imageAvailability[selectedProduct.id])
                : false
            }
            onClose={() => setSelectedProduct(null)}
          />

          <RgbCursorTrail />
        </div>
      </MotionConfig>
    </LanguageProvider>
  );
}
