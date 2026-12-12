import { DEFAULT_LANG, LANG_META, localizePath, normalizeLang, tUi } from './i18n.js'
import {
  getActiveSocialLinks,
  resolvePostAuthor,
  resolveOrganizationLogoUrl,
  DEFAULT_BLOG_SIDEBAR_CONFIG,
  normalizeIdList,
  normalizeSlugLabelMap,
  normalizeSidebarFeaturedMode,
  normalizeSidebarBlockMode,
  normalizePostSidebarOverride,
  compactPostSidebarOverride,
  normalizeBlogSidebarConfig,
} from './siteDefaults.js'

export {
  DEFAULT_BLOG_SIDEBAR_CONFIG,
  normalizeIdList,
  normalizeSlugLabelMap,
  normalizeSidebarFeaturedMode,
  normalizeSidebarBlockMode,
  normalizePostSidebarOverride,
  compactPostSidebarOverride,
  normalizeBlogSidebarConfig,
}

export const DEFAULT_TOC_COUNT_LABEL = 'mục'

export function formatTocCountBadge(count, countLabel = DEFAULT_TOC_COUNT_LABEL, showCount = true) {
  if (showCount === false) return ''
  const num = Number(count || 0)
  if (!Number.isFinite(num) || num <= 0) return ''
  const label = String(countLabel ?? '').trim() || DEFAULT_TOC_COUNT_LABEL
  if (label.includes('{n}')) {
    return label.replace(/\{n\}/g, String(num))
  }
  return `${num} ${label}`
}

export function resolveSidebarFeaturedPosts(currentPost, allPosts = [], sidebarConfig = null) {
  const cfg = normalizeBlogSidebarConfig(sidebarConfig)
  const ov = normalizePostSidebarOverride(currentPost || {})
  const sidebarEnabled = ov.layout === 'hide' ? false : ov.layout === 'show' ? true : cfg.enabled
  const featOv = ov.featured

  if (!sidebarEnabled || featOv.mode === 'hidden' || (featOv.mode === 'global' && !cfg.showFeatured)) {
    return {
      visible: false,
      title: '',
      mode: featOv.mode,
      items: [],
      usedFallback: false,
    }
  }

  const effectiveSource = featOv.mode === 'custom' ? featOv.source : cfg.featuredMode
  const title =
    (featOv.mode === 'custom' && featOv.title) ||
    cfg.featuredTitle ||
    DEFAULT_BLOG_SIDEBAR_CONFIG.featuredTitle
  const maxCount =
    featOv.mode === 'custom' && featOv.maxCount > 0 ? featOv.maxCount : cfg.featuredMaxCount

  const currentId = String(currentPost?.ID || '').trim()
  const currentSlug = String(currentPost?.Slug || '').trim()
  const candidates = (Array.isArray(allPosts) ? allPosts : []).filter((p) => {
    if (!p || p.Status !== 'published' || !String(p.Slug || '').trim()) return false
    if (String(p.Robots || '').toLowerCase().includes('noindex')) return false
    if (currentId && String(p.ID || '').trim() === currentId) return false
    if (currentSlug && String(p.Slug || '').trim() === currentSlug) return false
    return true
  })

  const buildAutoList = () => {
    const sorted = [...candidates].sort(
      (a, b) =>
        (b.Pinned ? 1 : 0) - (a.Pinned ? 1 : 0) ||
        (a.Sort_order ?? 999) - (b.Sort_order ?? 999) ||
        Number(b.Published_at || b.Updated_at || 0) - Number(a.Published_at || a.Updated_at || 0),
    )
    return sorted.slice(0, maxCount)
  }

  if (effectiveSource === 'manual') {
    const pickedIds = featOv.mode === 'custom' ? featOv.postIds : cfg.featuredPostIds
    const byId = new Map()
    const bySlug = new Map()
    for (const p of candidates) {
      if (p.ID) byId.set(String(p.ID).trim(), p)
      if (p.Slug) bySlug.set(String(p.Slug).trim(), p)
    }
    const seen = new Set()
    const manualItems = []
    for (const key of pickedIds) {
      const found = byId.get(key) || bySlug.get(key)
      if (!found) continue
      const uniq = found.ID || found.Slug
      if (seen.has(uniq)) continue
      seen.add(uniq)
      manualItems.push(found)
    }
    if (manualItems.length > 0) {
      return { visible: true, title, mode: 'manual', items: manualItems, usedFallback: false }
    }
    const fallback = buildAutoList()
    return {
      visible: fallback.length > 0,
      title,
      mode: 'manual',
      items: fallback,
      usedFallback: true,
    }
  }

  const autoItems = buildAutoList()
  return {
    visible: autoItems.length > 0,
    title,
    mode: 'auto',
    items: autoItems,
    usedFallback: false,
  }
}

