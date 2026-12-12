/**
 * Centralized GA4 & Meta Pixel Conversion Tracking + Zalo URL Resolver for PH47 DESIGN.
 * Zero third-party overhead when Meta Pixel ID is not configured in Admin.
 */
import { getActiveSocialLinks } from '../../shared/siteDefaults.js'

let loadedPixelId = ''

export function initMetaPixel(pixelId) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  const cleanId = String(pixelId || '').replace(/[^0-9]/g, '').trim()
  if (!cleanId || cleanId === loadedPixelId) return

  const p = String(window.location.pathname || '')
  if (p === '/admin' || p.startsWith('/admin/') || p === '/login') return

  loadedPixelId = cleanId
  if (!window.fbq) {
    /* eslint-disable */
    ;(function (f, b, e, v, n, t, s) {
      if (f.fbq) return
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments)
      }
      if (!f._fbq) f._fbq = n
      n.push = n
      n.loaded = true
      n.version = '2.0'
      n.queue = []
      t = b.createElement(e)
      t.async = true
      t.src = v
      s = b.getElementsByTagName(e)[0]
      s?.parentNode?.insertBefore(t, s)
    })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js')
    /* eslint-enable */
  }
  try {
    window.fbq('init', cleanId)
    window.fbq('track', 'PageView')
  } catch {
    // ignore pixel errors
  }
}

export function trackMetaPageView() {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function' || !loadedPixelId) return
  try {
    window.fbq('track', 'PageView')
  } catch {
    // ignore
  }
}

/**
 * Fires unified conversion event to GA4 (gtag) and Meta Pixel (fbq) if active.
 * Supported event names:
 *  - 'generate_lead'       -> GA4 generate_lead + FB Lead
 *  - 'click_call'          -> GA4 click_call + FB Contact
 *  - 'click_zalo'          -> GA4 click_zalo + FB Contact
 *  - 'open_consult_modal'  -> GA4 open_consult_modal
 *  - 'estimate_cost'       -> GA4 estimate_cost
 */
export function trackEvent(eventName, params = {}) {
  if (typeof window === 'undefined') return
  const cleanName = String(eventName || '').trim()
  if (!cleanName) return

  const p = String(window.location.pathname || '')
  if (p === '/admin' || p.startsWith('/admin/') || p === '/login') return

  const payload = {
    page_path: window.location.pathname,
    ...params,
  }

  if (typeof window.gtag === 'function') {
    try {
      window.gtag('event', cleanName, payload)
    } catch {
      // ignore
    }
  }

  if (typeof window.fbq === 'function' && loadedPixelId) {
    try {
      if (cleanName === 'generate_lead') {
        window.fbq('track', 'Lead', {
          content_name: payload.service || payload.source_type || 'PH47 Consultation',
          content_category: payload.source_type || 'lead',
        })
      } else if (cleanName === 'click_call' || cleanName === 'click_zalo') {
        window.fbq('track', 'Contact', {
          content_name: cleanName === 'click_zalo' ? 'Zalo' : 'Hotline',
          source: payload.source || 'web',
        })
      }
    } catch {
      // ignore
    }
  }
}

/**
 * Resolves the primary Zalo link for 1-tap Zalo CTAs across the entire site.
 */
export function getPrimaryZaloUrl(settings = {}) {
  const socials = getActiveSocialLinks(settings)
  const zaloItem = socials.find((x) => x.platform === 'zalo' && String(x.url || '').trim())
  if (zaloItem?.url) return String(zaloItem.url).trim()
  if (String(settings?.zaloUrl || '').trim()) return String(settings.zaloUrl).trim()
  const rawPhone = String(settings?.hotlineRaw || settings?.hotline || '').replace(/[^0-9]/g, '')
  return rawPhone ? `https://zalo.me/${rawPhone}` : 'https://zalo.me/0702777857'
}

/**
 * Detects embeddable short-video platforms (YouTube, YouTube Shorts, TikTok, MP4/WebM).
 */
export function parseVideoEmbed(rawUrl = '') {
  const url = String(rawUrl || '').trim()
  if (!url) return { type: 'none', url: '', embedUrl: '', thumbUrl: '' }

  // Direct MP4 / WebM / Cloudinary video
  if (/\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url) || /res\.cloudinary\.com\/[^/]+\/video\//i.test(url)) {
    return { type: 'video', url, embedUrl: url, thumbUrl: '' }
  }

  // YouTube & YouTube Shorts
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i,
  )
  if (ytMatch?.[1]) {
    const id = ytMatch[1]
    return {
      type: 'youtube',
      id,
      url,
      embedUrl: `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`,
      thumbUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    }
  }

  // TikTok
  const ttMatch = url.match(/tiktok\.com\/(?:@[^/]+\/video\/|v\/|embed\/v2\/)(\d+)/i)
  if (ttMatch?.[1]) {
    const id = ttMatch[1]
    return {
      type: 'tiktok',
      id,
      url,
      embedUrl: `https://www.tiktok.com/embed/v2/${id}`,
      thumbUrl: '',
    }
  }

  return { type: 'external', url, embedUrl: '', thumbUrl: '' }
}
