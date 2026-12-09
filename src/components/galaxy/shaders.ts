// =============================================================================
// High-Definition Custom GLSL Shaders for the 3D Galaxy Model
// - Supermassive Black Hole Singularity & Dual-Ring Photon Sphere
// - Gargantua Gravitational Lensing Einstein Arch
// - High-Frequency Striated Polar FBM Accretion Disk + Doppler Beaming
// - Twin Volumetric Relativistic Polar Plasma Jets
// - Barred-Spiral 3D Galaxy Stars (Keplerian Spin + Galactic Warp + Diffraction)
// - Procedural FBM Volumetric Nebula Clouds & Dark Cosmic Dust Lanes
// - Sculpted 3D Spiral Plasma Ribbons
// - HD 3D Ringed Gas Giant (Domain-Warped Storms, Great Vortex, 3D Bump Lighting)
// - HD 3D Planetary Rings (Ultra-Fine Ringlets, Icy Specular Glints, Cast Shadow)
// - HD 3D Cratered Lunar Moon Shader
// - HD 3D Molten Obsidian Cyber-Exoplanet (3D Ridge Bump + White-Hot Fissures)
// - HD 3D Cryo-Ocean World (Sea-Ice Cracks, Cloud Shadows & Specular Ocean)
// - Animated Plasma Energy Ring Shader
// - 360° Deep Space Starfield Dome
// =============================================================================

const NOISE_GLSL = /* glsl */ `
float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float hash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float vnoise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float vnoise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
  float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
  float nx00 = mix(n000, n100, u.x);
  float nx10 = mix(n010, n110, u.x);
  float nx01 = mix(n001, n101, u.x);
  float nx11 = mix(n011, n111, u.x);
  float nxy0 = mix(nx00, nx10, u.y);
  float nxy1 = mix(nx01, nx11, u.y);
  return mix(nxy0, nxy1, u.z);
}

float fbm2(vec2 p) {
  float val = 0.0;
  float amp = 0.52;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 6; i++) {
    val += amp * vnoise2(p);
    p = rot * p * 2.04 + vec2(17.1, 31.7);
    amp *= 0.5;
  }
  return val;
}

float fbm3(vec3 p) {
  float val = 0.0;
  float amp = 0.52;
  for (int i = 0; i < 5; i++) {
    val += amp * vnoise3(p);
    p = p * 2.05 + vec3(11.3, 23.7, 7.9);
    amp *= 0.49;
  }
  return val;
}
`;

// =============================================================================
// 1. Supermassive Black Hole Singularity & Razor-Sharp Photon Sphere
// =============================================================================
export const BLACK_HOLE_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = position;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const BLACK_HOLE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;

  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;

  ${NOISE_GLSL}

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float ndotv = max(dot(N, V), 0.0);

    // Pure pitch-black Event Horizon interior with crisp high-order photon sphere edge
    float rim = 1.0 - ndotv;
    float innerEdge = pow(max(rim, 0.0001), 11.5);
    float corona = pow(max(rim, 0.0001), 5.6);

    float n = fbm3(normalize(vLocalPos) * 7.5 + vec3(uTime * 0.45, -uTime * 0.2, uTime * 0.3));
    float doppler = 0.76 + 0.34 * sin(atan(vLocalPos.x, vLocalPos.z) + uTime * 0.9);

    vec3 photonGold = vec3(1.65, 1.04, 0.36);
    vec3 photonCyan = vec3(0.32, 1.04, 1.48);
    vec3 outerAmber = vec3(0.95, 0.40, 0.12);

    vec3 rimCol = mix(outerAmber, photonGold, smoothstep(0.72, 0.92, rim));
    rimCol = mix(rimCol, photonCyan * 1.15, smoothstep(0.92, 0.995, rim));

    vec3 col = rimCol * (innerEdge * 2.15 + corona * 0.22 * (0.6 + 0.7 * n)) * doppler;
    col *= smoothstep(0.76, 0.93, rim);

    gl_FragColor = vec4(col, 1.0);
  }