export function resolveEffectiveBlogSidebar(currentPost, allPosts = [], sidebarConfig = null) {
  const cfg = normalizeBlogSidebarConfig(sidebarConfig)
  const ov = normalizePostSidebarOverride(currentPost || {})
  const enabled = ov.layout === 'hide' ? false : ov.layout === 'show' ? true : cfg.enabled
  const featured = resolveSidebarFeaturedPosts(currentPost, allPosts, cfg)

  const showOv = ov.showcase
  const showcaseVisible =
    enabled && (showOv.mode === 'hidden' ? false : showOv.mode === 'custom' ? true : cfg.showShowcase)
  const showcase = {
    visible: showcaseVisible,
    title: (showOv.mode === 'custom' && showOv.title) || cfg.showcaseTitle,
    source: showOv.mode === 'custom' ? showOv.source : 'auto',
    maxCount: showOv.mode === 'custom' && showOv.maxCount > 0 ? showOv.maxCount : cfg.showcaseMaxCount,
    itemKeys: showOv.mode === 'custom' ? showOv.itemKeys : [],
    ctaText: (showOv.mode === 'custom' && showOv.ctaText) || cfg.showcaseCtaText,
    ctaSub: (showOv.mode === 'custom' && showOv.ctaSub) || cfg.showcaseCtaSub,
    mode: showOv.mode,
  }

  const catOv = ov.categories
  const categories = {
    visible:
      enabled && (catOv.mode === 'hidden' ? false : catOv.mode === 'custom' ? true : cfg.showCategories),
    title: (catOv.mode === 'custom' && catOv.title) || cfg.categoriesTitle,
    source: catOv.mode === 'custom' ? catOv.source : cfg.categoriesMode,
    categorySlugs: catOv.mode === 'custom' ? catOv.categorySlugs : cfg.categorySlugs,
    customLabels: catOv.mode === 'custom' ? catOv.customLabels : cfg.categoryLabels,
    mode: catOv.mode,
  }

  const tocOv = ov.miniToc
  const miniToc = {
    visible:
      enabled && (tocOv.mode === 'hidden' ? false : tocOv.mode === 'custom' ? true : cfg.showMiniToc),
    title: (tocOv.mode === 'custom' && tocOv.title) || cfg.miniTocTitle,
    mode: tocOv.mode,
  }

  const ctaOv = ov.stickyCta
  const stickyCta = {
    visible:
      enabled && (ctaOv.mode === 'hidden' ? false : ctaOv.mode === 'custom' ? true : cfg.showStickyCta),
    title: (ctaOv.mode === 'custom' && ctaOv.title) || cfg.stickyCtaTitle,
    desc: (ctaOv.mode === 'custom' && ctaOv.desc) || cfg.stickyCtaDesc,
    btnText: (ctaOv.mode === 'custom' && ctaOv.btnText) || cfg.stickyCtaBtnText,
    btnUrl: (ctaOv.mode === 'custom' && ctaOv.btnUrl) || cfg.stickyCtaBtnUrl,
    secondaryText: (ctaOv.mode === 'custom' && ctaOv.secondaryText) || cfg.stickyCtaSecondaryText,
    secondaryUrl: (ctaOv.mode === 'custom' && ctaOv.secondaryUrl) || cfg.stickyCtaSecondaryUrl,
    mode: ctaOv.mode,
  }

  const overriddenCount =
    (ov.layout !== 'global' ? 1 : 0) +
    (ov.featured.mode !== 'global' ? 1 : 0) +
    (ov.showcase.mode !== 'global' ? 1 : 0) +
    (ov.categories.mode !== 'global' ? 1 : 0) +
    (ov.miniToc.mode !== 'global' ? 1 : 0) +
    (ov.stickyCta.mode !== 'global' ? 1 : 0)

  return {
    enabled,
    layout: ov.layout,
    featured,
    showcase,
    categories,
    miniToc,
    stickyCta,
    overriddenCount,
  }
}

export function resolveSidebarBlogCategories(categoriesCfg, allCategories = [], allPosts = []) {
  if (!categoriesCfg?.visible) return []
  const pubPosts = (Array.isArray(allPosts) ? allPosts : []).filter(
    (p) => p && p.Status === 'published' && String(p.Slug || '').trim(),
  )
  const countMap = new Map()
  for (const p of pubPosts) {
    const slug = String(p.Category_Slug || '').trim()
    if (!slug) continue
    countMap.set(slug, (countMap.get(slug) || 0) + 1)
  }

  const labelMap = normalizeSlugLabelMap(categoriesCfg.customLabels)
  const validCats = (Array.isArray(allCategories) ? allCategories : []).filter((c) =>
    String(c?.Slug || '').trim(),
  )
  const bySlug = new Map(validCats.map((c) => [String(c.Slug).trim(), c]))

  const mapEntry = (cat) => {
    const slug = String(cat.Slug).trim()
    const origName = String(cat.Name || slug).trim()
    return {
      Slug: slug,
      Name: labelMap[slug] || origName,
      originalName: origName,
      count: countMap.get(slug) || 0,
    }
  }

  if (categoriesCfg.source === 'manual') {
    const slugs = normalizeIdList(categoriesCfg.categorySlugs)
    const picked = slugs.map((slug) => bySlug.get(slug)).filter(Boolean).map(mapEntry)
    if (picked.length > 0) return picked
  }

  return validCats.filter((c) => (countMap.get(String(c.Slug).trim()) || 0) > 0).map(mapEntry)
}

export function normalizeVi(raw = '') {
  return String(raw || '')
    .trim()
    .replace(/Đ/g, 'D')
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
}

