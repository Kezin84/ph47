import { DEFAULT_PRICING_CONFIG, DEFAULT_PAGE_CONTENT_BY_LANG } from './i18n.js'
import { DEFAULT_THEME_ID, DEFAULT_FONT_PRESET_ID } from './themes.js'
import { DEFAULT_ZALO_BOT_CONFIG, normalizeZaloBotConfig } from './zaloBot.js'
import { buildCloudinaryPngFaviconUrl } from './cloudinarySign.js'
import { DEFAULT_HERO_IMAGE_FOCAL, normalizeImageFocal } from './imageFraming.js'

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

export const DEFAULT_BLOG_SIDEBAR_CONFIG = {
  enabled: true,
  showFeatured: true,
  featuredTitle: 'Bài viết nổi bật',
  featuredMode: 'auto', // 'auto' (pinned first, then newest) | 'manual'
  featuredPostIds: [],
  featuredMaxCount: 5,
  showShowcase: true,
  showcaseTitle: 'Dịch vụ & Dự án nổi bật',
  showcaseMaxCount: 5,
  showcaseCtaText: 'Nhận tư vấn thiết kế',
  showcaseCtaSub: 'Khái toán chi phí & phương án sơ bộ miễn phí',
  showCategories: true,
  categoriesTitle: 'Chuyên mục Blog',
  categoriesMode: 'auto', // 'auto' (all non-empty categories) | 'manual'
  categorySlugs: [],
  categoryLabels: {},
  showMiniToc: true,
  miniTocTitle: 'Trong bài viết này',
  showStickyCta: true,
  stickyCtaTitle: 'Cần tư vấn & báo giá thiết kế?',
  stickyCtaDesc: 'Khái toán chi phí & phương án sơ bộ miễn phí cùng KTS PH47 DESIGN',
  stickyCtaBtnText: 'Nhận tư vấn thiết kế',
  stickyCtaBtnUrl: '',
  stickyCtaSecondaryText: 'Xem bảng giá tham khảo',
  stickyCtaSecondaryUrl: '/bang-gia',
}

function toBoolFlag(val, fallback = true) {
  if (val === undefined || val === null || val === '') return fallback
  if (typeof val === 'boolean') return val
  const s = String(val).trim().toLowerCase()
  if (s === 'false' || s === '0' || s === 'no' || s === 'off') return false
  if (s === 'true' || s === '1' || s === 'yes' || s === 'on') return true
  return fallback
}

export function normalizeIdList(raw) {
  let list = raw
  if (typeof raw === 'string' && raw.trim()) {
    try {
      list = JSON.parse(raw)
    } catch {
      list = raw.split(',').map((x) => x.trim())
    }
  } else if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    list = Object.values(raw)
  }
  if (!Array.isArray(list)) return []
  const seen = new Set()
  const clean = []
  for (const item of list) {
    const id = String(item || '').trim()
    if (!id || seen.has(id)) continue
    seen.add(id)
    clean.push(id)
  }
  return clean
}

