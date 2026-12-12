"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, Volume2, VolumeX } from "lucide-react";
import { trackChannelClick } from "@/lib/tracking";
import type { ClickChannel, SiteSettingsRecord } from "@/lib/types";
import { TiltCard } from "./TiltCard";
import { APPLE_EASE, REVEAL_TRANSITION, VIEWPORT_ONCE } from "./motion";

interface FeaturedVideoSectionProps {
  settings: SiteSettingsRecord;
}

function detectClickChannel(url: string): ClickChannel | null {
  const lower = url.toLowerCase();
  if (lower.includes("shopee") || lower.includes("shope.ee")) return "shopee";
  if (lower.includes("tiktok")) return "tiktok";
  if (lower.includes("zalo.me")) return "zalo";
  if (lower.includes("facebook") || lower.includes("fb.com")) return "facebook";
  return null;
}

export function FeaturedVideoSection({ settings }: FeaturedVideoSectionProps) {
  const videoUrl = (settings.videoSectionUrl || "").trim();
  const isVisible = settings.videoSectionVisible !== false && Boolean(videoUrl);

  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isVisible) return;

    video.defaultMuted = true;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    setIsMuted(true);

    const tryPlay = () => {
      if (!video) return;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // Ensure silent fallback if browser rejects unmuted playback
          video.muted = true;
          video.play().catch(() => {});
        });
      }
    };

    tryPlay();

    const handleCanPlay = () => tryPlay();
    const handleVisibility = () => {
      if (!document.hidden) {
        tryPlay();
      }
    };

    video.addEventListener("canplay", handleCanPlay);
    document.addEventListener("visibilitychange", handleVisibility);

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              if (entries.some((entry) => entry.isIntersecting)) {
                tryPlay();
              }
            },
            { threshold: 0.1 }
          )
        : null;

    if (observer) observer.observe(video);

    return () => {
      video.removeEventListener("canplay", handleCanPlay);
      document.removeEventListener("visibilitychange", handleVisibility);
      observer?.disconnect();
    };
  }, [videoUrl, isVisible]);

  if (!isVisible) return null;

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (video.paused) {
      video.play().catch(() => {});
    }
  };

  const kicker = (settings.videoSectionKicker || "").trim();
  const title = (settings.videoSectionTitle || "").trim();
  const paragraphs = (settings.videoSectionDescription || "")
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
  const highlights = (settings.videoSectionHighlights || [])
    .map((item) => item.trim())
    .filter(Boolean);
  const ctaLabel = (settings.videoSectionCtaLabel || "").trim();
  const ctaUrl = (settings.videoSectionCtaUrl || "").trim() || "#san-pham";
  const isExternalCta = /^https?:\/\//i.test(ctaUrl);

  return (
    <section
      id="video-gioi-thieu"
      aria-label={title || "Video giới thiệu"}
      className="relative w-full bg-transparent py-[64px] sm:py-[92px] overflow-hidden"
    >
      <div className="mx-auto max-w-[1200px] px-16 sm:px-24">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,1fr)] gap-28 lg:gap-[44px] items-center">
          {/* Left Column: Auto-Playing Looping Video inside Obsidian + RGB Rim Frame */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.72, ease: APPLE_EASE }}
            className="relative min-w-0"
          >
            {/* Subtle Holographic Under-Glow matching Hero Flagship */}
            <div
              aria-hidden="true"
              className="hero-holo-glow pointer-events-none absolute -bottom-[22px] left-1/2 h-[46px] w-[80%] rounded-full blur-[26px]"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(45, 212, 191, 0.38) 0%, rgba(56, 189, 248, 0.24) 44%, rgba(139, 92, 246, 0.18) 72%, transparent 100%)",
              }}
            />

            <TiltCard
              maxTilt={3.2}
              glare={false}
              className="rgb-video-frame group rounded-[30px] bg-obsidian/92 p-[7px] sm:p-[9px] backdrop-blur-xl border border-steel/75"
            >
              {/* Soft Ambient RGB Wash inside the Bezel */}
              <div
                aria-hidden="true"
                className="rgb-stage-ambient pointer-events-none absolute inset-0 rounded-[inherit] opacity-35 transition-opacity duration-500 group-hover:opacity-80"
              />

              {/* Inner Precision Video Viewport */}
              <div className="relative aspect-video w-full overflow-hidden rounded-[22px] bg-[#000000] ring-1 ring-white/10">
                {/* Delicate Top Glass Specular Rim */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-[10%] top-0 z-10 h-[1px] bg-gradient-to-r from-transparent via-white/35 to-transparent"
                />

                <video
                  ref={videoRef}
                  key={videoUrl}
                  src={videoUrl}
                  autoPlay
                  loop
                  muted={isMuted}
                  playsInline
                  preload="auto"
                  controls={false}
                  disablePictureInPicture
                  controlsList="nodownload noplaybackrate noremoteplayback nofullscreen"
                  className="h-full w-full object-cover pointer-events-none select-none"
                />

                {/* Soft Edge Feathering into Obsidian Bezel */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] shadow-[inset_0_0_28px_rgba(0,0,0,0.42)]"
                />

                {/* Discreet Corner Mute/Unmute Toggle (Video always autoplays & loops silently by default) */}
                <div className="absolute bottom-12 right-12 z-20">
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? "Bật âm thanh video" : "Tắt âm thanh video"}
                    title={isMuted ? "Bật âm thanh" : "Tắt âm thanh"}
                    className="rgb-hover-pill inline-flex h-[34px] w-[34px] items-center justify-center rounded-full-5 bg-obsidian/70 backdrop-blur-md border border-white/15 text-porcelain/75 opacity-65 transition-all hover:opacity-100 hover:bg-obsidian/92 hover:text-white cursor-pointer"
                  >
                    {isMuted ? (
                      <VolumeX className="h-[15px] w-[15px]" strokeWidth={1.75} />
                    ) : (
                      <Volume2 className="h-[15px] w-[15px] text-[#38f2ff]" strokeWidth={1.75} />
                    )}
                  </button>
                </div>
              </div>
            </TiltCard>
          </motion.div>

          {/* Right Column: Editorial Introduction Copy */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ ...REVEAL_TRANSITION, delay: 0.08 }}
            className="galaxy-header-scrim min-w-0"
          >
            {kicker && (
              <div className="inline-flex items-center gap-8">
                <span
                  aria-hidden="true"
                  className="h-[6px] w-[6px] rounded-full bg-copper-new shadow-[0_0_10px_rgba(230,122,53,0.9)]"
                />
                <p className="galaxy-text-shadow text-utility-nav font-semibold leading-[16px] tracking-[0.08em] text-copper-new uppercase">
                  {kicker}
                </p>
              </div>
            )}

            {title && (
              <h2 className="rgb-text-flow mt-10 font-sf-pro-display text-[30px] sm:text-[38px] lg:text-[42px] font-semibold leading-[1.12] tracking-[-0.35px]">
                {title}
              </h2>
            )}

            {paragraphs.length > 0 && (
              <div className="mt-16 space-y-12">
                {paragraphs.map((para, idx) => (
                  <p
                    key={idx}
                    className="galaxy-text-shadow text-[15px] sm:text-[16px] font-normal leading-[1.6] tracking-body text-porcelain/85"
                  >
                    {para}
                  </p>
                ))}
              </div>
            )}

            {highlights.length > 0 && (
              <ul className="mt-20 space-y-10">
                {highlights.map((item, idx) => (
                  <li
                    key={`${idx}-${item}`}
                    className="flex items-start gap-10 rounded-2xl bg-obsidian/72 backdrop-blur-md border border-steel/70 px-14 py-10"
                  >
                    <span className="mt-[2px] inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#0071e3]/20 border border-[#2997ff]/45 text-[#2997ff]">
                      <Check className="h-[11px] w-[11px]" strokeWidth={2.4} />
                    </span>
                    <span className="text-body font-normal leading-[1.45] tracking-body text-porcelain/92">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {ctaLabel && (
              <div className="mt-24 flex flex-wrap items-center gap-12">
                <a
                  href={ctaUrl}
                  target={isExternalCta ? "_blank" : undefined}
                  rel={isExternalCta ? "noopener noreferrer" : undefined}
                  onClick={() => {
                    const ch = detectClickChannel(ctaUrl);
                    if (ch) {
                      trackChannelClick({
                        channel: ch,
                        source: "video-showcase",
                      });
                    }
                  }}
                  className="rgb-hover-cta inline-flex items-center justify-center gap-8 rounded-full-2 bg-apple-blue px-24 py-10 text-body font-medium leading-[20px] tracking-utility-nav text-white hover:bg-[#0077ed]"
                >
                  <span>{ctaLabel}</span>
                  <ArrowRight className="h-[15px] w-[15px]" strokeWidth={1.85} />
                </a>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
