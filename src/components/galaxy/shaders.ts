// =============================================================================
// High-Performance + High-Definition GLSL Shaders for the 3D Galaxy Model
// - Pre-baked GPU Planet Albedo & 3D Bump Normal Maps (25-40x faster per pixel!)
// - Pre-baked Nebula & Dust Sprite Maps (eliminates 6-octave FBM overdraw!)
// - 100% GPU-Driven Instanced 3D Asteroids, Space Crystals & Polar Jet Streams
// - Supermassive Black Hole Singularity, Dual-Ring Einstein Halo & Striated Disk
// =============================================================================

const FAST_NOISE_GLSL = /* glsl */ `
float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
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

// Fast 4-octave FBM tuned for real-time animated plasma & jets
float fbm2(vec2 p) {
  float val = 0.0;
  float amp = 0.54;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    val += amp * vnoise2(p);
    p = rot * p * 2.04 + vec2(17.1, 31.7);
    amp *= 0.48;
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

  ${FAST_NOISE_GLSL}

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float ndotv = max(dot(N, V), 0.0);

    float rim = 1.0 - ndotv;
    float innerEdge = pow(max(rim, 0.0001), 11.5);
    float corona = pow(max(rim, 0.0001), 5.6);

    float az = atan(vLocalPos.x, vLocalPos.z);
    float n = vnoise2(vec2(az * 3.0 + uTime * 0.45, vLocalPos.y * 4.0 - uTime * 0.25));
    float doppler = 0.76 + 0.34 * sin(az + uTime * 0.9);

    vec3 photonGold = vec3(1.65, 1.04, 0.36);
    vec3 photonCyan = vec3(0.32, 1.04, 1.48);
    vec3 outerAmber = vec3(0.95, 0.40, 0.12);

    vec3 rimCol = mix(outerAmber, photonGold, smoothstep(0.72, 0.92, rim));
    rimCol = mix(rimCol, photonCyan * 1.15, smoothstep(0.92, 0.995, rim));

    vec3 col = rimCol * (innerEdge * 2.15 + corona * 0.22 * (0.65 + 0.65 * n)) * doppler;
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
  uniform float uGlowBoost;

  varying vec2 vUv;

  ${FAST_NOISE_GLSL}

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    float voidCut = smoothstep(0.288, 0.310, r);
    if (voidCut <= 0.001) discard;

    float angle = atan(p.y, p.x);

    float ring1 = exp(-pow(r - 0.314, 2.0) * 1450.0) * 1.25;
    float ring2 = exp(-pow(r - 0.342, 2.0) * 900.0) * 0.42;

    float archMask = 0.24 + 0.76 * pow(abs(sin(angle)), 1.65);
    float outerArchDist = abs(r - 0.382);
    float lensedArch = exp(-outerArchDist * outerArchDist * 84.0) * archMask;

    float swirl = fbm2(vec2(angle * 4.5 - uTime * 0.55, r * 22.0 - uTime * 0.42));
    float fineStreaks = 0.65 + 0.35 * sin(r * 160.0 - uTime * 3.0 + swirl * 6.0);
    float doppler = 0.72 + 0.38 * cos(angle + 0.55);

    // Extra soft atmospheric aura when Bloom pass is bypassed (keeps direct WebGL glowing richly)
    float outerGlow = exp(-pow(max(r - 0.31, 0.0), 2.0) * 14.0) * (0.14 * uGlowBoost);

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
// 3. HD 3D Swirling Accretion Disk (Striated Polar FBM + Doppler)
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

  ${FAST_NOISE_GLSL}

  void main() {
    float r = length(vLocalPos.xz);
    float angle = atan(vLocalPos.z, vLocalPos.x);

    float innerMask = smoothstep(1.25, 1.48, r);
    float outerMask = smoothstep(5.65, 2.05, r);
    float radialFade = innerMask * outerMask;
    if (radialFade <= 0.002) discard;

    float spin = angle + 4.8 / max(r, 0.6) - uTime * (1.55 / (0.35 + r * 0.42));
    vec2 polarUv1 = vec2(cos(spin), sin(spin)) * (1.4 + r * 0.46);
    vec2 polarUv2 = vec2(cos(spin * 2.1 + 1.2), sin(spin * 2.1 + 1.2)) * (3.6 + r * 1.05);

    float n1 = fbm2(polarUv1 + vec2(uTime * 0.14, -uTime * 0.11));
    float n2 = vnoise2(polarUv2 - vec2(uTime * 0.28, uTime * 0.22));

    float rings = 0.5 + 0.5 * sin(r * 22.0 - uTime * 2.6 + n1 * 6.5);
    float fineRings = 0.5 + 0.5 * sin(r * 58.0 - uTime * 3.8 + n2 * 4.0);
    float filaments = smoothstep(0.22, 0.84, n1 * 0.68 + n2 * 0.32);
    float plasma = mix(filaments, filaments * (rings * 0.68 + fineRings * 0.32), 0.58);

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
// 4. Twin 3D Relativistic Polar Plasma Jets + 100% GPU Polar Jet Particles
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

  ${FAST_NOISE_GLSL}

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

// 100% GPU-driven helical polar jet particle stream (0% JS CPU loop per frame!)
export const JET_PARTICLE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;

  // aJetSeed: x = sign (+1/-1), y = baseTheta, z = speed, w = phase (0..1)
  attribute vec4 aJetSeed;
  attribute float aScale;

  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    float signY = aJetSeed.x;
    float baseTheta = aJetSeed.y;
    float spd = aJetSeed.z;
    float phase = aJetSeed.w;

    float hNorm = fract(uTime * spd + phase);
    float y = signY * (1.05 + hNorm * 11.4);
    float radius = 0.14 + hNorm * 1.15;
    float theta = baseTheta + hNorm * 12.0 - uTime * 1.8;

    vec3 localPos = vec3(cos(theta) * radius, y, sin(theta) * radius);
    vec4 viewPosition = viewMatrix * modelMatrix * vec4(localPos, 1.0);
    gl_Position = projectionMatrix * viewPosition;

    vec3 cBase = vec3(0.88, 0.98, 1.0);
    vec3 cMid = vec3(0.22, 0.95, 1.0);
    vec3 cTip = vec3(0.55, 0.36, 0.96);
    vec3 col = mix(cBase, cMid, clamp(hNorm * 1.8, 0.0, 1.0));
    col = mix(col, cTip, clamp((hNorm - 0.5) * 2.0, 0.0, 1.0));

    float endFade = smoothstep(0.0, 0.1, hNorm) * smoothstep(1.0, 0.72, hNorm);
    vColor = col;
    vTwinkle = endFade * (0.68 + 0.32 * sin(uTime * 3.0 + phase * 31.4));
    gl_PointSize = clamp(aScale * uPixelRatio * (105.0 / max(-viewPosition.z, 3.5)), 1.0, 7.5);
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

    float warp = smoothstep(7.0, 19.5, distFromCenter) * sin(nextAngle + 0.6) * 1.15;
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
    gl_PointSize = clamp(size * (92.0 / max(-viewPosition.z, 2.2)), 1.1, 24.0);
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
// 6. Ultra-Fast Pre-Baked Nebula Cloud & Dark Dust Sprites (1 Texture Lookup!)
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
    float nearFade = smoothstep(2.4, 7.5, -viewPosition.z);
    vAlpha = (0.78 + 0.22 * sin(uTime * 0.35 + aPhase)) * nearFade;

    gl_PointSize = clamp(aScale * uPixelRatio * (180.0 / max(-viewPosition.z, 3.0)), 18.0, 220.0);
  }
`;

