"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  Box,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  PlayCircle,
  X,
} from "lucide-react";
import { trackChannelClick } from "@/lib/tracking";
import {
  computeDiscountPercent,
  getEffectiveChannelUrl,
  isProductOutOfStock,
  type DriverRecord,
  type ProductRecord,
  type SiteSettingsRecord,
} from "@/lib/types";
import { AtkRs7Air360Viewer } from "./AtkRs7Air360Viewer";
import { HardwareVisual } from "./HardwareVisual";
import { StockStatusBadge } from "./StockStatusBadge";
import { APPLE_EASE } from "./motion";

interface ProductQuickViewModalProps {
  settings: SiteSettingsRecord;
  product: ProductRecord | null;
  drivers: DriverRecord[];
  hasLocalImage: boolean;
  onClose: () => void;
}

type MediaSlide =
  | { type: "3d"; label: string }
  | { type: "image"; src: string; isPrimary: boolean };

export function ProductQuickViewModal({
  settings,
  product,
  drivers,
  hasLocalImage,
  onClose,
}: ProductQuickViewModalProps) {
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);

  const mediaSlides = useMemo<MediaSlide[]>(() => {
    if (!product) return [];
    const list: MediaSlide[] = [];
    if (product.id === "atk-rs7-air") {
      list.push({ type: "3d", label: "3D 360°" });
    }
    const cleanPrimary = (product.image || "").trim();
    const isPrimaryRemoteOrUpload =
      cleanPrimary.startsWith("http://") ||
      cleanPrimary.startsWith("https://") ||
      cleanPrimary.startsWith("/uploads/");
    const primaryReady = Boolean(cleanPrimary) && (hasLocalImage || isPrimaryRemoteOrUpload);

    if (primaryReady) {
      list.push({ type: "image", src: cleanPrimary, isPrimary: true });
    } else if (list.length === 0) {
      // Fallback placeholder slide (HardwareVisual SVG)
      list.push({ type: "image", src: cleanPrimary, isPrimary: true });
    }

    for (const url of product.galleryImages ?? []) {
      const trimmed = url.trim();
      if (trimmed && trimmed !== cleanPrimary) {
        list.push({ type: "image", src: trimmed, isPrimary: false });
      }
    }
    return list;
  }, [product, hasLocalImage]);

  useEffect(() => {
    setActiveSlideIdx(0);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowRight" && mediaSlides.length > 1) {
        setActiveSlideIdx((prev) => (prev + 1) % mediaSlides.length);
      } else if (event.key === "ArrowLeft" && mediaSlides.length > 1) {
        setActiveSlideIdx(
          (prev) => (prev - 1 + mediaSlides.length) % mediaSlides.length
        );
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [product, onClose, mediaSlides.length]);

  const matchingDrivers = useMemo(() => {
    if (!product) return [];
    return drivers.filter((entry) => entry.productIds.includes(product.id));
  }, [product, drivers]);

  const outOfStock = product ? isProductOutOfStock(product) : false;
  const shopeeUrl = getEffectiveChannelUrl(
    product?.shopeeUrl,
    settings.shopeeUrl
  );
  const zaloUrl = getEffectiveChannelUrl(product?.zaloUrl, settings.zaloUrl);
  const tiktokUrl = getEffectiveChannelUrl(
    product?.tiktokUrl,
    settings.tiktokUrl
  );
  const discountPct = product
    ? computeDiscountPercent(product.priceDisplay, product.originalPriceDisplay)
    : null;

  const activeSlide =
    mediaSlides[Math.min(activeSlideIdx, Math.max(0, mediaSlides.length - 1))];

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
            className="relative w-full max-w-[880px] rounded-3xl bg-[#161617] border border-steel p-24 sm:p-32 my-auto"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng cửa sổ xem nhanh"
              className="absolute top-20 right-20 z-10 inline-flex h-[36px] w-[36px] items-center justify-center rounded-full-5 bg-obsidian border border-steel text-ash transition-colors hover:border-slate hover:text-porcelain cursor-pointer"
            >
              <X className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-24 sm:gap-32 items-start">
              {/* Left: Media Frame + Multi-Image Thumbnail Strip */}
              <div className="md:col-span-6 flex flex-col gap-12">
                <div className="relative">
                  {activeSlide?.type === "3d" ? (
                    <div className="aspect-[16/10] min-h-[240px] md:min-h-0 md:aspect-[4/3] w-full overflow-hidden rounded-3xl bg-[#000000] border border-steel">
                      <AtkRs7Air360Viewer compact />
                    </div>
                  ) : (
                    <div className="aspect-[4/3] w-full overflow-hidden rounded-3xl bg-obsidian border border-steel p-16">
                      <HardwareVisual
                        name={product.name}
                        image={activeSlide?.src ?? product.image}
                        hasLocalImage={
                          activeSlide?.isPrimary ? hasLocalImage : true
                        }
                        silhouette={product.silhouette}
                        variant="modal"
                      />
                    </div>
                  )}

                  {mediaSlides.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveSlideIdx(
                            (prev) =>
                              (prev - 1 + mediaSlides.length) %
                              mediaSlides.length
                          )
                        }
                        aria-label="Ảnh trước"
                        className="absolute left-10 top-1/2 -translate-y-1/2 z-10 inline-flex h-[32px] w-[32px] items-center justify-center rounded-full-5 bg-black/75 border border-white/15 text-porcelain hover:bg-black cursor-pointer"
                      >
                        <ChevronLeft className="h-[16px] w-[16px]" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveSlideIdx(
                            (prev) => (prev + 1) % mediaSlides.length
                          )
                        }
                        aria-label="Ảnh tiếp theo"
                        className="absolute right-10 top-1/2 -translate-y-1/2 z-10 inline-flex h-[32px] w-[32px] items-center justify-center rounded-full-5 bg-black/75 border border-white/15 text-porcelain hover:bg-black cursor-pointer"
                      >
                        <ChevronRight className="h-[16px] w-[16px]" />
                      </button>
                    </>
                  )}
                </div>

                {/* Thumbnail Strip when > 1 media item */}
                {mediaSlides.length > 1 && (
                  <div className="flex items-center gap-8 overflow-x-auto no-scrollbar pb-[2px]">
                    {mediaSlides.map((slide, idx) => {
                      const isSelected = idx === activeSlideIdx;
                      return (
                        <button
                          key={slide.type === "3d" ? "thumb-3d" : `thumb-${slide.src}-${idx}`}
                          type="button"
                          onClick={() => setActiveSlideIdx(idx)}
                          className={`relative h-[54px] w-[72px] shrink-0 overflow-hidden rounded-lg border transition-all cursor-pointer bg-obsidian ${
                            isSelected
                              ? "border-apple-blue ring-1 ring-apple-blue"
                              : "border-steel opacity-70 hover:opacity-100"
                          }`}
                        >
                          {slide.type === "3d" ? (
                            <div className="flex h-full w-full flex-col items-center justify-center gap-[2px] text-[10px] font-semibold text-teal-300">
                              <Box className="h-[15px] w-[15px]" />
                              <span>360°</span>
                            </div>
                          ) : (
                            <Image
                              src={slide.src}
                              alt={`${product.name} ảnh ${idx + 1}`}
                              fill
                              unoptimized={
                                slide.src.startsWith("/uploads/") ||
                                slide.src.startsWith("http")
                              }
                              className="object-cover"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right: Product Info & Direct Channel Actions */}
              <div className="md:col-span-6 flex flex-col">
                {/* Status Label + Stock Badge */}
                <div className="flex flex-wrap items-center gap-8 pr-32">
                  <p
                    className={`text-utility-nav font-semibold leading-[16px] tracking-utility-nav uppercase ${
                      product.statusTone === "copper"
                        ? "text-copper-new"
                        : "text-ash"
                    }`}
                  >
                    {product.statusLabel || product.categoryLabel}
                  </p>
                  <StockStatusBadge
                    product={product}
                    showStockCount={settings.showStockCount}
                    size="md"
                  />
                </div>

                {/* Product Name */}
                <h3
                  id="quick-view-title"
                  className="rgb-text-flow mt-8 font-sf-pro-display text-[28px] sm:text-hero-product-name font-semibold leading-hero-product-name tracking-hero-product-name pr-24"
                >
                  {product.name}
                </h3>

                {/* Dark Pricing Capsule with Optional Strikethrough Original Price */}
                <div className="mt-14 inline-flex flex-wrap w-fit items-center gap-10 rounded-3xl-3 bg-[rgba(66,66,69,0.72)] px-16 py-8">
                  <span className="text-body-strong font-semibold text-porcelain tabular-price">
                    {product.priceDisplay}
                  </span>
                  {product.originalPriceDisplay && (
                    <span className="text-utility-nav text-ash line-through tabular-price">
                      {product.originalPriceDisplay}
                    </span>
                  )}
                  {discountPct !== null && (
                    <span className="rounded-full-5 bg-rose-500/25 border border-rose-400/45 px-8 py-[2px] text-[11px] font-semibold text-rose-300">
                      Tiết kiệm {discountPct}%
                    </span>
                  )}
                </div>

                {/* Description */}
                {product.modalDescription && (
                  <p className="mt-16 text-body font-normal leading-[1.55] tracking-body text-ash">
                    {product.modalDescription}
                  </p>
                )}

                {/* Highlights */}
                {product.highlights.length > 0 && (
                  <ul className="mt-16 flex flex-col gap-8 border-t border-steel pt-16">
                    {product.highlights.map((item, idx) => (
                      <li
                        key={`${item}-${idx}`}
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
                )}

                {/* Matching Driver Links */}
                {matchingDrivers.length > 0 && (
                  <div className="mt-16 rounded-2xl bg-obsidian border border-steel p-14">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.03em] text-ash">
                      Driver &amp; Phần mềm tương thích
                    </p>
                    <div className="mt-8 flex flex-col gap-8">
                      {matchingDrivers.map((drv) => (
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
                            <span>{drv.primaryAction.label}</span>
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
                                <span>{drv.secondaryAction.label}</span>
                              </a>
                            )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Direct Channel Buttons: Shopee, Zalo, TikTok */}
                <div className="mt-24 flex flex-col gap-10">
                  <div className="flex flex-wrap items-center gap-10">
                    {outOfStock ? (
                      <a
                        href={zaloUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() =>
                          trackChannelClick({
                            productId: product.id,
                            productName: product.name,
                            channel: "zalo",
                            source: "quick-view-out-of-stock",
                          })
                        }
                        className="rgb-hover-cta inline-flex flex-1 items-center justify-center rounded-full-2 bg-amber-600 px-20 py-10 text-body font-medium leading-[20px] tracking-utility-nav text-white hover:bg-amber-500 whitespace-nowrap"
                      >
                        Đặt trước / Tư vấn Zalo
                      </a>
                    ) : (
                      <>
                        <a
                          href={shopeeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            trackChannelClick({
                              productId: product.id,
                              productName: product.name,
                              channel: "shopee",
                              source: "quick-view",
                            })
                          }
                          className="rgb-hover-cta inline-flex flex-1 items-center justify-center rounded-full-2 bg-apple-blue px-20 py-10 text-body font-medium leading-[20px] tracking-utility-nav text-white hover:bg-[#0077ed] whitespace-nowrap"
                        >
                          Mua trên Shopee
                        </a>

                        <a
                          href={zaloUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            trackChannelClick({
                              productId: product.id,
                              productName: product.name,
                              channel: "zalo",
                              source: "quick-view",
                            })
                          }
                          className="rgb-hover-pill inline-flex flex-1 items-center justify-center rounded-full-5 border border-slate bg-transparent px-16 py-10 text-body font-normal leading-[20px] tracking-utility-nav text-porcelain whitespace-nowrap"
                        >
                          Tư vấn qua Zalo
                        </a>
                      </>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-4">
                    <a
                      href={tiktokUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackChannelClick({
                          productId: product.id,
                          productName: product.name,
                          channel: "tiktok",
                          source: "quick-view",
                        })
                      }
                      className="inline-flex items-center gap-4 text-body font-normal text-electric-link hover:underline"
                    >
                      <span>Xem trên TikTok</span>
                      <ChevronRight className="h-[15px] w-[15px]" strokeWidth={1.5} />
                    </a>
                    <span className="text-utility-nav text-ash tabular-spec">
                      Hotline: {settings.hotlineDisplay}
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