`;

// =============================================================================
// 2. Gargantua Gravitational Lensing Arch (Dual-Ring Einstein Substructure)
// =============================================================================
export const LENSING_HALO_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const LENSING_HALO_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;

  varying vec2 vUv;

  ${NOISE_GLSL}

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    // Hard void cutout matching Event Horizon sphere so ZERO glow bleeds inside the shadow
    float voidCut = smoothstep(0.288, 0.310, r);
    if (voidCut <= 0.001) discard;

    float angle = atan(p.y, p.x);

    // Primary razor-sharp Einstein photon ring (n=1) + fainter sharp secondary lensed ring (n=2)
    float ring1 = exp(-pow(r - 0.314, 2.0) * 1450.0) * 1.25;
    float ring2 = exp(-pow(r - 0.342, 2.0) * 900.0) * 0.42;

    // Warped upper & lower Gargantua lensed accretion arches with crisp turbulent striations
    float archMask = 0.24 + 0.76 * pow(abs(sin(angle)), 1.65);
    float outerArchDist = abs(r - 0.382);
    float lensedArch = exp(-outerArchDist * outerArchDist * 84.0) * archMask;

    float swirl = fbm2(vec2(angle * 4.5 - uTime * 0.55, r * 22.0 - uTime * 0.42));
    float fineStreaks = 0.65 + 0.35 * sin(r * 160.0 - uTime * 3.0 + swirl * 6.0);
    float doppler = 0.72 + 0.38 * cos(angle + 0.55);

    float outerGlow = exp(-pow(max(r - 0.31, 0.0), 2.0) * 16.0) * 0.14;

    vec3 goldCore = vec3(1.52, 0.96, 0.36);
    vec3 cyanHalo = vec3(0.18, 0.80, 1.22);
    vec3 violetMist = vec3(0.44, 0.18, 0.94);

    vec3 archCol = mix(goldCore, cyanHalo, smoothstep(0.32, 0.52, r));
    archCol = mix(archCol, violetMist, smoothstep(0.52, 0.88, r));

    float energy =
      (ring1 + ring2 + lensedArch * (0.38 + 0.92 * swirl) * fineStreaks * 0.72 + outerGlow) *
      voidCut * doppler;

    float edgeFade = smoothstep(1.0, 0.62, r);
    vec3 finalCol = archCol * energy * edgeFade;
    float alpha = clamp(energy * edgeFade, 0.0, 1.0);

    gl_FragColor = vec4(finalCol, alpha);
  }
`;

