import { DEFAULT_PRICING_CONFIG, DEFAULT_PAGE_CONTENT_BY_LANG } from './i18n.js'
import { DEFAULT_THEME_ID, DEFAULT_FONT_PRESET_ID } from './themes.js'
import { DEFAULT_ZALO_BOT_CONFIG, normalizeZaloBotConfig } from './zaloBot.js'
import { buildCloudinaryPngFaviconUrl } from './cloudinarySign.js'

export const FIREBASE_RTDB_URL =
  'https://ph47-a39c8-default-rtdb.asia-southeast1.firebasedatabase.app'

export const SOCIAL_PLATFORM_OPTIONS = [
  { value: 'zalo', label: 'Zalo', color: '#0068FF', bg: '#0068FF', iconColor: '#FFFFFF', short: 'ZL', placeholder: 'https://zalo.me/0702777857' },
  { value: 'telegram', label: 'Telegram', color: '#26A5E4', bg: '#26A5E4', iconColor: '#FFFFFF', short: 'TG', placeholder: 'https://t.me/username' },
  { value: 'whatsapp', label: 'WhatsApp', color: '#25D366', bg: '#25D366', iconColor: '#FFFFFF', short: 'WA', placeholder: 'https://wa.me/84702777857' },
  { value: 'viber', label: 'Viber', color: '#7360F2', bg: '#7360F2', iconColor: '#FFFFFF', short: 'VB', placeholder: 'viber://chat?number=%2B84702777857' },
  { value: 'signal', label: 'Signal', color: '#3A76F0', bg: '#3A76F0', iconColor: '#FFFFFF', short: 'SG', placeholder: 'https://signal.me/#p/+84702777857' },
  { value: 'kakaotalk', label: 'KakaoTalk', color: '#FEE500', bg: '#FEE500', iconColor: '#3C1E1E', short: 'KT', placeholder: 'https://open.kakao.com/o/...' },
  { value: 'wechat', label: 'WeChat', color: '#07C160', bg: '#07C160', iconColor: '#FFFFFF', short: 'WC', placeholder: 'https://u.wechat.com/...' },
  { value: 'line', label: 'LINE', color: '#06C755', bg: '#06C755', iconColor: '#FFFFFF', short: 'LN', placeholder: 'https://line.me/ti/p/...' },
  { value: 'facebook', label: 'Facebook', color: '#1877F2', bg: '#1877F2', iconColor: '#FFFFFF', short: 'FB', placeholder: 'https://facebook.com/...' },
  { value: 'messenger', label: 'Messenger', color: '#0084FF', bg: 'linear-gradient(135deg, #00B2FF 0%, #006AFF 55%, #A033FF 100%)', iconColor: '#FFFFFF', short: 'MS', placeholder: 'https://m.me/...' },
  { value: 'instagram', label: 'Instagram', color: '#E4405F', bg: 'linear-gradient(135deg, #F58529 0%, #DD2A7B 52%, #8134AF 100%)', iconColor: '#FFFFFF', short: 'IG', placeholder: 'https://instagram.com/...' },
  { value: 'x', label: 'X (Twitter)', color: '#0F1419', bg: '#0F1419', iconColor: '#FFFFFF', short: 'X', placeholder: 'https://x.com/...' },
  { value: 'tiktok', label: 'TikTok', color: '#010101', bg: '#010101', iconColor: '#FFFFFF', short: 'TT', placeholder: 'https://tiktok.com/@...' },
  { value: 'youtube', label: 'YouTube', color: '#FF0000', bg: '#FF0000', iconColor: '#FFFFFF', short: 'YT', placeholder: 'https://youtube.com/@...' },
  { value: 'pinterest', label: 'Pinterest', color: '#E60023', bg: '#E60023', iconColor: '#FFFFFF', short: 'PI', placeholder: 'https://pinterest.com/...' },
  { value: 'behance', label: 'Behance', color: '#1769FF', bg: '#1769FF', iconColor: '#FFFFFF', short: 'BE', placeholder: 'https://behance.net/...' },
  { value: 'threads', label: 'Threads', color: '#101010', bg: '#101010', iconColor: '#FFFFFF', short: 'TH', placeholder: 'https://threads.net/@...' },
  { value: 'linkedin', label: 'LinkedIn', color: '#0A66C2', bg: '#0A66C2', iconColor: '#FFFFFF', short: 'IN', placeholder: 'https://linkedin.com/company/...' },
  { value: 'website', label: 'Website / Portfolio', color: '#7A5C43', bg: '#7A5C43', iconColor: '#FFFFFF', short: 'WB', placeholder: 'https://...' },
  { value: 'other', label: 'Nền tảng khác', color: '#6E5846', bg: '#6E5846', iconColor: '#FFFFFF', short: 'LK', placeholder: 'https://...' },
]