export function slugifyVi(raw = '') {
  return normalizeVi(raw)
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function escapeHtml(str = '') {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function stripHtml(html = '') {
  return String(html || '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/(p|div|li|h[1-6]|tr|blockquote|br|figure|figcaption)>/gi, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

export function countWords(text = '') {
  const clean = stripHtml(text)
  return clean ? clean.split(/\s+/).filter(Boolean).length : 0
}

export function estimateReadingMinutes(html = '') {
  const words = countWords(html)
  return Math.max(2, Math.ceil(words / 220))
}

export function formatDateVi(ts) {
  if (!ts) return ''
  const d = new Date(ts)
  if (Number.isNaN(d.getTime())) return ''
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const yyyy = d.getFullYear()
  return `${dd}/${mm}/${yyyy}`
}

export function formatPriceVnd(price, priceText = '', lang = DEFAULT_LANG) {
  if (priceText && String(priceText).trim()) return String(priceText).trim()
  const num = Number(price)
  if (!num || Number.isNaN(num) || num <= 0) return tUi(lang, 'ctaQuote')
  return `${num.toLocaleString('vi-VN')} ₫`
}

export function normalizeImageUrl(url = '', origin = '') {
  const clean = String(url || '').trim()
  if (!clean) return ''
  if (/^https?:\/\//i.test(clean) || clean.startsWith('data:')) return clean
  const base = String(origin || '').replace(/\/+$/, '')
  if (!base) return clean.startsWith('/') ? clean : `/${clean}`
  return clean.startsWith('/') ? `${base}${clean}` : `${base}/${clean}`
}

export function sanitizeBlogHtml(html = '') {
  return String(html || '')
    .replace(/<(script|style|iframe|object|embed|form|textarea|select|button)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|iframe|object|embed|input|meta|link|base)\b[^>]*\/?>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\b(href|src)\s*=\s*(["'])\s*(?:javascript|vbscript|data:text\/html)[^"']*\2/gi, '$1="#"')
    .trim()
}

export function wrapResponsiveTables(html = '') {
  return String(html || '').replace(
    /(<table\b[^>]*>[\s\S]*?<\/table>)/gi,
    '<div class="table-scroll-wrap">$1</div>',
  )
}

/**
 * Resolves the localized Table of Contents heading title for a blog post.
 * Falls back to the language's default "Mục lục bài viết" / "Table of Contents" if blank.
 */
export function resolveBlogTocTitle(post = {}, lang = DEFAULT_LANG) {
  const normLang = normalizeLang(lang)
  if (normLang === DEFAULT_LANG) {
    const customVi = String(post?.TOC_Title || '').trim()
    return customVi || tUi(normLang, 'tocDefaultTitle')
  }
  const trVal = String(post?.translations?.[normLang]?.TOC_Title || '').trim()
  if (trVal) return trVal
  return tUi(normLang, 'tocDefaultTitle')
}

/**
 * Resolves the per-heading custom TOC label map ({ [headingId]: shortLabel }) for a post & language.
 */
export function resolveBlogTocCustomLabels(post = {}, lang = DEFAULT_LANG) {
  const normLang = normalizeLang(lang)
  if (normLang !== DEFAULT_LANG) {
    const trMap = post?.translations?.[normLang]?.TOC_Custom_Labels
    if (trMap && typeof trMap === 'object') return trMap
    // Non-VI content has translated headings (different slug IDs), so don't force VI overrides onto foreign HTML
    const hasForeignHtml = Boolean(String(post?.translations?.[normLang]?.Content_HTML || '').trim())
    if (hasForeignHtml) return {}
  }
  return post?.TOC_Custom_Labels && typeof post.TOC_Custom_Labels === 'object'
    ? post.TOC_Custom_Labels
    : {}
}

export function extractTocAndInjectHeadingIds(
  html = '',
  { maxLevel = 3, customLabels = null, hiddenIds = null } = {},
) {
  const used = new Map()
  const tocItems = []
  const allTocItems = []
  const labelMap = customLabels && typeof customLabels === 'object' ? customLabels : {}
  const hiddenSet = new Set(normalizeIdList(hiddenIds))
  let c2 = 0
  let c3 = 0
  let c4 = 0

  const htmlWithIds = String(html || '').replace(
    /<h([2-4])(\b[^>]*)>([\s\S]*?)<\/h\1>/gi,
    (full, lvlStr, attrs, inner) => {
      const level = Number(lvlStr)
      const originalText = inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
      if (!originalText) return full

      const base = slugifyVi(originalText) || `muc-${allTocItems.length + 1}`
      const n = (used.get(base) || 0) + 1
      used.set(base, n)
      const id = n === 1 ? base : `${base}-${n}`

      if (level <= maxLevel) {
        const hidden = hiddenSet.has(id)
        let number = ''
        if (!hidden) {
          if (level === 2) {
            c2 += 1
            c3 = 0
            c4 = 0
            number = `${c2}`
          } else if (level === 3) {
            c3 += 1
            c4 = 0
            number = `${Math.max(1, c2)}.${c3}`
          } else {
            c4 += 1
            number = `${Math.max(1, c2)}.${Math.max(1, c3)}.${c4}`
          }
        }
        const customText = String(labelMap[id] || '').trim()
        const entry = {
          id,
          level,
          text: customText || originalText,
          originalText,
          isCustom: Boolean(customText && customText !== originalText),
          number,
          hidden,
        }
        allTocItems.push(entry)
        if (!hidden) tocItems.push(entry)
      }

      const cleanAttrs = attrs.replace(/\s+id\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      return `<h${level}${cleanAttrs} id="${id}">${inner}</h${level}>`
    },
  )

  return { htmlWithIds, tocItems, allTocItems }
}

export function parseReferences(raw) {
  if (Array.isArray(raw)) {
    return raw
      .map((item) => {
        if (typeof item === 'string') {
          const [label, url] = item.split('|').map((s) => s.trim())
          return url ? { label, url } : /^https?:\/\//i.test(label) ? { label, url: label } : null
        }
        if (item && item.url) return { label: item.label || item.url, url: item.url }
        return null
      })
      .filter(Boolean)
  }
  return String(raw || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split('|')
      if (parts.length >= 2) {
        return { label: parts[0].trim(), url: parts.slice(1).join('|').trim() }
      }
      if (/^https?:\/\//i.test(line)) return { label: line, url: line }
      return null
    })
    .filter((r) => r && /^https?:\/\//i.test(r.url))
}

export function parseFaqItems(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .map((x) => ({
      q: String(x?.q || x?.question || '').trim(),
      a: String(x?.a || x?.answer || '').trim(),
    }))
    .filter((x) => x.q && x.a)
}

/**
 * 12-criterion 100-point SEO + E-E-A-T auditor
 * Mirrors seo-geo-master/scripts/audit-seo-post.mjs exactly.
 */
export function auditSeoPost(post = {}) {
  const focusKw = String(post.Focus_Keyword || '').trim()
  const focusKwNorm = normalizeVi(focusKw)
  const focusKwSlug = slugifyVi(focusKw)

  const title = String(post.SEO_Title || post.Title || '').trim()
  const titleNorm = normalizeVi(title)

  const desc = String(post.SEO_Description || '').trim()
  const descNorm = normalizeVi(desc)

  const slug = String(post.Slug || '').trim().toLowerCase()
  const contentHtml = String(post.Content_HTML || '')
  const plainText = stripHtml(contentHtml)
  const plainNorm = normalizeVi(plainText)
  const words = plainText ? plainText.split(/\s+/).filter(Boolean) : []
  const wordCount = words.length

  const h1Count = (contentHtml.match(/<h1\b[^>]*>/gi) || []).length
  const h2Matches = contentHtml.match(/<h2\b[^>]*>[\s\S]*?<\/h2>/gi) || []
  const h3Matches = contentHtml.match(/<h3\b[^>]*>[\s\S]*?<\/h3>/gi) || []
  const kwInH2 = Boolean(
    focusKwNorm && h2Matches.some((h) => normalizeVi(stripHtml(h)).includes(focusKwNorm)),
  )

  const pMatches = contentHtml.match(/<p\b[^>]*>[\s\S]*?<\/p>/gi) || []
  const longParagraphCount = pMatches.filter((p) => countWords(p) > 110).length

  const imgTags = contentHtml.match(/<img\b[^>]*>/gi) || []
  const missingAltImgs = imgTags.filter((tag) => {
    const m = tag.match(/\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i)
    return !String(m?.[1] ?? m?.[2] ?? '').trim()
  }).length

  const hrefMatches = [...contentHtml.matchAll(/\bhref\s*=\s*(?:"([^"]+)"|'([^']+)')/gi)]
  let internalLinks = 0
  let outboundLinks = 0
  const siteHost = String(post.Canonical_URL || '').match(/^https?:\/\/([^/]+)/i)?.[1]?.toLowerCase() || ''
  for (const m of hrefMatches) {
    const href = String(m[1] || m[2] || '').trim()
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) continue
    if (href.startsWith('/') || (siteHost && href.toLowerCase().includes(siteHost))) {
      internalLinks += 1
    } else if (/^https?:\/\//i.test(href)) {
      outboundLinks += 1
    }
  }

  let kwInIntro = false
  let kwDensity = 0
  if (focusKwNorm && wordCount > 0) {
    const introNorm = normalizeVi(words.slice(0, 100).join(' '))
    kwInIntro = introNorm.includes(focusKwNorm)
    const escaped = focusKwNorm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const occ = (plainNorm.match(new RegExp(escaped, 'g')) || []).length
    const kwWordLen = focusKwNorm.split(/\s+/).filter(Boolean).length || 1
    kwDensity = Number((((occ * kwWordLen) / wordCount) * 100).toFixed(2))
  }

  const hasYearInSlug = /(?:^|-)20[2-3]\d(?:$|-)/.test(slug)
  const refs = parseReferences(post.References)
  const faqs = parseFaqItems(post.FAQ_Items)

  const checks = []
  let score = 0
  const issues = []

  const addCheck = (label, maxPts, earned, detail) => {
    score += earned
    const ok = earned === maxPts
    checks.push({ label, maxPts, earned, ok, detail })
    if (!ok) issues.push(`${label}: ${detail}`)
  }

  // 1
  addCheck(
    'Từ khóa chính trong SEO Title',
    10,
    focusKwNorm && titleNorm.includes(focusKwNorm) ? 10 : 0,
    focusKwNorm && titleNorm.includes(focusKwNorm) ? 'Đạt' : `Chưa thấy "${focusKw}" trong SEO Title`,
  )
  // 2
  addCheck(
    'Từ khóa chính trong Meta Description',
    8,
    focusKwNorm && descNorm && descNorm.includes(focusKwNorm) ? 8 : 0,
    focusKwNorm && descNorm.includes(focusKwNorm) ? 'Đạt' : 'Chưa chứa từ khóa chính',
  )
  // 3
  const slugPts = !slug ? 0 : hasYearInSlug ? 3 : focusKwSlug && slug.includes(focusKwSlug) ? 8 : 3
  addCheck(
    'Slug Evergreen chứa từ khóa (không gắn năm)',
    8,
    slugPts,
    !slug
      ? 'Thiếu Slug'
      : hasYearInSlug
        ? 'Slug đang chứa năm (vi phạm Evergreen)'
        : slugPts === 8
          ? 'Đạt'
          : `Nên chứa "${focusKwSlug}"`,
  )
  // 4
  addCheck(
    'Từ khóa trong 100 từ đầu tiên (AI Overview)',
    9,
    kwInIntro ? 9 : 0,
    kwInIntro ? 'Đạt' : 'Chưa xuất hiện trong 100 từ đầu',
  )
  // 5
  addCheck(
    'Từ khóa trong thẻ H2',
    8,
    kwInH2 ? 8 : 0,
    kwInH2 ? 'Đạt' : 'Cần ít nhất 1 thẻ <h2> chứa từ khóa chính',
  )
  // 6
  addCheck(
    'Độ dài SEO Title (30–60 ký tự)',
    8,
    title.length >= 30 && title.length <= 60 ? 8 : 0,
    `${title.length} ký tự`,
  )
  // 7
  addCheck(
    'Độ dài Meta Description (110–160 ký tự)',
    8,
    desc.length >= 110 && desc.length <= 160 ? 8 : 0,
    `${desc.length} ký tự`,
  )
  // 8
  addCheck(
    'Độ dài bài viết (≥ 800 từ)',
    12,
    wordCount >= 800 ? 12 : 0,
    `${wordCount} từ`,
  )
  // 9
  const headingOk = h2Matches.length >= 2 && longParagraphCount <= 2 && h1Count === 0
  addCheck(
    'Cấu trúc Heading & Đoạn ngắn (≥2 H2, 0 H1, đoạn ≤110 từ)',
    8,
    h2Matches.length >= 2 && longParagraphCount <= 2 ? 8 : 0,
    `H2: ${h2Matches.length}, H1 thân bài: ${h1Count}, đoạn >110 từ: ${longParagraphCount}`,
  )
  if (h1Count > 0) issues.push(`Có ${h1Count} thẻ <h1> trong nội dung (phải bằng 0)`)

  // 10
  const hasFeatured = Boolean(String(post.Featured_Image || '').trim())
  const hasFeaturedAlt = Boolean(String(post.Featured_Alt || '').trim())
  addCheck(
    'Ảnh bìa + Alt đầy đủ 100%',
    7,
    hasFeatured && hasFeaturedAlt && missingAltImgs === 0 ? 7 : 0,
    hasFeatured && hasFeaturedAlt && missingAltImgs === 0
      ? 'Đạt'
      : `Ảnh bìa: ${hasFeatured ? 'Có' : 'Thiếu'}, Alt bìa: ${hasFeaturedAlt ? 'Có' : 'Thiếu'}, Ảnh thân thiếu alt: ${missingAltImgs}`,
  )
  // 11
  addCheck(
    'Internal Link (≥1) & Mật độ từ khóa (≤3.2%)',
    7,
    internalLinks >= 1 && kwDensity <= 3.2 ? 7 : 0,
    `Internal: ${internalLinks}, Mật độ: ${kwDensity}%`,
  )
  // 12
  const hasAuthor = Boolean(String(post.Author_Bio || post.Author_Role || '').trim())
  const hasCitations = refs.length > 0 || outboundLinks > 0
  const hasFaq = faqs.length > 0
  const eeatCount = (hasAuthor ? 1 : 0) + (hasCitations ? 1 : 0) + (hasFaq ? 1 : 0)
  addCheck(
    'Tín hiệu E-E-A-T (Author + Nguồn + FAQ ≥ 2/3)',
    7,
    eeatCount >= 2 ? 7 : 0,
    `${eeatCount}/3 (Author: ${hasAuthor ? 'Có' : 'Không'}, Nguồn: ${refs.length}, FAQ: ${faqs.length})`,
  )

  return {
    score: Math.min(100, score),
    passed: score === 100 && h1Count === 0 && headingOk,
    wordCount,
    h2Count: h2Matches.length,
    h3Count: h3Matches.length,
    longParagraphCount,
    internalLinks,
    outboundLinks,
    faqCount: faqs.length,
    refCount: refs.length,
    kwDensity,
    checks,
    issues,
  }
}

export function buildBrandAlternateNames(brandName = 'PH47 DESIGN') {
  const name = String(brandName || 'PH47 DESIGN').trim()
  if (!/ph_?47/i.test(name)) return []
  return ['PH47 DESIGN', 'PH47', 'PH_47 DESIGN', 'PH_47'].filter(
    (alias) => alias.toLowerCase() !== name.toLowerCase(),
  )
}

export function buildHomeJsonLd(settings, origin, lang = DEFAULT_LANG, options = {}) {
  const base = String(origin || '').replace(/\/+$/, '')
  const normLang = normalizeLang(lang)
  const inLang = (LANG_META[normLang]?.ogLocale || 'vi_VN').replace('_', '-')
  const pageUrl = `${base}${localizePath('/', normLang)}`
  const logoUrl = resolveOrganizationLogoUrl(settings, base)
  const socialUrls = getActiveSocialLinks(settings).map((x) => x.url)
  const sameAs = [
    ...new Set(socialUrls.filter((u) => /^https?:\/\//i.test(String(u || '')))),
  ]
  const alternateName = buildBrandAlternateNames(settings.brandName)
  const legalName = String(settings.legalEntityName || '').trim()
  const taxID = String(settings.taxId || '').trim()
  const founderName = String(settings.legalRepresentative || '').trim()

  const graph = [
    {
      '@type': 'Organization',
      '@id': `${base}/#organization`,
      name: settings.brandName,
      ...(legalName ? { legalName } : {}),
      ...(taxID ? { taxID } : {}),
      ...(founderName ? { founder: { '@type': 'Person', name: founderName } } : {}),
      ...(alternateName.length ? { alternateName } : {}),
      url: base,
      logo: { '@type': 'ImageObject', url: logoUrl },
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: settings.hotline,
        contactType: 'customer service',
        areaServed: 'VN',
        availableLanguage: ['Vietnamese', 'English', 'Chinese', 'Korean', 'Japanese', 'German'],
      },
      ...(sameAs.length ? { sameAs } : {}),
    },
    {
      '@type': ['LocalBusiness', 'HomeAndConstructionBusiness'],
      '@id': `${base}/#localbusiness`,
      name: settings.brandName,
      ...(legalName ? { legalName } : {}),
      ...(taxID ? { taxID } : {}),
      ...(alternateName.length ? { alternateName } : {}),
      description: settings.seoDescription,
      url: pageUrl,
      image: normalizeImageUrl(settings.heroImage || settings.defaultShareImage, base),
      telephone: settings.hotline,
      email: settings.email,
      address: {
        '@type': 'PostalAddress',
        streetAddress: settings.address,
        ...(/tuy\s*h[oò]a/i.test(String(settings.address || '')) ? { addressLocality: 'Tuy Hòa' } : {}),
        ...(/[đd][ắa]k\s*l[ắa]k/i.test(String(settings.address || '')) ? { addressRegion: 'Đắk Lắk' } : {}),
        addressCountry: 'VN',
      },
      ...(settings.mapLink && /^https?:\/\//i.test(settings.mapLink) ? { hasMap: settings.mapLink } : {}),
      areaServed: [
        { '@type': 'City', name: 'Tuy Hòa' },
        { '@type': 'AdministrativeArea', name: 'Phú Yên' },
        { '@type': 'AdministrativeArea', name: 'Đắk Lắk' },
        { '@type': 'Country', name: 'Việt Nam' },
      ],
      serviceType: [
        'Tư vấn thiết kế kiến trúc',
        'Thiết kế nội thất',
        'Tư vấn thiết kế nhà ở',
        'Thi công nội thất trọn gói',
      ],
      knowsAbout: [
        'Tư vấn thiết kế kiến trúc nhà ở',
        'Thiết kế nội thất nhà phố và biệt thự',
        'Thiết kế nhà ở Tuy Hòa, Phú Yên, Đắk Lắk',
        'Thiết kế thi công trọn gói toàn quốc',
      ],
      openingHours: 'Mo-Su 00:00-24:00',
      priceRange: '$$$',
    },
    {
      '@type': 'WebSite',
      '@id': `${base}/#website`,
      url: pageUrl,
      name: settings.brandName,
      ...(alternateName.length ? { alternateName } : {}),
      description: settings.tagline,
      inLanguage: inLang,
      publisher: { '@id': `${base}/#organization` },
    },
  ]

  const rawFaqs = Array.isArray(options?.faqs) ? options.faqs : []
  const validFaqs = rawFaqs
    .map((f) => ({ q: String(f?.q || '').trim(), a: String(f?.a || '').trim() }))
    .filter((f) => f.q && f.a)
  if (validFaqs.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      mainEntity: validFaqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    })
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  }
}

export function buildCollectionJsonLd({ title, description, url, breadcrumbs = [], origin, brandName, lang = DEFAULT_LANG }) {
  const base = String(origin || '').replace(/\/+$/, '')
  const normLang = normalizeLang(lang)
  const inLang = (LANG_META[normLang]?.ogLocale || 'vi_VN').replace('_', '-')
  const canonical = url.startsWith('http') ? url : `${base}${localizePath(url, normLang)}`

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonical}#collection`,
        url: canonical,
        name: title,
        description,
        inLanguage: inLang,
        isPartOf: { '@id': `${base}/#website` },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonical}#breadcrumb`,
        itemListElement: breadcrumbs.map((b, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: b.name || brandName,
          item: b.url.startsWith('http') ? b.url : `${base}${localizePath(b.url, normLang)}`,
        })),
      },
    ],
  }
}

export function buildBlogJsonLd(post, settings, origin, lang = DEFAULT_LANG) {
  const base = String(origin || '').replace(/\/+$/, '')
  const normLang = normalizeLang(lang)
  const inLang = (LANG_META[normLang]?.ogLocale || 'vi_VN').replace('_', '-')
  const canonical =
    normLang === DEFAULT_LANG && post.Canonical_URL && /^https?:\/\//i.test(post.Canonical_URL)
      ? post.Canonical_URL
      : `${base}${localizePath(`/blog/${post.Slug}`, normLang)}`
  const publishedIso = new Date(post.Published_at || post.Created_at || Date.now()).toISOString()
  const modifiedIso = new Date(post.Updated_at || post.Published_at || Date.now()).toISOString()

  const resolvedAuthor = resolvePostAuthor(post, settings)
  const authorNode = {
    '@type': 'Person',
    name: resolvedAuthor.name || settings.brandName,
    ...(resolvedAuthor.role ? { jobTitle: resolvedAuthor.role } : {}),
    ...(resolvedAuthor.bio ? { description: resolvedAuthor.bio } : {}),
    ...(resolvedAuthor.avatar ? { image: normalizeImageUrl(resolvedAuthor.avatar, base) } : {}),
    ...(resolvedAuthor.profileUrl && /^https?:\/\//i.test(resolvedAuthor.profileUrl)
      ? { url: resolvedAuthor.profileUrl, sameAs: [resolvedAuthor.profileUrl] }
      : {}),
  }

  const articleNode = {
    '@type': 'BlogPosting',
    '@id': `${canonical}#article`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
    headline: post.SEO_Title || post.Title,
    description: post.SEO_Description || post.Excerpt,
    image: [normalizeImageUrl(post.Featured_Image || settings.defaultShareImage, base)],
    datePublished: publishedIso,
    dateModified: modifiedIso,
    inLanguage: inLang,
    author: authorNode,
    publisher: {
      '@type': 'Organization',
      name: settings.brandName,
      url: base,
      logo: { '@type': 'ImageObject', url: resolveOrganizationLogoUrl(settings, base) },
    },
    ...(post.Focus_Keyword ? { keywords: post.Tags || post.Focus_Keyword } : {}),
  }

  const refs = parseReferences(post.References).map((r) => r.url)
  if (refs.length) articleNode.citation = refs

  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: settings.brandName, item: `${base}${localizePath('/', normLang)}` },
    { '@type': 'ListItem', position: 2, name: tUi(normLang, 'navBlog'), item: `${base}${localizePath('/blog', normLang)}` },
  ]
  if (post.Category_Slug && post.Category_Name) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: post.Category_Name,
      item: `${base}${localizePath(`/blog/danh-muc/${post.Category_Slug}`, normLang)}`,
    })
  }
  breadcrumbItems.push({
    '@type': 'ListItem',
    position: breadcrumbItems.length + 1,
    name: post.Title,
    item: canonical,
  })

  const graph = [
    articleNode,
    { '@type': 'BreadcrumbList', '@id': `${canonical}#breadcrumb`, itemListElement: breadcrumbItems },
  ]

  const faqs = parseFaqItems(post.FAQ_Items)
  if (faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonical}#faq`,
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    })
  }

  return { '@context': 'https://schema.org', '@graph': graph }
}