// =============================================================================
// 3. HD 3D Swirling Accretion Disk (Fine Striated Polar FBM + Doppler)
// =============================================================================
export const ACCRETION_DISK_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;

  varying vec3 vLocalPos;
  varying vec3 vWorldPos;
  varying float vRadiusNorm;

  void main() {
    vec3 pos = position;
    float r = length(pos.xz);
    vRadiusNorm = clamp((r - 1.28) / (5.6 - 1.28), 0.0, 1.0);

    float angle = atan(pos.z, pos.x);
    pos.y += sin(angle * 2.0 - uTime * 1.15 + r * 0.9) * 0.06 * vRadiusNorm;
    pos.y += cos(angle * 3.0 + uTime * 0.7 - r * 1.3) * 0.03 * (1.0 - vRadiusNorm);

    vLocalPos = pos;
    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const ACCRETION_DISK_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;

  varying vec3 vLocalPos;
  varying vec3 vWorldPos;
  varying float vRadiusNorm;

  ${NOISE_GLSL}

  void main() {
    float r = length(vLocalPos.xz);
    float angle = atan(vLocalPos.z, vLocalPos.x);

    float innerMask = smoothstep(1.25, 1.48, r);
    float outerMask = smoothstep(5.65, 2.05, r);
    float radialFade = innerMask * outerMask;
    if (radialFade <= 0.002) discard;

    // Differential Keplerian shear with razor-crisp multi-scale spiral filaments
    float spin = angle + 4.8 / max(r, 0.6) - uTime * (1.55 / (0.35 + r * 0.42));
    vec2 polarUv1 = vec2(cos(spin), sin(spin)) * (1.4 + r * 0.46);
    vec2 polarUv2 = vec2(cos(spin * 1.8 + 1.2), sin(spin * 1.8 + 1.2)) * (3.2 + r * 0.95);
    vec2 polarUv3 = vec2(cos(spin * 3.0 - 0.7), sin(spin * 3.0 - 0.7)) * (6.0 + r * 1.65);

    float n1 = fbm2(polarUv1 + vec2(uTime * 0.14, -uTime * 0.11));
    float n2 = fbm2(polarUv2 - vec2(uTime * 0.22, uTime * 0.16));
    float n3 = vnoise2(polarUv3 + vec2(uTime * 0.35, -uTime * 0.28));

    // Crisp sheared plasma striations & hot concentric ringlets
    float rings = 0.5 + 0.5 * sin(r * 22.0 - uTime * 2.6 + n1 * 6.5);
    float fineRings = 0.5 + 0.5 * sin(r * 58.0 - uTime * 3.8 + n2 * 4.0);
    float filaments = smoothstep(0.22, 0.84, n1 * 0.5 + n2 * 0.34 + n3 * 0.16);
    float plasma = mix(filaments, filaments * (rings * 0.68 + fineRings * 0.32), 0.58);

    // Relativistic Doppler beaming
    vec3 toCam = normalize(cameraPosition - vWorldPos);
    vec3 tangent = normalize(vec3(-vLocalPos.z, 0.0, vLocalPos.x));
    float doppler = 0.76 + 0.44 * dot(tangent, toCam);

    vec3 cHotCore = vec3(1.55, 1.22, 0.62);
    vec3 cAmber = vec3(1.22, 0.48, 0.14);
    vec3 cCyan = vec3(0.10, 0.86, 1.22);
    vec3 cViolet = vec3(0.46, 0.18, 1.06);
    vec3 cMagenta = vec3(0.94, 0.14, 0.54);

    vec3 col = mix(cHotCore, cAmber, smoothstep(0.0, 0.22, vRadiusNorm));
    col = mix(col, cCyan, smoothstep(0.20, 0.50, vRadiusNorm));
    col = mix(col, cViolet, smoothstep(0.48, 0.78, vRadiusNorm));
    col = mix(col, cMagenta, smoothstep(0.74, 1.0, vRadiusNorm));

    float innerFlare = exp(-pow(max(r - 1.46, 0.0), 2.0) * 34.0) * 0.98;

    float density = (plasma * 0.82 + innerFlare) * radialFade * doppler * uIntensity;
    gl_FragColor = vec4(col * density, clamp(density * 0.88, 0.0, 1.0));
  }
`;

// =============================================================================
// 4. Twin 3D Relativistic Polar Plasma Jets
// =============================================================================
export const POLAR_JET_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const POLAR_JET_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uDirection;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;

  ${NOISE_GLSL}

  void main() {
    float h = uDirection > 0.0 ? vUv.y : (1.0 - vUv.y);

    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float edgeSoft = pow(max(abs(dot(N, V)), 0.0001), 1.9);

    float twistUvX = vUv.x * 5.0 + h * 4.4 - uTime * 0.9;
    float flowY = h * 6.5 - uTime * 2.2;
    float stream = fbm2(vec2(twistUvX, flowY));
    float shock = 0.62 + 0.38 * sin(h * 22.0 - uTime * 5.6 + stream * 3.4);

    float baseFade = smoothstep(0.0, 0.12, h);
    float tipFade = pow(max(1.0 - h, 0.0001), 1.65);

    vec3 baseCol = vec3(1.38, 1.58, 1.88);
    vec3 midCol = vec3(0.20, 0.92, 1.40);
    vec3 tipCol = vec3(0.58, 0.24, 1.18);

    vec3 col = mix(baseCol, midCol, smoothstep(0.0, 0.34, h));
    col = mix(col, tipCol, smoothstep(0.34, 0.95, h));

    float alpha = edgeSoft * baseFade * tipFade * (0.28 + 0.92 * stream) * shock * 0.56;
    gl_FragColor = vec4(col * alpha, alpha);
  }
`;

// =============================================================================
// 5. 3D Barred-Spiral Galaxy Stars (Keplerian Spin + 3D Galactic Warp)
// =============================================================================
export const GALAXY_STAR_VERTEX_SHADER = /* glsl */ `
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
    vec3 localPos = position;

    float angle = atan(localPos.x, localPos.z);
    float distFromCenter = length(localPos.xz);

    float angularVel = (1.0 / (0.65 + distFromCenter * 0.28)) * 0.20;
    float nextAngle = angle + uTime * angularVel;

    localPos.x = sin(nextAngle) * distFromCenter;
    localPos.z = cos(nextAngle) * distFromCenter;

    float warp = smoothstep(7.0, 19.5, distFromCenter) * sin(nextAngle * 1.0 + 0.6) * 1.15;
    localPos.y += warp + sin(uTime * 0.45 + aRadius * 0.9 + aTwinkle * 6.2831) * 0.09;

    localPos += aRandomness;

    vec4 modelPosition = modelMatrix * vec4(localPos, 1.0);
    vec4 viewPosition = viewMatrix * modelPosition;
    gl_Position = projectionMatrix * viewPosition;

    float twinkle = 0.72 + 0.28 * sin(uTime * (1.3 + aTwinkle * 2.8) + aTwinkle * 42.0);
    vTwinkle = twinkle;
    vColor = color;
    vStarType = aStarType;

    float size = aScale * uPixelRatio * (0.85 + 0.15 * twinkle);
    gl_PointSize = clamp(size * (92.0 / max(-viewPosition.z, 2.2)), 1.1, 26.0);
  }
`;

export const GALAXY_STAR_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vTwinkle;
  varying float vStarType;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    // Sharper optical starlight pinpoint core + tight airy corona
    float core = pow(max(1.0 - dist * 2.0, 0.0001), 5.2);
    float halo = pow(max(1.0 - dist * 2.0, 0.0001), 2.0) * 0.28;

    float spike = 0.0;
    if (vStarType > 0.91) {
      float sx = exp(-abs(uv.y) * 38.0) * exp(-abs(uv.x) * 5.6);
      float sy = exp(-abs(uv.x) * 38.0) * exp(-abs(uv.y) * 5.6);
      spike = (sx + sy) * 0.62;
    }

    float intensity = (core * 1.08 + halo * 0.72 + spike * 0.92) * vTwinkle;
    vec3 finalColor = mix(vColor, vec3(1.08, 1.06, 1.12), core * 0.52);

    gl_FragColor = vec4(finalColor * intensity, clamp(intensity, 0.0, 1.0));
  }
