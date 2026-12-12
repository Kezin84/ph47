import { normalizeImageUrl } from '../../shared/blogSeo.js'
import { resolveFaviconPreviewUrl } from '../../shared/siteDefaults.js'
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
  document.title = title || settings?.seoTitle || 'PH47 DESIGN'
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

/**
 * Syncs browser tab & touch favicon tags in real time when settings.faviconUrl is customized in CMS.
 * Static SSR/crawlers always get clean same-origin URLs (/favicon.ico, /favicon-48x48.png, etc.).
 */
export function applyDocumentFavicon(settings = null) {
  if (typeof document === 'undefined') return
  const customRaw = String(settings?.faviconUrl || '').trim()
  const isCustom = Boolean(customRaw)
  const isCustomSvg = isCustom && /\.svg(\?.*)?$/i.test(customRaw)

  const upsertIcon = (selector, attrs) => {
    let el = document.head.querySelector(selector)
    if (!el) {
      el = document.createElement('link')
      document.head.appendChild(el)
    }
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, v)
    }
  }

  const href48 = isCustom ? resolveFaviconPreviewUrl(settings, 48) : '/favicon-48x48.png'
  const href96 = isCustom ? resolveFaviconPreviewUrl(settings, 96) : '/favicon-96x96.png'
  const href192 = isCustom ? resolveFaviconPreviewUrl(settings, 192) : '/favicon-192x192.png'
  const hrefApple = isCustom ? resolveFaviconPreviewUrl(settings, 180) : '/apple-touch-icon.png'

  upsertIcon('link[rel="icon"][sizes="48x48"][type="image/png"]', {
    rel: 'icon',
    type: 'image/png',
    sizes: '48x48',
    href: href48,
  })
  upsertIcon('link[rel="icon"][sizes="96x96"][type="image/png"]', {
    rel: 'icon',
    type: 'image/png',
    sizes: '96x96',
    href: href96,
  })
  upsertIcon('link[rel="icon"][sizes="192x192"][type="image/png"]', {
    rel: 'icon',
    type: 'image/png',
    sizes: '192x192',
    href: href192,
  })
  upsertIcon('link[rel="apple-touch-icon"]', {
    rel: 'apple-touch-icon',
    sizes: '180x180',
    href: hrefApple,
  })

  const svgLink = document.head.querySelector('link[rel="icon"][type="image/svg+xml"]')
  if (isCustom && !isCustomSvg) {
    if (svgLink) svgLink.remove()
  } else {
    upsertIcon('link[rel="icon"][type="image/svg+xml"]', {
      rel: 'icon',
      type: 'image/svg+xml',
      href: isCustomSvg ? customRaw : '/favicon.svg',
    })
  }
}
