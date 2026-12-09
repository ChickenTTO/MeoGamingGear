"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

// =============================================================================
// Custom GLSL Shaders for Volumetric 3D Spiral Galaxy, Starfield & Nebula Dust
// =============================================================================

const GALAXY_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;

  attribute float aScale;
  attribute vec3 aRandomness;
  attribute float aRadius;
  attribute float aTwinkle;
  attribute float aStarType;

  varying vec3 vColor;
  varying float vTwinkle;
  varying float vStarType;

  void main() {
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);

    // Differential Keplerian orbital spin: inner spiral core spins faster than outer arms
    float angle = atan(modelPosition.x, modelPosition.z);
    float distFromCenter = length(modelPosition.xz);
    float angularVel = (1.0 / (0.42 + distFromCenter * 0.34)) * 0.22;
    float nextAngle = angle + uTime * angularVel;

    modelPosition.x = sin(nextAngle) * distFromCenter;
    modelPosition.z = cos(nextAngle) * distFromCenter;

    // Gentle organic vertical breathing wave along the spiral disk
    modelPosition.y += sin(uTime * 0.45 + aRadius * 1.4 + aTwinkle * 6.2831) * 0.08;

    // Add 3D arm dispersion
    modelPosition.xyz += aRandomness;

    vec4 viewPosition = viewMatrix * modelPosition;
    vec4 projectedPosition = projectionMatrix * viewPosition;
    gl_Position = projectedPosition;

    // Smooth stellar shimmer
    float twinkle = 0.74 + 0.26 * sin(uTime * (1.2 + aTwinkle * 2.4) + aTwinkle * 40.0);
    vTwinkle = twinkle;
    vColor = color;
    vStarType = aStarType;

    // Perspective-attenuated ultra-fine astronomical pinpoint size
    float size = aScale * uPixelRatio * (0.82 + 0.18 * twinkle);
    gl_PointSize = clamp(size * (86.0 / max(-viewPosition.z, 2.0)), 1.0, 24.0);
  }
`;

const GALAXY_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vTwinkle;
  varying float vStarType;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    // Optical starlight pinpoint core + smooth airy glow falloff
    float core = pow(clamp(1.0 - dist * 2.0, 0.0, 1.0), 4.0);
    float halo = pow(clamp(1.0 - dist * 2.0, 0.0, 1.0), 1.65) * 0.34;

    // Subtle 4-point astronomical diffraction spikes on bright hero stars (aStarType > 0.90)
    float spike = 0.0;
    if (vStarType > 0.90) {
      float sx = exp(-abs(uv.y) * 28.0) * exp(-abs(uv.x) * 5.8);
      float sy = exp(-abs(uv.x) * 28.0) * exp(-abs(uv.y) * 5.8);
      spike = (sx + sy) * 0.44;
    }

    float intensity = (core + halo + spike) * vTwinkle * 0.82;
    vec3 finalColor = mix(vColor, vec3(1.0, 0.99, 1.0), core * 0.58);

    gl_FragColor = vec4(finalColor * intensity, intensity);
  }
`;

const NEBULA_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;

  attribute float aScale;
  attribute float aPhase;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);

    float angle = atan(modelPosition.x, modelPosition.z);
    float dist = length(modelPosition.xz);
    float nextAngle = angle + uTime * (0.12 / (0.65 + dist * 0.3));

    modelPosition.x = sin(nextAngle) * dist;
    modelPosition.z = cos(nextAngle) * dist;
    modelPosition.y += sin(uTime * 0.25 + aPhase) * 0.16;

    vec4 viewPosition = viewMatrix * modelPosition;
    gl_Position = projectionMatrix * viewPosition;

    vColor = color;
    vAlpha = 0.78 + 0.22 * sin(uTime * 0.35 + aPhase);
    gl_PointSize = clamp(aScale * uPixelRatio * (180.0 / max(-viewPosition.z, 2.5)), 24.0, 260.0);
  }
`;

const NEBULA_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    // Ultra-soft Gaussian gas cloud for rich volumetric Milky Way depth
    float cloud = exp(-dist * dist * 12.5);
    float alpha = cloud * 0.092 * vAlpha;

    gl_FragColor = vec4(vColor * alpha, alpha);
  }
`;

const STARFIELD_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;

  attribute float aScale;
  attribute float aPhase;

  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec4 viewPosition = viewMatrix * modelMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * viewPosition;

    vColor = color;
    vTwinkle = 0.55 + 0.45 * sin(uTime * (0.8 + mod(aPhase, 1.8)) + aPhase * 15.0);

    gl_PointSize = clamp(aScale * uPixelRatio * (105.0 / max(-viewPosition.z, 4.0)), 1.0, 9.5);
  }
