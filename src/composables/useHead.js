import { normalizeImageUrl } from '../../shared/blogSeo.js'
import {
  DEFAULT_LANG,
  LANG_META,
  normalizeLang,
  extractLangAndPath,
  localizePath,
  buildHreflangLinks,
} from '../../shared/i18n.js'

function setMeta(selector, attrName, attrValue, content) {
  let el = document.head.querySelector(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attrName, attrValue)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content || '')
}

function setCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

function setHreflangLinks(basePath, origin, enabled) {
  const existing = document.head.querySelectorAll('link[rel="alternate"][hreflang]')
  existing.forEach((node) => node.remove())
  if (!enabled || !origin) return
  const links = buildHreflangLinks(basePath, origin)
  for (const item of links) {
    const el = document.createElement('link')
    el.setAttribute('rel', 'alternate')
    el.setAttribute('hreflang', item.hreflang)
    el.setAttribute('href', item.href)
    document.head.appendChild(el)
  }
}

function setJsonLd(jsonLdObj) {
  const existing = document.head.querySelectorAll('script[type="application/ld+json"]')
  existing.forEach((node) => node.remove())
  if (!jsonLdObj) return
  const script = document.createElement('script')
  script.type = 'application/ld+json'
  script.id = 'ph47-jsonld'
  script.textContent = JSON.stringify(jsonLdObj)
  document.head.appendChild(script)
}

export function getEffectiveOrigin(settings) {
  const raw = String(settings?.siteOrigin || '').trim()
  if (raw) {
    if (/^https?:\/\//i.test(raw)) {
      try {
        return new URL(raw).origin.replace(/\/+$/, '')
      } catch {
        // fall through
      }
    } else if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(raw)) {
      try {
        return new URL(`https://${raw}`).origin.replace(/\/+$/, '')
      } catch {
        // fall through
      }
    }
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, '')
  }
  return ''
}

export function applyPageHead({
  title,
  description,
  canonicalPath,
  canonicalUrl,
  basePath,
  lang,
  robots = 'index, follow',
  ogType = 'website',
  image = '/images/og-default.webp',
  jsonLd = null,
  settings = null,
}) {
  if (typeof document === 'undefined') return
  const origin = getEffectiveOrigin(settings)
  const currentPathname = typeof window !== 'undefined' ? window.location.pathname : '/'
  const extracted = extractLangAndPath(canonicalPath || currentPathname)
  const normLang = normalizeLang(lang || extracted.lang || DEFAULT_LANG)
  const cleanBasePath = basePath ? extractLangAndPath(basePath).basePath : extracted.basePath
  const langMeta = LANG_META[normLang] || LANG_META[DEFAULT_LANG]

  const isNoIndex = String(robots || '').toLowerCase().includes('noindex')
  const resolvedCanonical =
    canonicalUrl && /^https?:\/\//i.test(canonicalUrl) && normLang === DEFAULT_LANG
      ? canonicalUrl
      : `${origin}${isNoIndex ? canonicalPath || currentPathname : localizePath(cleanBasePath, normLang)}`
  const resolvedImage = normalizeImageUrl(image || settings?.defaultShareImage || '/images/og-default.webp', origin)

  document.documentElement.setAttribute('lang', langMeta.htmlLang)
  document.title = title || settings?.seoTitle || 'PH_47 DESIGN'
  setMeta('meta[name="description"]', 'name', 'description', description || settings?.seoDescription || '')
  setMeta('meta[name="robots"]', 'name', 'robots', robots)
  setCanonical(resolvedCanonical)
  setHreflangLinks(cleanBasePath, origin, !isNoIndex)

  setMeta('meta[property="og:locale"]', 'property', 'og:locale', langMeta.ogLocale)
  setMeta('meta[property="og:type"]', 'property', 'og:type', ogType)
  setMeta('meta[property="og:title"]', 'property', 'og:title', title || settings?.seoTitle || '')
  setMeta('meta[property="og:description"]', 'property', 'og:description', description || '')
  setMeta('meta[property="og:url"]', 'property', 'og:url', resolvedCanonical)
  setMeta('meta[property="og:image"]', 'property', 'og:image', resolvedImage)

  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title || '')
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description || '')
  setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', resolvedImage)

  setJsonLd(jsonLd)
}
