"use client";

import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { BRAND_INFO, type Product } from "@/data/products";
import { getUiCopy } from "@/data/translations";
import { HardwareVisual } from "./HardwareVisual";
import { APPLE_EASE } from "./motion";

const AtkRs7Air3D = dynamic(
  () => import("./AtkRs7Air3D").then((mod) => mod.AtkRs7Air3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center p-16 sm:p-24">
        <HardwareVisual
          name="ATK RS7 Air"
          image="/images/products/atk-rs7-air.png"
          hasLocalImage={false}
          silhouette="keyboard-he-flagship"
          variant="hero"
        />
      </div>
    ),
  }
);

interface HeroFlagshipProps {
  flagshipProduct: Product;
  hasLocalImage: boolean;
  onInspectFlagship: (product: Product) => void;
}

export function HeroFlagship({
  flagshipProduct,
  onInspectFlagship,
}: HeroFlagshipProps) {
  const { lang } = useLanguage();
  const copy = getUiCopy(lang).hero;

  return (
    <section
      id="flagship"
      className="relative w-full bg-obsidian pt-[42px] pb-[56px] sm:pt-[56px] sm:pb-[76px] overflow-hidden"
    >
      <div className="mx-auto flex max-w-[1160px] flex-col items-center px-16 sm:px-24 text-center">
        {/* Display Statement — Courgette display with gentle continuous RGB flow */}
        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, ease: APPLE_EASE }}
          className="rgb-text-flow max-w-[1040px] px-8 font-cursive-display text-[44px] sm:text-[64px] lg:text-[82px] font-normal leading-[1.18] tracking-normal"
        >
          {copy.displayStatement}
        </motion.h1>

        {/* Subtitle — Ash (#86868b) */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, delay: 0.08, ease: APPLE_EASE }}
          className="mt-14 max-w-[660px] text-[15px] sm:text-[18px] font-normal leading-[1.47] tracking-[-0.2px] text-ash"
        >
          {copy.subtitle}
        </motion.p>

        {/* Interactive 3D WebGL ATK RS7 Air Hardware Showcase Stage */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.14, ease: APPLE_EASE }}
          className="mt-24 sm:mt-28 w-full max-w-[920px]"
        >
          <div className="rgb-hover-card relative h-[340px] sm:h-[400px] lg:h-[430px] w-full rounded-3xl bg-obsidian border border-steel/70">
            <div className="relative h-full w-full overflow-hidden rounded-3xl">
              <AtkRs7Air3D
                onInspectDetails={() => onInspectFlagship(flagshipProduct)}
              />
            </div>
          </div>
        </motion.div>

        {/* Lower-Edge CTA Cluster: Dark Pricing Capsule + Apple Blue Pill + Outlined Explore Pills */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.28, ease: APPLE_EASE }}
          className="mt-24 flex flex-wrap items-center justify-center gap-12"
        >
          {/* Dark Pricing Capsule (rgba(66,66,69,0.72), 36px radius, tabular-nums) */}
          <div className="inline-flex items-center justify-center rounded-3xl-3 bg-[rgba(66,66,69,0.72)] px-20 py-10 text-body font-medium leading-[20px] tracking-body text-[rgba(255,255,255,0.85)] tabular-price">
            {copy.priceLabel}
          </div>

          {/* Apple Blue Pill (#0071e3, 170px radius) */}
          <a
            href={flagshipProduct.shopeeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rgb-hover-cta inline-flex items-center justify-center rounded-full-2 bg-apple-blue px-24 py-10 text-body font-medium leading-[20px] tracking-utility-nav text-white transition-colors duration-200 hover:bg-[#0077ed]"
          >
            {copy.buyOnShopee}
          </a>

          {/* Outlined Explore Pill — TikTok Shop */}
          <a
            href={flagshipProduct.tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rgb-hover-pill inline-flex items-center justify-center rounded-full-5 border border-slate bg-transparent px-20 py-10 text-body font-normal leading-[20px] tracking-utility-nav text-porcelain transition-colors duration-200"
          >
            {copy.tiktokShop}
          </a>

          {/* Outlined Explore Pill — Zalo */}
          <a
            href={BRAND_INFO.channels.zalo}
            target="_blank"
            rel="noopener noreferrer"
            className="rgb-hover-pill inline-flex items-center justify-center rounded-full-5 border border-slate bg-transparent px-20 py-10 text-body font-normal leading-[20px] tracking-utility-nav text-porcelain transition-colors duration-200"
          >
            {copy.zaloConsult}
          </a>
        </motion.div>
      </div>
    </section>
  );
}
