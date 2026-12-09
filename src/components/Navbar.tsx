"use client";

import { useState } from "react";
import Image from "next/image";
import brandLogo from "../../public/images/logo.png";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Globe, Menu, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { BRAND_INFO } from "@/data/products";
import { getUiCopy } from "@/data/translations";
import { APPLE_EASE } from "./motion";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { lang, setLang } = useLanguage();
  const copy = getUiCopy(lang).nav;
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const navLinks = [
    { label: copy.flagship, href: "#flagship" },
    { label: copy.products, href: "#san-pham" },
    { label: copy.trust, href: "#cam-ket" },
    { label: copy.driver, href: "#driver" },
    { label: copy.channels, href: "#kenh-mua-hang" },
    { label: copy.contact, href: "#lien-he" },
  ] as const;

  return (
    <header className="sticky top-0 z-50 h-[44px] w-full bg-obsidian/84 backdrop-blur-[18px] border-b border-[#282828]/90">
      <nav
        aria-label={copy.ariaLabel}
        className="mx-auto flex h-full max-w-[1200px] items-center justify-between px-16 sm:px-24 gap-8"
      >
        {/* Left: Official logo + wordmark */}
        <a
          href="#flagship"
          className="group inline-flex items-center gap-8 font-sf-pro-display text-[13px] font-semibold tracking-[0.06em] text-porcelain transition-opacity hover:opacity-95 whitespace-nowrap"
        >
          <Image
            src={brandLogo}
            alt={BRAND_INFO.name}
            width={30}
            height={30}
            priority
            className="rgb-logo-glow h-[28px] w-[28px] sm:h-[30px] sm:w-[30px] rounded-[6px] object-contain shrink-0"
          />
          <span>{BRAND_INFO.name}</span>
        </a>

        {/* Center: Smooth-scroll section links */}
        <ul className="hidden lg:flex items-center gap-24">
          {navLinks.map((link) => (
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

        {/* Right: VI / EN Language Switcher + Compact Apple Blue CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-8 sm:gap-10">
          {/* VI / EN Pill Switcher */}
          <div
            role="group"
            aria-label={copy.switchLangAria}
            className="rgb-hover-pill inline-flex items-center rounded-full-5 bg-[#161617] border border-steel p-[2px]"
          >
            <button
              type="button"
              onClick={() => setLang("vi")}
              aria-pressed={lang === "vi"}
              className={`relative rounded-full-5 px-8 py-[3px] text-[11px] font-medium leading-[16px] tracking-[0.02em] transition-colors cursor-pointer ${
                lang === "vi" ? "text-porcelain" : "text-ash hover:text-porcelain"
              }`}
            >
              {lang === "vi" && (
                <motion.span
                  layoutId="navLangIndicator"
                  transition={{ duration: 0.28, ease: APPLE_EASE }}
                  className="absolute inset-0 rounded-full-5 bg-carbon border border-slate/60"
                />
              )}
              <span className="relative z-10">VI</span>
            </button>
            <button
              type="button"
              onClick={() => setLang("en")}
              aria-pressed={lang === "en"}
              className={`relative rounded-full-5 px-8 py-[3px] text-[11px] font-medium leading-[16px] tracking-[0.02em] transition-colors cursor-pointer ${
                lang === "en" ? "text-porcelain" : "text-ash hover:text-porcelain"
              }`}
            >
              {lang === "en" && (
                <motion.span
                  layoutId="navLangIndicator"
                  transition={{ duration: 0.28, ease: APPLE_EASE }}
                  className="absolute inset-0 rounded-full-5 bg-carbon border border-slate/60"
                />
              )}
              <span className="relative z-10">EN</span>
            </button>
          </div>

          <a
            href={BRAND_INFO.channels.shopee}
            target="_blank"
            rel="noopener noreferrer"
            className="rgb-hover-cta hidden sm:inline-flex items-center justify-center rounded-full-2 bg-apple-blue px-14 py-[6px] text-utility-nav font-normal leading-[16px] tracking-utility-nav text-white transition-colors duration-200 hover:bg-[#0077ed] whitespace-nowrap"
          >
            {copy.buyOnShopee}
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? copy.closeMenu : copy.openMenu}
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

      {/* Mobile & Tablet Dropdown Panel (#161617, 20px radius, 1px #282828 keyline) */}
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
                {navLinks.map((link) => (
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
                  href={BRAND_INFO.channels.shopee}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="rgb-hover-cta sm:hidden inline-flex items-center justify-center rounded-full-2 bg-apple-blue px-16 py-7 text-utility-nav font-medium text-white"
                >
                  {copy.buyOnShopee}
                </a>
                <a
                  href={BRAND_INFO.channels.zalo}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="text-body text-electric-link hover:underline tabular-spec"
                >
                  {copy.zaloConsult}: {BRAND_INFO.hotlineDisplay}
                </a>
                <button
                  type="button"
                  onClick={() => setLang(lang === "vi" ? "en" : "vi")}
                  className="inline-flex items-center gap-6 text-utility-nav text-ash hover:text-porcelain transition-colors cursor-pointer"
                >
                  <Globe className="h-[14px] w-[14px]" strokeWidth={1.5} />
                  <span>{lang === "vi" ? "English" : "Tiếng Việt"}</span>
                </button>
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
