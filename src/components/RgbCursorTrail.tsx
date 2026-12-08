"use client";

import { useEffect, useRef } from "react";

interface TrailPoint {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  hue: number;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  age: number;
  maxAge: number;
  hue: number;
}

interface ClickRipple {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  hue: number;
}

export function RgbCursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    // Only enable on devices with a fine pointer (mouse/trackpad) and without reduced-motion preference
    const finePointer = window.matchMedia("(pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!finePointer.matches || reducedMotion.matches) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const points: TrailPoint[] = [];
    const sparks: SparkParticle[] = [];
    const ripples: ClickRipple[] = [];

    let hue = 330; // Starts near gaming magenta-pink
    let lastX = -100;
    let lastY = -100;
    let pointerX = -100;
    let pointerY = -100;
    let pointerActive = false;
    let glowOpacity = 0;
    let lastMoveTime = 0;

    let rafId: number | null = null;
    let lastFrameTime = performance.now();

    const startLoop = () => {
      if (rafId !== null) return;
      lastFrameTime = performance.now();
      rafId = window.requestAnimationFrame(render);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;

      const x = event.clientX;
      const y = event.clientY;
      pointerX = x;
      pointerY = y;
      pointerActive = true;
      lastMoveTime = performance.now();

      const dx = lastX < 0 ? 0 : x - lastX;
      const dy = lastY < 0 ? 0 : y - lastY;
      const dist = Math.hypot(dx, dy);

      // Advance RGB hue smoothly with distance traveled
      hue = (hue + Math.min(dist * 0.45, 14) + 1.2) % 360;

      // Interpolate intermediate points on fast flicks for a silky curve
      if (lastX >= 0 && dist > 12) {
        const steps = Math.min(Math.floor(dist / 8), 8);
        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          points.push({
            x: lastX + dx * t,
            y: lastY + dy * t,
            age: 0,
            maxAge: 280,
            hue: (hue - (1 - t) * 10 + 360) % 360,
          });
        }
      } else {
        points.push({
          x,
          y,
          age: 0,
          maxAge: 280,
          hue,
        });
      }

      // Cap trail array for guaranteed O(1) memory & 60fps performance
      if (points.length > 48) {
        points.splice(0, points.length - 48);
      }

      // Emit subtle micro-sparks on brisk gaming flicks
      if (dist > 14 && sparks.length < 36) {
        const count = dist > 45 ? 2 : 1;
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 0.25 + Math.random() * 0.85;
          sparks.push({
            x: x + (Math.random() - 0.5) * 4,
            y: y + (Math.random() - 0.5) * 4,
            vx: Math.cos(angle) * speed - dx * 0.018,
            vy: Math.sin(angle) * speed - dy * 0.018,
            radius: 1.1 + Math.random() * 1.4,
            age: 0,
            maxAge: 320 + Math.random() * 220,
            hue: (hue + (Math.random() - 0.5) * 40 + 360) % 360,
          });
        }
      }

      lastX = x;
      lastY = y;
      startLoop();
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;

      const x = event.clientX;
      const y = event.clientY;
      pointerX = x;
      pointerY = y;
      pointerActive = true;
      lastMoveTime = performance.now();

      // Subtle RGB click pulse ring + micro-burst ("Click là mê")
      ripples.push({
        x,
        y,
        age: 0,
        maxAge: 360,
        hue,
      });

      const burstCount = 8;
      for (let i = 0; i < burstCount; i++) {
        const angle = (Math.PI * 2 * i) / burstCount + (Math.random() - 0.5) * 0.35;
        const speed = 1.1 + Math.random() * 1.3;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 1.4 + Math.random() * 1.2,
          age: 0,
          maxAge: 340 + Math.random() * 160,
          hue: (hue + i * 32) % 360,
        });
      }

      startLoop();
    };

    const handlePointerLeave = () => {
      pointerActive = false;
      lastX = -100;
      lastY = -100;
      startLoop();
    };

    const render = (now: number) => {
      const dt = Math.min(now - lastFrameTime, 40);
      lastFrameTime = now;

      ctx.clearRect(0, 0, width, height);

      // Slowly drift idle cursor halo hue
      hue = (hue + dt * 0.045) % 360;

      // Smooth fade in while moving, and gentle fade out after 1.4s idle
      const isRecentlyActive = pointerActive && now - lastMoveTime < 1400;
      const targetGlow = isRecentlyActive ? 1 : 0;
      glowOpacity += (targetGlow - glowOpacity) * Math.min(dt * 0.014, 1);

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // 1. Soft RGB ambient cursor halo
      if (glowOpacity > 0.01 && pointerX >= 0 && pointerY >= 0) {
        const glowRadius = 34;
        const grad = ctx.createRadialGradient(
          pointerX,
          pointerY,
          0,
          pointerX,
          pointerY,
          glowRadius
        );
        grad.addColorStop(0, `hsla(${hue}, 100%, 70%, ${0.22 * glowOpacity})`);
        grad.addColorStop(
          0.45,
          `hsla(${(hue + 55) % 360}, 100%, 60%, ${0.1 * glowOpacity})`
        );
        grad.addColorStop(1, "hsla(0, 0%, 0%, 0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pointerX, pointerY, glowRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Age & prune trail points
      for (let i = points.length - 1; i >= 0; i--) {
        points[i].age += dt;
        if (points[i].age >= points[i].maxAge) {
          points.splice(i, 1);
        }
      }

      // 3. Draw smooth tapered RGB laser-ribbon trail
      if (points.length >= 2) {
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        for (let i = 1; i < points.length; i++) {
          const prev = points[i - 1];
          const curr = points[i];
          const life = 1 - curr.age / curr.maxAge;
          const tailFactor = i / points.length;
          const strength = life * tailFactor;

          if (strength <= 0.01) continue;

          // Outer soft RGB glow stroke
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.strokeStyle = `hsla(${curr.hue}, 100%, 60%, ${strength * 0.34})`;
          ctx.lineWidth = Math.max(1.2, strength * 11);
          ctx.stroke();

          // Sharp luminous RGB core stroke
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.strokeStyle = `hsla(${curr.hue}, 100%, 78%, ${strength * 0.88})`;
          ctx.lineWidth = Math.max(0.7, strength * 2.8);
          ctx.stroke();
        }
      }

      // 4. Update & draw micro-spark particles
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.age += dt;
        if (s.age >= s.maxAge) {
          sparks.splice(i, 1);
          continue;
        }

        const step = dt / 16.67;
        s.x += s.vx * step;
        s.y += s.vy * step;
        s.vx *= 0.96;
        s.vy *= 0.96;

        const life = 1 - s.age / s.maxAge;
        const r = s.radius * life;

        ctx.beginPath();
        ctx.arc(s.x, s.y, r * 2.2, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${s.hue}, 100%, 62%, ${life * 0.28})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${s.hue}, 100%, 84%, ${life * 0.9})`;
        ctx.fill();
      }

      // 5. Update & draw click RGB ripple rings
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.age += dt;
        if (r.age >= r.maxAge) {
          ripples.splice(i, 1);
          continue;
        }

        const progress = r.age / r.maxAge;
        const eased = 1 - Math.pow(1 - progress, 3);
        const radius = 6 + eased * 28;
        const alpha = (1 - progress) * 0.55;

        ctx.beginPath();
        ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `hsla(${(r.hue + progress * 90) % 360}, 100%, 66%, ${alpha})`;
        ctx.lineWidth = 1.5 * (1 - progress * 0.5);
        ctx.stroke();
      }

      ctx.restore();

      // Keep running only while trail/sparks/ripples or active halo need drawing (0% idle CPU)
      const hasMotion =
        points.length > 0 ||
        sparks.length > 0 ||
        ripples.length > 0 ||
        isRecentlyActive ||
        glowOpacity > 0.01;

      if (hasMotion) {
        rafId = window.requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
        rafId = null;
      }
    };

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    window.addEventListener("blur", handlePointerLeave);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("mouseleave", handlePointerLeave);
      window.removeEventListener("blur", handlePointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60]"
    />
  );
}