export function buildProjectJsonLd(project, settings, origin, lang = DEFAULT_LANG) {
  const base = String(origin || '').replace(/\/+$/, '')
  const normLang = normalizeLang(lang)
  const inLang = (LANG_META[normLang]?.ogLocale || 'vi_VN').replace('_', '-')
  const canonical = `${base}${localizePath(`/du-an/${project.slug}`, normLang)}`
  const images = (project.images || [])
    .map((img) => normalizeImageUrl(img.url || img, base))
    .filter(Boolean)
  if (!images.length && project.coverImage) {
    images.push(normalizeImageUrl(project.coverImage, base))
  }

  const breadcrumbs = [
    { '@type': 'ListItem', position: 1, name: settings.brandName, item: `${base}${localizePath('/', normLang)}` },
    { '@type': 'ListItem', position: 2, name: tUi(normLang, 'navProjects'), item: `${base}${localizePath('/du-an', normLang)}` },
  ]
  if (project.categorySlug && project.categoryName) {
    breadcrumbs.push({
      '@type': 'ListItem',
      position: 3,
      name: project.categoryName,
      item: `${base}${localizePath(`/du-an/danh-muc/${project.categorySlug}`, normLang)}`,
    })
  }
  breadcrumbs.push({
    '@type': 'ListItem',
    position: breadcrumbs.length + 1,
    name: project.title,
    item: canonical,
  })

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CreativeWork',
        '@id': `${canonical}#project`,
        name: project.seoTitle || project.title,
        description: project.seoDescription || project.summary,
        url: canonical,
        image: images.length ? images : [normalizeImageUrl(settings.defaultShareImage, base)],
        creator: { '@type': 'Organization', name: settings.brandName, url: base },
        datePublished: new Date(project.createdAt || Date.now()).toISOString(),
        dateModified: new Date(project.updatedAt || project.createdAt || Date.now()).toISOString(),
        inLanguage: inLang,
        ...(project.location ? { contentLocation: { '@type': 'Place', name: project.location } } : {}),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonical}#breadcrumb`,
        itemListElement: breadcrumbs,
      },
    ],
  }
}

