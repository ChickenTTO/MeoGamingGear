"use client";

import Image from "next/image";
import brandLogo from "../../public/images/logo.png";
import { motion } from "framer-motion";
import {
  ChevronRight,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  ShoppingBag,
  Video,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  BRAND_INFO,
  STORE_CHANNELS,
  type StoreChannel,
} from "@/data/products";
import { getUiCopy, STORE_CHANNELS_EN } from "@/data/translations";
import { TiltCard } from "./TiltCard";
import { APPLE_EASE, REVEAL_TRANSITION, VIEWPORT_ONCE } from "./motion";

function ChannelIcon({ id }: { id: StoreChannel["id"] }) {
  const cls = "h-[20px] w-[20px] text-porcelain";
  if (id === "shopee") return <ShoppingBag className={cls} strokeWidth={1.5} />;
  if (id === "tiktok") return <Video className={cls} strokeWidth={1.5} />;
  if (id === "facebook") return <Share2 className={cls} strokeWidth={1.5} />;
  return <MessageCircle className={cls} strokeWidth={1.5} />;
}

export function StorefrontAndFooter() {
  const { lang } = useLanguage();
  const copy = getUiCopy(lang).storefront;

  return (
    <div className="w-full bg-transparent">
      {/* Multi-Channel Storefront Hub (#000000 Obsidian band with Carbon #1d1d1f cards) */}
      <section
        id="kenh-mua-hang"
        className="w-full pt-90 pb-[72px] sm:pt-[112px] sm:pb-[96px]"
      >
        <div className="mx-auto max-w-[1200px] px-16 sm:px-24">
          {/* Brand Feature Plinth with logo.png + Slogan */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={REVEAL_TRANSITION}
          >
            <TiltCard
              maxTilt={3.5}
              className="rgb-hover-card group rounded-3xl bg-[#141417]/88 backdrop-blur-xl border border-steel p-24 sm:p-48"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-32 items-center">
                {/* Official Brand Logo (logo.png) inside Obsidian 28px frame */}
                <div className="lg:col-span-5 flex justify-center">
                  <div className="tilt-pop-md rgb-logo-glow relative aspect-square w-full max-w-[260px] sm:max-w-[300px] overflow-hidden rounded-3xl bg-obsidian border border-steel/70 p-16">
                    <Image
                      src={brandLogo}
                      alt={`${BRAND_INFO.name} — ${copy.slogan}`}
                      fill
                      loading="eager"
                      sizes="(max-width: 640px) 260px, 300px"
                      className="object-contain p-12 transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                </div>

                {/* Brand Statement & Direct Actions */}
                <div className="lg:col-span-7 text-center lg:text-left">
                  <p className="text-utility-nav font-semibold leading-[16px] tracking-utility-nav text-copper-new uppercase">
                    {BRAND_INFO.name} · {copy.kickerSuffix}
                  </p>

                  <h2 className="rgb-text-flow mt-12 font-sf-pro-display text-[32px] sm:text-[44px] font-semibold leading-[1.14] tracking-[-0.6px]">
                    {copy.slogan}
                  </h2>

                  <p className="mt-14 text-[16px] sm:text-section-nav font-normal leading-section-nav tracking-[-0.2px] text-[#c4c4ce] max-w-[560px] mx-auto lg:mx-0">
                    {copy.shopIntro}
                  </p>

                  <div className="mt-28 flex flex-wrap items-center justify-center lg:justify-start gap-12">
                    <a
                      href={BRAND_INFO.channels.shopee}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rgb-hover-cta inline-flex items-center justify-center rounded-full-2 bg-apple-blue px-24 py-10 text-body font-medium leading-[20px] tracking-utility-nav text-white hover:bg-[#0077ed]"
                    >
                      {copy.buyOnShopee}
                    </a>

                    <a
                      href={BRAND_INFO.channels.zalo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rgb-hover-pill inline-flex items-center justify-center rounded-full-5 border border-slate bg-obsidian/75 backdrop-blur-md px-20 py-10 text-body font-normal leading-[20px] tracking-utility-nav text-porcelain tabular-spec hover:bg-obsidian/90"
                    >
                      {copy.zaloHotlineLabel}: {BRAND_INFO.hotlineDisplay}
                    </a>
                  </div>
                </div>
              </div>
            </TiltCard>
          </motion.div>

          {/* 4 Sleek Carbon 28px Channel Cards */}
          <div className="mt-24 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-24">
            {STORE_CHANNELS.map((channel, index) => {
              const en =
                lang === "en" ? STORE_CHANNELS_EN[channel.id] : undefined;
              return (
                <motion.div
                  key={channel.id}
                  initial={{ opacity: 0, y: 24, rotateX: 9, scale: 0.97 }}
                  whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                  viewport={VIEWPORT_ONCE}
                  style={{ transformPerspective: 1100 }}
                  transition={{
                    duration: 0.65,
                    delay: index * 0.06,
                    ease: APPLE_EASE,
                  }}
                  className="h-full"
                >
                  <TiltCard
                    maxTilt={7}
                    className="rgb-hover-card group h-full rounded-3xl bg-[#141417]/88 backdrop-blur-xl border border-steel"
                  >
                    <a
                      href={channel.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-full flex-col justify-between rounded-3xl p-24"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-12">
                          <div className="tilt-pop-sm rgb-icon-box inline-flex h-[40px] w-[40px] items-center justify-center rounded-2xl bg-graphite border border-steel">
                            <ChannelIcon id={channel.id} />
                          </div>
                        </div>

                        <p className="mt-20 text-[11px] font-semibold leading-[15px] tracking-[0.02em] text-[#b4b4be] uppercase">
                          {en?.badgeText ?? channel.badgeText}
                        </p>

                        <h3 className="mt-6 font-sf-pro-display text-product-label font-semibold leading-product-label tracking-product-label text-porcelain">
                          {channel.name}
                        </h3>

                        <p className="mt-4 text-body-strong font-medium text-porcelain/90 tabular-spec break-all">
                          {channel.handle}
                        </p>

                        <p className="mt-10 text-body font-normal leading-[1.45] tracking-body text-[#c2c2cc]">
                          {en?.description ?? channel.description}
                        </p>
                      </div>

                      <div className="mt-20 pt-14 border-t border-steel/60">
                        <span className="inline-flex items-center gap-4 text-body font-normal text-electric-link group-hover:underline">
                          <span>{en?.ctaLabel ?? channel.ctaLabel}</span>
                          <ChevronRight
                            className="h-[15px] w-[15px] transition-transform duration-200 group-hover:translate-x-[2px]"
                            strokeWidth={1.5}
                          />
                        </span>
                      </div>
                    </a>
                  </TiltCard>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Clean High-Contrast Frosted Obsidian Footer */}
      <footer
        id="lien-he"
        className="w-full bg-obsidian/90 backdrop-blur-xl border-t border-steel/80 pt-48 pb-[96px] sm:pb-[88px]"
      >
        <div className="mx-auto max-w-[1200px] px-16 sm:px-24">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-32 pb-32 border-b border-steel/70">
            {/* Column 1: Brand */}
            <div className="md:col-span-5">
              <p className="font-sf-pro-display text-[15px] font-semibold tracking-[0.06em] text-porcelain">
                {BRAND_INFO.name}
              </p>
              <p className="rgb-text-flow mt-10 inline-block font-sf-pro-display text-[20px] font-semibold">
                {copy.slogan}
              </p>
              <p className="mt-10 max-w-[380px] text-body font-normal leading-[1.5] text-[#bcbcc6]">
                {copy.footerDescription}
              </p>
            </div>

            {/* Column 2: Contact Info */}
            <div className="md:col-span-4">
              <p className="text-utility-nav font-semibold uppercase tracking-utility-nav text-[#b4b4be]">
                {copy.contactHeading}
              </p>
              <ul className="mt-14 flex flex-col gap-12">
                <li className="flex items-start gap-10 text-body text-porcelain/95">
                  <MapPin
                    className="mt-[2px] h-[16px] w-[16px] shrink-0 text-[#b4b4be]"
                    strokeWidth={1.5}
                  />
                  <span>{BRAND_INFO.address}</span>
                </li>
                <li>
                  <a
                    href={BRAND_INFO.hotlineTel}
                    className="inline-flex items-center gap-10 text-body text-porcelain/95 hover:text-electric-link transition-colors tabular-spec"
                  >
                    <Phone
                      className="h-[16px] w-[16px] shrink-0 text-[#b4b4be]"
                      strokeWidth={1.5}
                    />
                    <span>
                      {copy.hotlinePrefix} {BRAND_INFO.hotlineDisplay}
                    </span>
                  </a>
                </li>
                <li>
                  <a
                    href={BRAND_INFO.emailHref}
                    className="inline-flex items-center gap-10 text-body text-porcelain/95 hover:text-electric-link transition-colors break-all"
                  >
                    <Mail
                      className="h-[16px] w-[16px] shrink-0 text-[#b4b4be]"
                      strokeWidth={1.5}
                    />
                    <span>{BRAND_INFO.email}</span>
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3: Official Links */}
            <div className="md:col-span-3">
              <p className="text-utility-nav font-semibold uppercase tracking-utility-nav text-[#b4b4be]">
                {copy.channelsHeading}
              </p>
              <ul className="mt-14 flex flex-col gap-10">
                {STORE_CHANNELS.map((channel) => (
                  <li key={channel.id}>
                    <a
                      href={channel.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-6 text-body text-[#c4c4ce] transition-colors hover:text-electric-link"
                    >
                      <span>{channel.name}</span>
                      <span className="text-utility-nav text-[#9898a2]">
                        ({channel.handle})
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom Legal / Copyright Bar */}
          <div className="pt-20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-10 text-utility-nav text-[#9e9ea8]">
            <p>
              © {BRAND_INFO.name}. {copy.rights}
            </p>
            <p>{copy.shippingNote}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
