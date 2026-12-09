import { normalizeImageUrl } from '../../shared/blogSeo.js'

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
  if (settings?.siteOrigin && /^https?:\/\//i.test(settings.siteOrigin)) {
    return settings.siteOrigin.replace(/\/+$/, '')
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
  robots = 'index, follow',
  ogType = 'website',
  image = '/images/og-default.webp',
  jsonLd = null,
  settings = null,
}) {
  if (typeof document === 'undefined') return
  const origin = getEffectiveOrigin(settings)
  const resolvedCanonical =
    canonicalUrl && /^https?:\/\//i.test(canonicalUrl)
      ? canonicalUrl
      : `${origin}${canonicalPath || window.location.pathname}`
  const resolvedImage = normalizeImageUrl(image || settings?.defaultShareImage || '/images/og-default.webp', origin)

  document.title = title || settings?.seoTitle || 'PH_47 DESIGN'
  setMeta('meta[name="description"]', 'name', 'description', description || settings?.seoDescription || '')
  setMeta('meta[name="robots"]', 'name', 'robots', robots)
  setCanonical(resolvedCanonical)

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
