"use client";

import type { ReactNode } from "react";
import { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  /** Maximum tilt angle in degrees (keep lower for wide cards, ~6–7deg for grid cards) */
  maxTilt?: number;
  /** Enable subtle specular cursor light sheen across the card surface */
  glare?: boolean;
}

const TILT_SPRING = {
  stiffness: 240,
  damping: 22,
  mass: 0.65,
};

export function TiltCard({
  children,
  className = "",
  maxTilt = 6.5,
  glare = true,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawLift = useMotionValue(0);
  const rawScale = useMotionValue(1);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);
  const glareOpacity = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, TILT_SPRING);
  const rotateY = useSpring(rawRotateY, TILT_SPRING);
  const y = useSpring(rawLift, TILT_SPRING);
  const scale = useSpring(rawScale, TILT_SPRING);
  const smoothGlareOpacity = useSpring(glareOpacity, {
    stiffness: 220,
    damping: 26,
  });

  const glareBackground = useMotionTemplate`radial-gradient(380px circle at ${glareX}% ${glareY}%, rgba(56, 242, 255, 0.14), rgba(139, 92, 246, 0.09) 34%, rgba(255, 42, 112, 0.04) 56%, transparent 74%)`;
  const holoBandAngle = useMotionTemplate`linear-gradient(118deg, transparent 28%, rgba(56, 242, 255, 0.06) calc(${glareX}% - 12%), rgba(255, 255, 255, 0.09) ${glareX}%, rgba(236, 72, 153, 0.06) calc(${glareX}% + 12%), transparent 74%)`;

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion) return;
    if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;

    const el = cardRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = (event.clientX - rect.left) / rect.width; // 0..1
    const py = (event.clientY - rect.top) / rect.height; // 0..1

    const clampedX = Math.max(0, Math.min(1, px));
    const clampedY = Math.max(0, Math.min(1, py));

    // Tilt smoothly toward cursor
    rawRotateY.set((clampedX - 0.5) * 2 * maxTilt);
    rawRotateX.set((0.5 - clampedY) * 2 * maxTilt);
    rawLift.set(-3);
    rawScale.set(1.012);

    glareX.set(clampedX * 100);
    glareY.set(clampedY * 100);
    glareOpacity.set(1);
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawLift.set(0);
    rawScale.set(1);
    glareOpacity.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transformPerspective: 1000,
        rotateX,
        rotateY,
        y,
        scale,
        transformStyle: "preserve-3d",
      }}
      className={`relative will-change-transform ${className}`}
    >
      {children}

      {glare && (
        <>
          <motion.div
            aria-hidden="true"
            style={{
              background: glareBackground,
              opacity: smoothGlareOpacity,
            }}
            className="pointer-events-none absolute inset-0 z-10 rounded-[inherit]"
          />
          <motion.div
            aria-hidden="true"
            style={{
              background: holoBandAngle,
              opacity: smoothGlareOpacity,
            }}
            className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] mix-blend-screen"
          />
        </>
      )}
    </motion.div>
  );
}