`;

const STARFIELD_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float strength = pow(clamp(1.0 - dist * 2.0, 0.0, 1.0), 2.5) * vTwinkle;
    gl_FragColor = vec4(vColor * strength, strength * 0.9);
  }
`;

const CYBER_GRID_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const CYBER_GRID_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;

  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    // Smooth scrolling neon floor grid lines
    vec2 gridCoord = vWorldPos.xz * 0.42 + vec2(0.0, uTime * 0.35 + uScroll * 8.0);
    vec2 cell = abs(fract(gridCoord - 0.5) - 0.5) / max(fwidth(gridCoord), 0.001);
    float line = 1.0 - min(min(cell.x, cell.y), 1.0);

    // Major accent lines every 4 cells
    vec2 majorCoord = gridCoord * 0.25;
    vec2 majorCell = abs(fract(majorCoord - 0.5) - 0.5) / max(fwidth(majorCoord), 0.001);
    float majorLine = 1.0 - min(min(majorCell.x, majorCell.y), 1.0);

    // Smooth radial fade into pure cosmic black so no hard plane edges ever appear
    float radial = length((vUv - 0.5) * 2.0);
    float mask = smoothstep(1.0, 0.18, radial);

    vec3 cyan = vec3(0.18, 0.88, 0.96);
    vec3 violet = vec3(0.56, 0.36, 0.98);
    vec3 col = mix(cyan, violet, clamp(vUv.y * 1.1, 0.0, 1.0));

    float alpha = (line * 0.11 + majorLine * 0.15) * mask;
    gl_FragColor = vec4(col * alpha, alpha);
  }