export const NEBULA_CLOUD_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vRotation;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float c = cos(vRotation);
    float s = sin(vRotation);
    vec2 ruv = mat2(c, -s, s, c) * uv + vec2(0.5);

    float density = texture2D(uMap, ruv).a;
    if (density <= 0.004) discard;

    float alpha = density * uOpacity * vAlpha;
    gl_FragColor = vec4(vColor * alpha, alpha);
  }
`;

export const DUST_LANE_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vRotation;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float c = cos(vRotation);
    float s = sin(vRotation);
    vec2 ruv = mat2(c, -s, s, c) * uv + vec2(0.5);

    float density = texture2D(uMap, ruv).a;
    if (density <= 0.004) discard;

    float alpha = density * uOpacity * vAlpha;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

// =============================================================================
// 7. 3D Sculpted Spiral Arm Plasma Ribbons
// =============================================================================
export const SPIRAL_RIBBON_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;

  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    pos.y += sin(uv.x * 12.0 - uTime * 0.65) * 0.16 * uv.x;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const SPIRAL_RIBBON_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorInner;
  uniform vec3 uColorMid;
  uniform vec3 uColorOuter;

  varying vec2 vUv;

  ${FAST_NOISE_GLSL}

  void main() {
    float across = abs(vUv.y - 0.5) * 2.0;
    float edgeMask = pow(max(1.0 - across, 0.0001), 2.1);
    float lengthMask = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.28, vUv.x);

    float flow = fbm2(vec2(vUv.x * 10.0 - uTime * 0.14, vUv.y * 3.8 + uTime * 0.05));
    float wisps = smoothstep(0.24, 0.84, flow);

    vec3 col = mix(uColorInner, uColorMid, smoothstep(0.0, 0.45, vUv.x));
    col = mix(col, uColorOuter, smoothstep(0.45, 0.96, vUv.x));

    float alpha = edgeMask * lengthMask * wisps * 0.25;
    gl_FragColor = vec4(col * alpha, alpha);
  }
`;

