/**
 * PH_47 ImageForge Core Engine (100% Client-Side)
 * - JPEG / WebP / PNG compression & resizing (with JPEG white alpha-fill)
 * - Spec-compliant Adobe Photoshop XMP metadata read & write:
 *     * JPEG APP1 XMP + EXIF 2.3 GPS IFD
 *     * WebP Extended VP8X + XMP RIFF chunk (auto-upgrades VP8 / VP8L preserving alpha)
 *     * PNG iTXt (XML:com.adobe.xmp) chunk with IEEE 802.3 CRC32
 * - Pure-JS PKZIP 2.0 (UTF-8) archive builder
 * - SEO filename slugifier & GPS coordinate helpers
 */

export const MAX_FILES = 30

export const RESIZE_RATIO_PRESETS = [
  { id: 'fhd-16-9', ratio: '16:9', w: 1920, h: 1080, label: 'Full HD · Web / Banner' },
  { id: 'hd-16-9', ratio: '16:9', w: 1280, h: 720, label: 'HD · Web nhẹ' },
  { id: 'card-16-10', ratio: '16:10', w: 1600, h: 1000, label: 'Card Dự án / Website' },
  { id: 'photo-3-2', ratio: '3:2', w: 1800, h: 1200, label: 'Ảnh máy ảnh chuẩn' },
  { id: 'std-4-3', ratio: '4:3', w: 1600, h: 1200, label: 'Sản phẩm / Slide' },
  { id: 'og-share', ratio: 'OG', w: 1200, h: 630, label: 'Chia sẻ Facebook / Zalo' },
  { id: 'sq-1-1', ratio: '1:1', w: 1080, h: 1080, label: 'Vuông · FB / Instagram' },
  { id: 'feed-4-5', ratio: '4:5', w: 1080, h: 1350, label: 'Dọc · Instagram / FB' },
  { id: 'port-3-4', ratio: '3:4', w: 1200, h: 1600, label: 'Dọc · Sản phẩm / Chân dung' },
  { id: 'story-9-16', ratio: '9:16', w: 1080, h: 1920, label: 'Story · TikTok / Reels' },
]

export const META_FIELD_KEYS = [
  'mTitle',
  'mAuthor',
  'mAuthorTitle',
  'mDesc',
  'mDescWriter',
  'mKeywords',
  'mCopyrightStatus',
  'mDate',
  'mCopyright',
  'mCopyrightURL',
  'mCredit',
  'mSource',
  'mCity',
  'mCountry',
  'mJob',
  'gpsLat',
  'gpsLng',
]

export const PLACEHOLDER_THUMB =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='68' height='52'%3E%3Crect width='68' height='52' fill='%23dcd4c8'/%3E%3C/svg%3E"

export const WATERMARK_POSITIONS = [
  { value: 'tl', label: 'Trên - Trái' },
  { value: 'tc', label: 'Trên - Giữa' },
  { value: 'tr', label: 'Trên - Phải' },
  { value: 'ml', label: 'Giữa - Trái' },
  { value: 'mc', label: 'Chính giữa' },
  { value: 'mr', label: 'Giữa - Phải' },
  { value: 'bl', label: 'Dưới - Trái' },
  { value: 'bc', label: 'Dưới - Giữa' },
  { value: 'br', label: 'Dưới - Phải' },
]

export function createDefaultFileSettings(overrides = {}) {
  const today = new Date().toISOString().split('T')[0]
  return {
    format: 'jpeg',
    quality: 85,
    resizeMode: 'none', // none | custom | percent | maxw | maxh
    rW: 0,
    rH: 0,
    fitMode: 'cover', // cover | contain | stretch (used when custom W×H changes aspect ratio)
    pct: 50,
    maxW: 1920,
    maxH: 1080,
    lockAspect: true,
    // Non-destructive transform & crop
    rotate: 0, // 0 | 90 | 180 | 270
    flipH: false,
    flipV: false,
    crop: null, // null | { x, y, w, h } normalized 0..1 on rotated/flipped canvas
    // Brand / Text Watermark
    wmMode: 'none', // none | logo | text | tile
    wmLogoDataUrl: '',
    wmText: '',
    wmTextColor: '#ffffff',
    wmPosition: 'br', // fallback preset position: tl | tc | tr | ml | mc | mr | bl | bc | br
    wmX: null, // 0..1 normalized position across available X travel (null = use wmPosition + wmMargin)
    wmY: null, // 0..1 normalized position across available Y travel
    wmScale: 18, // 5..50 (% of output width)
    wmOpacity: 55, // 10..100 (%)
    wmMargin: 3, // 0..12 (% of min output side)
    wmRadius: 0, // 0..50 (% of min logo side; 50 = circle/pill)
    stripMetadata: false,
    pdfDpi: 120,
    pdfQ: 70,
    mTitle: '',
    mAuthor: '',
    mAuthorTitle: '',
    mDesc: '',
    mDescWriter: '',
    mKeywords: '',
    mCopyrightStatus: 'Unknown',
    mDate: today,
    mCopyright: '',
    mCopyrightURL: '',
    mCredit: '',
    mSource: '',
    mCity: '',
    mCountry: '',
    mJob: '',
    rating: 0,
    gpsLat: '',
    gpsLng: '',
    ...overrides,
  }
}

