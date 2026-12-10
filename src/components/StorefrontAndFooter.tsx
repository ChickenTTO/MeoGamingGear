"use client";

import Image from "next/image";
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
import { trackChannelClick } from "@/lib/tracking";
import {
  formatPhoneToTelHref,
  type ClickChannel,
  type SiteSettingsRecord,
} from "@/lib/types";
import { TiltCard } from "./TiltCard";
import { APPLE_EASE, REVEAL_TRANSITION, VIEWPORT_ONCE } from "./motion";

interface StorefrontAndFooterProps {
  settings: SiteSettingsRecord;
}

function ChannelIcon({ id }: { id: ClickChannel }) {
  const cls = "h-[20px] w-[20px] text-porcelain";
  if (id === "shopee") return <ShoppingBag className={cls} strokeWidth={1.5} />;
  if (id === "tiktok") return <Video className={cls} strokeWidth={1.5} />;
  if (id === "facebook") return <Share2 className={cls} strokeWidth={1.5} />;
  return <MessageCircle className={cls} strokeWidth={1.5} />;
}

export function StorefrontAndFooter({ settings }: StorefrontAndFooterProps) {
  const logoSrc = (settings.logoPath || "/images/logo.png").trim();
  const hotlineTel = formatPhoneToTelHref(settings.hotlineDisplay);
  const emailHref = `mailto:${settings.email}`;

  const channels: {
    id: ClickChannel;
    name: string;
    handle: string;
    description: string;
    ctaLabel: string;
    url: string;
    badgeText: string;
  }[] = [
    {
      id: "shopee",
      name: "Shopee",
      handle: settings.shopeeHandle || "Shopee Official",
      description:
        "Đặt mua trực tuyến nhanh gọn, xem sẵn các phiên bản sản phẩm và ưu đãi sàn.",
      ctaLabel: "Ghé gian hàng Shopee",
      url: settings.shopeeUrl,
      badgeText: "KÊNH ĐẶT HÀNG CHÍNH THỨC",
    },
    {
      id: "tiktok",
      name: "TikTok",
      handle: settings.tiktokHandle || "@meogaminggear",
      description:
        "Xem video trên tay thực tế, sound test bàn phím và cập nhật các mẫu gear mới.",
      ctaLabel: "Xem kênh TikTok",
      url: settings.tiktokUrl,
      badgeText: "VIDEO & SHOWCASE",
    },
    {
      id: "facebook",
      name: "Facebook Page",
      handle: settings.facebookHandle || "Facebook Page",
      description:
        "Theo dõi thông tin hàng sẵn, lịch nhận Order và nhắn tin trực tiếp với shop.",
      ctaLabel: "Mở Facebook Page",
      url: settings.facebookUrl,
      badgeText: "CẬP NHẬT & NHẬN ORDER",
    },
    {
      id: "zalo",
      name: "Zalo / Hotline",
      handle: settings.hotlineDisplay,
      description:
        "Tư vấn chọn gear theo nhu cầu, báo giá nhanh, hỗ trợ kết nối và cài đặt phím.",
      ctaLabel: "Nhắn Zalo tư vấn",
      url: settings.zaloUrl,
      badgeText: "TƯ VẤN TRỰC TIẾP",
    },
  ];

  return (
    <div className="w-full bg-transparent">
      {/* Multi-Channel Storefront Hub */}
      <section
        id="kenh-mua-hang"
        className="w-full pt-90 pb-[72px] sm:pt-[112px] sm:pb-[96px]"
      >
        <div className="mx-auto max-w-[1200px] px-16 sm:px-24">
          {/* Brand Feature Plinth with logo + Slogan */}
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
                {/* Official Brand Logo */}
                <div className="lg:col-span-5 flex justify-center">
                  <div className="tilt-pop-md rgb-logo-glow relative aspect-square w-full max-w-[260px] sm:max-w-[300px] overflow-hidden rounded-3xl bg-obsidian border border-steel/70 p-16">
                    <Image
                      src={logoSrc}
                      alt={`${settings.name} — ${settings.slogan}`}
                      fill
                      loading="eager"
                      unoptimized={
                        logoSrc.startsWith("/uploads/") ||
                        logoSrc.startsWith("http")
                      }
                      sizes="(max-width: 640px) 260px, 300px"
                      className="object-contain p-12 transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                </div>

                {/* Brand Statement & Direct Actions */}
                <div className="lg:col-span-7 text-center lg:text-left">
                  <p className="text-utility-nav font-semibold leading-[16px] tracking-utility-nav text-copper-new uppercase">
                    {settings.name} · GIAN HÀNG CHÍNH THỨC
                  </p>

                  <h2 className="rgb-text-flow mt-12 font-sf-pro-display text-[32px] sm:text-[44px] font-semibold leading-[1.14] tracking-[-0.6px]">
                    {settings.slogan}
                  </h2>

                  <p className="mt-14 text-[16px] sm:text-section-nav font-normal leading-section-nav tracking-[-0.2px] text-[#c4c4ce] max-w-[560px] mx-auto lg:mx-0">
                    {settings.shopDescription}. Kết nối ngay qua các kênh chính thức để xem giá, đặt mua hoặc nhận tư vấn nhanh nhất.
                  </p>

                  <div className="mt-28 flex flex-wrap items-center justify-center lg:justify-start gap-12">
                    <a
                      href={settings.shopeeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackChannelClick({
                          channel: "shopee",
                          source: "storefront-banner",
                        })
                      }
                      className="rgb-hover-cta inline-flex items-center justify-center rounded-full-2 bg-apple-blue px-24 py-10 text-body font-medium leading-[20px] tracking-utility-nav text-white hover:bg-[#0077ed]"
                    >
                      Mua trên Shopee
                    </a>

                    <a
                      href={settings.zaloUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackChannelClick({
                          channel: "zalo",
                          source: "storefront-banner",
                        })
                      }
                      className="rgb-hover-pill inline-flex items-center justify-center rounded-full-5 border border-slate bg-obsidian/75 backdrop-blur-md px-20 py-10 text-body font-normal leading-[20px] tracking-utility-nav text-porcelain tabular-spec hover:bg-obsidian/90"
                    >
                      Zalo / Hotline: {settings.hotlineDisplay}
                    </a>
                  </div>
                </div>
              </div>
            </TiltCard>
          </motion.div>

          {/* 4 Channel Cards */}
          <div className="mt-24 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-24">
            {channels.map((channel, index) => (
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
                    onClick={() =>
                      trackChannelClick({
                        channel: channel.id,
                        source: "storefront-card",
                      })
                    }
                    className="flex h-full flex-col justify-between rounded-3xl p-24"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-12">
                        <div className="tilt-pop-sm rgb-icon-box inline-flex h-[40px] w-[40px] items-center justify-center rounded-2xl bg-graphite border border-steel">
                          <ChannelIcon id={channel.id} />
                        </div>
                      </div>

                      <p className="mt-20 text-[11px] font-semibold leading-[15px] tracking-[0.02em] text-[#b4b4be] uppercase">
                        {channel.badgeText}
                      </p>

                      <h3 className="mt-6 font-sf-pro-display text-product-label font-semibold leading-product-label tracking-product-label text-porcelain">
                        {channel.name}
                      </h3>

                      <p className="mt-4 text-body-strong font-medium text-porcelain/90 tabular-spec break-all">
                        {channel.handle}
                      </p>

                      <p className="mt-10 text-body font-normal leading-[1.45] tracking-body text-[#c2c2cc]">
                        {channel.description}
                      </p>
                    </div>

                    <div className="mt-20 pt-14 border-t border-steel/60">
                      <span className="inline-flex items-center gap-4 text-body font-normal text-electric-link group-hover:underline">
                        <span>{channel.ctaLabel}</span>
                        <ChevronRight
                          className="h-[15px] w-[15px] transition-transform duration-200 group-hover:translate-x-[2px]"
                          strokeWidth={1.5}
                        />
                      </span>
                    </div>
                  </a>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Clean High-Contrast Frosted Obsidian Footer (Zero admin/login links) */}
      <footer
        id="lien-he"
        className="w-full bg-obsidian/90 backdrop-blur-xl border-t border-steel/80 pt-48 pb-[96px] sm:pb-[88px]"
      >
        <div className="mx-auto max-w-[1200px] px-16 sm:px-24">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-32 pb-32 border-b border-steel/70">
            {/* Column 1: Brand */}
            <div className="md:col-span-5">
              <p className="font-sf-pro-display text-[15px] font-semibold tracking-[0.06em] text-porcelain">
                {settings.name}
              </p>
              <p className="rgb-text-flow mt-10 inline-block font-sf-pro-display text-[20px] font-semibold">
                {settings.slogan}
              </p>
              <p className="mt-10 max-w-[380px] text-body font-normal leading-[1.5] text-[#bcbcc6]">
                {settings.shopDescription}.
              </p>
            </div>

            {/* Column 2: Contact Info */}
            <div className="md:col-span-4">
              <p className="text-utility-nav font-semibold uppercase tracking-utility-nav text-[#b4b4be]">
                THÔNG TIN LIÊN HỆ
              </p>
              <ul className="mt-14 flex flex-col gap-12">
                <li className="flex items-start gap-10 text-body text-porcelain/95">
                  <MapPin
                    className="mt-[2px] h-[16px] w-[16px] shrink-0 text-[#b4b4be]"
                    strokeWidth={1.5}
                  />
                  <span>{settings.address}</span>
                </li>
                <li>
                  <a
                    href={hotlineTel}
                    className="inline-flex items-center gap-10 text-body text-porcelain/95 hover:text-electric-link transition-colors tabular-spec"
                  >
                    <Phone
                      className="h-[16px] w-[16px] shrink-0 text-[#b4b4be]"
                      strokeWidth={1.5}
                    />
                    <span>Hotline / Zalo: {settings.hotlineDisplay}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={emailHref}
                    className="inline-flex items-center gap-10 text-body text-porcelain/95 hover:text-electric-link transition-colors break-all"
                  >
                    <Mail
                      className="h-[16px] w-[16px] shrink-0 text-[#b4b4be]"
                      strokeWidth={1.5}
                    />
                    <span>{settings.email}</span>
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3: Official Links */}
            <div className="md:col-span-3">
              <p className="text-utility-nav font-semibold uppercase tracking-utility-nav text-[#b4b4be]">
                KÊNH CHÍNH THỨC
              </p>
              <ul className="mt-14 flex flex-col gap-10">
                {channels.map((channel) => (
                  <li key={channel.id}>
                    <a
                      href={channel.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackChannelClick({
                          channel: channel.id,
                          source: "footer",
                        })
                      }
                      className="inline-flex items-center gap-4 text-body text-porcelain/90 hover:text-electric-link transition-colors"
                    >
                      <span>{channel.name}</span>
                      <ChevronRight
                        className="h-[14px] w-[14px] text-ash"
                        strokeWidth={1.5}
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-24 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-12 text-utility-nav text-ash">
            <p>© {settings.name}. Bảo lưu mọi quyền.</p>
            <p>Gaming Gear chính hãng · Bảo hành minh bạch · Hỗ trợ tận tình.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
