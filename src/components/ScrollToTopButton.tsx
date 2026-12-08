"use client";

import { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
} from "framer-motion";
import { ChevronUp } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { getUiCopy } from "@/data/translations";
import { APPLE_EASE } from "./motion";

export function ScrollToTopButton() {
  const { lang } = useLanguage();
  const copy = getUiCopy(lang).scrollTop;
  const [visible, setVisible] = useState(false);
  const [percent, setPercent] = useState(0);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 28,
    restDelta: 0.001,
  });

  useEffect(() => {
    const update = () => {
      const y = window.scrollY;
      setVisible(y > 260);
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setPercent(Math.min(100, Math.max(0, Math.round((y / docHeight) * 100))));
      }
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="gaming-scroll-top"
          initial={{ opacity: 0, scale: 0.78, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.78, y: 18 }}
          transition={{ duration: 0.36, ease: APPLE_EASE }}
          className="fixed right-16 bottom-16 sm:right-24 sm:bottom-24 z-40 flex items-center gap-10"
        >
          <motion.button
            type="button"
            onClick={handleScrollToTop}
            whileHover="hovered"
            whileTap={{ scale: 0.92 }}
            aria-label={copy.ariaLabel}
            className="rgb-hover-pill group relative inline-flex h-[52px] w-[52px] items-center justify-center rounded-full-5 bg-graphite/92 backdrop-blur-[16px] border border-steel text-porcelain cursor-pointer"
          >
            {/* Hover HUD Tooltip (Desktop) */}
            <span
              aria-hidden="true"
              className="pointer-events-none hidden sm:inline-flex items-center gap-6 absolute right-[62px] whitespace-nowrap rounded-full-5 bg-graphite/95 backdrop-blur-md border border-steel px-14 py-6 text-utility-nav font-medium text-porcelain opacity-0 translate-x-[6px] transition-all duration-300 ease-out group-hover:opacity-100 group-hover:translate-x-0"
            >
              <span>{copy.tooltip}</span>
              <span className="text-ash tabular-spec">{percent}%</span>
            </span>

            {/* Live RGB Circular Scroll-Progress Ring */}
            <svg
              viewBox="0 0 52 52"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
            >
              <defs>
                <linearGradient
                  id="scrollTopRgbGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#ff2a70" />
                  <stop offset="28%" stopColor="#ffd500" />
                  <stop offset="56%" stopColor="#00f5a0" />
                  <stop offset="80%" stopColor="#00b8ff" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>

              {/* Subtle dark track */}
              <circle
                cx="26"
                cy="26"
                r="23"
                fill="none"
                stroke="#333336"
                strokeOpacity="0.45"
                strokeWidth="2"
              />

              {/* Live glowing RGB progress stroke */}
              <motion.circle
                cx="26"
                cy="26"
                r="23"
                fill="none"
                stroke="url(#scrollTopRgbGrad)"
                strokeWidth="2.2"
                strokeLinecap="round"
                style={{ pathLength: smoothProgress }}
              />
            </svg>

            {/* Subtle inner ambient RGB energy core on hover */}
            <span
              aria-hidden="true"
              className="rgb-stage-ambient pointer-events-none absolute inset-[4px] rounded-full-5 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />

            {/* Gaming Double-Chevron Thruster Icon */}
            <motion.span
              variants={{
                hovered: {
                  y: -2.5,
                  transition: {
                    repeat: Infinity,
                    repeatType: "reverse",
                    duration: 0.48,
                    ease: "easeInOut",
                  },
                },
              }}
              className="relative z-10 flex flex-col items-center justify-center -space-y-[10px]"
            >
              <ChevronUp
                className="h-[18px] w-[18px] text-porcelain transition-colors duration-200 group-hover:text-white"
                strokeWidth={2}
              />
              <ChevronUp
                className="h-[16px] w-[16px] text-ash transition-colors duration-200 group-hover:text-[#00f5a0]"
                strokeWidth={1.75}
              />
            </motion.span>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
