"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { HardwareSilhouetteType } from "@/data/products";

interface HardwareVisualProps {
  name: string;
  image: string;
  hasLocalImage: boolean;
  silhouette: HardwareSilhouetteType;
  variant?: "hero" | "highlight" | "card" | "modal";
  priority?: boolean;
}

function KeyboardHeFlagshipSvg({ isHero }: { isHero: boolean }) {
  const cols = 14;
  const rows = 5;
  const keys: { x: number; y: number; w: number; h: number; isWasd?: boolean; isAccent?: boolean }[] = [];

  // Row 0: Esc + F-row + top right badge/knob
  keys.push({ x: 64, y: 84, w: 30, h: 24, isAccent: true });
  for (let i = 0; i < 12; i++) {
    const gapGroup = Math.floor(i / 4) * 6;
    keys.push({ x: 104 + i * 32 + gapGroup, y: 84, w: 28, h: 24 });
  }
  keys.push({ x: 504, y: 84, w: 32, h: 24 });

  // Row 1: Number row
  for (let c = 0; c < cols; c++) {
    const w = c === cols - 1 ? 46 : 29;
    const x = 64 + c * 32;
    if (x + w <= 538) {
      keys.push({ x, y: 116, w, h: 26 });
    }
  }

  // Row 2: QWERTY (W highlighted subtly as HE magnetic key)
  keys.push({ x: 64, y: 148, w: 42, h: 26 });
  for (let c = 0; c < 12; c++) {
    keys.push({
      x: 110 + c * 32,
      y: 148,
      w: 28,
      h: 26,
      isWasd: c === 1,
    });
  }
  keys.push({ x: 496, y: 148, w: 40, h: 26 });

  // Row 3: ASDF (A, S, D highlighted subtly as HE magnetic keys)
  keys.push({ x: 64, y: 180, w: 50, h: 26 });
  for (let c = 0; c < 11; c++) {
    keys.push({
      x: 118 + c * 32,
      y: 180,
      w: 28,
      h: 26,
      isWasd: c === 0 || c === 1 || c === 2,
    });
  }
  keys.push({ x: 472, y: 180, w: 64, h: 26 });

  // Row 4: Shift + Bottom alpha + Arrow cluster
  keys.push({ x: 64, y: 212, w: 64, h: 26 });
  for (let c = 0; c < 9; c++) {
    keys.push({ x: 132 + c * 32, y: 212, w: 28, h: 26 });
  }
  keys.push({ x: 422, y: 212, w: 44, h: 26 });
  keys.push({ x: 472, y: 212, w: 28, h: 26 });
  keys.push({ x: 506, y: 212, w: 30, h: 26 });

  // Row 5: Modifiers + Spacebar + Arrows
  keys.push({ x: 64, y: 244, w: 36, h: 26 });
  keys.push({ x: 104, y: 244, w: 36, h: 26 });
  keys.push({ x: 144, y: 244, w: 36, h: 26 });
  keys.push({ x: 184, y: 244, w: 184, h: 26 });
  keys.push({ x: 372, y: 244, w: 32, h: 26 });
  keys.push({ x: 408, y: 244, w: 30, h: 26 });
  keys.push({ x: 442, y: 244, w: 28, h: 26 });
  keys.push({ x: 472, y: 244, w: 28, h: 26 });
  keys.push({ x: 506, y: 244, w: 30, h: 26 });

  void rows;

  return (
    <svg
      viewBox="0 0 600 340"
      className={isHero ? "w-full max-w-[780px] h-auto" : "w-full h-full max-w-[360px]"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="rs7StageGlow" cx="50%" cy="34%" r="54%">
          <stop offset="0%" stopColor="#f5f5f7" stopOpacity="0.09" />
          <stop offset="55%" stopColor="#86868b" stopOpacity="0.03" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="rs7RimTop" x1="36" y1="62" x2="564" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#333336" stopOpacity="0.5" />
          <stop offset="28%" stopColor="#86868b" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#f5f5f7" stopOpacity="0.95" />
          <stop offset="72%" stopColor="#86868b" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#333336" stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id="rs7Body" x1="300" y1="62" x2="300" y2="294" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#19191b" />
          <stop offset="100%" stopColor="#09090a" />
        </linearGradient>
      </defs>

      {/* Studio rim backdrop */}
      <ellipse cx="300" cy="168" rx="285" ry="118" fill="url(#rs7StageGlow)" />

      {/* Precision overhead rim line */}
      <line x1="76" y1="62" x2="524" y2="62" stroke="url(#rs7RimTop)" strokeWidth="1.5" />

      {/* CNC aluminum outer case */}
      <rect
        x="40"
        y="62"
        width="520"
        height="226"
        rx="20"
        fill="url(#rs7Body)"
        stroke="#333336"
        strokeWidth="1.25"
      />

      {/* Inner recessed plate chamfer */}
      <rect
        x="52"
        y="74"
        width="496"
        height="202"
        rx="12"
        fill="#050506"
        stroke="#242427"
        strokeWidth="1"
      />

      {/* Subtle Hall Effect light strip on top right */}
      <line x1="454" y1="74" x2="526" y2="74" stroke="#ffd500" strokeOpacity="0.65" strokeWidth="1.5" />

      {/* Keycaps */}
      {keys.map((k, idx) => (
        <g key={idx}>
          <rect
            x={k.x}
            y={k.y}
            width={k.w}
            height={k.h}
            rx="5"
            fill={k.isWasd ? "#171719" : "#101012"}
            stroke={k.isWasd ? "#6e6e73" : k.isAccent ? "#4a4a4e" : "#28282c"}
            strokeWidth={k.isWasd ? "1.1" : "0.9"}
          />
          <line
            x1={k.x + 5}
            y1={k.y + 1.5}
            x2={k.x + k.w - 5}
            y2={k.y + 1.5}
            stroke={k.isWasd ? "#ffd500" : "#f5f5f7"}
            strokeOpacity={k.isWasd ? "0.7" : "0.14"}
            strokeWidth="1"
          />
        </g>
      ))}

      {/* Subtle front edge reflection */}
      <path d="M56 288 H544" stroke="#333336" strokeOpacity="0.6" strokeWidth="1" />

      {isHero && (
        <g>
          <circle cx="58" cy="316" r="2.5" fill="#ffd500" />
          <text
            x="68"
            y="320"
            fill="#86868b"
            fontSize="10"
            fontFamily="var(--font-sf-pro-text), sans-serif"
            letterSpacing="1.2"
          >
            ATK RS7 AIR · HALL EFFECT SERIES
          </text>
          <text
            x="542"
            y="320"
            textAnchor="end"
            fill="#6e6e73"
            fontSize="10"
            fontFamily="var(--font-sf-pro-text), sans-serif"
            letterSpacing="0.8"
          >
            MÈO GAMING GEAR
          </text>
        </g>
      )}
    </svg>
  );
}

function KeyboardCompactSvg({
  variant,
  isLarge = false,
}: {
  variant: "75-f" | "75-s" | "he-68" | "he-75";
  isLarge?: boolean;
}) {
  const is68 = variant === "he-68";
  const isHe = variant === "he-68" || variant === "he-75";
  const hasKnob = variant === "75-f";
  const hasDisplay = variant === "75-s";

  const frameX = is68 ? 72 : 54;
  const frameW = is68 ? 456 : 492;
  const frameY = is68 ? 92 : 76;
  const frameH = is68 ? 168 : 196;

  const rowCount = is68 ? 5 : 6;
  const startY = is68 ? 108 : 92;

  return (
    <svg
      viewBox="0 0 600 340"
      className={isLarge ? "w-full h-full max-w-[680px]" : "w-full h-full max-w-[350px]"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`kbGlow-${variant}`} cx="50%" cy="36%" r="52%">
          <stop offset="0%" stopColor="#f5f5f7" stopOpacity="0.075" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`kbRim-${variant}`} x1={frameX} y1={frameY} x2={frameX + frameW} y2={frameY} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#333336" />
          <stop offset="50%" stopColor="#d1d1d6" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#333336" />
        </linearGradient>
      </defs>

      <ellipse cx="300" cy="176" rx="250" ry="102" fill={`url(#kbGlow-${variant})`} />
      <rect
        x={frameX}
        y={frameY}
        width={frameW}
        height={frameH}
        rx="18"
        fill="#0d0d0f"
        stroke="#333336"
        strokeWidth="1.25"
      />
      <line
        x1={frameX + 24}
        y1={frameY}
        x2={frameX + frameW - 24}
        y2={frameY}
        stroke={`url(#kbRim-${variant})`}
        strokeWidth="1.4"
      />
      <rect
        x={frameX + 12}
        y={frameY + 12}
        width={frameW - 24}
        height={frameH - 24}
        rx="10"
        fill="#050506"
        stroke="#222225"
        strokeWidth="1"
      />

      {/* Key rows */}
      {Array.from({ length: rowCount }).map((_, r) => {
        const y = startY + r * 28;
        const innerLeft = frameX + 20;
        const innerRight = frameX + frameW - 20;
        const isLast = r === rowCount - 1;
        if (isLast) {
          return (
            <g key={r}>
              <rect x={innerLeft} y={y} width="34" height="22" rx="4" fill="#121215" stroke="#28282c" strokeWidth="0.9" />
              <rect x={innerLeft + 38} y={y} width="34" height="22" rx="4" fill="#121215" stroke="#28282c" strokeWidth="0.9" />
              <rect x={innerLeft + 76} y={y} width="34" height="22" rx="4" fill="#121215" stroke="#28282c" strokeWidth="0.9" />
              <rect
                x={innerLeft + 114}
                y={y}
                width={innerRight - innerLeft - 242}
                height="22"
                rx="4"
                fill="#141417"
                stroke="#2f2f34"
                strokeWidth="0.9"
              />
              <rect x={innerRight - 122} y={y} width="26" height="22" rx="4" fill="#121215" stroke="#28282c" strokeWidth="0.9" />
              <rect x={innerRight - 90} y={y} width="26" height="22" rx="4" fill="#121215" stroke="#28282c" strokeWidth="0.9" />
              <rect x={innerRight - 60} y={y} width="26" height="22" rx="4" fill="#121215" stroke="#28282c" strokeWidth="0.9" />
              <rect x={innerRight - 30} y={y} width="30" height="22" rx="4" fill="#121215" stroke="#28282c" strokeWidth="0.9" />
            </g>
          );
        }

        const count = is68 ? 13 : 14;
        const keySpace = (innerRight - innerLeft) / count;
        return (
          <g key={r}>
            {Array.from({ length: count }).map((__, c) => {
              // Skip top-right slot if rotary knob or display exists
              if (r === 0 && c === count - 1 && (hasKnob || hasDisplay)) {
                return null;
              }
              const x = innerLeft + c * keySpace;
              const w = keySpace - 4;
              const isHeWasd =
                isHe &&
                ((r === (is68 ? 1 : 2) && c === 2) ||
                  (r === (is68 ? 2 : 3) && (c === 1 || c === 2 || c === 3)));
              return (
                <g key={c}>
                  <rect
                    x={x}
                    y={y}
                    width={w}
                    height="22"
                    rx="4"
                    fill={isHeWasd ? "#18181b" : "#111114"}
                    stroke={isHeWasd ? "#6e6e73" : "#26262a"}
                    strokeWidth="0.9"
                  />
                  {isHeWasd && (
                    <line
                      x1={x + 4}
                      y1={y + 1.5}
                      x2={x + w - 4}
                      y2={y + 1.5}
                      stroke="#ffd500"
                      strokeOpacity="0.65"
                      strokeWidth="1"
                    />
                  )}
                </g>
              );
            })}
          </g>
        );
      })}

      {/* Rotary knob for Aula F75 */}
      {hasKnob && (
        <g>
          <circle cx="513" cy="103" r="11" fill="#141417" stroke="#86868b" strokeWidth="1.2" />
          <circle cx="513" cy="103" r="6" fill="#09090b" stroke="#333336" strokeWidth="0.9" />
        </g>
      )}

      {/* Subtle mini status screen for Aula S75 */}
      {hasDisplay && (
        <rect
          x="498"
          y="92"
          width="28"
          height="22"
          rx="4"
          fill="#0a0a0d"
          stroke="#86868b"
          strokeWidth="1.1"
        />
      )}

      {/* Subtle side accent on Mad68v2 */}
      {is68 && (
        <rect
          x="64"
          y="126"
          width="8"
          height="40"
          rx="3"
          fill="#18181b"
          stroke="#6e6e73"
          strokeWidth="1"
        />
      )}
    </svg>
  );
}

