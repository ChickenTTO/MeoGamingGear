import * as THREE from "three";
import {
  ACCRETION_DISK_FRAGMENT_SHADER,
  ACCRETION_DISK_VERTEX_SHADER,
  ATMOSPHERE_SHELL_FRAGMENT_SHADER,
  ATMOSPHERE_SHELL_VERTEX_SHADER,
  BLACK_HOLE_FRAGMENT_SHADER,
  BLACK_HOLE_VERTEX_SHADER,
  CRYO_PLANET_FRAGMENT_SHADER,
  DEEP_STARFIELD_FRAGMENT_SHADER,
  DEEP_STARFIELD_VERTEX_SHADER,
  DUST_LANE_FRAGMENT_SHADER,
  ENERGY_RING_FRAGMENT_SHADER,
  ENERGY_RING_VERTEX_SHADER,
  GALAXY_STAR_FRAGMENT_SHADER,
  GALAXY_STAR_VERTEX_SHADER,
  GAS_GIANT_FRAGMENT_SHADER,
  GAS_GIANT_VERTEX_SHADER,
  LENSING_HALO_FRAGMENT_SHADER,
  LENSING_HALO_VERTEX_SHADER,
  MOLTEN_PLANET_FRAGMENT_SHADER,
  MOLTEN_PLANET_VERTEX_SHADER,
  MOON_FRAGMENT_SHADER,
  NEBULA_CLOUD_FRAGMENT_SHADER,
  NEBULA_CLOUD_VERTEX_SHADER,
  PLANET_RING_FRAGMENT_SHADER,
  PLANET_RING_VERTEX_SHADER,
  POLAR_JET_FRAGMENT_SHADER,
  POLAR_JET_VERTEX_SHADER,
  SPIRAL_RIBBON_FRAGMENT_SHADER,
  SPIRAL_RIBBON_VERTEX_SHADER,
} from "./shaders";

export interface Disposable {
  dispose: () => void;
}

export interface GalaxyModelHandles {
  galaxyGroup: THREE.Group;
  deepStars: THREE.Points;
  distantGalaxies: THREE.Group[];
  chronosGroup: THREE.Group;
  novaGroup: THREE.Group;
  cryoGroup: THREE.Group;
  update: (elapsed: number, dt: number, camera: THREE.Camera, reducedMotion: boolean) => void;
  setPixelRatio: (dpr: number) => void;
}

// Seeded PRNG so the 3D Galaxy composition is artistically balanced & deterministic across loads
function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function getSpiralArmAngle(branchAngle: number, r: number, spinFactor: number): number {
  return branchAngle + Math.log(1.0 + r * 0.85) * 2.35 + r * spinFactor * 0.28;
}

