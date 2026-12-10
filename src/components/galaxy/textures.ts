import * as THREE from "three";

export interface BakedGalaxyTextures {
  nebulaMap: THREE.Texture;
  chronosAlbedo: THREE.Texture;
  chronosNormal: THREE.Texture;
  novaAlbedo: THREE.Texture;
  novaNormal: THREE.Texture;
  cryoAlbedo: THREE.Texture;
  cryoNormal: THREE.Texture;
  moonAlbedo: THREE.Texture;
  moonNormal: THREE.Texture;
}

interface Disposable {
  dispose: () => void;
}

const BAKE_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Exact Three.js SphereGeometry UV -> local unit sphere normal mapping (zero seam, zero flip)
const BAKE_COMMON_GLSL = /* glsl */ `
  varying vec2 vUv;

  vec3 uvToSphereNormal(vec2 uv) {
    float phi = uv.x * 6.28318530718;
    float theta = (1.0 - uv.y) * 3.14159265359;
    float st = sin(theta);
    return vec3(-st * cos(phi), cos(theta), st * sin(phi));
  }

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

// 1. Pre-baked Wispy FBM Nebula Cloud Sprite (eliminates per-pixel FBM overdraw!)
const BAKE_NEBULA_FRAG = /* glsl */ `
  ${BAKE_COMMON_GLSL}
  void main() {
    vec2 uv = vUv - vec2(0.5);
    float dist = length(uv);
    float radial = exp(-dist * dist * 13.5) * smoothstep(0.5, 0.18, dist);
    float n1 = fbm2(uv * 5.8 + vec2(3.7, 1.9));
    float n2 = fbm2(uv * 11.2 - vec2(1.4, 4.3));
    float wisp = smoothstep(0.20, 0.84, n1 * 0.68 + n2 * 0.32);
    float density = radial * (0.28 + 0.95 * wisp);
    gl_FragColor = vec4(vec3(density), density);
  }
`;

// 2A. Chronos (Gas Giant) Albedo (RGB) + Polar Aurora Mask (A)
const BAKE_CHRONOS_ALBEDO_FRAG = /* glsl */ `
  ${BAKE_COMMON_GLSL}
  float gasCloudField(vec3 p) {
    vec3 q = vec3(
      fbm3(p * 3.6 + vec3(0.4, 0.0, -0.3)),
      fbm3(p * 3.6 + vec3(4.2, -1.7, 2.8)),
      fbm3(p * 3.6 + vec3(-2.3, 3.1, 0.5))
    );
    float fine = fbm3(p * 11.5 + q * 1.45);
    float micro = vnoise3(p * 26.0 + q * 2.2);
    float lat = p.y * 8.2 + q.x * 1.75 + fine * 0.62 + micro * 0.16;
    float bands = 0.5 + 0.5 * sin(lat * 2.45);
    float jet = 0.5 + 0.5 * cos(lat * 5.8 + fine * 3.2);
    return bands * 0.62 + jet * 0.28 + micro * 0.10;
  }

  void main() {
    vec3 p = uvToSphereNormal(vUv);
    float h0 = gasCloudField(p);

    vec3 stormCenter = normalize(vec3(0.62, -0.26, 0.74));
    float stormDist = distance(p, stormCenter);
    float stormMask = smoothstep(0.32, 0.04, stormDist);
    float stormSwirl = 0.5 + 0.5 * sin(stormDist * 38.0 + h0 * 5.0);

    vec3 cDeep = vec3(0.035, 0.095, 0.28);
    vec3 cCobalt = vec3(0.09, 0.38, 0.74);
    vec3 cCyan = vec3(0.24, 0.84, 0.98);
    vec3 cPearl = vec3(0.84, 0.94, 1.00);
    vec3 cViolet = vec3(0.34, 0.18, 0.64);
    vec3 cStorm = vec3(0.58, 0.95, 1.00);

    vec3 albedo = mix(cDeep, cCobalt, smoothstep(0.18, 0.58, h0));
    albedo = mix(albedo, cCyan, smoothstep(0.50, 0.82, h0) * 0.78);
    albedo = mix(albedo, cPearl, smoothstep(0.76, 0.95, h0) * 0.68);
    albedo = mix(albedo, cViolet, smoothstep(0.56, 0.92, abs(p.y)) * 0.52);
    albedo = mix(albedo, mix(cCobalt, cStorm, stormSwirl), stormMask * 0.72);

    float auroraBand = smoothstep(0.73, 0.84, abs(p.y)) * smoothstep(0.96, 0.86, abs(p.y));
    float auroraWave = fbm3(p * 9.0 + vec3(1.1, 0.0, -0.7));
    float auroraMask = auroraBand * smoothstep(0.36, 0.84, auroraWave);

    gl_FragColor = vec4(clamp(albedo, 0.0, 1.0), clamp(auroraMask, 0.0, 1.0));
  }
