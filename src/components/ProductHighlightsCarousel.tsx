"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { HIGHLIGHT_SLIDES, PRODUCTS, type Product } from "@/data/products";
import { getUiCopy, HIGHLIGHT_EN } from "@/data/translations";
import { HardwareVisual } from "./HardwareVisual";
import { APPLE_EASE, REVEAL_TRANSITION, VIEWPORT_ONCE } from "./motion";

interface ProductHighlightsCarouselProps {
  imageAvailability: Record<string, boolean>;
  isModalOpen: boolean;
  onQuickView: (product: Product) => void;
}

interface ResolvedHighlightSlide {
  product: Product;
  eyebrow: string;
  description: string;
}

const AUTOPLAY_DURATION_MS = 2500;

export function ProductHighlightsCarousel({
  imageAvailability,
  isModalOpen,
  onQuickView,
}: ProductHighlightsCarouselProps) {
  const { lang } = useLanguage();
  const copy = getUiCopy(lang).highlights;

  const slides = useMemo<ResolvedHighlightSlide[]>(() => {
    const map = new Map(PRODUCTS.map((p) => [p.id, p]));
    return HIGHLIGHT_SLIDES.flatMap((cfg) => {
      const product = map.get(cfg.productId);
      if (!product) return [];
      const enOverride = lang === "en" ? HIGHLIGHT_EN[cfg.productId] : undefined;
      return [
        {
          product,
          eyebrow: enOverride?.eyebrow ?? cfg.eyebrow,
          description: enOverride?.description ?? cfg.description,
        },
      ];
    });
  }, [lang]);

  const total = slides.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [stepPx, setStepPx] = useState<number>(0);

  const sectionRef = useRef<HTMLElement>(null);
  const firstSlideRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const elapsedRef = useRef(0);

  // Pause only when browser tab is backgrounded to avoid runaway timers
  useEffect(() => {
    const handleVisibility = () => {
      setIsTabHidden(document.hidden);
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  // Include 1 wrap-around peek slide at both ends so previous & next slides visibly peek at every index
  const trackSlides = useMemo(() => {
    if (total === 0) return [];
    const lastSlide = slides[total - 1];
    const firstSlide = slides[0];
    return [
      { ...lastSlide, realIndex: total - 1, trackKey: `peek-start-${lastSlide.product.id}`, isPeekClone: true },
      ...slides.map((s, idx) => ({
        ...s,
        realIndex: idx,
        trackKey: `slide-${s.product.id}`,
        isPeekClone: false,
      })),
      { ...firstSlide, realIndex: 0, trackKey: `peek-end-${firstSlide.product.id}`, isPeekClone: true },
    ];
  }, [slides, total]);

  // Measure exact slide width + gap via ResizeObserver for silky drag/spring math with zero layout shift
  useEffect(() => {
    const measure = () => {
      const slideEl = firstSlideRef.current;
      const trackEl = trackRef.current;
      if (!slideEl || !trackEl) return;
      const slideWidth = slideEl.getBoundingClientRect().width;
      const computedGap = parseFloat(window.getComputedStyle(trackEl).columnGap || "24");
      if (slideWidth > 0) {
        setStepPx(slideWidth + (Number.isFinite(computedGap) ? computedGap : 24));
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (firstSlideRef.current) ro.observe(firstSlideRef.current);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", measure, { passive: true });

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const resetProgressBar = useCallback(() => {
    elapsedRef.current = 0;
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = "scaleX(0)";
    }
  }, []);

  const goToSlide = useCallback(
    (index: number) => {
      const normalized = ((index % total) + total) % total;
      resetProgressBar();
      setActiveIndex(normalized);
    },
    [total, resetProgressBar]
  );

  const goNext = useCallback(() => {
    resetProgressBar();
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total, resetProgressBar]);

  const goPrev = useCallback(() => {
    resetProgressBar();
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total, resetProgressBar]);

  // Keyboard ArrowLeft / ArrowRight navigation when no input/modal is active
  useEffect(() => {
    if (isModalOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen, goNext, goPrev]);

  const isAutoplayPaused =
    isUserPaused || isDragging || isModalOpen || isTabHidden;

  // Smooth rAF progress bar synced 1:1 with 5-second auto-play (freezes & resumes cleanly at exact %)
  useEffect(() => {
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${Math.min(
        elapsedRef.current / AUTOPLAY_DURATION_MS,
        1
      )})`;
    }

    if (isAutoplayPaused || total <= 1) {
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(now - lastTime, 100);
      lastTime = now;
      elapsedRef.current += dt;

      const ratio = Math.min(elapsedRef.current / AUTOPLAY_DURATION_MS, 1);
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio})`;
      }

      if (elapsedRef.current >= AUTOPLAY_DURATION_MS) {
        elapsedRef.current = 0;
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = "scaleX(0)";
        }
        setActiveIndex((prev) => (prev + 1) % total);
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [activeIndex, isAutoplayPaused, total]);

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    setIsDragging(false);
    const swipeThreshold = 55;
    const velocityThreshold = 320;

    if (
      info.offset.x < -swipeThreshold ||
      info.velocity.x < -velocityThreshold
    ) {
      goNext();
    } else if (
      info.offset.x > swipeThreshold ||
      info.velocity.x > velocityThreshold
    ) {
      goPrev();
    }
  };

  if (total === 0) return null;

  // CSS margin baseline centers slide index 0 (track child 1) at x = 0 with zero SSR/mount shift
  const targetX = -activeIndex * stepPx;

  return (
    <section
      ref={sectionRef}
      id="diem-noi-bat"
      aria-label={copy.sectionAria}
      className="relative w-full bg-black/48 backdrop-blur-[3px] border-y border-steel/45 py-[56px] sm:py-[68px] overflow-hidden"
    >
      {/* Section Header */}
      <div className="mx-auto max-w-[1200px] px-16 sm:px-24 mb-24 sm:mb-28">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={REVEAL_TRANSITION}
          className="galaxy-header-scrim flex flex-col sm:flex-row sm:items-end sm:justify-between gap-12"
        >
          <h2 className="galaxy-text-shadow font-sf-pro-display text-[32px] sm:text-[48px] font-semibold leading-[1.08] tracking-[-0.24px] text-porcelain">
            {copy.title}
          </h2>
          <p className="galaxy-text-shadow text-body text-porcelain/80 tabular-spec">
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(total).padStart(2, "0")} · {slides[activeIndex].product.name}
          </p>
        </motion.div>
      </div>

      {/* Peeking Carousel Track — sized compactly so header + full card + controls fit cleanly in viewport */}
      <div className="relative w-full overflow-x-clip [--hl-slide-w:calc(100%-32px)] [--hl-gap:16px] sm:[--hl-slide-w:min(80vw,940px)] sm:[--hl-gap:24px]">
        <motion.div
          ref={trackRef}
          drag={stepPx > 0 ? "x" : false}
          dragDirectionLock
          dragElastic={0.14}
          dragConstraints={
            stepPx > 0
              ? {
                  left: -(total - 0.65) * stepPx,
                  right: 0.35 * stepPx,
                }
              : undefined
          }
          onDragStart={() => setIsDragging(true)}
          onDragEnd={handleDragEnd}
          onPointerUp={() => setIsDragging(false)}
          onPointerCancel={() => setIsDragging(false)}
          animate={{ x: targetX }}
          transition={{ duration: 0.68, ease: APPLE_EASE }}
          className="flex w-full items-stretch gap-[var(--hl-gap)] ml-[calc(50%-var(--hl-slide-w)*1.5-var(--hl-gap))] cursor-grab active:cursor-grabbing select-none"
        >
          {trackSlides.map((slide, trackIdx) => {
            const isActive = !slide.isPeekClone && slide.realIndex === activeIndex;

            return (
              <div
                key={slide.trackKey}
                ref={trackIdx === 0 ? firstSlideRef : undefined}
                onClick={() => {
                  if (!isActive) {
                    goToSlide(slide.realIndex);
                  }
                }}
                aria-hidden={!isActive}
                className={`relative shrink-0 w-[var(--hl-slide-w)] rounded-3xl bg-obsidian/90 backdrop-blur-xl border border-steel px-20 py-20 sm:px-36 sm:py-28 transition-opacity duration-500 ${
                  isActive
                    ? "rgb-hover-card group opacity-100"
                    : "opacity-45 hover:opacity-65 cursor-pointer"
                }`}
              >
                <div className="flex h-full flex-col items-center justify-between text-center">
                  {/* Top-Center Copy Block */}
                  <motion.div
                    animate={
                      isActive
                        ? { opacity: 1, y: 0 }
                        : { opacity: 0.65, y: 6 }
                    }
                    transition={{ duration: 0.55, ease: APPLE_EASE }}
                    className="max-w-[680px] mx-auto"
                  >
                    <p className="text-utility-nav font-semibold leading-[16px] tracking-utility-nav text-copper-new uppercase">
                      {slide.eyebrow}
                    </p>

                    <h3 className="mt-8 font-sf-pro-display text-[24px] sm:text-[32px] font-semibold leading-[1.15] tracking-[-0.2px] text-porcelain">
                      {slide.product.name}
                    </h3>

                    <p className="mt-8 max-w-2xl mx-auto text-[14px] sm:text-[15px] font-normal leading-[1.45] tracking-body text-[#bcbcc6]">
                      {slide.description}
                    </p>
                  </motion.div>

                  {/* Center/Lower Product Visual Stage — compact card height with large inner product framing */}
                  <motion.div
                    animate={
                      isActive
                        ? { opacity: 1, scale: 1 }
                        : { opacity: 0.55, scale: 0.94 }
                    }
                    transition={{ duration: 0.65, ease: APPLE_EASE }}
                    className="relative my-14 sm:my-18 w-full max-w-[740px] h-[210px] sm:h-[280px] lg:h-[300px] overflow-hidden rounded-3xl bg-obsidian"
                  >
                    <div
                      aria-hidden="true"
                      className="rgb-stage-ambient pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    />
                    <div
                      className={`relative z-0 flex h-full w-full items-center justify-center ${
                        imageAvailability[slide.product.id] ? "p-0" : "p-4 sm:p-6"
                      }`}
                    >
                      <HardwareVisual
                        name={slide.product.name}
                        image={slide.product.image}
                        hasLocalImage={Boolean(
                          imageAvailability[slide.product.id]
                        )}
                        silhouette={slide.product.silhouette}
                        variant="highlight"
                      />
                    </div>
                  </motion.div>

                  {/* Bottom Inline Action Row */}
                  <div className="flex flex-wrap items-center justify-center gap-12 pt-4">
                    <span className="text-body-strong font-semibold text-porcelain tabular-price mr-4">
                      {slide.product.priceDisplay}
                    </span>

                    <a
                      href={slide.product.shopeeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      tabIndex={isActive ? 0 : -1}
                      className="rgb-hover-cta inline-flex items-center justify-center rounded-full-2 bg-apple-blue px-16 py-7 text-utility-nav font-medium leading-[16px] tracking-utility-nav text-white hover:bg-[#0077ed]"
                    >
                      {copy.buyOnShopee}
                    </a>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuickView(slide.product);
                      }}
                      tabIndex={isActive ? 0 : -1}
                      className="rgb-hover-pill inline-flex items-center justify-center rounded-full-5 border border-slate bg-obsidian/75 backdrop-blur-md px-16 py-7 text-utility-nav font-normal leading-[16px] tracking-utility-nav text-porcelain cursor-pointer hover:bg-obsidian/90"
                    >
                      {copy.quickView}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </motion.div>
      </div>

      {/* Bottom Apple-Style Dark Glass Control Bar */}
      <div className="mt-20 sm:mt-24 flex items-center justify-center gap-8 sm:gap-12 px-16">
        {/* Previous Button (<) */}
        <button
          type="button"
          onClick={goPrev}
          aria-label={copy.prevAria}
          className="rgb-hover-pill inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full-5 bg-[#333336]/75 backdrop-blur-md border border-[#424245] text-porcelain transition-colors hover:bg-[#333336] cursor-pointer"
        >
          <ChevronLeft className="h-[20px] w-[20px]" strokeWidth={1.5} />
        </button>

        {/* Center Pagination Progress Pill */}
        <div
          role="tablist"
          aria-label={copy.tabsAria}
          className="inline-flex items-center gap-8 sm:gap-10 rounded-full-5 bg-[#333336]/75 backdrop-blur-md border border-[#424245] px-14 sm:px-20 py-12"
        >
          {slides.map((slide, idx) => {
            const isDotActive = idx === activeIndex;
            return (
              <button
                key={slide.product.id}
                type="button"
                role="tab"
                aria-selected={isDotActive}
                aria-label={`${copy.viewItemAria} ${slide.product.name}`}
                onClick={() => goToSlide(idx)}
                className={`relative h-[8px] rounded-full-5 overflow-hidden transition-[width,background-color] duration-300 ease-out cursor-pointer ${
                  isDotActive
                    ? "w-[44px] bg-slate/50"
                    : "w-[8px] bg-ash hover:bg-porcelain/80"
                }`}
              >
                {isDotActive && (
                  <span
                    ref={progressBarRef}
                    style={{ transform: "scaleX(0)" }}
                    className="absolute inset-0 origin-left rounded-full-5 bg-porcelain will-change-transform"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Next Button (>) */}
        <button
          type="button"
          onClick={goNext}
          aria-label={copy.nextAria}
          className="rgb-hover-pill inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full-5 bg-[#333336]/75 backdrop-blur-md border border-[#424245] text-porcelain transition-colors hover:bg-[#333336] cursor-pointer"
        >
          <ChevronRight className="h-[20px] w-[20px]" strokeWidth={1.5} />
        </button>

        {/* Play / Pause Circular Button */}
        <button
          type="button"
          onClick={() => setIsUserPaused((prev) => !prev)}
          aria-label={isUserPaused ? copy.resumeAria : copy.pauseAria}
          aria-pressed={isUserPaused}
          className="rgb-hover-pill inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full-5 bg-[#333336]/75 backdrop-blur-md border border-[#424245] text-porcelain transition-colors hover:bg-[#333336] cursor-pointer"
        >
          {isUserPaused ? (
            <Play
              className="h-[17px] w-[17px] translate-x-[1px]"
              strokeWidth={1.5}
              fill="currentColor"
            />
          ) : (
            <Pause
              className="h-[17px] w-[17px]"
              strokeWidth={1.5}
              fill="currentColor"
            />
          )}
        </button>
      </div>
    </section>
  );
}
