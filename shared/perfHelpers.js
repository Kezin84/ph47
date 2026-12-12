/**
 * PH47 DESIGN — Performance Helpers (Card Thumbnails & Slim List Payloads)
 * Keeps homepage & listing pages ultra-fast even with hundreds of Projects, Products, and Blog Posts across 6 languages.
 */

import { estimateReadingMinutes } from './blogSeo.js'
import { sanitizePublicSettings } from './zaloBot.js'
import { extractLangAndPath } from './i18n.js'

/**
 * Downscales Cloudinary delivery URLs for grid card thumbnails (e.g. w_760 instead of w_1600)
 * cutting card image bytes by ~60-75% while keeping detail views razor-sharp at full w_1600.
 */
export function toCardThumbUrl(url = '', width = 760) {
  const clean = String(url || '').trim()
  if (!clean || !clean.includes('res.cloudinary.com') || !clean.includes('/image/upload/')) {
    return clean
  }
  const safeW = Math.max(320, Math.min(1600, Math.round(Number(width) || 760)))
  // Replace existing w_XXXX inside transformation segment
  if (/\/image\/upload\/[^/]*w_\d+[^/]*\//.test(clean)) {
    return clean.replace(/(\/image\/upload\/[^/]*)w_\d+([^/]*\/)/, `$1w_${safeW}$2`)
  }
  if (clean.includes('/image/upload/f_auto')) {
    return clean.replace('/image/upload/f_auto', `/image/upload/f_auto,w_${safeW},c_limit`)
  }
  return clean.replace('/image/upload/', `/image/upload/f_auto,q_auto:good,w_${safeW},c_limit/`)
}

function slimTranslations(rawTranslations, keepKeys = []) {
  if (!rawTranslations || typeof rawTranslations !== 'object') return undefined
  const out = {}
  for (const [langCode, obj] of Object.entries(rawTranslations)) {
    if (!obj || typeof obj !== 'object') continue
    const slimObj = {}
    for (const k of keepKeys) {
      if (obj[k]) slimObj[k] = obj[k]
    }
    if (Object.keys(slimObj).length) out[langCode] = slimObj
  }
  return Object.keys(out).length ? out : undefined
}

export function slimProjectForList(prj) {
  if (!prj || typeof prj !== 'object') return prj
  const translations = slimTranslations(prj.translations, ['title', 'summary'])
  return {
    id: prj.id,
    _key: prj._key,
    slug: prj.slug,
    title: prj.title,
    categoryId: prj.categoryId,
    categorySlug: prj.categorySlug,
    categoryName: prj.categoryName,
    coverImage: prj.coverImage,
    coverAlt: prj.coverAlt,
    ...(prj.coverFocal ? { coverFocal: prj.coverFocal } : {}),
    style: prj.style,
    area: prj.area,
    location: prj.location,
    year: prj.year,
    scale: prj.scale,
    deliveryStatus: prj.deliveryStatus || '',
    budget: prj.budget || '',
    duration: prj.duration || '',
    summary: prj.summary,
    featured: prj.featured,
    status: prj.status,
    sortOrder: prj.sortOrder,
    createdAt: prj.createdAt,
    updatedAt: prj.updatedAt,
    ...(translations ? { translations } : {}),
    _slim: true,
  }
}

export function slimProductForList(prd) {
  if (!prd || typeof prd !== 'object') return prd
  const translations = slimTranslations(prd.translations, ['name', 'summary', 'material'])
  return {
    id: prd.id,
    _key: prd._key,
    slug: prd.slug,
    name: prd.name,
    sku: prd.sku,
    categoryId: prd.categoryId,
    categorySlug: prd.categorySlug,
    categoryName: prd.categoryName,
    coverImage: prd.coverImage,
    coverAlt: prd.coverAlt,
    ...(prd.coverFocal ? { coverFocal: prd.coverFocal } : {}),
    price: prd.price,
    priceText: prd.priceText,
    material: prd.material,
    colorTone: prd.colorTone,
    dimensions: prd.dimensions,
    summary: prd.summary,
    featured: prd.featured,
    status: prd.status,
    sortOrder: prd.sortOrder,
    createdAt: prd.createdAt,
    updatedAt: prd.updatedAt,
    ...(translations ? { translations } : {}),
    _slim: true,
  }
}

export function slimBlogPostForList(post) {
  if (!post || typeof post !== 'object') return post
  const translations = slimTranslations(post.translations, ['Title', 'Excerpt'])
  const readingMinutes =
    Number(post._readingMinutes) || estimateReadingMinutes(post.Content_HTML || post.Excerpt || '')
  return {
    ID: post.ID,
    _key: post._key,
    Slug: post.Slug,
    Title: post.Title,
    Excerpt: post.Excerpt,
    Category_ID: post.Category_ID,
    Category_Name: post.Category_Name,
    Category_Slug: post.Category_Slug,
    Featured_Image: post.Featured_Image,
    Featured_Alt: post.Featured_Alt,
    ...(post.Featured_Focal ? { Featured_Focal: post.Featured_Focal } : {}),
    Author_ID: post.Author_ID,
    Author: post.Author,
    Author_Role: post.Author_Role,
    Tags: post.Tags,
    Status: post.Status,
    Pinned: post.Pinned,
    Sort_order: post.Sort_order,
    Published_at: post.Published_at,
    Updated_at: post.Updated_at,
    Created_at: post.Created_at,
    _readingMinutes: readingMinutes,
    ...(translations ? { translations } : {}),
    _slim: true,
  }
}

/**
 * Builds a compact, route-aware SSR hydration payload for `window.__PH47_DATA__`:
 * - Keeps the exact active detail entity FULL for 0ms detail rendering
 * - Slims every other project, product, and blog post (strips heavy HTML/gallery/FAQ/6-lang bodies)
 */
export function buildSlimHydrationPayload(data, pathname = '/') {
  const { basePath } = extractLangAndPath(pathname || '/')

  const prjMatch = basePath.match(/^\/du-an\/([^/]+)$/)
  const activePrjSlug = prjMatch && prjMatch[1] !== 'danh-muc' ? prjMatch[1] : ''

  const prdMatch = basePath.match(/^\/san-pham\/([^/]+)$/)
  const activePrdSlug = prdMatch && prdMatch[1] !== 'danh-muc' ? prdMatch[1] : ''

  const blogMatch = basePath.match(/^\/blog\/([^/]+)$/)
  const activeBlogSlug = blogMatch && blogMatch[1] !== 'danh-muc' ? blogMatch[1] : ''

  return {
    hasAnyRemote: data.hasAnyRemote,
    settings: sanitizePublicSettings(data.settings),
    projectCategories: data.projectCategories,
    projects: (data.projects || []).map((p) =>
      activePrjSlug && p.slug === activePrjSlug ? p : slimProjectForList(p),
    ),
    productCategories: data.productCategories,
    products: (data.products || []).map((p) =>
      activePrdSlug && p.slug === activePrdSlug ? p : slimProductForList(p),
    ),
    blogCategories: data.blogCategories,
    blogPosts: (data.blogPosts || []).map((p) =>
      activeBlogSlug && p.Slug === activeBlogSlug ? p : slimBlogPostForList(p),
    ),
  }
}