// =============================================================================
// 8. Shared Vertex Shader for All Pre-Baked HD 3D Planets & Moon
// =============================================================================
export const BAKED_PLANET_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying mat3 vModelRot;

  void main() {
    vUv = uv;
    vModelRot = mat3(modelMatrix);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormalWorld = normalize(vModelRot * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

// =============================================================================
// 8A. HD Pre-Baked Ringed Gas Giant ("Chronos") — 2 Texture Lookups, 0 FBM!
// =============================================================================
export const CHRONOS_PLANET_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uAlbedoMap;
  uniform sampler2D uNormalMap;
  uniform float uTime;
  uniform vec3 uLightPos;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying mat3 vModelRot;

  void main() {
    vec4 albData = texture2D(uAlbedoMap, vUv);
    vec4 normData = texture2D(uNormalMap, vUv);

    vec3 albedo = albData.rgb;
    float auroraMask = albData.a;
    vec3 localN = normalize(normData.rgb * 2.0 - 1.0);
    vec3 bumpedN = normalize(vModelRot * localN);
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uLightPos - vWorldPos);

    float ndotl = dot(bumpedN, L);
    float diffuse = smoothstep(-0.16, 0.92, ndotl);
    float terminator = exp(-pow(dot(N, L) + 0.04, 2.0) * 16.0);

    vec3 H = normalize(L + V);
    float spec = pow(max(dot(bumpedN, H), 0.0), 42.0) * diffuse * 0.34;
    float fresnel = pow(max(1.0 - max(dot(N, V), 0.0), 0.0001), 3.6);

    // Subtle live polar aurora pulse
    float auroraShimmer = 0.78 + 0.22 * sin(vUv.x * 25.1327 + uTime * 1.4);

    vec3 nightAmbient = albedo * vec3(0.055, 0.095, 0.21);
    vec3 dayLit = albedo * (0.11 + 1.02 * diffuse) * vec3(1.01, 1.0, 0.98);
    vec3 twilight = vec3(0.24, 0.62, 1.08) * terminator * 0.26;
    vec3 rimGlow = vec3(0.22, 0.86, 1.24) * fresnel * (0.28 + 0.78 * max(dot(N, L) + 0.22, 0.0));
    vec3 auroraCol = vec3(0.14, 1.02, 0.86) * auroraMask * auroraShimmer * 0.48;

    vec3 finalCol = max(nightAmbient, dayLit) + twilight + rimGlow + auroraCol + vec3(0.65, 0.92, 1.0) * spec;
    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

// =============================================================================
// 8B. HD Pre-Baked Molten Obsidian Exoplanet ("Nova Prime") — 2 Lookups, 0 FBM!
// =============================================================================
export const NOVA_PLANET_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uAlbedoMap;
  uniform sampler2D uNormalMap;
  uniform float uTime;
  uniform vec3 uLightPos;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying mat3 vModelRot;

  void main() {
    vec4 albData = texture2D(uAlbedoMap, vUv);
    vec4 normData = texture2D(uNormalMap, vUv);

    vec3 baseCrust = albData.rgb;
    float fissures = albData.a;
    vec3 localN = normalize(normData.rgb * 2.0 - 1.0);
    float hotCore = normData.a;

    vec3 bumpedN = normalize(vModelRot * localN);
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uLightPos - vWorldPos);

    float ndotl = dot(bumpedN, L);
    float diffuse = smoothstep(-0.16, 0.92, ndotl);
    vec3 H = normalize(L + V);
    float obsidianSpec = pow(max(dot(bumpedN, H), 0.0), 54.0) * diffuse * 0.44;

    vec3 crust = baseCrust * (0.16 + 0.86 * diffuse);
    crust += vec3(0.42, 0.32, 0.68) * obsidianSpec * (1.0 - smoothstep(0.15, 0.55, fissures));

    float pulse = 0.85 + 0.15 * sin(uTime * 1.45 + vUv.x * 12.5663 + vUv.y * 6.2831);
    vec3 veinMagenta = vec3(1.22, 0.12, 0.52);
    vec3 veinGold = vec3(1.52, 0.92, 0.24);
    vec3 veinWhite = vec3(1.85, 1.55, 1.05);

    vec3 lavaCol = mix(veinMagenta, veinGold, smoothstep(0.28, 0.82, fissures));
    lavaCol = mix(lavaCol, veinWhite, smoothstep(0.25, 0.85, hotCore));
    vec3 glowCol = lavaCol * fissures * 1.24 * pulse;

    float fresnel = pow(max(1.0 - max(dot(N, V), 0.0), 0.0001), 4.0);
    vec3 rim = vec3(0.78, 0.22, 1.08) * fresnel * (0.32 + 0.55 * max(dot(N, L) + 0.2, 0.0));

    gl_FragColor = vec4(crust + glowCol + rim, 1.0);
  }
`;

// =============================================================================
// 8C. HD Pre-Baked Cryo-Ocean Exoplanet ("Cryo-7") — Live Drifting Clouds!
// =============================================================================
export const CRYO_PLANET_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uAlbedoMap;
  uniform sampler2D uNormalMap;
  uniform float uTime;
  uniform vec3 uLightPos;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying mat3 vModelRot;

  void main() {
    vec4 albData = texture2D(uAlbedoMap, vUv);
    vec4 normData = texture2D(uNormalMap, vUv);

    vec3 surface = albData.rgb;
    float isLand = albData.a;
    vec3 localN = normalize(normData.rgb * 2.0 - 1.0);
    vec3 bumpedN = normalize(vModelRot * localN);
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uLightPos - vWorldPos);

    // Live drifting cloud deck + subtle shadow cast on ocean & ice below
    vec2 cloudUv = vec2(vUv.x + uTime * 0.008, vUv.y);
    float clouds = texture2D(uNormalMap, cloudUv).a;
    float cloudShadow = texture2D(uNormalMap, cloudUv - vec2(0.012, 0.006)).a;

    surface *= 1.0 - cloudShadow * 0.28;
    surface = mix(surface, vec3(0.86, 0.95, 1.02), clouds * 0.68);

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
// 8D. HD Pre-Baked Cratered Lunar Moon — 2 Lookups, 0 FBM!
// =============================================================================
export const MOON_PLANET_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uAlbedoMap;
  uniform sampler2D uNormalMap;
  uniform vec3 uLightPos;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying mat3 vModelRot;

  void main() {
    vec3 albedo = texture2D(uAlbedoMap, vUv).rgb;
    vec3 localN = normalize(texture2D(uNormalMap, vUv).rgb * 2.0 - 1.0);
    vec3 bumpedN = normalize(vModelRot * localN);
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uLightPos - vWorldPos);

    float diffuse = smoothstep(-0.12, 0.92, dot(bumpedN, L));
    float fresnel = pow(max(1.0 - max(dot(N, V), 0.0), 0.0001), 4.0);

    vec3 col = albedo * (0.09 + 1.02 * diffuse) + vec3(0.28, 0.72, 1.05) * fresnel * 0.26;
    gl_FragColor = vec4(col, 1.0);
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
// 10. HD 3D Planetary Ring System (Ultra-Fine Ringlets + Real-Time Cast Shadow)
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

  ${FAST_NOISE_GLSL}

  void main() {
    float r = length(vLocalPos.xy);
    float rn = (r - uInnerRadius) / max(uOuterRadius - uInnerRadius, 0.001);
    if (rn < 0.0 || rn > 1.0) discard;

    float angle = atan(vLocalPos.y, vLocalPos.x);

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
// 11. 100% GPU-Driven Instanced 3D Asteroids & Space Crystals (0% CPU Loops!)
// =============================================================================
export const GPU_BELT_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;

  // Per-instance static orbital & tumbling attributes (uploaded ONCE!)
  attribute vec4 aOrbit;     // x: radius, y: startAngle, z: orbitalSpeed, w: yOffset
  attribute vec4 aSpin;      // x: initRotX, y: initRotY, z: spinX, w: spinY
  attribute vec3 aInstScale; // non-uniform rock/crystal 3D scale
  attribute vec3 aInstColor; // per-instance tint

  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vColor;

  void main() {
    float rx = aSpin.x + uTime * aSpin.z;
    float ry = aSpin.y + uTime * aSpin.w;
    float cx = cos(rx), sx = sin(rx);
    float cy = cos(ry), sy = sin(ry);

    // 3D tumbling rotation matrix (Ry * Rx)
    mat3 rotM = mat3(
      cy,        sx * sy,   cx * sy,
      0.0,       cx,        -sx,
      -sy,       sx * cy,   cx * cy
    );

    vec3 localP = rotM * (position * aInstScale);
    vec3 localN = normalize(rotM * (normal / max(aInstScale, vec3(0.01))));

    // Keplerian orbit inside local galaxy frame
    float a = aOrbit.y + uTime * aOrbit.z;
    vec3 orbitCenter = vec3(
      cos(a) * aOrbit.x,
      aOrbit.w + sin(a * 2.0) * 0.25,
      sin(a) * aOrbit.x
    );

    vec4 wp = modelMatrix * vec4(orbitCenter + localP, 1.0);
    vWorldPos = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * localN);
    vColor = aInstColor;

    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const GPU_BELT_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uLightPos;
  uniform float uEmissive;

  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vColor;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uLightPos - vWorldPos);
    vec3 rimDir = normalize(vec3(-0.55, 0.42, 0.72));

    float diffCore = max(dot(N, L), 0.0);
    float diffRim = max(dot(N, rimDir), 0.0);
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 24.0) * diffCore * 0.55;

    vec3 lit =
      vColor * (0.14 + 0.92 * diffCore * vec3(1.06, 0.98, 0.90) + 0.34 * diffRim * vec3(0.55, 0.85, 1.15)) +
      vColor * uEmissive +
      vec3(0.7, 0.92, 1.0) * spec;

    gl_FragColor = vec4(lit, 1.0);
  }
`;

// =============================================================================
// 12. Animated Plasma Orbital Ring Shader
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
// 13. 360° Deep Space Starfield Dome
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
