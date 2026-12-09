"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronRight, Download, PlayCircle, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { getDriversForProduct } from "@/data/drivers";
import { BRAND_INFO, type Product } from "@/data/products";
import { DRIVERS_EN, getUiCopy, PRODUCTS_EN } from "@/data/translations";
import { AtkRs7Air360Viewer } from "./AtkRs7Air360Viewer";
import { HardwareVisual } from "./HardwareVisual";
import { APPLE_EASE } from "./motion";

interface ProductQuickViewModalProps {
  product: Product | null;
  hasLocalImage: boolean;
  onClose: () => void;
}

export function ProductQuickViewModal({
  product,
  hasLocalImage,
  onClose,
}: ProductQuickViewModalProps) {
  const { lang } = useLanguage();
  const copy = getUiCopy(lang).modal;

  useEffect(() => {
    if (!product) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [product, onClose]);

  const matchingDrivers = product ? getDriversForProduct(product.id) : [];
  const productEn =
    product && lang === "en" ? PRODUCTS_EN[product.id] : undefined;
  const statusLabel = product
    ? productEn?.statusLabel ?? product.statusLabel
    : "";
  const modalDescription = product
    ? productEn?.modalDescription ?? product.modalDescription
    : "";
  const highlights = product
    ? productEn?.highlights ?? product.highlights
    : [];

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          key="quick-view-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: APPLE_EASE }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 backdrop-blur-[16px] p-16 sm:p-24 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-view-title"
        >
          <motion.div
            key={product.id}
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.36, ease: APPLE_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[840px] rounded-3xl bg-[#161617] border border-steel p-24 sm:p-32 my-auto"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.closeAria}
              className="absolute top-20 right-20 z-10 inline-flex h-[36px] w-[36px] items-center justify-center rounded-full-5 bg-obsidian border border-steel text-ash transition-colors hover:border-slate hover:text-porcelain cursor-pointer"
            >
              <X className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-24 sm:gap-32 items-center">
              {/* Left: Studio Hardware Visual Frame (360° Seamless Video for ATK RS7 Air) */}
              <div className="md:col-span-6">
                {product.id === "atk-rs7-air" ? (
                  <div className="aspect-[16/10] min-h-[240px] md:min-h-0 md:aspect-[4/3] w-full overflow-hidden rounded-3xl bg-[#000000] border border-steel">
                    <AtkRs7Air360Viewer compact />
                  </div>
                ) : (
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-3xl bg-obsidian border border-steel p-16">
                    <HardwareVisual
                      name={product.name}
                      image={product.image}
                      hasLocalImage={hasLocalImage}
                      silhouette={product.silhouette}
                      variant="modal"
                    />
                  </div>
                )}
              </div>

              {/* Right: Product Info & Direct Channel Actions */}
              <div className="md:col-span-6 flex flex-col">
                {/* Text-only Status Label */}
                <p
                  className={`text-utility-nav font-semibold leading-[16px] tracking-utility-nav uppercase ${
                    product.statusTone === "copper"
                      ? "text-copper-new"
                      : "text-ash"
                  }`}
                >
                  {statusLabel}
                </p>

                {/* Product Name */}
                <h3
                  id="quick-view-title"
                  className="rgb-text-flow mt-8 font-sf-pro-display text-[28px] sm:text-hero-product-name font-semibold leading-hero-product-name tracking-hero-product-name pr-32"
                >
                  {product.name}
                </h3>

                {/* Dark Pricing Capsule */}
                <div className="mt-14 inline-flex w-fit items-center rounded-3xl-3 bg-[rgba(66,66,69,0.72)] px-16 py-8 text-body-strong font-semibold text-porcelain tabular-price">
                  {product.priceDisplay}
                </div>

                {/* Description */}
                <p className="mt-16 text-body font-normal leading-[1.55] tracking-body text-ash">
                  {modalDescription}
                </p>

                {/* Highlights */}
                <ul className="mt-16 flex flex-col gap-8 border-t border-steel pt-16">
                  {highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-10 text-body font-normal leading-[1.45] text-porcelain/90"
                    >
                      <Check
                        className="mt-[2px] h-[15px] w-[15px] shrink-0 text-ash"
                        strokeWidth={1.5}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {/* Verified Matching Driver Links from Google Drive */}
                {matchingDrivers.length > 0 && (
                  <div className="mt-16 rounded-2xl bg-obsidian border border-steel p-14">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.03em] text-ash">
                      {copy.driverHeading}
                    </p>
                    <div className="mt-8 flex flex-col gap-8">
                      {matchingDrivers.map((drv) => {
                        const drvEn =
                          lang === "en" ? DRIVERS_EN[drv.id] : undefined;
                        return (
                          <div
                            key={drv.id}
                            className="flex flex-wrap items-center justify-between gap-8"
                          >
                            <a
                              href={drv.primaryAction.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-6 text-body font-medium text-electric-link hover:underline"
                            >
                              <Download
                                className="h-[14px] w-[14px] shrink-0"
                                strokeWidth={1.5}
                              />
                              <span>
                                {drvEn?.primaryLabel ?? drv.primaryAction.label}
                              </span>
                              {drv.primaryAction.meta && (
                                <span className="text-utility-nav text-ash tabular-spec">
                                  ({drv.primaryAction.meta})
                                </span>
                              )}
                            </a>

                            {drv.secondaryAction &&
                              drv.secondaryAction.kind === "video" && (
                                <a
                                  href={drv.secondaryAction.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-4 text-utility-nav text-porcelain/85 hover:text-electric-link transition-colors"
                                >
                                  <PlayCircle
                                    className="h-[13px] w-[13px] shrink-0"
                                    strokeWidth={1.5}
                                  />
                                  <span>
                                    {drvEn?.secondaryLabel ??
                                      drv.secondaryAction.label}
                                  </span>
                                </a>
                              )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Official Direct Channel Buttons: Shopee, Zalo, TikTok */}
                <div className="mt-24 flex flex-col gap-10">
                  <div className="flex flex-wrap items-center gap-10">
                    <a
                      href={product.shopeeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rgb-hover-cta inline-flex flex-1 items-center justify-center rounded-full-2 bg-apple-blue px-20 py-10 text-body font-medium leading-[20px] tracking-utility-nav text-white hover:bg-[#0077ed] whitespace-nowrap"
                    >
                      {copy.buyOnShopee}
                    </a>

                    <a
                      href={product.zaloUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rgb-hover-pill inline-flex flex-1 items-center justify-center rounded-full-5 border border-slate bg-transparent px-16 py-10 text-body font-normal leading-[20px] tracking-utility-nav text-porcelain whitespace-nowrap"
                    >
                      {copy.zaloConsult}
                    </a>
                  </div>

                  <div className="flex items-center justify-between pt-4">
                    <a
                      href={product.tiktokUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-4 text-body font-normal text-electric-link hover:underline"
                    >
                      <span>{copy.watchOnTikTok}</span>
                      <ChevronRight
                        className="h-[15px] w-[15px]"
                        strokeWidth={1.5}
                      />
                    </a>
                    <span className="text-utility-nav text-ash tabular-spec hidden sm:inline">
                      {BRAND_INFO.hotlineDisplay}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