export function normalizeSlugLabelMap(raw) {
  let obj = raw
  if (typeof raw === 'string' && raw.trim()) {
    try {
      obj = JSON.parse(raw)
    } catch {
      obj = {}
    }
  }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return {}
  const clean = {}
  for (const [k, v] of Object.entries(obj)) {
    const key = String(k || '').trim()
    const val = String(v ?? '').trim()
    if (!key || /[.$#[\]/]/.test(key) || !val) continue
    clean[key] = val
  }
  return clean
}

export function normalizeSidebarFeaturedMode(val) {
  const s = String(val || '').trim().toLowerCase()
  if (s === 'auto' || s === 'manual' || s === 'hidden') return s
  return 'global'
}

export function normalizeSidebarBlockMode(val) {
  const s = String(val || '').trim().toLowerCase()
  if (s === 'custom' || s === 'hidden') return s
  return 'global'
}

export function normalizePostSidebarOverride(post = {}) {
  const raw =
    post?.Sidebar_Override && typeof post.Sidebar_Override === 'object' ? post.Sidebar_Override : {}

  const layoutRaw = String(raw.layout || '').trim().toLowerCase()
  const layout = layoutRaw === 'show' || layoutRaw === 'hide' ? layoutRaw : 'global'

  // Backward-compatible fallback from legacy Sidebar_Featured_* fields
  const rawFeat = raw.featured && typeof raw.featured === 'object' ? raw.featured : {}
  const legacyFeatMode = normalizeSidebarFeaturedMode(post?.Sidebar_Featured_Mode)
  let featMode = normalizeSidebarBlockMode(rawFeat.mode)
  let featSource = String(rawFeat.source || '').trim().toLowerCase() === 'manual' ? 'manual' : 'auto'
  let featTitle = String(rawFeat.title || '').trim()
  let featPostIds = normalizeIdList(rawFeat.postIds)
  if (!rawFeat.mode && legacyFeatMode !== 'global') {
    if (legacyFeatMode === 'hidden') {
      featMode = 'hidden'
    } else {
      featMode = 'custom'
      featSource = legacyFeatMode === 'manual' ? 'manual' : 'auto'
      featTitle = featTitle || String(post?.Sidebar_Featured_Title || '').trim()
      if (!featPostIds.length) featPostIds = normalizeIdList(post?.Sidebar_Featured_Ids)
    }
  }
  const rawFeatMax = Number(rawFeat.maxCount)
  const featMaxCount =
    Number.isFinite(rawFeatMax) && rawFeatMax >= 1 && rawFeatMax <= 10 ? Math.round(rawFeatMax) : 0

  const rawShow = raw.showcase && typeof raw.showcase === 'object' ? raw.showcase : {}
  const showMode = normalizeSidebarBlockMode(rawShow.mode)
  const showSource =
    String(rawShow.source || '').trim().toLowerCase() === 'manual' ? 'manual' : 'auto'
  const rawShowMax = Number(rawShow.maxCount)
  const showMaxCount =
    Number.isFinite(rawShowMax) && rawShowMax >= 1 && rawShowMax <= 10 ? Math.round(rawShowMax) : 0

  const rawCat = raw.categories && typeof raw.categories === 'object' ? raw.categories : {}
  const rawToc = raw.miniToc && typeof raw.miniToc === 'object' ? raw.miniToc : {}
  const rawCta = raw.stickyCta && typeof raw.stickyCta === 'object' ? raw.stickyCta : {}

  return {
    layout,
    featured: {
      mode: featMode,
      title: featTitle,
      source: featSource,
      maxCount: featMaxCount,
      postIds: featPostIds,
    },
    showcase: {
      mode: showMode,
      title: String(rawShow.title || '').trim(),
      source: showSource,
      maxCount: showMaxCount,
      itemKeys: normalizeIdList(rawShow.itemKeys),
      ctaText: String(rawShow.ctaText || '').trim(),
      ctaSub: String(rawShow.ctaSub || '').trim(),
    },
    categories: {
      mode: normalizeSidebarBlockMode(rawCat.mode),
      title: String(rawCat.title || '').trim(),
      source: String(rawCat.source || '').trim().toLowerCase() === 'manual' ? 'manual' : 'auto',
      categorySlugs: normalizeIdList(rawCat.categorySlugs),
      customLabels: normalizeSlugLabelMap(rawCat.customLabels),
    },
    miniToc: {
      mode: normalizeSidebarBlockMode(rawToc.mode),
      title: String(rawToc.title || '').trim(),
    },
    stickyCta: {
      mode: normalizeSidebarBlockMode(rawCta.mode),
      title: String(rawCta.title || '').trim(),
      desc: String(rawCta.desc || '').trim(),
      btnText: String(rawCta.btnText || '').trim(),
      btnUrl: String(rawCta.btnUrl || '').trim(),
      secondaryText: String(rawCta.secondaryText || '').trim(),
      secondaryUrl: String(rawCta.secondaryUrl || '').trim(),
    },
  }
}

export function compactPostSidebarOverride(rawOverride = {}) {
  const norm = normalizePostSidebarOverride({ Sidebar_Override: rawOverride })
  const out = {}
  if (norm.layout !== 'global') out.layout = norm.layout
  if (norm.featured.mode !== 'global') {
    out.featured =
      norm.featured.mode === 'hidden'
        ? { mode: 'hidden' }
        : {
            mode: 'custom',
            ...(norm.featured.title ? { title: norm.featured.title } : {}),
            source: norm.featured.source,
            ...(norm.featured.maxCount ? { maxCount: norm.featured.maxCount } : {}),
            ...(norm.featured.source === 'manual' && norm.featured.postIds.length
              ? { postIds: norm.featured.postIds }
              : {}),
          }
  }
  if (norm.showcase.mode !== 'global') {
    out.showcase =
      norm.showcase.mode === 'hidden'
        ? { mode: 'hidden' }
        : {
            mode: 'custom',
            ...(norm.showcase.title ? { title: norm.showcase.title } : {}),
            source: norm.showcase.source,
            ...(norm.showcase.maxCount ? { maxCount: norm.showcase.maxCount } : {}),
            ...(norm.showcase.source === 'manual' && norm.showcase.itemKeys.length
              ? { itemKeys: norm.showcase.itemKeys }
              : {}),
            ...(norm.showcase.ctaText ? { ctaText: norm.showcase.ctaText } : {}),
            ...(norm.showcase.ctaSub ? { ctaSub: norm.showcase.ctaSub } : {}),
          }
  }
  if (norm.categories.mode !== 'global') {
    const hasCustomCatLabels = Object.keys(norm.categories.customLabels).length > 0
    out.categories =
      norm.categories.mode === 'hidden'
        ? { mode: 'hidden' }
        : {
            mode: 'custom',
            ...(norm.categories.title ? { title: norm.categories.title } : {}),
            ...(norm.categories.source === 'manual'
              ? { source: 'manual', categorySlugs: norm.categories.categorySlugs }
              : {}),
            ...(hasCustomCatLabels ? { customLabels: norm.categories.customLabels } : {}),
          }
  }
  if (norm.miniToc.mode !== 'global') {
    out.miniToc =
      norm.miniToc.mode === 'hidden'
        ? { mode: 'hidden' }
        : {
            mode: 'custom',
            ...(norm.miniToc.title ? { title: norm.miniToc.title } : {}),
          }
  }
  if (norm.stickyCta.mode !== 'global') {
    out.stickyCta =
      norm.stickyCta.mode === 'hidden'
        ? { mode: 'hidden' }
        : {
            mode: 'custom',
            ...(norm.stickyCta.title ? { title: norm.stickyCta.title } : {}),
            ...(norm.stickyCta.desc ? { desc: norm.stickyCta.desc } : {}),
            ...(norm.stickyCta.btnText ? { btnText: norm.stickyCta.btnText } : {}),
            ...(norm.stickyCta.btnUrl ? { btnUrl: norm.stickyCta.btnUrl } : {}),
            ...(norm.stickyCta.secondaryText ? { secondaryText: norm.stickyCta.secondaryText } : {}),
            ...(norm.stickyCta.secondaryUrl ? { secondaryUrl: norm.stickyCta.secondaryUrl } : {}),
          }
  }
  return out
}

export function normalizeBlogSidebarConfig(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {}
  const modeRaw = String(src.featuredMode || '').trim().toLowerCase()
  const featuredMode = modeRaw === 'manual' ? 'manual' : 'auto'
  const rawMax = Number(src.featuredMaxCount)
  const featuredMaxCount =
    Number.isFinite(rawMax) && rawMax >= 1 && rawMax <= 10 ? Math.round(rawMax) : 5
  const rawShowMax = Number(src.showcaseMaxCount)
  const showcaseMaxCount =
    Number.isFinite(rawShowMax) && rawShowMax >= 2 && rawShowMax <= 10 ? Math.round(rawShowMax) : 5

  return {
    enabled: toBoolFlag(src.enabled, true),
    showFeatured: toBoolFlag(src.showFeatured, true),
    featuredTitle: String(src.featuredTitle || '').trim() || DEFAULT_BLOG_SIDEBAR_CONFIG.featuredTitle,
    featuredMode,
    featuredPostIds: normalizeIdList(src.featuredPostIds),
    featuredMaxCount,
    showShowcase: toBoolFlag(src.showShowcase, true),
    showcaseTitle: String(src.showcaseTitle || '').trim() || DEFAULT_BLOG_SIDEBAR_CONFIG.showcaseTitle,
    showcaseMaxCount,
    showcaseCtaText:
      String(src.showcaseCtaText || '').trim() || DEFAULT_BLOG_SIDEBAR_CONFIG.showcaseCtaText,
    showcaseCtaSub:
      String(src.showcaseCtaSub || '').trim() || DEFAULT_BLOG_SIDEBAR_CONFIG.showcaseCtaSub,
    showCategories: toBoolFlag(src.showCategories, true),
    categoriesTitle:
      String(src.categoriesTitle || '').trim() || DEFAULT_BLOG_SIDEBAR_CONFIG.categoriesTitle,
    categoriesMode:
      String(src.categoriesMode || '').trim().toLowerCase() === 'manual' ? 'manual' : 'auto',
    categorySlugs: normalizeIdList(src.categorySlugs),
    categoryLabels: normalizeSlugLabelMap(src.categoryLabels),
    showMiniToc: toBoolFlag(src.showMiniToc, true),
    miniTocTitle: String(src.miniTocTitle || '').trim() || DEFAULT_BLOG_SIDEBAR_CONFIG.miniTocTitle,
    showStickyCta: toBoolFlag(src.showStickyCta, true),
    stickyCtaTitle:
      String(src.stickyCtaTitle || '').trim() || DEFAULT_BLOG_SIDEBAR_CONFIG.stickyCtaTitle,
    stickyCtaDesc:
      String(src.stickyCtaDesc || '').trim() || DEFAULT_BLOG_SIDEBAR_CONFIG.stickyCtaDesc,
    stickyCtaBtnText:
      String(src.stickyCtaBtnText || '').trim() || DEFAULT_BLOG_SIDEBAR_CONFIG.stickyCtaBtnText,
    stickyCtaBtnUrl: String(src.stickyCtaBtnUrl || '').trim(),
    stickyCtaSecondaryText:
      src.stickyCtaSecondaryText !== undefined
        ? String(src.stickyCtaSecondaryText || '').trim()
        : DEFAULT_BLOG_SIDEBAR_CONFIG.stickyCtaSecondaryText,
    stickyCtaSecondaryUrl:
      src.stickyCtaSecondaryUrl !== undefined
        ? String(src.stickyCtaSecondaryUrl || '').trim()
        : DEFAULT_BLOG_SIDEBAR_CONFIG.stickyCtaSecondaryUrl,
  }
}

export const DEFAULT_BLOG_AUTHORS = [
  {
    id: 'author-kts-phuong',
    name: 'KTS. Nguyễn Võ Đình Phương',
    role: 'Founder & CEO — Kiến trúc sư Chủ trì tại PH47 DESIGN',
    bio: 'Hơn 8 năm kinh nghiệm tư vấn thiết kế và chủ trì thi công kiến trúc, nội thất nhà ở, biệt thự và nhà phố tại Tuy Hòa, Phú Yên, Đắk Lắk và toàn quốc.',
    avatar: '/images/team/founder-ceo.jpg',
    avatarAlt: 'KTS. Nguyễn Võ Đình Phương — Founder & CEO PH47 DESIGN',
    profileUrl: '',
    isDefault: true,
  },
]

export function normalizeBlogAuthors(raw, managed = false) {
  if (!managed) {
    return DEFAULT_BLOG_AUTHORS.map((a) => ({ ...a }))
  }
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

export function normalizeArrayField(raw) {
  if (!raw) return []
  if (Array.isArray(raw)) return raw.filter((x) => x && typeof x === 'object')
  if (typeof raw === 'object') {
    return Object.values(raw).filter((x) => x && typeof x === 'object')
  }
  return []
}

export const TESTIMONIAL_CONTACT_TYPES = [
  { value: '', label: 'Không gắn liên hệ', placeholder: '' },
  { value: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/...' },
  { value: 'zalo', label: 'Zalo', placeholder: 'https://zalo.me/09xxxxxxxx hoặc SĐT' },
  { value: 'phone', label: 'Điện thoại (Gọi trực tiếp)', placeholder: '0912 345 678' },
  { value: 'google', label: 'Đánh giá Google Maps', placeholder: 'https://maps.google.com/...' },
  { value: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@...' },
  { value: 'website', label: 'Fanpage / Website', placeholder: 'https://...' },
]

export const DEFAULT_TESTIMONIALS = [
  {
    id: 'testi-sample-1',
    clientName: 'Anh Minh Tuấn',
    location: 'Phường 7, Tuy Hòa',
    projectType: 'Nhà phố 3 tầng · 275 m²',
    sourceLabel: 'Đã bàn giao · Tuy Hòa',
    quote:
      'Ấn tượng nhất là bản vẽ mặt bằng giải quyết triệt để nắng hướng Tây và thông gió cầu thang. Khi ra thực tế tỷ lệ mặt tiền bo cong và tông màu kem đá giống phối cảnh 3D, dự toán sát nên gia đình chủ động hoàn toàn tài chính.',
    rating: 5,
    avatarUrl: '',
    photoUrl:
      'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818065/ph47/projects/phoi-canh-06.jpg',
    photoAlt: 'Nhà phố 3 tầng bo cong tông kem đá do PH47 DESIGN thiết kế',
    videoUrl: '',
    projectSlug: 'nha-pho-3-tang-bo-cong-duong-dai-kem-da',
    contactType: 'google',
    contactLabel: 'Xem đánh giá trên Google Maps',
    contactValue:
      'https://www.google.com/maps/place/PH47+DESIGN/data=!4m2!3m1!1s0x0:0xb2be10f90f90c4e1?sa=X&ved=1t:2428&hl=vi&ictx=111',
    showConsultCta: true,
    enabled: true,
  },
  {
    id: 'testi-sample-2',
    clientName: 'Gia đình chú Hùng',
    location: 'Tuy Hòa, Đắk Lắk',
    projectType: 'Biệt thự nhà vườn 1 tầng · 320 m²',
    sourceLabel: 'Chủ nhà đã nhận bàn giao',
    quote:
      'KTS xuống tận khu đất đo nắng gió rồi mới lên phương án mái ngói và giàn nhà xe khung gỗ. Hồ sơ kỹ thuật chi tiết từng vị trí điện nước nên thợ địa phương đọc phát hiểu ngay, không phải đập sửa tốn kém.',
    rating: 5,
    avatarUrl: '',
    photoUrl:
      'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818071/ph47/projects/phoi-canh-15.jpg',
    photoAlt: 'Biệt thự nhà vườn 1 tầng mái ngói khung gỗ PH47 DESIGN',
    videoUrl: '',
    projectSlug: 'biet-thu-nha-vuon-1-tang-mai-ngoi-khung-go',
    contactType: '',
    contactLabel: '',
    contactValue: '',
    showConsultCta: true,
    enabled: true,
  },
  {
    id: 'testi-sample-3',
    clientName: 'Chị Thảo Vy',
    location: 'Nam Trung Bộ',
    projectType: 'Café Sân vườn Hồ Koi · 850 m²',
    sourceLabel: 'Chủ đầu tư F&B',
    quote:
      'Tụi mình cần một không gian café mái ngói đá chẻ mát cả ban ngày lẫn lên đèn đẹp buổi tối để giữ khách ngồi lâu. PH47 làm rất kỹ kịch bản ánh sáng và cảnh quan hồ Koi, khai trương xong khách khen góc nào chụp hình cũng đẹp.',
    rating: 5,
    avatarUrl: '',
    photoUrl:
      'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818132/ph47/projects/phoi-canh-29.jpg',
    photoAlt: 'Quán Café sân vườn hồ cá Koi PH47 DESIGN',
    videoUrl: '',
    projectSlug: 'khu-cafe-san-vuon-ho-ca-koi-kien-truc-da',
    contactType: '',
    contactLabel: '',
    contactValue: '',
    showConsultCta: true,
    enabled: true,
  },
]

export const DEFAULT_TEAM_MEMBERS = [
  {
    id: 'team-principal',
    name: 'KTS. Nguyễn Võ Đình Phương',
    role: 'Founder & CEO · Kiến trúc sư Chủ trì',
    experience: '8+ năm kinh nghiệm',
    license: 'Chủ trì Kiến trúc & Quy hoạch mặt bằng',
    education: 'Kiến trúc sư Quy hoạch & Nhà ở',
    projectsCount: '120+ công trình nhà ở & nội thất',
    quote:
      'Mỗi bản vẽ phải sống tốt với nắng gió miền Trung và đúng bài toán ngân sách của gia chủ trước khi đẹp trên phối cảnh 3D.',
    bio: 'Trực tiếp khảo sát hiện trạng khu đất, định hình tỷ lệ kiến trúc, giải pháp thông gió chiếu sáng tự nhiên và kiểm soát chặt chất lượng từ concept đến ngày bàn giao.',
    avatar: '/images/team/founder-ceo.jpg',
    avatarFocal: { posX: 50, posY: 22, zoom: 1 },
    profileUrl: '',
    enabled: true,
  },
  {
    id: 'team-interior',
    name: 'Bộ phận Thiết kế Nội thất & Vật liệu',
    role: 'Chủ trì Nội thất & Xưởng CNC',
    experience: 'Đồng bộ 3D – Thực tế',
    license: 'Tông Xám · Nâu đà · Kem chuẩn xưởng',
    education: 'Vật liệu hoàn thiện & Đồ gỗ CNC',
    projectsCount: 'Gia công trực tiếp theo bản vẽ',
    quote: '',
    bio: 'Phụ trách phối cảnh 3D nội thất, trình bảng mẫu đá – gỗ – ánh sáng thực tế và triển khai hồ sơ sản xuất CNC chuẩn milimet.',
    avatar: '/images/team/team-member-2.jpg',
    avatarFocal: { posX: 50, posY: 20, zoom: 1 },
    profileUrl: '',
    enabled: true,
  },
  {
    id: 'team-supervision',
    name: 'Bộ phận Kết cấu & Giám sát Tác giả',
    role: 'Kỹ sư Kết cấu · MEP · Dự toán',
    experience: 'Kiểm soát dự toán chặt',
    license: 'Bóc tách khối lượng & Giám sát công trường',
    education: 'Kỹ thuật Kết cấu & Hệ thống MEP',
    projectsCount: 'Đồng hành thi công toàn quốc',
    quote: '',
    bio: 'Triển khai trọn bộ hồ sơ kết cấu móng – khung – điện nước MEP thích ứng khí hậu miền Trung và đồng hành giải đáp trực tiếp cùng đội thợ tại công trường.',
    avatar: '/images/team/team-member-3.jpg',
    avatarFocal: { posX: 50, posY: 16, zoom: 1 },
    profileUrl: '',
    enabled: true,
  },
]

export function normalizeTeamMembers(raw, managed = false) {
  if (!managed) {
    return DEFAULT_TEAM_MEMBERS.map((x) => ({
      ...x,
      avatarFocal: x.avatarFocal ? { ...x.avatarFocal } : null,
    }))
  }
  const list = normalizeArrayField(raw)
  return list.map((m, idx) => ({
    id: String(m.id || `team-${idx + 1}`),
    name: String(m.name || '').trim(),
    role: String(m.role || '').trim(),
    experience: String(m.experience || '').trim(),
    license: String(m.license || '').trim(),
    education: String(m.education || '').trim(),
    projectsCount: String(m.projectsCount || '').trim(),
    quote: String(m.quote || '').trim(),
    bio: String(m.bio || '').trim(),
    avatar: String(m.avatar || '').trim(),
    avatarFocal: m.avatarFocal && typeof m.avatarFocal === 'object' ? m.avatarFocal : null,
    profileUrl: String(m.profileUrl || '').trim(),
    enabled: m.enabled !== false,
  }))
}

export const PAGE_BANNER_KEYS = [
  'projects',
  'products',
  'blog',
  'about',
  'contact',
  'fengshui',
  'compress',
]

export const DEFAULT_PAGE_BANNER_FOCAL = { posX: 50, posY: 45, zoom: 1, brightness: 0.76 }

export function normalizePageBanners(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {}
  const out = {}
  for (const key of PAGE_BANNER_KEYS) {
    const entry = src[key] && typeof src[key] === 'object' ? src[key] : {}
    const image = String(entry.image || '').trim()
    out[key] = {
      image,
      focal:
        entry.focal && typeof entry.focal === 'object'
          ? normalizeImageFocal(entry.focal, DEFAULT_PAGE_BANNER_FOCAL)
          : null,
    }
  }
  return out
}

export const DEFAULT_PARTNERS = [
  {
    id: 'partner-an-cuong',
    name: 'An Cường',
    category: 'Vật liệu gỗ & Nội thất',
    note: 'Ván MDF lõi xanh chống ẩm, Laminate & Acrylic đạt chuẩn E1 châu Âu.',
    logo: '/images/partners/an-cuong.svg',
    logoFocal: null,
    url: 'https://ancuong.com',
    enabled: true,
  },
  {
    id: 'partner-vicostone',
    name: 'Vicostone',
    category: 'Đá thạch anh nhân tạo',
    note: 'Đá bề mặt bếp, bàn đảo & ốp vách chống thấm ố, độ bền vượt thời gian.',
    logo: '/images/partners/vicostone.svg',
    logoFocal: null,
    url: 'https://vicostone.com',
    enabled: true,
  },
  {
    id: 'partner-xingfa',
    name: 'Xingfa Quảng Đông',
    category: 'Nhôm kính kiến trúc',
    note: 'Hệ cửa nhôm kính cách âm, kín khít và chịu gió bão khí hậu miền Trung.',
    logo: '/images/partners/xingfa.svg',
    logoFocal: null,
    url: '',
    enabled: true,
  },
  {
    id: 'partner-jotun',
    name: 'Jotun',
    category: 'Sơn ngoại thất & Nội thất',
    note: 'Hệ sơn phủ bền màu, kháng kiềm muối biển và chống thấm chuyên dụng.',
    logo: '/images/partners/jotun.svg',
    logoFocal: null,
    url: 'https://www.jotun.com/vn-vi',
    enabled: true,
  },
  {
    id: 'partner-hafele',
    name: 'Häfele',
    category: 'Phụ kiện nội thất Đức',
    note: 'Bản lề giảm chấn, ray trượt âm & thiết bị nhà bếp đồng bộ chuẩn Đức.',
    logo: '/images/partners/hafele.svg',
    logoFocal: null,
    url: 'https://www.hafele.com.vn',
    enabled: true,
  },
  {
    id: 'partner-toto',
    name: 'TOTO',
    category: 'Thiết bị vệ sinh',
    note: 'Thiết bị phòng tắm men sứ chống bám bẩn chuẩn Nhật cho nhà ở & biệt thự.',
    logo: '/images/partners/toto.svg',
    logoFocal: null,
    url: 'https://vn.toto.com',
    enabled: true,
  },
  {
    id: 'partner-panasonic',
    name: 'Panasonic',
    category: 'Thiết bị điện & Chiếu sáng',
    note: 'Hệ công tắc, ổ cắm, aptomat & chiếu sáng kiến trúc ổn định, an toàn.',
    logo: '/images/partners/panasonic.svg',
    logoFocal: null,
    url: 'https://www.panasonic.com/vn',
    enabled: true,
  },
  {
    id: 'partner-cnc-ph47',
    name: 'Xưởng CNC PH47',
    category: 'Gia công nội thất trực tiếp',
    note: 'Xưởng sản xuất trực tiếp tủ bếp, tủ áo & hệ vách đo ni đóng giày chuẩn bản vẽ.',
    logo: '/images/partners/xuong-cnc-ph47.svg',
    logoFocal: null,
    url: '',
    enabled: true,
  },
]

export function normalizePartners(raw, managed = false) {
  if (!managed) {
    return DEFAULT_PARTNERS.map((x) => ({ ...x }))
  }
  const list = normalizeArrayField(raw)
  if (!list.length) return []
  return list.map((item, idx) => ({
    id: String(item.id || `partner-${idx + 1}`),
    name: String(item.name || '').trim(),
    category: String(item.category || '').trim(),
    note: String(item.note || '').trim(),
    logo: String(item.logo || '').trim(),
    logoFocal: item.logoFocal && typeof item.logoFocal === 'object' ? item.logoFocal : null,
    url: String(item.url || '').trim(),
    enabled: item.enabled !== false,
  }))
}

export const DEFAULT_PROJECT_DELIVERABLES = {
  enabled: true,
  eyebrow: 'HỒ SƠ BÀN GIAO TIÊU CHUẨN',
  title: 'Bộ bản vẽ bạn nhận được khi triển khai mẫu này',
  items: [
    {
      title: 'Mặt bằng & 3D Ngoại thất',
      desc: 'Tối ưu công năng theo hướng nắng gió thực tế khu đất cùng phối cảnh mặt tiền sắc nét nhiều góc nhìn.',
    },
    {
      title: '3D Nội thất & Bảng mẫu vật liệu',
      desc: 'Đồng bộ không gian các phòng, ánh sáng và trình bảng mẫu đá – gỗ – sơn thực tế chuẩn xưởng CNC.',
    },
    {
      title: 'Hồ sơ Kỹ thuật (Kết cấu – MEP)',
      desc: 'Trọn bộ bản vẽ kiến trúc, kết cấu móng khung và hệ thống điện nước chi tiết để đội thợ thi công chính xác.',
    },
    {
      title: 'Dự toán chi tiết & Giám sát tác giả',
      desc: 'Bóc tách khối lượng vật tư sát ngân sách và KTS đồng hành giải đáp trực tiếp cùng thợ tới ngày hoàn thiện.',
    },
  ],
}

export function normalizeProjectDeliverablesItems(raw) {
  const list = normalizeArrayField(raw)
  return list
    .map((item) => ({
      title: String(item?.title || '').trim(),
      desc: String(item?.desc || '').trim(),
    }))
    .filter((item) => item.title || item.desc)
}

export function normalizeProjectDeliverables(raw = {}, managed = false) {
  if (!managed) {
    return {
      enabled: DEFAULT_PROJECT_DELIVERABLES.enabled,
      eyebrow: DEFAULT_PROJECT_DELIVERABLES.eyebrow,
      title: DEFAULT_PROJECT_DELIVERABLES.title,
      items: DEFAULT_PROJECT_DELIVERABLES.items.map((x) => ({ ...x })),
    }
  }
  const src = raw && typeof raw === 'object' ? raw : {}
  return {
    enabled: src.enabled !== false,
    eyebrow: String(src.eyebrow || '').trim() || DEFAULT_PROJECT_DELIVERABLES.eyebrow,
    title: String(src.title || '').trim() || DEFAULT_PROJECT_DELIVERABLES.title,
    items: normalizeProjectDeliverablesItems(src.items),
  }
}

export function resolveProjectDeliverables(project = {}, settings = {}) {
  const globalCfg = normalizeProjectDeliverables(
    settings?.projectDeliverables,
    Boolean(settings?.projectDeliverablesManaged),
  )
  const modeRaw = String(project?.deliverablesMode || 'global').trim().toLowerCase()
  if (modeRaw === 'hidden') {
    return { visible: false, eyebrow: '', title: '', items: [] }
  }
  if (modeRaw === 'custom') {
    const customItems = normalizeProjectDeliverablesItems(project?.deliverablesItems)
    const items = customItems.length ? customItems : globalCfg.items
    return {
      visible: items.length > 0,
      eyebrow: String(project?.deliverablesEyebrow || '').trim() || globalCfg.eyebrow,
      title: String(project?.deliverablesTitle || '').trim() || globalCfg.title,
      items,
    }
  }
  return {
    visible: globalCfg.enabled && globalCfg.items.length > 0,
    eyebrow: globalCfg.eyebrow,
    title: globalCfg.title,
    items: globalCfg.items,
  }
}

export function normalizeTestimonials(raw, managed = false) {
  const list = normalizeArrayField(raw)
  if (!list.length) {
    return managed ? [] : DEFAULT_TESTIMONIALS.map((x) => ({ ...x }))
  }
  return list.map((item, idx) => ({
    id: String(item.id || `testi-${idx + 1}`),
    clientName: String(item.clientName || '').trim(),
    location: String(item.location || '').trim(),
    projectType: String(item.projectType || '').trim(),
    sourceLabel: String(item.sourceLabel || '').trim(),
    quote: String(item.quote || '').trim(),
    rating: Math.max(1, Math.min(5, Number(item.rating) || 5)),
    avatarUrl: String(item.avatarUrl || '').trim(),
    avatarFocal: item.avatarFocal && typeof item.avatarFocal === 'object' ? item.avatarFocal : null,
    photoUrl: String(item.photoUrl || '').trim(),
    photoAlt: String(item.photoAlt || '').trim(),
    photoFocal: item.photoFocal && typeof item.photoFocal === 'object' ? item.photoFocal : null,
    videoUrl: String(item.videoUrl || '').trim(),
    projectSlug: String(item.projectSlug || '').trim(),
    contactType: String(item.contactType || '').trim(),
    contactLabel: String(item.contactLabel || '').trim(),
    contactValue: String(item.contactValue || '').trim(),
    showConsultCta: item.showConsultCta !== false,
    enabled: item.enabled !== false,
  }))
}

const LEGACY_PLACEHOLDER_ADDRESS = 'Studio PH_47 DESIGN — Tư vấn & Thi công Kiến trúc Toàn quốc'
const LEGACY_PLACEHOLDER_AREA = 'TP.HCM, Phú Yên, Đà Nẵng, Hà Nội & các tỉnh thành toàn quốc'
const LEGACY_DEFAULT_HERO_IMAGE = '/images/project-modern-kitchen-living.webp'
const LEGACY_DEFAULT_WORKING_HOURS = [
  'Thứ 2 đến Thứ 7: 08:00 đến 18:00',
  'Thứ 2 – Thứ 7, 08:00 – 18:00',
  'Thứ 2 - Thứ 7: 08:00 - 18:00',
]

export function mergeSiteSettings(remoteVal) {
  if (!remoteVal || typeof remoteVal !== 'object') {
    return {
      ...DEFAULT_SITE_SETTINGS,
      zaloBot: normalizeZaloBotConfig(DEFAULT_ZALO_BOT_CONFIG),
      blogAuthors: normalizeBlogAuthors(DEFAULT_BLOG_AUTHORS, false),
      blogSidebarConfig: normalizeBlogSidebarConfig(DEFAULT_BLOG_SIDEBAR_CONFIG),
    }
  }
  const merged = { ...DEFAULT_SITE_SETTINGS, ...remoteVal }
  if (!String(merged.heroImage || '').trim() || String(merged.heroImage).trim() === LEGACY_DEFAULT_HERO_IMAGE) {
    merged.heroImage = DEFAULT_SITE_SETTINGS.heroImage
    if (!String(remoteVal.heroImageAlt || '').trim() || String(remoteVal.heroImageAlt).includes('phòng khách bếp')) {
      merged.heroImageAlt = DEFAULT_SITE_SETTINGS.heroImageAlt
    }
  }
  merged.heroImageFocal = normalizeImageFocal(remoteVal.heroImageFocal, DEFAULT_HERO_IMAGE_FOCAL)
  if (!String(merged.address || '').trim() || String(merged.address).trim() === LEGACY_PLACEHOLDER_ADDRESS) {
    merged.address = DEFAULT_SITE_SETTINGS.address
  }
  if (!String(merged.serviceArea || '').trim() || String(merged.serviceArea).trim() === LEGACY_PLACEHOLDER_AREA) {
    merged.serviceArea = DEFAULT_SITE_SETTINGS.serviceArea
  }
  if (
    !String(merged.workingHours || '').trim() ||
    LEGACY_DEFAULT_WORKING_HOURS.includes(String(merged.workingHours).trim())
  ) {
    merged.workingHours = DEFAULT_SITE_SETTINGS.workingHours
  }
  if (remoteVal.socialLinksManaged) {
    merged.socialLinks = normalizeSocialLinks(remoteVal.socialLinks)
  } else if (remoteVal.socialLinks !== undefined) {
    merged.socialLinks = normalizeSocialLinks(remoteVal.socialLinks)
  }
  merged.zaloBot = normalizeZaloBotConfig(remoteVal.zaloBot)
  merged.blogAuthors = normalizeBlogAuthors(remoteVal.blogAuthors, Boolean(remoteVal.blogAuthorsManaged))
  merged.blogAuthorsManaged = Boolean(remoteVal.blogAuthorsManaged)
  merged.blogSidebarConfig = normalizeBlogSidebarConfig(remoteVal.blogSidebarConfig)
  merged.testimonialsManaged = Boolean(remoteVal.testimonialsManaged)
  merged.testimonials = normalizeTestimonials(remoteVal.testimonials, merged.testimonialsManaged)
  merged.showTestimonialProofStrip = remoteVal.showTestimonialProofStrip !== false
  merged.fieldVideos = normalizeArrayField(remoteVal.fieldVideos)
  merged.teamMembersManaged = Boolean(remoteVal.teamMembersManaged)
  merged.teamMembers = normalizeTeamMembers(remoteVal.teamMembers, merged.teamMembersManaged)
  merged.partnersManaged = Boolean(remoteVal.partnersManaged)
  merged.partners = normalizePartners(remoteVal.partners, merged.partnersManaged)
  merged.studioGallery = normalizeArrayField(remoteVal.studioGallery)
  merged.pageBanners = normalizePageBanners(remoteVal.pageBanners)
  merged.projectDeliverablesManaged = Boolean(remoteVal.projectDeliverablesManaged)
  merged.projectDeliverables = normalizeProjectDeliverables(
    remoteVal.projectDeliverables,
    merged.projectDeliverablesManaged,
  )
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
  workingHours: '24/24 (Tất cả các ngày trong tuần)',
  mapLink:
    'https://www.google.com/maps/place/PH47+DESIGN/data=!4m2!3m1!1s0x0:0xb2be10f90f90c4e1?sa=X&ved=1t:2428&hl=vi&ictx=111',
  mapEmbedUrl: '',
  googleReviewsUrl: '',
  showFooterMap: true,
  legalEntityName: '',
  taxId: '',
  legalRepresentative: '',
  practiceLicense: '',
  metaPixelId: '',
  testimonialsManaged: false,
  showTestimonialProofStrip: true,
  testimonials: DEFAULT_TESTIMONIALS,
  fieldVideos: [],
  teamMembersManaged: false,
  teamMembers: DEFAULT_TEAM_MEMBERS,
  partnersManaged: false,
  partners: DEFAULT_PARTNERS,
  studioGallery: [],
  pageBanners: normalizePageBanners(),
  projectDeliverablesManaged: false,
  projectDeliverables: normalizeProjectDeliverables(),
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
  heroImage: '/images/mau-nha-dep-villa-bien-hoa-01.webp',
  heroImageAlt: 'Phối cảnh biệt thự 2 tầng hiện đại mái Nhật tông trắng xám kết hợp ban công xanh do PH47 DESIGN thiết kế',
  heroImageFocal: { ...DEFAULT_HERO_IMAGE_FOCAL },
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
    { value: '24/24', label: 'Hỗ trợ tư vấn & đồng hành tác giả' },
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
