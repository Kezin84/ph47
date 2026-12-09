import { ref as dbRef, set, remove } from 'firebase/database'
import { db } from '../firebase.js'

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = (err) => {
      URL.revokeObjectURL(url)
      reject(err)
    }
    img.src = url
  })
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error('Không thể nén ảnh WebP trên trình duyệt này.'))
        else resolve(blob)
      },
      type,
      quality,
    )
  })
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(String(reader.result || ''))
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

/**
 * Resize & compress any image file directly in browser to lightweight WebP
 * so pages maintain 95+ PageSpeed and work 100% on Firebase Spark RTDB + Edge Worker.
 */
export async function compressImageToWebP(
  file,
  { maxWidth = 1440, maxHeight = 1440, initialQuality = 0.84, maxBytes = 220 * 1024 } = {},
) {
  const img = await loadImageElement(file)
  let { naturalWidth: w, naturalHeight: h } = img

  if (w > maxWidth || h > maxHeight) {
    const ratio = Math.min(maxWidth / w, maxHeight / h)
    w = Math.max(1, Math.round(w * ratio))
    h = Math.max(1, Math.round(h * ratio))
  }

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, 0, 0, w, h)

  let quality = initialQuality
  let blob = await canvasToBlob(canvas, 'image/webp', quality)

  while (blob.size > maxBytes && quality > 0.54) {
    quality = Number((quality - 0.08).toFixed(2))
    blob = await canvasToBlob(canvas, 'image/webp', quality)
  }

  // If still oversized (ultra-high-res noisy render), scale down slightly more
  if (blob.size > maxBytes * 1.4 && w > 1080) {
    const scale2 = 1080 / w
    canvas.width = Math.round(w * scale2)
    canvas.height = Math.round(h * scale2)
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    blob = await canvasToBlob(canvas, 'image/webp', 0.78)
    w = canvas.width
    h = canvas.height
  }

  const dataUrl = await blobToDataUrl(blob)
  const rawBase64 = dataUrl.replace(/^data:[^;]+;base64,/, '')

  return {
    base64: rawBase64,
    dataUrl,
    mime: 'image/webp',
    width: w,
    height: h,
    sizeBytes: blob.size,
    originalBytes: file.size,
  }
}

/**
 * Compresses file -> stores under Firebase RTDB `/media/{mediaId}`
 * Returns clean cacheable HTTPS path `/media/{mediaId}.webp` served by
 * Cloudflare Edge Worker (production) & Vite dev middleware (local).
 */
export async function uploadWebPImage(file, { folder = 'general', alt = '' } = {}) {
  const compressed = await compressImageToWebP(file)
  const rand = Math.random().toString(36).slice(2, 7)
  const id = `img-${Date.now().toString(36)}-${rand}`

  await set(dbRef(db, `media/${id}`), {
    id,
    folder,
    alt: String(alt || '').trim(),
    mime: compressed.mime,
    width: compressed.width,
    height: compressed.height,
    sizeBytes: compressed.sizeBytes,
    base64: compressed.base64,
    createdAt: Date.now(),
  })

  return {
    id,
    url: `/media/${id}.webp`,
    alt: String(alt || '').trim(),
    width: compressed.width,
    height: compressed.height,
    sizeBytes: compressed.sizeBytes,
    originalBytes: compressed.originalBytes,
  }
}

export async function deleteUploadedMedia(url = '') {
  const match = String(url || '').match(/\/media\/([a-zA-Z0-9_-]+)\.webp$/i)
  if (!match) return
  try {
    await remove(dbRef(db, `media/${match[1]}`))
  } catch {
    // Non-fatal cleanup error
  }
}