function GamingMouseSvg({
  variant,
  isLarge = false,
}: {
  variant: "ergo-pro" | "symm";
  isLarge?: boolean;
}) {
  const isPro = variant === "ergo-pro";

  return (
    <svg
      viewBox="0 0 600 340"
      className={isLarge ? "w-full h-full max-w-[560px]" : "w-full h-full max-w-[340px]"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`mouseGlow-${variant}`} cx="50%" cy="46%" r="44%">
          <stop offset="0%" stopColor="#f5f5f7" stopOpacity="0.085" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`mouseRim-${variant}`} x1="226" y1="42" x2="374" y2="298" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f5f5f7" stopOpacity="0.88" />
          <stop offset="45%" stopColor="#6e6e73" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#333336" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id={`mouseShell-${variant}`} x1="300" y1="44" x2="300" y2="298" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1b1b1e" />
          <stop offset="100%" stopColor="#08080a" />
        </linearGradient>
      </defs>

      <ellipse cx="300" cy="172" rx="185" ry="122" fill={`url(#mouseGlow-${variant})`} />

      {/* Outer silhouette */}
      <path
        d={
          isPro
            ? "M300 44 C346 44 374 74 376 124 C378 158 370 176 374 214 C378 262 348 296 300 296 C252 296 222 262 226 214 C230 176 222 158 224 124 C226 74 254 44 300 44 Z"
            : "M300 48 C344 48 370 80 370 130 C370 176 374 226 362 262 C350 288 326 296 300 296 C274 296 250 288 238 262 C226 226 230 176 230 130 C230 80 256 48 300 48 Z"
        }
        fill={`url(#mouseShell-${variant})`}
        stroke={`url(#mouseRim-${variant})`}
        strokeWidth="1.4"
      />

      {/* Split primary button seam */}
      <line x1="300" y1="46" x2="300" y2="146" stroke="#2c2c30" strokeWidth="1.1" />
      <path
        d="M228 144 C258 150 342 150 372 144"
        stroke="#2c2c30"
        strokeWidth="1"
      />

      {/* Scroll wheel */}
      <rect
        x="291"
        y="78"
        width="18"
        height="46"
        rx="9"
        fill="#09090b"
        stroke="#86868b"
        strokeWidth="1.2"
      />
      <line x1="295" y1="88" x2="305" y2="88" stroke="#6e6e73" strokeWidth="1" />
      <line x1="295" y1="96" x2="305" y2="96" stroke="#6e6e73" strokeWidth="1" />
      <line x1="295" y1="104" x2="305" y2="104" stroke="#6e6e73" strokeWidth="1" />
      <line x1="295" y1="112" x2="305" y2="112" stroke="#6e6e73" strokeWidth="1" />

      {/* Side thumb buttons */}
      <rect x="219" y="128" width="5" height="24" rx="2.5" fill="#1d1d1f" stroke="#6e6e73" strokeWidth="1" />
      <rect x="219" y="158" width="5" height="22" rx="2.5" fill="#1d1d1f" stroke="#6e6e73" strokeWidth="1" />

      {/* Specular spine line */}
      <path
        d="M254 240 C272 262 328 262 346 240"
        stroke="#f5f5f7"
        strokeOpacity="0.16"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* DPI micro dot */}
      <circle cx="300" cy="136" r="2" fill="#f5f5f7" fillOpacity="0.6" />
    </svg>
  );
}

