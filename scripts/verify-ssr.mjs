const base = process.argv[2] || 'http://127.0.0.1:8787'

const urls = [
  '/',
  '/en',
  '/zh',
  '/ko',
  '/ja',
  '/de',
  '/du-an',
  '/en/du-an',
  '/du-an/biet-thu-tan-co-dien-3-tang-mai-kinh',
  '/san-pham',
  '/de/san-pham',
  '/san-pham/ban-giam-doc-monolith-xam-da',
  '/blog',
  '/blog/danh-muc/cam-nang-kien-truc',
  '/blog/thiet-ke-noi-that-tong-xam-kem',
  '/gioi-thieu',
  '/lien-he',
  '/ja/lien-he',
  '/admin',
  '/robots.txt',
  '/sitemap_index.xml',
  '/page-sitemap.xml',
  '/post-sitemap.xml',
  '/product-sitemap.xml',
  '/project-sitemap.xml',
  '/llms.txt',
  '/llms-full.txt',
]

const EXPECTED_HREFLANGS = ['vi', 'en', 'zh-Hans', 'ko', 'ja', 'de', 'x-default']
const EXPECTED_HTML_LANG = {
  '/': 'vi',
  '/en': 'en',
  '/zh': 'zh-Hans',
  '/ko': 'ko',
  '/ja': 'ja',
  '/de': 'de',
  '/en/du-an': 'en',
  '/de/san-pham': 'de',
  '/ja/lien-he': 'ja',
}

let okAll = true
for (const p of urls) {
  const res = await fetch(base + p, {
    headers: { 'User-Agent': 'Googlebot/2.1 (+http://www.google.com/bot.html)' },
  })
  const text = await res.text()
  const ct = res.headers.get('content-type') || ''
  let info = ''
  if (ct.includes('text/html')) {
    const htmlLang = (text.match(/<html[^>]+lang="([^"]+)"/i) || [])[1] || ''
    const title = (text.match(/<title>(.*?)<\/title>/i) || [])[1] || ''
    const canonical = (text.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i) || [])[1] || ''
    const robots = (text.match(/<meta[^>]+name="robots"[^>]+content="([^"]+)"/i) || [])[1] || ''
    const ogLocale = (text.match(/<meta[^>]+property="og:locale"[^>]+content="([^"]+)"/i) || [])[1] || ''
    const hreflangMatches = [...text.matchAll(/<link[^>]+rel="alternate"[^>]+hreflang="([^"]+)"/gi)].map((m) => m[1])
    const hasJsonLd = text.includes('application/ld+json')
    const hasSsr = text.includes('seo-ssr-shell')
    const appSlice = (text.match(/<div id="app">[\s\S]*?<\/body>/i) || [''])[0]
    const linkCount = (appSlice.match(/<a\b/gi) || []).length
    const imgCount = (appSlice.match(/<img\b/gi) || []).length

    info = `lang=${htmlLang} og=${ogLocale} hreflangs=${hreflangMatches.length} <a>=${linkCount} <img>=${imgCount} title="${title.slice(0, 28)}" jsonld=${hasJsonLd} ssr=${hasSsr}`

    if (EXPECTED_HTML_LANG[p] && htmlLang !== EXPECTED_HTML_LANG[p]) {
      console.error(`  [FAIL] ${p} expected html lang=${EXPECTED_HTML_LANG[p]}, got ${htmlLang}`)
      okAll = false
    }

    if (p === '/blog/thiet-ke-noi-that-tong-xam-kem') {
      const has3Nodes =
        text.includes('BlogPosting') && text.includes('BreadcrumbList') && text.includes('FAQPage')
      info += ` 3node=${has3Nodes}`
      if (!has3Nodes) okAll = false
    }

    if (p === '/admin') {
      const xRobots = res.headers.get('x-robots-tag') || ''
      if (!robots.includes('noindex') || !xRobots.includes('noindex') || hreflangMatches.length > 0) {
        okAll = false
      }
    } else {
      const allHreflangsPresent = EXPECTED_HREFLANGS.every((hl) => hreflangMatches.includes(hl))
      if (!hasSsr || !hasJsonLd || !allHreflangsPresent || linkCount === 0 || imgCount === 0) {
        console.error(`  [FAIL] ${p} ssr=${hasSsr} jsonld=${hasJsonLd} <a>=${linkCount} <img>=${imgCount} hreflangs=${hreflangMatches.join(',')}`)
        okAll = false
      }
    }
  } else {
    info = `ct=${ct.split(';')[0]} len=${text.length}`
    if (p === '/page-sitemap.xml') {
      const hasXhtml = text.includes('xhtml:link') && text.includes('hreflang="zh-Hans"') && text.includes('/de')
      info += ` xhtmlHreflang=${hasXhtml}`
      if (!hasXhtml) okAll = false
    }
  }
  if (res.status !== 200) okAll = false
  console.log(`${res.status} ${p.padEnd(44)} ${info}`)
}

console.log('\nALL SSR & 6-LANG SEO/GEO CHECKS PASSED:', okAll)
if (!okAll) process.exit(1)