// =============================================================================
// Helper: Build a Custom 3D Twisted Spiral Nebula Ribbon Geometry
// =============================================================================
function createSpiralRibbonGeometry(
  branchAngle: number,
  spinFactor: number,
  rStart: number,
  rEnd: number,
  baseWidth: number,
  segments: number
): THREE.BufferGeometry {
  const positions = new Float32Array((segments + 1) * 2 * 3);
  const uvs = new Float32Array((segments + 1) * 2 * 2);
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const r = rStart + (rEnd - rStart) * t;
    const theta = getSpiralArmAngle(branchAngle, r, spinFactor);

    const cx = Math.sin(theta) * r;
    const cz = Math.cos(theta) * r;
    // Match the 3D S-shaped galactic warp
    const warpY =
      THREE.MathUtils.smoothstep(r, 7.0, 19.5) * Math.sin(theta + 0.6) * 1.1;

    // Outward radial vector and slight 3D roll so the ribbon catches light from low angles too
    const radX = Math.sin(theta);
    const radZ = Math.cos(theta);
    const halfW = baseWidth * (0.45 + t * 1.35);
    const tiltAngle = 0.28 + Math.sin(t * Math.PI * 2.0 + branchAngle) * 0.22;
    const cosTilt = Math.cos(tiltAngle);
    const sinTilt = Math.sin(tiltAngle);

    const vIdx = i * 2;
    // Inner edge vertex
    positions[vIdx * 3] = cx - radX * halfW * cosTilt;
    positions[vIdx * 3 + 1] = warpY - halfW * sinTilt * 0.45;
    positions[vIdx * 3 + 2] = cz - radZ * halfW * cosTilt;
    uvs[vIdx * 2] = t;
    uvs[vIdx * 2 + 1] = 0;

    // Outer edge vertex
    positions[(vIdx + 1) * 3] = cx + radX * halfW * cosTilt;
    positions[(vIdx + 1) * 3 + 1] = warpY + halfW * sinTilt * 0.45;
    positions[(vIdx + 1) * 3 + 2] = cz + radZ * halfW * cosTilt;
    uvs[(vIdx + 1) * 2] = t;
    uvs[(vIdx + 1) * 2 + 1] = 1;

    if (i < segments) {
      const a = vIdx;
      const b = vIdx + 1;
      const c = vIdx + 2;
      const d = vIdx + 3;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geom.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

// =============================================================================
// Helper: Build a Distant Miniature 3D Spiral Galaxy for Deep-Field Scale
// =============================================================================
function createDistantMiniGalaxy(
  disposables: Disposable[],
  rng: () => number,
  starCount: number,
  radiusMax: number,
  innerHex: string,
  outerHex: string,
  dpr: number
): { group: THREE.Group; mat: THREE.ShaderMaterial } {
  const group = new THREE.Group();
  const positions = new Float32Array(starCount * 3);
  const colors = new Float32Array(starCount * 3);
  const scales = new Float32Array(starCount);
  const randomness = new Float32Array(starCount * 3);
  const radii = new Float32Array(starCount);
  const twinkles = new Float32Array(starCount);
  const starTypes = new Float32Array(starCount);

  const cIn = new THREE.Color(innerHex);
  const cOut = new THREE.Color(outerHex);
  const cTmp = new THREE.Color();

  for (let i = 0; i < starCount; i++) {
    const i3 = i * 3;
    const rn = Math.pow(rng(), 1.65);
    const r = 0.08 + rn * radiusMax;
    const branch = ((i % 2) / 2) * Math.PI * 2;
    const angle = branch + r * 1.1;

    positions[i3] = Math.sin(angle) * r;
    positions[i3 + 1] = 0;
    positions[i3 + 2] = Math.cos(angle) * r;

    const spread = 0.14 + r * 0.22;
    randomness[i3] = (rng() - 0.5) * spread;
    randomness[i3 + 1] = (rng() - 0.5) * (0.28 * Math.exp(-r * 0.4) + 0.08);
    randomness[i3 + 2] = (rng() - 0.5) * spread;

    cTmp.copy(cIn).lerp(cOut, rn);
    colors[i3] = cTmp.r;
    colors[i3 + 1] = cTmp.g;
    colors[i3 + 2] = cTmp.b;

    scales[i] = 0.7 + rng() * 1.4;
    radii[i] = r;
    twinkles[i] = rng();
    starTypes[i] = rng() * 0.85;
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geom.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
  geom.setAttribute("aRandomness", new THREE.BufferAttribute(randomness, 3));
  geom.setAttribute("aRadius", new THREE.BufferAttribute(radii, 1));
  geom.setAttribute("aTwinkle", new THREE.BufferAttribute(twinkles, 1));
  geom.setAttribute("aStarType", new THREE.BufferAttribute(starTypes, 1));

  const mat = new THREE.ShaderMaterial({
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: dpr },
    },
    vertexShader: GALAXY_STAR_VERTEX_SHADER,
    fragmentShader: GALAXY_STAR_FRAGMENT_SHADER,
  });

  disposables.push(geom, mat);
  group.add(new THREE.Points(geom, mat));
  return { group, mat };
}

// =============================================================================
// Master 3D Galaxy Scene Builder
// =============================================================================
export function buildGalaxyScene(
  scene: THREE.Scene,
  disposables: Disposable[],
  isMobile: boolean,
  dpr: number
): GalaxyModelHandles {
  const rng = createRng(20260742);
  const pixelRatioUniforms: { value: number }[] = [];

  // Master tilted 3D Galaxy coordinate frame
  const galaxyGroup = new THREE.Group();
  galaxyGroup.rotation.set(0.52, 0.0, -0.24);
  galaxyGroup.position.set(0, -0.4, -2.0);
  scene.add(galaxyGroup);

  // ===========================================================================
  // 0. Dynamic Lighting From the Supermassive Galactic Core
  // ===========================================================================
  const coreLightGold = new THREE.PointLight(0xffdfb0, 5.5, 42, 1.35);
  coreLightGold.position.set(0, 0.4, 0);
  galaxyGroup.add(coreLightGold);

  const coreLightCyan = new THREE.PointLight(0x38f2ff, 4.2, 48, 1.3);
  coreLightCyan.position.set(0, -0.4, 0);
  galaxyGroup.add(coreLightCyan);

  const hemiLight = new THREE.HemisphereLight(0x7ac8ff, 0x2b124c, 0.85);
  scene.add(hemiLight);

  // Subtle cosmic rim light so instanced 3D asteroids & crystalline moonlets keep chiseled facet definition
  const rimDirLight = new THREE.DirectionalLight(0x88d4ff, 0.72);
  rimDirLight.position.set(-14, 10, 18);
  scene.add(rimDirLight);

  // ===========================================================================
  // 1. Supermassive Black Hole Singularity, Gargantua Lensing & Accretion Disk
  // ===========================================================================
  const coreGroup = new THREE.Group();
  galaxyGroup.add(coreGroup);

  // 1A. Event Horizon Singularity Sphere (high-tessellation solid depth-occluding void core)
  const bhGeom = new THREE.SphereGeometry(1.12, isMobile ? 56 : 80, isMobile ? 56 : 80);
  const bhMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: BLACK_HOLE_VERTEX_SHADER,
    fragmentShader: BLACK_HOLE_FRAGMENT_SHADER,
    depthWrite: true,
    depthTest: true,
  });
  disposables.push(bhGeom, bhMat);
  const bhMesh = new THREE.Mesh(bhGeom, bhMat);
  bhMesh.renderOrder = 2;
  coreGroup.add(bhMesh);

  // 1B. Gargantua Gravitational Lensing Halo (billboarded to face camera in 3D)
  const lensGeom = new THREE.PlaneGeometry(7.8, 7.8);
  const lensMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: LENSING_HALO_VERTEX_SHADER,
    fragmentShader: LENSING_HALO_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  disposables.push(lensGeom, lensMat);
  const lensMesh = new THREE.Mesh(lensGeom, lensMat);
  lensMesh.renderOrder = 3;
  coreGroup.add(lensMesh);

  // 1C. Primary 3D Swirling Accretion Disk (high-segment XZ plane for silky close-up curvature)
  const diskGeom = new THREE.RingGeometry(1.26, 5.65, isMobile ? 128 : 192, isMobile ? 28 : 44);
  diskGeom.rotateX(-Math.PI / 2);
  const diskMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0.78 },
    },
    vertexShader: ACCRETION_DISK_VERTEX_SHADER,
    fragmentShader: ACCRETION_DISK_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  disposables.push(diskGeom, diskMat);
  const diskMesh = new THREE.Mesh(diskGeom, diskMat);
  diskMesh.renderOrder = 4;
  coreGroup.add(diskMesh);

  // 1D. Secondary Inclined Corona Plasma Ring (gives thick 3D depth even edge-on)
  const subDiskGeom = new THREE.RingGeometry(1.38, 3.85, 72, 10);
  subDiskGeom.rotateX(-Math.PI / 2);
  const subDiskMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0.32 },
    },
    vertexShader: ACCRETION_DISK_VERTEX_SHADER,
    fragmentShader: ACCRETION_DISK_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  disposables.push(subDiskGeom, subDiskMat);
  const subDiskMesh = new THREE.Mesh(subDiskGeom, subDiskMat);
  subDiskMesh.rotation.set(0.16, 0.5, -0.11);
  coreGroup.add(subDiskMesh);

  // 1E. Twin 3D Relativistic Polar Plasma Jets (Outer + Tight Inner Core Beams)
  const jetHeight = 12.2;
  const topJetGeom = new THREE.CylinderGeometry(1.75, 0.20, jetHeight, 32, 16, true);
  const botJetGeom = new THREE.CylinderGeometry(0.20, 1.75, jetHeight, 32, 16, true);
  const topJetCoreGeom = new THREE.CylinderGeometry(0.48, 0.08, jetHeight * 0.82, 20, 10, true);
  const botJetCoreGeom = new THREE.CylinderGeometry(0.08, 0.48, jetHeight * 0.82, 20, 10, true);

  const topJetMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uDirection: { value: 1.0 } },
    vertexShader: POLAR_JET_VERTEX_SHADER,
    fragmentShader: POLAR_JET_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const botJetMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uDirection: { value: -1.0 } },
    vertexShader: POLAR_JET_VERTEX_SHADER,
    fragmentShader: POLAR_JET_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  disposables.push(
    topJetGeom,
    botJetGeom,
    topJetCoreGeom,
    botJetCoreGeom,
    topJetMat,
    botJetMat
  );

  const topJet = new THREE.Mesh(topJetGeom, topJetMat);
  topJet.position.y = 0.85 + jetHeight * 0.5;
  const botJet = new THREE.Mesh(botJetGeom, botJetMat);
  botJet.position.y = -0.85 - jetHeight * 0.5;
  const topJetCore = new THREE.Mesh(topJetCoreGeom, topJetMat);
  topJetCore.position.y = 0.7 + jetHeight * 0.41;
  const botJetCore = new THREE.Mesh(botJetCoreGeom, botJetMat);
  botJetCore.position.y = -0.7 - jetHeight * 0.41;
  coreGroup.add(topJet, botJet, topJetCore, botJetCore);

  // 1F. Helical Spiraling Polar Jet Particles
  const jetParticleCount = isMobile ? 220 : 480;
  const jpPos = new Float32Array(jetParticleCount * 3);
  const jpCol = new Float32Array(jetParticleCount * 3);
  const jpScale = new Float32Array(jetParticleCount);
  const jpPhase = new Float32Array(jetParticleCount);
  const jpSeeds = new Float32Array(jetParticleCount * 3); // [sign, helixOffset, speed]

  const cJetBase = new THREE.Color("#e0faff");
  const cJetMid = new THREE.Color("#38f2ff");
  const cJetTip = new THREE.Color("#8b5cf6");
  const cTmp = new THREE.Color();

  for (let i = 0; i < jetParticleCount; i++) {
    const i3 = i * 3;
    const sign = i % 2 === 0 ? 1 : -1;
    const hNorm = rng();
    const y = sign * (1.1 + hNorm * 11.2);
    const radius = 0.14 + hNorm * 1.15 + rng() * 0.18;
    const theta = hNorm * 14.0 + (i % 2) * Math.PI + rng() * 0.8;

    jpPos[i3] = Math.cos(theta) * radius;
    jpPos[i3 + 1] = y;
    jpPos[i3 + 2] = Math.sin(theta) * radius;

    jpSeeds[i3] = sign;
    jpSeeds[i3 + 1] = theta;
    jpSeeds[i3 + 2] = 0.18 + rng() * 0.22;

    cTmp.copy(cJetBase).lerp(cJetMid, Math.min(1, hNorm * 1.8));
    if (hNorm > 0.5) cTmp.lerp(cJetTip, (hNorm - 0.5) * 2.0);
    jpCol[i3] = cTmp.r;
    jpCol[i3 + 1] = cTmp.g;
    jpCol[i3 + 2] = cTmp.b;

    jpScale[i] = 0.9 + rng() * 1.9;
    jpPhase[i] = rng() * 10;
  }

  const jetPartGeom = new THREE.BufferGeometry();
  const jpPosAttr = new THREE.BufferAttribute(jpPos, 3);
  jetPartGeom.setAttribute("position", jpPosAttr);
  jetPartGeom.setAttribute("color", new THREE.BufferAttribute(jpCol, 3));
  jetPartGeom.setAttribute("aScale", new THREE.BufferAttribute(jpScale, 1));
  jetPartGeom.setAttribute("aPhase", new THREE.BufferAttribute(jpPhase, 1));

  const jetPartMat = new THREE.ShaderMaterial({
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: dpr },
    },
    vertexShader: DEEP_STARFIELD_VERTEX_SHADER,
    fragmentShader: DEEP_STARFIELD_FRAGMENT_SHADER,
  });
  pixelRatioUniforms.push(jetPartMat.uniforms.uPixelRatio);
  disposables.push(jetPartGeom, jetPartMat);
  const jetParticles = new THREE.Points(jetPartGeom, jetPartMat);
  coreGroup.add(jetParticles);

  // ===========================================================================
  // 2. Multi-Layered 3D Barred-Spiral Galaxy Disk, Ribbons, Nebulae & Dust
  // ===========================================================================
  const spiralCount = isMobile ? 14500 : 32000;
  const majorArms = 4;
  const maxRadius = 19.5;
  const spinFactor = 0.44;

  const sPos = new Float32Array(spiralCount * 3);
  const sCol = new Float32Array(spiralCount * 3);
  const sScale = new Float32Array(spiralCount);
  const sRand = new Float32Array(spiralCount * 3);
  const sRadii = new Float32Array(spiralCount);
  const sTwinkle = new Float32Array(spiralCount);
  const sTypes = new Float32Array(spiralCount);

  const cCoreGold = new THREE.Color("#fff4d6");
  const cWarmAmber = new THREE.Color("#ffbe5c");
  const cIceCyan = new THREE.Color("#38f2ff");
  const cSapphire = new THREE.Color("#3b82f6");
  const cViolet = new THREE.Color("#8b5cf6");
  const cMagenta = new THREE.Color("#f43f8e");
  const cDeepBlue = new THREE.Color("#1e3a8a");

  for (let i = 0; i < spiralCount; i++) {
    const i3 = i * 3;
    const popRoll = rng();

    let radius: number;
    let baseAngle: number;
    let rx: number;
    let ry: number;
    let rz: number;

    if (popRoll < 0.09) {
      // Population A: Luminous 3D Central Ellipsoidal Bulge & Galactic Bar (kept cleanly outside Event Horizon)
      radius = 2.25 + Math.pow(rng(), 1.35) * 3.8;
      baseAngle = rng() * Math.PI * 2;
      // Subtle bar elongation along X axis
      const barStretchX = 1.32;
      const barStretchZ = 0.78;
      sPos[i3] = Math.sin(baseAngle) * radius * barStretchX;
      sPos[i3 + 1] = 0;
      sPos[i3 + 2] = Math.cos(baseAngle) * radius * barStretchZ;

      const bulgeHeight = Math.exp(-radius * 0.35) * 1.55 + 0.28;
      rx = (rng() - 0.5) * 0.65;
      ry = Math.pow(rng(), 2.3) * (rng() < 0.5 ? 1 : -1) * bulgeHeight;
      rz = (rng() - 0.5) * 0.65;
    } else if (popRoll < 0.14) {
      // Population B: 3D Spherical Galactic Halo Stars (gives rich vertical 3D parallax!)
      radius = 4.2 + rng() * (maxRadius * 0.85);
      const theta = rng() * Math.PI * 2;
      const phi = Math.acos(2 * rng() - 1);
      sPos[i3] = Math.sin(phi) * Math.cos(theta) * radius;
      sPos[i3 + 1] = Math.cos(phi) * radius * 0.42;
      sPos[i3 + 2] = Math.sin(phi) * Math.sin(theta) * radius;

      rx = (rng() - 0.5) * 0.4;
      ry = (rng() - 0.5) * 0.4;
      rz = (rng() - 0.5) * 0.4;
    } else {
      // Population C: 4 Major Logarithmic Spiral Arms + 2 Inter-Arm Spurs
      const rNorm = Math.pow(rng(), 1.38);
      radius = 2.65 + rNorm * (maxRadius - 2.65);
      const isSpur = rng() < 0.18;
      const armIndex = i % majorArms;
      const branchAngle =
        (armIndex / majorArms) * Math.PI * 2 + (isSpur ? Math.PI / majorArms : 0);
      const spiralAngle = Math.log(1.0 + radius * 0.85) * 2.35 + radius * spinFactor * 0.28;

      sPos[i3] = Math.sin(branchAngle + spiralAngle) * radius;
      sPos[i3 + 1] = 0;
      sPos[i3 + 2] = Math.cos(branchAngle + spiralAngle) * radius;

      const armSpread = (isSpur ? 0.55 : 0.34) + radius * 0.165;
      rx = Math.pow(rng(), 2.35) * (rng() < 0.5 ? 1 : -1) * armSpread;
      ry =
        Math.pow(rng(), 2.65) *
        (rng() < 0.5 ? 1 : -1) *
        (0.32 + Math.exp(-radius * 0.24) * 1.45 + radius * 0.036);
      rz = Math.pow(rng(), 2.35) * (rng() < 0.5 ? 1 : -1) * armSpread;
    }

    sRand[i3] = rx;
    sRand[i3 + 1] = ry;
    sRand[i3 + 2] = rz;

    // Astrophysical spectral color mapping
    const t = Math.min(1, radius / maxRadius);
    if (popRoll < 0.12) {
      cTmp.copy(cCoreGold).lerp(cWarmAmber, rng() * 0.65);
    } else if (t < 0.22) {
      cTmp.copy(cCoreGold).lerp(cIceCyan, t / 0.22);
    } else if (t < 0.52) {
      cTmp.copy(cIceCyan).lerp(cSapphire, (t - 0.22) / 0.30);
    } else if (t < 0.78) {
      // Mix ionized H-II magenta nurseries along bright knots
      const isNursery = rng() < 0.24;
      cTmp.copy(cSapphire).lerp(isNursery ? cMagenta : cViolet, (t - 0.52) / 0.26);
    } else {
      const edgeCol = rng() < 0.45 ? cMagenta : cDeepBlue;
      cTmp.copy(cViolet).lerp(edgeCol, (t - 0.78) / 0.22);
    }

    cTmp.offsetHSL((rng() - 0.5) * 0.045, 0.03, (rng() - 0.5) * 0.08);
    sCol[i3] = cTmp.r;
    sCol[i3 + 1] = cTmp.g;
    sCol[i3 + 2] = cTmp.b;

    const starType = rng();
    sTypes[i] = starType;
    sScale[i] =
      starType > 0.975
        ? 3.1 + rng() * 2.4
        : starType > 0.88
          ? 1.6 + rng() * 1.25
          : 0.52 + rng() * 0.92;

    sRadii[i] = radius;
    sTwinkle[i] = rng();
  }

  const spiralGeom = new THREE.BufferGeometry();
  spiralGeom.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
  spiralGeom.setAttribute("color", new THREE.BufferAttribute(sCol, 3));
  spiralGeom.setAttribute("aScale", new THREE.BufferAttribute(sScale, 1));
  spiralGeom.setAttribute("aRandomness", new THREE.BufferAttribute(sRand, 3));
  spiralGeom.setAttribute("aRadius", new THREE.BufferAttribute(sRadii, 1));
  spiralGeom.setAttribute("aTwinkle", new THREE.BufferAttribute(sTwinkle, 1));
  spiralGeom.setAttribute("aStarType", new THREE.BufferAttribute(sTypes, 1));

  const spiralMat = new THREE.ShaderMaterial({
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: dpr },
    },
    vertexShader: GALAXY_STAR_VERTEX_SHADER,
    fragmentShader: GALAXY_STAR_FRAGMENT_SHADER,
  });
  pixelRatioUniforms.push(spiralMat.uniforms.uPixelRatio);
  disposables.push(spiralGeom, spiralMat);
  const spiralPoints = new THREE.Points(spiralGeom, spiralMat);
  galaxyGroup.add(spiralPoints);

  // 2B. 4 Sculpted 3D Spiral Plasma Nebula Ribbons (Gives genuine 3D sculptural volume)
  const ribbonMaterials: THREE.ShaderMaterial[] = [];
  const ribbonGroup = new THREE.Group();
  galaxyGroup.add(ribbonGroup);

  const ribbonColorSets = [
    { inner: "#38f2ff", mid: "#2563eb", outer: "#8b5cf6" },
    { inner: "#ffd580", mid: "#00d4ff", outer: "#ec4899" },
    { inner: "#38f2ff", mid: "#4f46e5", outer: "#a855f7" },
    { inner: "#7ef9ff", mid: "#2997ff", outer: "#f43f8e" },
  ];

  for (let arm = 0; arm < majorArms; arm++) {
    const branchAngle = (arm / majorArms) * Math.PI * 2;
    const rGeom = createSpiralRibbonGeometry(
      branchAngle,
      spinFactor,
      2.2,
      18.2,
      1.75,
      isMobile ? 48 : 80
    );
    const palette = ribbonColorSets[arm % ribbonColorSets.length];
    const rMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColorInner: { value: new THREE.Color(palette.inner) },
        uColorMid: { value: new THREE.Color(palette.mid) },
        uColorOuter: { value: new THREE.Color(palette.outer) },
      },
      vertexShader: SPIRAL_RIBBON_VERTEX_SHADER,
      fragmentShader: SPIRAL_RIBBON_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    disposables.push(rGeom, rMat);
    ribbonMaterials.push(rMat);
    ribbonGroup.add(new THREE.Mesh(rGeom, rMat));
  }

  // 2C. Procedural FBM Volumetric Nebula Clouds (Wispy Hubble-style clouds along arms)
  const nebulaCount = isMobile ? 160 : 340;
  const nPos = new Float32Array(nebulaCount * 3);
  const nCol = new Float32Array(nebulaCount * 3);
  const nScale = new Float32Array(nebulaCount);
  const nPhase = new Float32Array(nebulaCount);
  const nRot = new Float32Array(nebulaCount);

  const nebulaPalette = [
    new THREE.Color("#00e5ff"),
    new THREE.Color("#2563eb"),
    new THREE.Color("#7c3aed"),
    new THREE.Color("#ec4899"),
    new THREE.Color("#14b8a6"),
    new THREE.Color("#f59e0b"),
  ];

  for (let i = 0; i < nebulaCount; i++) {
    const i3 = i * 3;
    const rn = Math.pow(rng(), 1.15);
    const r = 3.6 + rn * (maxRadius * 0.80);
    const arm = i % majorArms;
    const branchAngle = (arm / majorArms) * Math.PI * 2;
    const angle =
      branchAngle +
      Math.log(1.0 + r * 0.85) * 2.35 +
      r * spinFactor * 0.28 +
      (rng() - 0.5) * 0.55;

    nPos[i3] = Math.sin(angle) * r;
    nPos[i3 + 1] = (rng() - 0.5) * (1.2 + Math.exp(-r * 0.2) * 1.1);
    nPos[i3 + 2] = Math.cos(angle) * r;

    const c =
      r < 4.5
        ? nebulaPalette[i % 2 === 0 ? 5 : 0]
        : nebulaPalette[i % 5];
    nCol[i3] = c.r;
    nCol[i3 + 1] = c.g;
    nCol[i3 + 2] = c.b;

    nScale[i] = 11.0 + rng() * 16.0;
    nPhase[i] = rng() * Math.PI * 2;
    nRot[i] = rng() * Math.PI * 2;
  }

  const nebGeom = new THREE.BufferGeometry();
  nebGeom.setAttribute("position", new THREE.BufferAttribute(nPos, 3));
  nebGeom.setAttribute("color", new THREE.BufferAttribute(nCol, 3));
  nebGeom.setAttribute("aScale", new THREE.BufferAttribute(nScale, 1));
  nebGeom.setAttribute("aPhase", new THREE.BufferAttribute(nPhase, 1));
  nebGeom.setAttribute("aRotation", new THREE.BufferAttribute(nRot, 1));

  const nebMat = new THREE.ShaderMaterial({
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: dpr },
      uOpacity: { value: 0.10 },
    },
    vertexShader: NEBULA_CLOUD_VERTEX_SHADER,
    fragmentShader: NEBULA_CLOUD_FRAGMENT_SHADER,
  });
  pixelRatioUniforms.push(nebMat.uniforms.uPixelRatio);
  disposables.push(nebGeom, nebMat);
  galaxyGroup.add(new THREE.Points(nebGeom, nebMat));

  // 2D. Dark Cosmic Dust Lanes (NormalBlending Absorption for Photographic Depth)
  const dustCount = isMobile ? 65 : 140;
  const dPos = new Float32Array(dustCount * 3);
  const dCol = new Float32Array(dustCount * 3);
  const dScale = new Float32Array(dustCount);
  const dPhase = new Float32Array(dustCount);
  const dRot = new Float32Array(dustCount);
  const dustColor = new THREE.Color("#060312");

  for (let i = 0; i < dustCount; i++) {
    const i3 = i * 3;
    const r = 3.0 + Math.pow(rng(), 1.1) * 12.5;
    const arm = i % majorArms;
    const branchAngle = (arm / majorArms) * Math.PI * 2;
    // Offset slightly behind the bright leading edge of each spiral arm
    const angle =
      branchAngle +
      Math.log(1.0 + r * 0.85) * 2.35 +
      r * spinFactor * 0.28 -
      0.16 +
      (rng() - 0.5) * 0.22;

    dPos[i3] = Math.sin(angle) * r;
    dPos[i3 + 1] = (rng() - 0.5) * 0.55;
    dPos[i3 + 2] = Math.cos(angle) * r;

    dCol[i3] = dustColor.r;
    dCol[i3 + 1] = dustColor.g;
    dCol[i3 + 2] = dustColor.b;

    dScale[i] = 9.0 + rng() * 11.0;
    dPhase[i] = rng() * Math.PI * 2;
    dRot[i] = rng() * Math.PI * 2;
  }

  const dustGeom = new THREE.BufferGeometry();
  dustGeom.setAttribute("position", new THREE.BufferAttribute(dPos, 3));
  dustGeom.setAttribute("color", new THREE.BufferAttribute(dCol, 3));
  dustGeom.setAttribute("aScale", new THREE.BufferAttribute(dScale, 1));
  dustGeom.setAttribute("aPhase", new THREE.BufferAttribute(dPhase, 1));
  dustGeom.setAttribute("aRotation", new THREE.BufferAttribute(dRot, 1));

  const dustMat = new THREE.ShaderMaterial({
    depthWrite: false,
    blending: THREE.NormalBlending,
    vertexColors: true,
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: dpr },
      uOpacity: { value: 0.46 },
    },
    vertexShader: NEBULA_CLOUD_VERTEX_SHADER,
    fragmentShader: DUST_LANE_FRAGMENT_SHADER,
  });
  pixelRatioUniforms.push(dustMat.uniforms.uPixelRatio);
  disposables.push(dustGeom, dustMat);
  galaxyGroup.add(new THREE.Points(dustGeom, dustMat));

  // 2E. 3D Globular Star Clusters Orbiting in the Upper & Lower Galactic Halo
  const clusterCount = isMobile ? 8 : 14;
  const starsPerCluster = isMobile ? 42 : 68;
  const gcTotal = clusterCount * starsPerCluster;
  const gcPos = new Float32Array(gcTotal * 3);
  const gcCol = new Float32Array(gcTotal * 3);
  const gcScale = new Float32Array(gcTotal);
  const gcPhase = new Float32Array(gcTotal);

  for (let cIdx = 0; cIdx < clusterCount; cIdx++) {
    const cr = 5.5 + rng() * 11.0;
    const cTheta = (cIdx / clusterCount) * Math.PI * 2 + rng() * 0.5;
    const cY = (cIdx % 2 === 0 ? 1 : -1) * (2.6 + rng() * 4.4);
    const cx = Math.cos(cTheta) * cr;
    const cz = Math.sin(cTheta) * cr;
    const clusterTint = cIdx % 3 === 0 ? cIceCyan : cIdx % 3 === 1 ? cCoreGold : cViolet;

    for (let s = 0; s < starsPerCluster; s++) {
      const idx = cIdx * starsPerCluster + s;
      const i3 = idx * 3;
      const sr = Math.pow(rng(), 2.1) * 0.72;
      const st = rng() * Math.PI * 2;
      const sp = Math.acos(2 * rng() - 1);

      gcPos[i3] = cx + sr * Math.sin(sp) * Math.cos(st);
      gcPos[i3 + 1] = cY + sr * Math.cos(sp);
      gcPos[i3 + 2] = cz + sr * Math.sin(sp) * Math.sin(st);

      cTmp.copy(clusterTint).lerp(cCoreGold, 1.0 - sr / 0.72);
      gcCol[i3] = cTmp.r;
      gcCol[i3 + 1] = cTmp.g;
      gcCol[i3 + 2] = cTmp.b;

      gcScale[idx] = s === 0 ? 3.2 : 0.65 + rng() * 1.1;
      gcPhase[idx] = rng() * 10;
    }
  }

  const gcGeom = new THREE.BufferGeometry();
  gcGeom.setAttribute("position", new THREE.BufferAttribute(gcPos, 3));
  gcGeom.setAttribute("color", new THREE.BufferAttribute(gcCol, 3));
  gcGeom.setAttribute("aScale", new THREE.BufferAttribute(gcScale, 1));
  gcGeom.setAttribute("aPhase", new THREE.BufferAttribute(gcPhase, 1));
  const gcMat = new THREE.ShaderMaterial({
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: dpr },
    },
    vertexShader: DEEP_STARFIELD_VERTEX_SHADER,
    fragmentShader: DEEP_STARFIELD_FRAGMENT_SHADER,
  });
  pixelRatioUniforms.push(gcMat.uniforms.uPixelRatio);
  disposables.push(gcGeom, gcMat);
  const globularClusters = new THREE.Points(gcGeom, gcMat);
  galaxyGroup.add(globularClusters);

  // 2F. Hairline 3D Celestial Orbital Trajectory Rings (Refined Precision Depth)
  const orbitRingConfigs = [
    { r: 9.6, color: 0x38f2ff, opacity: 0.14, tiltX: 0.08, tiltZ: -0.05 },
    { r: 11.4, color: 0xec4899, opacity: 0.12, tiltX: -0.1, tiltZ: 0.07 },
    { r: 14.8, color: 0x8b5cf6, opacity: 0.11, tiltX: 0.14, tiltZ: 0.09 },
  ];
  for (const cfg of orbitRingConfigs) {
    const segs = 128;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * cfg.r, 0, Math.sin(a) * cfg.r));
    }
    const oGeom = new THREE.BufferGeometry().setFromPoints(pts);
    const oMat = new THREE.LineBasicMaterial({
      color: cfg.color,
      transparent: true,
      opacity: cfg.opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    disposables.push(oGeom, oMat);
    const ringLine = new THREE.Line(oGeom, oMat);
    ringLine.rotation.set(cfg.tiltX, 0, cfg.tiltZ);
    galaxyGroup.add(ringLine);
  }

  // ===========================================================================
  // 3. Solid 3D Orbiting Exoplanets, Ring Systems, Moons & 3D Asteroid Belt
  // ===========================================================================
  const coreWorldPos = new THREE.Vector3();
  const planetWorldPos = new THREE.Vector3();

  // --- 3A. HERO PLANET 1: "Chronos" (3D Ringed Gas Giant + Orbiting Moon) ---
  // Starts on the right/upper-right flank so it frames the Hero stage majestically!
  const chronosOrbitPlane = new THREE.Group();
  chronosOrbitPlane.rotation.set(0.08, 0, -0.05);
  galaxyGroup.add(chronosOrbitPlane);

  const chronosGroup = new THREE.Group();
  const chronosOrbitRadius = 11.4;
  const chronosStartAngle = -0.78; // Open right flank cleanly beside the Hero keyboard stage!
  chronosOrbitPlane.add(chronosGroup);

  const chronosRadius = 1.42;
  const chronosAxialGroup = new THREE.Group();
  chronosAxialGroup.rotation.set(0.3, 0.18, 0.36); // Authentic Saturnian axial tilt aligning spin, rings & moon
  chronosGroup.add(chronosAxialGroup);

  const chronosSegs = isMobile ? 64 : 96;
  const chronosGeom = new THREE.SphereGeometry(chronosRadius, chronosSegs, chronosSegs);
  const chronosMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uLightPos: { value: new THREE.Vector3() },
    },
    vertexShader: GAS_GIANT_VERTEX_SHADER,
    fragmentShader: GAS_GIANT_FRAGMENT_SHADER,
  });
  const chronosMesh = new THREE.Mesh(chronosGeom, chronosMat);
  chronosAxialGroup.add(chronosMesh);

  const chronosAtmoGeom = new THREE.SphereGeometry(chronosRadius * 1.11, 56, 56);
  const chronosAtmoMat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(0x38f2ff) },
      uLightPos: { value: new THREE.Vector3() },
      uIntensity: { value: 0.92 },
    },
    vertexShader: ATMOSPHERE_SHELL_VERTEX_SHADER,
    fragmentShader: ATMOSPHERE_SHELL_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
  });
  const chronosAtmo = new THREE.Mesh(chronosAtmoGeom, chronosAtmoMat);
  chronosAxialGroup.add(chronosAtmo);

  const ringInner = chronosRadius * 1.38;
  const ringOuter = chronosRadius * 2.72;
  const chronosRingGeom = new THREE.RingGeometry(ringInner, ringOuter, isMobile ? 160 : 256, 8);
  const chronosRingMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uInnerRadius: { value: ringInner },
      uOuterRadius: { value: ringOuter },
      uLightPos: { value: new THREE.Vector3() },
      uPlanetWorldPos: { value: new THREE.Vector3() },
      uPlanetRadius: { value: chronosRadius },
    },
    vertexShader: PLANET_RING_VERTEX_SHADER,
    fragmentShader: PLANET_RING_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const chronosRing = new THREE.Mesh(chronosRingGeom, chronosRingMat);
  chronosRing.rotation.x = Math.PI / 2;
  chronosAxialGroup.add(chronosRing);

  // Orbiting HD 3D Cratered Lunar Moon around Chronos in its equatorial plane
  const moonPivot = new THREE.Group();
  chronosAxialGroup.add(moonPivot);

  const moonGeom = new THREE.SphereGeometry(0.28, 48, 48);
  const moonMat = new THREE.ShaderMaterial({
    uniforms: {
      uLightPos: { value: new THREE.Vector3() },
    },
    vertexShader: GAS_GIANT_VERTEX_SHADER,
    fragmentShader: MOON_FRAGMENT_SHADER,
  });
  const moonMesh = new THREE.Mesh(moonGeom, moonMat);
  moonMesh.position.set(ringOuter + 0.68, 0.14, 0);
  moonPivot.add(moonMesh);

  disposables.push(
    chronosGeom,
    chronosMat,
    chronosAtmoGeom,
    chronosAtmoMat,
    chronosRingGeom,
    chronosRingMat,
    moonGeom,
    moonMat
  );

  // --- 3B. HERO PLANET 2: "Nova Prime" (3D Molten / Crystalline Cyber-World) ---
  // Starts on the left flank (-X) to balance Chronos across the Hero & page!
  const novaOrbitPlane = new THREE.Group();
  novaOrbitPlane.rotation.set(-0.1, 0, 0.07);
  galaxyGroup.add(novaOrbitPlane);

  const novaGroup = new THREE.Group();
  const novaOrbitRadius = 11.2;
  const novaStartAngle = Math.PI - 0.18; // Open mid-left flank balancing Chronos!
  novaOrbitPlane.add(novaGroup);

  const novaRadius = 1.06;
  const novaSegs = isMobile ? 64 : 96;
  const novaGeom = new THREE.SphereGeometry(novaRadius, novaSegs, novaSegs);
  const novaMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uLightPos: { value: new THREE.Vector3() },
    },
    vertexShader: MOLTEN_PLANET_VERTEX_SHADER,
    fragmentShader: MOLTEN_PLANET_FRAGMENT_SHADER,
  });
  const novaMesh = new THREE.Mesh(novaGeom, novaMat);
  novaGroup.add(novaMesh);

  const novaAtmoGeom = new THREE.SphereGeometry(novaRadius * 1.11, 48, 48);
  const novaAtmoMat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(0xf43f8e) },
      uLightPos: { value: new THREE.Vector3() },
      uIntensity: { value: 0.56 },
    },
    vertexShader: ATMOSPHERE_SHELL_VERTEX_SHADER,
    fragmentShader: ATMOSPHERE_SHELL_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
  });
  novaGroup.add(new THREE.Mesh(novaAtmoGeom, novaAtmoMat));

  // Animated 3D Plasma Orbital Ring + Faceted Metallic Crystalline Moonlet around Nova Prime
  const novaRingGeom = new THREE.TorusGeometry(1.80, 0.024, 20, 160);
  const novaRingMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: ENERGY_RING_VERTEX_SHADER,
    fragmentShader: ENERGY_RING_FRAGMENT_SHADER,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const novaRing = new THREE.Mesh(novaRingGeom, novaRingMat);
  novaRing.rotation.set(Math.PI / 2 + 0.42, 0.25, 0);
  novaGroup.add(novaRing);

  const novaSatPivot = new THREE.Group();
  novaSatPivot.rotation.set(0.42, 0, 0.25);
  novaGroup.add(novaSatPivot);

  const novaSatGeom = new THREE.OctahedronGeometry(0.17, 1);
  const novaSatMat = new THREE.MeshStandardMaterial({
    color: 0xffd87a,
    emissive: 0xff6b1a,
    emissiveIntensity: 0.72,
    roughness: 0.22,
    metalness: 0.82,
    flatShading: true,
  });
  const novaSatMesh = new THREE.Mesh(novaSatGeom, novaSatMat);
  novaSatMesh.position.set(1.80, 0, 0);
  novaSatPivot.add(novaSatMesh);

  disposables.push(
    novaGeom,
    novaMat,
    novaAtmoGeom,
    novaAtmoMat,
    novaRingGeom,
    novaRingMat,
    novaSatGeom,
    novaSatMat
  );

  // --- 3C. PLANET 3: "Cryo-7" (3D Ice-Ocean World on Outer Inclined Orbit) ---
  const cryoOrbitPlane = new THREE.Group();
  cryoOrbitPlane.rotation.set(0.14, 0, 0.09);
  galaxyGroup.add(cryoOrbitPlane);

  const cryoGroup = new THREE.Group();
  const cryoOrbitRadius = 15.0;
  const cryoStartAngle = 2.15; // Lower-left outer spiral arm (completely clear of Hero headline!)
  cryoOrbitPlane.add(cryoGroup);

  const cryoRadius = 0.88;
  const cryoSegs = isMobile ? 56 : 72;
  const cryoGeom = new THREE.SphereGeometry(cryoRadius, cryoSegs, cryoSegs);
  const cryoMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uLightPos: { value: new THREE.Vector3() },
    },
    vertexShader: GAS_GIANT_VERTEX_SHADER,
    fragmentShader: CRYO_PLANET_FRAGMENT_SHADER,
  });
  const cryoMesh = new THREE.Mesh(cryoGeom, cryoMat);
  cryoGroup.add(cryoMesh);

  const cryoAtmoGeom = new THREE.SphereGeometry(cryoRadius * 1.13, 32, 32);
  const cryoAtmoMat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(0x52c8ff) },
      uLightPos: { value: new THREE.Vector3() },
      uIntensity: { value: 0.85 },
    },
    vertexShader: ATMOSPHERE_SHELL_VERTEX_SHADER,
    fragmentShader: ATMOSPHERE_SHELL_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
  });
  cryoGroup.add(new THREE.Mesh(cryoAtmoGeom, cryoAtmoMat));
  disposables.push(cryoGeom, cryoMat, cryoAtmoGeom, cryoAtmoMat);

  // --- 3D. Instanced HD Craggy Asteroid Belt & Micro Ice-Crystal Glints (2 Draw Calls!) ---
  const rockCount = isMobile ? 240 : 560;
  // Higher-subdivision craggy asteroid geometry (162 vertices) with multi-frequency rocky ridges & impact basins
  const rockGeom = new THREE.IcosahedronGeometry(0.068, isMobile ? 1 : 2);
  const rockPosAttr = rockGeom.getAttribute("position");
  for (let v = 0; v < rockPosAttr.count; v++) {
    const vx = rockPosAttr.getX(v);
    const vy = rockPosAttr.getY(v);
    const vz = rockPosAttr.getZ(v);
    const macro = Math.sin(vx * 36.0 + vy * 28.0) * Math.cos(vz * 34.0);
    const micro = Math.sin(vx * 84.0 - vz * 68.0) * Math.sin(vy * 76.0);
    const jag = 0.80 + 0.28 * macro + 0.12 * micro;
    rockPosAttr.setXYZ(v, vx * jag, vy * jag, vz * jag);
  }
  rockGeom.computeVertexNormals();

  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x8694b4,
    emissive: 0x101c30,
    emissiveIntensity: 0.24,
    roughness: 0.68,
    metalness: 0.45,
    flatShading: true,
  });
  const rockInst = new THREE.InstancedMesh(rockGeom, rockMat, rockCount);
  rockInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  const rockOrbitData: {
    radius: number;
    angle: number;
    speed: number;
    yOffset: number;
    sx: number;
    sy: number;
    sz: number;
    rotX: number;
    rotY: number;
    rotZ: number;
    spinX: number;
    spinY: number;
  }[] = [];

  const rockColor = new THREE.Color();
  for (let i = 0; i < rockCount; i++) {
    const r = 6.4 + rng() * 11.2;
    const angle = rng() * Math.PI * 2;
    const speed = (0.042 + rng() * 0.032) * (9.0 / Math.max(r, 4.0));
    const yOffset = (rng() - 0.5) * (1.2 + r * 0.055);
    const baseS = 0.42 + Math.pow(rng(), 2.4) * 1.45;
    rockOrbitData.push({
      radius: r,
      angle,
      speed,
      yOffset,
      sx: baseS * (0.7 + rng() * 0.65),
      sy: baseS * (0.55 + rng() * 0.65),
      sz: baseS * (0.7 + rng() * 0.65),
      rotX: rng() * Math.PI * 2,
      rotY: rng() * Math.PI * 2,
      rotZ: rng() * Math.PI * 2,
      spinX: (rng() - 0.5) * 1.1,
      spinY: (rng() - 0.5) * 1.2,
    });
    rockColor.setHSL(0.60 + (rng() - 0.5) * 0.12, 0.22, 0.36 + rng() * 0.22);
    rockInst.setColorAt(i, rockColor);
  }
  if (rockInst.instanceColor) rockInst.instanceColor.needsUpdate = true;
  galaxyGroup.add(rockInst);

  // Delicate glistening micro ice-shards orbiting in the Kuiper/spiral belt (subtle astronomical glints)
  const crystalCount = isMobile ? 70 : 160;
  const crystalGeom = new THREE.OctahedronGeometry(0.042, 0);
  crystalGeom.scale(0.62, 1.45, 0.62);
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0x99f6ff,
    emissive: 0x22d3ee,
    emissiveIntensity: 0.55,
    roughness: 0.22,
    metalness: 0.72,
    flatShading: true,
  });
  const crystalInst = new THREE.InstancedMesh(crystalGeom, crystalMat, crystalCount);
  crystalInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  const crystalOrbitData: typeof rockOrbitData = [];
  const crystalPalette = [
    new THREE.Color("#38f2ff"),
    new THREE.Color("#a855f7"),
    new THREE.Color("#f43f8e"),
    new THREE.Color("#fde047"),
  ];

  for (let i = 0; i < crystalCount; i++) {
    const r = 5.4 + rng() * 11.8;
    const arm = i % majorArms;
    const angle = (arm / majorArms) * Math.PI * 2 + Math.log(1.0 + r * 0.85) * 2.35 + (rng() - 0.5) * 0.9;
    const speed = (0.055 + rng() * 0.035) * (8.5 / Math.max(r, 4.0));
    const yOffset = (rng() - 0.5) * 1.4;
    const s = 0.52 + rng() * 0.88;
    crystalOrbitData.push({
      radius: r,
      angle,
      speed,
      yOffset,
      sx: s,
      sy: s * (1.0 + rng() * 0.5),
      sz: s,
      rotX: rng() * Math.PI * 2,
      rotY: rng() * Math.PI * 2,
      rotZ: rng() * Math.PI * 2,
      spinX: (rng() - 0.5) * 1.4,
      spinY: (rng() - 0.5) * 1.6,
    });
    crystalInst.setColorAt(i, crystalPalette[i % crystalPalette.length]);
  }
  if (crystalInst.instanceColor) crystalInst.instanceColor.needsUpdate = true;
  galaxyGroup.add(crystalInst);

  disposables.push(rockGeom, rockMat, crystalGeom, crystalMat);

  // ===========================================================================
  // 4. Deep Cosmos: 360° Starfield Dome, 2 Distant Companion Galaxies & Comets
  // ===========================================================================
  const deepCount = isMobile ? 2000 : 4200;
  const dsPos = new Float32Array(deepCount * 3);
  const dsCol = new Float32Array(deepCount * 3);
  const dsScale = new Float32Array(deepCount);
  const dsPhase = new Float32Array(deepCount);

  const deepPalette = [
    new THREE.Color("#ffffff"),
    new THREE.Color("#dbeafe"),
    new THREE.Color("#a5f3fc"),
    new THREE.Color("#e9d5ff"),
    new THREE.Color("#fde68a"),
    new THREE.Color("#fbcfe8"),
  ];

  for (let i = 0; i < deepCount; i++) {
    const i3 = i * 3;
    const r = 44 + rng() * 72;
    const theta = rng() * Math.PI * 2;
    const phi = Math.acos(2 * rng() - 1);

    dsPos[i3] = r * Math.sin(phi) * Math.cos(theta);
    dsPos[i3 + 1] = r * Math.cos(phi);
    dsPos[i3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const c = deepPalette[i % deepPalette.length];
    dsCol[i3] = c.r;
    dsCol[i3 + 1] = c.g;
    dsCol[i3 + 2] = c.b;

    dsScale[i] = 0.65 + rng() * 1.75;
    dsPhase[i] = rng() * 10;
  }

  const deepGeom = new THREE.BufferGeometry();
  deepGeom.setAttribute("position", new THREE.BufferAttribute(dsPos, 3));
  deepGeom.setAttribute("color", new THREE.BufferAttribute(dsCol, 3));
  deepGeom.setAttribute("aScale", new THREE.BufferAttribute(dsScale, 1));
  deepGeom.setAttribute("aPhase", new THREE.BufferAttribute(dsPhase, 1));
  const deepMat = new THREE.ShaderMaterial({
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: dpr },
    },
    vertexShader: DEEP_STARFIELD_VERTEX_SHADER,
    fragmentShader: DEEP_STARFIELD_FRAGMENT_SHADER,
  });
  pixelRatioUniforms.push(deepMat.uniforms.uPixelRatio);
  disposables.push(deepGeom, deepMat);
  const deepStars = new THREE.Points(deepGeom, deepMat);
  scene.add(deepStars);

  // 2 Distant Companion Spiral Galaxies floating far in deep space
  const mini1 = createDistantMiniGalaxy(
    disposables,
    rng,
    isMobile ? 450 : 900,
    4.6,
    "#ffe8b3",
    "#6366f1",
    dpr
  );
  mini1.group.position.set(-34, 15, -38);
  mini1.group.rotation.set(1.12, 0.3, -0.45);
  scene.add(mini1.group);
  pixelRatioUniforms.push(mini1.mat.uniforms.uPixelRatio);

  const mini2 = createDistantMiniGalaxy(
    disposables,
    rng,
    isMobile ? 380 : 750,
    3.6,
    "#7ef9ff",
    "#ec4899",
    dpr
  );
  mini2.group.position.set(36, -13, -44);
  mini2.group.rotation.set(0.86, -0.5, 0.58);
  scene.add(mini2.group);
  pixelRatioUniforms.push(mini2.mat.uniforms.uPixelRatio);
  const distantGalaxies = [mini1.group, mini2.group];

  // 4 Luminous 3D Shooting Comets (bright head sphere + tapered tail line)
  interface CometObj {
    group: THREE.Group;
    headMat: THREE.MeshBasicMaterial;
    tailLine: THREE.Line;
    tailMat: THREE.LineBasicMaterial;
    startPos: THREE.Vector3;
    dir: THREE.Vector3;
    speed: number;
    length: number;
    progress: number;
    active: boolean;
    cooldown: number;
  }

  const comets: CometObj[] = [];
  const cometCount = isMobile ? 2 : 4;
  const cometHeadGeom = new THREE.SphereGeometry(0.085, 8, 8);
  disposables.push(cometHeadGeom);

  for (let i = 0; i < cometCount; i++) {
    const group = new THREE.Group();
    const hex = i % 2 === 0 ? 0x7ef9ff : 0xf0abfc;
    const headMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const headMesh = new THREE.Mesh(cometHeadGeom, headMat);
    group.add(headMesh);

    const tGeom = new THREE.BufferGeometry();
    tGeom.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3));
    const tailMat = new THREE.LineBasicMaterial({
      color: hex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const tailLine = new THREE.Line(tGeom, tailMat);
    scene.add(tailLine);
    scene.add(group);
    disposables.push(tGeom, headMat, tailMat);

    comets.push({
      group,
      headMat,
      tailLine,
      tailMat,
      startPos: new THREE.Vector3(),
      dir: new THREE.Vector3(),
      speed: 24,
      length: 3.4,
      progress: 0,
      active: false,
      cooldown: 1.5 + i * 2.8,
    });
  }

  const spawnComet = (c: CometObj) => {
    const side = Math.random() < 0.5 ? -1 : 1;
    c.startPos.set(
      side * (16 + Math.random() * 14),
      8 + Math.random() * 12,
      -14 - Math.random() * 20
    );
    c.dir
      .set(-side * (0.75 + Math.random() * 0.4), -0.42 - Math.random() * 0.35, 0.2)
      .normalize();
    c.speed = 22 + Math.random() * 14;
    c.length = 3.2 + Math.random() * 2.8;
    c.progress = 0;
    c.active = true;
  };

  // ===========================================================================
  // Reusable Scratch Objects for Zero-GC Per-Frame Updates
  // ===========================================================================
  const dummy = new THREE.Object3D();
  const invParentQuat = new THREE.Quaternion();

  const update = (
    elapsed: number,
    dt: number,
    camera: THREE.Camera,
    reducedMotion: boolean
  ) => {
    // Update shader time uniforms
    bhMat.uniforms.uTime.value = elapsed;
    lensMat.uniforms.uTime.value = elapsed;
    diskMat.uniforms.uTime.value = elapsed;
    subDiskMat.uniforms.uTime.value = elapsed;
    topJetMat.uniforms.uTime.value = elapsed;
    botJetMat.uniforms.uTime.value = elapsed;
    jetPartMat.uniforms.uTime.value = elapsed;
    spiralMat.uniforms.uTime.value = elapsed;
    nebMat.uniforms.uTime.value = elapsed;
    dustMat.uniforms.uTime.value = elapsed;
    gcMat.uniforms.uTime.value = elapsed;
    deepMat.uniforms.uTime.value = elapsed;
    mini1.mat.uniforms.uTime.value = elapsed;
    mini2.mat.uniforms.uTime.value = elapsed;
    for (const rm of ribbonMaterials) {
      rm.uniforms.uTime.value = elapsed;
    }

    // Subtle differential spin on sculpted spiral ribbons & globular halo
    ribbonGroup.rotation.y = elapsed * 0.038;
    globularClusters.rotation.y = elapsed * 0.015;
    subDiskMesh.rotation.y = elapsed * 0.16;

    // Billboard Gargantua Lensing Halo accurately in local galaxy space
    galaxyGroup.updateMatrixWorld(false);
    galaxyGroup.getWorldQuaternion(invParentQuat).invert();
    lensMesh.quaternion.copy(invParentQuat).multiply(camera.quaternion);

    // Core world position drives real-time directional planet lighting & ring shadows!
    coreGroup.getWorldPosition(coreWorldPos);

    // Update Hero Planet 1: Chronos (Ringed Gas Giant)
    const chronosAngle = chronosStartAngle + elapsed * 0.036;
    chronosGroup.position.set(
      Math.cos(chronosAngle) * chronosOrbitRadius,
      Math.sin(chronosAngle * 2.0) * 0.42,
      Math.sin(chronosAngle) * chronosOrbitRadius
    );
    chronosMesh.rotation.y = elapsed * 0.16;
    moonPivot.rotation.y = elapsed * 0.55;
    chronosGroup.updateMatrixWorld(false);
    chronosGroup.getWorldPosition(planetWorldPos);

    chronosMat.uniforms.uTime.value = elapsed;
    chronosMat.uniforms.uLightPos.value.copy(coreWorldPos);
    chronosAtmoMat.uniforms.uLightPos.value.copy(coreWorldPos);
    chronosRingMat.uniforms.uTime.value = elapsed;
    chronosRingMat.uniforms.uLightPos.value.copy(coreWorldPos);
    chronosRingMat.uniforms.uPlanetWorldPos.value.copy(planetWorldPos);
    moonMat.uniforms.uLightPos.value.copy(coreWorldPos);
    moonMesh.rotation.y = elapsed * 0.28;

    // Update Hero Planet 2: Nova Prime (Molten Cyber-World)
    const novaAngle = novaStartAngle + elapsed * 0.028;
    novaGroup.position.set(
      Math.cos(novaAngle) * novaOrbitRadius,
      Math.cos(novaAngle * 1.5) * 0.52,
      Math.sin(novaAngle) * novaOrbitRadius
    );
    novaMesh.rotation.y = -elapsed * 0.12;
    novaRing.rotation.z = elapsed * 0.22;
    novaRingMat.uniforms.uTime.value = elapsed;
    novaSatPivot.rotation.y = -elapsed * 0.72;
    novaSatMesh.rotation.y = elapsed * 1.8;

    novaMat.uniforms.uTime.value = elapsed;
    novaMat.uniforms.uLightPos.value.copy(coreWorldPos);
    novaAtmoMat.uniforms.uLightPos.value.copy(coreWorldPos);

    // Update Planet 3: Cryo-7
    const cryoAngle = cryoStartAngle + elapsed * 0.021;
    cryoGroup.position.set(
      Math.cos(cryoAngle) * cryoOrbitRadius,
      Math.sin(cryoAngle) * 0.65,
      Math.sin(cryoAngle) * cryoOrbitRadius
    );
    cryoMesh.rotation.y = elapsed * 0.19;
    cryoMat.uniforms.uTime.value = elapsed;
    cryoMat.uniforms.uLightPos.value.copy(coreWorldPos);
    cryoAtmoMat.uniforms.uLightPos.value.copy(coreWorldPos);

    // Update Instanced 3D Asteroids
    for (let i = 0; i < rockCount; i++) {
      const d = rockOrbitData[i];
      const a = d.angle + elapsed * d.speed;
      dummy.position.set(
        Math.cos(a) * d.radius,
        d.yOffset + Math.sin(a * 2.0) * 0.25,
        Math.sin(a) * d.radius
      );
      dummy.rotation.set(
        d.rotX + elapsed * d.spinX,
        d.rotY + elapsed * d.spinY,
        d.rotZ
      );
      dummy.scale.set(d.sx, d.sy, d.sz);
      dummy.updateMatrix();
      rockInst.setMatrixAt(i, dummy.matrix);
    }
    rockInst.instanceMatrix.needsUpdate = true;

    // Update Instanced 3D Space Crystals
    for (let i = 0; i < crystalCount; i++) {
      const d = crystalOrbitData[i];
      const a = d.angle + elapsed * d.speed;
      dummy.position.set(
        Math.cos(a) * d.radius,
        d.yOffset + Math.cos(a * 1.5 + i) * 0.28,
        Math.sin(a) * d.radius
      );
      dummy.rotation.set(
        d.rotX + elapsed * d.spinX,
        d.rotY + elapsed * d.spinY,
        d.rotZ
      );
      dummy.scale.set(d.sx, d.sy, d.sz);
      dummy.updateMatrix();
      crystalInst.setMatrixAt(i, dummy.matrix);
    }
    crystalInst.instanceMatrix.needsUpdate = true;

    // Animate helical plasma particles shooting along both polar jets
    if (!reducedMotion) {
      const arr = jpPosAttr.array as Float32Array;
      for (let i = 0; i < jetParticleCount; i++) {
        const i3 = i * 3;
        const sign = jpSeeds[i3];
        const baseTheta = jpSeeds[i3 + 1];
        const spd = jpSeeds[i3 + 2];
        const hNorm = (elapsed * spd + jpPhase[i] * 0.1) % 1.0;
        const y = sign * (1.05 + hNorm * 11.4);
        const radius = 0.14 + hNorm * 1.15;
        const theta = baseTheta + hNorm * 12.0 - elapsed * 1.8;

        arr[i3] = Math.cos(theta) * radius;
        arr[i3 + 1] = y;
        arr[i3 + 2] = Math.sin(theta) * radius;
      }
      jpPosAttr.needsUpdate = true;

      // Update 3D shooting comets
      for (const c of comets) {
        if (!c.active) {
          c.cooldown -= dt;
          if (c.cooldown <= 0) spawnComet(c);
        } else {
          c.progress += dt * c.speed;
          const norm = c.progress / 30;
          if (norm >= 1) {
            c.active = false;
            c.headMat.opacity = 0;
            c.tailMat.opacity = 0;
            c.cooldown = 3.5 + Math.random() * 5.5;
          } else {
            const fade = Math.sin(norm * Math.PI);
            c.headMat.opacity = fade * 0.95;
            c.tailMat.opacity = fade * 0.72;

            const hx = c.startPos.x + c.dir.x * c.progress;
            const hy = c.startPos.y + c.dir.y * c.progress;
            const hz = c.startPos.z + c.dir.z * c.progress;
            c.group.position.set(hx, hy, hz);

            const tAttr = c.tailLine.geometry.getAttribute(
              "position"
            ) as THREE.BufferAttribute;
            tAttr.setXYZ(0, hx, hy, hz);
            tAttr.setXYZ(
              1,
              hx - c.dir.x * c.length,
              hy - c.dir.y * c.length,
              hz - c.dir.z * c.length
            );
            tAttr.needsUpdate = true;
          }
        }
      }
    }

    // Subtle core light breathing
    coreLightGold.intensity = 5.2 + Math.sin(elapsed * 1.8) * 0.55;
    coreLightCyan.intensity = 4.0 + Math.cos(elapsed * 1.3) * 0.45;
  };

  const setPixelRatio = (nextDpr: number) => {
    for (const u of pixelRatioUniforms) {
      u.value = nextDpr;
    }
  };

  return {
    galaxyGroup,
    deepStars,
    distantGalaxies,
    chronosGroup,
    novaGroup,
    cryoGroup,
    update,
    setPixelRatio,
  };
}
