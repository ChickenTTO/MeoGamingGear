"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import {
  CATEGORIES,
  PRODUCTS,
  type CategoryId,
  type Product,
} from "@/data/products";
import {
  CATEGORY_LABELS_EN,
  getUiCopy,
  PRODUCTS_EN,
} from "@/data/translations";
import { HardwareVisual } from "./HardwareVisual";
import { TiltCard } from "./TiltCard";
import { APPLE_EASE, REVEAL_TRANSITION, VIEWPORT_ONCE } from "./motion";

interface ProductShowcaseProps {
  imageAvailability: Record<string, boolean>;
  onQuickView: (product: Product) => void;
}

export function ProductShowcase({
  imageAvailability,
  onQuickView,
}: ProductShowcaseProps) {
  const { lang } = useLanguage();
  const copy = getUiCopy(lang).productsSection;
  const [activeCategory, setActiveCategory] = useState<CategoryId>("all");

  const filteredProducts = useMemo(() => {
    if (activeCategory === "all") return PRODUCTS;
    return PRODUCTS.filter((item) => item.categoryId === activeCategory);
  }, [activeCategory]);

  const getCategoryLabel = (id: CategoryId, fallback: string) =>
    lang === "en" ? CATEGORY_LABELS_EN[id] : fallback;

  const activeCatObj = CATEGORIES.find((cat) => cat.id === activeCategory);
  const activeCategoryLabel = activeCatObj
    ? getCategoryLabel(activeCatObj.id, activeCatObj.label)
    : getCategoryLabel("all", "Tất cả");

  return (
    <section
      id="san-pham"
      className="relative w-full bg-black/42 py-90 sm:py-[112px]"
    >
      <div className="mx-auto max-w-[1200px] px-16 sm:px-24">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={REVEAL_TRANSITION}
          className="galaxy-header-scrim mb-32 sm:mb-48 max-w-[720px]"
        >
          <p className="galaxy-text-shadow text-utility-nav font-semibold leading-[16px] tracking-utility-nav text-[#c4c4ce] uppercase">
            {copy.kicker}
          </p>
          <h2 className="rgb-text-flow mt-10 font-sf-pro-display text-[32px] sm:text-[48px] font-semibold leading-[1.12] tracking-[-0.4px]">
            {copy.title}
          </h2>
          <p className="galaxy-text-shadow mt-12 text-[16px] sm:text-section-nav font-normal leading-section-nav tracking-[-0.2px] text-porcelain/85">
            {copy.subtitle}
          </p>
        </motion.div>

        {/* Sticky Category Filter Bar (#0e0e0e, 20px radius, 1px #282828 keyline) */}
        <div className="sticky top-[56px] z-30 mb-32">
          <div className="flex flex-col gap-12 lg:flex-row lg:items-center lg:justify-between rounded-2xl bg-graphite/95 backdrop-blur-[16px] border border-[#282828] px-16 py-12 sm:px-20">
            {/* Left: Section label + tabular count */}
            <div className="flex items-baseline justify-between lg:justify-start gap-12">
              <span className="font-sf-pro-display text-product-label font-semibold leading-product-label tracking-product-label text-porcelain">
                {activeCategoryLabel}
              </span>
              <span className="text-utility-nav font-normal text-ash tabular-spec">
                {filteredProducts.length} {copy.countUnit}
              </span>
            </div>

            {/* Right: Horizontal animated filter tabs */}
            <div
              role="tablist"
              aria-label={copy.filterAria}
              className="flex items-center gap-6 overflow-x-auto no-scrollbar pb-[2px] lg:pb-0"
            >
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(category.id)}
                    className={`rgb-hover-pill relative shrink-0 rounded-full-5 border border-transparent px-14 py-7 text-body font-medium leading-[20px] tracking-body transition-colors duration-200 cursor-pointer ${
                      isActive
                        ? "text-porcelain"
                        : "text-ash hover:text-porcelain"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="categoryFilterIndicator"
                        transition={{ duration: 0.35, ease: APPLE_EASE }}
                        className="absolute inset-0 rounded-full-5 bg-carbon border border-steel"
                      />
                    )}
                    <span className="relative z-10">
                      {getCategoryLabel(category.id, category.label)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3-Column Product Showcase Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-24"
        >
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product) => {
              const en = lang === "en" ? PRODUCTS_EN[product.id] : undefined;
              const statusLabel = en?.statusLabel ?? product.statusLabel;
              const shortSummary = en?.shortSummary ?? product.shortSummary;

              return (
                <motion.article
                  key={product.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{
                    opacity: 0,
                    scale: 0.98,
                    transition: { duration: 0.14, ease: APPLE_EASE },
                  }}
                  transition={{ duration: 0.36, ease: APPLE_EASE }}
                  className="h-full"
                >
                  <TiltCard
                    maxTilt={7}
                    className="rgb-hover-card group flex h-full flex-col justify-between rounded-3xl bg-obsidian/90 backdrop-blur-xl border border-steel p-24"
                  >
                    {/* Layer 1: Text-only Status / Category Label */}
                    <div>
                      <div className="flex items-center justify-between gap-8">
                        <span
                          className={`text-utility-nav font-semibold leading-[16px] tracking-utility-nav uppercase ${
                            product.statusTone === "copper"
                              ? "text-copper-new"
                              : "text-ash"
                          }`}
                        >
                          {statusLabel}
                        </span>
                      </div>

                      {/* Layer 2: Clean Obsidian Product Media Frame (28px radius, subtle RGB ambient hover glow) */}
                      <button
                        type="button"
                        onClick={() => onQuickView(product)}
                        aria-label={`${copy.quickViewAria} ${product.name}`}
                        className="relative mt-16 block aspect-[4/3] w-full overflow-hidden rounded-3xl bg-obsidian border border-[#1d1d1f] cursor-pointer text-left"
                      >
                        <div
                          aria-hidden="true"
                          className="rgb-stage-ambient pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                        />
                        {product.id === "atk-rs7-air" && (
                          <span className="pointer-events-none absolute top-[10px] right-[10px] z-20 inline-flex items-center gap-[5px] rounded-full bg-black/80 border border-teal-400/35 backdrop-blur-md px-[9px] py-[4px] text-[11px] font-medium text-teal-300">
                            <span className="h-[6px] w-[6px] rounded-full bg-[#2dd4bf]" />
                            3D Orbit
                          </span>
                        )}
                        <div className="tilt-pop-md relative z-0 h-full w-full p-12 transition-transform duration-500 ease-out group-hover:scale-[1.04]">
                          <HardwareVisual
                            name={product.name}
                            image={product.image}
                            hasLocalImage={Boolean(
                              imageAvailability[product.id]
                            )}
                            silhouette={product.silhouette}
                            variant="card"
                          />
                        </div>
                      </button>

                      {/* Layer 3: Title (19px/600) + 1-line Subtitle */}
                      <div className="mt-20">
                        <h3 className="font-sf-pro-display text-product-label font-semibold leading-product-label tracking-product-label text-porcelain">
                          <button
                            type="button"
                            onClick={() => onQuickView(product)}
                            className="text-left hover:opacity-85 transition-opacity cursor-pointer"
                          >
                            {product.name}
                          </button>
                        </h3>
                        <p className="mt-6 text-body font-normal leading-body tracking-body text-[#b4b4be] line-clamp-1">
                          {shortSummary}
                        </p>
                      </div>
                    </div>

                    {/* Layer 4: Tabular VND Price + 2 Compact Buttons */}
                    <div className="mt-20 border-t border-steel/70 pt-16">
                      <div className="flex items-baseline justify-between gap-8">
                        <span className="text-utility-nav font-normal text-[#b4b4be]">
                          {copy.priceLabel}
                        </span>
                        <span className="text-body-strong font-semibold leading-body-strong tracking-body-strong text-porcelain tabular-price">
                          {product.priceDisplay}
                        </span>
                      </div>

                      <div className="mt-14 flex items-center justify-between gap-10">
                        {/* Outlined Explore Pill (9999px radius) */}
                        <button
                          type="button"
                          onClick={() => onQuickView(product)}
                          className="rgb-hover-pill inline-flex flex-1 items-center justify-center rounded-full-5 border border-slate bg-obsidian/75 px-14 py-7 text-utility-nav font-normal leading-[16px] tracking-utility-nav text-porcelain cursor-pointer hover:bg-obsidian/90"
                        >
                          {copy.quickView}
                        </button>

                        {/* Apple Blue Pill (170px radius) */}
                        <a
                          href={product.shopeeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rgb-hover-cta inline-flex flex-1 items-center justify-center rounded-full-2 bg-apple-blue px-14 py-7 text-utility-nav font-normal leading-[16px] tracking-utility-nav text-white hover:bg-[#0077ed]"
                        >
                          {copy.buyNow}
                        </a>
                      </div>
                    </div>
                  </TiltCard>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