export function getSocialPlatformMeta(key) {
  return (
    SOCIAL_PLATFORM_OPTIONS.find((p) => p.value === key) || {
      value: 'other',
      label: 'Nền tảng khác',
      color: '#6E5846',
      bg: '#6E5846',
      iconColor: '#FFFFFF',
      short: 'LK',
      placeholder: 'https://...',
    }
  )
}

export const DEFAULT_BLOG_AUTHORS = [
  {
    id: 'author-kts-phuong',
    name: 'KTS. Đ. Phương',
    role: 'Kiến trúc sư Chủ trì tại PH47 DESIGN',
    bio: 'Hơn 8 năm kinh nghiệm tư vấn thiết kế và chủ trì thi công kiến trúc, nội thất nhà ở, biệt thự và nhà phố tại Tuy Hòa, Phú Yên, Đắk Lắk và toàn quốc.',
    avatar: '',
    avatarAlt: 'KTS. Đ. Phương, Kiến trúc sư Chủ trì PH47 DESIGN',
    profileUrl: '',
    isDefault: true,
  },
]

export function normalizeBlogAuthors(raw, managed = false) {
  const list = Array.isArray(raw)
    ? raw
    : raw && typeof raw === 'object'
      ? Object.values(raw)
      : []
  const cleaned = list
    .filter((a) => a && typeof a === 'object' && String(a.name || '').trim())
    .map((a, idx) => ({
      id: String(a.id || `author-${idx + 1}`).trim(),
      name: String(a.name || '').trim(),
      role: String(a.role || '').trim(),
      bio: String(a.bio || '').trim(),
      avatar: String(a.avatar || '').trim(),
      avatarAlt: String(a.avatarAlt || '').trim(),
      profileUrl: String(a.profileUrl || '').trim(),
      isDefault: Boolean(a.isDefault),
    }))
  if (!cleaned.length && !managed) {
    return DEFAULT_BLOG_AUTHORS.map((a) => ({ ...a }))
  }
  if (cleaned.length && !cleaned.some((a) => a.isDefault)) {
    cleaned[0].isDefault = true
  }
  return cleaned
}

export function resolvePostAuthor(post = {}, settings = {}) {
  const authors = normalizeBlogAuthors(settings?.blogAuthors, Boolean(settings?.blogAuthorsManaged))
  const byId = post?.Author_ID ? authors.find((a) => a.id === post.Author_ID) : null
  const byName =
    !byId && post?.Author
      ? authors.find((a) => a.name.toLowerCase() === String(post.Author).trim().toLowerCase())
      : null
  const matched = byId || byName || null

  return {
    id: matched?.id || post?.Author_ID || '',
    name: matched?.name || post?.Author || settings?.brandName || 'PH47 DESIGN',
    role: matched ? matched.role : post?.Author_Role || '',
    bio: matched ? matched.bio : post?.Author_Bio || '',
    avatar: matched ? matched.avatar : post?.Author_Avatar || '',
    avatarAlt: matched
      ? matched.avatarAlt || matched.name
      : post?.Author_Avatar_Alt || post?.Author || settings?.brandName || 'PH47 DESIGN',
    profileUrl: matched ? matched.profileUrl : post?.Author_Url || '',
  }
}

