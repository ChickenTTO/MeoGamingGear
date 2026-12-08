"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Info, Move3d, RotateCcw, Sparkles } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

type ColorwayId = "black" | "white" | "green" | "orange" | "pink";
type RgbMode = "wave" | "pulse" | "ice";
type CameraPreset = "hero" | "top" | "side" | "back";

interface ColorwaySpec {
  id: ColorwayId;
  labelVi: string;
  labelEn: string;
  swatch: string;
  caseColor: number;
  caseTrimColor: number;
  bottomColor: number;
  plateColor: number;
  keyBaseHex: string;
  keyModHex: string;
  keyAccentHex: string;
  legendHex: string;
  accentLegendHex: string;
  keyOpacity: number;
  keyRoughness: number;
}

const COLORWAYS: ColorwaySpec[] = [
  {
    id: "black",
    labelVi: "Đen",
    labelEn: "Black",
    swatch: "#1c1d22",
    caseColor: 0x16171b,
    caseTrimColor: 0x2c2e36,
    bottomColor: 0x0f1014,
    plateColor: 0x262830,
    keyBaseHex: "#202229",
    keyModHex: "#15171c",
    keyAccentHex: "#ff5a1f",
    legendHex: "#f2f3f7",
    accentLegendHex: "#ffffff",
    keyOpacity: 0.88,
    keyRoughness: 0.34,
  },
  {
    id: "white",
    labelVi: "Trắng",
    labelEn: "White",
    swatch: "#eceef2",
    caseColor: 0xe6e8ee,
    caseTrimColor: 0xc5c9d4,
    bottomColor: 0xd5d8e2,
    plateColor: 0xf4f5f8,
    keyBaseHex: "#f1f3f7",
    keyModHex: "#dfe3ec",
    keyAccentHex: "#ff5a1f",
    legendHex: "#1d1f26",
    accentLegendHex: "#ffffff",
    keyOpacity: 0.84,
    keyRoughness: 0.28,
  },
  {
    id: "green",
    labelVi: "Xanh Ngọc",
    labelEn: "Lake Green",
    swatch: "#26c6a8",
    caseColor: 0x168f7c,
    caseTrimColor: 0x2dd4b8,
    bottomColor: 0x116b5d,
    plateColor: 0x5fe8d0,
    keyBaseHex: "#2ecfb2",
    keyModHex: "#1aa890",
    keyAccentHex: "#e6fff9",
    legendHex: "#0b2e28",
    accentLegendHex: "#0b2e28",
    keyOpacity: 0.78,
    keyRoughness: 0.26,
  },
  {
    id: "orange",
    labelVi: "Cam",
    labelEn: "Orange",
    swatch: "#ff6422",
    caseColor: 0xd94b12,
    caseTrimColor: 0xff7b42,
    bottomColor: 0xa6360a,
    plateColor: 0xff9b6b,
    keyBaseHex: "#ff6d2e",
    keyModHex: "#e04f14",
    keyAccentHex: "#1b1c22",
    legendHex: "#ffffff",
    accentLegendHex: "#ff8c52",
    keyOpacity: 0.8,
    keyRoughness: 0.28,
  },
  {
    id: "pink",
    labelVi: "Hồng",
    labelEn: "Pink",
    swatch: "#ff7fb5",
    caseColor: 0xe86ca0,
    caseTrimColor: 0xffa8cc,
    bottomColor: 0xb84c7a,
    plateColor: 0xffcce0,
    keyBaseHex: "#ff9cc4",
    keyModHex: "#f075a8",
    keyAccentHex: "#fff0f6",
    legendHex: "#42152a",
    accentLegendHex: "#c93b78",
    keyOpacity: 0.8,
    keyRoughness: 0.26,
  },
];

interface KeyDef {
  label: string;
  x: number; // left edge in U units (0..16.25)
  row: number; // 0..5
  w: number; // width in U units
  role: "base" | "mod" | "accent" | "wasd";
}

