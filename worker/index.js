import { DEFAULT_SITE_SETTINGS, FIREBASE_RTDB_URL } from '../shared/siteDefaults.js'
import {
  signCloudinaryParams,
  buildOptimizedCloudinaryUrl,
  extractCloudinaryPublicId,
  verifyFirebaseAdminToken,
} from '../shared/cloudinarySign.js'
import {
  SEED_PROJECT_CATEGORIES,
  SEED_PRODUCT_CATEGORIES,
  SEED_PROJECTS,
  SEED_PRODUCTS,
  SEED_BLOG_CATEGORIES,
  SEED_BLOG_POSTS,
} from '../shared/seedData.js'
import {
  escapeHtml,
  stripHtml,
  sanitizeBlogHtml,
  extractTocAndInjectHeadingIds,
  normalizeImageUrl,
  formatPriceVnd,
  parseFaqItems,
  parseReferences,
  buildHomeJsonLd,
  buildCollectionJsonLd,
  buildBlogJsonLd,
  buildProjectJsonLd,
  buildProductJsonLd,
} from '../shared/blogSeo.js'

function mapToArray(val) {
  if (!val) return []
  if (Array.isArray(val)) return val.filter(Boolean)
  return Object.values(val).filter(Boolean)
}

function getOrigin(request, env, settings) {
  const fromSetting = String(settings?.siteOrigin || '').trim()
  if (/^https?:\/\//i.test(fromSetting)) return fromSetting.replace(/\/+$/, '')
  const fromEnv = String(env?.SITE_ORIGIN || '').trim()
  if (/^https?:\/\//i.test(fromEnv)) return fromEnv.replace(/\/+$/, '')
  return new URL(request.url).origin.replace(/\/+$/, '')
}

async function fetchRtdbJson(rtdbUrl, path) {
  try {
    const resp = await fetch(`${rtdbUrl.replace(/\/+$/, '')}/${path}.json`, {
      signal: typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(2500) : undefined,
      cf: { cacheTtl: 60, cacheEverything: true },
    })
    if (!resp.ok) return null
    return await resp.json()
  } catch {
    return null
  }
}

async function loadSiteData(env) {
  const rtdbUrl = String(env?.FIREBASE_RTDB_URL || FIREBASE_RTDB_URL).replace(/\/+$/, '')
  const [
    settingsVal,
    projCatsVal,
    projsVal,
    prodCatsVal,
    prodsVal,
    blogCatsVal,
    blogPostsVal,
  ] = await Promise.all([
    fetchRtdbJson(rtdbUrl, 'settings'),
    fetchRtdbJson(rtdbUrl, 'project_categories'),
    fetchRtdbJson(rtdbUrl, 'projects'),
    fetchRtdbJson(rtdbUrl, 'product_categories'),
    fetchRtdbJson(rtdbUrl, 'products'),
    fetchRtdbJson(rtdbUrl, 'blog_categories'),
    fetchRtdbJson(rtdbUrl, 'blog_posts'),
  ])

  const settings = settingsVal ? { ...DEFAULT_SITE_SETTINGS, ...settingsVal } : { ...DEFAULT_SITE_SETTINGS }
  const projCats = mapToArray(projCatsVal)
  const projs = mapToArray(projsVal)
  const prodCats = mapToArray(prodCatsVal)
  const prods = mapToArray(prodsVal)
  const blogCats = mapToArray(blogCatsVal)
  const blogPosts = mapToArray(blogPostsVal)

  const hasAnyRemote = Boolean(
    settingsVal || projCatsVal || projsVal || prodCatsVal || prodsVal || blogCatsVal || blogPostsVal,
  )

  return {
    hasAnyRemote,
    settings,
    projectCategories: (projCats.length ? projCats : SEED_PROJECT_CATEGORIES).sort(
      (a, b) => (a.order || 99) - (b.order || 99),
    ),
    projects: (projs.length ? projs : SEED_PROJECTS)
      .filter((p) => p.status !== 'draft' && p.status !== 'hidden')
      .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999)),
    productCategories: (prodCats.length ? prodCats : SEED_PRODUCT_CATEGORIES).sort(
      (a, b) => (a.order || 99) - (b.order || 99),
    ),
    products: (prods.length ? prods : SEED_PRODUCTS)
      .filter((p) => p.status !== 'draft' && p.status !== 'hidden')
      .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999)),
    blogCategories: (blogCats.length ? blogCats : SEED_BLOG_CATEGORIES).sort(
      (a, b) => (a.Order ?? 99) - (b.Order ?? 99),
    ),
    blogPosts: (blogPosts.length ? blogPosts : SEED_BLOG_POSTS)
      .filter((p) => p.Status === 'published' && !String(p.Robots || '').toLowerCase().includes('noindex'))
      .sort((a, b) => (b.Pinned ? 1 : 0) - (a.Pinned ? 1 : 0) || (a.Sort_order ?? 999) - (b.Sort_order ?? 999)),
  }
}