export function formatBytes(bytes) {
  const b = Number(bytes) || 0
  if (b < 1024) return `${b} B`
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`
  return `${(b / 1048576).toFixed(2)} MB`
}

export function isPdfFile(file) {
  if (!file) return false
  return file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '')
}

export function getOutputExt(format) {
  return { jpeg: 'jpg', webp: 'webp', png: 'png', pdf: 'pdf' }[format] || 'jpg'
}

export function getTransformedBaseDims(origW, origH, s = {}) {
  const rot = ((Number(s.rotate) || 0) % 360 + 360) % 360
  const baseW = rot === 90 || rot === 270 ? Number(origH) || 0 : Number(origW) || 0
  const baseH = rot === 90 || rot === 270 ? Number(origW) || 0 : Number(origH) || 0
  if (s.crop && Number(s.crop.w) > 0 && Number(s.crop.h) > 0) {
    return {
      w: Math.max(1, Math.round(baseW * Math.min(1, Number(s.crop.w)))),
      h: Math.max(1, Math.round(baseH * Math.min(1, Number(s.crop.h)))),
    }
  }
  return { w: baseW, h: baseH }
}

export function computeOutputDims(origW, origH, s = {}) {
  const transformed = getTransformedBaseDims(origW, origH, s)
  let w = transformed.w
  let h = transformed.h
  if (!w || !h) return { w: 800, h: 600 }

  if (s.resizeMode === 'custom') {
    const rw = Number(s.rW) || 0
    const rh = Number(s.rH) || 0
    if (rw > 0 && rh > 0) {
      w = rw
      h = rh
    }
  } else if (s.resizeMode === 'percent') {
    const p = (Number(s.pct) || 100) / 100
    w = Math.max(1, Math.round(w * p))
    h = Math.max(1, Math.round(h * p))
  } else if (s.resizeMode === 'maxw') {
    const mw = Number(s.maxW) || w
    if (w > mw) {
      h = Math.max(1, Math.round((h * mw) / w))
      w = mw
    }
  } else if (s.resizeMode === 'maxh') {
    const mh = Number(s.maxH) || h
    if (h > mh) {
      w = Math.max(1, Math.round((w * mh) / h))
      h = mh
    }
  }

  return { w: Math.max(1, Math.round(w)), h: Math.max(1, Math.round(h)) }
}

// ─── SEO Filename Normalization ─────────────────────────────────────────────

export function slugifySeoName(raw = '') {
  return String(raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120)
}

export function buildOutputFilename(entry, index = 0, renameOpts = {}) {
  const origName = entry?.file?.name || `file-${index + 1}`
  const origBase = origName.replace(/\.[^.]+$/, '')
  const ext = getOutputExt(entry?.isPdf ? 'pdf' : entry?.settings?.format || 'jpeg')

  if (!renameOpts?.enabled) {
    return `${origBase}.${ext}`
  }

  const prefix = slugifySeoName(renameOpts.prefix || '')
  const suffix = slugifySeoName(renameOpts.suffix || '')
  const numStr = String(index + 1).padStart(2, '0')

  let base = ''
  if (prefix) {
    base = renameOpts.keepOriginal ? `${prefix}-${slugifySeoName(origBase) || numStr}` : `${prefix}-${numStr}`
  } else {
    base = slugifySeoName(origBase) || `image-${numStr}`
  }
  if (suffix) {
    base = `${base}-${suffix}`
  }

  return `${base}.${ext}`
}

// ─── CRC32 (IEEE 802.3 — shared by PNG chunks & ZIP builder) ────────────────

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n += 1) {
    let c = n
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
    table[n] = c >>> 0
  }
  return table
})()

export function crc32(bytes, seed = 0) {
  let c = (seed ^ 0xffffffff) >>> 0
  for (let i = 0; i < bytes.length; i += 1) {
    c = CRC32_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8)
  }
  return (c ^ 0xffffffff) >>> 0
}

// ─── GPS Coordinate Helpers ─────────────────────────────────────────────────

export function parseGpsDecimal(val, isLat = true) {
  if (val === '' || val === null || val === undefined) return null
  const num = Number(String(val).trim().replace(',', '.'))
  if (!Number.isFinite(num)) return null
  const limit = isLat ? 90 : 180
  if (Math.abs(num) > limit) return null
  return num
}

export function parseGpsCoordinatePair(raw = '') {
  const str = String(raw || '').trim()
  if (!str) return null
  const m = str.match(/(-?\d{1,3}(?:\.\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:\.\d+)?)/)
  if (!m) return null
  const lat = parseGpsDecimal(m[1], true)
  const lng = parseGpsDecimal(m[2], false)
  if (lat === null || lng === null) return null
  return { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) }
}

export function formatXmpGps(decimal, isLat = true) {
  const abs = Math.abs(decimal)
  const deg = Math.floor(abs)
  const minFloat = (abs - deg) * 60
  const ref = isLat ? (decimal >= 0 ? 'N' : 'S') : decimal >= 0 ? 'E' : 'W'
  return `${deg},${minFloat.toFixed(5)}${ref}`
}

export function parseXmpGps(raw = '') {
  const s = String(raw || '').trim()
  if (!s) return null
  // Decimal fallback
  if (/^-?\d+(?:\.\d+)?$/.test(s)) {
    const n = Number(s)
    return Number.isFinite(n) ? Number(n.toFixed(6)) : null
  }
  // Adobe XMP DMS: "10,46.6134N" or "10,46,36.8N"
  const m = s.match(/^(\d+)[,\s]+(\d+(?:\.\d+)?)(?:[,\s]+(\d+(?:\.\d+)?))?\s*([NSEW])$/i)
  if (!m) return null
  const deg = Number(m[1])
  const min = Number(m[2])
  const sec = m[3] ? Number(m[3]) : 0
  const dir = m[4].toUpperCase()
  let dec = deg + min / 60 + sec / 3600
  if (dir === 'S' || dir === 'W') dec = -dec
  return Number(dec.toFixed(6))
}

function hasAnyMetadata(s = {}) {
  if (Number(s.rating) > 0) return true
  if (s.mCopyrightStatus && s.mCopyrightStatus !== 'Unknown') return true
  return META_FIELD_KEYS.some((k) => {
    if (k === 'mCopyrightStatus') return false
    return String(s[k] || '').trim() !== ''
  })
}

// ─── Adobe Photoshop XMP Builder & Parser ───────────────────────────────────

function escapeXml(str = '') {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function unescapeXml(str = '') {
  return String(str || '')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&')
}

export function buildXMP(s = {}) {
  const keywords = String(s.mKeywords || '')
    .split(/[,;]+/)
    .map((k) => k.trim())
    .filter(Boolean)
  const kwXml = keywords.length
    ? `<dc:subject><rdf:Bag>${keywords.map((k) => `<rdf:li>${escapeXml(k)}</rdf:li>`).join('')}</rdf:Bag></dc:subject>`
    : ''

  const authors = String(s.mAuthor || '')
    .split(/[,;]+/)
    .map((a) => a.trim())
    .filter(Boolean)
  const creatorXml = authors.length
    ? `<dc:creator><rdf:Seq>${authors.map((a) => `<rdf:li>${escapeXml(a)}</rdf:li>`).join('')}</rdf:Seq></dc:creator>`
    : ''

  const markedMap = { Copyrighted: 'True', 'Public Domain': 'False', Unknown: '' }
  const markedVal = markedMap[s.mCopyrightStatus] || ''

  const lat = parseGpsDecimal(s.gpsLat, true)
  const lng = parseGpsDecimal(s.gpsLng, false)
  const gpsXml =
    lat !== null && lng !== null
      ? `
      <exif:GPSLatitude>${formatXmpGps(lat, true)}</exif:GPSLatitude>
      <exif:GPSLatitudeRef>${lat >= 0 ? 'N' : 'S'}</exif:GPSLatitudeRef>
      <exif:GPSLongitude>${formatXmpGps(lng, false)}</exif:GPSLongitude>
      <exif:GPSLongitudeRef>${lng >= 0 ? 'E' : 'W'}</exif:GPSLongitudeRef>`
      : ''

  return `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/" x:xmptk="PH47 ImageForge XMP 5.2">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
    <rdf:Description rdf:about=""
      xmlns:dc="http://purl.org/dc/elements/1.1/"
      xmlns:xmp="http://ns.adobe.com/xap/1.0/"
      xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/"
      xmlns:photoshop="http://ns.adobe.com/photoshop/1.0/"
      xmlns:exif="http://ns.adobe.com/exif/1.0/">
      ${s.mTitle ? `<dc:title><rdf:Alt><rdf:li xml:lang="x-default">${escapeXml(s.mTitle)}</rdf:li></rdf:Alt></dc:title>` : ''}
      ${s.mDesc ? `<dc:description><rdf:Alt><rdf:li xml:lang="x-default">${escapeXml(s.mDesc)}</rdf:li></rdf:Alt></dc:description>` : ''}
      ${creatorXml}
      ${kwXml}
      ${s.mCopyright ? `<dc:rights><rdf:Alt><rdf:li xml:lang="x-default">${escapeXml(s.mCopyright)}</rdf:li></rdf:Alt></dc:rights>` : ''}
      ${s.mAuthorTitle ? `<photoshop:AuthorsPosition>${escapeXml(s.mAuthorTitle)}</photoshop:AuthorsPosition>` : ''}
      ${s.mDescWriter ? `<photoshop:CaptionWriter>${escapeXml(s.mDescWriter)}</photoshop:CaptionWriter>` : ''}
      ${s.mCredit ? `<photoshop:Credit>${escapeXml(s.mCredit)}</photoshop:Credit>` : ''}
      ${s.mSource ? `<photoshop:Source>${escapeXml(s.mSource)}</photoshop:Source>` : ''}
      ${s.mCity ? `<photoshop:City>${escapeXml(s.mCity)}</photoshop:City>` : ''}
      ${s.mCountry ? `<photoshop:Country>${escapeXml(s.mCountry)}</photoshop:Country>` : ''}
      ${s.mJob ? `<photoshop:TransmissionReference>${escapeXml(s.mJob)}</photoshop:TransmissionReference>` : ''}
      ${s.mDate ? `<photoshop:DateCreated>${escapeXml(s.mDate)}</photoshop:DateCreated>` : ''}
      ${Number(s.rating) > 0 ? `<xmp:Rating>${Math.min(5, Math.max(1, Number(s.rating)))}</xmp:Rating>` : ''}
      <xmp:CreatorTool>PH_47 ImageForge</xmp:CreatorTool>
      <xmp:MetadataDate>${new Date().toISOString()}</xmp:MetadataDate>
      ${markedVal ? `<xmpRights:Marked>${markedVal}</xmpRights:Marked>` : ''}
      ${s.mCopyrightURL ? `<xmpRights:WebStatement>${escapeXml(s.mCopyrightURL)}</xmpRights:WebStatement>` : ''}${gpsXml}
    </rdf:Description>
  </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`
}

function readTagOrAttr(xml, tagName) {
  const esc = tagName.replace(':', '\\:')
  // Child element with optional rdf:Alt/rdf:li
  const block = xml.match(new RegExp(`<${esc}\\b[^>]*>([\\s\\S]*?)<\\/${esc}>`, 'i'))
  if (block) {
    const inner = block[1]
    const lis = [...inner.matchAll(/<rdf:li\b[^>]*>([\s\S]*?)<\/rdf:li>/gi)].map((m) => unescapeXml(m[1].trim())).filter(Boolean)
    if (lis.length) return lis
    const plain = unescapeXml(inner.replace(/<[^>]+>/g, '').trim())
    if (plain) return [plain]
  }
  // Attribute shorthand on rdf:Description (common in Adobe Photoshop outputs!)
  const attr = xml.match(new RegExp(`\\b${esc}="([^"]*)"`, 'i'))
  if (attr && attr[1].trim()) return [unescapeXml(attr[1].trim())]
  return []
}