// Exact 81-key exploded 75% ANSI layout for ATK RS7 Air (total width = 16.25u)
function buildRs7AirLayout(): KeyDef[] {
  const keys: KeyDef[] = [];

  // Row 0 (14 keys): ESC + F1..F12 + DEL spanning exact 16.25u
  keys.push({ label: "ESC", x: 0, row: 0, w: 1, role: "accent" });
  const fGroups = [
    { startX: 1.75, labels: ["F1", "F2", "F3", "F4"] },
    { startX: 6.25, labels: ["F5", "F6", "F7", "F8"] },
    { startX: 10.75, labels: ["F9", "F10", "F11", "F12"] },
  ];
  for (const grp of fGroups) {
    grp.labels.forEach((lbl, i) => {
      keys.push({
        label: lbl,
        x: grp.startX + i,
        row: 0,
        w: 1,
        role: grp.startX === 6.25 ? "mod" : "base",
      });
    });
  }
  keys.push({ label: "DEL", x: 15.25, row: 0, w: 1, role: "mod" });

  // Row 1 (15 keys): Number row + Backspace(2u) + gap(0.25u) + HOME(1u)
  const row1 = ["~", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="];
  row1.forEach((lbl, i) =>
    keys.push({ label: lbl, x: i, row: 1, w: 1, role: "base" })
  );
  keys.push({ label: "BKSP", x: 13, row: 1, w: 2, role: "mod" });
  keys.push({ label: "HOME", x: 15.25, row: 1, w: 1, role: "mod" });

  // Row 2 (15 keys): TAB(1.5u) + Q..] + \(1.5u) + gap(0.25u) + PGUP(1u)
  keys.push({ label: "TAB", x: 0, row: 2, w: 1.5, role: "mod" });
  const row2 = ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]"];
  row2.forEach((lbl, i) =>
    keys.push({
      label: lbl,
      x: 1.5 + i,
      row: 2,
      w: 1,
      role: lbl === "W" ? "wasd" : "base",
    })
  );
  keys.push({ label: "\\", x: 13.5, row: 2, w: 1.5, role: "mod" });
  keys.push({ label: "PGUP", x: 15.25, row: 2, w: 1, role: "mod" });

  // Row 3 (14 keys): CAPS(1.75u) + A..' + ENTER(2.25u) + gap(0.25u) + PGDN(1u)
  keys.push({ label: "CAPS", x: 0, row: 3, w: 1.75, role: "mod" });
  const row3 = ["A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'"];
  row3.forEach((lbl, i) =>
    keys.push({
      label: lbl,
      x: 1.75 + i,
      row: 3,
      w: 1,
      role: lbl === "A" || lbl === "S" || lbl === "D" ? "wasd" : "base",
    })
  );
  keys.push({ label: "ENTER", x: 12.75, row: 3, w: 2.25, role: "accent" });
  keys.push({ label: "PGDN", x: 15.25, row: 3, w: 1, role: "mod" });

  // Row 4 (13 keys): LSHIFT(2.25u) + Z../ + RSHIFT(1.75u) + gap(0.25u) + UP(1u)
  // Leaves 15.25..16.25 corner slot for signature RS7 Air metallic badge!
  keys.push({ label: "SHIFT", x: 0, row: 4, w: 2.25, role: "mod" });
  const row4 = ["Z", "X", "C", "V", "B", "N", "M", ",", ".", "/"];
  row4.forEach((lbl, i) =>
    keys.push({ label: lbl, x: 2.25 + i, row: 4, w: 1, role: "base" })
  );
  keys.push({ label: "SHIFT", x: 12.25, row: 4, w: 1.75, role: "mod" });
  keys.push({ label: "▲", x: 14.25, row: 4, w: 1, role: "mod" });

  // Row 5 (10 keys): CTRL WIN ALT SPACE ALT FN CTRL + gap(0.25u) + LEFT DOWN RIGHT
  keys.push({ label: "CTRL", x: 0, row: 5, w: 1.25, role: "mod" });
  keys.push({ label: "WIN", x: 1.25, row: 5, w: 1.25, role: "mod" });
  keys.push({ label: "ALT", x: 2.5, row: 5, w: 1.25, role: "mod" });
  keys.push({ label: "RS7 AIR", x: 3.75, row: 5, w: 6.25, role: "base" });
  keys.push({ label: "ALT", x: 10, row: 5, w: 1, role: "mod" });
  keys.push({ label: "FN", x: 11, row: 5, w: 1, role: "mod" });
  keys.push({ label: "CTRL", x: 12, row: 5, w: 1, role: "mod" });
  keys.push({ label: "◄", x: 13.25, row: 5, w: 1, role: "mod" });
  keys.push({ label: "▼", x: 14.25, row: 5, w: 1, role: "mod" });
  keys.push({ label: "►", x: 15.25, row: 5, w: 1, role: "mod" });

  return keys;
}

const KEY_LAYOUT = buildRs7AirLayout();

// Sculpted Cherry-profile tapered keycap BufferGeometry (trapezoid frustum with clean top UVs)
function createTaperedKeycapGeometry(
  widthU: number,
  height: number,
  topTiltRad: number
): THREE.BufferGeometry {
  const bw = widthU - 0.1; // base width
  const bd = 0.88; // base depth
  const tw = Math.max(bw - 0.24, bw * 0.72); // top width
  const td = 0.64; // top depth

  const hbw = bw / 2;
  const hbd = bd / 2;
  const htw = tw / 2;
  const htd = td / 2;

  // Apply subtle Cherry-profile top slope along Z
  const backY = height + Math.sin(topTiltRad) * htd;
  const frontY = height - Math.sin(topTiltRad) * htd;
  const zShift = -0.025;

  // 8 corners: 0..3 bottom (y=0), 4..7 top
  const v = [
    [-hbw, 0, hbd], // 0 front-left bottom
    [hbw, 0, hbd], // 1 front-right bottom
    [hbw, 0, -hbd], // 2 back-right bottom
    [-hbw, 0, -hbd], // 3 back-left bottom
    [-htw, frontY, htd + zShift], // 4 front-left top
    [htw, frontY, htd + zShift], // 5 front-right top
    [htw, backY, -htd + zShift], // 6 back-right top
    [-htw, backY, -htd + zShift], // 7 back-left top
  ];

  // Build non-indexed triangles per face for crisp flat/chamfer shading + clean top UV
  const positions: number[] = [];
  const uvs: number[] = [];

  const pushQuad = (
    a: number[],
    b: number[],
    c: number[],
    d: number[],
    isTop: boolean
  ) => {
    positions.push(...a, ...b, ...c, ...a, ...c, ...d);
    if (isTop) {
      // Top face UVs mapped 0..1 cleanly so legend texture renders upright
      uvs.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1);
    } else {
      // Sides sample corner pixel (solid keycap color, zero legend bleed)
      uvs.push(0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02);
    }
  };

  // Top face (facing +Y): a=front-left(4), b=front-right(5), c=back-right(6), d=back-left(7)
  pushQuad(v[4], v[5], v[6], v[7], true);
  // Front skirt (+Z)
  pushQuad(v[0], v[1], v[5], v[4], false);
  // Right skirt (+X)
  pushQuad(v[1], v[2], v[6], v[5], false);
  // Back skirt (-Z)
  pushQuad(v[2], v[3], v[7], v[6], false);
  // Left skirt (-X)
  pushQuad(v[3], v[0], v[4], v[7], false);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geom.computeVertexNormals();
  return geom;
}

