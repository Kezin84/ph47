export const FIREBASE_RTDB_URL =
  'https://ph47-a39c8-default-rtdb.asia-southeast1.firebasedatabase.app'

export const SOCIAL_PLATFORM_OPTIONS = [
  { value: 'zalo', label: 'Zalo', color: '#0068FF', short: 'ZL' },
  { value: 'facebook', label: 'Facebook', color: '#1877F2', short: 'FB' },
  { value: 'messenger', label: 'Messenger', color: '#0084FF', short: 'MS' },
  { value: 'instagram', label: 'Instagram', color: '#C13584', short: 'IG' },
  { value: 'tiktok', label: 'TikTok', color: '#111111', short: 'TT' },
  { value: 'youtube', label: 'YouTube', color: '#E02F2F', short: 'YT' },
  { value: 'pinterest', label: 'Pinterest', color: '#BD081C', short: 'PI' },
  { value: 'behance', label: 'Behance', color: '#1769FF', short: 'BE' },
  { value: 'threads', label: 'Threads', color: '#182538', short: 'TH' },
  { value: 'linkedin', label: 'LinkedIn', color: '#0A66C2', short: 'IN' },
  { value: 'website', label: 'Website / Portfolio', color: '#7A5C43', short: 'WB' },
  { value: 'other', label: 'Nền tảng khác', color: '#6E5846', short: 'LK' },
]