`;

// =============================================================================
// 6. Procedural FBM Volumetric Nebula Clouds & Dark Cosmic Dust Lanes
// =============================================================================
export const NEBULA_CLOUD_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;

  attribute float aScale;
  attribute float aPhase;
  attribute float aRotation;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vRotation;
  varying float vPhase;

  void main() {
    vec3 localPos = position;
    float angle = atan(localPos.x, localPos.z);
    float dist = length(localPos.xz);
    float nextAngle = angle + uTime * (0.14 / (0.75 + dist * 0.28));

    localPos.x = sin(nextAngle) * dist;
    localPos.z = cos(nextAngle) * dist;
    float warp = smoothstep(7.0, 19.5, dist) * sin(nextAngle + 0.6) * 1.1;
    localPos.y += warp + sin(uTime * 0.28 + aPhase) * 0.14;

    vec4 viewPosition = viewMatrix * modelMatrix * vec4(localPos, 1.0);
    gl_Position = projectionMatrix * viewPosition;

    vColor = color;
    vRotation = aRotation + uTime * 0.04;
    vPhase = aPhase;
    float nearFade = smoothstep(2.4, 7.5, -viewPosition.z);
    vAlpha = (0.78 + 0.22 * sin(uTime * 0.35 + aPhase)) * nearFade;

    gl_PointSize = clamp(aScale * uPixelRatio * (195.0 / max(-viewPosition.z, 3.0)), 22.0, 290.0);
  }
`;

export const NEBULA_CLOUD_FRAGMENT_SHADER = /* glsl */ `
  uniform float uOpacity;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vRotation;
  varying float vPhase;

  ${NOISE_GLSL}

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float c = cos(vRotation);
    float s = sin(vRotation);
    vec2 ruv = mat2(c, -s, s, c) * uv;

    float n = fbm2(ruv * 5.6 + vec2(vPhase * 2.7, vPhase * 1.9));
    float wisp = smoothstep(0.24, 0.84, n);
    float radial = exp(-dist * dist * 13.5) * smoothstep(0.5, 0.22, dist);

    float alpha = radial * (0.35 + 0.95 * wisp) * uOpacity * vAlpha;
    gl_FragColor = vec4(vColor * alpha, alpha);
  }
`;

export const DUST_LANE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uOpacity;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vRotation;
  varying float vPhase;

  ${NOISE_GLSL}

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float c = cos(vRotation);
    float s = sin(vRotation);
    vec2 ruv = mat2(c, -s, s, c) * uv;

    float n = fbm2(ruv * 6.0 + vec2(vPhase * 3.1, vPhase * 1.4));
    float clump = smoothstep(0.28, 0.82, n);
    float radial = exp(-dist * dist * 12.0) * smoothstep(0.5, 0.2, dist);

    float alpha = radial * clump * uOpacity * vAlpha;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

// =============================================================================
// 7. 3D Sculpted Spiral Arm Plasma Ribbons
// =============================================================================
export const SPIRAL_RIBBON_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec3 pos = position;
    pos.y += sin(uv.x * 12.0 - uTime * 0.65) * 0.16 * uv.x;

    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldPos = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const SPIRAL_RIBBON_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorInner;
  uniform vec3 uColorMid;
  uniform vec3 uColorOuter;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;

  ${NOISE_GLSL}

  void main() {
    float across = abs(vUv.y - 0.5) * 2.0;
    float edgeMask = pow(max(1.0 - across, 0.0001), 2.1);
    float lengthMask = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.28, vUv.x);

    float flow1 = fbm2(vec2(vUv.x * 9.5 - uTime * 0.14, vUv.y * 3.6 + uTime * 0.05));
    float flow2 = fbm2(vec2(vUv.x * 18.0 - uTime * 0.22, vUv.y * 5.8 - uTime * 0.08));
    float wisps = smoothstep(0.26, 0.86, flow1 * 0.62 + flow2 * 0.38);

    vec3 col = mix(uColorInner, uColorMid, smoothstep(0.0, 0.45, vUv.x));
    col = mix(col, uColorOuter, smoothstep(0.45, 0.96, vUv.x));

    float alpha = edgeMask * lengthMask * wisps * 0.26;
    gl_FragColor = vec4(col * alpha, alpha);
  }