export function parseXMP(xmpStr = '') {
  const xml = String(xmpStr || '')
  if (!xml || !xml.includes('rdf:RDF')) return null

  const out = {}
  const first = (tag) => readTagOrAttr(xml, tag)[0] || ''
  const all = (tag) => readTagOrAttr(xml, tag)

  const title = first('dc:title')
  if (title) out.mTitle = title

  const desc = first('dc:description')
  if (desc) out.mDesc = desc

  const creators = all('dc:creator')
  if (creators.length) out.mAuthor = creators.join('; ')

  const subjects = all('dc:subject')
  if (subjects.length) out.mKeywords = subjects.join('; ')

  const rights = first('dc:rights')
  if (rights) out.mCopyright = rights

  const authorTitle = first('photoshop:AuthorsPosition')
  if (authorTitle) out.mAuthorTitle = authorTitle

  const descWriter = first('photoshop:CaptionWriter')
  if (descWriter) out.mDescWriter = descWriter

  const credit = first('photoshop:Credit')
  if (credit) out.mCredit = credit

  const source = first('photoshop:Source')
  if (source) out.mSource = source

  const city = first('photoshop:City')
  if (city) out.mCity = city

  const country = first('photoshop:Country')
  if (country) out.mCountry = country

  const job = first('photoshop:TransmissionReference')
  if (job) out.mJob = job

  const dateRaw = first('photoshop:DateCreated')
  if (dateRaw) {
    const dm = dateRaw.match(/^(\d{4}-\d{2}-\d{2})/)
    if (dm) out.mDate = dm[1]
  }

  const ratingRaw = Number(first('xmp:Rating'))
  if (ratingRaw >= 1 && ratingRaw <= 5) out.rating = Math.round(ratingRaw)

  const marked = first('xmpRights:Marked').toLowerCase()
  if (marked === 'true') out.mCopyrightStatus = 'Copyrighted'
  else if (marked === 'false') out.mCopyrightStatus = 'Public Domain'

  const webStmt = first('xmpRights:WebStatement')
  if (webStmt) out.mCopyrightURL = webStmt

  const latRaw = first('exif:GPSLatitude')
  const lngRaw = first('exif:GPSLongitude')
  const lat = parseXmpGps(latRaw)
  const lng = parseXmpGps(lngRaw)
  if (lat !== null && lng !== null) {
    out.gpsLat = String(lat)
    out.gpsLng = String(lng)
  }

  return Object.keys(out).length ? out : null
}

// ─── Binary Metadata Readers (JPEG APP1 XMP + EXIF GPS, WebP XMP, PNG iTXt) ─

const UTF8_ENC = new TextEncoder()
const UTF8_DEC = new TextDecoder('utf-8', { fatal: false })

function readAscii(bytes, offset, len) {
  let s = ''
  const end = Math.min(bytes.length, offset + len)
  for (let i = offset; i < end; i += 1) s += String.fromCharCode(bytes[i])
  return s
}

function readU16(bytes, off, le) {
  return le ? bytes[off] | (bytes[off + 1] << 8) : (bytes[off] << 8) | bytes[off + 1]
}

function readU32(bytes, off, le) {
  if (le) {
    return (
      (bytes[off] | (bytes[off + 1] << 8) | (bytes[off + 2] << 16) | (bytes[off + 3] << 24)) >>> 0
    )
  }
  return (
    ((bytes[off] << 24) | (bytes[off + 1] << 16) | (bytes[off + 2] << 8) | bytes[off + 3]) >>> 0
  )
}

function parseExifGpsFromTiff(tiff) {
  if (tiff.length < 14) return null
  const order = readAscii(tiff, 0, 2)
  const le = order === 'II'
  if (!le && order !== 'MM') return null
  if (readU16(tiff, 2, le) !== 42) return null

  const ifd0Off = readU32(tiff, 4, le)
  if (ifd0Off + 2 > tiff.length) return null
  const ifd0Count = readU16(tiff, ifd0Off, le)
  let gpsOff = 0
  for (let i = 0; i < ifd0Count; i += 1) {
    const eOff = ifd0Off + 2 + i * 12
    if (eOff + 12 > tiff.length) break
    const tag = readU16(tiff, eOff, le)
    if (tag === 0x8825) {
      gpsOff = readU32(tiff, eOff + 8, le)
      break
    }
  }
  if (!gpsOff || gpsOff + 2 > tiff.length) return null

  const gpsCount = readU16(tiff, gpsOff, le)
  let latRef = 'N'
  let lngRef = 'E'
  let latVals = null
  let lngVals = null

  const readRational3 = (off) => {
    if (off + 24 > tiff.length) return null
    const arr = []
    for (let k = 0; k < 3; k += 1) {
      const num = readU32(tiff, off + k * 8, le)
      const den = readU32(tiff, off + k * 8 + 4, le) || 1
      arr.push(num / den)
    }
    return arr
  }

  for (let i = 0; i < gpsCount; i += 1) {
    const eOff = gpsOff + 2 + i * 12
    if (eOff + 12 > tiff.length) break
    const tag = readU16(tiff, eOff, le)
    if (tag === 0x0001) latRef = String.fromCharCode(tiff[eOff + 8]).toUpperCase()
    else if (tag === 0x0003) lngRef = String.fromCharCode(tiff[eOff + 8]).toUpperCase()
    else if (tag === 0x0002) latVals = readRational3(readU32(tiff, eOff + 8, le))
    else if (tag === 0x0004) lngVals = readRational3(readU32(tiff, eOff + 8, le))
  }

  if (!latVals || !lngVals) return null
  let lat = latVals[0] + latVals[1] / 60 + latVals[2] / 3600
  let lng = lngVals[0] + lngVals[1] / 60 + lngVals[2] / 3600
  if (latRef === 'S') lat = -lat
  if (lngRef === 'W') lng = -lng
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
  return { gpsLat: String(Number(lat.toFixed(6))), gpsLng: String(Number(lng.toFixed(6))) }
}

