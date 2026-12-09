"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { MoveHorizontal } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { BRAND_INFO, type Product } from "@/data/products";
import { getUiCopy } from "@/data/translations";
import { AtkRs7Air360Viewer } from "./AtkRs7Air360Viewer";
import { APPLE_EASE } from "./motion";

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
  const heroRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const stageRotateX = useTransform(scrollYProgress, [0, 1], [0, 8]);
  const stageScale = useTransform(scrollYProgress, [0, 1], [1, 0.95]);
  const stageY = useTransform(scrollYProgress, [0, 1], [0, 22]);

  return (
    <section
      ref={heroRef}
      id="flagship"
      className="relative w-full bg-transparent pt-[42px] pb-[56px] sm:pt-[56px] sm:pb-[76px] overflow-hidden"
    >
      <div className="mx-auto flex max-w-[1160px] flex-col items-center px-16 sm:px-24 text-center">
        {/* Display Statement + Subtitle inside a seamless feathered dark readability cushion */}
        <div className="galaxy-header-scrim flex flex-col items-center">
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, ease: APPLE_EASE }}
            className="rgb-text-flow max-w-[1040px] px-8 font-cursive-display text-[44px] sm:text-[64px] lg:text-[82px] font-normal leading-[1.18] tracking-normal"
          >
            {copy.displayStatement}
          </motion.h1>

          {/* Subtitle — Crisp Porcelain/95 with strong legibility halo over 3D Galaxy */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.08, ease: APPLE_EASE }}
            className="galaxy-text-shadow mt-14 max-w-[660px] text-[15px] sm:text-[18px] font-normal leading-[1.47] tracking-[-0.2px] text-porcelain/95"
          >
            {copy.subtitle}
          </motion.p>
        </div>

        {/* Interactive Seamless 3D Orbit ATK RS7 Air Hardware Showcase Stage with 3D Scroll Depth */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.14, ease: APPLE_EASE }}
          style={{
            transformPerspective: 1200,
            rotateX: stageRotateX,
            scale: stageScale,
            y: stageY,
          }}
          className="relative mt-24 sm:mt-28 w-full max-w-[920px] will-change-transform"
        >
          {/* Ambient 3D Holographic Pedestal Reflection underneath levitating stage */}
          <div
            aria-hidden="true"
            className="hero-holo-glow pointer-events-none absolute -bottom-[26px] left-1/2 h-[54px] w-[78%] rounded-full blur-[26px]"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(45, 212, 191, 0.48) 0%, rgba(56, 189, 248, 0.28) 42%, rgba(139, 92, 246, 0.18) 70%, transparent 100%)",
            }}
          />

          <div className="rgb-hover-card relative w-full aspect-[16/10] sm:aspect-video min-h-[250px] sm:min-h-0 rounded-3xl bg-[#000000] border border-steel/70 shadow-[0_24px_70px_-20px_rgba(0,229,255,0.22)]">
            <div className="relative h-full w-full overflow-hidden rounded-3xl bg-[#000000]">
              <AtkRs7Air360Viewer
                onInspectDetails={() => onInspectFlagship(flagshipProduct)}
              />
            </div>
          </div>
        </motion.div>

        {/* Always-visible caption guiding users to drag/rotate the product */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.22, ease: APPLE_EASE }}
          className="mt-14 inline-flex items-center justify-center gap-8 rounded-full-5 bg-obsidian/85 border border-teal-400/30 backdrop-blur-md px-16 py-[6px] text-[12px] sm:text-[13px] font-medium text-porcelain"
        >
          <MoveHorizontal
            className="h-[15px] w-[15px] shrink-0 text-[#2dd4bf]"
            strokeWidth={1.9}
          />
          <span className="hidden sm:inline">{copy.rotateHintDesktop}</span>
          <span className="sm:hidden">{copy.rotateHintMobile}</span>
        </motion.p>

        {/* Lower-Edge CTA Cluster: Dark Pricing Capsule + Apple Blue Pill + Outlined Explore Pills */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.28, ease: APPLE_EASE }}
          className="mt-20 flex flex-wrap items-center justify-center gap-12"
        >
          {/* Dark Pricing Capsule (36px radius, tabular-nums, high-contrast glass over Galaxy) */}
          <div className="inline-flex items-center justify-center rounded-3xl-3 bg-[#1c1c1f]/88 backdrop-blur-md border border-white/15 px-20 py-10 text-body font-medium leading-[20px] tracking-body text-porcelain tabular-price">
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
            className="rgb-hover-pill inline-flex items-center justify-center rounded-full-5 border border-slate bg-obsidian/78 backdrop-blur-md px-20 py-10 text-body font-normal leading-[20px] tracking-utility-nav text-porcelain transition-colors duration-200 hover:bg-obsidian/92"
          >
            {copy.tiktokShop}
          </a>

          {/* Outlined Explore Pill — Zalo */}
          <a
            href={BRAND_INFO.channels.zalo}
            target="_blank"
            rel="noopener noreferrer"
            className="rgb-hover-pill inline-flex items-center justify-center rounded-full-5 border border-slate bg-obsidian/78 backdrop-blur-md px-20 py-10 text-body font-normal leading-[20px] tracking-utility-nav text-porcelain transition-colors duration-200 hover:bg-obsidian/92"
          >
            {copy.zaloConsult}
          </a>
        </motion.div>
      </div>
    </section>
  );
}