`;

// =============================================================================
// 8. HD 3D Ringed Gas Giant ("Chronos") — Domain-Warped Storms, Great Vortex & 3D Bump
// =============================================================================
export const GAS_GIANT_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalNormal;

  void main() {
    vLocalNormal = normalize(position);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const GAS_GIANT_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uLightPos;

  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalNormal;

  ${NOISE_GLSL}

  float gasCloudField(vec3 p, float t) {
    // Domain-warped zonal jet streams + fine turbulent eddies
    vec3 q = vec3(
      fbm3(p * 3.6 + vec3(t * 0.025, 0.0, -t * 0.018)),
      fbm3(p * 3.6 + vec3(4.2, -1.7, 2.8)),
      fbm3(p * 3.6 + vec3(-2.3, 3.1, t * 0.015))
    );
    float fine = fbm3(p * 11.5 + q * 1.45);
    float micro = vnoise3(p * 26.0 + q * 2.2);
    float lat = p.y * 8.2 + q.x * 1.75 + fine * 0.62 + micro * 0.16;
    float bands = 0.5 + 0.5 * sin(lat * 2.45);
    float jet = 0.5 + 0.5 * cos(lat * 5.8 + fine * 3.2);
    return bands * 0.62 + jet * 0.28 + micro * 0.10;
  }

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uLightPos - vWorldPos);
    vec3 p = normalize(vLocalNormal);

    // Evaluate HD cloud field + 3D finite-difference bump normal for crisp sunlit cloud ridges!
    float h0 = gasCloudField(p, uTime);
    float eps = 0.012;
    float hx = gasCloudField(normalize(p + vec3(eps, 0.0, 0.0)), uTime);
    float hy = gasCloudField(normalize(p + vec3(0.0, eps, 0.0)), uTime);
    float hz = gasCloudField(normalize(p + vec3(0.0, 0.0, eps)), uTime);
    vec3 grad = vec3(hx - h0, hy - h0, hz - h0) / eps;
    vec3 bumpedN = normalize(N - grad * 0.14);

    // Great Anticyclone Vortex Storm centered in southern mid-latitudes
    vec3 stormCenter = normalize(vec3(0.62, -0.26, 0.74));
    float stormDist = distance(p, stormCenter);
    float stormMask = smoothstep(0.32, 0.04, stormDist);
    float stormSwirl = 0.5 + 0.5 * sin(stormDist * 38.0 - uTime * 0.4 + h0 * 5.0);

    // Fine multi-stop cosmic Neptunian-Saturnian palette
    vec3 cDeep = vec3(0.035, 0.095, 0.28);
    vec3 cCobalt = vec3(0.09, 0.38, 0.74);
    vec3 cCyan = vec3(0.24, 0.84, 0.98);
    vec3 cPearl = vec3(0.84, 0.94, 1.02);
    vec3 cViolet = vec3(0.34, 0.18, 0.64);
    vec3 cStorm = vec3(0.58, 0.95, 1.05);

    vec3 albedo = mix(cDeep, cCobalt, smoothstep(0.18, 0.58, h0));
    albedo = mix(albedo, cCyan, smoothstep(0.50, 0.82, h0) * 0.78);
    albedo = mix(albedo, cPearl, smoothstep(0.76, 0.95, h0) * 0.68);
    albedo = mix(albedo, cViolet, smoothstep(0.56, 0.92, abs(p.y)) * 0.52);
    albedo = mix(albedo, mix(cCobalt, cStorm, stormSwirl), stormMask * 0.72);

    float ndotl = dot(bumpedN, L);
    float diffuse = smoothstep(-0.16, 0.92, ndotl);
    float terminator = exp(-pow(dot(N, L) + 0.04, 2.0) * 16.0);

    vec3 H = normalize(L + V);
    float spec = pow(max(dot(bumpedN, H), 0.0), 42.0) * diffuse * 0.34;
    float fresnel = pow(max(1.0 - max(dot(N, V), 0.0), 0.0001), 3.6);

    // Singularity-free HD polar auroral oval with fine vertical curtain streaks
    float auroraBand = smoothstep(0.73, 0.84, abs(p.y)) * smoothstep(0.96, 0.86, abs(p.y));
    float auroraWave = fbm3(p * 9.0 + vec3(uTime * 0.18, 0.0, -uTime * 0.14));
    float polarAurora = auroraBand * smoothstep(0.38, 0.84, auroraWave);

    vec3 nightAmbient = albedo * vec3(0.055, 0.095, 0.21);
    vec3 dayLit = albedo * (0.11 + 1.02 * diffuse) * vec3(1.01, 1.0, 0.98);
    vec3 twilight = vec3(0.24, 0.62, 1.08) * terminator * 0.26;
    vec3 rimGlow = vec3(0.22, 0.86, 1.24) * fresnel * (0.28 + 0.78 * max(dot(N, L) + 0.22, 0.0));
    vec3 auroraCol = vec3(0.14, 1.02, 0.86) * polarAurora * 0.46;

    vec3 finalCol = max(nightAmbient, dayLit) + twilight + rimGlow + auroraCol + vec3(0.65, 0.92, 1.0) * spec;
    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

// =============================================================================
// 9. 3D Planetary Rayleigh Atmosphere Shell
// =============================================================================
export const ATMOSPHERE_SHELL_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;

  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const ATMOSPHERE_SHELL_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uLightPos;
  uniform float uIntensity;

  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uLightPos - vWorldPos);

    float rim = pow(max(1.0 - abs(dot(N, V)), 0.0001), 4.0);
    float lightSide = smoothstep(-0.32, 0.75, dot(N, L)) * 0.8 + 0.2;

    float alpha = rim * lightSide * uIntensity;
    gl_FragColor = vec4(uColor * alpha, alpha);
  }
`;