export function extractMetadataFromBytes(bytes) {
  if (!bytes || bytes.length < 12) return null
  let xmpParsed = null
  let exifGps = null

  // 1. JPEG (FF D8)
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    const xmpPrefix = 'http://ns.adobe.com/xap/1.0/\0'
    let off = 2
    while (off + 4 < bytes.length) {
      if (bytes[off] !== 0xff) break
      const marker = bytes[off + 1]
      if (marker === 0xda || marker === 0xd9) break // SOS or EOI
      if (marker === 0xff) {
        off += 1
        continue
      }
      const segLen = (bytes[off + 2] << 8) | bytes[off + 3]
      if (segLen < 2 || off + 2 + segLen > bytes.length) break
      if (marker === 0xe1) {
        const dataStart = off + 4
        const dataLen = segLen - 2
        if (!xmpParsed && readAscii(bytes, dataStart, xmpPrefix.length) === xmpPrefix) {
          const xmpStr = UTF8_DEC.decode(bytes.subarray(dataStart + xmpPrefix.length, dataStart + dataLen))
          xmpParsed = parseXMP(xmpStr)
        } else if (!exifGps && readAscii(bytes, dataStart, 6) === 'Exif\0\0') {
          exifGps = parseExifGpsFromTiff(bytes.subarray(dataStart + 6, dataStart + dataLen))
        }
      }
      off += 2 + segLen
    }
  }
  // 2. WebP (RIFF....WEBP)
  else if (readAscii(bytes, 0, 4) === 'RIFF' && readAscii(bytes, 8, 4) === 'WEBP') {
    let off = 12
    while (off + 8 <= bytes.length) {
      const fourcc = readAscii(bytes, off, 4)
      const size = readU32(bytes, off + 4, true)
      const payloadStart = off + 8
      if (payloadStart + size > bytes.length) break
      if (fourcc === 'XMP ') {
        const xmpStr = UTF8_DEC.decode(bytes.subarray(payloadStart, payloadStart + size))
        xmpParsed = parseXMP(xmpStr)
        break
      }
      off = payloadStart + size + (size % 2)
    }
  }
  // 3. PNG (89 50 4E 47 0D 0A 1A 0A)
  else if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    let off = 8
    while (off + 12 <= bytes.length) {
      const len = readU32(bytes, off, false)
      const type = readAscii(bytes, off + 4, 4)
      const dataStart = off + 8
      if (dataStart + len + 4 > bytes.length) break
      if (type === 'iTXt') {
        const keyPrefix = 'XML:com.adobe.xmp\0'
        if (readAscii(bytes, dataStart, keyPrefix.length) === keyPrefix) {
          // After keyword\0: compressionFlag(1), compressionMethod(1), langTag\0, translatedKey\0, text
          const compFlag = bytes[dataStart + keyPrefix.length]
          if (compFlag === 0) {
            let p = dataStart + keyPrefix.length + 2
            const end = dataStart + len
            while (p < end && bytes[p] !== 0) p += 1
            p += 1 // skip langTag null
            while (p < end && bytes[p] !== 0) p += 1
            p += 1 // skip translatedKey null
            if (p < end) {
              const xmpStr = UTF8_DEC.decode(bytes.subarray(p, end))
              xmpParsed = parseXMP(xmpStr)
              break
            }
          }
        }
      }
      off = dataStart + len + 4
    }
  }

  if (!xmpParsed && !exifGps) return null
  return {
    ...(exifGps || {}),
    ...(xmpParsed || {}),
    ...(!xmpParsed?.gpsLat && exifGps ? exifGps : {}),
  }
}

// ─── Binary Metadata Embedders (JPEG, WebP VP8X, PNG iTXt) ──────────────────

function writeU16LE(arr, off, val) {
  arr[off] = val & 0xff
  arr[off + 1] = (val >>> 8) & 0xff
}

function writeU32LE(arr, off, val) {
  arr[off] = val & 0xff
  arr[off + 1] = (val >>> 8) & 0xff
  arr[off + 2] = (val >>> 16) & 0xff
  arr[off + 3] = (val >>> 24) & 0xff
}

function writeU32BE(arr, off, val) {
  arr[off] = (val >>> 24) & 0xff
  arr[off + 1] = (val >>> 16) & 0xff
  arr[off + 2] = (val >>> 8) & 0xff
  arr[off + 3] = val & 0xff
}

function decimalToDmsRationals(decimal) {
  const abs = Math.abs(decimal)
  const deg = Math.floor(abs)
  const minFull = (abs - deg) * 60
  const min = Math.floor(minFull)
  const secScaled = Math.round((minFull - min) * 60 * 10000)
  return [
    [deg, 1],
    [min, 1],
    [secScaled, 10000],
  ]
}

export function buildExifGpsSegment(lat, lng) {
  const latNum = parseGpsDecimal(lat, true)
  const lngNum = parseGpsDecimal(lng, false)
  if (latNum === null || lngNum === null) return null

  const tiff = new Uint8Array(140)
  // Little-endian TIFF header
  tiff[0] = 0x49
  tiff[1] = 0x49
  writeU16LE(tiff, 2, 42)
  writeU32LE(tiff, 4, 8) // IFD0 at 8

  // IFD0: 1 entry (GPSInfoIFDPointer = 0x8825)
  writeU16LE(tiff, 8, 1)
  writeU16LE(tiff, 10, 0x8825)
  writeU16LE(tiff, 12, 4) // LONG
  writeU32LE(tiff, 14, 1)
  writeU32LE(tiff, 18, 26) // GPS IFD offset
  writeU32LE(tiff, 22, 0) // next IFD

  // GPS IFD at 26: 5 entries
  writeU16LE(tiff, 26, 5)
  // Entry 0: GPSVersionID (2.3.0.0)
  writeU16LE(tiff, 28, 0x0000)
  writeU16LE(tiff, 30, 1) // BYTE
  writeU32LE(tiff, 32, 4)
  tiff[36] = 2
  tiff[37] = 3
  tiff[38] = 0
  tiff[39] = 0

  // Entry 1: GPSLatitudeRef
  writeU16LE(tiff, 40, 0x0001)
  writeU16LE(tiff, 42, 2) // ASCII
  writeU32LE(tiff, 44, 2)
  tiff[48] = latNum >= 0 ? 0x4e : 0x53 // 'N' / 'S'
  tiff[49] = 0

  // Entry 2: GPSLatitude (3x RATIONAL at offset 92)
  writeU16LE(tiff, 52, 0x0002)
  writeU16LE(tiff, 54, 5) // RATIONAL
  writeU32LE(tiff, 56, 3)
  writeU32LE(tiff, 60, 92)

  // Entry 3: GPSLongitudeRef
  writeU16LE(tiff, 64, 0x0003)
  writeU16LE(tiff, 66, 2) // ASCII
  writeU32LE(tiff, 68, 2)
  tiff[72] = lngNum >= 0 ? 0x45 : 0x57 // 'E' / 'W'
  tiff[73] = 0

  // Entry 4: GPSLongitude (3x RATIONAL at offset 116)
  writeU16LE(tiff, 76, 0x0004)
  writeU16LE(tiff, 78, 5) // RATIONAL
  writeU32LE(tiff, 80, 3)
  writeU32LE(tiff, 84, 116)

  // Next IFD = 0
  writeU32LE(tiff, 88, 0)

  // Write RATIONAL data
  const latRat = decimalToDmsRationals(latNum)
  const lngRat = decimalToDmsRationals(lngNum)
  for (let i = 0; i < 3; i += 1) {
    writeU32LE(tiff, 92 + i * 8, latRat[i][0])
    writeU32LE(tiff, 92 + i * 8 + 4, latRat[i][1])
    writeU32LE(tiff, 116 + i * 8, lngRat[i][0])
    writeU32LE(tiff, 116 + i * 8 + 4, lngRat[i][1])
  }

  const exifHeader = UTF8_ENC.encode('Exif\0\0')
  const segLen = 2 + exifHeader.length + tiff.length
  const seg = new Uint8Array(2 + segLen)
  seg[0] = 0xff
  seg[1] = 0xe1
  seg[2] = (segLen >>> 8) & 0xff
  seg[3] = segLen & 0xff
  seg.set(exifHeader, 4)
  seg.set(tiff, 4 + exifHeader.length)
  return seg
}

