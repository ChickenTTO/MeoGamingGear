import type * as THREE from "three";
import type { GalaxyQualityTier } from "./builders";

export type GalaxyQualityPreference = "auto" | GalaxyQualityTier;

export const QUALITY_STORAGE_KEY = "meo_galaxy_quality_pref";

export function readSavedQualityPreference(): GalaxyQualityPreference {
  if (typeof window === "undefined") return "auto";
  try {
    const raw = window.localStorage.getItem(QUALITY_STORAGE_KEY);
    if (raw === "auto" || raw === "high" || raw === "balanced" || raw === "lite") {
      return raw;
    }
  } catch {
    // Ignore storage access errors in private browsing
  }
  return "auto";
}

export function saveQualityPreference(pref: GalaxyQualityPreference): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(QUALITY_STORAGE_KEY, pref);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Probes GPU renderer string, CPU cores, device memory, and viewport to select
 * an optimal initial quality tier without causing lag on integrated/low-end hardware.
 */
export function detectInitialQualityTier(
  renderer: THREE.WebGLRenderer,
  prefersReducedMotion: boolean
): GalaxyQualityTier {
  if (prefersReducedMotion) return "lite";

  const isMobile = window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency ?? 4;
  const deviceMemory = (navigator as Navigator & { deviceMemory?: number })
    .deviceMemory;

  let gpuName = "";
  try {
    const gl = renderer.getContext();
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    if (ext) {
      const unmasked = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
      if (typeof unmasked === "string") {
        gpuName = unmasked.toLowerCase();
      }
    }
  } catch {
    gpuName = "";
  }

  // Known software renderers or very weak hardware -> immediate "lite"
  const isSoftwareGpu =
    gpuName.includes("swiftshader") ||
    gpuName.includes("llvmpipe") ||
    gpuName.includes("software") ||
    gpuName.includes("basic render") ||
    gpuName.includes("mesa offscreen");

  if (isSoftwareGpu || cores <= 2 || (deviceMemory !== undefined && deviceMemory <= 2)) {
    return "lite";
  }

  if (isMobile) {
    if (cores <= 4 || (deviceMemory !== undefined && deviceMemory <= 4)) {
      return "lite";
    }
    return "balanced";
  }

  // Detect strong dedicated desktop GPUs or Apple Silicon
  const isStrongGpu =
    /rtx|gtx\s*(10|16|20|30|40|50)|radeon\s*rx|apple\s*m[1-9]|quadro|arc\s*a[57]/i.test(
      gpuName
    );

  // Older integrated Intel HD / UHD / Mali -> "balanced" by default for silky 60fps browsing
  const isWeakIntegrated =
    /intel.*(hd|uhd)\s*graphics|mali-g[35]|adreno\s*[345]/i.test(gpuName);

  if (isWeakIntegrated) {
    return cores <= 4 ? "lite" : "balanced";
  }

  if (isStrongGpu && cores >= 6 && (deviceMemory === undefined || deviceMemory >= 8)) {
    return "high";
  }

  return "balanced";
}
