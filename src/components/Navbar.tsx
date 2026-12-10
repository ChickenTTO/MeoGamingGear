"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Menu, X } from "lucide-react";
import { trackChannelClick } from "@/lib/tracking";
import type { SiteSettingsRecord } from "@/lib/types";
import { APPLE_EASE } from "./motion";

interface NavbarProps {
  settings: SiteSettingsRecord;
}

const NAV_LINKS = [
  { label: "Flagship", href: "#flagship" },
  { label: "Sản phẩm", href: "#san-pham" },
  { label: "Cam kết", href: "#cam-ket" },
  { label: "Driver", href: "#driver" },
  { label: "Kênh mua hàng", href: "#kenh-mua-hang" },
  { label: "Liên hệ", href: "#lien-he" },
] as const;

export function Navbar({ settings }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const logoSrc = (settings.logoPath || "/images/logo.png").trim();

  return (
    <header className="sticky top-0 z-50 h-[44px] w-full bg-obsidian/84 backdrop-blur-[18px] border-b border-[#282828]/90">
      <nav
        aria-label="Điều hướng chính"
        className="mx-auto flex h-full max-w-[1200px] items-center justify-between px-16 sm:px-24 gap-8"
      >
        {/* Left: Official logo + wordmark */}
        <a
          href="#flagship"
          className="group inline-flex items-center gap-8 font-sf-pro-display text-[13px] font-semibold tracking-[0.06em] text-porcelain transition-opacity hover:opacity-95 whitespace-nowrap"
        >
          <Image
            src={logoSrc}
            alt={settings.name}
            width={30}
            height={30}
            priority
            unoptimized={logoSrc.startsWith("/uploads/") || logoSrc.startsWith("http")}
            className="rgb-logo-glow h-[28px] w-[28px] sm:h-[30px] sm:w-[30px] rounded-[6px] object-contain shrink-0"
          />
          <span>{settings.name}</span>
        </a>

        {/* Center: Smooth-scroll section links */}
        <ul className="hidden lg:flex items-center gap-24">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="rgb-hover-link text-utility-nav font-normal leading-utility-nav tracking-utility-nav text-porcelain/90 transition-colors duration-200 hover:text-white rounded-lg py-6 whitespace-nowrap"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Right: Compact Apple Blue CTA + Mobile Menu Toggle (No login/admin button on public site) */}
        <div className="flex items-center gap-8 sm:gap-10">
          <a
            href={settings.shopeeUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackChannelClick({ channel: "shopee", source: "navbar" })
            }
            className="rgb-hover-cta hidden sm:inline-flex items-center justify-center rounded-full-2 bg-apple-blue px-14 py-[6px] text-utility-nav font-normal leading-[16px] tracking-utility-nav text-white transition-colors duration-200 hover:bg-[#0077ed] whitespace-nowrap"
          >
            Mua trên Shopee
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={mobileOpen}
            className="inline-flex lg:hidden items-center justify-center rounded-lg p-6 text-[#cccccc] hover:text-porcelain transition-colors cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-[18px] w-[18px]" strokeWidth={1.5} />
            ) : (
              <Menu className="h-[18px] w-[18px]" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile & Tablet Dropdown Panel */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: APPLE_EASE }}
            className="lg:hidden px-16 pt-8"
          >
            <div className="rounded-2xl bg-[#161617] border border-[#282828] p-16">
              <ul className="flex flex-col gap-4">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className="block rounded-lg px-12 py-10 text-body font-medium text-porcelain/90 transition-colors hover:bg-obsidian hover:text-porcelain"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mt-12 border-t border-steel pt-12 flex flex-wrap items-center justify-between gap-12">
                <a
                  href={settings.shopeeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    trackChannelClick({ channel: "shopee", source: "navbar-mobile" });
                    setMobileOpen(false);
                  }}
                  className="rgb-hover-cta sm:hidden inline-flex items-center justify-center rounded-full-2 bg-apple-blue px-16 py-7 text-utility-nav font-medium text-white"
                >
                  Mua trên Shopee
                </a>
                <a
                  href={settings.zaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    trackChannelClick({ channel: "zalo", source: "navbar-mobile" });
                    setMobileOpen(false);
                  }}
                  className="text-body text-electric-link hover:underline tabular-spec"
                >
                  Tư vấn Zalo: {settings.hotlineDisplay}
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live RGB Neon Scroll Progress Laser along sticky navbar bottom edge */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-[#ff2a70] via-[#00f5a0] via-[#38f2ff] to-[#8b5cf6] shadow-[0_0_12px_rgba(56,242,255,0.8)] will-change-transform"
      />
    </header>
  );
}