`;

// 2B. Chronos Local 3D Bumped Normal (RGB) + Cloud Height (A)
const BAKE_CHRONOS_NORMAL_FRAG = /* glsl */ `
  ${BAKE_COMMON_GLSL}
  float gasCloudField(vec3 p) {
    vec3 q = vec3(
      fbm3(p * 3.6 + vec3(0.4, 0.0, -0.3)),
      fbm3(p * 3.6 + vec3(4.2, -1.7, 2.8)),
      fbm3(p * 3.6 + vec3(-2.3, 3.1, 0.5))
    );
    float fine = fbm3(p * 11.5 + q * 1.45);
    float micro = vnoise3(p * 26.0 + q * 2.2);
    float lat = p.y * 8.2 + q.x * 1.75 + fine * 0.62 + micro * 0.16;
    float bands = 0.5 + 0.5 * sin(lat * 2.45);
    float jet = 0.5 + 0.5 * cos(lat * 5.8 + fine * 3.2);
    return bands * 0.62 + jet * 0.28 + micro * 0.10;
  }

  void main() {
    vec3 p = uvToSphereNormal(vUv);
    float h0 = gasCloudField(p);
    float eps = 0.012;
    float hx = gasCloudField(normalize(p + vec3(eps, 0.0, 0.0)));
    float hy = gasCloudField(normalize(p + vec3(0.0, eps, 0.0)));
    float hz = gasCloudField(normalize(p + vec3(0.0, 0.0, eps)));
    vec3 grad = vec3(hx - h0, hy - h0, hz - h0) / eps;
    vec3 bumpedLocalN = normalize(p - grad * 0.14);
    gl_FragColor = vec4(bumpedLocalN * 0.5 + 0.5, clamp(h0, 0.0, 1.0));
  }
`;

// 3A. Nova Prime (Molten Obsidian) Crust Albedo (RGB) + Magma Fissure Mask (A)
const BAKE_NOVA_ALBEDO_FRAG = /* glsl */ `
  ${BAKE_COMMON_GLSL}
  void main() {
    vec3 p = uvToSphereNormal(vUv);
    float n1 = fbm3(p * 4.2 + vec3(0.4, -0.2, 0.7));
    float n2 = fbm3(p * 10.5 - vec3(0.3, 0.0, 0.2));
    float ridge = 1.0 - abs(n1 * 2.0 - 1.0);

    float fissures = pow(max(ridge, 0.0001), 12.5);
    float microVeins = pow(max(1.0 - abs(n2 * 2.0 - 1.0), 0.0001), 14.0) * 0.45;
    float combinedFissure = clamp(fissures + microVeins * 0.55, 0.0, 1.0);

    vec3 crust = mix(vec3(0.025, 0.018, 0.048), vec3(0.18, 0.12, 0.28), n2);
    gl_FragColor = vec4(crust, combinedFissure);
  }
`;

// 3B. Nova Prime Local 3D Ridge Bump Normal (RGB) + White-Hot Inner Core Mask (A)
const BAKE_NOVA_NORMAL_FRAG = /* glsl */ `
  ${BAKE_COMMON_GLSL}
  float moltenCrustHeight(vec3 p) {
    float n1 = fbm3(p * 4.2 + vec3(0.4, -0.2, 0.7));
    float n2 = fbm3(p * 11.5 - vec3(1.1, 2.3, 0.5));
    float ridge = 1.0 - abs(n1 * 2.0 - 1.0);
    return (1.0 - pow(max(ridge, 0.0001), 5.0)) * 0.72 + n2 * 0.28;
  }

  void main() {
    vec3 p = uvToSphereNormal(vUv);
    float h0 = moltenCrustHeight(p);
    float eps = 0.011;
    float hx = moltenCrustHeight(normalize(p + vec3(eps, 0.0, 0.0)));
    float hy = moltenCrustHeight(normalize(p + vec3(0.0, eps, 0.0)));
    float hz = moltenCrustHeight(normalize(p + vec3(0.0, 0.0, eps)));
    vec3 grad = vec3(hx - h0, hy - h0, hz - h0) / eps;
    vec3 bumpedLocalN = normalize(p - grad * 0.36);

    float n1 = fbm3(p * 4.2 + vec3(0.4, -0.2, 0.7));
    float ridge = 1.0 - abs(n1 * 2.0 - 1.0);
    float hotCore = pow(max(ridge, 0.0001), 24.0);

    gl_FragColor = vec4(bumpedLocalN * 0.5 + 0.5, clamp(hotCore, 0.0, 1.0));
  }
