"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { AnimatePresence, motion } from "framer-motion";
import {
  Compass,
  Disc,
  Globe,
  Move,
  Orbit,
  Pause,
  Play,
  Sparkles,
  X,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { getUiCopy } from "@/data/translations";
import {
  buildGalaxyScene,
  type Disposable,
  type GalaxyModelHandles,
} from "./galaxy/builders";
import { APPLE_EASE } from "./motion";

export type GalaxyCameraPreset = "overview" | "blackhole" | "planet" | "arm";

interface GalaxyBackgroundProps {
  explorerMode?: boolean;
  onExitExplorer?: () => void;
}

export function GalaxyBackground({
  explorerMode = false,
  onExitExplorer,
}: GalaxyBackgroundProps) {
  const { lang } = useLanguage();
  const copy = getUiCopy(lang).galaxyExplorer;

  const mountRef = useRef<HTMLDivElement>(null);
  const [fallbackMode, setFallbackMode] = useState(false);
  const [activePreset, setActivePreset] =
    useState<GalaxyCameraPreset>("overview");
  const [isPaused, setIsPaused] = useState(false);

  // Refs synced cleanly into the WebGL rAF loop without recreating the Three.js context
  const explorerModeRef = useRef(explorerMode);
  const presetRef = useRef<GalaxyCameraPreset>("overview");
  const isPausedRef = useRef(false);
  const presetTriggerRef = useRef(0);

  useEffect(() => {
    explorerModeRef.current = explorerMode;
    if (explorerMode) {
      setActivePreset("overview");
      presetRef.current = "overview";
      presetTriggerRef.current += 1;
    } else {
      setIsPaused(false);
      isPausedRef.current = false;
    }
  }, [explorerMode]);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  // Escape key & scroll lock while inspecting 3D Galaxy Explorer Mode
  useEffect(() => {
    if (!explorerMode) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onExitExplorer?.();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [explorerMode, onExitExplorer]);

  const selectPreset = (preset: GalaxyCameraPreset) => {
    setActivePreset(preset);
    presetRef.current = preset;
    presetTriggerRef.current += 1;
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
        stencil: false,
        depth: true,
      });
    } catch {
      setFallbackMode(true);
      return;
    }

    const isMobile = window.innerWidth < 768;
    // Full crisp HiDPI rendering (up to 2.0x native pixel ratio on desktop)
    const getCappedDpr = (w: number) =>
      Math.min(window.devicePixelRatio || 1, w < 768 ? 1.5 : 2.0);

    let dpr = getCappedDpr(window.innerWidth);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x020207, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020207);

    const camera = new THREE.PerspectiveCamera(
      52,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.15,
      260
    );
    camera.position.set(0.4, 8.2, 20.5);

    // =========================================================================
    // Build Complete 3D Galaxy Model (Black Hole, Spiral Arms, Planets, Belt)
    // =========================================================================
    const disposables: Disposable[] = [];
    const galaxyModel: GalaxyModelHandles = buildGalaxyScene(
      scene,
      disposables,
      isMobile,
      dpr
    );

    // =========================================================================
    // HDR Crisp MSAA 4x Post-Processing Pipeline (RenderPass + Tight Bloom + Output)
    // =========================================================================
    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    let msaaRenderTarget: THREE.WebGLRenderTarget | null = null;
    try {
      msaaRenderTarget = new THREE.WebGLRenderTarget(
        Math.floor(window.innerWidth * dpr),
        Math.floor(window.innerHeight * dpr),
        {
          type: THREE.HalfFloatType,
          samples: isMobile ? 2 : 4,
        }
      );
      composer = new EffectComposer(renderer, msaaRenderTarget);
      composer.setPixelRatio(dpr);
      composer.setSize(window.innerWidth, window.innerHeight);

      const renderPass = new RenderPass(scene, camera);
      composer.addPass(renderPass);

      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        isMobile ? 0.30 : 0.40, // tighter bloom strength keeps planet micro-details razor crisp
        0.32, // tighter bloom radius prevents soft haze around planet edges
        0.78 // high threshold so only true incandescent HDR highlights bloom
      );
      composer.addPass(bloomPass);

      const outputPass = new OutputPass();
      composer.addPass(outputPass);
    } catch {
      msaaRenderTarget?.dispose();
      msaaRenderTarget = null;
      composer = null;
      bloomPass = null;
    }

    // =========================================================================
    // Interactive OrbitControls (Active Only in 3D Galaxy Explorer Mode)
    // =========================================================================
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.enablePan = false;
    controls.minDistance = 4.2;
    controls.maxDistance = 38.0;
    controls.rotateSpeed = 0.72;
    controls.zoomSpeed = 0.85;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.28;
    controls.enabled = explorerModeRef.current;

    let userInteractingWithOrbit = false;
    let isPresetFlying = false;
    let lastHandledPresetTrigger = presetTriggerRef.current;

    const handleControlStart = () => {
      userInteractingWithOrbit = true;
      isPresetFlying = false;
      controls.autoRotate = false;
    };
    const handleControlEnd = () => {
      userInteractingWithOrbit = false;
    };
    controls.addEventListener("start", handleControlStart);
    controls.addEventListener("end", handleControlEnd);

    // =========================================================================
    // Cinematic Scroll-Driven 3D Fly-Through Spline (Normal Store Mode)
    // =========================================================================
    const galaxyCenter = galaxyModel.galaxyGroup.position.clone();
    const scrollCamCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0.4, 8.2, 20.5),   // Hero: grand tilted 3D galaxy + Chronos right, Nova left
        new THREE.Vector3(8.6, 5.4, 16.4),   // Highlights: gliding toward Ringed Gas Giant
        new THREE.Vector3(11.4, 2.3, 7.8),   // Products: dramatic low grazing sweep across spiral arms & jets
        new THREE.Vector3(-8.4, 4.5, 13.8),  // Trust & Driver Hub: sweeping past Nova Prime & Black Hole
        new THREE.Vector3(-2.4, 11.2, 19.8), // Storefront & Footer: majestic high 3D overview
      ],
      false,
      "catmullrom",
      0.5
    );

    const scrollTargetCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0.0, -0.7, -2.0),
        new THREE.Vector3(2.4, -0.4, -1.6),
        new THREE.Vector3(0.4, -0.1, -1.8),
        new THREE.Vector3(-2.0, -0.3, -1.8),
        new THREE.Vector3(0.0, -0.5, -2.0),
      ],
      false,
      "catmullrom",
      0.5
    );

    let targetMouseX = 0;
    let targetMouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let targetScroll = 0;
    let smoothScroll = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      targetMouseX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      targetMouseY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };

    const handleScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      targetScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    const handleResize = () => {
      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, 1);
      dpr = getCappedDpr(w);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h);
      if (composer) {
        composer.setPixelRatio(dpr);
        composer.setSize(w, h);
      }
      if (bloomPass) {
        bloomPass.setSize(w, h);
      }
      galaxyModel.setPixelRatio(dpr);
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setFallbackMode(true);
    };
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);

    handleScroll();
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });

    // Reusable scratch vectors for zero per-frame allocations
    const desiredCamPos = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();
    const planetWorld = new THREE.Vector3();
    const planetOutward = new THREE.Vector3();
    const planetTangent = new THREE.Vector3();
    const currentLookTarget = new THREE.Vector3(0, -0.7, -2.0);

    let wasExplorerMode = explorerModeRef.current;
    let rafId = 0;
    let elapsed = 0;
    let lastTime = performance.now();

    const computePresetPose = (preset: GalaxyCameraPreset) => {
      if (preset === "blackhole") {
        // Iconic Interstellar Gargantua ~17° grazing angle relative to the tilted galactic plane
        desiredTarget.copy(galaxyCenter);
        desiredCamPos.set(
          galaxyCenter.x + 3.6,
          galaxyCenter.y - 2.1,
          galaxyCenter.z + 7.8
        );
      } else if (preset === "planet") {
        // Cassini-style oblique equatorial showcase of Chronos, its shadow-cast rings, moon & Black Hole in the backdrop!
        galaxyModel.chronosGroup.getWorldPosition(planetWorld);
        planetOutward.subVectors(planetWorld, galaxyCenter).normalize();
        planetTangent.set(-planetOutward.z, 0, planetOutward.x).normalize();
        desiredTarget.copy(planetWorld);
        desiredCamPos
          .copy(planetWorld)
          .addScaledVector(planetOutward, 5.4)
          .addScaledVector(planetTangent, 2.8)
          .add(new THREE.Vector3(0, 1.35, 0));
      } else if (preset === "arm") {
        // Sweeping cinematic low-angle glide past molten Nova Prime looking back across the glowing spiral arm toward the Black Hole
        galaxyModel.novaGroup.getWorldPosition(planetWorld);
        planetOutward.subVectors(planetWorld, galaxyCenter).normalize();
        desiredTarget.copy(galaxyCenter).lerp(planetWorld, 0.52);
        desiredCamPos
          .copy(planetWorld)
          .addScaledVector(planetOutward, 4.8)
          .add(new THREE.Vector3(0, 2.2, 2.4));
      } else {
        // "overview"
        desiredTarget.copy(galaxyCenter);
        desiredCamPos.set(0.6, 10.6, 22.8);
      }
    };

    const renderFrame = (now: number) => {
      rafId = window.requestAnimationFrame(renderFrame);
      if (document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.max(0, Math.min(0.05, (now - lastTime) / 1000));
      lastTime = now;

      const isExplorer = explorerModeRef.current;
      const shouldStepTime =
        !prefersReducedMotion && !(isExplorer && isPausedRef.current);
      if (shouldStepTime) {
        elapsed += dt;
      }

      // 1. Update all 3D Galaxy geometry, shaders, planets, rings, shadows, asteroids & jets
      galaxyModel.update(
        elapsed,
        shouldStepTime ? dt : 0,
        camera,
        !shouldStepTime
      );

      // Slow cosmic drift of deep starfield dome & companion distant galaxies
      galaxyModel.deepStars.rotation.y = elapsed * 0.008 + smoothScroll * 0.18;
      galaxyModel.deepStars.rotation.x = smoothScroll * 0.09;
      for (const dg of galaxyModel.distantGalaxies) {
        dg.rotation.y += (shouldStepTime ? dt : 0) * 0.035;
      }

      // 2. Handle Explorer Mode <-> Scroll Showcase Mode transitions
      if (isExplorer !== wasExplorerMode) {
        wasExplorerMode = isExplorer;
        controls.enabled = isExplorer;
        if (isExplorer) {
          controls.target.copy(currentLookTarget);
          controls.autoRotate = !prefersReducedMotion;
          isPresetFlying = true;
          lastHandledPresetTrigger = presetTriggerRef.current;
        } else {
          isPresetFlying = false;
          controls.autoRotate = false;
        }
      }

      const damp = 1 - Math.exp(-3.4 * dt);
      smoothMouseX += (targetMouseX - smoothMouseX) * damp;
      smoothMouseY += (targetMouseY - smoothMouseY) * damp;
      smoothScroll = THREE.MathUtils.clamp(
        smoothScroll + (targetScroll - smoothScroll) * damp,
        0,
        1
      );

      if (isExplorer) {
        // Trigger smooth flight when user clicks a preset pill
        if (presetTriggerRef.current !== lastHandledPresetTrigger) {
          lastHandledPresetTrigger = presetTriggerRef.current;
          isPresetFlying = true;
          controls.autoRotate =
            !prefersReducedMotion && presetRef.current !== "planet";
        }

        if (isPresetFlying && !userInteractingWithOrbit) {
          computePresetPose(presetRef.current);
          const flyDamp = 1 - Math.exp(-4.2 * dt);
          camera.position.lerp(desiredCamPos, flyDamp);
          controls.target.lerp(desiredTarget, flyDamp);

          if (
            presetRef.current !== "planet" &&
            camera.position.distanceTo(desiredCamPos) < 0.08 &&
            controls.target.distanceTo(desiredTarget) < 0.08
          ) {
            isPresetFlying = false;
          }
        } else if (
          presetRef.current === "planet" &&
          !userInteractingWithOrbit &&
          shouldStepTime
        ) {
          // Gently keep tracking the moving ringed gas giant when Planet preset is active
          galaxyModel.chronosGroup.getWorldPosition(planetWorld);
          controls.target.lerp(planetWorld, 1 - Math.exp(-3.0 * dt));
        }

        controls.autoRotate =
          !prefersReducedMotion &&
          !isPausedRef.current &&
          !userInteractingWithOrbit &&
          !isPresetFlying &&
          presetRef.current !== "planet";
        controls.update();
        currentLookTarget.copy(controls.target);
      } else {
        // Showcase Scroll Mode: silky Catmull-Rom 3D fly-through + cursor parallax
        const tScroll = THREE.MathUtils.clamp(smoothScroll, 0, 1);
        scrollCamCurve.getPoint(tScroll, desiredCamPos);
        scrollTargetCurve.getPoint(tScroll, desiredTarget);

        desiredCamPos.x += smoothMouseX * 1.65;
        desiredCamPos.y +=
          -smoothMouseY * 1.05 + Math.sin(elapsed * 0.22) * 0.24;
        desiredTarget.x += smoothMouseX * 0.42;

        const camDamp = 1 - Math.exp(-4.8 * dt);
        camera.position.lerp(desiredCamPos, camDamp);
        currentLookTarget.lerp(desiredTarget, camDamp);
        camera.lookAt(currentLookTarget);
      }

      // 3. Render via HDR Bloom Composer (with clean fallback)
      if (composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
    };

    // Paint initial frame immediately
    galaxyModel.update(0, 0, camera, false);
    camera.lookAt(currentLookTarget);
    if (composer) {
      composer.render();
    } else {
      renderer.render(scene, camera);
    }
    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener(
        "webglcontextlost",
        handleContextLost
      );
      controls.removeEventListener("start", handleControlStart);
      controls.removeEventListener("end", handleControlEnd);
      controls.dispose();

      for (const item of disposables) {
        item.dispose();
      }
      bloomPass?.dispose();
      composer?.dispose();
      msaaRenderTarget?.dispose();
      renderer.dispose();

      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const presetItems: {
    id: GalaxyCameraPreset;
    label: string;
    icon: typeof Compass;
  }[] = [
    { id: "overview", label: copy.presets.overview, icon: Compass },
    { id: "blackhole", label: copy.presets.blackhole, icon: Disc },
    { id: "planet", label: copy.presets.planet, icon: Orbit },
    { id: "arm", label: copy.presets.arm, icon: Sparkles },
  ];

  return (
    <div
      aria-hidden={!explorerMode}
      className={`fixed inset-0 overflow-hidden bg-[#020207] transition-[z-index] ${
        explorerMode ? "z-50 pointer-events-auto" : "z-0 pointer-events-none"
      }`}
    >
      {fallbackMode ? (
        <div
          className="h-full w-full"
          style={{
            background:
              "radial-gradient(ellipse 80% 55% at 50% 40%, rgba(56, 242, 255, 0.22), rgba(139, 92, 246, 0.16) 45%, rgba(2, 2, 7, 1) 82%)",
          }}
        />
      ) : (
        <div
          ref={mountRef}
          className={`h-full w-full ${
            explorerMode ? "cursor-grab active:cursor-grabbing" : ""
          }`}
        />
      )}

      {/* Balanced browsing-mode readability veil: gently cushions central text column while keeping side flanks & 3D planets vivid */}
      {!explorerMode && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 68% 36% at 50% 16%, rgba(2,2,7,0.62) 0%, rgba(2,2,7,0.28) 55%, rgba(2,2,7,0) 100%), linear-gradient(90deg, rgba(2,2,7,0.12) 0%, rgba(2,2,7,0.42) 24%, rgba(2,2,7,0.46) 50%, rgba(2,2,7,0.42) 76%, rgba(2,2,7,0.12) 100%), radial-gradient(ellipse 95% 90% at 50% 50%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.34) 100%)",
          }}
        />
      )}

      {/* Minimal Apple Dark Glass HUD when 3D Galaxy Explorer Mode is Active */}
      <AnimatePresence>
        {explorerMode && (
          <>
            {/* Top Bar: Title Badge + Exit Button */}
            <motion.div
              key="galaxy-explorer-top"
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.36, ease: APPLE_EASE }}
              className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-start justify-between gap-12 p-16 sm:p-24"
            >
              <div className="pointer-events-auto inline-flex flex-col gap-4 rounded-2xl bg-graphite/80 backdrop-blur-[18px] border border-steel/80 px-16 py-10">
                <div className="inline-flex items-center gap-8">
                  <Globe
                    className="h-[15px] w-[15px] text-[#38f2ff]"
                    strokeWidth={1.75}
                  />
                  <span className="font-sf-pro-display text-[13px] font-semibold tracking-[0.06em] text-porcelain uppercase">
                    {copy.hudTitle}
                  </span>
                </div>
                <p className="inline-flex items-center gap-6 text-[11px] sm:text-utility-nav text-ash">
                  <Move className="h-[12px] w-[12px] shrink-0 text-porcelain/70" />
                  <span>{copy.hudHint}</span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => onExitExplorer?.()}
                aria-label={copy.exitAria}
                className="rgb-hover-pill pointer-events-auto inline-flex items-center gap-8 rounded-full-5 bg-graphite/85 backdrop-blur-[18px] border border-steel px-16 py-10 text-body font-medium text-porcelain transition-colors hover:bg-carbon cursor-pointer"
              >
                <X className="h-[16px] w-[16px]" strokeWidth={1.8} />
                <span>{copy.exitLabel}</span>
              </button>
            </motion.div>

            {/* Bottom Floating Camera Preset Dock */}
            <motion.div
              key="galaxy-explorer-dock"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 18 }}
              transition={{ duration: 0.38, ease: APPLE_EASE }}
              className="pointer-events-none fixed inset-x-0 bottom-16 sm:bottom-24 z-50 flex justify-center px-16"
            >
              <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-6 sm:gap-8 rounded-full-5 bg-graphite/85 backdrop-blur-[18px] border border-steel/90 p-6 sm:p-8">
                {presetItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePreset === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectPreset(item.id)}
                      className={`rgb-hover-pill relative inline-flex items-center gap-6 rounded-full-5 border border-transparent px-12 sm:px-14 py-7 text-utility-nav sm:text-body font-medium transition-colors cursor-pointer ${
                        isActive
                          ? "text-porcelain"
                          : "text-ash hover:text-porcelain"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="galaxyPresetActive"
                          transition={{ duration: 0.32, ease: APPLE_EASE }}
                          className="absolute inset-0 rounded-full-5 bg-carbon border border-steel"
                        />
                      )}
                      <Icon
                        className={`relative z-10 h-[14px] w-[14px] ${
                          isActive ? "text-[#38f2ff]" : "text-current"
                        }`}
                        strokeWidth={1.75}
                      />
                      <span className="relative z-10 whitespace-nowrap">
                        {item.label}
                      </span>
                    </button>
                  );
                })}

                <div
                  aria-hidden="true"
                  className="mx-2 hidden sm:block h-[20px] w-[1px] bg-steel/80"
                />

                <button
                  type="button"
                  onClick={() => setIsPaused((prev) => !prev)}
                  aria-label={isPaused ? copy.resumeAria : copy.pauseAria}
                  aria-pressed={isPaused}
                  className="rgb-hover-pill inline-flex h-[34px] w-[34px] items-center justify-center rounded-full-5 bg-carbon/90 border border-steel text-porcelain hover:text-[#38f2ff] transition-colors cursor-pointer"
                >
                  {isPaused ? (
                    <Play
                      className="h-[14px] w-[14px] translate-x-[1px]"
                      fill="currentColor"
                      strokeWidth={1.5}
                    />
                  ) : (
                    <Pause
                      className="h-[14px] w-[14px]"
                      fill="currentColor"
                      strokeWidth={1.5}
                    />
                  )}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