export function embedMetadataInJPEGBytes(src, xmpStr, gps = null) {
  if (!src || src.length < 4 || src[0] !== 0xff || src[1] !== 0xd8) return src

  const segments = []
  if (gps) {
    const exifSeg = buildExifGpsSegment(gps.lat, gps.lng)
    if (exifSeg) segments.push(exifSeg)
  }

  if (xmpStr) {
    const ns = UTF8_ENC.encode('http://ns.adobe.com/xap/1.0/\0')
    const xmpB = UTF8_ENC.encode(xmpStr)
    const segLen = 2 + ns.length + xmpB.length
    if (segLen <= 65535) {
      const seg = new Uint8Array(2 + segLen)
      seg[0] = 0xff
      seg[1] = 0xe1
      seg[2] = (segLen >>> 8) & 0xff
      seg[3] = segLen & 0xff
      seg.set(ns, 4)
      seg.set(xmpB, 4 + ns.length)
      segments.push(seg)
    }
  }

  if (!segments.length) return src

  // Insert right after APP0 (JFIF) if present for strict JFIF + EXIF/XMP compliance, otherwise after SOI
  let insertPos = 2
  if (src.length > 6 && src[2] === 0xff && src[3] === 0xe0) {
    const app0Len = (src[4] << 8) | src[5]
    if (2 + 2 + app0Len < src.length) {
      insertPos = 2 + 2 + app0Len
    }
  }

  const extraLen = segments.reduce((acc, s) => acc + s.length, 0)
  const out = new Uint8Array(src.length + extraLen)
  out.set(src.subarray(0, insertPos), 0)
  let pos = insertPos
  for (const seg of segments) {
    out.set(seg, pos)
    pos += seg.length
  }
  out.set(src.subarray(insertPos), pos)
  return out
}

/**
 * Spec-compliant WebP XMP embedding:
 * Properly upgrades simple VP8 / VP8L containers to Extended WebP (VP8X with XMP flag bit 0x04
 * and preserved Alpha flag bit 0x10 for VP8L), strips stale XMP chunks, appends padded 'XMP ' chunk,
 * and updates RIFF total file size.
 */
export function embedXMPinWebPBytes(src, xmpStr) {
  if (!src || src.length < 20 || readAscii(src, 0, 4) !== 'RIFF' || readAscii(src, 8, 4) !== 'WEBP') {
    return src
  }
  if (!xmpStr) return src

  const xmpB = UTF8_ENC.encode(xmpStr)
  const xmpPaddedLen = xmpB.length + (xmpB.length % 2)
  const xmpChunk = new Uint8Array(8 + xmpPaddedLen)
  xmpChunk[0] = 0x58 // X
  xmpChunk[1] = 0x4d // M
  xmpChunk[2] = 0x50 // P
  xmpChunk[3] = 0x20 // ' '
  writeU32LE(xmpChunk, 4, xmpB.length)
  xmpChunk.set(xmpB, 8)

  // Parse existing chunks after 'RIFF' + size + 'WEBP' (offset 12)
  const chunks = []
  let off = 12
  while (off + 8 <= src.length) {
    const fourcc = readAscii(src, off, 4)
    const size = readU32(src, off + 4, true)
    const total = 8 + size + (size % 2)
    if (off + 8 + size > src.length) break
    const raw = src.subarray(off, Math.min(src.length, off + total))
    chunks.push({ fourcc, size, raw })
    off += total
  }

  if (!chunks.length) return src

  const filtered = chunks.filter((c) => c.fourcc !== 'XMP ')
  const first = filtered[0]
  let vp8xChunk = null
  let bodyChunks = filtered

  if (first.fourcc === 'VP8X' && first.raw.length >= 18) {
    // Clone VP8X and enable XMP bit (0x04)
    const clone = new Uint8Array(first.raw)
    clone[8] |= 0x04
    vp8xChunk = clone
    bodyChunks = filtered.slice(1)
  } else if (first.fourcc === 'VP8 ' && first.raw.length >= 18) {
    // Lossy VP8 bitstream: keyframe header starts at chunk payload offset 0 (raw offset 8)
    // Sync bytes 0x9D 0x01 0x2A at payload offset 3..5; width at 6..7, height at 8..9
    const p = first.raw.subarray(8)
    if (p.length >= 10 && p[3] === 0x9d && p[4] === 0x01 && p[5] === 0x2a) {
      const width = (p[6] | (p[7] << 8)) & 0x3fff
      const height = (p[8] | (p[9] << 8)) & 0x3fff
      vp8xChunk = buildVp8xChunk(width, height, 0x04)
    }
  } else if (first.fourcc === 'VP8L' && first.raw.length >= 13) {
    // Lossless VP8L: signature 0x2F at payload offset 0 (raw offset 8)
    const p = first.raw.subarray(8)
    if (p.length >= 5 && p[0] === 0x2f) {
      const bits = readU32(p, 1, true)
      const width = (bits & 0x3fff) + 1
      const height = ((bits >>> 14) & 0x3fff) + 1
      const hasAlpha = (bits >>> 28) & 1
      const flags = 0x04 | (hasAlpha ? 0x10 : 0)
      vp8xChunk = buildVp8xChunk(width, height, flags)
    }
  }

  // Reassemble RIFF WEBP
  let totalLen = 12
  if (vp8xChunk) totalLen += vp8xChunk.length
  for (const c of bodyChunks) totalLen += c.raw.length + (c.raw.length % 2)
  totalLen += xmpChunk.length

  const out = new Uint8Array(totalLen)
  out.set(UTF8_ENC.encode('RIFF'), 0)
  writeU32LE(out, 4, totalLen - 8)
  out.set(UTF8_ENC.encode('WEBP'), 8)

  let pos = 12
  if (vp8xChunk) {
    out.set(vp8xChunk, pos)
    pos += vp8xChunk.length
  }
  for (const c of bodyChunks) {
    out.set(c.raw, pos)
    pos += c.raw.length
    if (c.raw.length % 2 === 1) {
      out[pos] = 0
      pos += 1
    }
  }
  out.set(xmpChunk, pos)
  return out
}