function base64ToUint8Array(b64) {
  const clean = String(b64 || '').replace(/^data:[^;]+;base64,/, '')
  const binary = atob(clean)
  const len = binary.length
  const bytes = new Uint8Array(len)
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

async function handleMediaRequest(request, env, ctx, mediaId) {
  const cache = caches.default
  const cached = await cache.match(request)
  if (cached) return cached

  const rtdbUrl = String(env?.FIREBASE_RTDB_URL || FIREBASE_RTDB_URL).replace(/\/+$/, '')
  const data = await fetchRtdbJson(rtdbUrl, `media/${encodeURIComponent(mediaId)}`)
  if (!data || !data.base64) {
    return new Response('Media Not Found', { status: 404 })
  }

  const bytes = base64ToUint8Array(data.base64)
  const response = new Response(bytes, {
    status: 200,
    headers: {
      'Content-Type': data.mime || 'image/webp',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
  if (ctx?.waitUntil) ctx.waitUntil(cache.put(request, response.clone()))
  return response
}

function buildRobotsTxt(origin) {
  return `User-agent: *
Allow: /
Disallow: /admin
Disallow: /login
Disallow: /api/

# Explicit allow for AI Search & Citation Crawlers (GEO)
User-agent: OAI-SearchBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: GPTBot
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: Perplexity-User
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: Claude-SearchBot
Allow: /
User-agent: Google-Extended
Allow: /
User-agent: Applebot-Extended
Allow: /

Sitemap: ${origin}/sitemap_index.xml
`
}

function toIsoDate(ts) {
  try {
    return new Date(ts || Date.now()).toISOString()
  } catch {
    return new Date().toISOString()
  }
}

function xmlEscape(str = '') {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function buildSitemapIndexXml(origin) {
  const now = new Date().toISOString()
  const children = [
    'page-sitemap.xml',
    'category-sitemap.xml',
    'project-sitemap.xml',
    'product-sitemap.xml',
    'post-sitemap.xml',
  ]
  const body = children
    .map(
      (name) =>
        `  <sitemap>\n    <loc>${xmlEscape(`${origin}/${name}`)}</loc>\n    <lastmod>${now}</lastmod>\n  </sitemap>`,
    )
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>`
}

function buildUrlSetXml(entries) {
  const body = entries
    .map((e) => {
      const imgTag = e.image
        ? `\n    <image:image>\n      <image:loc>${xmlEscape(e.image)}</image:loc>${
            e.imageTitle ? `\n      <image:title>${xmlEscape(e.imageTitle)}</image:title>` : ''
          }\n    </image:image>`
        : ''
      return `  <url>\n    <loc>${xmlEscape(e.loc)}</loc>\n    <lastmod>${toIsoDate(e.lastmod)}</lastmod>${
        e.priority ? `\n    <priority>${e.priority}</priority>` : ''
      }${imgTag}\n  </url>`
    })
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${body}\n</urlset>`
}

function buildLlmsTxt(data, origin, full = false) {
  const { settings, projects, products, blogPosts } = data
  const lines = [
    `# ${settings.brandName}`,
    '',
    `> ${settings.seoDescription} Khu vực phục vụ: ${settings.serviceArea}. Giờ làm việc: ${settings.workingHours}.`,
    '',
    '## Thông tin chính thức (Official Entity Profile)',
    `- **Thương hiệu:** ${settings.brandName}`,
    `- **Website:** ${origin}`,
    `- **Địa chỉ:** ${settings.address}`,
    `- **Khu vực phục vụ:** ${settings.serviceArea}`,
    `- **Hotline / Zalo:** ${settings.hotline} (${settings.zaloUrl || ''})`,
    `- **Email:** ${settings.email}`,
    `- **Đơn giá thiết kế kiến trúc – nội thất:** ${settings.designPricingRange || '100.000 – 200.000 ₫ / m²'}`,
    ...(settings.mapLink ? [`- **Bản đồ Google Maps:** ${settings.mapLink}`] : []),
    ...(Array.isArray(settings.socialLinks)
      ? settings.socialLinks
          .filter((s) => s && s.enabled !== false && s.url)
          .map((s) => `- **${s.label || s.platform}:** ${s.url}`)
      : []),
    '',
    '## Trang cốt lõi (Core Pages)',
    `- [Trang chủ](${origin}/): ${settings.tagline}`,
    `- [Dự án Kiến trúc & Nội thất](${origin}/du-an): Bộ sưu tập công trình biệt thự, nhà phố, căn hộ và văn phòng.`,
    `- [Sản phẩm Nội thất May đo](${origin}/san-pham): Bàn giám đốc, đảo bếp đá nung kết, tủ âm tường và vách ốp kiến trúc.`,
    `- [Blog & Cẩm nang Kiến trúc](${origin}/blog): Kiến thức chuyên sâu phối màu xám – đà – kem, thiết kế biệt thự và văn phòng.`,
    `- [Giới thiệu](${origin}/gioi-thieu): Hồ sơ năng lực và triết lý thiết kế ${settings.brandName}.`,
    `- [Liên hệ](${origin}/lien-he): Đặt lịch khảo sát và nhận khái toán thiết kế thi công.`,
    '',
    '## Dự án tiêu biểu (Featured Projects)',
    ...projects.map(
      (p) => `- [${p.title}](${origin}/du-an/${p.slug}): ${p.summary} (${p.area || ''} · ${p.style || ''})`,
    ),
    '',
    '## Sản phẩm Nội thất May đo (Featured Products)',
    ...products.map(
      (p) =>
        `- [${p.name}](${origin}/san-pham/${p.slug}): ${formatPriceVnd(p.price, p.priceText)} — ${p.summary}`,
    ),
    '',
    '## Bài viết Blog đã xuất bản (Published Articles)',
    ...blogPosts.map(
      (p) => `- [${p.Title}](${origin}/blog/${p.Slug}): ${p.Excerpt}`,
    ),
  ]

  if (full) {
    lines.push('', '---', '', '## Chi tiết Nội dung Kiến thức (Full Knowledge Base)')
    for (const post of blogPosts) {
      lines.push(
        '',
        `### ${post.Title}`,
        `- URL: ${origin}/blog/${post.Slug}`,
        `- Chuyên mục: ${post.Category_Name}`,
        `- Tác giả: ${post.Author} (${post.Author_Role || ''})`,
        '',
        stripHtml(post.Content_HTML || ''),
      )
      const faqs = parseFaqItems(post.FAQ_Items)
      if (faqs.length) {
        lines.push('', '**FAQ:**')
        for (const f of faqs) {
          lines.push(`- **${f.q}** ${f.a}`)
        }
      }
    }
  } else {
    lines.push(
      '',
      '## Tài nguyên kỹ thuật',
      `- [Full Knowledge Base (llms-full.txt)](${origin}/llms-full.txt)`,
      `- [Sitemap Index](${origin}/sitemap_index.xml)`,
    )
  }

  return lines.join('\n')
}

function resolveRouteSeo(pathname, data, origin) {
  const { settings, projectCategories, projects, productCategories, products, blogCategories, blogPosts } = data
  const cleanPath = pathname.replace(/\/+$/, '') || '/'

  // Admin / Login -> noindex
  if (cleanPath.startsWith('/admin') || cleanPath.startsWith('/login')) {
    return {
      title: `Quản trị — ${settings.brandName}`,
      description: 'Khu vực quản trị nội bộ.',
      canonical: `${origin}${cleanPath}`,
      robots: 'noindex, nofollow',
      ogType: 'website',
      image: normalizeImageUrl(settings.defaultShareImage, origin),
      jsonLd: null,
      ssrHtml: '',
      noIndexHeader: true,
    }
  }

  // Blog Detail: /blog/:slug
  const blogDetailMatch = cleanPath.match(/^\/blog\/(?!danh-muc\/)([^/]+)$/)
  if (blogDetailMatch) {
    const slug = decodeURIComponent(blogDetailMatch[1])
    const post = blogPosts.find((p) => p.Slug === slug)
    if (post) {
      const cleanHtml = sanitizeBlogHtml(post.Content_HTML || '')
      const { htmlWithIds, tocItems } = extractTocAndInjectHeadingIds(cleanHtml, {
        maxLevel: Number(post.TOC_Max_Level) || 3,
      })
      const faqs = parseFaqItems(post.FAQ_Items)
      const refs = parseReferences(post.References)
      const tocHtml = tocItems.length
        ? `<nav aria-label="Mục lục"><ol>${tocItems
            .map((t) => `<li><a href="#${escapeHtml(t.id)}">${t.number}. ${escapeHtml(t.text)}</a></li>`)
            .join('')}</ol></nav>`
        : ''
      const faqHtml = faqs.length
        ? `<section><h2>Câu hỏi thường gặp</h2>${faqs
            .map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`)
            .join('')}</section>`
        : ''
      const refHtml = refs.length
        ? `<section><h3>Nguồn tham khảo</h3><ul>${refs
            .map((r) => `<li><a href="${escapeHtml(r.url)}" rel="noopener noreferrer">${escapeHtml(r.label)}</a></li>`)
            .join('')}</ul></section>`
        : ''
      const authorHtml = `<section><h3>${escapeHtml(post.Author || settings.brandName)}</h3><p>${escapeHtml(
        post.Author_Role || '',
      )}</p><p>${escapeHtml(post.Author_Bio || '')}</p></section>`

      return {
        title: post.SEO_Title || post.Title,
        description: post.SEO_Description || post.Excerpt,
        canonical:
          post.Canonical_URL && /^https?:\/\//i.test(post.Canonical_URL)
            ? post.Canonical_URL
            : `${origin}/blog/${post.Slug}`,
        robots: post.Robots || 'index, follow',
        ogType: 'article',
        image: normalizeImageUrl(post.Featured_Image || settings.defaultShareImage, origin),
        jsonLd: buildBlogJsonLd(post, settings, origin),
        ssrHtml: `<div class="seo-ssr-shell"><article><nav><a href="/">Trang chủ</a> › <a href="/blog">Blog</a> › <a href="/blog/danh-muc/${escapeHtml(
          post.Category_Slug,
        )}">${escapeHtml(post.Category_Name)}</a></nav><h1>${escapeHtml(post.Title)}</h1><p>${escapeHtml(
          post.Excerpt,
        )}</p>${tocHtml}${htmlWithIds}${faqHtml}${refHtml}${authorHtml}</article></div>`,
      }
    }
  }

  // Blog Category: /blog/danh-muc/:categorySlug
  const blogCatMatch = cleanPath.match(/^\/blog\/danh-muc\/([^/]+)$/)
  if (blogCatMatch) {
    const cSlug = decodeURIComponent(blogCatMatch[1])
    const cat = blogCategories.find((c) => c.Slug === cSlug)
    if (cat) {
      const catPosts = blogPosts.filter((p) => p.Category_Slug === cSlug)
      const title = `${cat.Name} — Blog ${settings.brandName}`
      return {
        title,
        description: cat.Description,
        canonical: `${origin}/blog/danh-muc/${cat.Slug}`,
        robots: 'index, follow',
        ogType: 'website',
        image: normalizeImageUrl(catPosts[0]?.Featured_Image || settings.defaultShareImage, origin),
        jsonLd: buildCollectionJsonLd({
          title,
          description: cat.Description,
          url: `/blog/danh-muc/${cat.Slug}`,
          breadcrumbs: [
            { name: settings.brandName, url: '/' },
            { name: 'Blog', url: '/blog' },
            { name: cat.Name, url: `/blog/danh-muc/${cat.Slug}` },
          ],
          origin,
          brandName: settings.brandName,
        }),
        ssrHtml: `<div class="seo-ssr-shell"><h1>${escapeHtml(cat.Name)}</h1><p>${escapeHtml(
          cat.Description,
        )}</p><ul>${catPosts
          .map((p) => `<li><a href="/blog/${escapeHtml(p.Slug)}">${escapeHtml(p.Title)}</a></li>`)
          .join('')}</ul></div>`,
      }
    }
  }

  // Blog List: /blog
  if (cleanPath === '/blog') {
    const title = `Blog & Cẩm nang Kiến trúc Nội thất — ${settings.brandName}`
    const description = `Tổng hợp bài viết chuyên sâu về thiết kế kiến trúc, phối màu nội thất xám – đà – kem và dự toán thi công từ ${settings.brandName}.`
    return {
      title,
      description,
      canonical: `${origin}/blog`,
      robots: 'index, follow',
      ogType: 'website',
      image: normalizeImageUrl(blogPosts[0]?.Featured_Image || settings.defaultShareImage, origin),
      jsonLd: buildCollectionJsonLd({
        title,
        description,
        url: '/blog',
        breadcrumbs: [
          { name: settings.brandName, url: '/' },
          { name: 'Blog', url: '/blog' },
        ],
        origin,
        brandName: settings.brandName,
      }),
      ssrHtml: `<div class="seo-ssr-shell"><h1>${escapeHtml(title)}</h1><p>${escapeHtml(
        description,
      )}</p><ul>${blogPosts
        .map((p) => `<li><a href="/blog/${escapeHtml(p.Slug)}">${escapeHtml(p.Title)}</a></li>`)
        .join('')}</ul></div>`,
    }
  }

  // Project Detail: /du-an/:slug
  const prjDetailMatch = cleanPath.match(/^\/du-an\/(?!danh-muc\/)([^/]+)$/)
  if (prjDetailMatch) {
    const slug = decodeURIComponent(prjDetailMatch[1])
    const prj = projects.find((p) => p.slug === slug)
    if (prj) {
      return {
        title: prj.seoTitle || `${prj.title} | ${settings.brandName}`,
        description: prj.seoDescription || prj.summary,
        canonical: `${origin}/du-an/${prj.slug}`,
        robots: 'index, follow',
        ogType: 'article',
        image: normalizeImageUrl(prj.coverImage || settings.defaultShareImage, origin),
        jsonLd: buildProjectJsonLd(prj, settings, origin),
        ssrHtml: `<div class="seo-ssr-shell"><article><h1>${escapeHtml(prj.title)}</h1><p>${escapeHtml(
          prj.summary,
        )}</p>${sanitizeBlogHtml(prj.descriptionHtml || '')}</article></div>`,
      }
    }
  }

  // Project Category or List
  if (cleanPath === '/du-an' || cleanPath.startsWith('/du-an/danh-muc/')) {
    const cSlug = cleanPath.replace('/du-an/danh-muc/', '')
    const cat = cleanPath.startsWith('/du-an/danh-muc/')
      ? projectCategories.find((c) => c.slug === decodeURIComponent(cSlug))
      : null
    const list = cat ? projects.filter((p) => p.categorySlug === cat.slug) : projects
    const title = cat
      ? `${cat.name} — Dự án ${settings.brandName}`
      : `Dự án Kiến trúc & Nội thất — ${settings.brandName}`
    const description = cat
      ? cat.description
      : `Tuyển chọn công trình thiết kế kiến trúc biệt thự, nhà phố, căn hộ và văn phòng bởi ${settings.brandName}.`
    const urlPath = cat ? `/du-an/danh-muc/${cat.slug}` : '/du-an'
    return {
      title,
      description,
      canonical: `${origin}${urlPath}`,
      robots: 'index, follow',
      ogType: 'website',
      image: normalizeImageUrl(list[0]?.coverImage || settings.defaultShareImage, origin),
      jsonLd: buildCollectionJsonLd({
        title,
        description,
        url: urlPath,
        breadcrumbs: [
          { name: settings.brandName, url: '/' },
          { name: 'Dự án', url: '/du-an' },
          ...(cat ? [{ name: cat.name, url: urlPath }] : []),
        ],
        origin,
        brandName: settings.brandName,
      }),
      ssrHtml: `<div class="seo-ssr-shell"><h1>${escapeHtml(title)}</h1><p>${escapeHtml(
        description,
      )}</p><ul>${list
        .map((p) => `<li><a href="/du-an/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a></li>`)
        .join('')}</ul></div>`,
    }
  }

  // Product Detail: /san-pham/:slug
  const prdDetailMatch = cleanPath.match(/^\/san-pham\/(?!danh-muc\/)([^/]+)$/)
  if (prdDetailMatch) {
    const slug = decodeURIComponent(prdDetailMatch[1])
    const prd = products.find((p) => p.slug === slug)
    if (prd) {
      return {
        title: prd.seoTitle || `${prd.name} | ${settings.brandName}`,
        description: prd.seoDescription || prd.summary,
        canonical: `${origin}/san-pham/${prd.slug}`,
        robots: 'index, follow',
        ogType: 'product',
        image: normalizeImageUrl(prd.coverImage || settings.defaultShareImage, origin),
        jsonLd: buildProductJsonLd(prd, settings, origin),
        ssrHtml: `<div class="seo-ssr-shell"><article><h1>${escapeHtml(prd.name)}</h1><p><strong>${escapeHtml(
          formatPriceVnd(prd.price, prd.priceText),
        )}</strong></p><p>${escapeHtml(prd.summary)}</p>${sanitizeBlogHtml(
          prd.descriptionHtml || '',
        )}</article></div>`,
      }
    }
  }

  // Product Category or List
  if (cleanPath === '/san-pham' || cleanPath.startsWith('/san-pham/danh-muc/')) {
    const cSlug = cleanPath.replace('/san-pham/danh-muc/', '')
    const cat = cleanPath.startsWith('/san-pham/danh-muc/')
      ? productCategories.find((c) => c.slug === decodeURIComponent(cSlug))
      : null
    const list = cat ? products.filter((p) => p.categorySlug === cat.slug) : products
    const title = cat
      ? `${cat.name} — Sản phẩm ${settings.brandName}`
      : `Sản phẩm Nội thất May đo — ${settings.brandName}`
    const description = cat
      ? cat.description
      : `Sản phẩm nội thất và hạng mục kiến trúc may đo cao cấp bởi ${settings.brandName}.`
    const urlPath = cat ? `/san-pham/danh-muc/${cat.slug}` : '/san-pham'
    return {
      title,
      description,
      canonical: `${origin}${urlPath}`,
      robots: 'index, follow',
      ogType: 'website',
      image: normalizeImageUrl(list[0]?.coverImage || settings.defaultShareImage, origin),
      jsonLd: buildCollectionJsonLd({
        title,
        description,
        url: urlPath,
        breadcrumbs: [
          { name: settings.brandName, url: '/' },
          { name: 'Sản phẩm', url: '/san-pham' },
          ...(cat ? [{ name: cat.name, url: urlPath }] : []),
        ],
        origin,
        brandName: settings.brandName,
      }),
      ssrHtml: `<div class="seo-ssr-shell"><h1>${escapeHtml(title)}</h1><p>${escapeHtml(
        description,
      )}</p><ul>${list
        .map((p) => `<li><a href="/san-pham/${escapeHtml(p.slug)}">${escapeHtml(p.name)}</a></li>`)
        .join('')}</ul></div>`,
    }
  }

  // About / Contact / Home
  const isAbout = cleanPath === '/gioi-thieu'
  const isContact = cleanPath === '/lien-he'
  const title = isAbout
    ? `Giới thiệu ${settings.brandName} — Studio Kiến trúc & Nội thất`
    : isContact
      ? `Liên hệ Tư vấn Kiến trúc — ${settings.brandName}`
      : settings.seoTitle
  const description = isAbout
    ? `Triết lý thiết kế, năng lực thi công kiến trúc và thông tin liên hệ chính thức của ${settings.brandName}.`
    : isContact
      ? `Liên hệ ${settings.brandName} qua hotline ${settings.hotline} để được tư vấn thiết kế kiến trúc, thi công nội thất và đặt đóng sản phẩm may đo.`
      : settings.seoDescription

  const isHome = !isAbout && !isContact
  const ssrHtml = isHome
    ? `<div class="seo-ssr-shell is-home">
    <section class="seo-ssr-hero">
      <div class="seo-ssr-hero-inner">
        <div class="seo-ssr-eyebrow">${escapeHtml(settings.heroEyebrow || 'PH_47 DESIGN')}</div>
        <h1>${escapeHtml(settings.heroTitle)}</h1>
        <p>${escapeHtml(settings.heroSubtitle || description)}</p>
      </div>
    </section>
    <div class="seo-ssr-links">
      <p><strong>${escapeHtml(settings.brandName)}</strong> · Hotline: ${escapeHtml(settings.hotline)} · ${escapeHtml(settings.address)}</p>
      <h2>Dự án Kiến trúc tiêu biểu</h2>
      <ul>${projects.map((p) => `<li><a href="/du-an/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a></li>`).join('')}</ul>
      <h2>Sản phẩm Nội thất may đo</h2>
      <ul>${products.map((p) => `<li><a href="/san-pham/${escapeHtml(p.slug)}">${escapeHtml(p.name)}</a></li>`).join('')}</ul>
      <h2>Cẩm nang Kiến trúc &amp; Nội thất</h2>
      <ul>${blogPosts.map((p) => `<li><a href="/blog/${escapeHtml(p.Slug)}">${escapeHtml(p.Title)}</a></li>`).join('')}</ul>
    </div>
  </div>`
    : `<div class="seo-ssr-shell">
    <h1>${escapeHtml(title)}</h1>
    <p>${escapeHtml(description)}</p>
    <p><strong>${escapeHtml(settings.brandName)}</strong> · Hotline: ${escapeHtml(settings.hotline)} · ${escapeHtml(settings.address)}</p>
  </div>`

  return {
    title,
    description,
    canonical: `${origin}${cleanPath === '/' ? '/' : cleanPath}`,
    robots: 'index, follow',
    ogType: 'website',
    image: normalizeImageUrl(settings.heroImage || settings.defaultShareImage, origin),
    jsonLd: buildHomeJsonLd(settings, origin),
    ssrHtml,
  }
}

function jsonResp(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  })
}

async function handleCloudinaryUpload(request, env) {
  if (request.method !== 'POST') return jsonResp({ error: 'Method Not Allowed' }, 405)

  const cloudName = String(env?.CLOUDINARY_CLOUD_NAME || '').trim()
  const apiKey = String(env?.CLOUDINARY_API_KEY || '').trim()
  const apiSecret = String(env?.CLOUDINARY_API_SECRET || '').trim()
  const firebaseApiKey = String(env?.FIREBASE_API_KEY || '').trim()

  if (!cloudName || !apiKey || !apiSecret) {
    return jsonResp(
      {
        code: 'CLOUDINARY_NOT_CONFIGURED',
        error:
          'Chưa cấu hình Secret CLOUDINARY_API_SECRET trên Cloudflare Workers (Settings → Variables and Secrets → Add Secret).',
      },
      503,
    )
  }

  const adminUser = await verifyFirebaseAdminToken(
    request.headers.get('Authorization'),
    firebaseApiKey,
  )
  if (!adminUser) {
    return jsonResp({ error: 'Phiên đăng nhập Admin không hợp lệ hoặc đã hết hạn.' }, 401)
  }

  let body
  try {
    body = await request.json()
  } catch {
    return jsonResp({ error: 'Payload không hợp lệ.' }, 400)
  }

  const dataUrl = String(body?.dataUrl || '').trim()
  if (!/^data:image\/[a-z0-9.+-]+;base64,/i.test(dataUrl)) {
    return jsonResp({ error: 'Dữ liệu ảnh không hợp lệ.' }, 400)
  }

  const rawFolder = String(body?.folder || 'uploads').replace(/[^a-z0-9/_-]/gi, '') || 'uploads'
  const folder = `ph47/${rawFolder}`
  const timestamp = String(Math.floor(Date.now() / 1000))

  const signedParams = { folder, timestamp }
  const signature = await signCloudinaryParams(signedParams, apiSecret)

  const form = new FormData()
  form.append('file', dataUrl)
  form.append('api_key', apiKey)
  form.append('timestamp', timestamp)
  form.append('folder', folder)
  form.append('signature', signature)

  const uploadResp = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, {
    method: 'POST',
    body: form,
  })
  const uploadJson = await uploadResp.json().catch(() => ({}))
  if (!uploadResp.ok || !uploadJson.secure_url) {
    return jsonResp(
      { error: uploadJson?.error?.message || 'Cloudinary từ chối tải ảnh lên.' },
      uploadResp.status || 502,
    )
  }

  return jsonResp({
    url: buildOptimizedCloudinaryUrl(uploadJson.secure_url),
    rawUrl: uploadJson.secure_url,
    publicId: uploadJson.public_id,
    width: uploadJson.width,
    height: uploadJson.height,
    sizeBytes: uploadJson.bytes,
    format: uploadJson.format,
  })
}

async function handleCloudinarySign(request, env) {
  if (request.method !== 'POST') return jsonResp({ error: 'Method Not Allowed' }, 405)

  const cloudName = String(env?.CLOUDINARY_CLOUD_NAME || '').trim()
  const apiKey = String(env?.CLOUDINARY_API_KEY || '').trim()
  const apiSecret = String(env?.CLOUDINARY_API_SECRET || '').trim()
  const firebaseApiKey = String(env?.FIREBASE_API_KEY || '').trim()

  if (!cloudName || !apiKey || !apiSecret) {
    return jsonResp(
      {
        code: 'CLOUDINARY_NOT_CONFIGURED',
        error:
          'Chưa cấu hình Secret CLOUDINARY_API_SECRET trên Cloudflare Workers (Settings → Variables and Secrets → Add Secret).',
      },
      503,
    )
  }

  const adminUser = await verifyFirebaseAdminToken(
    request.headers.get('Authorization'),
    firebaseApiKey,
  )
  if (!adminUser) {
    return jsonResp({ error: 'Phiên đăng nhập Admin không hợp lệ hoặc đã hết hạn.' }, 401)
  }

  const body = await request.json().catch(() => ({}))
  const rawFolder = String(body?.folder || 'videos').replace(/[^a-z0-9/_-]/gi, '') || 'videos'
  const folder = `ph47/${rawFolder}`
  const timestamp = String(Math.floor(Date.now() / 1000))
  const signature = await signCloudinaryParams({ folder, timestamp }, apiSecret)

  return jsonResp({ cloudName, apiKey, folder, timestamp, signature })
}

async function handleCloudinaryDelete(request, env) {
  if (request.method !== 'POST') return jsonResp({ error: 'Method Not Allowed' }, 405)

  const cloudName = String(env?.CLOUDINARY_CLOUD_NAME || '').trim()
  const apiKey = String(env?.CLOUDINARY_API_KEY || '').trim()
  const apiSecret = String(env?.CLOUDINARY_API_SECRET || '').trim()
  const firebaseApiKey = String(env?.FIREBASE_API_KEY || '').trim()

  if (!cloudName || !apiKey || !apiSecret) {
    return jsonResp({ ok: false, skipped: true }, 200)
  }

  const adminUser = await verifyFirebaseAdminToken(
    request.headers.get('Authorization'),
    firebaseApiKey,
  )
  if (!adminUser) return jsonResp({ error: 'Unauthorized' }, 401)

  const body = await request.json().catch(() => ({}))
  const resourceType = body?.resourceType === 'video' ? 'video' : 'image'
  const publicId = String(body?.publicId || extractCloudinaryPublicId(body?.url || '')).trim()
  if (!publicId) return jsonResp({ ok: true, skipped: true })

  const timestamp = String(Math.floor(Date.now() / 1000))
  const signature = await signCloudinaryParams({ public_id: publicId, timestamp }, apiSecret)

  const form = new FormData()
  form.append('public_id', publicId)
  form.append('api_key', apiKey)
  form.append('timestamp', timestamp)
  form.append('signature', signature)

  const resp = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${resourceType}/destroy`,
    {
      method: 'POST',
      body: form,
    },
  )
  const data = await resp.json().catch(() => ({}))
  return jsonResp({ ok: resp.ok, result: data?.result || 'done' })
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    const pathname = url.pathname

    // 0. Authenticated Admin Media API (Signed Cloudinary Upload, Sign & Delete)
    if (pathname === '/api/upload-image') {
      return handleCloudinaryUpload(request, env)
    }
    if (pathname === '/api/sign-upload') {
      return handleCloudinarySign(request, env)
    }
    if (pathname === '/api/delete-image') {
      return handleCloudinaryDelete(request, env)
    }

    // 1. Static asset direct passthrough
    if (
      pathname.startsWith('/assets/') ||
      pathname.startsWith('/images/') ||
      pathname === '/favicon.svg' ||
      pathname === '/favicon.ico'
    ) {
      return env.ASSETS.fetch(request)
    }

    // 2. Dynamic WebP media stored in Firebase RTDB /media/{id}
    const mediaMatch = pathname.match(/^\/media\/([a-zA-Z0-9_-]+)\.(?:webp|png|jpe?g)$/i)
    if (mediaMatch) {
      return handleMediaRequest(request, env, ctx, mediaMatch[1])
    }

    // Load live CMS data from Firebase RTDB (with automatic seed fallback)
    const data = await loadSiteData(env)
    const origin = getOrigin(request, env, data.settings)

    // 3. Technical SEO & GEO endpoints
    if (pathname === '/robots.txt') {
      return new Response(buildRobotsTxt(origin), {
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
      })
    }

    if (pathname === '/sitemap.xml' || pathname === '/sitemap_index.xml') {
      return new Response(buildSitemapIndexXml(origin), {
        headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
      })
    }

    if (pathname === '/page-sitemap.xml') {
      const now = Date.now()
      const pages = [
        { loc: `${origin}/`, lastmod: now, priority: '1.0', image: normalizeImageUrl(data.settings.heroImage, origin) },
        { loc: `${origin}/du-an`, lastmod: now, priority: '0.9' },
        { loc: `${origin}/san-pham`, lastmod: now, priority: '0.9' },
        { loc: `${origin}/blog`, lastmod: now, priority: '0.9' },
        { loc: `${origin}/gioi-thieu`, lastmod: now, priority: '0.7' },
        { loc: `${origin}/lien-he`, lastmod: now, priority: '0.7' },
      ]
      return new Response(buildUrlSetXml(pages), {
        headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
      })
    }

    if (pathname === '/category-sitemap.xml') {
      const now = Date.now()
      const entries = [
        ...data.projectCategories.map((c) => ({ loc: `${origin}/du-an/danh-muc/${c.slug}`, lastmod: now, priority: '0.8' })),
        ...data.productCategories.map((c) => ({ loc: `${origin}/san-pham/danh-muc/${c.slug}`, lastmod: now, priority: '0.8' })),
        ...data.blogCategories.map((c) => ({ loc: `${origin}/blog/danh-muc/${c.Slug}`, lastmod: c.Updated_at || now, priority: '0.8' })),
      ]
      return new Response(buildUrlSetXml(entries), {
        headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
      })
    }

    if (pathname === '/project-sitemap.xml') {
      const entries = data.projects.map((p) => ({
        loc: `${origin}/du-an/${p.slug}`,
        lastmod: p.updatedAt || p.createdAt,
        priority: '0.85',
        image: normalizeImageUrl(p.coverImage, origin),
        imageTitle: p.coverAlt || p.title,
      }))
      return new Response(buildUrlSetXml(entries), {
        headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
      })
    }

    if (pathname === '/product-sitemap.xml') {
      const entries = data.products.map((p) => ({
        loc: `${origin}/san-pham/${p.slug}`,
        lastmod: p.updatedAt || p.createdAt,
        priority: '0.85',
        image: normalizeImageUrl(p.coverImage, origin),
        imageTitle: p.coverAlt || p.name,
      }))
      return new Response(buildUrlSetXml(entries), {
        headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
      })
    }

    if (pathname === '/post-sitemap.xml') {
      const entries = data.blogPosts.map((p) => ({
        loc: `${origin}/blog/${p.Slug}`,
        lastmod: p.Updated_at || p.Published_at,
        priority: '0.9',
        image: normalizeImageUrl(p.Featured_Image, origin),
        imageTitle: p.Featured_Alt || p.Title,
      }))
      return new Response(buildUrlSetXml(entries), {
        headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
      })
    }

    if (pathname === '/llms.txt' || pathname === '/llms-full.txt') {
      const body = buildLlmsTxt(data, origin, pathname === '/llms-full.txt')
      return new Response(body, {
        headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
      })
    }

    // 4. Edge SSR HTMLRewriter for all SPA routes
    const indexResp = await env.ASSETS.fetch(new Request(`${url.origin}/index.html`, { method: 'GET' }))
    const seo = resolveRouteSeo(pathname, data, origin)

    let rewriter = new HTMLRewriter()
      .on('title', {
        element(el) {
          el.setInnerContent(seo.title)
        },
      })
      .on('meta[name="description"]', {
        element(el) {
          el.setAttribute('content', seo.description)
        },
      })
      .on('meta[name="robots"]', {
        element(el) {
          el.setAttribute('content', seo.robots)
        },
      })
      .on('link[rel="canonical"]', {
        element(el) {
          el.setAttribute('href', seo.canonical)
        },
      })
      .on('link[rel="alternate"][title="LLMs.txt"]', {
        element(el) {
          el.setAttribute('href', `${origin}/llms.txt`)
        },
      })
      .on('meta[property="og:type"]', {
        element(el) {
          el.setAttribute('content', seo.ogType)
        },
      })
      .on('meta[property="og:title"]', {
        element(el) {
          el.setAttribute('content', seo.title)
        },
      })
      .on('meta[property="og:description"]', {
        element(el) {
          el.setAttribute('content', seo.description)
        },
      })
      .on('meta[property="og:url"]', {
        element(el) {
          el.setAttribute('content', seo.canonical)
        },
      })
      .on('meta[property="og:image"]', {
        element(el) {
          el.setAttribute('content', seo.image)
        },
      })
      .on('meta[name="twitter:title"]', {
        element(el) {
          el.setAttribute('content', seo.title)
        },
      })
      .on('meta[name="twitter:description"]', {
        element(el) {
          el.setAttribute('content', seo.description)
        },
      })
      .on('meta[name="twitter:image"]', {
        element(el) {
          el.setAttribute('content', seo.image)
        },
      })

    // Inject live CMS payload into <head> for instant 0ms client hydration (excluding /admin)
    const initPayloadScript = !seo.noIndexHeader
      ? `<script>window.__PH47_DATA__=${JSON.stringify({
          hasAnyRemote: data.hasAnyRemote,
          settings: data.settings,
          projectCategories: data.projectCategories,
          projects: data.projects,
          productCategories: data.productCategories,
          products: data.products,
          blogCategories: data.blogCategories,
          blogPosts: data.blogPosts,
        }).replace(/<\/script/gi, '<\\/script')};</script>`
      : ''

    if (seo.jsonLd || initPayloadScript) {
      rewriter = rewriter.on('head', {
        element(el) {
          if (seo.jsonLd) {
            el.append(
              `<script type="application/ld+json" id="ph47-jsonld">${JSON.stringify(seo.jsonLd)}</script>`,
              { html: true },
            )
          }
          if (initPayloadScript) {
            el.append(initPayloadScript, { html: true })
          }
        },
      })
    }

    if (seo.ssrHtml) {
      rewriter = rewriter.on('div#app', {
        element(el) {
          el.setInnerContent(seo.ssrHtml, { html: true })
        },
      })
    }

    const transformed = rewriter.transform(indexResp)
    const headers = new Headers(transformed.headers)
    headers.set('Content-Type', 'text/html; charset=utf-8')
    headers.set('Cache-Control', seo.noIndexHeader ? 'private, no-store' : 'public, max-age=60')
    if (seo.noIndexHeader) headers.set('X-Robots-Tag', 'noindex, nofollow')

    return new Response(transformed.body, {
      status: transformed.status,
      headers,
    })
  },
}
