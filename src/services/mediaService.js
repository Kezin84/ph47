import { ref as dbRef, remove } from 'firebase/database'
import { auth, db } from '../firebase.js'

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
 * Compresses any PNG/JPG/WebP image directly in browser to crisp lightweight WebP
 * before sending to signed Cloudinary Upload API (keeps architecture photos crisp & ultra-fast).
 */
export async function compressImageToWebP(
  file,
  { maxWidth = 1800, maxHeight = 1800, initialQuality = 0.86, maxBytes = 420 * 1024 } = {},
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

  while (blob.size > maxBytes && quality > 0.62) {
    quality = Number((quality - 0.06).toFixed(2))
    blob = await canvasToBlob(canvas, 'image/webp', quality)
  }

  const dataUrl = await blobToDataUrl(blob)

  return {
    dataUrl,
    mime: 'image/webp',
    width: w,
    height: h,
    sizeBytes: blob.size,
    originalBytes: file.size,
  }
}

/**
 * Compresses image to WebP -> uploads via authenticated Cloudflare Worker (/api/upload-image)
 * -> Cloudinary CDN (`engdwmki`) with `f_auto,q_auto:good,w_1600,c_limit`.
 */
export async function uploadWebPImage(file, { folder = 'general', alt = '' } = {}) {
  const user = auth.currentUser
  if (!user) throw new Error('Vui lòng đăng nhập Admin để tải ảnh lên Cloudinary.')
  const idToken = await user.getIdToken()

  const compressed = await compressImageToWebP(file)

  const resp = await fetch('/api/upload-image', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      dataUrl: compressed.dataUrl,
      folder,
    }),
  })

  const data = await resp.json().catch(() => ({}))
  if (!resp.ok || !data.url) {
    throw new Error(data?.error || 'Không thể tải ảnh lên Cloudinary.')
  }

  return {
    id: data.publicId || `cld-${Date.now().toString(36)}`,
    publicId: data.publicId || '',
    url: data.url,
    alt: String(alt || '').trim(),
    width: data.width || compressed.width,
    height: data.height || compressed.height,
    sizeBytes: data.sizeBytes || compressed.sizeBytes,
    originalBytes: compressed.originalBytes,
  }
}

export async function deleteUploadedMedia(url = '', publicId = '') {
  const cleanUrl = String(url || '').trim()

  // 1. Delete Cloudinary asset via signed Worker API
  if (publicId || cleanUrl.includes('res.cloudinary.com')) {
    try {
      const user = auth.currentUser
      if (!user) return
      const idToken = await user.getIdToken()
      await fetch('/api/delete-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ url: cleanUrl, publicId }),
      })
    } catch {
      // Non-fatal cleanup error
    }
    return
  }

  // 2. Backwards-compatible cleanup for legacy RTDB /media/:id.webp
  const match = cleanUrl.match(/\/media\/([a-zA-Z0-9_-]+)\.webp$/i)
  if (match) {
    try {
      await remove(dbRef(db, `media/${match[1]}`))
    } catch {
      // ignore
    }
  }
}
