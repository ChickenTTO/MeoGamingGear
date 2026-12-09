"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Info, Minus, Pause, Play, Plus, RotateCcw } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

// 144 crisp 960x540 frames packed into 16 lightweight WebP 3x3 sprite sheets (2.06 MB total)
// Synchronous GPU canvas blitting -> locked 60/120fps mouse & touch rotation with zero video-seek stutter
const SHEET_COUNT = 16;
const COLS = 3;
const ROWS = 3;
const FRAMES_PER_SHEET = COLS * ROWS;
const TOTAL_FRAMES = SHEET_COUNT * FRAMES_PER_SHEET; // 144 frames
const FRAME_W = 960;
const FRAME_H = 540;
const MAX_ANGLE_DEG = 180;

const POSTER_SRC = "/images/products/atk-rs7-air.png?v=2";

function getSheetUrl(sheetIndex: number): string {
  return `/frames/atk-rs7-air/sheet_${String(sheetIndex + 1).padStart(2, "0")}.webp?v=2`;
}

// Module-level shared image cache so Hero + Quick-View Modal share frames in RAM with 0ms reload
const loadedSheets: (HTMLImageElement | null)[] = Array(SHEET_COUNT).fill(null);
let preloadStarted = false;
const preloadListeners = new Set<() => void>();

function notifyListeners() {
  preloadListeners.forEach((fn) => fn());
}

function getLoadedSheetCount(): number {
  let count = 0;
  for (let i = 0; i < SHEET_COUNT; i++) {
    if (loadedSheets[i]) count++;
  }
  return count;
}

// Prioritize sheets 0..3 first so the initial 0° -> 3/4 intro glide is 100% frame-exact on cold load,
// alongside evenly spaced sheets (7, 11, 15) for immediate full-orbit coverage, then remaining sheets in parallel
const LOAD_ORDER = [0, 1, 2, 3, 7, 11, 15, 4, 5, 6, 8, 9, 10, 12, 13, 14];

function startSheetPreload() {
  if (preloadStarted || typeof window === "undefined") return;
  preloadStarted = true;

  for (const sheetIdx of LOAD_ORDER) {
    if (loadedSheets[sheetIdx]) continue;
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      loadedSheets[sheetIdx] = img;
      notifyListeners();
    };
    img.onerror = () => {
      // Allow retry if a sheet transiently failed
      loadedSheets[sheetIdx] = null;
    };
    img.src = getSheetUrl(sheetIdx);
  }
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export interface AtkRs7Air360ViewerProps {
  /** Optional quick-view trigger button (shown in Hero stage) */
  onInspectDetails?: () => void;
  /** Compact HUD sizing for smaller containers such as the Quick-View Modal */
  compact?: boolean;
  /** Optional wrapper classes */
  className?: string;
}

interface AnglePreset {
  id: string;
  progress: number;
  labelVi: string;
  labelEn: string;
}

const ANGLE_PRESETS: AnglePreset[] = [
  { id: "front", progress: 0.0, labelVi: "Mặt trên", labelEn: "Top" },
  { id: "hero", progress: 0.26, labelVi: "Góc 3/4", labelEn: "3/4" },
  { id: "side", progress: 0.52, labelVi: "Cạnh LED", labelEn: "LED Side" },
  { id: "back", progress: 0.94, labelVi: "USB-C", labelEn: "USB-C" },
];