export function buildProductJsonLd(product, settings, origin, lang = DEFAULT_LANG) {
  const base = String(origin || '').replace(/\/+$/, '')
  const normLang = normalizeLang(lang)
  const canonical = `${base}${localizePath(`/san-pham/${product.slug}`, normLang)}`
  const images = (product.images || [])
    .map((img) => normalizeImageUrl(img.url || img, base))
    .filter(Boolean)
  if (!images.length && product.coverImage) {
    images.push(normalizeImageUrl(product.coverImage, base))
  }

  const productNode = {
    '@type': 'Product',
    '@id': `${canonical}#product`,
    name: product.name,
    description: product.seoDescription || product.summary,
    image: images.length ? images : [normalizeImageUrl(settings.defaultShareImage, base)],
    sku: product.sku || product.id,
    brand: { '@type': 'Brand', name: settings.brandName },
    category: product.categoryName || 'Nội thất kiến trúc',
    ...(product.material ? { material: product.material } : {}),
  }

  const numericPrice = Number(product.price)
  if (numericPrice && numericPrice > 0) {
    productNode.offers = {
      '@type': 'Offer',
      url: canonical,
      priceCurrency: 'VND',
      price: numericPrice,
      availability:
        product.inStock === false
          ? 'https://schema.org/OutOfStock'
          : 'https://schema.org/InStock',
      seller: { '@type': 'Organization', name: settings.brandName },
    }
  }

  const breadcrumbs = [
    { '@type': 'ListItem', position: 1, name: settings.brandName, item: `${base}${localizePath('/', normLang)}` },
    { '@type': 'ListItem', position: 2, name: tUi(normLang, 'navProducts'), item: `${base}${localizePath('/san-pham', normLang)}` },
  ]
  if (product.categorySlug && product.categoryName) {
    breadcrumbs.push({
      '@type': 'ListItem',
      position: 3,
      name: product.categoryName,
      item: `${base}${localizePath(`/san-pham/danh-muc/${product.categorySlug}`, normLang)}`,
    })
  }
  breadcrumbs.push({
    '@type': 'ListItem',
    position: breadcrumbs.length + 1,
    name: product.name,
    item: canonical,
  })

  return {
    '@context': 'https://schema.org',
    '@graph': [
      productNode,
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonical}#breadcrumb`,
        itemListElement: breadcrumbs,
      },
    ],
  }
}