// Crisp high-DPI keycap top texture with legend & subtle frosted dish highlight
function createKeycapTexture(
  label: string,
  bgHex: string,
  legendHex: string,
  widthU: number,
  isWasd: boolean
): THREE.CanvasTexture {
  const aspect = Math.max(1, Math.round(widthU * 1.1));
  const w = Math.min(512, 128 * aspect);
  const h = 128;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);

    // Subtle frosted translucent inner rim highlight
    const grad = ctx.createRadialGradient(
      w * 0.5,
      h * 0.5,
      h * 0.1,
      w * 0.5,
      h * 0.5,
      w * 0.65
    );
    grad.addColorStop(0, "rgba(255,255,255,0.06)");
    grad.addColorStop(1, "rgba(0,0,0,0.08)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle WASD esports frame accent
    if (isWasd) {
      ctx.strokeStyle = "rgba(255, 213, 0, 0.72)";
      ctx.lineWidth = 4;
      ctx.strokeRect(12, 12, w - 24, h - 24);
    }

    // Crisp keycap legend
    const fontSize =
      label.length === 1 ? 46 : label.length <= 3 ? 30 : widthU > 4 ? 24 : 23;
    ctx.font = `600 ${fontSize}px Inter, system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = legendHex;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, w / 2, h / 2 + 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// High-DPI metallic badge texture for top-right corner & underside backplate weight
function createBadgeTexture(
  title: string,
  subtitle: string,
  darkStyle: boolean
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 192);
    if (darkStyle) {
      grad.addColorStop(0, "#1c1e24");
      grad.addColorStop(0.5, "#2b2f3a");
      grad.addColorStop(1, "#14161b");
    } else {
      grad.addColorStop(0, "#d4d8e2");
      grad.addColorStop(0.5, "#f4f6fa");
      grad.addColorStop(1, "#b8becb");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 192);

    // Subtle brushed mecha accent stripes
    ctx.strokeStyle = darkStyle
      ? "rgba(255,255,255,0.16)"
      : "rgba(20,22,28,0.18)";
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, 492, 172);

    // Orange Hall Effect accent notch
    ctx.fillStyle = "#ff5a1f";
    ctx.fillRect(28, 30, 44, 6);

    ctx.fillStyle = darkStyle ? "#f5f5f7" : "#181a20";
    ctx.font = "700 44px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(title, 256, 92);

    ctx.fillStyle = darkStyle ? "#9ea3b0" : "#555a66";
    ctx.font = "500 20px Inter, system-ui, sans-serif";
    ctx.fillText(subtitle, 256, 144);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const CAMERA_PRESETS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { pos: [0, 9.6, 15.2], target: [0, 0.3, 0] },
  top: { pos: [0, 18.2, 2.6], target: [0, 0.2, 0] },
  side: { pos: [16.8, 5.2, 6.2], target: [0, 0.35, 0] },
  back: { pos: [0, -9.8, 13.8], target: [0, 0.2, 0] },
};

interface AtkRs7Air3DProps {
  onInspectDetails: () => void;
}

export function AtkRs7Air3D({ onInspectDetails }: AtkRs7Air3DProps) {
  const { lang } = useLanguage();
  const mountRef = useRef<HTMLDivElement>(null);

  const [colorway, setColorway] = useState<ColorwayId>("black");
  const [rgbMode, setRgbMode] = useState<RgbMode>("wave");
  const [activePreset, setActivePreset] = useState<CameraPreset>("hero");
  const [hasInteracted, setHasInteracted] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  // Refs bridging React state into the 60fps Three.js loop without rebuilding WebGL context
  const rgbModeRef = useRef<RgbMode>("wave");
  const colorwayRef = useRef<ColorwayId>("black");
  const applyColorwayFnRef = useRef<((id: ColorwayId) => void) | null>(null);
  const flyToPresetFnRef = useRef<((preset: CameraPreset) => void) | null>(null);
  const userInteractedRef = useRef(false);

  useEffect(() => {
    rgbModeRef.current = rgbMode;
  }, [rgbMode]);

  useEffect(() => {
    colorwayRef.current = colorway;
    applyColorwayFnRef.current?.(colorway);
  }, [colorway]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Studio reflection environment for realistic anodized aluminum & frosted PC keycaps
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.72;

    const camera = new THREE.PerspectiveCamera(
      34,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100
    );
    camera.position.set(...CAMERA_PRESETS.hero.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.enablePan = false;
    // Keep page scrolling smooth (mouse wheel never gets trapped by the 3D canvas)
    controls.enableZoom = false;
    controls.rotateSpeed = 0.85;
    controls.target.set(...CAMERA_PRESETS.hero.target);
    controls.update();

    // Studio hardware lighting rig
    const ambient = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xf8fbff, 1.85);
    keyLight.position.set(7, 14, 9);
    scene.add(keyLight);

    const rimLightLeft = new THREE.DirectionalLight(0x52c8ff, 0.95);
    rimLightLeft.position.set(-12, 6, -9);
    scene.add(rimLightLeft);

    const rimLightRight = new THREE.DirectionalLight(0xff5ca8, 0.75);
    rimLightRight.position.set(11, 5, -8);
    scene.add(rimLightRight);

    const underFill = new THREE.DirectionalLight(0xdce6ff, 0.55);
    underFill.position.set(0, -10, 4);
    scene.add(underFill);

    // Master Keyboard Group
    const keyboardGroup = new THREE.Group();
    scene.add(keyboardGroup);

    // --- 1. Angled Mecha Chassis (Extruded Wedge Side Profile) ---
    const caseW = 17.05;
    const caseD = 6.95;
    const frontH = 0.68;
    const rearH = 1.38;
    const slopeAngle = Math.atan2(rearH - frontH, caseD); // ~5.75 deg ergonomic incline

    const sideShape = new THREE.Shape();
    sideShape.moveTo(-caseD / 2 + 0.14, 0);
    sideShape.lineTo(caseD / 2 - 0.14, 0);
    sideShape.lineTo(caseD / 2, 0.16);
    sideShape.lineTo(caseD / 2, frontH - 0.08);
    sideShape.lineTo(caseD / 2 - 0.12, frontH);
    sideShape.lineTo(-caseD / 2 + 0.12, rearH);
    sideShape.lineTo(-caseD / 2, rearH - 0.1);
    sideShape.lineTo(-caseD / 2, 0.18);
    sideShape.closePath();

    const bodyGeom = new THREE.ExtrudeGeometry(sideShape, {
      depth: caseW - 0.16,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.07,
      bevelSegments: 3,
    });
    // ExtrudeGeometry extrudes along +Z; rotate so side profile sits in YZ and width spans X
    bodyGeom.rotateY(Math.PI / 2);
    bodyGeom.translate(-(caseW - 0.16) / 2, 0, 0);
    bodyGeom.computeVertexNormals();

    const caseMat = new THREE.MeshStandardMaterial({
      color: COLORWAYS[0].caseColor,
      roughness: 0.36,
      metalness: 0.24,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: COLORWAYS[0].caseTrimColor,
      roughness: 0.28,
      metalness: 0.65,
    });
    const bottomMat = new THREE.MeshStandardMaterial({
      color: COLORWAYS[0].bottomColor,
      roughness: 0.45,
      metalness: 0.2,
    });
    const plateMat = new THREE.MeshStandardMaterial({
      color: COLORWAYS[0].plateColor,
      roughness: 0.24,
      metalness: 0.72,
    });

    const chassisMesh = new THREE.Mesh(bodyGeom, caseMat);
    keyboardGroup.add(chassisMesh);

    // Mecha Side Accent Chamfer Bars (Left & Right)
    const sideAccentGeom = new THREE.BoxGeometry(0.08, 0.24, caseD * 0.72);
    const leftSideAccent = new THREE.Mesh(sideAccentGeom, trimMat);
    leftSideAccent.position.set(-caseW / 2 - 0.01, 0.56, 0);
    leftSideAccent.rotation.x = slopeAngle;
    keyboardGroup.add(leftSideAccent);

    const rightSideAccent = new THREE.Mesh(sideAccentGeom, trimMat);
    rightSideAccent.position.set(caseW / 2 + 0.01, 0.56, 0);
    rightSideAccent.rotation.x = slopeAngle;
    keyboardGroup.add(rightSideAccent);

    // Rear Recessed USB-C Port Assembly (Left-rear, authentic ATK RS7 Air placement)
    const usbGroup = new THREE.Group();
    const usbCavity = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.34, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x050507, roughness: 0.6 })
    );
    const usbShell = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.2, 0.16),
      new THREE.MeshStandardMaterial({
        color: 0xc2c6d0,
        metalness: 0.9,
        roughness: 0.2,
      })
    );
    const usbInner = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.09, 0.17),
      new THREE.MeshStandardMaterial({ color: 0x111216, roughness: 0.5 })
    );
    usbGroup.add(usbCavity, usbShell, usbInner);
    usbGroup.position.set(-4.8, 0.76, -caseD / 2 - 0.03);
    keyboardGroup.add(usbGroup);

    // --- 2. Underside Mecha Shell, Anti-Slip Feet & Engraved RS7 Air Weight ---
    const rubberMat = new THREE.MeshStandardMaterial({
      color: 0x0a0a0d,
      roughness: 0.85,
      metalness: 0.05,
    });
    const footPositions: [number, number][] = [
      [-caseW / 2 + 1.2, -caseD / 2 + 0.85],
      [caseW / 2 - 1.2, -caseD / 2 + 0.85],
      [-caseW / 2 + 1.2, caseD / 2 - 0.75],
      [caseW / 2 - 1.2, caseD / 2 - 0.75],
    ];
    const footGeom = new THREE.BoxGeometry(1.15, 0.1, 0.42);
    footPositions.forEach(([fx, fz]) => {
      const foot = new THREE.Mesh(footGeom, rubberMat);
      foot.position.set(fx, -0.11, fz);
      keyboardGroup.add(foot);
    });

    // Dual-stage rear flip kickstands
    const kickstandGeom = new THREE.BoxGeometry(1.4, 0.14, 0.65);
    [-caseW / 2 + 2.8, caseW / 2 - 2.8].forEach((kx) => {
      const ks = new THREE.Mesh(kickstandGeom, bottomMat);
      ks.position.set(kx, -0.12, -caseD / 2 + 0.95);
      keyboardGroup.add(ks);
    });

    // Underside machined metallic weight plaque ("ATK · RS7 AIR") seated proudly below bevel (y = -0.07)
    let bottomWeightTex = createBadgeTexture(
      "ATK · RS7 AIR",
      "8K HALL EFFECT · 0.001MM RT",
      true
    );
    const bottomWeightMat = new THREE.MeshStandardMaterial({
      map: bottomWeightTex,
      roughness: 0.28,
      metalness: 0.72,
      side: THREE.DoubleSide,
    });
    const bottomWeightPlate = new THREE.Mesh(
      new THREE.BoxGeometry(7.0, 0.04, 2.7),
      trimMat
    );
    bottomWeightPlate.position.set(0, -0.085, 0.15);
    keyboardGroup.add(bottomWeightPlate);

    const bottomWeightMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(6.8, 2.55),
      bottomWeightMat
    );
    bottomWeightMesh.rotation.x = Math.PI / 2;
    bottomWeightMesh.position.set(0, -0.107, 0.15);
    keyboardGroup.add(bottomWeightMesh);

    // --- 3. Inclined Top Deck (Aluminum Plate + Bezel Rails + 81 Keys + South-Facing RGB LEDs) ---
    const deckGroup = new THREE.Group();
    const deckMidY = (frontH + rearH) / 2;
    deckGroup.position.set(0, deckMidY, 0);
    deckGroup.rotation.x = slopeAngle;
    keyboardGroup.add(deckGroup);

    // Recessed Aluminum Positioning Plate
    const plateMesh = new THREE.Mesh(
      new THREE.BoxGeometry(16.45, 0.08, 6.32),
      plateMat
    );
    plateMesh.position.set(0, 0.03, 0);
    deckGroup.add(plateMesh);

    // Raised Top Bezel Rails around the key well
    const railH = 0.24;
    const topRail = new THREE.Mesh(
      new THREE.BoxGeometry(caseW, railH, 0.34),
      caseMat
    );
    topRail.position.set(0, railH / 2, -caseD / 2 + 0.17);
    const bottomRail = new THREE.Mesh(
      new THREE.BoxGeometry(caseW, railH, 0.34),
      caseMat
    );
    bottomRail.position.set(0, railH / 2, caseD / 2 - 0.17);
    const leftRail = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, railH, caseD),
      caseMat
    );
    leftRail.position.set(-caseW / 2 + 0.19, railH / 2, 0);
    const rightRail = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, railH, caseD),
      caseMat
    );
    rightRail.position.set(caseW / 2 - 0.19, railH / 2, 0);
    deckGroup.add(topRail, bottomRail, leftRail, rightRail);

    // Signature Top-Right Metallic Corner Badge in the 75% exploded slot (Row 4, X=15.25..16.25)
    let cornerBadgeTex = createBadgeTexture("RS7 AIR", "HALL EFFECT", true);
    const cornerBadgeMat = new THREE.MeshStandardMaterial({
      map: cornerBadgeTex,
      roughness: 0.22,
      metalness: 0.84,
    });
    const cornerBadge = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.18, 0.78),
      [
        trimMat,
        trimMat,
        cornerBadgeMat,
        trimMat,
        trimMat,
        trimMat,
      ]
    );
    cornerBadge.position.set(15.75 - 16.25 / 2, 0.14, (4 - 2.5) * 1.02 + 0.06);
    deckGroup.add(cornerBadge);

    // Subtle glowing RGB status light bar beside top-right corner
    const lightBarMat = new THREE.MeshBasicMaterial({ color: 0x00f5a0 });
    const lightBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.05, 0.07),
      lightBarMat
    );
    lightBar.position.set(15.75 - 16.25 / 2, 0.24, (4 - 2.5) * 1.02 - 0.24);
    deckGroup.add(lightBar);

    // --- 4. 81 Sculpted Frosted PC Keycaps + Clear Switches + South-Facing RGB LEDs ---
    const geomCache = new Map<string, THREE.BufferGeometry>();
    const getKeyGeom = (w: number, row: number) => {
      // Sculpted Cherry-profile heights & subtle row tilts
      const rowHeight =
        row === 0 ? 0.56 : row === 1 ? 0.54 : row === 2 ? 0.47 : row === 3 ? 0.44 : 0.48;
      const rowTilt =
        row <= 1 ? -0.1 : row === 2 ? -0.04 : row === 3 ? 0.02 : 0.08;
      const cacheKey = `${w}-${row}`;
      let g = geomCache.get(cacheKey);
      if (!g) {
        g = createTaperedKeycapGeometry(w, rowHeight, rowTilt);
        geomCache.set(cacheKey, g);
      }
      return g;
    };

    const keycapMeshes: {
      mesh: THREE.Mesh;
      mat: THREE.MeshPhysicalMaterial;
      def: KeyDef;
      cx: number;
      cz: number;
    }[] = [];

    const disposables: { dispose: () => void }[] = [
      bodyGeom,
      sideAccentGeom,
      footGeom,
      kickstandGeom,
      caseMat,
      trimMat,
      bottomMat,
      plateMat,
      rubberMat,
      bottomWeightMat,
      cornerBadgeMat,
      lightBarMat,
    ];

    // Instanced clear magnetic Ice Blade switch housings + South-Facing RGB LEDs
    const switchGeom = new THREE.BoxGeometry(0.56, 0.14, 0.56);
    const switchMat = new THREE.MeshPhysicalMaterial({
      color: 0xdcf4ff,
      roughness: 0.15,
      transmission: 0.4,
      transparent: true,
      opacity: 0.65,
    });
    const switchInst = new THREE.InstancedMesh(
      switchGeom,
      switchMat,
      KEY_LAYOUT.length
    );

    const ledGeom = new THREE.BoxGeometry(0.52, 0.06, 0.18);
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const ledInst = new THREE.InstancedMesh(ledGeom, ledMat, KEY_LAYOUT.length);
    disposables.push(switchGeom, switchMat, ledGeom, ledMat);

    const dummy = new THREE.Object3D();
    const matrixHalfW = 16.25 / 2;
    const rowPitch = 1.015;
    const fRowOffset = -0.14; // subtle exploded gap above number row

    KEY_LAYOUT.forEach((def, idx) => {
      const cx = def.x + def.w / 2 - matrixHalfW;
      const cz =
        (def.row - 2.5) * rowPitch + (def.row === 0 ? fRowOffset : 0.06);

      // Clear magnetic switch base
      dummy.position.set(cx, 0.16, cz);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      switchInst.setMatrixAt(idx, dummy.matrix);

      // South-facing RGB LED strip right beneath the front lip of each keycap
      dummy.position.set(cx, 0.15, cz + 0.35);
      dummy.scale.set(Math.min(def.w, 2.2), 1, 1);
      dummy.updateMatrix();
      ledInst.setMatrixAt(idx, dummy.matrix);

      const geom = getKeyGeom(def.w, def.row);
      const spec = COLORWAYS[0];
      const bgHex =
        def.role === "accent"
          ? spec.keyAccentHex
          : def.role === "mod"
            ? spec.keyModHex
            : spec.keyBaseHex;
      const legHex =
        def.role === "accent" ? spec.accentLegendHex : spec.legendHex;

      const tex = createKeycapTexture(
        def.label,
        bgHex,
        legHex,
        def.w,
        def.role === "wasd"
      );

      const mat = new THREE.MeshPhysicalMaterial({
        map: tex,
        roughness: spec.keyRoughness,
        metalness: 0.04,
        clearcoat: 0.28,
        clearcoatRoughness: 0.38,
        transparent: true,
        opacity: spec.keyOpacity,
        emissive: new THREE.Color(0x000000),
        emissiveIntensity: 0.18,
      });

      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.set(cx, 0.23, cz);
      deckGroup.add(mesh);

      keycapMeshes.push({ mesh, mat, def, cx, cz });
    });

    switchInst.instanceMatrix.needsUpdate = true;
    ledInst.instanceMatrix.needsUpdate = true;
    deckGroup.add(switchInst);
    deckGroup.add(ledInst);

    // Subtle dark reflective ambient pedestal shadow beneath keyboard
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = 256;
    shadowCanvas.height = 128;
    const sctx = shadowCanvas.getContext("2d");
    if (sctx) {
      const sg = sctx.createRadialGradient(128, 64, 16, 128, 64, 120);
      sg.addColorStop(0, "rgba(0, 184, 255, 0.16)");
      sg.addColorStop(0.5, "rgba(139, 92, 246, 0.08)");
      sg.addColorStop(1, "rgba(0, 0, 0, 0)");
      sctx.fillStyle = sg;
      sctx.fillRect(0, 0, 256, 128);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(22, 11),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.set(0, -0.35, 0);
    scene.add(shadowMesh);
    disposables.push(shadowTex);

    // Live colorway switcher (re-paints materials & textures cleanly without recreating scene)
    const applyColorway = (id: ColorwayId) => {
      const spec = COLORWAYS.find((c) => c.id === id) ?? COLORWAYS[0];
      caseMat.color.setHex(spec.caseColor);
      trimMat.color.setHex(spec.caseTrimColor);
      bottomMat.color.setHex(spec.bottomColor);
      plateMat.color.setHex(spec.plateColor);

      const isLight = id === "white";
      const nextCornerTex = createBadgeTexture(
        "RS7 AIR",
        "HALL EFFECT",
        !isLight
      );
      cornerBadgeTex.dispose();
      cornerBadgeTex = nextCornerTex;
      cornerBadgeMat.map = nextCornerTex;
      cornerBadgeMat.needsUpdate = true;

      const nextBottomTex = createBadgeTexture(
        "ATK · RS7 AIR",
        "8K HALL EFFECT · 0.001MM RT",
        !isLight
      );
      bottomWeightTex.dispose();
      bottomWeightTex = nextBottomTex;
      bottomWeightMat.map = nextBottomTex;
      bottomWeightMat.needsUpdate = true;

      for (const item of keycapMeshes) {
        const bgHex =
          item.def.role === "accent"
            ? spec.keyAccentHex
            : item.def.role === "mod"
              ? spec.keyModHex
              : spec.keyBaseHex;
        const legHex =
          item.def.role === "accent" ? spec.accentLegendHex : spec.legendHex;

        const oldTex = item.mat.map;
        const nextTex = createKeycapTexture(
          item.def.label,
          bgHex,
          legHex,
          item.def.w,
          item.def.role === "wasd"
        );
        item.mat.map = nextTex;
        item.mat.opacity = spec.keyOpacity;
        item.mat.roughness = spec.keyRoughness;
        item.mat.needsUpdate = true;
        oldTex?.dispose();
      }
    };
    applyColorwayFnRef.current = applyColorway;

    // Smooth camera fly-to presets
    let camLerpActive = false;
    const camGoalPos = new THREE.Vector3(...CAMERA_PRESETS.hero.pos);
    const camGoalTarget = new THREE.Vector3(...CAMERA_PRESETS.hero.target);

    const flyToPreset = (preset: CameraPreset) => {
      const cfg = CAMERA_PRESETS[preset];
      camGoalPos.set(...cfg.pos);
      camGoalTarget.set(...cfg.target);
      camLerpActive = true;
      userInteractedRef.current = true;
      setHasInteracted(true);
    };
    flyToPresetFnRef.current = flyToPreset;

    const handleControlStart = () => {
      camLerpActive = false;
      if (!userInteractedRef.current) {
        userInteractedRef.current = true;
        setHasInteracted(true);
      }
    };
    controls.addEventListener("start", handleControlStart);

    // ResizeObserver for crisp responsiveness across desktop / iPad / mobile
    const handleResize = () => {
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      // Pull camera FOV slightly wider on narrow mobile viewports so all 81 keys stay framed cleanly
      const responsiveFactor = w < 440 ? 1.66 : w < 640 ? 1.42 : w < 780 ? 1.18 : 1;
      camera.fov = 34 * responsiveFactor;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    handleResize();
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    // Pause WebGL loop automatically when scrolled completely out of view (0% idle GPU)
    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    const tempColor = new THREE.Color();
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible || document.hidden) return;

      const elapsed = clock.getElapsedTime();

      // Gentle alive turntable sway before first user drag so 3D depth is instantly felt
      if (!userInteractedRef.current) {
        keyboardGroup.rotation.y = Math.sin(elapsed * 0.55) * 0.24;
        keyboardGroup.rotation.x = Math.sin(elapsed * 0.35) * 0.04;
      } else {
        // Settle keyboard group smoothly back to neutral orientation while OrbitControls owns view
        keyboardGroup.rotation.y += (0 - keyboardGroup.rotation.y) * 0.06;
        keyboardGroup.rotation.x += (0 - keyboardGroup.rotation.x) * 0.06;
      }

      // Smooth camera glide when user clicks a preset angle
      if (camLerpActive) {
        camera.position.lerp(camGoalPos, 0.09);
        controls.target.lerp(camGoalTarget, 0.09);
        if (
          camera.position.distanceTo(camGoalPos) < 0.04 &&
          controls.target.distanceTo(camGoalTarget) < 0.02
        ) {
          camera.position.copy(camGoalPos);
          controls.target.copy(camGoalTarget);
          camLerpActive = false;
        }
      }

      controls.update();

      // Live South-Facing Per-Key RGB Lighting across all 81 keys!
      const mode = rgbModeRef.current;
      for (let i = 0; i < keycapMeshes.length; i++) {
        const km = keycapMeshes[i];
        let h = 0;
        let s = 0.95;
        let l = 0.56;

        if (mode === "wave") {
          h = ((km.cx * 0.048 + km.cz * 0.035 - elapsed * 0.24) % 1 + 1) % 1;
          l = 0.56;
        } else if (mode === "pulse") {
          h = ((elapsed * 0.12) % 1 + 1) % 1;
          const breath = 0.34 + 0.28 * (0.5 + 0.5 * Math.sin(elapsed * 2.4));
          l = breath;
        } else {
          // Ice Cyan (ATK Ice Blade aesthetic)
          h = 0.53 + 0.06 * Math.sin(elapsed * 1.4 + km.cx * 0.25);
          s = 0.92;
          l = 0.58;
        }

        tempColor.setHSL(h, s, l);
        ledInst.setColorAt(i, tempColor);
        // Frosted PC keycaps catch rich translucent RGB glow from south-facing LEDs
        km.mat.emissive.copy(tempColor);
        km.mat.emissiveIntensity =
          colorwayRef.current === "white"
            ? 0.15
            : colorwayRef.current === "black"
              ? 0.18
              : 0.24;
      }
      if (ledInst.instanceColor) {
        ledInst.instanceColor.needsUpdate = true;
      }

      // Sync top-right status light bar color
      const barHue =
        mode === "ice" ? 0.54 : ((elapsed * 0.22) % 1 + 1) % 1;
      lightBarMat.color.setHSL(barHue, 1, 0.62);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      controls.removeEventListener("start", handleControlStart);
      controls.dispose();
      envTex.dispose();
      pmrem.dispose();
      cornerBadgeTex.dispose();
      bottomWeightTex.dispose();
      geomCache.forEach((g) => g.dispose());
      keycapMeshes.forEach((k) => {
        k.mat.map?.dispose();
        k.mat.dispose();
      });
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handlePresetClick = (preset: CameraPreset) => {
    setActivePreset(preset);
    flyToPresetFnRef.current?.(preset);
  };

  const cycleRgbMode = () => {
    setRgbMode((prev) =>
      prev === "wave" ? "pulse" : prev === "pulse" ? "ice" : "wave"
    );
  };

  const presetLabels: { id: CameraPreset; label: string }[] = [
    { id: "hero", label: "3/4" },
    { id: "top", label: lang === "en" ? "Top" : "Trên" },
    { id: "side", label: lang === "en" ? "Side" : "Cạnh" },
    { id: "back", label: lang === "en" ? "Back" : "Mặt sau" },
  ];

  const rgbLabel =
    rgbMode === "wave"
      ? "RGB Wave"
      : rgbMode === "pulse"
        ? "RGB Pulse"
        : "Ice Cyan";

  if (webglFailed) {
    return (
      <div className="flex h-full w-full items-center justify-center p-24 text-center text-body text-ash">
        {lang === "en"
          ? "3D WebGL preview is not supported in this browser."
          : "Trình duyệt hiện tại không hỗ trợ xem 3D WebGL."}
      </div>
    );
  }

  return (
    <div className="relative h-full w-full select-none">
      {/* 3D WebGL Canvas Mount */}
      <div
        ref={mountRef}
        className="h-full w-full cursor-grab active:cursor-grabbing"
        aria-label={
          lang === "en"
            ? "Interactive 3D ATK RS7 Air keyboard — drag to rotate 360 degrees"
            : "Mô hình 3D bàn phím ATK RS7 Air — kéo chuột để xoay 360 độ"
        }
      />

      {/* Top-Left Interactive Hint Pill */}
      <div className="pointer-events-none absolute top-14 left-14 sm:top-16 sm:left-16 z-20 flex items-center gap-8">
        <span
          className={`inline-flex items-center gap-6 rounded-full-5 bg-graphite/85 backdrop-blur-md border border-steel px-12 py-[5px] text-[11px] font-medium text-porcelain/90 transition-opacity duration-500 ${
            hasInteracted ? "opacity-65" : "opacity-100"
          }`}
        >
          <Move3d className="h-[13px] w-[13px] text-[#00f5a0]" strokeWidth={1.75} />
          <span>
            {lang === "en"
              ? "3D · Drag to rotate 360°"
              : "3D · Kéo chuột để xoay 360°"}
          </span>
        </span>
      </div>

      {/* Top-Right Quick-View Info Button */}
      <div className="absolute top-14 right-14 sm:top-16 sm:right-16 z-20">
        <button
          type="button"
          onClick={onInspectDetails}
          className="rgb-hover-pill inline-flex items-center gap-6 rounded-full-5 bg-graphite/85 backdrop-blur-md border border-steel px-12 py-[5px] text-[11px] font-medium text-porcelain/90 hover:text-porcelain transition-colors cursor-pointer"
        >
          <Info className="h-[13px] w-[13px] text-ash" strokeWidth={1.75} />
          <span>{lang === "en" ? "Specs & Drivers" : "Xem nhanh"}</span>
        </button>
      </div>

      {/* Bottom Interactive Review Controls Bar */}
      <div className="pointer-events-none absolute inset-x-12 bottom-12 sm:inset-x-16 sm:bottom-14 z-20 flex flex-wrap items-center justify-between gap-8">
        {/* Left: 5 Real ATK RS7 Air Colorway Swatches */}
        <div
          role="group"
          aria-label={lang === "en" ? "Choose keyboard colorway" : "Chọn phối màu bàn phím"}
          className="pointer-events-auto inline-flex items-center gap-6 rounded-full-5 bg-graphite/85 backdrop-blur-md border border-steel px-10 py-[5px]"
        >
          {COLORWAYS.map((cw) => {
            const active = cw.id === colorway;
            return (
              <button
                key={cw.id}
                type="button"
                onClick={() => setColorway(cw.id)}
                title={lang === "en" ? cw.labelEn : cw.labelVi}
                aria-label={lang === "en" ? cw.labelEn : cw.labelVi}
                aria-pressed={active}
                className={`h-[16px] w-[16px] rounded-full-5 transition-transform duration-200 cursor-pointer ${
                  active
                    ? "scale-115 ring-2 ring-porcelain ring-offset-1 ring-offset-graphite"
                    : "opacity-75 hover:opacity-100 hover:scale-110"
                }`}
                style={{
                  backgroundColor: cw.swatch,
                  border: "1px solid rgba(255,255,255,0.28)",
                }}
              />
            );
          })}
        </div>

        {/* Center: Quick Review Camera Angle Presets */}
        <div className="pointer-events-auto inline-flex items-center gap-4 rounded-full-5 bg-graphite/85 backdrop-blur-md border border-steel p-[3px]">
          {presetLabels.map((p) => {
            const isActive = activePreset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handlePresetClick(p.id)}
                className={`rounded-full-5 px-10 py-[3px] text-[11px] font-medium transition-colors cursor-pointer ${
                  isActive
                    ? "bg-carbon text-porcelain border border-slate/60"
                    : "text-ash hover:text-porcelain border border-transparent"
                }`}
              >
                {p.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handlePresetClick("hero")}
            title={lang === "en" ? "Reset 3D view" : "Đặt lại góc nhìn"}
            aria-label={lang === "en" ? "Reset 3D view" : "Đặt lại góc nhìn"}
            className="inline-flex h-[22px] w-[22px] items-center justify-center rounded-full-5 text-ash hover:text-porcelain transition-colors cursor-pointer"
          >
            <RotateCcw className="h-[12px] w-[12px]" strokeWidth={1.75} />
          </button>
        </div>

        {/* Right: Live Per-Key RGB Mode Switcher */}
        <button
          type="button"
          onClick={cycleRgbMode}
          className="pointer-events-auto rgb-hover-pill inline-flex items-center gap-6 rounded-full-5 bg-graphite/85 backdrop-blur-md border border-steel px-12 py-[5px] text-[11px] font-medium text-porcelain cursor-pointer"
        >
          <Sparkles className="h-[12px] w-[12px] text-[#ffd500]" strokeWidth={1.75} />
          <span>{rgbLabel}</span>
        </button>
      </div>
    </div>
  );
}