export function normalizeSocialLinks(raw) {
  if (!raw) return []
  if (Array.isArray(raw)) return raw.filter((x) => x && typeof x === 'object')
  if (typeof raw === 'object') {
    return Object.values(raw).filter((x) => x && typeof x === 'object')
  }
  return []
}

const LEGACY_PLACEHOLDER_ADDRESS = 'Studio PH_47 DESIGN — Tư vấn & Thi công Kiến trúc Toàn quốc'
const LEGACY_PLACEHOLDER_AREA = 'TP.HCM, Phú Yên, Đà Nẵng, Hà Nội & các tỉnh thành toàn quốc'

export function mergeSiteSettings(remoteVal) {
  if (!remoteVal || typeof remoteVal !== 'object') {
    return {
      ...DEFAULT_SITE_SETTINGS,
      zaloBot: normalizeZaloBotConfig(DEFAULT_ZALO_BOT_CONFIG),
      blogAuthors: normalizeBlogAuthors(DEFAULT_BLOG_AUTHORS, false),
    }
  }
  const merged = { ...DEFAULT_SITE_SETTINGS, ...remoteVal }
  if (!String(merged.address || '').trim() || String(merged.address).trim() === LEGACY_PLACEHOLDER_ADDRESS) {
    merged.address = DEFAULT_SITE_SETTINGS.address
  }
  if (!String(merged.serviceArea || '').trim() || String(merged.serviceArea).trim() === LEGACY_PLACEHOLDER_AREA) {
    merged.serviceArea = DEFAULT_SITE_SETTINGS.serviceArea
  }
  if (remoteVal.socialLinksManaged) {
    merged.socialLinks = normalizeSocialLinks(remoteVal.socialLinks)
  } else if (remoteVal.socialLinks !== undefined) {
    merged.socialLinks = normalizeSocialLinks(remoteVal.socialLinks)
  }
  merged.zaloBot = normalizeZaloBotConfig(remoteVal.zaloBot)
  merged.blogAuthors = normalizeBlogAuthors(remoteVal.blogAuthors, Boolean(remoteVal.blogAuthorsManaged))
  merged.blogAuthorsManaged = Boolean(remoteVal.blogAuthorsManaged)
  return merged
}

export function getActiveSocialLinks(settings = {}) {
  const hasManaged = Boolean(settings.socialLinksManaged)
  const hasListField =
    Array.isArray(settings.socialLinks) ||
    (settings.socialLinks && typeof settings.socialLinks === 'object')

  if (hasManaged || hasListField) {
    return normalizeSocialLinks(settings.socialLinks).filter(
      (x) => x.enabled === true && String(x.url || '').trim() !== '',
    )
  }

  // Legacy fallback ONLY for older RTDB documents that never had socialLinks
  const fallback = []
  if (String(settings.zaloUrl || '').trim()) {
    fallback.push({
      id: 'legacy-zalo',
      platform: 'zalo',
      label: 'Zalo',
      handle: settings.hotline || '',
      url: settings.zaloUrl,
      enabled: true,
    })
  }
  if (String(settings.facebookUrl || '').trim()) {
    fallback.push({
      id: 'legacy-fb',
      platform: 'facebook',
      label: 'Facebook',
      handle: settings.brandName || '',
      url: settings.facebookUrl,
      enabled: true,
    })
  }
  if (String(settings.instagramUrl || '').trim()) {
    fallback.push({
      id: 'legacy-ig',
      platform: 'instagram',
      label: 'Instagram',
      handle: '',
      url: settings.instagramUrl,
      enabled: true,
    })
  }
  if (String(settings.youtubeUrl || '').trim()) {
    fallback.push({
      id: 'legacy-yt',
      platform: 'youtube',
      label: 'YouTube',
      handle: '',
      url: settings.youtubeUrl,
      enabled: true,
    })
  }
  return fallback
}

export function extractEmbedSrc(raw = '') {
  const val = String(raw || '').trim()
  if (!val) return ''
  const iframeMatch = val.match(/src\s*=\s*["']([^"']+)["']/i)
  if (iframeMatch?.[1]) return iframeMatch[1].trim()
  return val
}

