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

/**
 * Renders any image (PNG/SVG/JPG/WebP/ICO) into a crisp centered 1:1 square lossless PNG (512x512)
 * and uploads to Cloudinary with `preserveFormat: true` so Google Search Favicon receives genuine PNG/ICO.
 */
export async function uploadFaviconPng(file, { folder = 'brand', size = 512 } = {}) {
  const user = auth.currentUser
  if (!user) throw new Error('Vui lòng đăng nhập Admin để tải Favicon lên.')
  const idToken = await user.getIdToken()

  const img = await loadImageElement(file)
  const targetSize = Math.max(192, Math.min(512, Math.round(Number(size) || 512)))
  const canvas = document.createElement('canvas')
  canvas.width = targetSize
  canvas.height = targetSize
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, targetSize, targetSize)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  const natW = img.naturalWidth || targetSize
  const natH = img.naturalHeight || targetSize
  const scale = Math.min(targetSize / natW, targetSize / natH)
  const drawW = Math.max(1, Math.round(natW * scale))
  const drawH = Math.max(1, Math.round(natH * scale))
  const dx = Math.floor((targetSize - drawW) / 2)
  const dy = Math.floor((targetSize - drawH) / 2)
  ctx.drawImage(img, dx, dy, drawW, drawH)

  const pngBlob = await canvasToBlob(canvas, 'image/png', 1)
  const dataUrl = await blobToDataUrl(pngBlob)

  const resp = await fetch('/api/upload-image', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      dataUrl,
      folder,
      preserveFormat: true,
    }),
  })

  const data = await resp.json().catch(() => ({}))
  if (!resp.ok || !data.url) {
    throw new Error(data?.error || 'Không thể tải Favicon lên Cloudinary.')
  }

  return {
    id: data.publicId || `fav-${Date.now().toString(36)}`,
    publicId: data.publicId || '',
    url: data.rawUrl || data.url,
    width: targetSize,
    height: targetSize,
    sizeBytes: data.sizeBytes || pngBlob.size,
    format: 'png',
  }
}

/**
 * Uploads a Brand Logo preserving SVG vector crispness or transparent lossless PNG (never WebP).
 */
export async function uploadBrandLogo(file, { folder = 'brand', maxWidth = 1200, maxHeight = 420 } = {}) {
  const user = auth.currentUser
  if (!user) throw new Error('Vui lòng đăng nhập Admin để tải Logo lên.')
  const idToken = await user.getIdToken()

  const isSvg =
    file.type === 'image/svg+xml' || /\.svg$/i.test(String(file.name || ''))

  let dataUrl = ''
  let outW = 0
  let outH = 0
  let sizeBytes = file.size

  if (isSvg) {
    dataUrl = await blobToDataUrl(file)
    if (!/^data:image\/svg\+xml;base64,/i.test(dataUrl)) {
      const text = await file.text()
      const utf8Bytes = new TextEncoder().encode(text)
      let bin = ''
      for (let i = 0; i < utf8Bytes.length; i += 1) bin += String.fromCharCode(utf8Bytes[i])
      dataUrl = `data:image/svg+xml;base64,${btoa(bin)}`
    }
  } else {
    const img = await loadImageElement(file)
    let w = img.naturalWidth || maxWidth
    let h = img.naturalHeight || maxHeight
    if (w > maxWidth || h > maxHeight) {
      const ratio = Math.min(maxWidth / w, maxHeight / h)
      w = Math.max(1, Math.round(w * ratio))
      h = Math.max(1, Math.round(h * ratio))
    }
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, w, h)
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, 0, 0, w, h)

    const pngBlob = await canvasToBlob(canvas, 'image/png', 1)
    dataUrl = await blobToDataUrl(pngBlob)
    outW = w
    outH = h
    sizeBytes = pngBlob.size
  }

  const resp = await fetch('/api/upload-image', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      dataUrl,
      folder,
      preserveFormat: true,
    }),
  })

  const data = await resp.json().catch(() => ({}))
  if (!resp.ok || !data.url) {
    throw new Error(data?.error || 'Không thể tải Logo lên Cloudinary.')
  }

  return {
    id: data.publicId || `logo-${Date.now().toString(36)}`,
    publicId: data.publicId || '',
    url: data.rawUrl || data.url,
    width: data.width || outW,
    height: data.height || outH,
    sizeBytes: data.sizeBytes || sizeBytes,
    format: isSvg ? 'svg' : 'png',
  }
}

export async function deleteUploadedMedia(url = '', publicId = '', resourceType = 'image') {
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
        body: JSON.stringify({ url: cleanUrl, publicId, resourceType }),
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

/**
 * Signed direct-to-Cloudinary video upload with real-time progress callback (supports up to 100MB).
 */
export async function uploadCloudinaryVideo(file, { folder = 'videos', onProgress } = {}) {
  const user = auth.currentUser
  if (!user) throw new Error('Vui lòng đăng nhập Admin để tải video lên Cloudinary.')
  const idToken = await user.getIdToken()

  if (file.size > 95 * 1024 * 1024) {
    throw new Error('Video vượt quá 95MB — vui lòng nén nhẹ trước khi tải lên.')
  }

  const signResp = await fetch('/api/sign-upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ folder }),
  })
  const signData = await signResp.json().catch(() => ({}))
  if (!signResp.ok || !signData.signature) {
    throw new Error(signData?.error || 'Không thể lấy chữ ký upload Cloudinary.')
  }

  const form = new FormData()
  form.append('file', file)
  form.append('api_key', signData.apiKey)
  form.append('timestamp', signData.timestamp)
  form.append('folder', signData.folder)
  form.append('signature', signData.signature)

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(signData.cloudName)}/video/upload`

  const uploadJson = await new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', endpoint)
    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable && typeof onProgress === 'function') {
        onProgress(Math.round((evt.loaded / evt.total) * 100))
      }
    }
    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText || '{}')
        if (xhr.status >= 200 && xhr.status < 300 && json.secure_url) resolve(json)
        else reject(new Error(json?.error?.message || 'Cloudinary từ chối tải video.'))
      } catch {
        reject(new Error('Phản hồi không hợp lệ từ Cloudinary.'))
      }
    }
    xhr.onerror = () => reject(new Error('Lỗi kết nối mạng khi tải video lên Cloudinary.'))
    xhr.send(form)
  })

  const optimizedUrl = uploadJson.secure_url.replace('/video/upload/', '/video/upload/f_auto,q_auto/')
  return {
    url: optimizedUrl,
    publicId: uploadJson.public_id || '',
    bytes: uploadJson.bytes || file.size,
    duration: uploadJson.duration || 0,
  }
}