`;

interface FloatingArtifact {
  group: THREE.Group;
  basePos: THREE.Vector3;
  rotSpeed: THREE.Vector3;
  bobAmp: number;
  bobSpeed: number;
  phase: number;
  scrollParallaxY: number;
  subAnim?: (t: number) => void;
}

interface ShootingStar {
  line: THREE.Line;
  material: THREE.LineBasicMaterial;
  startPos: THREE.Vector3;
  direction: THREE.Vector3;
  speed: number;
  length: number;
  progress: number;
  active: boolean;
  cooldown: number;
}

export function GalaxyBackground() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: "high-performance",
        stencil: false,
        depth: false,
      });
    } catch {
      setFallbackMode(true);
      return;
    }

    const isMobile = window.innerWidth < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 1);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      54,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      160
    );
    camera.position.set(0, 5.8, 15.2);

    // Master tilted galactic group for dramatic 3D perspective depth framing the Hero & page
    const galaxyGroup = new THREE.Group();
    galaxyGroup.rotation.x = 0.4;
    galaxyGroup.rotation.z = -0.16;
    galaxyGroup.position.set(0, -1.0, -2.4);
    scene.add(galaxyGroup);

    // =========================================================================
    // 1. 3D Logarithmic Spiral Galaxy Core & Arms
    // =========================================================================
    const spiralCount = isMobile ? 9000 : 18500;
    const branches = 5;
    const maxRadius = 15.5;
    const spinFactor = 1.18;

    const positions = new Float32Array(spiralCount * 3);
    const colors = new Float32Array(spiralCount * 3);
    const scales = new Float32Array(spiralCount);
    const randomness = new Float32Array(spiralCount * 3);
    const radii = new Float32Array(spiralCount);
    const twinkles = new Float32Array(spiralCount);
    const starTypes = new Float32Array(spiralCount);

    // Cosmic palette harmonized with ATK RS7 Air cyan & Meo Gaming Gear RGB
    const cCore = new THREE.Color("#fff5e6");
    const cInnerCyan = new THREE.Color("#38f2ff");
    const cMidBlue = new THREE.Color("#3b82f6");
    const cOuterViolet = new THREE.Color("#8b5cf6");
    const cEdgeMagenta = new THREE.Color("#f43f8e");
    const cDeepIndigo = new THREE.Color("#1e1b4b");
    const mixed = new THREE.Color();

    for (let i = 0; i < spiralCount; i++) {
      const i3 = i * 3;

      // Concentrate density near core and along spiral arms while filling outer halo
      const rNorm = Math.pow(Math.random(), 1.55);
      const radius = 0.12 + rNorm * maxRadius;
      const branchAngle = ((i % branches) / branches) * Math.PI * 2;
      const spiralAngle = radius * spinFactor;

      positions[i3] = Math.sin(branchAngle + spiralAngle) * radius;
      positions[i3 + 1] = 0;
      positions[i3 + 2] = Math.cos(branchAngle + spiralAngle) * radius;

      // Organic 3D arm thickness (thicker at core bulge, wispy along arms)
      const spread = 0.25 + radius * 0.21;
      const rx =
        Math.pow(Math.random(), 2.6) *
        (Math.random() < 0.5 ? 1 : -1) *
        spread *
        1.15;
      const ry =
        Math.pow(Math.random(), 2.8) *
        (Math.random() < 0.5 ? 1 : -1) *
        (0.45 + Math.exp(-radius * 0.35) * 1.35 + radius * 0.055);
      const rz =
        Math.pow(Math.random(), 2.6) *
        (Math.random() < 0.5 ? 1 : -1) *
        spread *
        1.15;

      randomness[i3] = rx;
      randomness[i3 + 1] = ry;
      randomness[i3 + 2] = rz;

      // Multi-stop galactic spectrum from bright warm-cyan core to neon violet/magenta rim
      const t = radius / maxRadius;
      if (t < 0.14) {
        mixed.copy(cCore).lerp(cInnerCyan, t / 0.14);
      } else if (t < 0.42) {
        mixed.copy(cInnerCyan).lerp(cMidBlue, (t - 0.14) / 0.28);
      } else if (t < 0.72) {
        mixed.copy(cMidBlue).lerp(cOuterViolet, (t - 0.42) / 0.3);
      } else {
        const edgeAccent = Math.random() < 0.58 ? cEdgeMagenta : cDeepIndigo;
        mixed.copy(cOuterViolet).lerp(edgeAccent, (t - 0.72) / 0.28);
      }

      // Subtle star-to-star hue jitter so clusters look authentically astronomical
      mixed.offsetHSL((Math.random() - 0.5) * 0.04, 0, (Math.random() - 0.5) * 0.08);
      colors[i3] = mixed.r;
      colors[i3 + 1] = mixed.g;
      colors[i3 + 2] = mixed.b;

      const starType = Math.random();
      starTypes[i] = starType;
      scales[i] =
        starType > 0.96
          ? 2.8 + Math.random() * 2.2
          : starType > 0.85
            ? 1.5 + Math.random() * 1.2
            : 0.55 + Math.random() * 0.95;

      radii[i] = radius;
      twinkles[i] = Math.random();
    }

    const galaxyGeom = new THREE.BufferGeometry();
    galaxyGeom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    galaxyGeom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    galaxyGeom.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    galaxyGeom.setAttribute(
      "aRandomness",
      new THREE.BufferAttribute(randomness, 3)
    );
    galaxyGeom.setAttribute("aRadius", new THREE.BufferAttribute(radii, 1));
    galaxyGeom.setAttribute("aTwinkle", new THREE.BufferAttribute(twinkles, 1));
    galaxyGeom.setAttribute("aStarType", new THREE.BufferAttribute(starTypes, 1));

    const galaxyMat = new THREE.ShaderMaterial({
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
      },
      vertexShader: GALAXY_VERTEX_SHADER,
      fragmentShader: GALAXY_FRAGMENT_SHADER,
    });

    const galaxyPoints = new THREE.Points(galaxyGeom, galaxyMat);
    galaxyGroup.add(galaxyPoints);

    // =========================================================================
    // 2. Volumetric 3D Nebula Dust Clouds Along Spiral Arms
    // =========================================================================
    const nebulaCount = isMobile ? 110 : 220;
    const nebPos = new Float32Array(nebulaCount * 3);
    const nebCol = new Float32Array(nebulaCount * 3);
    const nebScale = new Float32Array(nebulaCount);
    const nebPhase = new Float32Array(nebulaCount);

    const nebulaPalette = [
      new THREE.Color("#00e5ff"), // Ice Blade cyan
      new THREE.Color("#2563eb"), // Deep sapphire
      new THREE.Color("#7c3aed"), // Cosmic violet
      new THREE.Color("#ec4899"), // Neon magenta
      new THREE.Color("#14b8a6"), // Nebula teal
    ];

    for (let i = 0; i < nebulaCount; i++) {
      const i3 = i * 3;
      const r = 0.6 + Math.pow(Math.random(), 1.15) * (maxRadius * 0.92);
      const branch = ((i % branches) / branches) * Math.PI * 2;
      const angle = branch + r * spinFactor + (Math.random() - 0.5) * 0.6;

      nebPos[i3] = Math.sin(angle) * r;
      nebPos[i3 + 1] = (Math.random() - 0.5) * 1.9;
      nebPos[i3 + 2] = Math.cos(angle) * r;

      const c =
        r < 3.2
          ? nebulaPalette[0]
          : nebulaPalette[i % nebulaPalette.length];
      nebCol[i3] = c.r;
      nebCol[i3 + 1] = c.g;
      nebCol[i3 + 2] = c.b;

      nebScale[i] = 10 + Math.random() * 14;
      nebPhase[i] = Math.random() * Math.PI * 2;
    }

    const nebulaGeom = new THREE.BufferGeometry();
    nebulaGeom.setAttribute("position", new THREE.BufferAttribute(nebPos, 3));
    nebulaGeom.setAttribute("color", new THREE.BufferAttribute(nebCol, 3));
    nebulaGeom.setAttribute("aScale", new THREE.BufferAttribute(nebScale, 1));
    nebulaGeom.setAttribute("aPhase", new THREE.BufferAttribute(nebPhase, 1));

    const nebulaMat = new THREE.ShaderMaterial({
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
      },
      vertexShader: NEBULA_VERTEX_SHADER,
      fragmentShader: NEBULA_FRAGMENT_SHADER,
    });

    const nebulaPoints = new THREE.Points(nebulaGeom, nebulaMat);
    galaxyGroup.add(nebulaPoints);

    // =========================================================================
    // 3. Deep 3D Surrounding Starfield Dome (Full-Viewport Depth)
    // =========================================================================
    const deepStarCount = isMobile ? 1600 : 3400;
    const dsPos = new Float32Array(deepStarCount * 3);
    const dsCol = new Float32Array(deepStarCount * 3);
    const dsScale = new Float32Array(deepStarCount);
    const dsPhase = new Float32Array(deepStarCount);

    const starPalette = [
      new THREE.Color("#ffffff"),
      new THREE.Color("#dbeafe"),
      new THREE.Color("#a5f3fc"),
      new THREE.Color("#e9d5ff"),
      new THREE.Color("#fde68a"),
    ];

    for (let i = 0; i < deepStarCount; i++) {
      const i3 = i * 3;
      const r = 22 + Math.random() * 58;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      dsPos[i3] = r * Math.sin(phi) * Math.cos(theta);
      dsPos[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      dsPos[i3 + 2] = r * Math.cos(phi);

      const c = starPalette[i % starPalette.length];
      dsCol[i3] = c.r;
      dsCol[i3 + 1] = c.g;
      dsCol[i3 + 2] = c.b;

      dsScale[i] = 0.7 + Math.random() * 1.85;
      dsPhase[i] = Math.random() * 10;
    }

    const deepStarGeom = new THREE.BufferGeometry();
    deepStarGeom.setAttribute("position", new THREE.BufferAttribute(dsPos, 3));
    deepStarGeom.setAttribute("color", new THREE.BufferAttribute(dsCol, 3));
    deepStarGeom.setAttribute("aScale", new THREE.BufferAttribute(dsScale, 1));
    deepStarGeom.setAttribute("aPhase", new THREE.BufferAttribute(dsPhase, 1));

    const deepStarMat = new THREE.ShaderMaterial({
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
      },
      vertexShader: STARFIELD_VERTEX_SHADER,
      fragmentShader: STARFIELD_FRAGMENT_SHADER,
    });

    const deepStars = new THREE.Points(deepStarGeom, deepStarMat);
    scene.add(deepStars);

    // =========================================================================
    // 4. Occasional Subtle 3D Shooting Stars / Comets
    // =========================================================================
    const shootingStars: ShootingStar[] = [];
    const cometCount = isMobile ? 2 : 3;

    for (let i = 0; i < cometCount; i++) {
      const geom = new THREE.BufferGeometry();
      const verts = new Float32Array(6); // head + tail
      geom.setAttribute("position", new THREE.BufferAttribute(verts, 3));
      const mat = new THREE.LineBasicMaterial({
        color: i % 2 === 0 ? 0x7ef9ff : 0xe9d5ff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const line = new THREE.Line(geom, mat);
      scene.add(line);

      shootingStars.push({
        line,
        material: mat,
        startPos: new THREE.Vector3(),
        direction: new THREE.Vector3(),
        speed: 22,
        length: 2.6,
        progress: 0,
        active: false,
        cooldown: 2.0 + i * 3.4 + Math.random() * 3.0,
      });
    }

    const spawnComet = (comet: ShootingStar) => {
      const side = Math.random() < 0.5 ? -1 : 1;
      comet.startPos.set(
        side * (12 + Math.random() * 14),
        6 + Math.random() * 10,
        -10 - Math.random() * 18
      );
      comet.direction
        .set(-side * (0.75 + Math.random() * 0.4), -0.45 - Math.random() * 0.35, 0.15)
        .normalize();
      comet.speed = 20 + Math.random() * 14;
      comet.length = 2.4 + Math.random() * 2.2;
      comet.progress = 0;
      comet.active = true;
    };

    // =========================================================================
    // 4B. Subtle 3D Cyber Horizon Grid Below the Galaxy
    // =========================================================================
    const gridGeom = new THREE.PlaneGeometry(72, 72, 1, 1);
    const gridMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
      },
      vertexShader: CYBER_GRID_VERTEX_SHADER,
      fragmentShader: CYBER_GRID_FRAGMENT_SHADER,
    });
    const cyberGrid = new THREE.Mesh(gridGeom, gridMat);
    cyberGrid.rotation.x = -Math.PI / 2;
    cyberGrid.position.set(0, -6.4, -8);
    scene.add(cyberGrid);

    // =========================================================================
    // 4C. Floating 3D Holographic Gaming Gear Sculptures (Flanking Outer Margins)
    //     - Tapered 3D Mechanical / HE Keycaps + Cross Stem
    //     - 3D Hall-Effect Magnetic Switch with Animated Plunger & Flux Ring
    //     - 3D Esports 8K Polling Gyro Rings + Crystal Core
    //     - 3D Aerodynamic Esports Mouse Wireframe Shell
    // =========================================================================
    const artifactDisposables: { dispose: () => void }[] = [gridGeom, gridMat];
    const floatingArtifacts: FloatingArtifact[] = [];
    const artifactsRoot = new THREE.Group();
    scene.add(artifactsRoot);

    const makeNeonEdgeMat = (hex: number, opacity: number) => {
      const m = new THREE.LineBasicMaterial({
        color: hex,
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      artifactDisposables.push(m);
      return m;
    };

    const makeHoloFillMat = (hex: number, opacity: number) => {
      const m = new THREE.MeshBasicMaterial({
        color: hex,
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      artifactDisposables.push(m);
      return m;
    };

    // Builder: Sculpted 3D Cherry-profile Keycap with floating switch cross-stem
    const createKeycapArtifact = (
      edgeHex: number,
      accentHex: number,
      scaleVal: number
    ) => {
      const g = new THREE.Group();
      const capGeom = new THREE.CylinderGeometry(0.64, 0.96, 0.68, 4, 1);
      capGeom.rotateY(Math.PI / 4);
      const capEdges = new THREE.EdgesGeometry(capGeom);
      artifactDisposables.push(capGeom, capEdges);

      g.add(new THREE.Mesh(capGeom, makeHoloFillMat(edgeHex, 0.08)));
      g.add(new THREE.LineSegments(capEdges, makeNeonEdgeMat(edgeHex, 0.62)));

      // Top inner legend rim highlight
      const topRimGeom = new THREE.RingGeometry(0.24, 0.34, 4);
      topRimGeom.rotateX(-Math.PI / 2);
      topRimGeom.rotateY(Math.PI / 4);
      artifactDisposables.push(topRimGeom);
      const topRim = new THREE.Mesh(topRimGeom, makeHoloFillMat(accentHex, 0.42));
      topRim.position.y = 0.35;
      g.add(topRim);

      // MX / Hall-Effect cross stem hovering slightly below keycap
      const stemBarA = new THREE.BoxGeometry(0.42, 0.24, 0.1);
      const stemBarB = new THREE.BoxGeometry(0.1, 0.24, 0.42);
      const stemEdgesA = new THREE.EdgesGeometry(stemBarA);
      const stemEdgesB = new THREE.EdgesGeometry(stemBarB);
      artifactDisposables.push(stemBarA, stemBarB, stemEdgesA, stemEdgesB);

      const stemMat = makeNeonEdgeMat(accentHex, 0.55);
      const stemA = new THREE.LineSegments(stemEdgesA, stemMat);
      const stemB = new THREE.LineSegments(stemEdgesB, stemMat);
      stemA.position.y = -0.52;
      stemB.position.y = -0.52;
      g.add(stemA, stemB);

      g.scale.setScalar(scaleVal);
      return g;
    };

    // Builder: 3D Hall-Effect Magnetic Switch with animated plunger & pulsing magnetic ring
    const createHeSwitchArtifact = (scaleVal: number) => {
      const g = new THREE.Group();
      const housingGeom = new THREE.BoxGeometry(1.15, 0.72, 1.15);
      const housingEdges = new THREE.EdgesGeometry(housingGeom);
      artifactDisposables.push(housingGeom, housingEdges);

      g.add(new THREE.Mesh(housingGeom, makeHoloFillMat(0x00e5ff, 0.06)));
      g.add(new THREE.LineSegments(housingEdges, makeNeonEdgeMat(0x38f2ff, 0.58)));

      // Animated magnetic plunger sliding up & down (0.001mm Rapid Trigger nod)
      const plungerGroup = new THREE.Group();
      const plungerGeom = new THREE.BoxGeometry(0.56, 0.48, 0.56);
      const plungerEdges = new THREE.EdgesGeometry(plungerGeom);
      artifactDisposables.push(plungerGeom, plungerEdges);
      plungerGroup.add(new THREE.Mesh(plungerGeom, makeHoloFillMat(0x2dd4bf, 0.16)));
      plungerGroup.add(new THREE.LineSegments(plungerEdges, makeNeonEdgeMat(0x5eead4, 0.78)));
      plungerGroup.position.y = 0.48;
      g.add(plungerGroup);

      // Pulsing Hall-Effect magnetic flux halo ring encircling switch
      const ringGeom = new THREE.TorusGeometry(1.05, 0.025, 8, 36);
      ringGeom.rotateX(Math.PI / 2);
      artifactDisposables.push(ringGeom);
      const fluxRing = new THREE.Mesh(ringGeom, makeHoloFillMat(0xffd500, 0.45));
      fluxRing.position.y = -0.15;
      g.add(fluxRing);

      g.scale.setScalar(scaleVal);
      return {
        group: g,
        subAnim: (t: number) => {
          plungerGroup.position.y = 0.42 + Math.sin(t * 2.4) * 0.16;
          const pulse = 1 + Math.sin(t * 2.4) * 0.09;
          fluxRing.scale.set(pulse, 1, pulse);
          fluxRing.rotation.z = t * 0.6;
        },
      };
    };

    // Builder: 3D 8K Polling Gyroscope Rings + Faceted Crystal Core
    const createGyroArtifact = (
      outerHex: number,
      innerHex: number,
      scaleVal: number
    ) => {
      const g = new THREE.Group();

      const outerGeom = new THREE.TorusGeometry(1.18, 0.022, 8, 48);
      const midGeom = new THREE.TorusGeometry(0.86, 0.02, 8, 40);
      const coreGeom = new THREE.OctahedronGeometry(0.42, 0);
      const coreEdges = new THREE.EdgesGeometry(coreGeom);
      artifactDisposables.push(outerGeom, midGeom, coreGeom, coreEdges);

      const outerRing = new THREE.Mesh(outerGeom, makeHoloFillMat(outerHex, 0.48));
      const midRing = new THREE.Mesh(midGeom, makeHoloFillMat(innerHex, 0.52));
      midRing.rotation.x = Math.PI / 3;
      const coreMesh = new THREE.Mesh(coreGeom, makeHoloFillMat(outerHex, 0.14));
      const coreWire = new THREE.LineSegments(coreEdges, makeNeonEdgeMat(innerHex, 0.72));

      g.add(outerRing, midRing, coreMesh, coreWire);
      g.scale.setScalar(scaleVal);

      return {
        group: g,
        subAnim: (t: number) => {
          outerRing.rotation.x = t * 0.45;
          outerRing.rotation.y = t * 0.32;
          midRing.rotation.y = -t * 0.68;
          midRing.rotation.z = t * 0.4;
          coreMesh.rotation.y = t * 0.9;
          coreWire.rotation.y = t * 0.9;
        },
      };
    };

    // Builder: 3D Aerodynamic Esports Mouse Wireframe Sculpture
    const createMouseArtifact = (scaleVal: number) => {
      const g = new THREE.Group();
      const shellGeom = new THREE.SphereGeometry(0.95, 14, 10);
      shellGeom.scale(0.68, 0.42, 1.28);
      const shellWire = new THREE.WireframeGeometry(shellGeom);
      artifactDisposables.push(shellGeom, shellWire);

      g.add(new THREE.Mesh(shellGeom, makeHoloFillMat(0x38bdf8, 0.05)));
      g.add(new THREE.LineSegments(shellWire, makeNeonEdgeMat(0x38f2ff, 0.36)));

      // Glowing scroll wheel ring on top front
      const wheelGeom = new THREE.TorusGeometry(0.18, 0.032, 8, 20);
      wheelGeom.rotateY(Math.PI / 2);
      artifactDisposables.push(wheelGeom);
      const wheel = new THREE.Mesh(wheelGeom, makeHoloFillMat(0xff2a70, 0.7));
      wheel.position.set(0, 0.34, 0.56);
      g.add(wheel);

      g.scale.setScalar(scaleVal);
      return {
        group: g,
        subAnim: (t: number) => {
          wheel.rotation.x = t * 2.2;
        },
      };
    };

    // Place 6 tasteful 3D gaming gear artifacts cleanly along outer left & right open margins
    const flankScale = isMobile ? 0.6 : 1.0;
    const flankX = isMobile ? 6.2 : 11.4;

    // 1. Upper-left: Cyan 3D Sculpted Keycap
    const kc1 = createKeycapArtifact(0x2dd4bf, 0x38f2ff, 0.88 * flankScale);
    artifactsRoot.add(kc1);
    floatingArtifacts.push({
      group: kc1,
      basePos: new THREE.Vector3(-flankX, 3.8, 0.9),
      rotSpeed: new THREE.Vector3(0.24, 0.38, 0.14),
      bobAmp: 0.42,
      bobSpeed: 0.9,
      phase: 0.4,
      scrollParallaxY: 3.0,
    });

    // 2. Upper-right: 3D Hall-Effect Magnetic Switch with animated plunger
    const heSwitch = createHeSwitchArtifact(0.86 * flankScale);
    artifactsRoot.add(heSwitch.group);
    floatingArtifacts.push({
      group: heSwitch.group,
      basePos: new THREE.Vector3(flankX + 0.2, 3.6, 0.6),
      rotSpeed: new THREE.Vector3(0.16, -0.32, 0.12),
      bobAmp: 0.38,
      bobSpeed: 0.85,
      phase: 1.9,
      scrollParallaxY: 2.8,
      subAnim: heSwitch.subAnim,
    });

    // 3. Lower-left: 8K Polling Gyroscope Rings (Cyan + Violet)
    const gyroLeft = createGyroArtifact(0x38f2ff, 0x8b5cf6, 0.95 * flankScale);
    artifactsRoot.add(gyroLeft.group);
    floatingArtifacts.push({
      group: gyroLeft.group,
      basePos: new THREE.Vector3(-flankX - 0.3, -3.3, -0.4),
      rotSpeed: new THREE.Vector3(0.1, 0.16, 0.08),
      bobAmp: 0.46,
      bobSpeed: 0.72,
      phase: 3.2,
      scrollParallaxY: -2.4,
      subAnim: gyroLeft.subAnim,
    });

    // 4. Lower-right: 3D Esports Mouse Wireframe Shell
    const mouseArt = createMouseArtifact(0.9 * flankScale);
    artifactsRoot.add(mouseArt.group);
    floatingArtifacts.push({
      group: mouseArt.group,
      basePos: new THREE.Vector3(flankX + 0.3, -3.2, -0.2),
      rotSpeed: new THREE.Vector3(0.22, -0.36, 0.15),
      bobAmp: 0.4,
      bobSpeed: 0.78,
      phase: 4.5,
      scrollParallaxY: -2.6,
      subAnim: mouseArt.subAnim,
    });

    // 5. Mid-left: Neon Magenta 3D Accent Keycap (desktop only for extra depth)
    if (!isMobile) {
      const kc2 = createKeycapArtifact(0xec4899, 0xa855f7, 0.72);
      artifactsRoot.add(kc2);
      floatingArtifacts.push({
        group: kc2,
        basePos: new THREE.Vector3(-flankX - 1.2, 0.2, -1.8),
        rotSpeed: new THREE.Vector3(-0.26, 0.34, -0.18),
        bobAmp: 0.48,
        bobSpeed: 0.68,
        phase: 2.6,
        scrollParallaxY: 3.6,
      });

      // 6. Mid-right: Magenta-Cyan 8K Gyro Ring
      const gyroRight = createGyroArtifact(0xec4899, 0x2dd4bf, 0.78);
      artifactsRoot.add(gyroRight.group);
      floatingArtifacts.push({
        group: gyroRight.group,
        basePos: new THREE.Vector3(flankX + 1.2, 0.3, -2.0),
        rotSpeed: new THREE.Vector3(0.12, -0.2, 0.1),
        bobAmp: 0.44,
        bobSpeed: 0.64,
        phase: 5.1,
        scrollParallaxY: -3.2,
        subAnim: gyroRight.subAnim,
      });
    }

    // =========================================================================
    // 5. Mouse Parallax + Scroll-Driven 3D Camera Orbit
    // =========================================================================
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
      const nextDpr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1.5 : 1.75);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h);
      galaxyMat.uniforms.uPixelRatio.value = nextDpr;
      nebulaMat.uniforms.uPixelRatio.value = nextDpr;
      deepStarMat.uniforms.uPixelRatio.value = nextDpr;
    };

    handleScroll();
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });

    let rafId = 0;
    let elapsed = 0;
    let lastTime = performance.now();
    const lookTarget = new THREE.Vector3(0, -0.35, -1.5);

    const renderFrame = (now: number) => {
      rafId = window.requestAnimationFrame(renderFrame);
      if (document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!prefersReducedMotion) {
        elapsed += dt;
      }

      galaxyMat.uniforms.uTime.value = elapsed;
      nebulaMat.uniforms.uTime.value = elapsed;
      deepStarMat.uniforms.uTime.value = elapsed;
      gridMat.uniforms.uTime.value = elapsed;

      // Smooth damped pointer & scroll interpolation
      const damp = 1 - Math.exp(-3.4 * dt);
      smoothMouseX += (targetMouseX - smoothMouseX) * damp;
      smoothMouseY += (targetMouseY - smoothMouseY) * damp;
      smoothScroll += (targetScroll - smoothScroll) * damp;
      gridMat.uniforms.uScroll.value = smoothScroll;

      // Scroll smoothly glides the 3D camera around & across the spiral galaxy
      const scrollAngle = smoothScroll * Math.PI * 0.55;
      const baseOrbitRadius = 15.2 - smoothScroll * 2.6;
      const camX =
        Math.sin(scrollAngle) * baseOrbitRadius * 0.44 + smoothMouseX * 1.45;
      const camY =
        5.8 - smoothScroll * 3.1 - smoothMouseY * 0.95 + Math.sin(elapsed * 0.16) * 0.25;
      const camZ = Math.cos(scrollAngle) * baseOrbitRadius;

      camera.position.set(camX, camY, camZ);
      lookTarget.set(
        smoothMouseX * 0.35,
        -0.9 - smoothScroll * 0.4,
        -2.4
      );
      camera.lookAt(lookTarget);

      // Keep floating 3D gaming artifacts framed gracefully along viewport flanks as camera orbits on scroll
      artifactsRoot.position.copy(lookTarget);
      artifactsRoot.rotation.y = Math.atan2(camX - lookTarget.x, camZ - lookTarget.z);

      for (const art of floatingArtifacts) {
        const bob = Math.sin(elapsed * art.bobSpeed + art.phase) * art.bobAmp;
        art.group.position.set(
          art.basePos.x - smoothMouseX * 0.45,
          art.basePos.y + bob + (smoothScroll - 0.5) * art.scrollParallaxY,
          art.basePos.z
        );
        if (!prefersReducedMotion) {
          art.group.rotation.x = elapsed * art.rotSpeed.x + art.phase;
          art.group.rotation.y = elapsed * art.rotSpeed.y + smoothScroll * 1.8;
          art.group.rotation.z = elapsed * art.rotSpeed.z;
          art.subAnim?.(elapsed + art.phase);
        }
      }

      // Slow cosmic drift of the surrounding deep starfield dome
      deepStars.rotation.y = elapsed * 0.012 + smoothScroll * 0.25;
      deepStars.rotation.x = smoothScroll * 0.12;

      // Update shooting stars
      if (!prefersReducedMotion) {
        for (const comet of shootingStars) {
          if (!comet.active) {
            comet.cooldown -= dt;
            if (comet.cooldown <= 0) {
              spawnComet(comet);
            }
          } else {
            comet.progress += dt * comet.speed;
            const maxTravel = 24;
            const norm = comet.progress / maxTravel;

            if (norm >= 1) {
              comet.active = false;
              comet.material.opacity = 0;
              comet.cooldown = 4.5 + Math.random() * 6.5;
            } else {
              const fade = Math.sin(norm * Math.PI);
              comet.material.opacity = fade * 0.65;

              const attr = comet.line.geometry.getAttribute(
                "position"
              ) as THREE.BufferAttribute;
              const hx = comet.startPos.x + comet.direction.x * comet.progress;
              const hy = comet.startPos.y + comet.direction.y * comet.progress;
              const hz = comet.startPos.z + comet.direction.z * comet.progress;

              const tx = hx - comet.direction.x * comet.length;
              const ty = hy - comet.direction.y * comet.length;
              const tz = hz - comet.direction.z * comet.length;

              attr.setXYZ(0, hx, hy, hz);
              attr.setXYZ(1, tx, ty, tz);
              attr.needsUpdate = true;
            }
          }
        }
      }

      renderer.render(scene, camera);
    };

    // Paint initial frame immediately
    renderer.render(scene, camera);
    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);

      galaxyGeom.dispose();
      galaxyMat.dispose();
      nebulaGeom.dispose();
      nebulaMat.dispose();
      deepStarGeom.dispose();
      deepStarMat.dispose();
      shootingStars.forEach((c) => {
        c.line.geometry.dispose();
        c.material.dispose();
      });
      artifactDisposables.forEach((d) => d.dispose());

      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#000000]"
    >
      {fallbackMode ? (
        <div
          className="h-full w-full"
          style={{
            background:
              "radial-gradient(ellipse 80% 55% at 50% 35%, rgba(56, 242, 255, 0.16), rgba(139, 92, 246, 0.12) 45%, rgba(0, 0, 0, 1) 82%)",
          }}
        />
      ) : (
        <div ref={mountRef} className="h-full w-full" />
      )}

      {/* Subtle cinematic radial vignette to preserve crisp text contrast across all sections */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 85% 75% at 50% 42%, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.34) 68%, rgba(0,0,0,0.72) 100%)",
        }}
      />
    </div>
  );
}
