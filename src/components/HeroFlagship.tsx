"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Eye, MoveHorizontal } from "lucide-react";
import { trackChannelClick } from "@/lib/tracking";
import {
  computeDiscountPercent,
  getEffectiveChannelUrl,
  isProductOutOfStock,
  type ProductRecord,
  type SiteSettingsRecord,
} from "@/lib/types";
import { AtkRs7Air360Viewer } from "./AtkRs7Air360Viewer";
import { HardwareVisual } from "./HardwareVisual";
import { StockStatusBadge } from "./StockStatusBadge";
import { APPLE_EASE } from "./motion";

interface HeroFlagshipProps {
  settings: SiteSettingsRecord;
  flagshipProduct: ProductRecord | null;
  hasLocalImage: boolean;
  onInspectFlagship: (product: ProductRecord) => void;
}

export function HeroFlagship({
  settings,
  flagshipProduct,
  hasLocalImage,
  onInspectFlagship,
}: HeroFlagshipProps) {
  const heroRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const stageRotateX = useTransform(scrollYProgress, [0, 1], [0, 8]);
  const stageScale = useTransform(scrollYProgress, [0, 1], [1, 0.95]);
  const stageY = useTransform(scrollYProgress, [0, 1], [0, 22]);

  const isAtkRs7Air = flagshipProduct?.id === "atk-rs7-air";
  const outOfStock = flagshipProduct ? isProductOutOfStock(flagshipProduct) : false;
  const shopeeUrl = getEffectiveChannelUrl(
    flagshipProduct?.shopeeUrl,
    settings.shopeeUrl
  );
  const tiktokUrl = getEffectiveChannelUrl(
    flagshipProduct?.tiktokUrl,
    settings.tiktokUrl
  );
  const zaloUrl = getEffectiveChannelUrl(
    flagshipProduct?.zaloUrl,
    settings.zaloUrl
  );
  const discountPct = flagshipProduct
    ? computeDiscountPercent(
        flagshipProduct.priceDisplay,
        flagshipProduct.originalPriceDisplay
      )
    : null;

  const displayPriceText =
    settings.heroPriceLabel?.trim() ||
    (flagshipProduct ? `Giá tham khảo: ${flagshipProduct.priceDisplay}` : "");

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
            {settings.heroStatement}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.08, ease: APPLE_EASE }}
            className="galaxy-text-shadow mt-14 max-w-[660px] text-[15px] sm:text-[18px] font-normal leading-[1.47] tracking-[-0.2px] text-porcelain/95"
          >
            {settings.heroSubtitle}
          </motion.p>
        </div>

        {/* Interactive Flagship Stage (3D 360° for ATK RS7 Air, HD Visual for any other product) */}
        {flagshipProduct && (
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
                {isAtkRs7Air ? (
                  <AtkRs7Air360Viewer
                    onInspectDetails={() => onInspectFlagship(flagshipProduct)}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => onInspectFlagship(flagshipProduct)}
                    className="group relative h-full w-full cursor-pointer"
                    aria-label={`Xem chi tiết ${flagshipProduct.name}`}
                  >
                    <HardwareVisual
                      name={flagshipProduct.name}
                      image={flagshipProduct.image}
                      hasLocalImage={hasLocalImage}
                      silhouette={flagshipProduct.silhouette}
                      variant="hero"
                      priority
                    />
                    <span className="absolute bottom-16 right-16 inline-flex items-center gap-6 rounded-full-5 bg-obsidian/85 border border-steel px-14 py-7 text-utility-nav font-medium text-porcelain backdrop-blur-md transition-colors group-hover:border-electric-link">
                      <Eye className="h-[14px] w-[14px]" strokeWidth={1.6} />
                      <span>Xem chi tiết {flagshipProduct.name}</span>
                    </span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* Caption bar */}
        {flagshipProduct && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.22, ease: APPLE_EASE }}
            className="mt-14 flex flex-wrap items-center justify-center gap-10"
          >
            {isAtkRs7Air && (
              <p className="inline-flex items-center justify-center gap-8 rounded-full-5 bg-obsidian/85 border border-teal-400/30 backdrop-blur-md px-16 py-[6px] text-[12px] sm:text-[13px] font-medium text-porcelain">
                <MoveHorizontal
                  className="h-[15px] w-[15px] shrink-0 text-[#2dd4bf]"
                  strokeWidth={1.9}
                />
                <span className="hidden sm:inline">
                  Kéo chuột qua lại để xoay sản phẩm 360° trực tiếp
                </span>
                <span className="sm:hidden">Vuốt ngang để xoay 360°</span>
              </p>
            )}
            <StockStatusBadge
              product={flagshipProduct}
              showStockCount={settings.showStockCount}
              size="md"
            />
          </motion.div>
        )}

        {/* Lower-Edge CTA Cluster */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.28, ease: APPLE_EASE }}
          className="mt-20 flex flex-wrap items-center justify-center gap-12"
        >
          {displayPriceText && (
            <div className="inline-flex flex-wrap items-center justify-center gap-8 rounded-3xl-3 bg-[#1c1c1f]/88 backdrop-blur-md border border-white/15 px-20 py-10 text-body font-medium leading-[20px] tracking-body text-porcelain tabular-price">
              <span>{displayPriceText}</span>
              {flagshipProduct?.originalPriceDisplay && (
                <span className="text-utility-nav text-ash line-through">
                  {flagshipProduct.originalPriceDisplay}
                </span>
              )}
              {discountPct !== null && (
                <span className="rounded-full-5 bg-rose-500/20 border border-rose-400/40 px-8 py-[1px] text-[11px] font-semibold text-rose-300">
                  -{discountPct}%
                </span>
              )}
            </div>
          )}

          {outOfStock ? (
            <a
              href={zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackChannelClick({
                  productId: flagshipProduct?.id,
                  productName: flagshipProduct?.name,
                  channel: "zalo",
                  source: "hero-out-of-stock",
                })
              }
              className="rgb-hover-cta inline-flex items-center justify-center rounded-full-2 bg-amber-600 px-24 py-10 text-body font-medium leading-[20px] tracking-utility-nav text-white transition-colors duration-200 hover:bg-amber-500"
            >
              Đặt trước / Tư vấn Zalo
            </a>
          ) : (
            <a
              href={shopeeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackChannelClick({
                  productId: flagshipProduct?.id,
                  productName: flagshipProduct?.name,
                  channel: "shopee",
                  source: "hero",
                })
              }
              className="rgb-hover-cta inline-flex items-center justify-center rounded-full-2 bg-apple-blue px-24 py-10 text-body font-medium leading-[20px] tracking-utility-nav text-white transition-colors duration-200 hover:bg-[#0077ed]"
            >
              Mua trên Shopee
            </a>
          )}

          <a
            href={tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackChannelClick({
                productId: flagshipProduct?.id,
                productName: flagshipProduct?.name,
                channel: "tiktok",
                source: "hero",
              })
            }
            className="rgb-hover-pill inline-flex items-center justify-center rounded-full-5 border border-slate bg-obsidian/78 backdrop-blur-md px-20 py-10 text-body font-normal leading-[20px] tracking-utility-nav text-porcelain transition-colors duration-200 hover:bg-obsidian/92"
          >
            Tư vấn TikTok Shop
          </a>

          {!outOfStock && (
            <a
              href={zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackChannelClick({
                  productId: flagshipProduct?.id,
                  productName: flagshipProduct?.name,
                  channel: "zalo",
                  source: "hero",
                })
              }
              className="rgb-hover-pill inline-flex items-center justify-center rounded-full-5 border border-slate bg-obsidian/78 backdrop-blur-md px-20 py-10 text-body font-normal leading-[20px] tracking-utility-nav text-porcelain transition-colors duration-200 hover:bg-obsidian/92"
            >
              Tư vấn qua Zalo
            </a>
          )}
        </motion.div>
      </div>
    </section>
  );
}