`;

// 4A. Cryo-7 Surface Albedo (RGB) + Land/Ice Mask (A)
const BAKE_CRYO_ALBEDO_FRAG = /* glsl */ `
  ${BAKE_COMMON_GLSL}
  void main() {
    vec3 p = uvToSphereNormal(vUv);
    float continents = fbm3(p * 3.6 + vec3(2.1, -1.4, 0.8));
    float iceRelief = fbm3(p * 14.0 + vec3(-1.3, 0.9, 2.2));
    float iceCracks = pow(max(1.0 - abs(fbm3(p * 11.0) * 2.0 - 1.0), 0.0001), 11.0);

    float polarIce = smoothstep(0.68, 0.86, abs(p.y) + continents * 0.14);
    float isLand = smoothstep(0.46, 0.60, continents);

    vec3 deepSea = vec3(0.02, 0.09, 0.26);
    vec3 shallowSea = vec3(0.06, 0.34, 0.58);
    vec3 iceShelf = mix(vec3(0.24, 0.74, 0.94), vec3(0.62, 0.90, 1.00), iceRelief);
    vec3 snowCap = vec3(0.88, 0.96, 1.00);

    vec3 surface = mix(mix(deepSea, shallowSea, smoothstep(0.32, 0.48, continents)), iceShelf, isLand);
    surface = mix(surface, vec3(0.08, 0.45, 0.72), iceCracks * isLand * 0.65);
    surface = mix(surface, snowCap, polarIce);

    gl_FragColor = vec4(clamp(surface, 0.0, 1.0), clamp(max(isLand, polarIce), 0.0, 1.0));
  }
`;

// 4B. Cryo-7 Local Ice Bump Normal (RGB) + Swirling Cloud Deck Mask (A)
const BAKE_CRYO_NORMAL_FRAG = /* glsl */ `
  ${BAKE_COMMON_GLSL}
  void main() {
    vec3 p = uvToSphereNormal(vUv);
    float continents = fbm3(p * 3.6 + vec3(2.1, -1.4, 0.8));
    float isLand = smoothstep(0.46, 0.60, continents);
    float iceRelief = fbm3(p * 14.0 + vec3(-1.3, 0.9, 2.2));

    float eps = 0.012;
    float cx = fbm3(normalize(p + vec3(eps, 0.0, 0.0)) * 14.0 + vec3(-1.3, 0.9, 2.2));
    float cy = fbm3(normalize(p + vec3(0.0, eps, 0.0)) * 14.0 + vec3(-1.3, 0.9, 2.2));
    float cz = fbm3(normalize(p + vec3(0.0, 0.0, eps)) * 14.0 + vec3(-1.3, 0.9, 2.2));
    vec3 bumpedLocalN = normalize(p - (vec3(cx, cy, cz) - iceRelief) / eps * 0.16 * isLand);

    float clouds = smoothstep(0.50, 0.80, fbm3(p * 6.2 + vec3(0.8, 0.0, -0.5)));
    gl_FragColor = vec4(bumpedLocalN * 0.5 + 0.5, clamp(clouds, 0.0, 1.0));
  }
`;

// 5A. Chronos Moon Cratered Albedo (RGB)
const BAKE_MOON_ALBEDO_FRAG = /* glsl */ `
  ${BAKE_COMMON_GLSL}
  float moonHeight(vec3 p) {
    float maria = fbm3(p * 3.4 + vec3(1.2, -0.7, 2.4));
    float rock = fbm3(p * 12.0 + vec3(-2.1, 3.3, 0.9));
    float c1 = abs(vnoise3(p * 8.5) - 0.5) * 2.0;
    float crater1 = smoothstep(0.18, 0.42, c1) - exp(-pow((c1 - 0.36) * 14.0, 2.0)) * 0.25;
    float c2 = abs(vnoise3(p * 20.0 + vec3(5.4)) - 0.5) * 2.0;
    float crater2 = smoothstep(0.14, 0.38, c2);
    return maria * 0.45 + rock * 0.28 + crater1 * 0.18 + crater2 * 0.09;
  }

  void main() {
    vec3 p = uvToSphereNormal(vUv);
    float h0 = moonHeight(p);
    vec3 darkBasalt = vec3(0.18, 0.22, 0.30);
    vec3 lunarDust = vec3(0.68, 0.76, 0.88);
    vec3 craterRim = vec3(0.88, 0.94, 1.00);
    vec3 albedo = mix(darkBasalt, lunarDust, smoothstep(0.32, 0.72, h0));
    albedo = mix(albedo, craterRim, smoothstep(0.76, 0.92, h0) * 0.55);
    gl_FragColor = vec4(clamp(albedo, 0.0, 1.0), 1.0);
  }