export function buildFengShuiJsonLd(pageData, settings, origin, lang = DEFAULT_LANG, options = {}) {
  const normLang = normalizeLang(lang)
  const base = String(origin || '').replace(/\/+$/, '')
  const rawBasePath = String(options?.basePath || '/phong-thuy').trim() || '/phong-thuy'
  const hubUrl = `${base}${localizePath('/phong-thuy', normLang)}`
  const canonical = `${base}${localizePath(rawBasePath, normLang)}`
  const inLanguage = LANG_META[normLang]?.htmlLang || 'vi'
  const purposeLabel = String(options?.purposeLabel || '').trim()

  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: settings.brandName, item: `${base}${localizePath('/', normLang)}` },
    { '@type': 'ListItem', position: 2, name: tUi(normLang, 'navFengShui'), item: hubUrl },
  ]
  if (rawBasePath !== '/phong-thuy' && purposeLabel) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: purposeLabel,
      item: canonical,
    })
  }

  const graph = [
    {
      '@type': 'WebApplication',
      '@id': `${canonical}#app`,
      name: pageData?.title || 'Xem Hướng Nhà & Phong Thủy Kiến Trúc | PH47 DESIGN',
      description: pageData?.seoDescription || pageData?.subtitle || '',
      url: canonical,
      applicationCategory: 'DesignApplication',
      operatingSystem: 'All',
      inLanguage,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'VND',
      },
      provider: {
        '@type': 'Organization',
        '@id': `${base}/#organization`,
        name: settings.brandName,
      },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${canonical}#breadcrumb`,
      itemListElement: breadcrumbItems,
    },
  ]

  const faqs = Array.isArray(pageData?.faqs)
    ? pageData.faqs.filter((f) => f && f.q && f.a)
    : []
  if (faqs.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonical}#faq`,
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    })
  }

  return { '@context': 'https://schema.org', '@graph': graph }
}