export function getActiveSocialLinks(settings = {}) {
  const list = Array.isArray(settings.socialLinks) ? settings.socialLinks : []
  const cleaned = list.filter((x) => x && x.enabled !== false && String(x.url || '').trim())
  if (cleaned.length) return cleaned

  // Legacy fallback if older RTDB settings only saved individual fields
  const fallback = []
  if (settings.zaloUrl) {
    fallback.push({
      id: 'legacy-zalo',
      platform: 'zalo',
      label: 'Zalo',
      handle: settings.hotline || '',
      url: settings.zaloUrl,
      enabled: true,
    })
  }
  if (settings.facebookUrl) {
    fallback.push({
      id: 'legacy-fb',
      platform: 'facebook',
      label: 'Facebook',
      handle: settings.brandName || '',
      url: settings.facebookUrl,
      enabled: true,
    })
  }
  if (settings.instagramUrl) {
    fallback.push({
      id: 'legacy-ig',
      platform: 'instagram',
      label: 'Instagram',
      handle: '',
      url: settings.instagramUrl,
      enabled: true,
    })
  }
  if (settings.youtubeUrl) {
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
  brandName: 'PH_47 DESIGN',
  brandShort: 'PH_47',
  tagline: 'Kiến trúc Đương đại & Nội thất May đo',
  seoTitle: 'PH_47 DESIGN — Thiết Kế Kiến Trúc, Nội Thất & Sản Phẩm May Đo',
  seoDescription:
    'PH_47 DESIGN chuyên thiết kế kiến trúc biệt thự, nhà phố, thi công nội thất cao cấp và chế tác sản phẩm nội thất may đo tông màu xám – đà – kem tinh tế.',
  siteOrigin: '',
  hotline: '0702 777 857',
  hotlineRaw: '0702777857',
  zaloUrl: 'https://zalo.me/0702777857',
  email: 'contact@ph47design.vn',
  address: 'Studio PH_47 DESIGN — Tư vấn & Thi công Kiến trúc Toàn quốc',
  serviceArea: 'TP.HCM, Phú Yên, Đà Nẵng, Hà Nội & các tỉnh thành toàn quốc',
  workingHours: 'Thứ 2 – Thứ 7: 08:00 – 18:00',
  mapLink:
    'https://www.google.com/maps/place/PH47+DESIGN/data=!4m2!3m1!1s0x0:0xb2be10f90f90c4e1?sa=X&ved=1t:2428&hl=vi&ictx=111',
  mapEmbedUrl: '',
  facebookUrl: 'https://facebook.com',
  instagramUrl: 'https://instagram.com',
  youtubeUrl: '',
  socialLinks: [
    {
      id: 'soc-zalo',
      platform: 'zalo',
      label: 'Zalo Tư vấn nhanh',
      handle: '0702 777 857',
      url: 'https://zalo.me/0702777857',
      enabled: true,
    },
    {
      id: 'soc-facebook',
      platform: 'facebook',
      label: 'Facebook Fanpage',
      handle: 'PH_47 DESIGN',
      url: 'https://facebook.com',
      enabled: true,
    },
    {
      id: 'soc-instagram',
      platform: 'instagram',
      label: 'Instagram Portfolio',
      handle: '@ph47design',
      url: 'https://instagram.com',
      enabled: true,
    },
    {
      id: 'soc-pinterest',
      platform: 'pinterest',
      label: 'Pinterest Moodboard',
      handle: 'PH_47 DESIGN',
      url: 'https://pinterest.com',
      enabled: true,
    },
  ],
  heroEyebrow: 'STUDIO KIẾN TRÚC & NỘI THẤT MAY ĐO',
  heroTitle: 'Kiến tạo không gian sống chuẩn mực, tĩnh tại và trường tồn.',
  heroSubtitle:
    'Sự giao thoa giữa tỷ lệ kiến trúc mạch lạc, bảng màu xám – đà – kem ấm áp và kỹ nghệ hoàn thiện nội thất may đo đến từng milimet.',
  heroImage: '/images/project-modern-kitchen-living.webp',
  heroImageAlt: 'Không gian phòng khách bếp hiện đại tông xám kem do PH_47 DESIGN thiết kế',
  defaultShareImage: '/images/og-default.webp',
  logoUrl: '/images/ph47-logo.svg',
  logoLightUrl: '/images/ph47-logo-light.svg',
  designPricingRange: '100.000 – 200.000 ₫ / m²',
  designPackages: [
    {
      id: 'pkg-basic',
      code: '01',
      name: 'Kiến trúc Cơ bản',
      priceLabel: '100.000 – 120.000 ₫ / m²',
      minRate: 100000,
      maxRate: 120000,
      recommended: false,
      suitableFor: 'Nhà vườn 1 tầng, nhà phố hiện đại tinh giản',
      features: [
        'Khảo sát & tối ưu mặt bằng công năng theo khu đất',
        'Phối cảnh 3D mặt tiền ngoại thất chuẩn tỷ lệ',
        'Hồ sơ kỹ thuật Kiến trúc – Kết cấu – Điện nước (MEP)',
        'Hỗ trợ trọn bộ bản vẽ xin phép xây dựng',
      ],
    },
    {
      id: 'pkg-standard',
      code: '02',
      name: 'Kiến trúc & Nội thất Đồng bộ',
      priceLabel: '140.000 – 160.000 ₫ / m²',
      minRate: 140000,
      maxRate: 160000,
      recommended: true,
      suitableFor: 'Nhà phố 2–3 tầng, nhà vườn nhiệt đới, café sân vườn',
      features: [
        'Đầy đủ hồ sơ kỹ thuật Kiến trúc – Kết cấu – MEP',
        'Phối cảnh 3D Nội thất đồng bộ bảng màu xám – đà – kem',
        'Bảng chỉ định vật liệu thật & khái toán chi phí thi công',
        'Giám sát tác giả các mốc quan trọng tại công trình',
      ],
    },
    {
      id: 'pkg-signature',
      code: '03',
      name: 'Biệt thự & Công trình Độc bản',
      priceLabel: '170.000 – 200.000 ₫ / m²',
      minRate: 170000,
      maxRate: 200000,
      recommended: false,
      suitableFor: 'Biệt thự tân cổ điển, sân vườn hồ Koi, tổ hợp F&B',
      features: [
        'Thiết kế tổng thể Kiến trúc, Nội thất & Cảnh quan sân vườn',
        'Phối cảnh 3D ánh sáng Ngày & Đêm chuyên sâu',
        'Chi tiết phào chỉ, đồ gỗ may đo & hồ sơ hoàn thiện cao cấp',
        'Kiến trúc sư chủ trì đồng hành xuyên suốt đến bàn giao',
      ],
    },
  ],
  stats: [
    { value: '120+', label: 'Công trình thiết kế & thi công' },
    { value: '08+', label: 'Năm kinh nghiệm kiến trúc' },
    { value: '100%', label: 'Bản vẽ 3D khớp thực tế thi công' },
    { value: '24/7', label: 'Đồng hành giám sát tác giả' },
  ],
}