function GamingHeadsetSvg({
  variant,
  isLarge = false,
}: {
  variant: "studio" | "pro";
  isLarge?: boolean;
}) {
  const isPro = variant === "pro";

  return (
    <svg
      viewBox="0 0 600 340"
      className={isLarge ? "w-full h-full max-w-[560px]" : "w-full h-full max-w-[340px]"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`hsGlow-${variant}`} cx="50%" cy="44%" r="48%">
          <stop offset="0%" stopColor="#f5f5f7" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`hsBand-${variant}`} x1="186" y1="54" x2="414" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#333336" />
          <stop offset="50%" stopColor="#f5f5f7" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#333336" />
        </linearGradient>
      </defs>

      <ellipse cx="300" cy="172" rx="200" ry="125" fill={`url(#hsGlow-${variant})`} />

      {/* Outer headband */}
      <path
        d="M178 196 V154 C178 86 232 46 300 46 C368 46 422 86 422 154 V196"
        stroke={`url(#hsBand-${variant})`}
        strokeWidth={isPro ? "14" : "12"}
        strokeLinecap="round"
      />
      {/* Inner headband cushion */}
      <path
        d="M192 156 C192 98 240 62 300 62 C360 62 408 98 408 156"
        stroke="#28282c"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Left earcup + cushion */}
      <rect x="160" y="176" width="44" height="96" rx="22" fill="#121215" stroke="#6e6e73" strokeWidth="1.25" />
      <rect x="196" y="182" width="24" height="84" rx="12" fill="#1a1a1d" stroke="#333336" strokeWidth="1" />
      <rect x="171" y="198" width="16" height="52" rx="8" fill="#09090b" stroke="#333336" strokeWidth="1" />

      {/* Right earcup + cushion */}
      <rect x="396" y="176" width="44" height="96" rx="22" fill="#121215" stroke="#6e6e73" strokeWidth="1.25" />
      <rect x="380" y="182" width="24" height="84" rx="12" fill="#1a1a1d" stroke="#333336" strokeWidth="1" />
      <rect x="413" y="198" width="16" height="52" rx="8" fill="#09090b" stroke="#333336" strokeWidth="1" />

      {/* Detachable boom mic */}
      <path
        d="M178 266 C188 294 232 302 276 296"
        stroke="#6e6e73"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <rect x="272" y="290" width="18" height="10" rx="5" fill="#1d1d1f" stroke="#86868b" strokeWidth="1" />
    </svg>
  );
}