export function buildImageCompressJsonLd(meta, settings, origin, lang = DEFAULT_LANG) {
  const normLang = normalizeLang(lang)
  const base = String(origin || '').replace(/\/+$/, '')
  const canonical = `${base}${localizePath('/nen-hinh', normLang)}`
  const inLanguage = LANG_META[normLang]?.htmlLang || 'vi'

  const graph = [
    {
      '@type': 'WebApplication',
      '@id': `${canonical}#app`,
      name: meta?.title || 'Nén Ảnh, PDF & Nhúng Metadata Photoshop | PH47 DESIGN',
      description: meta?.seoDescription || meta?.subtitle || '',
      url: canonical,
      applicationCategory: 'MultimediaApplication',
      operatingSystem: 'All',
      browserRequirements: 'Requires HTML5 Canvas and JavaScript',
      inLanguage,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'VND',
      },
      featureList: [
        'JPEG, WebP, PNG image compression & resizing',
        'PDF page optimization with configurable DPI & JPEG quality',
        'Adobe Photoshop XMP metadata embedding (JPEG APP1, WebP VP8X, PNG iTXt)',
        'EXIF & XMP GPS geotagging',
        'Before/After split-slider comparison',
        'Batch SEO filename normalization & ZIP export',
      ],
      provider: {
        '@type': 'Organization',
        '@id': `${base}/#organization`,
        name: settings.brandName,
      },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${canonical}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: settings.brandName, item: `${base}${localizePath('/', normLang)}` },
        { '@type': 'ListItem', position: 2, name: tUi(normLang, 'navCompress'), item: canonical },
      ],
    },
  ]

  const faqs = Array.isArray(meta?.faqs) ? meta.faqs.filter((f) => f && f.q && f.a) : []
  if (faqs.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonical}#faq`,
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    })
  }

  return { '@context': 'https://schema.org', '@graph': graph }
}
