/**
 * Non-destructive Image Focal Point, Zoom & Hero Brightness Helpers for PH47 DESIGN.
 * Shared across Admin CMS (MultiImageUploader + ImageFrameModal) and Public Views.
 */

export const DEFAULT_IMAGE_FOCAL = {
  posX: 50,
  posY: 50,
  zoom: 1,
}

export const DEFAULT_HERO_IMAGE_FOCAL = {
  posX: 50,
  posY: 66,
  zoom: 1,
  brightness: 0.78,
}

function clamp(val, min, max, fallback) {
  const n = Number(val)
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, n))
}

export function normalizeImageFocal(raw, defaults = DEFAULT_IMAGE_FOCAL) {
  const base = defaults || DEFAULT_IMAGE_FOCAL
  if (!raw || typeof raw !== 'object') {
    return {
      posX: base.posX ?? 50,
      posY: base.posY ?? 50,
      zoom: base.zoom ?? 1,
      ...(base.brightness !== undefined ? { brightness: base.brightness } : {}),
    }
  }
  const out = {
    posX: Math.round(clamp(raw.posX, 0, 100, base.posX ?? 50)),
    posY: Math.round(clamp(raw.posY, 0, 100, base.posY ?? 50)),
    zoom: Number(clamp(raw.zoom, 1, 1.6, base.zoom ?? 1).toFixed(2)),
  }
  if (raw.brightness !== undefined || base.brightness !== undefined) {
    out.brightness = Number(clamp(raw.brightness, 0.45, 1.15, base.brightness ?? 0.78).toFixed(2))
  }
  return out
}

export function isCustomFocal(raw, defaults = DEFAULT_IMAGE_FOCAL) {
  if (!raw || typeof raw !== 'object') return false
  const n = normalizeImageFocal(raw, defaults)
  const d = normalizeImageFocal(null, defaults)
  if (n.posX !== d.posX || n.posY !== d.posY || Math.abs(n.zoom - d.zoom) > 0.005) return true
  if (d.brightness !== undefined && Math.abs((n.brightness ?? d.brightness) - d.brightness) > 0.005) {
    return true
  }
  return false
}

export function formatFocalSummary(raw, defaults = DEFAULT_IMAGE_FOCAL) {
  const n = normalizeImageFocal(raw, defaults)
  const parts = [`${n.posX}% · ${n.posY}%`]
  if (n.zoom > 1.01) parts.push(`${Math.round(n.zoom * 100)}%`)
  if (n.brightness !== undefined && defaults?.brightness !== undefined) {
    parts.push(`Sáng ${Math.round(n.brightness * 100)}%`)
  }
  return parts.join(' · ')
}

/**
 * Returns inline style object for any <img> using object-fit: cover.
 * Never mutates the underlying image file — 100% instant, reversible framing!
 */
export function buildImageFrameStyle(raw, options = {}) {
  const {
    fallbackPos = '50% 50%',
    includeHeroFilter = false,
    defaults = includeHeroFilter ? DEFAULT_HERO_IMAGE_FOCAL : DEFAULT_IMAGE_FOCAL,
  } = options

  const hasInput = raw && typeof raw === 'object'
  if (!hasInput && !includeHeroFilter) {
    return fallbackPos && fallbackPos !== '50% 50%' ? { objectPosition: fallbackPos } : {}
  }

  const n = normalizeImageFocal(raw, defaults)
  const posStr = `${n.posX}% ${n.posY}%`
  const style = {
    objectPosition: posStr,
  }

  if (n.zoom > 1.005) {
    style.transform = `scale(${n.zoom})`
    style.transformOrigin = posStr
  }

  if (includeHeroFilter) {
    const br = n.brightness ?? DEFAULT_HERO_IMAGE_FOCAL.brightness
    style.filter = `brightness(${br}) saturate(0.88) contrast(1.06)`
  }

  return style
}