function buildVp8xChunk(width, height, flags) {
  const wMinus = Math.max(0, (width || 1) - 1)
  const hMinus = Math.max(0, (height || 1) - 1)
  const chunk = new Uint8Array(18)
  chunk.set(UTF8_ENC.encode('VP8X'), 0)
  writeU32LE(chunk, 4, 10)
  chunk[8] = flags & 0xff
  chunk[9] = 0
  chunk[10] = 0
  chunk[11] = 0
  chunk[12] = wMinus & 0xff
  chunk[13] = (wMinus >>> 8) & 0xff
  chunk[14] = (wMinus >>> 16) & 0xff
  chunk[15] = hMinus & 0xff
  chunk[16] = (hMinus >>> 8) & 0xff
  chunk[17] = (hMinus >>> 16) & 0xff
  return chunk
}

/**
 * Spec-compliant PNG iTXt XMP embedding (XML:com.adobe.xmp) with exact IEEE 802.3 CRC32.
 * Inserts immediately after IHDR so Adobe Photoshop, Lightroom, ExifTool, and Windows read it.
 */
export function embedXMPinPNGBytes(src, xmpStr) {
  if (
    !src ||
    src.length < 33 ||
    src[0] !== 0x89 ||
    src[1] !== 0x50 ||
    src[2] !== 0x4e ||
    src[3] !== 0x47
  ) {
    return src
  }
  if (!xmpStr) return src

  // Build iTXt payload: "XML:com.adobe.xmp\0" + compFlag(0) + compMethod(0) + langTag(\0) + transKey(\0) + xmpUTF8
  const header = UTF8_ENC.encode('XML:com.adobe.xmp\0\0\0\0\0')
  const xmpB = UTF8_ENC.encode(xmpStr)
  const dataLen = header.length + xmpB.length
  const itxtChunk = new Uint8Array(12 + dataLen)
  writeU32BE(itxtChunk, 0, dataLen)
  itxtChunk.set(UTF8_ENC.encode('iTXt'), 4)
  itxtChunk.set(header, 8)
  itxtChunk.set(xmpB, 8 + header.length)
  const checksum = crc32(itxtChunk.subarray(4, 8 + dataLen))
  writeU32BE(itxtChunk, 8 + dataLen, checksum)

  // Walk PNG chunks, strip old XML:com.adobe.xmp iTXt chunks, insert new iTXt right after IHDR
  const parts = [src.subarray(0, 8)]
  let off = 8
  let inserted = false

  while (off + 12 <= src.length) {
    const len = readU32(src, off, false)
    const type = readAscii(src, off + 4, 4)
    const chunkEnd = off + 12 + len
    if (chunkEnd > src.length) break

    const isOldXmp =
      type === 'iTXt' && readAscii(src, off + 8, 18) === 'XML:com.adobe.xmp\0'
    if (!isOldXmp) {
      parts.push(src.subarray(off, chunkEnd))
    }
    if (type === 'IHDR' && !inserted) {
      parts.push(itxtChunk)
      inserted = true
    }
    off = chunkEnd
  }

  const total = parts.reduce((sum, p) => sum + p.length, 0)
  const out = new Uint8Array(total)
  let pos = 0
  for (const p of parts) {
    out.set(p, pos)
    pos += p.length
  }
  return out
}

// ─── Canvas Image Processing (Transform → Crop → Resize/Fit → Watermark) ───

const logoImageCache = new Map()

function loadCachedImage(src) {
  if (!src) return Promise.resolve(null)
  if (logoImageCache.has(src)) return logoImageCache.get(src)
  const p = new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
  // Keep cache bounded
  if (logoImageCache.size > 24) {
    const firstKey = logoImageCache.keys().next().value
    logoImageCache.delete(firstKey)
  }
  logoImageCache.set(src, p)
  return p
}

/**
 * Compresses an uploaded logo file (PNG/WebP/SVG) into a lightweight transparent PNG dataURL
 * (max 600px wide) suitable for canvas stamping and compact Firebase Preset / localStorage persistence.
 */
export async function compressLogoToDataUrl(file, maxDim = 600) {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('Không thể đọc file logo.'))
      el.src = url
    })
    let w = img.naturalWidth || 300
    let h = img.naturalHeight || 120
    if (w > maxDim || h > maxDim) {
      const ratio = Math.min(maxDim / w, maxDim / h)
      w = Math.max(1, Math.round(w * ratio))
      h = Math.max(1, Math.round(h * ratio))
    }
    const cv = document.createElement('canvas')
    cv.width = w
    cv.height = h
    const ctx = cv.getContext('2d')
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, 0, 0, w, h)
    return cv.toDataURL('image/png')
  } finally {
    URL.revokeObjectURL(url)
  }
}

function resolveWatermarkXY(s, canvasW, canvasH, itemW, itemH, marginPx) {
  const hasCustomX = s.wmX !== null && s.wmX !== undefined && Number.isFinite(Number(s.wmX))
  const hasCustomY = s.wmY !== null && s.wmY !== undefined && Number.isFinite(Number(s.wmY))
  if (hasCustomX && hasCustomY) {
    const nx = Math.max(0, Math.min(1, Number(s.wmX)))
    const ny = Math.max(0, Math.min(1, Number(s.wmY)))
    return {
      x: nx * Math.max(0, canvasW - itemW),
      y: ny * Math.max(0, canvasH - itemH),
    }
  }

  const pos = s.wmPosition || 'br'
  const col = pos?.[1] || 'r' // l | c | r
  const row = pos?.[0] || 'b' // t | m | b
  let x = marginPx
  if (col === 'c') x = (canvasW - itemW) / 2
  else if (col === 'r') x = canvasW - itemW - marginPx

  let y = marginPx
  if (row === 'm') y = (canvasH - itemH) / 2
  else if (row === 'b') y = canvasH - itemH - marginPx

  return { x, y }
}

function clipRoundedRect(ctx, x, y, w, h, radiusPct) {
  const pct = Math.max(0, Math.min(50, Number(radiusPct) || 0))
  if (pct <= 0) return false
  const r = Math.min(w, h) * (pct / 100)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
  ctx.clip()
  return true
}

