"use client";

import { motion } from "framer-motion";
import { Headphones, ShieldCheck, Truck } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { TRUST_PILLARS, type TrustPillar } from "@/data/products";
import { getUiCopy, TRUST_PILLARS_EN } from "@/data/translations";
import { TiltCard } from "./TiltCard";
import { APPLE_EASE, REVEAL_TRANSITION, VIEWPORT_ONCE } from "./motion";

function PillarIcon({ icon }: { icon: TrustPillar["icon"] }) {
  const iconClass = "h-[24px] w-[24px] text-porcelain";
  if (icon === "shield") {
    return <ShieldCheck className={iconClass} strokeWidth={1.5} />;
  }
  if (icon === "truck") {
    return <Truck className={iconClass} strokeWidth={1.5} />;
  }
  return <Headphones className={iconClass} strokeWidth={1.5} />;
}

export function TrustPillars() {
  const { lang } = useLanguage();
  const copy = getUiCopy(lang).trustSection;

  return (
    <section
      id="cam-ket"
      className="relative w-full bg-transparent py-90 sm:py-[120px]"
    >
      <div className="mx-auto max-w-[1200px] px-16 sm:px-24">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={REVEAL_TRANSITION}
          className="galaxy-header-scrim mb-32 sm:mb-48 max-w-[680px]"
        >
          <p className="galaxy-text-shadow text-utility-nav font-semibold leading-[16px] tracking-utility-nav text-[#c4c4ce] uppercase">
            {copy.kicker}
          </p>
          <h2 className="rgb-text-flow mt-10 font-sf-pro-display text-[32px] sm:text-[48px] font-semibold leading-[1.12] tracking-[-0.4px]">
            {copy.title}
          </h2>
        </motion.div>

        {/* 3 Equal-Height Carbon (#1d1d1f) 28px-Radius Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-24">
          {TRUST_PILLARS.map((pillar, index) => {
            const en = lang === "en" ? TRUST_PILLARS_EN[pillar.id] : undefined;
            return (
              <motion.div
                key={pillar.id}
                initial={{ opacity: 0, y: 26, rotateX: 9, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                viewport={VIEWPORT_ONCE}
                style={{ transformPerspective: 1100 }}
                transition={{
                  duration: 0.68,
                  delay: index * 0.08,
                  ease: APPLE_EASE,
                }}
                className="h-full"
              >
                <TiltCard
                  maxTilt={6}
                  className="rgb-hover-card group flex h-full flex-col justify-between rounded-3xl bg-[#141417]/88 backdrop-blur-xl border border-steel p-28 sm:p-32"
                >
                  <div>
                    <div className="tilt-pop-md rgb-icon-box inline-flex h-[48px] w-[48px] items-center justify-center rounded-2xl bg-obsidian border border-steel">
                      <PillarIcon icon={pillar.icon} />
                    </div>

                    <p className="mt-24 text-utility-nav font-semibold leading-[16px] tracking-utility-nav text-[#b8b8c2] uppercase">
                      {en?.kicker ?? pillar.kicker}
                    </p>

                    <h3 className="mt-8 font-sf-pro-display text-[22px] sm:text-[24px] font-semibold leading-[1.2] tracking-[0.1px] text-porcelain">
                      {en?.title ?? pillar.title}
                    </h3>

                    <p className="mt-12 text-[15px] font-normal leading-[1.55] tracking-body text-[#c4c4ce]">
                      {en?.description ?? pillar.description}
                    </p>
                  </div>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