export function AtkRs7Air360Viewer({
  onInspectDetails,
  compact = false,
  className = "",
}: AtkRs7Air360ViewerProps) {
  const { lang } = useLanguage();

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const degBadgeRef = useRef<HTMLSpanElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [zoom, setZoom] = useState(1.0);
  const [isFrameReady, setIsFrameReady] = useState(
    () => loadedSheets[0] !== null
  );
  const [loadPercent, setLoadPercent] = useState(() =>
    Math.round((getLoadedSheetCount() / SHEET_COUNT) * 100)
  );

  // High-frequency mutable state (zero React re-renders during 60/120fps drag)
  const targetProgressRef = useRef(0);
  const displayProgressRef = useRef(0);
  const velocityRef = useRef(0);
  const draggingRef = useRef(false);
  const touchLockRef = useRef<"pending" | "horizontal" | "vertical">("pending");
  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const lastXRef = useRef(0);
  const lastMoveTimeRef = useRef(0);
  const autoRotateRef = useRef(true);
  const autoDirectionRef = useRef<1 | -1>(1);
  const isVisibleRef = useRef(true);
  const lastDrawnFrameRef = useRef(-1);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  // Draw the requested frame synchronously from RAM (or nearest loaded frame while preloading)
  const drawFrame = useCallback((frameIndex: number, force = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const clampedIdx = Math.max(0, Math.min(TOTAL_FRAMES - 1, frameIndex));

    // Locate requested sheet, or gracefully fall back to nearest loaded sheet during initial ~0.3s load
    let resolvedFrame = clampedIdx;
    let sheetIdx = Math.floor(resolvedFrame / FRAMES_PER_SHEET);
    let sheetImg = loadedSheets[sheetIdx];

    if (!sheetImg) {
      let bestDist = Infinity;
      let bestSheet = -1;
      for (let i = 0; i < SHEET_COUNT; i++) {
        if (loadedSheets[i]) {
          const dist = Math.abs(i - sheetIdx);
          if (dist < bestDist) {
            bestDist = dist;
            bestSheet = i;
          }
        }
      }
      if (bestSheet === -1) return;
      sheetIdx = bestSheet;
      sheetImg = loadedSheets[bestSheet];
      resolvedFrame =
        bestSheet < Math.floor(clampedIdx / FRAMES_PER_SHEET)
          ? bestSheet * FRAMES_PER_SHEET + (FRAMES_PER_SHEET - 1)
          : bestSheet * FRAMES_PER_SHEET;
    }

    if (!sheetImg || (!force && resolvedFrame === lastDrawnFrameRef.current)) {
      return;
    }

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const cw = canvas.width;
    const ch = canvas.height;
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, cw, ch);

    const localIdx = resolvedFrame % FRAMES_PER_SHEET;
    const col = localIdx % COLS;
    const row = Math.floor(localIdx / COLS);

    const sx = col * FRAME_W;
    const sy = row * FRAME_H;

    const scale = Math.min(cw / FRAME_W, ch / FRAME_H);
    const dw = FRAME_W * scale;
    const dh = FRAME_H * scale;
    const dx = (cw - dw) / 2;
    const dy = (ch - dh) / 2;

    ctx.drawImage(sheetImg, sx, sy, FRAME_W, FRAME_H, dx, dy, dw, dh);

    lastDrawnFrameRef.current = resolvedFrame;
    setIsFrameReady(true);
  }, []);

  const updateHudDom = useCallback((p: number) => {
    const deg = Math.round(clamp01(p) * MAX_ANGLE_DEG);
    if (degBadgeRef.current) {
      degBadgeRef.current.textContent = `${deg}°`;
    }
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${Math.max(0.02, clamp01(p))})`;
    }
  }, []);

  const resizeCanvas = useCallback(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const rect = wrap.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const nextW = Math.max(320, Math.round(rect.width * dpr));
    const nextH = Math.max(180, Math.round(rect.height * dpr));
    if (canvas.width !== nextW || canvas.height !== nextH) {
      canvas.width = nextW;
      canvas.height = nextH;
    }

    const currentIdx = Math.round(displayProgressRef.current * (TOTAL_FRAMES - 1));
    drawFrame(currentIdx, true);
  }, [drawFrame]);

  // Preload sprite sheets & run ultra-smooth 60/120fps rAF render loop
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const handleSheetLoaded = () => {
      const count = getLoadedSheetCount();
      setLoadPercent(Math.round((count / SHEET_COUNT) * 100));
      const idx = Math.round(displayProgressRef.current * (TOTAL_FRAMES - 1));
      drawFrame(idx, true);
    };

    preloadListeners.add(handleSheetLoaded);
    startSheetPreload();

    // If sheets are already cached (e.g. opening Quick-View Modal), draw immediately at 3/4 or 0°
    if (getLoadedSheetCount() > 0) {
      handleSheetLoaded();
    }

    resizeCanvas();
    updateHudDom(displayProgressRef.current);
    const ro = new ResizeObserver(resizeCanvas);
    ro.observe(wrap);
    window.addEventListener("resize", resizeCanvas, { passive: true });

    const io = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    io.observe(wrap);

    let rafId = 0;
    let lastTick = 0;

    const tick = (now: number) => {
      if (!lastTick) lastTick = now;
      const dt = Math.min(0.05, (now - lastTick) / 1000);
      lastTick = now;

      if (isVisibleRef.current && !document.hidden) {
        if (!draggingRef.current) {
          if (autoRotateRef.current && loadedSheets[0] && loadedSheets[1]) {
            // Smooth ping-pong sweep (0° <-> 180°) with gentle slowdown near endpoints
            const p = targetProgressRef.current;
            const edgeEase = 0.35 + 0.65 * Math.sin(clamp01(p) * Math.PI);
            const step = 0.18 * edgeEase * dt * autoDirectionRef.current;
            let next = p + step;
            if (next >= 1) {
              next = 1;
              autoDirectionRef.current = -1;
            } else if (next <= 0) {
              next = 0;
              autoDirectionRef.current = 1;
            }
            targetProgressRef.current = next;
          } else if (Math.abs(velocityRef.current) > 0.002) {
            // Silky inertial coasting after pointer release
            velocityRef.current *= Math.pow(0.04, dt);
            if (Math.abs(velocityRef.current) <= 0.002) {
              velocityRef.current = 0;
            }
            const next = clamp01(
              targetProgressRef.current + velocityRef.current * dt
            );
            if (next === 0 || next === 1) {
              velocityRef.current = 0;
            }
            targetProgressRef.current = next;
          }
        }

        // Frame-rate independent exponential smoothing for buttery mouse/preset motion
        const diff = targetProgressRef.current - displayProgressRef.current;
        if (Math.abs(diff) > 0.00025) {
          const smoothing = draggingRef.current ? 28 : 9.5;
          const alpha = 1 - Math.exp(-smoothing * dt);
          displayProgressRef.current = clamp01(
            displayProgressRef.current + diff * alpha
          );
          const frameIdx = Math.round(
            displayProgressRef.current * (TOTAL_FRAMES - 1)
          );
          drawFrame(frameIdx);
          updateHudDom(displayProgressRef.current);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      preloadListeners.delete(handleSheetLoaded);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [drawFrame, resizeCanvas, updateHudDom]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest("button") || target?.closest("a")) return;

    e.stopPropagation();
    draggingRef.current = true;
    touchLockRef.current = e.pointerType === "touch" ? "pending" : "horizontal";
    startXRef.current = e.clientX;
    startYRef.current = e.clientY;
    lastXRef.current = e.clientX;
    lastMoveTimeRef.current = performance.now();
    velocityRef.current = 0;

    setAutoRotate(false);
    autoRotateRef.current = false;

    if (e.pointerType !== "touch") {
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if unavailable
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;

    if (touchLockRef.current === "pending") {
      const totalDx = Math.abs(e.clientX - startXRef.current);
      const totalDy = Math.abs(e.clientY - startYRef.current);
      if (totalDy > totalDx + 6 && totalDy > 8) {
        // Vertical scroll on mobile — release cleanly so page scrolls normally
        touchLockRef.current = "vertical";
        draggingRef.current = false;
        setIsDragging(false);
        return;
      }
      if (totalDx >= 4 && totalDx >= totalDy) {
        touchLockRef.current = "horizontal";
        setIsDragging(true);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore
        }
      } else {
        return;
      }
    }

    if (touchLockRef.current !== "horizontal") return;

    e.stopPropagation();

    const now = performance.now();
    const dx = e.clientX - lastXRef.current;
    const dt = Math.max(0.004, (now - lastMoveTimeRef.current) / 1000);
    lastXRef.current = e.clientX;
    lastMoveTimeRef.current = now;

    // Responsive sensitivity: ~65% container drag spans the full 0° -> 180° orbit cleanly
    const wrapWidth = Math.max(260, wrapRef.current?.clientWidth ?? 260);
    const dProgress = (dx / wrapWidth) * 1.45;
    targetProgressRef.current = clamp01(targetProgressRef.current + dProgress);
    velocityRef.current =
      velocityRef.current * 0.5 +
      Math.max(-2.2, Math.min(2.2, dProgress / dt)) * 0.5;
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    touchLockRef.current = "pending";
    setIsDragging(false);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
    if (performance.now() - lastMoveTimeRef.current > 85) {
      velocityRef.current = 0;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setAutoRotate(false);
      velocityRef.current = 0;
      targetProgressRef.current = clamp01(targetProgressRef.current + 0.08);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setAutoRotate(false);
      velocityRef.current = 0;
      targetProgressRef.current = clamp01(targetProgressRef.current - 0.08);
    } else if (e.key === " " || e.key === "Enter") {
      if ((e.target as HTMLElement)?.tagName === "BUTTON") return;
      e.preventDefault();
      toggleAutoRotate();
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      handleZoomIn();
    } else if (e.key === "-") {
      e.preventDefault();
      handleZoomOut();
    } else if (e.key === "0") {
      e.preventDefault();
      handleReset();
    }
  };

  const toggleAutoRotate = () => {
    velocityRef.current = 0;
    setAutoRotate((prev) => {
      const next = !prev;
      if (next) {
        if (targetProgressRef.current >= 0.96) autoDirectionRef.current = -1;
        else if (targetProgressRef.current <= 0.04) autoDirectionRef.current = 1;
      }
      return next;
    });
  };

  const handlePresetClick = (progress: number) => {
    setAutoRotate(false);
    autoRotateRef.current = false;
    velocityRef.current = 0;
    targetProgressRef.current = clamp01(progress);
  };

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(2.2, Number((prev + 0.25).toFixed(2))));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(1.0, Number((prev - 0.25).toFixed(2))));
  };

  const handleReset = () => {
    setAutoRotate(false);
    autoRotateRef.current = false;
    velocityRef.current = 0;
    setZoom(1.0);
    targetProgressRef.current = 0;
  };

  const isEn = lang === "en";

  return (
    <div
      ref={wrapRef}
      role="region"
      tabIndex={0}
      aria-label={
        isEn
          ? "ATK RS7 Air interactive 3D orbit viewer — drag left or right to rotate keyboard"
          : "Trình xem xoay bàn phím ATK RS7 Air — giữ và kéo chuột trái/phải để xoay"
      }
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={handleKeyDown}
      className={`relative h-full w-full overflow-hidden bg-[#000000] select-none outline-none focus-visible:ring-1 focus-visible:ring-[#2dd4bf]/60 ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      } ${className}`}
      style={{
        touchAction: "pan-y",
        WebkitUserSelect: "none",
      }}
    >
      {/* Zoomable Synchronous Canvas Stage */}
      <div
        className="relative h-full w-full bg-[#000000] transition-transform duration-150 ease-out"
        style={{
          transform: `scale(${zoom})`,
          transformOrigin: "center center",
        }}
      >
        <canvas
          ref={canvasRef}
          className="pointer-events-none relative z-[1] block h-full w-full bg-[#000000]"
        />

        {/* Instant studio poster over canvas until sheet 0 paints (0ms blank flash) */}
        <img
          src={POSTER_SRC}
          alt="ATK RS7 Air"
          draggable={false}
          aria-hidden={isFrameReady}
          className={`pointer-events-none absolute inset-0 z-[2] h-full w-full object-contain bg-[#000000] transition-opacity duration-200 ${
            isFrameReady ? "opacity-0" : "opacity-100"
          }`}
        />
      </div>

      {/* Top-Left HUD: Live Orbit Pill + Angle Counter */}
      <div className="pointer-events-none absolute top-[10px] left-[10px] sm:top-[14px] sm:left-[14px] z-10 flex items-center gap-[6px] sm:gap-[8px]">
        <span className="inline-flex items-center gap-[6px] rounded-full bg-black/80 border border-teal-400/30 backdrop-blur-md px-[10px] sm:px-[12px] py-[5px] text-[11px] sm:text-[12px] font-medium text-teal-300">
          <span className="h-[7px] w-[7px] shrink-0 rounded-full bg-[#2dd4bf]" />
          {compact ? (
            <span>3D Orbit</span>
          ) : (
            <>
              <span className="sm:hidden">3D Orbit</span>
              <span className="hidden sm:inline">ATK RS7 Air · 3D Orbit</span>
            </>
          )}
        </span>

        <span
          ref={degBadgeRef}
          className="inline-flex items-center rounded-full bg-black/80 border border-white/15 backdrop-blur-md px-[9px] sm:px-[11px] py-[5px] font-mono text-[11px] sm:text-[12px] font-medium text-slate-200 tabular-nums"
        >
          0°
        </span>

        {loadPercent < 100 && (
          <span className="hidden sm:inline-flex items-center rounded-full bg-black/75 border border-white/10 px-[8px] py-[4px] font-mono text-[10px] text-slate-400 tabular-nums">
            {loadPercent}%
          </span>
        )}
      </div>

      {/* Top-Right HUD: Auto-Spin, Zoom − / +, Reset 0° */}
      <div className="absolute top-[10px] right-[10px] sm:top-[14px] sm:right-[14px] z-10 flex items-center gap-[5px] sm:gap-[6px]">
        <button
          type="button"
          onClick={toggleAutoRotate}
          aria-pressed={autoRotate}
          title={
            autoRotate
              ? isEn
                ? "Pause rotation"
                : "Tạm dừng xoay"
              : isEn
                ? "Auto rotate"
                : "Tự xoay"
          }
          className={`inline-flex h-[30px] sm:h-[34px] items-center justify-center gap-[5px] rounded-[10px] border backdrop-blur-md px-[9px] sm:px-[11px] text-[11px] sm:text-[12px] font-medium transition-colors cursor-pointer ${
            autoRotate
              ? "bg-teal-500/20 border-teal-400/50 text-teal-200"
              : "bg-black/80 border-white/15 text-slate-200 hover:bg-zinc-900/95 hover:border-teal-400/45 hover:text-white"
          }`}
        >
          {autoRotate ? (
            <Pause className="h-[12px] w-[12px] shrink-0" strokeWidth={2} />
          ) : (
            <Play
              className="h-[12px] w-[12px] shrink-0 translate-x-[0.5px]"
              strokeWidth={2}
            />
          )}
          {!compact && (
            <span className="hidden sm:inline">
              {autoRotate
                ? isEn
                  ? "Pause"
                  : "Tạm dừng"
                : isEn
                  ? "Auto spin"
                  : "Tự xoay"}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={handleZoomOut}
          disabled={zoom <= 1.0}
          title={isEn ? "Zoom out" : "Thu nhỏ"}
          aria-label={isEn ? "Zoom out" : "Thu nhỏ"}
          className="inline-flex h-[30px] w-[30px] sm:h-[34px] sm:w-[34px] items-center justify-center rounded-[10px] bg-black/80 border border-white/15 backdrop-blur-md text-slate-200 transition-colors hover:bg-zinc-900/95 hover:border-teal-400/45 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <Minus className="h-[13px] w-[13px]" strokeWidth={2} />
        </button>

        <button
          type="button"
          onClick={handleZoomIn}
          disabled={zoom >= 2.2}
          title={isEn ? "Zoom in" : "Phóng to"}
          aria-label={isEn ? "Zoom in" : "Phóng to"}
          className="inline-flex h-[30px] w-[30px] sm:h-[34px] sm:w-[34px] items-center justify-center rounded-[10px] bg-black/80 border border-white/15 backdrop-blur-md text-slate-200 transition-colors hover:bg-zinc-900/95 hover:border-teal-400/45 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <Plus className="h-[13px] w-[13px]" strokeWidth={2} />
        </button>

        <button
          type="button"
          onClick={handleReset}
          title={isEn ? "Reset view to 0°" : "Đặt lại góc 0°"}
          aria-label={isEn ? "Reset view to 0°" : "Đặt lại góc 0°"}
          className="inline-flex h-[30px] w-[30px] sm:h-[34px] sm:w-[34px] items-center justify-center rounded-[10px] bg-black/80 border border-white/15 backdrop-blur-md text-slate-200 transition-colors hover:bg-zinc-900/95 hover:border-teal-400/45 hover:text-white cursor-pointer"
        >
          <RotateCcw className="h-[13px] w-[13px]" strokeWidth={2} />
        </button>
      </div>

      {/* Bottom HUD: Quick Angle Presets (Desktop) / Drag Hint + Inspect Specs Trigger */}
      <div className="pointer-events-none absolute inset-x-[10px] bottom-[12px] sm:inset-x-[14px] sm:bottom-[16px] z-10 flex items-center justify-between gap-[8px]">
        {/* Left: Quick Angle Presets on Desktop Hero (hidden on compact / tiny mobile to stay clean) */}
        {!compact && (
          <div className="pointer-events-auto hidden md:inline-flex items-center gap-[4px] rounded-full bg-black/80 border border-white/15 backdrop-blur-md p-[3px]">
            {ANGLE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePresetClick(preset.progress)}
                className="rounded-full px-[10px] py-[4px] text-[11px] font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
              >
                {isEn ? preset.labelEn : preset.labelVi}
              </button>
            ))}
          </div>
        )}

        {/* Compact modal keeps an always-visible drag caption inside the bottom bar */}
        {compact && (
          <div className="mx-auto inline-flex items-center rounded-full bg-black/80 border border-teal-400/25 backdrop-blur-md px-[12px] py-[5px] text-[11px] font-medium text-slate-100 whitespace-nowrap">
            <span>
              {isEn
                ? "↔ Drag left/right to rotate product"
                : "↔ Kéo chuột trái/phải để xoay xem sản phẩm"}
            </span>
          </div>
        )}

        {/* Right: Optional Quick-View Specs & Drivers Button */}
        {onInspectDetails && (
          <button
            type="button"
            onClick={onInspectDetails}
            className="pointer-events-auto ml-auto md:ml-0 rgb-hover-pill inline-flex shrink-0 items-center gap-[5px] rounded-full bg-black/80 border border-white/15 backdrop-blur-md px-[11px] sm:px-[13px] py-[6px] sm:py-[7px] text-[11px] sm:text-[12px] font-medium text-porcelain/90 hover:text-porcelain transition-colors cursor-pointer"
          >
            <Info className="h-[13px] w-[13px] text-ash" strokeWidth={1.75} />
            <span>{isEn ? "Specs & Drivers" : "Xem nhanh"}</span>
          </button>
        )}
      </div>

      {/* Subtle Bottom Hairline Orbit Progress Bar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[2px] bg-white/10">
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-gradient-to-r from-[#2dd4bf]/70 via-[#38bdf8] to-[#2dd4bf] will-change-transform"
          style={{ transform: "scaleX(0.02)" }}
        />
      </div>
    </div>
  );
}
