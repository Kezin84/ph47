const base = process.argv[2] || 'http://127.0.0.1:8787'

const urls = [
  '/',
  '/du-an',
  '/du-an/biet-thu-tan-co-dien-3-tang-mai-kinh',
  '/san-pham',
  '/san-pham/ban-giam-doc-monolith-xam-da',
  '/blog',
  '/blog/danh-muc/cam-nang-kien-truc',
  '/blog/thiet-ke-noi-that-tong-xam-kem',
  '/gioi-thieu',
  '/lien-he',
  '/admin',
  '/robots.txt',
  '/sitemap_index.xml',
  '/post-sitemap.xml',
  '/product-sitemap.xml',
  '/project-sitemap.xml',
  '/llms.txt',
  '/llms-full.txt',
]

let okAll = true
for (const p of urls) {
  const res = await fetch(base + p, {
    headers: { 'User-Agent': 'Googlebot/2.1 (+http://www.google.com/bot.html)' },
  })
  const text = await res.text()
  const ct = res.headers.get('content-type') || ''
  let info = ''
  if (ct.includes('text/html')) {
    const title = (text.match(/<title>(.*?)<\/title>/i) || [])[1] || ''
    const canonical = (text.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i) || [])[1] || ''
    const robots = (text.match(/<meta[^>]+name="robots"[^>]+content="([^"]+)"/i) || [])[1] || ''
    const hasJsonLd = text.includes('application/ld+json')
    const hasSsr = text.includes('seo-ssr-shell')
    info = `title="${title.slice(0, 44)}" canonical=${canonical} jsonld=${hasJsonLd} ssr=${hasSsr} robots=${robots}`
    if (p === '/blog/thiet-ke-noi-that-tong-xam-kem') {
      const has3Nodes =
        text.includes('BlogPosting') && text.includes('BreadcrumbList') && text.includes('FAQPage')
      info += ` 3node=${has3Nodes}`
      if (!has3Nodes) okAll = false
    }
    if (p === '/admin') {
      const xRobots = res.headers.get('x-robots-tag') || ''
      if (!robots.includes('noindex') || !xRobots.includes('noindex')) okAll = false
    } else if (!hasSsr || !hasJsonLd) {
      okAll = false
    }
  } else {
    info = `ct=${ct.split(';')[0]} len=${text.length}`
  }
  if (res.status !== 200) okAll = false
  console.log(`${res.status} ${p.padEnd(44)} ${info}`)
}

console.log('\nALL SSR & SEO/GEO CHECKS PASSED:', okAll)
if (!okAll) process.exit(1)