export function HardwareVisual({
  name,
  image,
  hasLocalImage,
  silhouette,
  variant = "card",
  priority = false,
}: HardwareVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [image]);

  const isLarge = variant === "hero" || variant === "highlight";
  const cleanSrc = (image || "").trim();
  const isRemoteOrUpload =
    cleanSrc.startsWith("http://") ||
    cleanSrc.startsWith("https://") ||
    cleanSrc.startsWith("/uploads/");
  const shouldShowImage = Boolean(cleanSrc) && (hasLocalImage || isRemoteOrUpload) && !imgFailed;

  if (shouldShowImage) {
    const imgClasses =
      variant === "highlight"
        ? "object-contain scale-[1.22] transition-transform duration-500 ease-out group-hover:scale-[1.28]"
        : variant === "card"
          ? "object-contain scale-[1.08] transition-transform duration-500 ease-out group-hover:scale-[1.13]"
          : "object-contain p-4 transition-transform duration-500 ease-out group-hover:scale-[1.03]";

    return (
      <div className="relative w-full h-full flex items-center justify-center bg-obsidian overflow-hidden">
        <Image
          src={cleanSrc}
          alt={name}
          fill
          priority={priority}
          unoptimized={cleanSrc.startsWith("/uploads/") || cleanSrc.startsWith("http")}
          onError={() => setImgFailed(true)}
          sizes={
            isLarge
              ? "(max-width: 768px) 100vw, 960px"
              : "(max-width: 768px) 100vw, 440px"
          }
          className={imgClasses}
        />
      </div>
    );
  }

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-obsidian select-none">
      {silhouette === "keyboard-he-flagship" && (
        <KeyboardHeFlagshipSvg isHero={isLarge} />
      )}
      {silhouette === "keyboard-75-f" && (
        <KeyboardCompactSvg variant="75-f" isLarge={isLarge} />
      )}
      {silhouette === "keyboard-75-s" && (
        <KeyboardCompactSvg variant="75-s" isLarge={isLarge} />
      )}
      {silhouette === "keyboard-he-68" && (
        <KeyboardCompactSvg variant="he-68" isLarge={isLarge} />
      )}
      {silhouette === "keyboard-he-75" && (
        <KeyboardCompactSvg variant="he-75" isLarge={isLarge} />
      )}
      {silhouette === "mouse-ergo-pro" && (
        <GamingMouseSvg variant="ergo-pro" isLarge={isLarge} />
      )}
      {silhouette === "mouse-symm" && (
        <GamingMouseSvg variant="symm" isLarge={isLarge} />
      )}
      {silhouette === "headset-studio" && (
        <GamingHeadsetSvg variant="studio" isLarge={isLarge} />
      )}
      {silhouette === "headset-pro" && (
        <GamingHeadsetSvg variant="pro" isLarge={isLarge} />
      )}
    </div>
  );
}