// =============================================================================
// 10. HD 3D Planetary Ring System (Ultra-Fine Ringlets, Sparkles & Cast Shadow)
// =============================================================================
export const PLANET_RING_VERTEX_SHADER = /* glsl */ `
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;

  void main() {
    vLocalPos = position;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const PLANET_RING_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uInnerRadius;
  uniform float uOuterRadius;
  uniform vec3 uLightPos;
  uniform vec3 uPlanetWorldPos;
  uniform float uPlanetRadius;

  varying vec3 vLocalPos;
  varying vec3 vWorldPos;

  ${NOISE_GLSL}

  void main() {
    float r = length(vLocalPos.xy);
    float rn = (r - uInnerRadius) / max(uOuterRadius - uInnerRadius, 0.001);
    if (rn < 0.0 || rn > 1.0) discard;

    float angle = atan(vLocalPos.y, vLocalPos.x);

    // Multi-frequency ultra-sharp concentric ringlets (Cassini, Encke & Maxwell gaps)
    float macro = 0.58 + 0.42 * sin(rn * 19.0 - 0.8);
    float band1 = 0.5 + 0.5 * sin(rn * 68.0);
    float band2 = 0.5 + 0.5 * sin(rn * 195.0 + 1.4);
    float microBands = 0.5 + 0.5 * sin(rn * 410.0 - 0.6);
    float iceSparkle = pow(max(vnoise2(vec2(angle * 96.0 - uTime * 0.22, rn * 220.0)), 0.0001), 3.0);

    float cassini = 1.0 - smoothstep(0.555, 0.578, rn) * (1.0 - smoothstep(0.625, 0.648, rn)) * 0.94;
    float encke = 1.0 - exp(-pow((rn - 0.84) * 68.0, 2.0)) * 0.82;
    float maxwell = 1.0 - exp(-pow((rn - 0.27) * 75.0, 2.0)) * 0.68;

    float edgeFade = smoothstep(0.0, 0.055, rn) * smoothstep(1.0, 0.90, rn);
    float density =
      (0.26 + 0.36 * band1 + 0.24 * band2 + 0.14 * microBands) *
      macro * cassini * encke * maxwell * edgeFade;

    // Crisp analytical ray-sphere shadow cast by the 3D planet onto its rings
    vec3 toLight = normalize(uLightPos - vWorldPos);
    vec3 oc = vWorldPos - uPlanetWorldPos;
    float proj = dot(oc, toLight);
    float shadow = 1.0;
    if (proj < 0.0) {
      vec3 closest = oc - toLight * proj;
      float distToAxis = length(closest);
      shadow = smoothstep(uPlanetRadius * 0.96, uPlanetRadius * 1.045, distToAxis);
      shadow = mix(0.11, 1.0, shadow);
    }

    vec3 innerIce = vec3(0.40, 0.94, 1.18);
    vec3 midGold = vec3(0.98, 0.90, 0.78);
    vec3 outerViolet = vec3(0.66, 0.48, 1.12);

    vec3 col = mix(innerIce, midGold, smoothstep(0.10, 0.52, rn));
    col = mix(col, outerViolet, smoothstep(0.58, 0.95, rn));
    col *= (0.82 + 0.55 * iceSparkle);
    col *= shadow;

    float alpha = clamp(density * 0.86, 0.0, 0.92);
    gl_FragColor = vec4(col, alpha);
  }
`;

// =============================================================================
// 11. HD 3D Cratered Lunar Moon Shader (Multi-Scale Impact Craters + Bump)
// =============================================================================
export const MOON_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uLightPos;

  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalNormal;

  ${NOISE_GLSL}

  float moonHeight(vec3 p) {
    float maria = fbm3(p * 3.4 + vec3(1.2, -0.7, 2.4));
    float rock = fbm3(p * 12.0 + vec3(-2.1, 3.3, 0.9));
    // Cellular-style crater rings from warped high-frequency noise
    float c1 = abs(vnoise3(p * 8.5) - 0.5) * 2.0;
    float crater1 = smoothstep(0.18, 0.42, c1) - exp(-pow((c1 - 0.36) * 14.0, 2.0)) * 0.25;
    float c2 = abs(vnoise3(p * 20.0 + vec3(5.4)) - 0.5) * 2.0;
    float crater2 = smoothstep(0.14, 0.38, c2);
    return maria * 0.45 + rock * 0.28 + crater1 * 0.18 + crater2 * 0.09;
  }

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uLightPos - vWorldPos);
    vec3 p = normalize(vLocalNormal);

    float h0 = moonHeight(p);
    float eps = 0.014;
    float hx = moonHeight(normalize(p + vec3(eps, 0.0, 0.0)));
    float hy = moonHeight(normalize(p + vec3(0.0, eps, 0.0)));
    float hz = moonHeight(normalize(p + vec3(0.0, 0.0, eps)));
    vec3 grad = vec3(hx - h0, hy - h0, hz - h0) / eps;
    vec3 bumpedN = normalize(N - grad * 0.42);

    vec3 darkBasalt = vec3(0.18, 0.22, 0.30);
    vec3 lunarDust = vec3(0.68, 0.76, 0.88);
    vec3 craterRim = vec3(0.88, 0.94, 1.02);

    vec3 albedo = mix(darkBasalt, lunarDust, smoothstep(0.32, 0.72, h0));
    albedo = mix(albedo, craterRim, smoothstep(0.76, 0.92, h0) * 0.55);

    float diffuse = smoothstep(-0.12, 0.92, dot(bumpedN, L));
    float fresnel = pow(max(1.0 - max(dot(N, V), 0.0), 0.0001), 4.0);

    vec3 col = albedo * (0.09 + 1.02 * diffuse) + vec3(0.28, 0.72, 1.05) * fresnel * 0.26;
    gl_FragColor = vec4(col, 1.0);
  }