async function drawWatermarkOnCanvas(ctx, dstW, dstH, s) {
  const mode = s.wmMode || 'none'
  if (mode === 'none') return

  const opacity = Math.max(0.05, Math.min(1, (Number(s.wmOpacity) || 55) / 100))
  const scalePct = Math.max(5, Math.min(60, Number(s.wmScale) || 18)) / 100
  const marginPx = Math.round(Math.min(dstW, dstH) * (Math.max(0, Math.min(15, Number(s.wmMargin) ?? 3)) / 100))
  const wmRadius = Math.max(0, Math.min(50, Number(s.wmRadius) || 0))

  const logoImg = (mode === 'logo' || (mode === 'tile' && s.wmLogoDataUrl)) && s.wmLogoDataUrl
    ? await loadCachedImage(s.wmLogoDataUrl)
    : null
  const textStr = String(s.wmText || '').trim()
  const textColor = s.wmTextColor || '#ffffff'

  ctx.save()
  ctx.globalAlpha = opacity

  if (mode === 'logo' && logoImg && logoImg.naturalWidth && logoImg.naturalHeight) {
    const targetW = Math.max(20, Math.round(dstW * scalePct))
    const targetH = Math.max(12, Math.round((targetW * logoImg.naturalHeight) / logoImg.naturalWidth))
    const { x, y } = resolveWatermarkXY(s, dstW, dstH, targetW, targetH, marginPx)
    if (wmRadius > 0) {
      ctx.save()
      clipRoundedRect(ctx, x, y, targetW, targetH, wmRadius)
      ctx.drawImage(logoImg, x, y, targetW, targetH)
      ctx.restore()
    } else {
      ctx.drawImage(logoImg, x, y, targetW, targetH)
    }
    ctx.restore()
    return
  }

  if (mode === 'text' && textStr) {
    // Font size scales smoothly with output width & wmScale
    const basePx = Math.max(13, Math.round(dstW * scalePct * 0.24))
    ctx.font = `600 ${basePx}px "Manrope", "Segoe UI", Arial, sans-serif`
    ctx.textBaseline = 'top'
    const metrics = ctx.measureText(textStr)
    const textW = Math.min(dstW - marginPx * 2, metrics.width)
    const textH = basePx * 1.18
    const { x, y } = resolveWatermarkXY(s, dstW, dstH, textW, textH, marginPx)

    ctx.shadowColor = textColor.toLowerCase() === '#111827' ? 'rgba(255,255,255,0.65)' : 'rgba(0,0,0,0.55)'
    ctx.shadowBlur = Math.max(4, Math.round(basePx * 0.28))
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = Math.max(1, Math.round(basePx * 0.06))
    ctx.fillStyle = textColor
    ctx.fillText(textStr, x, y, dstW - marginPx * 2)
    ctx.restore()
    return
  }

  if (mode === 'tile' && (logoImg || textStr)) {
    const diag = Math.hypot(dstW, dstH)
    ctx.translate(dstW / 2, dstH / 2)
    ctx.rotate((-26 * Math.PI) / 180)

    if (logoImg && logoImg.naturalWidth && logoImg.naturalHeight) {
      const itemW = Math.max(36, Math.round(dstW * scalePct * 0.72))
      const itemH = Math.max(20, Math.round((itemW * logoImg.naturalHeight) / logoImg.naturalWidth))
      const stepX = Math.max(itemW * 1.85, 110)
      const stepY = Math.max(itemH * 2.4, 100)
      let rowIdx = 0
      for (let y = -diag / 2 - stepY; y <= diag / 2 + stepY; y += stepY) {
        const offsetX = rowIdx % 2 === 1 ? stepX / 2 : 0
        for (let x = -diag / 2 - stepX; x <= diag / 2 + stepX; x += stepX) {
          if (wmRadius > 0) {
            ctx.save()
            clipRoundedRect(ctx, x + offsetX, y, itemW, itemH, wmRadius)
            ctx.drawImage(logoImg, x + offsetX, y, itemW, itemH)
            ctx.restore()
          } else {
            ctx.drawImage(logoImg, x + offsetX, y, itemW, itemH)
          }
        }
        rowIdx += 1
      }
    } else if (textStr) {
      const basePx = Math.max(14, Math.round(dstW * scalePct * 0.2))
      ctx.font = `600 ${basePx}px "Manrope", "Segoe UI", Arial, sans-serif`
      ctx.textBaseline = 'middle'
      ctx.fillStyle = textColor
      ctx.shadowColor = textColor.toLowerCase() === '#111827' ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.42)'
      ctx.shadowBlur = Math.max(3, Math.round(basePx * 0.22))
      const tw = ctx.measureText(textStr).width
      const stepX = Math.max(tw + basePx * 3.2, 160)
      const stepY = Math.max(basePx * 4.4, 96)
      let rowIdx = 0
      for (let y = -diag / 2 - stepY; y <= diag / 2 + stepY; y += stepY) {
        const offsetX = rowIdx % 2 === 1 ? stepX / 2 : 0
        for (let x = -diag / 2 - stepX; x <= diag / 2 + stepX; x += stepX) {
          ctx.fillText(textStr, x + offsetX, y)
        }
        rowIdx += 1
      }
    }
    ctx.restore()
    return
  }

  ctx.restore()
}

export async function processImageEntry(entry, s) {
  const fmt = s.format || 'webp'
  const mimeMap = { jpeg: 'image/jpeg', webp: 'image/webp', png: 'image/png' }
  const mime = mimeMap[fmt] || 'image/jpeg'
  const quality = fmt === 'png' ? undefined : Math.max(0.01, Math.min(1, (Number(s.quality) || 85) / 100))

  // Stage 1: Rotate & Flip (only allocate intermediate canvas when transform is active)
  const rot = ((Number(s.rotate) || 0) % 360 + 360) % 360
  const flipH = Boolean(s.flipH)
  const flipV = Boolean(s.flipV)
  const origW = entry.img.naturalWidth || entry.w
  const origH = entry.img.naturalHeight || entry.h

  let sourceDrawable = entry.img
  let stage1W = origW
  let stage1H = origH

  if (rot !== 0 || flipH || flipV) {
    stage1W = rot === 90 || rot === 270 ? origH : origW
    stage1H = rot === 90 || rot === 270 ? origW : origH
    const tCv = document.createElement('canvas')
    tCv.width = stage1W
    tCv.height = stage1H
    const tCtx = tCv.getContext('2d')
    tCtx.imageSmoothingEnabled = true
    tCtx.imageSmoothingQuality = 'high'
    tCtx.translate(stage1W / 2, stage1H / 2)
    if (rot) tCtx.rotate((rot * Math.PI) / 180)
    tCtx.scale(flipH ? -1 : 1, flipV ? -1 : 1)
    tCtx.drawImage(entry.img, -origW / 2, -origH / 2, origW, origH)
    sourceDrawable = tCv
  }

  // Stage 2: Crop coordinates on transformed source
  let cropSx = 0
  let cropSy = 0
  let cropSw = stage1W
  let cropSh = stage1H
  if (s.crop && Number(s.crop.w) > 0 && Number(s.crop.h) > 0) {
    const cx = Math.max(0, Math.min(0.99, Number(s.crop.x) || 0))
    const cy = Math.max(0, Math.min(0.99, Number(s.crop.y) || 0))
    const cw = Math.max(0.01, Math.min(1 - cx, Number(s.crop.w)))
    const ch = Math.max(0.01, Math.min(1 - cy, Number(s.crop.h)))
    cropSx = Math.round(cx * stage1W)
    cropSy = Math.round(cy * stage1H)
    cropSw = Math.max(1, Math.round(cw * stage1W))
    cropSh = Math.max(1, Math.round(ch * stage1H))
  }

  // Stage 3: Resize / Fit onto output canvas
  const dims = computeOutputDims(origW, origH, s)
  const cv = document.createElement('canvas')
  cv.width = dims.w
  cv.height = dims.h
  const ctx = cv.getContext('2d')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  // Fix black transparency bug when converting PNG/WebP to JPEG
  if (fmt === 'jpeg') {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, dims.w, dims.h)
  }

  const fitMode = s.resizeMode === 'custom' ? s.fitMode || 'cover' : 'stretch'

  if (fitMode === 'cover') {
    const scale = Math.max(dims.w / cropSw, dims.h / cropSh)
    const drawCropW = dims.w / scale
    const drawCropH = dims.h / scale
    const sx = cropSx + (cropSw - drawCropW) / 2
    const sy = cropSy + (cropSh - drawCropH) / 2
    ctx.drawImage(sourceDrawable, sx, sy, drawCropW, drawCropH, 0, 0, dims.w, dims.h)
  } else if (fitMode === 'contain') {
    const scale = Math.min(dims.w / cropSw, dims.h / cropSh)
    const drawW = cropSw * scale
    const drawH = cropSh * scale
    const dx = (dims.w - drawW) / 2
    const dy = (dims.h - drawH) / 2
    ctx.drawImage(sourceDrawable, cropSx, cropSy, cropSw, cropSh, dx, dy, drawW, drawH)
  } else {
    ctx.drawImage(sourceDrawable, cropSx, cropSy, cropSw, cropSh, 0, 0, dims.w, dims.h)
  }

  // Stage 4: Brand Logo / Text Watermark
  await drawWatermarkOnCanvas(ctx, dims.w, dims.h, s)

  const rawBlob = await new Promise((resolve, reject) => {
    cv.toBlob(
      (b) => (b ? resolve(b) : reject(new Error(`Trình duyệt không hỗ trợ xuất định dạng ${fmt.toUpperCase()}`))),
      mime,
      quality,
    )
  })

  // Stage 5: Strip all hidden EXIF/XMP/C2PA/GPS metadata OR embed spec-compliant XMP/EXIF GPS
  if (s.stripMetadata) {
    return { blob: rawBlob, width: dims.w, height: dims.h, xmpApplied: false, gpsApplied: false }
  }

  const rawBytes = new Uint8Array(await rawBlob.arrayBuffer())
  const xmpStr = buildXMP(s)
  const lat = parseGpsDecimal(s.gpsLat, true)
  const lng = parseGpsDecimal(s.gpsLng, false)
  const gps = lat !== null && lng !== null ? { lat, lng } : null

  let finalBytes = rawBytes
  if (fmt === 'jpeg') {
    finalBytes = embedMetadataInJPEGBytes(rawBytes, xmpStr, gps)
  } else if (fmt === 'webp') {
    finalBytes = embedXMPinWebPBytes(rawBytes, xmpStr)
  } else if (fmt === 'png') {
    finalBytes = embedXMPinPNGBytes(rawBytes, xmpStr)
  }

  return {
    blob: new Blob([finalBytes], { type: mime }),
    width: dims.w,
    height: dims.h,
    xmpApplied: true,
    gpsApplied: Boolean(gps),
  }
}