export function resolveGoogleMapEmbedUrl(settings = {}) {
  const explicit = extractEmbedSrc(settings.mapEmbedUrl)
  if (/^https?:\/\//i.test(explicit)) return explicit

  const mapLink = String(settings.mapLink || '').trim()
  if (/google\.[^/]+\/maps\/embed/i.test(mapLink)) return mapLink

  // Exact Google Business Profile CID (e.g. 0x0:0xb2be10f90f90c4e1) -> pins exact studio location!
  const cidHexMatch = mapLink.match(/0x[0-9a-f]+:0x([0-9a-f]+)/i)
  if (cidHexMatch?.[1]) {
    try {
      const cidDec = BigInt(`0x${cidHexMatch[1]}`).toString()
      return `https://maps.google.com/maps?cid=${cidDec}&z=16&output=embed`
    } catch {
      // fallback below
    }
  }

  // Extract @lat,lng from a normal Google Maps URL
  const coordMatch = mapLink.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/)
  if (coordMatch) {
    return `https://maps.google.com/maps?q=${coordMatch[1]},${coordMatch[2]}&z=16&output=embed`
  }

  // Extract ?q=... from Google Maps link
  const qMatch = mapLink.match(/[?&]q=([^&]+)/i)
  if (qMatch?.[1]) {
    return `https://maps.google.com/maps?q=${qMatch[1]}&z=15&output=embed`
  }

  // Extract /place/Name/ from Google Maps link
  const placeMatch = mapLink.match(/\/maps\/place\/([^/@?]+)/i)
  if (placeMatch?.[1]) {
    return `https://maps.google.com/maps?q=${placeMatch[1]}&z=15&output=embed`
  }

  if (settings.address) {
    return `https://maps.google.com/maps?q=${encodeURIComponent(settings.address)}&z=14&output=embed`
  }
  return ''
}

export const DEFAULT_SITE_SETTINGS = {
  brandName: 'PH47 DESIGN',
  brandShort: 'PH47',
  tagline: 'Tư vấn thiết kế kiến trúc, nội thất và nhà ở tại Tuy Hòa, Phú Yên, Đắk Lắk và toàn quốc',
  seoTitle: 'Tư vấn thiết kế kiến trúc, nội thất nhà ở | PH47 DESIGN',
  seoDescription:
    'PH47 DESIGN chuyên tư vấn thiết kế kiến trúc, nội thất và nhà ở tại Tuy Hòa, Phú Yên, Đắk Lắk và toàn quốc. Tối ưu công năng, thẩm mỹ và chi phí.',
  siteOrigin: '',
  hotline: '0702 777 857',
  hotlineRaw: '0702777857',
  zaloUrl: 'https://zalo.me/0702777857',
  email: 'contact@ph47design.vn',
  address: '163 Nguyễn Huệ, Tuy Hòa, tỉnh Đắk Lắk (khu vực TP. Tuy Hòa, tỉnh Phú Yên cũ)',
  serviceArea: 'Tuy Hòa, Phú Yên, Đắk Lắk và các tỉnh thành toàn quốc',
  workingHours: 'Thứ 2 đến Thứ 7: 08:00 đến 18:00',
  mapLink:
    'https://www.google.com/maps/place/PH47+DESIGN/data=!4m2!3m1!1s0x0:0xb2be10f90f90c4e1?sa=X&ved=1t:2428&hl=vi&ictx=111',
  mapEmbedUrl: '',
  showFooterMap: true,
  facebookUrl: '',
  instagramUrl: '',
  youtubeUrl: '',
  socialLinksManaged: true,
  socialLinks: [
    {
      id: 'soc-zalo',
      platform: 'zalo',
      label: 'Zalo Tư vấn nhanh',
      handle: '0702 777 857',
      url: 'https://zalo.me/0702777857',
      enabled: true,
    },
  ],
  heroEyebrow: 'TƯ VẤN THIẾT KẾ KIẾN TRÚC, NỘI THẤT & NHÀ Ở | PHÚ YÊN, TUY HÒA, ĐẮK LẮK & TOÀN QUỐC',
  heroTitle: 'Tư vấn thiết kế kiến trúc, nội thất nhà ở tại Tuy Hòa, Phú Yên, Đắk Lắk và toàn quốc.',
  heroSubtitle:
    'PH47 DESIGN tư vấn thiết kế kiến trúc, nội thất nhà ở và thi công trọn gói chuẩn tỷ lệ, tối ưu thông gió chiếu sáng tự nhiên và kiểm soát chặt dự toán.',
  heroImage: '/images/project-modern-kitchen-living.webp',
  heroImageAlt: 'Không gian phòng khách bếp hiện đại tông xám kem do PH47 DESIGN thiết kế',
  defaultShareImage: '/images/og-default.webp',
  defaultShareImageAlt: 'PH47 DESIGN | Tư vấn thiết kế kiến trúc, nội thất và nhà ở',
  logoUrl: '/images/ph47-logo.svg',
  logoLightUrl: '/images/ph47-logo-light.svg',
  logoAlt: 'PH47 DESIGN — Kiến trúc & Nội thất',
  faviconUrl: '',
  designPricingRange: '100.000 đến 200.000 đ / m²',
  pricingConfig: DEFAULT_PRICING_CONFIG,
  pageContent: DEFAULT_PAGE_CONTENT_BY_LANG,
  designPackages: DEFAULT_PRICING_CONFIG.packages,
  themeId: DEFAULT_THEME_ID,
  fontPreset: DEFAULT_FONT_PRESET_ID,
  customAccent: '',
  zaloBot: DEFAULT_ZALO_BOT_CONFIG,
  blogAuthorsManaged: false,
  blogAuthors: DEFAULT_BLOG_AUTHORS,
  stats: [
    { value: '120+', label: 'Công trình thiết kế & thi công' },
    { value: '08+', label: 'Năm kinh nghiệm kiến trúc' },
    { value: '100%', label: 'Bản vẽ 3D khớp thực tế thi công' },
    { value: '24/7', label: 'Đồng hành giám sát tác giả' },
  ],
}