`;

// =============================================================================
// 12. HD 3D Molten / Crystalline Cyber-Exoplanet ("Nova Prime") — 3D Ridge Bump
// =============================================================================
export const MOLTEN_PLANET_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalNormal;

  void main() {
    vLocalNormal = normalize(position);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const MOLTEN_PLANET_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uLightPos;

  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalNormal;

  ${NOISE_GLSL}

  float moltenCrustHeight(vec3 p) {
    float n1 = fbm3(p * 4.2 + vec3(0.4, -0.2, 0.7));
    float n2 = fbm3(p * 11.5 - vec3(1.1, 2.3, 0.5));
    float ridge = 1.0 - abs(n1 * 2.0 - 1.0);
    // Cracks are recessed canyons, cooled obsidian plates sit elevated with jagged rock micro-relief
    return (1.0 - pow(max(ridge, 0.0001), 5.0)) * 0.72 + n2 * 0.28;
  }

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uLightPos - vWorldPos);
    vec3 p = normalize(vLocalNormal);

    // 3D analytical bump gradient for crisp volcanic obsidian rock plates!
    float h0 = moltenCrustHeight(p);
    float eps = 0.011;
    float hx = moltenCrustHeight(normalize(p + vec3(eps, 0.0, 0.0)));
    float hy = moltenCrustHeight(normalize(p + vec3(0.0, eps, 0.0)));
    float hz = moltenCrustHeight(normalize(p + vec3(0.0, 0.0, eps)));
    vec3 grad = vec3(hx - h0, hy - h0, hz - h0) / eps;
    vec3 bumpedN = normalize(N - grad * 0.36);

    float n1 = fbm3(p * 4.2 + vec3(0.4, -0.2, 0.7));
    float n2 = fbm3(p * 10.5 - vec3(uTime * 0.018, 0.0, uTime * 0.014));
    float ridge = 1.0 - abs(n1 * 2.0 - 1.0);

    // Razor-sharp magma fractures with incandescent white-gold inner core & magenta heat edge
    float fissures = pow(max(ridge, 0.0001), 12.5);
    float hotCore = pow(max(ridge, 0.0001), 24.0);
    float microVeins = pow(max(1.0 - abs(n2 * 2.0 - 1.0), 0.0001), 14.0) * 0.48;
    float pulse = 0.86 + 0.14 * sin(uTime * 1.45 + n1 * 10.0);

    float ndotl = dot(bumpedN, L);
    float diffuse = smoothstep(-0.16, 0.92, ndotl);
    vec3 H = normalize(L + V);
    float obsidianSpec = pow(max(dot(bumpedN, H), 0.0), 54.0) * diffuse * 0.42;

    vec3 crust = mix(vec3(0.02, 0.015, 0.04), vec3(0.16, 0.11, 0.25), n2) * (0.16 + 0.86 * diffuse);
    crust += vec3(0.42, 0.32, 0.68) * obsidianSpec * (1.0 - smoothstep(0.15, 0.55, fissures));

    vec3 veinMagenta = vec3(1.22, 0.12, 0.52);
    vec3 veinGold = vec3(1.52, 0.92, 0.24);
    vec3 veinWhite = vec3(1.85, 1.55, 1.05);

    vec3 lavaCol = mix(veinMagenta, veinGold, smoothstep(0.28, 0.82, fissures));
    lavaCol = mix(lavaCol, veinWhite, smoothstep(0.35, 0.90, hotCore));
    vec3 glowCol = lavaCol * (fissures * 1.15 + microVeins * 0.62) * pulse;

    float fresnel = pow(max(1.0 - max(dot(N, V), 0.0), 0.0001), 4.0);
    vec3 rim = vec3(0.78, 0.22, 1.08) * fresnel * (0.32 + 0.55 * max(dot(N, L) + 0.2, 0.0));

    gl_FragColor = vec4(crust + glowCol + rim, 1.0);
  }
`;

