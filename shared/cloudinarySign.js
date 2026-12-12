/**
 * Pure Web-Standard Cloudinary Signed API & Firebase Admin Token helpers.
 * Runs identically on Cloudflare Workers (Edge) and Node.js 20+ (Vite dev).
 */

export async function sha1Hex(message) {
  const bytes = new TextEncoder().encode(message)
  const hashBuffer = await crypto.subtle.digest('SHA-1', bytes)
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function signCloudinaryParams(params, apiSecret) {
  const sorted = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== null && params[k] !== '')
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&')
  return sha1Hex(`${sorted}${apiSecret}`)
}

export function buildOptimizedCloudinaryUrl(secureUrl = '') {
  const clean = String(secureUrl || '').trim()
  if (!clean || !clean.includes('res.cloudinary.com') || !clean.includes('/image/upload/')) {
    return clean
  }
  if (clean.includes('/image/upload/f_auto')) return clean
  return clean.replace('/image/upload/', '/image/upload/f_auto,q_auto:good,w_1600,c_limit/')
}

/**
 * Transforms any Cloudinary image URL into a crisp square 1:1 PNG at exact pixel size
 * (Google Search Favicon strictly prefers PNG/ICO and does NOT support WebP/f_auto).
 */
export function buildCloudinaryPngFaviconUrl(url = '', size = 48) {
  const clean = String(url || '').trim()
  if (!clean || !clean.includes('res.cloudinary.com') || !clean.includes('/image/upload/')) {
    return clean
  }
  const sz = Math.max(16, Math.min(512, Math.round(Number(size) || 48)))
  const [prefix, restRaw = ''] = clean.split('/image/upload/')
  // Strip any existing transformation segment(s) before /v12345/ or folder/publicId
  const stripped = restRaw.replace(/^(?:[^/]*[,_][^/]*\/)+/, '')
  const withoutExt = stripped.replace(/\.[a-z0-9]+(\?.*)?$/i, '')
  return `${prefix}/image/upload/f_png,q_auto:best,w_${sz},h_${sz},c_pad,b_transparent/${withoutExt}.png`
}

export function extractCloudinaryPublicId(url = '') {
  const clean = String(url || '').trim()
  if (!clean.includes('res.cloudinary.com')) return ''
  const marker = clean.includes('/video/upload/')
    ? '/video/upload/'
    : clean.includes('/image/upload/')
      ? '/image/upload/'
      : ''
  if (!marker) return ''
  const afterUpload = clean.split(marker)[1] || ''
  // Strip optional transform segment(s) and version segment (/v123456/)
  const withoutTransforms = afterUpload.replace(/^(?:[^/]*[,_][^/]*\/)+/, '')
  const withoutVersion = withoutTransforms.replace(/^v\d+\//, '')
  return withoutVersion.replace(/\.[a-z0-9]+$/i, '')
}

export async function verifyFirebaseAdminToken(authHeader, firebaseApiKey) {
  const token = String(authHeader || '').replace(/^Bearer\s+/i, '').trim()
  if (!token || !firebaseApiKey) return null
  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: token }),
      },
    )
    if (!resp.ok) return null
    const data = await resp.json()
    return data?.users?.[0] || null
  } catch {
    return null
  }
}