`;

// 5B. Chronos Moon Local 3D Crater Bump Normal (RGB)
const BAKE_MOON_NORMAL_FRAG = /* glsl */ `
  ${BAKE_COMMON_GLSL}
  float moonHeight(vec3 p) {
    float maria = fbm3(p * 3.4 + vec3(1.2, -0.7, 2.4));
    float rock = fbm3(p * 12.0 + vec3(-2.1, 3.3, 0.9));
    float c1 = abs(vnoise3(p * 8.5) - 0.5) * 2.0;
    float crater1 = smoothstep(0.18, 0.42, c1) - exp(-pow((c1 - 0.36) * 14.0, 2.0)) * 0.25;
    float c2 = abs(vnoise3(p * 20.0 + vec3(5.4)) - 0.5) * 2.0;
    float crater2 = smoothstep(0.14, 0.38, c2);
    return maria * 0.45 + rock * 0.28 + crater1 * 0.18 + crater2 * 0.09;
  }

  void main() {
    vec3 p = uvToSphereNormal(vUv);
    float h0 = moonHeight(p);
    float eps = 0.014;
    float hx = moonHeight(normalize(p + vec3(eps, 0.0, 0.0)));
    float hy = moonHeight(normalize(p + vec3(0.0, eps, 0.0)));
    float hz = moonHeight(normalize(p + vec3(0.0, 0.0, eps)));
    vec3 grad = vec3(hx - h0, hy - h0, hz - h0) / eps;
    vec3 bumpedLocalN = normalize(p - grad * 0.42);
    gl_FragColor = vec4(bumpedLocalN * 0.5 + 0.5, 1.0);
  }
`;

/**
 * Bakes all heavy procedural 3D planet maps & wispy nebula sprites ONCE on the GPU (<15ms).
 * At runtime, planets and 480+ nebula clouds only do cheap hardware-mipmapped texture lookups!
 */
export function bakeGalaxyTextures(
  renderer: THREE.WebGLRenderer,
  disposables: Disposable[],
  highRes: boolean
): BakedGalaxyTextures {
  const bakeScene = new THREE.Scene();
  const bakeCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quadGeom = new THREE.PlaneGeometry(2, 2);
  const quadMesh = new THREE.Mesh(quadGeom);
  bakeScene.add(quadMesh);

  const prevTarget = renderer.getRenderTarget();
  const prevAutoClear = renderer.autoClear;
  renderer.autoClear = true;

  const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const pw = highRes ? 1024 : 512;
  const ph = highRes ? 512 : 256;

  const bakePass = (
    w: number,
    h: number,
    fragmentShader: string,
    wrapRepeatX: boolean
  ): THREE.Texture => {
    const rt = new THREE.WebGLRenderTarget(w, h, {
      type: THREE.UnsignedByteType,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearMipmapLinearFilter,
      magFilter: THREE.LinearFilter,
      generateMipmaps: true,
      depthBuffer: false,
      stencilBuffer: false,
    });
    rt.texture.wrapS = wrapRepeatX
      ? THREE.RepeatWrapping
      : THREE.ClampToEdgeWrapping;
    rt.texture.wrapT = THREE.ClampToEdgeWrapping;
    rt.texture.anisotropy = maxAniso;

    const mat = new THREE.ShaderMaterial({
      vertexShader: BAKE_VERTEX_SHADER,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
    });
    quadMesh.material = mat;
    renderer.setRenderTarget(rt);
    renderer.render(bakeScene, bakeCamera);

    mat.dispose();
    disposables.push(rt);
    return rt.texture;
  };

  const nebulaMap = bakePass(256, 256, BAKE_NEBULA_FRAG, false);
  const chronosAlbedo = bakePass(pw, ph, BAKE_CHRONOS_ALBEDO_FRAG, true);
  const chronosNormal = bakePass(pw, ph, BAKE_CHRONOS_NORMAL_FRAG, true);
  const novaAlbedo = bakePass(pw, ph, BAKE_NOVA_ALBEDO_FRAG, true);
  const novaNormal = bakePass(pw, ph, BAKE_NOVA_NORMAL_FRAG, true);
  const cryoAlbedo = bakePass(pw, ph, BAKE_CRYO_ALBEDO_FRAG, true);
  const cryoNormal = bakePass(pw, ph, BAKE_CRYO_NORMAL_FRAG, true);
  const moonAlbedo = bakePass(512, 256, BAKE_MOON_ALBEDO_FRAG, true);
  const moonNormal = bakePass(512, 256, BAKE_MOON_NORMAL_FRAG, true);

  // Restore renderer state & immediately free temporary fullscreen quad
  renderer.setRenderTarget(prevTarget);
  renderer.autoClear = prevAutoClear;
  quadGeom.dispose();

  return {
    nebulaMap,
    chronosAlbedo,
    chronosNormal,
    novaAlbedo,
    novaNormal,
    cryoAlbedo,
    cryoNormal,
    moonAlbedo,
    moonNormal,
  };
}