// =============================================================================
// 13. HD 3D Cryo-Ocean World ("Cryo-7") — Sea-Ice Cracks, Cloud Shadows & Specular
// =============================================================================
export const CRYO_PLANET_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uLightPos;

  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalNormal;

  ${NOISE_GLSL}

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uLightPos - vWorldPos);
    vec3 p = normalize(vLocalNormal);

    float continents = fbm3(p * 3.6 + vec3(2.1, -1.4, 0.8));
    float iceRelief = fbm3(p * 14.0 + vec3(-1.3, 0.9, 2.2));
    float iceCracks = pow(max(1.0 - abs(fbm3(p * 11.0) * 2.0 - 1.0), 0.0001), 11.0);

    // Swirling high-res atmospheric cloud deck + subtle offset shadow onto surface below
    vec3 cloudSample = p * 6.2 + vec3(uTime * 0.035, 0.0, -uTime * 0.028);
    float clouds = smoothstep(0.50, 0.80, fbm3(cloudSample));
    float cloudShadow = smoothstep(0.50, 0.80, fbm3(cloudSample - L * 0.045));

    float polarIce = smoothstep(0.68, 0.86, abs(p.y) + continents * 0.14);
    float isLand = smoothstep(0.46, 0.60, continents);

    vec3 deepSea = vec3(0.02, 0.09, 0.26);
    vec3 shallowSea = vec3(0.06, 0.34, 0.58);
    vec3 iceShelf = mix(vec3(0.24, 0.74, 0.94), vec3(0.62, 0.90, 1.02), iceRelief);
    vec3 snowCap = vec3(0.88, 0.96, 1.04);

    vec3 surface = mix(mix(deepSea, shallowSea, smoothstep(0.32, 0.48, continents)), iceShelf, isLand);
    surface = mix(surface, vec3(0.08, 0.45, 0.72), iceCracks * isLand * 0.65);
    surface = mix(surface, snowCap, polarIce);

    // Subtle cloud shadow darkening before adding crisp sunlit clouds
    surface *= 1.0 - cloudShadow * 0.28;
    surface = mix(surface, vec3(0.86, 0.95, 1.02), clouds * 0.68);

    // 3D micro-bump on continents/ice shelves
    float eps = 0.012;
    float cx = fbm3(normalize(p + vec3(eps, 0.0, 0.0)) * 14.0 + vec3(-1.3, 0.9, 2.2));
    float cy = fbm3(normalize(p + vec3(0.0, eps, 0.0)) * 14.0 + vec3(-1.3, 0.9, 2.2));
    float cz = fbm3(normalize(p + vec3(0.0, 0.0, eps)) * 14.0 + vec3(-1.3, 0.9, 2.2));
    vec3 bumpedN = normalize(N - (vec3(cx, cy, cz) - iceRelief) / eps * 0.16 * isLand);

    float ndotl = dot(bumpedN, L);
    float diffuse = smoothstep(-0.14, 0.90, ndotl);
    vec3 H = normalize(L + V);
    float oceanSpec =
      pow(max(dot(N, H), 0.0), 64.0) * (1.0 - isLand) * (1.0 - clouds) * diffuse * 0.85;
    float fresnel = pow(max(1.0 - max(dot(N, V), 0.0), 0.0001), 3.4);

    vec3 col =
      surface * (0.12 + 1.0 * diffuse) +
      vec3(0.55, 0.96, 1.25) * oceanSpec +
      vec3(0.22, 0.84, 1.28) * fresnel * 0.62;
    gl_FragColor = vec4(col, 1.0);
  }
`;

// =============================================================================
// 14. Animated Plasma Orbital Ring Shader (for Nova Prime's Energy Ring)
// =============================================================================
export const ENERGY_RING_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const ENERGY_RING_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;

  varying vec2 vUv;

  void main() {
    float wave1 = 0.55 + 0.45 * sin(vUv.x * 18.8495 - uTime * 2.2);
    float wave2 = 0.65 + 0.35 * sin(vUv.x * 50.2654 + uTime * 3.4);
    float core = pow(max(sin(vUv.y * 3.14159), 0.0001), 1.8);

    vec3 magenta = vec3(1.15, 0.24, 0.64);
    vec3 gold = vec3(1.48, 0.95, 0.35);
    vec3 col = mix(magenta, gold, smoothstep(0.65, 0.98, wave1 * wave2));

    float alpha = core * (0.42 + 0.58 * wave1 * wave2);
    gl_FragColor = vec4(col * alpha, alpha);
  }
`;

// =============================================================================
// 15. 360° Deep Space Starfield Dome
// =============================================================================
export const DEEP_STARFIELD_VERTEX_SHADER = /* glsl */ `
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
    vTwinkle = 0.58 + 0.42 * sin(uTime * (0.7 + mod(aPhase, 1.9)) + aPhase * 17.0);
    gl_PointSize = clamp(aScale * uPixelRatio * (110.0 / max(-viewPosition.z, 4.0)), 1.0, 8.0);
  }
`;

export const DEEP_STARFIELD_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float strength = pow(max(1.0 - dist * 2.0, 0.0001), 3.2) * vTwinkle;
    gl_FragColor = vec4(vColor * strength, strength * 0.92);
  }
`;
