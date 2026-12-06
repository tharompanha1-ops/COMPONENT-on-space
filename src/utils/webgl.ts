/** WebGL capability detection with graceful fallback info */
export function detectWebGL(): { ok: boolean; reason?: string } {
  try {
    const canvas = document.createElement('canvas')
    const gl2 = canvas.getContext('webgl2')
    if (gl2) return { ok: true }
    const gl1 = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
    if (gl1) return { ok: true }
    return { ok: false, reason: 'no-context' }
  } catch (e) {
    return { ok: false, reason: e instanceof Error ? e.message : 'unknown' }
  }
}