export async function estimateImageEntry(entry, s) {
  const result = await processImageEntry(entry, s)
  return {
    size: result.blob.size,
    width: result.width,
    height: result.height,
    blob: result.blob,
  }
}

export function entryHasMetadata(s = {}) {
  if (s.stripMetadata) return false
  return hasAnyMetadata(s)
}

// ─── Pure-JS PKZIP 2.0 Archive Builder (Store mode, UTF-8 Filenames) ────────

function getDosDateTime(date = new Date()) {
  const year = Math.max(1980, date.getFullYear())
  const dosTime =
    ((date.getHours() & 0x1f) << 11) |
    ((date.getMinutes() & 0x3f) << 5) |
    ((date.getSeconds() >> 1) & 0x1f)
  const dosDate = (((year - 1980) & 0x7f) << 9) | (((date.getMonth() + 1) & 0x0f) << 5) | (date.getDate() & 0x1f)
  return { dosTime, dosDate }
}

function deduplicateFilename(name, usedSet) {
  let candidate = String(name || 'file').replace(/[\\/:*?"<>|]+/g, '_')
  if (!usedSet.has(candidate.toLowerCase())) {
    usedSet.add(candidate.toLowerCase())
    return candidate
  }
  const dotIdx = candidate.lastIndexOf('.')
  const stem = dotIdx > 0 ? candidate.slice(0, dotIdx) : candidate
  const ext = dotIdx > 0 ? candidate.slice(dotIdx) : ''
  let counter = 2
  while (usedSet.has(`${stem}-${counter}${ext}`.toLowerCase())) {
    counter += 1
  }
  candidate = `${stem}-${counter}${ext}`
  usedSet.add(candidate.toLowerCase())
  return candidate
}

/**
 * @param {Array<{ name: string, bytes: Uint8Array }>} items
 * @returns {Uint8Array}
 */
export function buildZipBytes(items = []) {
  const { dosTime, dosDate } = getDosDateTime()
  const usedNames = new Set()
  const localParts = []
  const centralParts = []
  let offset = 0

  for (const item of items) {
    const safeName = deduplicateFilename(item.name, usedNames)
    const nameBytes = UTF8_ENC.encode(safeName)
    const data = item.bytes instanceof Uint8Array ? item.bytes : new Uint8Array(item.bytes)
    const crc = crc32(data)
    const size = data.length

    // Local File Header (30 bytes + filename)
    const lfh = new Uint8Array(30 + nameBytes.length)
    writeU32LE(lfh, 0, 0x04034b50) // Signature
    writeU16LE(lfh, 4, 20) // Version needed (2.0)
    writeU16LE(lfh, 6, 0x0800) // UTF-8 filename flag
    writeU16LE(lfh, 8, 0) // Store (no double compression on already compressed media)
    writeU16LE(lfh, 10, dosTime)
    writeU16LE(lfh, 12, dosDate)
    writeU32LE(lfh, 14, crc)
    writeU32LE(lfh, 18, size)
    writeU32LE(lfh, 22, size)
    writeU16LE(lfh, 26, nameBytes.length)
    writeU16LE(lfh, 28, 0)
    lfh.set(nameBytes, 30)

    localParts.push(lfh, data)

    // Central Directory Header (46 bytes + filename)
    const cdh = new Uint8Array(46 + nameBytes.length)
    writeU32LE(cdh, 0, 0x02014b50) // Signature
    writeU16LE(cdh, 4, 20) // Version made by
    writeU16LE(cdh, 6, 20) // Version needed
    writeU16LE(cdh, 8, 0x0800) // UTF-8 flag
    writeU16LE(cdh, 10, 0) // Store
    writeU16LE(cdh, 12, dosTime)
    writeU16LE(cdh, 14, dosDate)
    writeU32LE(cdh, 16, crc)
    writeU32LE(cdh, 20, size)
    writeU32LE(cdh, 24, size)
    writeU16LE(cdh, 28, nameBytes.length)
    writeU16LE(cdh, 30, 0) // Extra len
    writeU16LE(cdh, 32, 0) // Comment len
    writeU16LE(cdh, 34, 0) // Disk start
    writeU16LE(cdh, 36, 0) // Internal attr
    writeU32LE(cdh, 38, 0) // External attr
    writeU32LE(cdh, 42, offset) // Local header offset
    cdh.set(nameBytes, 46)

    centralParts.push(cdh)
    offset += lfh.length + size
  }

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0)
  const eocd = new Uint8Array(22)
  writeU32LE(eocd, 0, 0x06054b50) // Signature
  writeU16LE(eocd, 4, 0)
  writeU16LE(eocd, 6, 0)
  writeU16LE(eocd, 8, items.length)
  writeU16LE(eocd, 10, items.length)
  writeU32LE(eocd, 12, centralSize)
  writeU32LE(eocd, 16, offset)
  writeU16LE(eocd, 20, 0)

  const totalLen = offset + centralSize + eocd.length
  const zip = new Uint8Array(totalLen)
  let pos = 0
  for (const part of localParts) {
    zip.set(part, pos)
    pos += part.length
  }
  for (const part of centralParts) {
    zip.set(part, pos)
    pos += part.length
  }
  zip.set(eocd, pos)
  return zip
}

export async function buildZipBlob(entries = []) {
  const prepared = []
  for (const item of entries) {
    const bytes = item.bytes
      ? item.bytes
      : new Uint8Array(await item.blob.arrayBuffer())
    prepared.push({ name: item.name, bytes })
  }
  const zipBytes = buildZipBytes(prepared)
  return new Blob([zipBytes], { type: 'application/zip' })
}

export function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