export const DEFAULT_FAVICON_FALLBACK = '/favicon-192x192.png'

/**
 * Resolves brand logo URL for light or dark background surfaces with clean default fallbacks.
 */
export function resolveBrandLogoUrl(settings = {}, light = false) {
  if (light) {
    return (
      String(settings?.logoLightUrl || '').trim() ||
      String(settings?.logoUrl || '').trim() ||
      DEFAULT_SITE_SETTINGS.logoLightUrl
    )
  }
  return String(settings?.logoUrl || '').trim() || DEFAULT_SITE_SETTINGS.logoUrl
}

/**
 * Resolves a crisp square PNG preview URL for the site favicon (falls back to built-in PNG).
 */
export function resolveFaviconPreviewUrl(settings = {}, size = 96) {
  const raw = String(settings?.faviconUrl || '').trim()
  if (!raw) {
    return size <= 48 ? '/favicon-48x48.png' : size <= 96 ? '/favicon-96x96.png' : '/favicon-192x192.png'
  }
  if (raw.includes('res.cloudinary.com')) {
    return buildCloudinaryPngFaviconUrl(raw, size)
  }
  return raw
}

/**
 * Resolves the Organization.logo URL for JSON-LD structured data (Google recommends >= 112x112 PNG/JPG/WebP).
 */
export function resolveOrganizationLogoUrl(settings = {}, origin = '') {
  const base = String(origin || '').replace(/\/+$/, '')
  const makeAbs = (u) => {
    if (!u) return ''
    if (/^https?:\/\//i.test(u)) return u
    return base ? (u.startsWith('/') ? `${base}${u}` : `${base}/${u}`) : u
  }
  const customLogo = String(settings?.logoUrl || '').trim()
  if (customLogo && customLogo !== DEFAULT_SITE_SETTINGS.logoUrl && !/\.svg(\?.*)?$/i.test(customLogo)) {
    return makeAbs(customLogo)
  }
  // Default /favicon-512x512.png is dynamically served by Worker (uses custom favicon if set, or built-in 512x512 PNG)
  return makeAbs('/favicon-512x512.png')
}
