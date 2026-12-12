import {
  DEFAULT_SITE_SETTINGS,
  FIREBASE_RTDB_URL,
  mergeSiteSettings,
  getActiveSocialLinks,
  normalizeTeamMembers,
  normalizePartners,
  resolveBrandLogoUrl,
  resolvePostAuthor,
} from '../shared/siteDefaults.js'
import { resolveThemeConfig, buildThemeStyleCss } from '../shared/themes.js'
import {
  DEFAULT_LANG,
  SUPPORTED_LANGS,
  LANG_META,
  extractLangAndPath,
  localizePath,
  buildHreflangLinks,
  pickLocalized,
  tUi,
  getLocalizedPageContent,
} from '../shared/i18n.js'
import {
  signCloudinaryParams,
  buildOptimizedCloudinaryUrl,
  buildCloudinaryPngFaviconUrl,
  extractCloudinaryPublicId,
  verifyFirebaseAdminToken,
} from '../shared/cloudinarySign.js'
import {
  normalizeZaloBotConfig,
  renderZaloLeadMessage,
  buildSampleLead,
  zaloBotApiCall,
  scanZaloRecentChats,
  sendZaloMessageToRecipients,
} from '../shared/zaloBot.js'
import { buildSlimHydrationPayload } from '../shared/perfHelpers.js'
import { buildImageFrameStyle } from '../shared/imageFraming.js'
import { FENG_SHUI_PURPOSES, resolveFengShuiRouteMeta } from '../shared/fengShuiPurposes.js'
import { getImageCompressMeta } from '../shared/imageCompressContent.js'
import { pickLang } from '../shared/fengShui.js'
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
  resolveBlogTocTitle,
  resolveBlogTocCustomLabels,
  normalizeBlogSidebarConfig,
  resolveEffectiveBlogSidebar,
  resolveSidebarBlogCategories,
  normalizeImageUrl,
  formatPriceVnd,
  parseFaqItems,
  parseReferences,
  buildHomeJsonLd,
  buildCollectionJsonLd,
  buildBlogJsonLd,
  buildProjectJsonLd,
  buildProductJsonLd,
  buildFengShuiJsonLd,
  buildImageCompressJsonLd,
} from '../shared/blogSeo.js'

function mapToArray(val) {
  if (!val) return []
  if (Array.isArray(val)) return val.filter(Boolean)
  return Object.values(val).filter(Boolean)
}

function normalizeOriginValue(raw) {
  const s = String(raw || '').trim()
  if (!s) return ''
  if (/^https?:\/\//i.test(s)) {
    try {
      return new URL(s).origin.replace(/\/+$/, '')
    } catch {
      return ''
    }
  }
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(s)) {
    try {
      return new URL(`https://${s}`).origin.replace(/\/+$/, '')
    } catch {
      return ''
    }
  }
  return ''
}

function getOrigin(request, env, settings) {
  const fromSetting = normalizeOriginValue(settings?.siteOrigin)
  if (fromSetting) return fromSetting
  const fromEnv = normalizeOriginValue(env?.SITE_ORIGIN)
  if (fromEnv) return fromEnv
  return new URL(request.url).origin.replace(/\/+$/, '')
}

function isBlockedProbePath(pathname) {
  const p = String(pathname || '').toLowerCase()
  if (/\/\.(?!well-known(?:\/|$))/.test(p)) return true
  if (
    /\.(?:php\d*|phtml|asp|aspx|jsp|cgi|pl|bak|old|orig|save|swp|sql|sqlite|db|env|ini|conf|cfg|log|yaml|yml|toml|dist|lock|sh|bat|ps1|zip|tar|gz|tgz|rar|7z|jar|war|pem|key|crt|list|json)$/i.test(
      p,
    )
  ) {
    return true
  }
  if (
    /^\/(?:wp-admin|wp-content|wp-includes|wp-login|xmlrpc|laravel|vendor|phpmyadmin|pma|adminer|cgi-bin|server-status|server-info|phpinfo|telescope|horizon|actuator|debug)(?:\/|$)/i.test(
      p,
    )
  ) {
    return true
  }
  return false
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

  const settings = mergeSiteSettings(settingsVal)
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
  const aiBots = [
    'OAI-SearchBot',
    'ChatGPT-User',
    'GPTBot',
    'PerplexityBot',
    'Perplexity-User',
    'ClaudeBot',
    'Claude-SearchBot',
    'anthropic-ai',
    'Google-Extended',
    'Applebot-Extended',
    'Meta-ExternalAgent',
    'Amazonbot',
  ]
  const commonRules = [
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /admin/',
    'Disallow: /login',
    'Disallow: /api/',
  ].join('\n')

  const botBlocks = aiBots.map((bot) => `User-agent: ${bot}\n${commonRules}`).join('\n\n')
  return `# Explicit allow for AI Search & Citation Crawlers (GEO + RFC 9309 compliant)\n${botBlocks}\n\nUser-agent: *\n${commonRules}\n\nSitemap: ${origin}/sitemap_index.xml\n`
}

const FALLBACK_SITE_LASTMOD_ISO = '2026-12-12T00:00:00.000Z'
const FALLBACK_SITE_LASTMOD_MS = Date.parse(FALLBACK_SITE_LASTMOD_ISO)

function toTimestampMs(val) {
  if (val === null || val === undefined || val === '') return 0
  if (typeof val === 'number') {
    if (!Number.isFinite(val) || val <= 0) return 0
    return val < 1e12 ? Math.round(val * 1000) : Math.round(val)
  }
  const num = Number(val)
  if (Number.isFinite(num) && num > 0) {
    return num < 1e12 ? Math.round(num * 1000) : Math.round(num)
  }
  const parsed = Date.parse(String(val))
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
}

function maxTimestampMs(values = [], fallbackMs = FALLBACK_SITE_LASTMOD_MS) {
  let max = 0
  for (const v of values) {
    const ts = toTimestampMs(v)
    if (ts > max) max = ts
  }
  return max || fallbackMs
}

function toIsoDate(ts, fallbackIso = FALLBACK_SITE_LASTMOD_ISO) {
  const ms = toTimestampMs(ts)
  if (!ms) return fallbackIso
  try {
    return new Date(ms).toISOString()
  } catch {
    return fallbackIso
  }
}

function computeSitemapMeta(data) {
  const settingsTs = toTimestampMs(data.settings?.updatedAt)
  const latestProjectTs = maxTimestampMs(
    data.projects.map((p) => p.updatedAt || p.createdAt),
    settingsTs || FALLBACK_SITE_LASTMOD_MS,
  )
  const latestProductTs = maxTimestampMs(
    data.products.map((p) => p.updatedAt || p.createdAt),
    settingsTs || FALLBACK_SITE_LASTMOD_MS,
  )
  const latestPostTs = maxTimestampMs(
    data.blogPosts.map((p) => p.Updated_at || p.Published_at || p.Created_at),
    settingsTs || FALLBACK_SITE_LASTMOD_MS,
  )
  const siteLatestTs = maxTimestampMs(
    [settingsTs, latestProjectTs, latestProductTs, latestPostTs],
    FALLBACK_SITE_LASTMOD_MS,
  )
  const staticPageTs = settingsTs || FALLBACK_SITE_LASTMOD_MS

  const projectCatLastmod = new Map()
  for (const c of data.projectCategories) {
    const items = data.projects.filter((p) => p.categorySlug === c.slug)
    projectCatLastmod.set(
      c.slug,
      maxTimestampMs(
        [c.updatedAt, c.createdAt, ...items.map((p) => p.updatedAt || p.createdAt)],
        latestProjectTs,
      ),
    )
  }

  const productCatLastmod = new Map()
  for (const c of data.productCategories) {
    const items = data.products.filter((p) => p.categorySlug === c.slug)
    productCatLastmod.set(
      c.slug,
      maxTimestampMs(
        [c.updatedAt, c.createdAt, ...items.map((p) => p.updatedAt || p.createdAt)],
        latestProductTs,
      ),
    )
  }

  const blogCatLastmod = new Map()
  for (const c of data.blogCategories) {
    const items = data.blogPosts.filter((p) => p.Category_Slug === c.Slug)
    blogCatLastmod.set(
      c.Slug,
      maxTimestampMs(
        [c.Updated_at, c.Created_at, ...items.map((p) => p.Updated_at || p.Published_at || p.Created_at)],
        latestPostTs,
      ),
    )
  }

  const categoryMaxTs = maxTimestampMs(
    [...projectCatLastmod.values(), ...productCatLastmod.values(), ...blogCatLastmod.values()],
    siteLatestTs,
  )

  return {
    settingsTs,
    staticPageTs,
    latestProjectTs,
    latestProductTs,
    latestPostTs,
    siteLatestTs,
    categoryMaxTs,
    projectCatLastmod,
    productCatLastmod,
    blogCatLastmod,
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

function buildSitemapXsl() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:sitemap="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <xsl:output method="html" version="1.0" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/">
    <html lang="vi">
      <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>XML Sitemap — PH47 DESIGN</title>
        <style>
          body{margin:0;background:#f4f0e8;color:#1b2027;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;line-height:1.55}
          .wrap{max-width:1040px;margin:0 auto;padding:40px 20px 64px}
          .head{background:#0d1622;color:#f4f0e8;padding:28px 32px;border-radius:12px;margin-bottom:24px}
          .head h1{margin:0 0 8px;font-size:24px;font-weight:600;letter-spacing:.02em}
          .head p{margin:0;opacity:.84;font-size:14px}
          .head a{color:#e5c99f;text-decoration:none}
          .card{background:#faf7f2;border:1px solid #dcd4c8;border-radius:12px;overflow:hidden}
          table{width:100%;border-collapse:collapse;font-size:14px}
          th{text-align:left;padding:12px 16px;background:#ebe4d8;font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:#4a3f35}
          td{padding:11px 16px;border-top:1px solid #e5ded3;word-break:break-all}
          tr:hover td{background:#f4efe6}
          a{color:#73573d;text-decoration:none}
          a:hover{text-decoration:underline}
          .muted{color:#6d645b;white-space:nowrap}
        </style>
      </head>
      <body>
        <div class="wrap">
          <div class="head">
            <h1>XML Sitemap — PH47 DESIGN</h1>
            <p>
              <xsl:choose>
                <xsl:when test="sitemap:sitemapindex">
                  Sitemap Index gồm <strong><xsl:value-of select="count(sitemap:sitemapindex/sitemap:sitemap)"/></strong> sitemap con · <a href="/">Về Trang chủ</a>
                </xsl:when>
                <xsl:otherwise>
                  Danh sách gồm <strong><xsl:value-of select="count(sitemap:urlset/sitemap:url)"/></strong> URL · <a href="/sitemap_index.xml">Về Sitemap Index</a> · <a href="/">Trang chủ</a>
                </xsl:otherwise>
              </xsl:choose>
            </p>
          </div>
          <div class="card">
            <xsl:choose>
              <xsl:when test="sitemap:sitemapindex">
                <table>
                  <thead><tr><th>Sitemap</th><th>Cập nhật</th></tr></thead>
                  <tbody>
                    <xsl:for-each select="sitemap:sitemapindex/sitemap:sitemap">
                      <tr>
                        <td><a href="{sitemap:loc}"><xsl:value-of select="sitemap:loc"/></a></td>
                        <td class="muted"><xsl:value-of select="substring(sitemap:lastmod,1,19)"/></td>
                      </tr>
                    </xsl:for-each>
                  </tbody>
                </table>
              </xsl:when>
              <xsl:otherwise>
                <table>
                  <thead><tr><th>URL</th><th>Ưu tiên</th><th>Ảnh</th><th>Cập nhật</th></tr></thead>
                  <tbody>
                    <xsl:for-each select="sitemap:urlset/sitemap:url">
                      <tr>
                        <td><a href="{sitemap:loc}"><xsl:value-of select="sitemap:loc"/></a></td>
                        <td class="muted"><xsl:value-of select="sitemap:priority"/></td>
                        <td class="muted"><xsl:value-of select="count(image:image)"/></td>
                        <td class="muted"><xsl:value-of select="substring(sitemap:lastmod,1,19)"/></td>
                      </tr>
                    </xsl:for-each>
                  </tbody>
                </table>
              </xsl:otherwise>
            </xsl:choose>
          </div>
        </div>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>`
}

function buildSitemapIndexXml(origin, data) {
  const sm = computeSitemapMeta(data)
  const children = [
    { name: 'page-sitemap.xml', lastmod: sm.siteLatestTs },
    { name: 'category-sitemap.xml', lastmod: sm.categoryMaxTs },
    { name: 'project-sitemap.xml', lastmod: sm.latestProjectTs },
    { name: 'product-sitemap.xml', lastmod: sm.latestProductTs },
    { name: 'post-sitemap.xml', lastmod: sm.latestPostTs },
  ]
  const body = children
    .map(
      (item) =>
        `  <sitemap>\n    <loc>${xmlEscape(`${origin}/${item.name}`)}</loc>\n    <lastmod>${toIsoDate(item.lastmod)}</lastmod>\n  </sitemap>`,
    )
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>`
}

function buildUrlSetXml(entries) {
  const body = entries
    .map((e) => {
      const altTags = Array.isArray(e.alternates) && e.alternates.length
        ? e.alternates
            .map(
              (a) =>
                `\n    <xhtml:link rel="alternate" hreflang="${xmlEscape(a.hreflang)}" href="${xmlEscape(a.href)}" />`,
            )
            .join('')
        : ''
      const imgTag = e.image
        ? `\n    <image:image>\n      <image:loc>${xmlEscape(e.image)}</image:loc>${
            e.imageTitle ? `\n      <image:title>${xmlEscape(e.imageTitle)}</image:title>` : ''
          }\n    </image:image>`
        : ''
      return `  <url>\n    <loc>${xmlEscape(e.loc)}</loc>\n    <lastmod>${toIsoDate(e.lastmod)}</lastmod>${
        e.priority ? `\n    <priority>${e.priority}</priority>` : ''
      }${altTags}${imgTag}\n  </url>`
    })
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${body}\n</urlset>`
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
    ...(/ph_?47/i.test(String(settings.brandName || ''))
      ? ['- **Tên nhận diện / Biến thể thương hiệu (Aliases):** PH47, PH_47 DESIGN, PH_47']
      : []),
    `- **Website:** ${origin}`,
    `- **Địa chỉ:** ${settings.address}`,
    `- **Khu vực phục vụ:** ${settings.serviceArea}`,
    `- **Hotline / Zalo:** ${settings.hotline} (${settings.zaloUrl || ''})`,
    `- **Email:** ${settings.email}`,
    `- **Đơn giá thiết kế kiến trúc, nội thất:** ${settings.designPricingRange || '100.000 đến 200.000 đ / m²'}`,
    ...(settings.mapLink ? [`- **Bản đồ Google Maps:** ${settings.mapLink}`] : []),
    ...getActiveSocialLinks(settings).map((s) => `- **${s.label || s.platform}:** ${s.url}`),
    '',
    '## Trang cốt lõi (Core Pages)',
    `- [Trang chủ](${origin}/): ${settings.tagline}`,
    `- [Dự án Kiến trúc & Nhà ở](${origin}/du-an): Bộ sưu tập công trình nhà ở, biệt thự, nhà phố và nội thất tại Tuy Hòa, Phú Yên, Đắk Lắk và toàn quốc.`,
    `- [Sản phẩm Nội thất & Kiến trúc](${origin}/san-pham): Bàn giám đốc, đảo bếp đá nung kết, tủ âm tường và vách ốp kiến trúc nhà ở.`,
    `- [Blog & Cẩm nang Tư vấn Thiết kế Nhà ở](${origin}/blog): Kiến thức tư vấn thiết kế kiến trúc, nội thất, nhà ở tại Tuy Hòa, Phú Yên, Đắk Lắk và toàn quốc.`,
    `- [Giới thiệu](${origin}/gioi-thieu): Hồ sơ năng lực và triết lý thiết kế ${settings.brandName}.`,
    `- [Xem Hướng Nhà & Phong Thủy Kiến Trúc](${origin}/phong-thuy): Công cụ xem hướng nhà Bát Trạch cho 1 gia chủ hoặc cặp đôi vợ chồng, phân tích tính cách, gợi ý màu vật liệu nội thất hợp mệnh và kiểm tra tuổi làm nhà.`,
    ...FENG_SHUI_PURPOSES.map(
      (fp) => `- [${pickLang(fp.title, 'vi')}](${origin}${fp.basePath}): ${pickLang(fp.subtitle, 'vi')}`,
    ),
    `- [Nén Ảnh, PDF & Nhúng Metadata Photoshop](${origin}/nen-hinh): Công cụ nén ảnh JPEG/WebP/PNG, tối ưu file PDF, nhúng 16 trường Metadata XMP chuẩn Photoshop (WebP VP8X, PNG iTXt, JPEG APP1), gắn tọa độ GPS SEO, so sánh Trước/Sau và xuất ZIP 100% trên trình duyệt.`,
    `- [Liên hệ](${origin}/lien-he): Đặt lịch khảo sát và nhận khái toán thiết kế thi công.`,
    '',
    '## Dự án tiêu biểu (Featured Projects)',
    ...projects.map(
      (p) => `- [${p.title}](${origin}/du-an/${p.slug}): ${p.summary} (${p.area || ''} · ${p.style || ''})`,
    ),
    '',
    '## Sản phẩm Nội thất & Kiến trúc (Featured Products)',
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

function styleObjToInlineCss(styleObj) {
  if (!styleObj || typeof styleObj !== 'object') return ''
  return Object.entries(styleObj)
    .filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '')
    .map(([k, v]) => `${k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}:${String(v)}`)
    .join(';')
}

function renderSsrImg(rawUrl, alt, origin, opts = {}) {
  const src = normalizeImageUrl(rawUrl, origin)
  if (!src) return ''
  const cls = opts.className ? ` class="${escapeHtml(opts.className)}"` : ''
  const dims =
    (opts.width ? ` width="${escapeHtml(String(opts.width))}"` : '') +
    (opts.height ? ` height="${escapeHtml(String(opts.height))}"` : '')
  const styleStr = typeof opts.style === 'string' ? opts.style : styleObjToInlineCss(opts.style)
  const styleAttr = styleStr ? ` style="${escapeHtml(styleStr)}"` : ''
  const loading = opts.eager ? ' loading="eager" fetchpriority="high"' : ' loading="lazy" decoding="async"'
  return `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt || 'PH47 DESIGN')}"${cls}${dims}${styleAttr}${loading} />`
}

function buildSsrBreadcrumb(items = []) {
  if (!items.length) return ''
  return `<nav class="seo-ssr-breadcrumb" aria-label="Breadcrumb">${items
    .map((it, i) =>
      it.href && i < items.length - 1
        ? `<a href="${escapeHtml(it.href)}">${escapeHtml(it.label)}</a>`
        : `<span>${escapeHtml(it.label)}</span>`,
    )
    .join(' <span aria-hidden="true">›</span> ')}</nav>`
}

function buildSsrHeader(settings, lang, lp, origin) {
  const logoSrc = resolveBrandLogoUrl(settings, true)
  const logoImg = renderSsrImg(logoSrc, settings.logoAlt || settings.brandName || 'PH47 DESIGN', origin, {
    className: 'seo-ssr-logo',
    width: 140,
    height: 42,
    eager: true,
  })
  const navItems = [
    { path: '/', label: tUi(lang, 'navHome') },
    { path: '/du-an', label: tUi(lang, 'navProjects') },
    { path: '/san-pham', label: tUi(lang, 'navProducts') },
    { path: '/blog', label: tUi(lang, 'navBlog') },
    { path: '/gioi-thieu', label: tUi(lang, 'navAbout') },
    { path: '/phong-thuy', label: tUi(lang, 'navFengShui') },
    { path: '/nen-hinh', label: tUi(lang, 'navCompress') },
    { path: '/lien-he', label: tUi(lang, 'navContact') },
  ]
  const linksHtml = navItems
    .map((n) => `<a href="${escapeHtml(lp(n.path))}">${escapeHtml(n.label)}</a>`)
    .join('')
  const langShort = (LANG_META[lang] || LANG_META[DEFAULT_LANG]).short
  const actionsHtml = `<div class="seo-ssr-header-actions"><span class="seo-ssr-lang" aria-hidden="true">${escapeHtml(langShort)}</span><a class="seo-ssr-cta" href="${escapeHtml(lp('/lien-he'))}">${escapeHtml(tUi(lang, 'ctaConsult'))}</a></div>`
  return `<header class="seo-ssr-header"><div class="seo-ssr-header-inner"><a class="seo-ssr-brand" href="${escapeHtml(lp('/'))}">${logoImg || escapeHtml(settings.brandName)}</a><nav class="seo-ssr-nav" aria-label="Primary Navigation">${linksHtml}</nav>${actionsHtml}</div></header>`
}

function buildSsrFooter(data, lang, lp, basePath, origin) {
  const { settings, projectCategories, blogCategories } = data
  const socials = getActiveSocialLinks(settings)
  const navLinks = [
    { path: '/du-an', label: tUi(lang, 'navProjects') },
    { path: '/san-pham', label: tUi(lang, 'navProducts') },
    { path: '/blog', label: tUi(lang, 'navBlog') },
    { path: '/gioi-thieu', label: tUi(lang, 'navAbout') },
    { path: '/phong-thuy', label: tUi(lang, 'navFengShui') },
    { path: '/nen-hinh', label: tUi(lang, 'navCompress') },
    { path: '/lien-he', label: tUi(lang, 'navContact') },
  ]
    .map((n) => `<li><a href="${escapeHtml(lp(n.path))}">${escapeHtml(n.label)}</a></li>`)
    .join('')

  const catLinks = [
    ...projectCategories
      .slice(0, 6)
      .map(
        (c) =>
          `<li><a href="${escapeHtml(lp(`/du-an/danh-muc/${c.slug}`))}">${escapeHtml(pickLocalized(c, 'name', lang))}</a></li>`,
      ),
    ...blogCategories
      .slice(0, 4)
      .map(
        (c) => `<li><a href="${escapeHtml(lp(`/blog/danh-muc/${c.Slug}`))}">${escapeHtml(c.Name)}</a></li>`,
      ),
  ].join('')

  const socialHtml = socials
    .map(
      (s) =>
        `<li><a href="${escapeHtml(s.url)}" rel="noopener noreferrer">${escapeHtml(s.label || s.platform)}</a></li>`,
    )
    .join('')

  const langLinks = SUPPORTED_LANGS.map(
    (code) =>
      `<a href="${escapeHtml(localizePath(basePath || '/', code))}" hreflang="${escapeHtml(LANG_META[code].htmlLang)}">${escapeHtml(LANG_META[code].short)}</a>`,
  ).join(' · ')

  const phoneClean = String(settings.hotlineRaw || settings.hotline || '').replace(/[^0-9+]/g, '')
  return `<footer class="seo-ssr-footer"><div class="seo-ssr-footer-inner">
    <div class="seo-ssr-footer-col">
      <p><strong>${escapeHtml(settings.brandName)}</strong> — ${escapeHtml(settings.tagline || '')}</p>
      <p>${escapeHtml(settings.address || '')}</p>
      <p>${
        settings.hotline
          ? `Hotline: <a href="tel:${escapeHtml(phoneClean)}">${escapeHtml(settings.hotline)}</a>`
          : ''
      }${
        settings.email
          ? ` · Email: <a href="mailto:${escapeHtml(settings.email)}">${escapeHtml(settings.email)}</a>`
          : ''
      }${settings.workingHours ? ` · ${escapeHtml(settings.workingHours)}` : ''}</p>
      ${
        settings.mapLink
          ? `<p><a href="${escapeHtml(settings.mapLink)}" rel="noopener noreferrer">Google Maps — ${escapeHtml(settings.brandName)}</a></p>`
          : ''
      }
    </div>
    <div class="seo-ssr-footer-col">
      <ul>${navLinks}</ul>
    </div>
    ${catLinks ? `<div class="seo-ssr-footer-col"><ul>${catLinks}</ul></div>` : ''}
    <div class="seo-ssr-footer-col">
      ${socialHtml ? `<ul>${socialHtml}</ul>` : ''}
      <p><a href="${escapeHtml(`${origin}/sitemap_index.xml`)}">Sitemap</a> · <a href="${escapeHtml(`${origin}/llms.txt`)}">LLMs.txt</a></p>
      <p>${langLinks}</p>
    </div>
  </div></footer>`
}

function wrapSsrPage({ data, lang, lp, basePath, origin, mainHtml, isHome = false }) {
  const headerHtml = buildSsrHeader(data.settings, lang, lp, origin)
  const footerHtml = buildSsrFooter(data, lang, lp, basePath, origin)
  return `<div class="seo-ssr-shell${isHome ? ' is-home' : ''}">${headerHtml}<main class="seo-ssr-main">${mainHtml}</main>${footerHtml}</div>`
}

function renderSsrCardList(items = []) {
  if (!items.length) return ''
  return `<ul class="seo-ssr-cards">${items
    .map((it) => {
      const img = it.imgHtml ? `<div class="seo-ssr-card-img">${it.imgHtml}</div>` : ''
      const meta = it.meta ? `<p class="seo-ssr-card-meta">${escapeHtml(it.meta)}</p>` : ''
      return `<li class="seo-ssr-card"><a href="${escapeHtml(it.href)}">${img}<strong>${escapeHtml(it.title)}</strong></a>${meta}</li>`
    })
    .join('')}</ul>`
}

function resolveRouteSeo(pathname, data, origin) {
  const { settings, projectCategories, projects, productCategories, products, blogCategories, blogPosts } = data
  const rawClean = pathname.replace(/\/+$/, '') || '/'

  // Admin / Login -> noindex
  if (rawClean.startsWith('/admin') || rawClean.startsWith('/login')) {
    return {
      lang: DEFAULT_LANG,
      htmlLang: 'vi',
      ogLocale: 'vi_VN',
      hreflangLinks: [],
      title: `Quản trị — ${settings.brandName}`,
      description: 'Khu vực quản trị nội bộ.',
      canonical: `${origin}${rawClean}`,
      robots: 'noindex, nofollow',
      ogType: 'website',
      image: normalizeImageUrl(settings.defaultShareImage, origin),
      jsonLd: null,
      ssrHtml: '',
      noIndexHeader: true,
    }
  }

  const { lang, basePath } = extractLangAndPath(rawClean)
  const langMeta = LANG_META[lang] || LANG_META[DEFAULT_LANG]
  const pg = getLocalizedPageContent(settings, lang)
  const lp = (p) => localizePath(p, lang)
  const hreflangLinks = buildHreflangLinks(basePath, origin)
  const common = {
    lang,
    htmlLang: langMeta.htmlLang,
    ogLocale: langMeta.ogLocale,
    hreflangLinks,
  }
  const wrap = (mainHtml, opts = {}) =>
    wrapSsrPage({ data, lang, lp, basePath: opts.basePath || basePath, origin, mainHtml, isHome: Boolean(opts.isHome) })

  // Blog Detail: /blog/:slug
  const blogDetailMatch = basePath.match(/^\/blog\/(?!danh-muc\/)([^/]+)$/)
  if (blogDetailMatch) {
    const slug = decodeURIComponent(blogDetailMatch[1])
    const post = blogPosts.find((p) => p.Slug === slug)
    if (post) {
      const locTitle = pickLocalized(post, 'Title', lang)
      const locExcerpt = pickLocalized(post, 'Excerpt', lang)
      const locContent = pickLocalized(post, 'Content_HTML', lang)
      const locSeoTitle = pickLocalized(post, 'SEO_Title', lang) || locTitle
      const locSeoDesc = pickLocalized(post, 'SEO_Description', lang) || locExcerpt
      const cleanHtml = sanitizeBlogHtml(locContent || '')
      const customLabels = resolveBlogTocCustomLabels(post, lang)
      const { htmlWithIds, tocItems } = extractTocAndInjectHeadingIds(cleanHtml, {
        maxLevel: Number(post.TOC_Max_Level) || 3,
        customLabels,
        hiddenIds: post.TOC_Hidden_Ids,
      })
      const faqs = parseFaqItems(post.FAQ_Items)
      const refs = parseReferences(post.References)
      const tocTitle = resolveBlogTocTitle(post, lang)
      const tocHtml =
        post.TOC_Enabled !== false && tocItems.length
          ? `<nav aria-label="${escapeHtml(tocTitle)}"><p><strong>${escapeHtml(tocTitle)}</strong></p><ol>${tocItems
              .map((t) => `<li><a href="#${escapeHtml(t.id)}">${t.number}. ${escapeHtml(t.text)}</a></li>`)
              .join('')}</ol></nav>`
          : ''
      const faqHtml = faqs.length
        ? `<section><h2>${escapeHtml(tUi(lang, 'faqHeading'))}</h2>${faqs
            .map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`)
            .join('')}</section>`
        : ''
      const refHtml = refs.length
        ? `<section><h3>${escapeHtml(tUi(lang, 'refsHeading'))}</h3><ul>${refs
            .map((r) => `<li><a href="${escapeHtml(r.url)}" rel="noopener noreferrer">${escapeHtml(r.label)}</a></li>`)
            .join('')}</ul></section>`
        : ''
      const authorInfo = resolvePostAuthor(post, settings)
      const authorAvatarHtml = authorInfo.avatar
        ? renderSsrImg(authorInfo.avatar, `${authorInfo.name} — ${authorInfo.role || settings.brandName}`, origin, {
            className: 'seo-ssr-avatar',
            width: 64,
            height: 64,
          })
        : ''
      const authorHtml = `<section class="seo-ssr-author">${authorAvatarHtml}<h3>${escapeHtml(
        authorInfo.name || settings.brandName,
      )}</h3><p>${escapeHtml(authorInfo.role || '')}</p><p>${escapeHtml(authorInfo.bio || '')}</p></section>`

      const sbCfg = normalizeBlogSidebarConfig(settings?.blogSidebarConfig)
      const effectiveSb = resolveEffectiveBlogSidebar(post, blogPosts, sbCfg)
      const featuredAsideHtml = effectiveSb.featured.visible
        ? `<section><h2>${escapeHtml(effectiveSb.featured.title)}</h2>${renderSsrCardList(
            effectiveSb.featured.items.map((fp) => ({
              href: lp(`/blog/${fp.Slug}`),
              title: pickLocalized(fp, 'Title', lang),
              imgHtml: renderSsrImg(
                fp.Featured_Image,
                fp.Featured_Alt || pickLocalized(fp, 'Title', lang),
                origin,
              ),
            })),
          )}</section>`
        : ''
      const resolvedBlogCats = resolveSidebarBlogCategories(
        effectiveSb.categories,
        blogCategories,
        blogPosts,
      )
      const catsAsideHtml =
        effectiveSb.categories.visible && resolvedBlogCats.length
          ? `<section><h2>${escapeHtml(effectiveSb.categories.title)}</h2><ul>${resolvedBlogCats
              .map(
                (c) =>
                  `<li><a href="${escapeHtml(lp(`/blog/danh-muc/${c.Slug}`))}">${escapeHtml(c.Name)}</a></li>`,
              )
              .join('')}</ul></section>`
          : ''
      const asideHtml =
        featuredAsideHtml || catsAsideHtml
          ? `<aside aria-label="Bài viết nổi bật và chuyên mục">${featuredAsideHtml}${catsAsideHtml}</aside>`
          : ''

      const coverHtml = post.Featured_Image
        ? `<figure class="seo-ssr-cover">${renderSsrImg(
            post.Featured_Image,
            post.Featured_Alt || locTitle,
            origin,
            { eager: true },
          )}</figure>`
        : ''
      const breadcrumbHtml = buildSsrBreadcrumb([
        { label: tUi(lang, 'navHome'), href: lp('/') },
        { label: tUi(lang, 'navBlog'), href: lp('/blog') },
        ...(post.Category_Slug
          ? [{ label: post.Category_Name, href: lp(`/blog/danh-muc/${post.Category_Slug}`) }]
          : []),
        { label: locTitle },
      ])

      return {
        ...common,
        title: locSeoTitle,
        description: locSeoDesc,
        canonical:
          lang === DEFAULT_LANG && post.Canonical_URL && /^https?:\/\//i.test(post.Canonical_URL)
            ? post.Canonical_URL
            : `${origin}${lp(`/blog/${post.Slug}`)}`,
        robots: post.Robots || 'index, follow',
        ogType: 'article',
        articlePublishedTime: toIsoDate(post.Published_at || post.Created_at),
        articleModifiedTime: toIsoDate(post.Updated_at || post.Published_at || post.Created_at),
        image: normalizeImageUrl(post.Featured_Image || settings.defaultShareImage, origin),
        jsonLd: buildBlogJsonLd(
          { ...post, Title: locTitle, Excerpt: locExcerpt, SEO_Title: locSeoTitle, SEO_Description: locSeoDesc },
          settings,
          origin,
          lang,
        ),
        ssrHtml: wrap(
          `<article>${breadcrumbHtml}<h1>${escapeHtml(locTitle)}</h1><p>${escapeHtml(
            locExcerpt,
          )}</p>${coverHtml}${tocHtml}${htmlWithIds}${faqHtml}${refHtml}${authorHtml}</article>${asideHtml}`,
        ),
      }
    }
    return {
      ...common,
      status: 404,
      noIndexHeader: true,
      hreflangLinks: [],
      title: `404 — Không tìm thấy bài viết | ${settings.brandName}`,
      description: `Bài viết bạn truy cập không tồn tại hoặc đã bị gỡ trên ${settings.brandName}.`,
      canonical: `${origin}${lp('/blog')}`,
      robots: 'noindex, nofollow',
      ogType: 'website',
      image: normalizeImageUrl(settings.defaultShareImage, origin),
      jsonLd: null,
      ssrHtml: wrap(
        `<h1>404 — Không tìm thấy bài viết</h1><p><a href="${escapeHtml(lp('/blog'))}">Quay lại Blog ${escapeHtml(settings.brandName)}</a></p>`,
        { basePath: '/blog' },
      ),
    }
  }

  // Blog Category: /blog/danh-muc/:categorySlug
  const blogCatMatch = basePath.match(/^\/blog\/danh-muc\/([^/]+)$/)
  if (blogCatMatch) {
    const cSlug = decodeURIComponent(blogCatMatch[1])
    const cat = blogCategories.find((c) => c.Slug === cSlug)
    if (cat) {
      const catPosts = blogPosts.filter((p) => p.Category_Slug === cSlug)
      const title = `${cat.Name} | ${tUi(lang, 'navBlog')} ${settings.brandName}`
      const catBasePath = `/blog/danh-muc/${cat.Slug}`
      const breadcrumbHtml = buildSsrBreadcrumb([
        { label: tUi(lang, 'navHome'), href: lp('/') },
        { label: tUi(lang, 'navBlog'), href: lp('/blog') },
        { label: cat.Name },
      ])
      const catNavHtml = blogCategories.length
        ? `<nav class="seo-ssr-cats" aria-label="Chuyên mục Blog">${blogCategories
            .map(
              (c) => `<a href="${escapeHtml(lp(`/blog/danh-muc/${c.Slug}`))}">${escapeHtml(c.Name)}</a>`,
            )
            .join(' · ')}</nav>`
        : ''
      const listHtml = renderSsrCardList(
        catPosts.map((p) => ({
          href: lp(`/blog/${p.Slug}`),
          title: pickLocalized(p, 'Title', lang),
          meta: pickLocalized(p, 'Excerpt', lang),
          imgHtml: renderSsrImg(p.Featured_Image, p.Featured_Alt || pickLocalized(p, 'Title', lang), origin),
        })),
      )
      return {
        ...common,
        title,
        description: cat.Description,
        canonical: `${origin}${lp(catBasePath)}`,
        robots: 'index, follow',
        ogType: 'website',
        image: normalizeImageUrl(catPosts[0]?.Featured_Image || settings.defaultShareImage, origin),
        jsonLd: buildCollectionJsonLd({
          title,
          description: cat.Description,
          url: catBasePath,
          breadcrumbs: [
            { name: settings.brandName, url: '/' },
            { name: tUi(lang, 'navBlog'), url: '/blog' },
            { name: cat.Name, url: catBasePath },
          ],
          origin,
          brandName: settings.brandName,
          lang,
        }),
        ssrHtml: wrap(
          `${breadcrumbHtml}<h1>${escapeHtml(cat.Name)}</h1><p>${escapeHtml(cat.Description)}</p>${catNavHtml}${listHtml}`,
        ),
      }
    }
    return {
      ...common,
      status: 404,
      noIndexHeader: true,
      hreflangLinks: [],
      title: `404 — Không tìm thấy chuyên mục | ${settings.brandName}`,
      description: `Chuyên mục bài viết không tồn tại trên ${settings.brandName}.`,
      canonical: `${origin}${lp('/blog')}`,
      robots: 'noindex, nofollow',
      ogType: 'website',
      image: normalizeImageUrl(settings.defaultShareImage, origin),
      jsonLd: null,
      ssrHtml: wrap(
        `<h1>404 — Không tìm thấy chuyên mục</h1><p><a href="${escapeHtml(lp('/blog'))}">Quay lại Blog ${escapeHtml(settings.brandName)}</a></p>`,
        { basePath: '/blog' },
      ),
    }
  }

  // Blog List: /blog
  if (basePath === '/blog') {
    const title = pg.blogPage.seoTitle || pg.blogPage.title
    const description = pg.blogPage.seoDescription || pg.blogPage.subtitle
    const breadcrumbHtml = buildSsrBreadcrumb([
      { label: tUi(lang, 'navHome'), href: lp('/') },
      { label: tUi(lang, 'navBlog') },
    ])
    const catNavHtml = blogCategories.length
      ? `<nav class="seo-ssr-cats" aria-label="Chuyên mục Blog">${blogCategories
          .map(
            (c) => `<a href="${escapeHtml(lp(`/blog/danh-muc/${c.Slug}`))}">${escapeHtml(c.Name)}</a>`,
          )
          .join(' · ')}</nav>`
      : ''
    const listHtml = renderSsrCardList(
      blogPosts.map((p) => ({
        href: lp(`/blog/${p.Slug}`),
        title: pickLocalized(p, 'Title', lang),
        meta: pickLocalized(p, 'Excerpt', lang),
        imgHtml: renderSsrImg(p.Featured_Image, p.Featured_Alt || pickLocalized(p, 'Title', lang), origin),
      })),
    )
    return {
      ...common,
      title,
      description,
      canonical: `${origin}${lp('/blog')}`,
      robots: 'index, follow',
      ogType: 'website',
      image: normalizeImageUrl(blogPosts[0]?.Featured_Image || settings.defaultShareImage, origin),
      jsonLd: buildCollectionJsonLd({
        title,
        description,
        url: '/blog',
        breadcrumbs: [
          { name: settings.brandName, url: '/' },
          { name: tUi(lang, 'navBlog'), url: '/blog' },
        ],
        origin,
        brandName: settings.brandName,
        lang,
      }),
      ssrHtml: wrap(
        `${breadcrumbHtml}<h1>${escapeHtml(pg.blogPage.title)}</h1><p>${escapeHtml(pg.blogPage.subtitle)}</p>${catNavHtml}${listHtml}`,
      ),
    }
  }

  // Project Detail: /du-an/:slug
  const prjDetailMatch = basePath.match(/^\/du-an\/(?!danh-muc\/)([^/]+)$/)
  if (prjDetailMatch) {
    const slug = decodeURIComponent(prjDetailMatch[1])
    const prj = projects.find((p) => p.slug === slug)
    if (prj) {
      const locTitle = pickLocalized(prj, 'title', lang)
      const locSummary = pickLocalized(prj, 'summary', lang)
      const locDescHtml = pickLocalized(prj, 'descriptionHtml', lang)
      const locSeoTitle = pickLocalized(prj, 'seoTitle', lang) || `${locTitle} | ${settings.brandName}`
      const locSeoDesc = pickLocalized(prj, 'seoDescription', lang) || locSummary
      const prjCat = projectCategories.find((c) => c.slug === prj.categorySlug)
      const breadcrumbHtml = buildSsrBreadcrumb([
        { label: tUi(lang, 'navHome'), href: lp('/') },
        { label: tUi(lang, 'navProjects'), href: lp('/du-an') },
        ...(prjCat
          ? [{ label: pickLocalized(prjCat, 'name', lang), href: lp(`/du-an/danh-muc/${prjCat.slug}`) }]
          : []),
        { label: locTitle },
      ])
      const coverHtml = prj.coverImage
        ? `<figure class="seo-ssr-cover">${renderSsrImg(
            prj.coverImage,
            prj.coverAlt || locTitle,
            origin,
            { eager: true },
          )}</figure>`
        : ''
      const specsPairs = [
        prj.location ? `<li><strong>Địa điểm:</strong> ${escapeHtml(prj.location)}</li>` : '',
        prj.area ? `<li><strong>Diện tích:</strong> ${escapeHtml(prj.area)}</li>` : '',
        prj.style ? `<li><strong>Phong cách:</strong> ${escapeHtml(prj.style)}</li>` : '',
        prj.year ? `<li><strong>Năm thực hiện:</strong> ${escapeHtml(String(prj.year))}</li>` : '',
        prj.budgetRange ? `<li><strong>Ngân sách tham khảo:</strong> ${escapeHtml(prj.budgetRange)}</li>` : '',
      ].filter(Boolean)
      const specsHtml = specsPairs.length ? `<ul class="seo-ssr-specs">${specsPairs.join('')}</ul>` : ''
      const briefHtml = prj.clientBrief
        ? `<blockquote><p>${escapeHtml(prj.clientBrief)}</p></blockquote>`
        : ''
      const compare3d = prj.compare3dUrl || prj.compare3dImage || ''
      const compareReal = prj.compareRealUrl || prj.compareRealImage || ''
      const compareHtml =
        compare3d && compareReal
          ? `<section><h2>So sánh Phối cảnh 3D &amp; Thực tế Thi công</h2><div class="seo-ssr-gallery"><figure>${renderSsrImg(
              compare3d,
              `${locTitle} — Phối cảnh 3D thiết kế`,
              origin,
            )}<figcaption>Phối cảnh 3D thiết kế</figcaption></figure><figure>${renderSsrImg(
              compareReal,
              `${locTitle} — Ảnh thực tế thi công`,
              origin,
            )}<figcaption>Ảnh thực tế thi công</figcaption></figure></div></section>`
          : ''
      const rawPrjImgs = Array.isArray(prj.images) && prj.images.length ? prj.images : Array.isArray(prj.gallery) ? prj.gallery : []
      const galleryList = rawPrjImgs
        .map((item) => (typeof item === 'string' ? { url: item, alt: '' } : item))
        .filter((item) => item && item.url && item.url !== prj.coverImage)
        .slice(0, 10)
      const galleryHtml = galleryList.length
        ? `<section><h2>Bộ ảnh công trình ${escapeHtml(locTitle)}</h2><div class="seo-ssr-gallery">${galleryList
            .map(
              (g, gIdx) =>
                `<figure>${renderSsrImg(
                  g.url,
                  g.alt || `${locTitle} — Góc nhìn ${gIdx + 2}`,
                  origin,
                )}${g.alt ? `<figcaption>${escapeHtml(g.alt)}</figcaption>` : ''}</figure>`,
            )
            .join('')}</div></section>`
        : ''
      const relatedProjects = [
        ...projects.filter((p) => p.slug !== prj.slug && p.categorySlug === prj.categorySlug),
        ...projects.filter((p) => p.slug !== prj.slug && p.categorySlug !== prj.categorySlug),
      ].slice(0, 4)
      const relatedHtml = relatedProjects.length
        ? `<section><h2>Công trình liên quan</h2>${renderSsrCardList(
            relatedProjects.map((rp) => ({
              href: lp(`/du-an/${rp.slug}`),
              title: pickLocalized(rp, 'title', lang),
              meta: [rp.area, rp.location].filter(Boolean).join(' · '),
              imgHtml: renderSsrImg(rp.coverImage, rp.coverAlt || pickLocalized(rp, 'title', lang), origin),
            })),
          )}</section>`
        : ''
      const ctaHtml = `<p><a href="${escapeHtml(lp('/lien-he'))}">Nhận tư vấn &amp; báo giá mẫu ${escapeHtml(locTitle)}</a></p>`

      return {
        ...common,
        title: locSeoTitle,
        description: locSeoDesc,
        canonical: `${origin}${lp(`/du-an/${prj.slug}`)}`,
        robots: 'index, follow',
        ogType: 'article',
        image: normalizeImageUrl(prj.coverImage || settings.defaultShareImage, origin),
        jsonLd: buildProjectJsonLd(
          { ...prj, title: locTitle, summary: locSummary, seoTitle: locSeoTitle, seoDescription: locSeoDesc },
          settings,
          origin,
          lang,
        ),
        ssrHtml: wrap(
          `<article>${breadcrumbHtml}<h1>${escapeHtml(locTitle)}</h1><p>${escapeHtml(
            locSummary,
          )}</p>${coverHtml}${specsHtml}${briefHtml}${sanitizeBlogHtml(
            locDescHtml || '',
          )}${compareHtml}${galleryHtml}${ctaHtml}</article>${relatedHtml}`,
        ),
      }
    }
    return {
      ...common,
      status: 404,
      noIndexHeader: true,
      hreflangLinks: [],
      title: `404 — Không tìm thấy dự án | ${settings.brandName}`,
      description: `Dự án không tồn tại trên ${settings.brandName}.`,
      canonical: `${origin}${lp('/du-an')}`,
      robots: 'noindex, nofollow',
      ogType: 'website',
      image: normalizeImageUrl(settings.defaultShareImage, origin),
      jsonLd: null,
      ssrHtml: wrap(
        `<h1>404 — Không tìm thấy dự án</h1><p><a href="${escapeHtml(lp('/du-an'))}">Xem danh sách dự án</a></p>`,
        { basePath: '/du-an' },
      ),
    }
  }

  // Project Category or List
  if (basePath === '/du-an' || basePath.startsWith('/du-an/danh-muc/')) {
    const isCatPath = basePath.startsWith('/du-an/danh-muc/')
    const cSlug = basePath.replace('/du-an/danh-muc/', '')
    const cat = isCatPath
      ? projectCategories.find((c) => c.slug === decodeURIComponent(cSlug))
      : null
    if (isCatPath && !cat) {
      return {
        ...common,
        status: 404,
        noIndexHeader: true,
        hreflangLinks: [],
        title: `404 — Không tìm thấy danh mục dự án | ${settings.brandName}`,
        description: `Danh mục dự án không tồn tại trên ${settings.brandName}.`,
        canonical: `${origin}${lp('/du-an')}`,
        robots: 'noindex, nofollow',
        ogType: 'website',
        image: normalizeImageUrl(settings.defaultShareImage, origin),
        jsonLd: null,
        ssrHtml: wrap(
          `<h1>404 — Không tìm thấy danh mục dự án</h1><p><a href="${escapeHtml(lp('/du-an'))}">Xem tất cả dự án</a></p>`,
          { basePath: '/du-an' },
        ),
      }
    }
    const list = cat ? projects.filter((p) => p.categorySlug === cat.slug) : projects
    const title = cat ? `${pickLocalized(cat, 'name', lang)} | ${settings.brandName}` : pg.projectsPage.seoTitle || pg.projectsPage.title
    const description = cat ? pickLocalized(cat, 'description', lang) : pg.projectsPage.seoDescription || pg.projectsPage.subtitle
    const urlPath = cat ? `/du-an/danh-muc/${cat.slug}` : '/du-an'
    const breadcrumbHtml = buildSsrBreadcrumb([
      { label: tUi(lang, 'navHome'), href: lp('/') },
      ...(cat
        ? [{ label: tUi(lang, 'navProjects'), href: lp('/du-an') }, { label: pickLocalized(cat, 'name', lang) }]
        : [{ label: tUi(lang, 'navProjects') }]),
    ])
    const catNavHtml = projectCategories.length
      ? `<nav class="seo-ssr-cats" aria-label="Danh mục Dự án"><a href="${escapeHtml(lp('/du-an'))}">${escapeHtml(tUi(lang, 'navProjects'))}</a> · ${projectCategories
          .map(
            (c) =>
              `<a href="${escapeHtml(lp(`/du-an/danh-muc/${c.slug}`))}">${escapeHtml(pickLocalized(c, 'name', lang))}</a>`,
          )
          .join(' · ')}</nav>`
      : ''
    const listHtml = renderSsrCardList(
      list.map((p) => ({
        href: lp(`/du-an/${p.slug}`),
        title: pickLocalized(p, 'title', lang),
        meta: [p.area, p.location, pickLocalized(p, 'summary', lang)].filter(Boolean).join(' · '),
        imgHtml: renderSsrImg(p.coverImage, p.coverAlt || pickLocalized(p, 'title', lang), origin),
      })),
    )
    return {
      ...common,
      title,
      description,
      canonical: `${origin}${lp(urlPath)}`,
      robots: 'index, follow',
      ogType: 'website',
      image: normalizeImageUrl(list[0]?.coverImage || settings.defaultShareImage, origin),
      jsonLd: buildCollectionJsonLd({
        title,
        description,
        url: urlPath,
        breadcrumbs: [
          { name: settings.brandName, url: '/' },
          { name: tUi(lang, 'navProjects'), url: '/du-an' },
          ...(cat ? [{ name: pickLocalized(cat, 'name', lang), url: urlPath }] : []),
        ],
        origin,
        brandName: settings.brandName,
        lang,
      }),
      ssrHtml: wrap(
        `${breadcrumbHtml}<h1>${escapeHtml(cat ? pickLocalized(cat, 'name', lang) : pg.projectsPage.title)}</h1><p>${escapeHtml(
          description,
        )}</p>${catNavHtml}${listHtml}`,
      ),
    }
  }

  // Product Detail: /san-pham/:slug
  const prdDetailMatch = basePath.match(/^\/san-pham\/(?!danh-muc\/)([^/]+)$/)
  if (prdDetailMatch) {
    const slug = decodeURIComponent(prdDetailMatch[1])
    const prd = products.find((p) => p.slug === slug)
    if (prd) {
      const locName = pickLocalized(prd, 'name', lang)
      const locSummary = pickLocalized(prd, 'summary', lang)
      const locDescHtml = pickLocalized(prd, 'descriptionHtml', lang)
      const locSeoTitle = pickLocalized(prd, 'seoTitle', lang) || `${locName} | ${settings.brandName}`
      const locSeoDesc = pickLocalized(prd, 'seoDescription', lang) || locSummary
      const prdCat = productCategories.find((c) => c.slug === prd.categorySlug)
      const breadcrumbHtml = buildSsrBreadcrumb([
        { label: tUi(lang, 'navHome'), href: lp('/') },
        { label: tUi(lang, 'navProducts'), href: lp('/san-pham') },
        ...(prdCat
          ? [{ label: pickLocalized(prdCat, 'name', lang), href: lp(`/san-pham/danh-muc/${prdCat.slug}`) }]
          : []),
        { label: locName },
      ])
      const coverHtml = prd.coverImage
        ? `<figure class="seo-ssr-cover">${renderSsrImg(
            prd.coverImage,
            prd.coverAlt || locName,
            origin,
            { eager: true },
          )}</figure>`
        : ''
      const rawPrdImgs = Array.isArray(prd.images) && prd.images.length ? prd.images : Array.isArray(prd.gallery) ? prd.gallery : []
      const galleryList = rawPrdImgs
        .map((item) => (typeof item === 'string' ? { url: item, alt: '' } : item))
        .filter((item) => item && item.url && item.url !== prd.coverImage)
        .slice(0, 6)
      const galleryHtml = galleryList.length
        ? `<div class="seo-ssr-gallery">${galleryList
            .map(
              (g, gIdx) =>
                `<figure>${renderSsrImg(g.url, g.alt || `${locName} — Hình ${gIdx + 2}`, origin)}</figure>`,
            )
            .join('')}</div>`
        : ''
      const relatedProducts = products.filter((p) => p.slug !== prd.slug).slice(0, 4)
      const relatedHtml = relatedProducts.length
        ? `<section><h2>Sản phẩm nội thất liên quan</h2>${renderSsrCardList(
            relatedProducts.map((rp) => ({
              href: lp(`/san-pham/${rp.slug}`),
              title: pickLocalized(rp, 'name', lang),
              meta: formatPriceVnd(rp.price, rp.priceText, lang),
              imgHtml: renderSsrImg(rp.coverImage, rp.coverAlt || pickLocalized(rp, 'name', lang), origin),
            })),
          )}</section>`
        : ''
      const ctaHtml = `<p><a href="${escapeHtml(lp('/lien-he'))}">Đặt đóng theo kích thước thực tế — ${escapeHtml(locName)}</a></p>`

      return {
        ...common,
        title: locSeoTitle,
        description: locSeoDesc,
        canonical: `${origin}${lp(`/san-pham/${prd.slug}`)}`,
        robots: 'index, follow',
        ogType: 'product',
        image: normalizeImageUrl(prd.coverImage || settings.defaultShareImage, origin),
        jsonLd: buildProductJsonLd(
          { ...prd, name: locName, summary: locSummary, seoDescription: locSeoDesc },
          settings,
          origin,
          lang,
        ),
        ssrHtml: wrap(
          `<article>${breadcrumbHtml}<h1>${escapeHtml(locName)}</h1><p><strong>${escapeHtml(
            formatPriceVnd(prd.price, prd.priceText, lang),
          )}</strong></p><p>${escapeHtml(locSummary)}</p>${coverHtml}${sanitizeBlogHtml(
            locDescHtml || '',
          )}${galleryHtml}${ctaHtml}</article>${relatedHtml}`,
        ),
      }
    }
    return {
      ...common,
      status: 404,
      noIndexHeader: true,
      hreflangLinks: [],
      title: `404 — Không tìm thấy sản phẩm | ${settings.brandName}`,
      description: `Sản phẩm không tồn tại trên ${settings.brandName}.`,
      canonical: `${origin}${lp('/san-pham')}`,
      robots: 'noindex, nofollow',
      ogType: 'website',
      image: normalizeImageUrl(settings.defaultShareImage, origin),
      jsonLd: null,
      ssrHtml: wrap(
        `<h1>404 — Không tìm thấy sản phẩm</h1><p><a href="${escapeHtml(lp('/san-pham'))}">Xem danh sách sản phẩm</a></p>`,
        { basePath: '/san-pham' },
      ),
    }
  }

  // Product Category or List
  if (basePath === '/san-pham' || basePath.startsWith('/san-pham/danh-muc/')) {
    const isCatPath = basePath.startsWith('/san-pham/danh-muc/')
    const cSlug = basePath.replace('/san-pham/danh-muc/', '')
    const cat = isCatPath
      ? productCategories.find((c) => c.slug === decodeURIComponent(cSlug))
      : null
    if (isCatPath && !cat) {
      return {
        ...common,
        status: 404,
        noIndexHeader: true,
        hreflangLinks: [],
        title: `404 — Không tìm thấy danh mục sản phẩm | ${settings.brandName}`,
        description: `Danh mục sản phẩm không tồn tại trên ${settings.brandName}.`,
        canonical: `${origin}${lp('/san-pham')}`,
        robots: 'noindex, nofollow',
        ogType: 'website',
        image: normalizeImageUrl(settings.defaultShareImage, origin),
        jsonLd: null,
        ssrHtml: wrap(
          `<h1>404 — Không tìm thấy danh mục sản phẩm</h1><p><a href="${escapeHtml(lp('/san-pham'))}">Xem tất cả sản phẩm</a></p>`,
          { basePath: '/san-pham' },
        ),
      }
    }
    const list = cat ? products.filter((p) => p.categorySlug === cat.slug) : products
    const title = cat ? `${pickLocalized(cat, 'name', lang)} | ${settings.brandName}` : pg.productsPage.seoTitle || pg.productsPage.title
    const description = cat ? pickLocalized(cat, 'description', lang) : pg.productsPage.seoDescription || pg.productsPage.subtitle
    const urlPath = cat ? `/san-pham/danh-muc/${cat.slug}` : '/san-pham'
    const breadcrumbHtml = buildSsrBreadcrumb([
      { label: tUi(lang, 'navHome'), href: lp('/') },
      ...(cat
        ? [{ label: tUi(lang, 'navProducts'), href: lp('/san-pham') }, { label: pickLocalized(cat, 'name', lang) }]
        : [{ label: tUi(lang, 'navProducts') }]),
    ])
    const catNavHtml = productCategories.length
      ? `<nav class="seo-ssr-cats" aria-label="Danh mục Sản phẩm"><a href="${escapeHtml(lp('/san-pham'))}">${escapeHtml(tUi(lang, 'navProducts'))}</a> · ${productCategories
          .map(
            (c) =>
              `<a href="${escapeHtml(lp(`/san-pham/danh-muc/${c.slug}`))}">${escapeHtml(pickLocalized(c, 'name', lang))}</a>`,
          )
          .join(' · ')}</nav>`
      : ''
    const listHtml = renderSsrCardList(
      list.map((p) => ({
        href: lp(`/san-pham/${p.slug}`),
        title: pickLocalized(p, 'name', lang),
        meta: formatPriceVnd(p.price, p.priceText, lang),
        imgHtml: renderSsrImg(p.coverImage, p.coverAlt || pickLocalized(p, 'name', lang), origin),
      })),
    )
    return {
      ...common,
      title,
      description,
      canonical: `${origin}${lp(urlPath)}`,
      robots: 'index, follow',
      ogType: 'website',
      image: normalizeImageUrl(list[0]?.coverImage || settings.defaultShareImage, origin),
      jsonLd: buildCollectionJsonLd({
        title,
        description,
        url: urlPath,
        breadcrumbs: [
          { name: settings.brandName, url: '/' },
          { name: tUi(lang, 'navProducts'), url: '/san-pham' },
          ...(cat ? [{ name: pickLocalized(cat, 'name', lang), url: urlPath }] : []),
        ],
        origin,
        brandName: settings.brandName,
        lang,
      }),
      ssrHtml: wrap(
        `${breadcrumbHtml}<h1>${escapeHtml(cat ? pickLocalized(cat, 'name', lang) : pg.productsPage.title)}</h1><p>${escapeHtml(
          description,
        )}</p>${catNavHtml}${listHtml}`,
      ),
    }
  }

  // Feng Shui Interactive Architectural Hub + 3 SEO Purpose Spokes
  const fsRouteMeta = resolveFengShuiRouteMeta(basePath)
  if (fsRouteMeta) {
    const fsPg = pg.fengShuiPage
    const spoke = fsRouteMeta.purpose
    const pageTitle = spoke ? pickLang(spoke.title, lang) : fsPg.title
    const pageSubtitle = spoke ? pickLang(spoke.subtitle, lang) : fsPg.subtitle
    const seoTitle = spoke ? pickLang(spoke.seoTitle, lang) : fsPg.seoTitle || fsPg.title
    const seoDesc = spoke ? pickLang(spoke.seoDescription, lang) : fsPg.seoDescription || fsPg.subtitle
    const activeFaqs = spoke
      ? spoke.faqs?.[lang] || spoke.faqs?.vi || spoke.faqs?.en || []
      : Array.isArray(fsPg.faqs)
        ? fsPg.faqs
        : []
    const faqHtml = activeFaqs
      .filter((f) => f && f.q && f.a)
      .map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`)
      .join('')
    const siloLinksHtml = FENG_SHUI_PURPOSES.map(
      (fp) =>
        `<li><a href="${escapeHtml(lp(fp.basePath))}">${escapeHtml(pickLang(fp.shortLabel, lang))}</a> — ${escapeHtml(
          pickLang(fp.shortDesc, lang),
        )}</li>`,
    ).join('')
    const breadcrumbHtml = buildSsrBreadcrumb([
      { label: tUi(lang, 'navHome'), href: lp('/') },
      ...(spoke
        ? [{ label: tUi(lang, 'navFengShui'), href: lp('/phong-thuy') }, { label: pickLang(spoke.shortLabel, lang) }]
        : [{ label: tUi(lang, 'navFengShui') }]),
    ])
    const heroImg = renderSsrImg(
      settings.pageBanners?.fengshui?.image || settings.heroImage,
      `${pageTitle} — ${settings.brandName}`,
      origin,
      { className: 'seo-ssr-inline-banner' },
    )
    const seoPageData = {
      ...fsPg,
      title: pageTitle,
      subtitle: pageSubtitle,
      seoTitle,
      seoDescription: seoDesc,
      faqs: activeFaqs,
    }
    return {
      ...common,
      hreflangLinks: buildHreflangLinks(fsRouteMeta.basePath, origin),
      title: seoTitle,
      description: seoDesc,
      canonical: `${origin}${lp(fsRouteMeta.basePath)}`,
      robots: 'index, follow',
      ogType: 'website',
      image: normalizeImageUrl(settings.heroImage || settings.defaultShareImage, origin),
      jsonLd: buildFengShuiJsonLd(seoPageData, settings, origin, lang, {
        basePath: fsRouteMeta.basePath,
        purposeLabel: spoke ? pickLang(spoke.shortLabel, lang) : '',
      }),
      ssrHtml: wrap(
        `${breadcrumbHtml}<h1>${escapeHtml(pageTitle)}</h1><p>${escapeHtml(pageSubtitle)}</p>${heroImg}<ul>${siloLinksHtml}</ul>${faqHtml}<p><a href="${escapeHtml(lp('/du-an'))}">${escapeHtml(tUi(lang, 'ctaExploreProjects'))}</a> · <a href="${escapeHtml(lp('/lien-he'))}">${escapeHtml(tUi(lang, 'navContact'))}</a></p>`,
        { basePath: fsRouteMeta.basePath },
      ),
    }
  }

  // Image & PDF Compression + XMP Metadata Tool (/nen-hinh)
  if (basePath === '/nen-hinh') {
    const icMeta = getImageCompressMeta(lang)
    const specsHtml = (icMeta.specs || []).map((sp) => `<li>${escapeHtml(sp)}</li>`).join('')
    const faqHtml = (icMeta.faqs || [])
      .filter((f) => f && f.q && f.a)
      .map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`)
      .join('')
    const breadcrumbHtml = buildSsrBreadcrumb([
      { label: tUi(lang, 'navHome'), href: lp('/') },
      { label: tUi(lang, 'navCompress') },
    ])
    const bannerImg = renderSsrImg(
      settings.pageBanners?.compress?.image || settings.heroImage,
      `${icMeta.title} — ${settings.brandName}`,
      origin,
      { className: 'seo-ssr-inline-banner' },
    )
    return {
      ...common,
      hreflangLinks: buildHreflangLinks('/nen-hinh', origin),
      title: icMeta.seoTitle,
      description: icMeta.seoDescription,
      canonical: `${origin}${lp('/nen-hinh')}`,
      robots: 'index, follow',
      ogType: 'website',
      image: normalizeImageUrl(settings.heroImage || settings.defaultShareImage, origin),
      jsonLd: buildImageCompressJsonLd(icMeta, settings, origin, lang),
      ssrHtml: wrap(
        `${breadcrumbHtml}<h1>${escapeHtml(icMeta.title)}</h1><p>${escapeHtml(icMeta.subtitle)}</p>${bannerImg}<ul>${specsHtml}</ul>${faqHtml}<p><a href="${escapeHtml(lp('/du-an'))}">${escapeHtml(tUi(lang, 'ctaExploreProjects'))}</a> · <a href="${escapeHtml(lp('/lien-he'))}">${escapeHtml(tUi(lang, 'navContact'))}</a></p>`,
        { basePath: '/nen-hinh' },
      ),
    }
  }

  // About / Contact / Home (strict route check to eliminate Soft 404 on unknown top-level paths)
  const isAbout = basePath === '/gioi-thieu'
  const isContact = basePath === '/lien-he'
  const isHome = basePath === '/' || basePath === ''
  if (!isAbout && !isContact && !isHome) {
    return {
      ...common,
      status: 404,
      noIndexHeader: true,
      hreflangLinks: [],
      title: `404 — Trang không tồn tại | ${settings.brandName}`,
      description: `Đường dẫn bạn truy cập không tồn tại trên ${settings.brandName}.`,
      canonical: `${origin}${lp('/')}`,
      robots: 'noindex, nofollow',
      ogType: 'website',
      image: normalizeImageUrl(settings.defaultShareImage, origin),
      jsonLd: null,
      ssrHtml: wrap(
        `<h1>404 — Trang không tồn tại</h1><p><a href="${escapeHtml(lp('/'))}">Về trang chủ ${escapeHtml(settings.brandName)}</a></p>`,
        { basePath: '/' },
      ),
    }
  }
  const title = isAbout
    ? pg.about.title
    : isContact
      ? pg.contactPage.seoTitle || pg.contactPage.title
      : lang === DEFAULT_LANG
        ? settings.seoTitle
        : `${settings.brandName} | ${pg.home.heroTitle}`
  const description = isAbout
    ? pg.about.subtitle
    : isContact
      ? pg.contactPage.seoDescription || pg.contactPage.subtitle
      : lang === DEFAULT_LANG
        ? settings.seoDescription
        : pg.home.heroSubtitle

  const homeFaqs =
    isHome && pg.home.visible?.faq !== false && Array.isArray(pg.home.faqs)
      ? pg.home.faqs.filter((f) => f && String(f.q || '').trim() && String(f.a || '').trim())
      : []

  const homeFaqSsrHtml = homeFaqs.length
    ? `<section><h2>${escapeHtml(pg.home.faqTitle || 'Câu hỏi thường gặp')}</h2><dl>${homeFaqs
        .map((f) => `<dt><strong>${escapeHtml(f.q)}</strong></dt><dd>${escapeHtml(f.a)}</dd>`)
        .join('')}</dl></section>`
    : ''

  const teamMembers = normalizeTeamMembers(settings.teamMembers, Boolean(settings.teamMembersManaged)).filter(
    (m) => m && m.enabled !== false && m.name,
  )
  const partners = normalizePartners(settings.partners, Boolean(settings.partnersManaged)).filter(
    (p) => p && p.enabled !== false && (p.name || p.logo),
  )

  const teamSsrHtml = teamMembers.length
    ? `<section><h2>${escapeHtml(isAbout ? pg.about.teamTitle : pg.home.teamTitle || 'Đội ngũ Kiến trúc sư')}</h2><ul class="seo-ssr-cards">${teamMembers
        .map(
          (m) =>
            `<li class="seo-ssr-card">${
              m.avatar
                ? `<div class="seo-ssr-card-img">${renderSsrImg(
                    m.avatar,
                    `${m.name} — ${m.role || settings.brandName}`,
                    origin,
                  )}</div>`
                : ''
            }<strong>${escapeHtml(m.name)}</strong><p class="seo-ssr-card-meta">${escapeHtml(
              [m.role, m.experience].filter(Boolean).join(' · '),
            )}</p>${m.bio ? `<p>${escapeHtml(m.bio)}</p>` : ''}</li>`,
        )
        .join('')}</ul></section>`
    : ''

  const partnersSsrHtml = partners.length
    ? `<section><h2>${escapeHtml(isAbout ? pg.about.partnersTitle : pg.home.partnersTitle || 'Đối tác & Thương hiệu chính hãng')}</h2><ul class="seo-ssr-cards">${partners
        .map((p) => {
          const logo = p.logo ? renderSsrImg(p.logo, `${p.name} — ${p.category || 'Đối tác PH47 DESIGN'}`, origin) : ''
          const inner = `${logo ? `<div class="seo-ssr-card-img">${logo}</div>` : ''}<strong>${escapeHtml(p.name)}</strong>`
          const linkOrSpan = /^https?:\/\//i.test(String(p.url || ''))
            ? `<a href="${escapeHtml(p.url)}" rel="noopener noreferrer">${inner}</a>`
            : inner
          return `<li class="seo-ssr-card">${linkOrSpan}${
            p.category ? `<p class="seo-ssr-card-meta">${escapeHtml(p.category)}</p>` : ''
          }</li>`
        })
        .join('')}</ul></section>`
    : ''

  const targetBase = isAbout ? '/gioi-thieu' : isContact ? '/lien-he' : '/'
  let mainHtml = ''
  if (isHome) {
    const heroImgHtml = renderSsrImg(
      settings.heroImage || '/images/mau-nha-dep-villa-bien-hoa-01.webp',
      settings.heroImageAlt || pg.home.heroTitle || settings.brandName,
      origin,
      {
        className: 'seo-ssr-hero-img',
        style: buildImageFrameStyle(settings.heroImageFocal, { includeHeroFilter: true }),
        eager: true,
      },
    )
    const projectsGridHtml = renderSsrCardList(
      projects.slice(0, 12).map((p) => ({
        href: lp(`/du-an/${p.slug}`),
        title: pickLocalized(p, 'title', lang),
        meta: [p.area, p.location].filter(Boolean).join(' · '),
        imgHtml: renderSsrImg(p.coverImage, p.coverAlt || pickLocalized(p, 'title', lang), origin),
      })),
    )
    const productsGridHtml = renderSsrCardList(
      products.slice(0, 6).map((p) => ({
        href: lp(`/san-pham/${p.slug}`),
        title: pickLocalized(p, 'name', lang),
        meta: formatPriceVnd(p.price, p.priceText, lang),
        imgHtml: renderSsrImg(p.coverImage, p.coverAlt || pickLocalized(p, 'name', lang), origin),
      })),
    )
    const postsGridHtml = renderSsrCardList(
      blogPosts.slice(0, 6).map((p) => ({
        href: lp(`/blog/${p.Slug}`),
        title: pickLocalized(p, 'Title', lang),
        meta: pickLocalized(p, 'Excerpt', lang),
        imgHtml: renderSsrImg(p.Featured_Image, p.Featured_Alt || pickLocalized(p, 'Title', lang), origin),
      })),
    )
    mainHtml = `
    <section class="seo-ssr-hero">
      ${heroImgHtml}
      <div class="seo-ssr-hero-scrim" aria-hidden="true"></div>
      <div class="seo-ssr-hero-inner">
        <div class="seo-ssr-eyebrow">${escapeHtml(pg.home.heroEyebrow || 'PH47 DESIGN')}</div>
        <h1>${escapeHtml(pg.home.heroTitle)}</h1>
        <p>${escapeHtml(pg.home.heroSubtitle || description)}</p>
        <div class="seo-ssr-hero-actions">
          <a class="seo-ssr-btn seo-ssr-btn--primary" href="${escapeHtml(lp(pg.home.heroPrimaryLink || '/du-an'))}">${escapeHtml(pg.home.heroPrimaryBtn || tUi(lang, 'ctaExploreProjects'))}</a>
          ${
            pg.home.heroSecondaryBtn
              ? `<a class="seo-ssr-btn seo-ssr-btn--outline" href="${escapeHtml(lp(pg.home.heroSecondaryLink || '/san-pham'))}">${escapeHtml(pg.home.heroSecondaryBtn)}</a>`
              : ''
          }
        </div>
      </div>
    </section>
    <div class="seo-ssr-links">
      <section><h2>${escapeHtml(pg.home.projectsTitle)}</h2>${projectsGridHtml}</section>
      <section><h2>${escapeHtml(pg.home.productsTitle)}</h2>${productsGridHtml}</section>
      ${teamSsrHtml}
      ${partnersSsrHtml}
      <section><h2>${escapeHtml(pg.home.blogTitle)}</h2>${postsGridHtml}</section>
      ${homeFaqSsrHtml}
    </div>`
  } else if (isAbout) {
    const breadcrumbHtml = buildSsrBreadcrumb([
      { label: tUi(lang, 'navHome'), href: lp('/') },
      { label: tUi(lang, 'navAbout') },
    ])
    const aboutImg = renderSsrImg(
      pg.about.image || '/images/project-neoclassical-villa.webp',
      pg.about.imageAlt || pg.about.title,
      origin,
      { eager: true },
    )
    const valuesHtml =
      Array.isArray(pg.about.values) && pg.about.values.length
        ? `<ul>${pg.about.values.map((v) => `<li>${escapeHtml(v)}</li>`).join('')}</ul>`
        : ''
    const studioImgs = (Array.isArray(settings.studioGallery) ? settings.studioGallery : [])
      .filter((g) => g && g.url)
      .slice(0, 6)
    const studioHtml = studioImgs.length
      ? `<section><h2>${escapeHtml(pg.about.studioGalleryTitle || 'Không gian Studio & Xưởng CNC')}</h2><div class="seo-ssr-gallery">${studioImgs
          .map(
            (g) =>
              `<figure>${renderSsrImg(g.url, g.alt || g.caption || 'PH47 DESIGN Studio', origin)}${
                g.caption ? `<figcaption>${escapeHtml(g.caption)}</figcaption>` : ''
              }</figure>`,
          )
          .join('')}</div></section>`
      : ''
    mainHtml = `${breadcrumbHtml}<h1>${escapeHtml(pg.about.title)}</h1><p>${escapeHtml(description)}</p><figure class="seo-ssr-cover">${aboutImg}</figure><h2>${escapeHtml(
      pg.about.storyTitle || '',
    )}</h2>${sanitizeBlogHtml(pg.about.storyHtml || '')}${valuesHtml}<p><a href="${escapeHtml(lp('/du-an'))}">${escapeHtml(
      tUi(lang, 'ctaExploreProjects'),
    )}</a> · <a href="${escapeHtml(lp('/lien-he'))}">${escapeHtml(tUi(lang, 'navContact'))}</a></p>${teamSsrHtml}${studioHtml}${partnersSsrHtml}`
  } else {
    const breadcrumbHtml = buildSsrBreadcrumb([
      { label: tUi(lang, 'navHome'), href: lp('/') },
      { label: tUi(lang, 'navContact') },
    ])
    const contactImg = renderSsrImg(
      settings.pageBanners?.contact?.image || settings.heroImage,
      `${pg.contactPage.title} — ${settings.brandName}`,
      origin,
      { className: 'seo-ssr-inline-banner' },
    )
    const phoneClean = String(settings.hotlineRaw || settings.hotline || '').replace(/[^0-9+]/g, '')
    const socials = getActiveSocialLinks(settings)
    const socialListHtml = socials.length
      ? `<ul>${socials
          .map(
            (s) =>
              `<li><a href="${escapeHtml(s.url)}" rel="noopener noreferrer">${escapeHtml(s.label || s.platform)}${
                s.handle ? ` (${escapeHtml(s.handle)})` : ''
              }</a></li>`,
          )
          .join('')}</ul>`
      : ''
    mainHtml = `${breadcrumbHtml}<h1>${escapeHtml(pg.contactPage.title)}</h1><p>${escapeHtml(description)}</p>${contactImg}<ul>
      ${settings.hotline ? `<li><strong>Hotline:</strong> <a href="tel:${escapeHtml(phoneClean)}">${escapeHtml(settings.hotline)}</a></li>` : ''}
      ${settings.email ? `<li><strong>Email:</strong> <a href="mailto:${escapeHtml(settings.email)}">${escapeHtml(settings.email)}</a></li>` : ''}
      ${settings.address ? `<li><strong>Địa chỉ:</strong> ${escapeHtml(settings.address)}</li>` : ''}
      ${settings.workingHours ? `<li><strong>Thời gian làm việc:</strong> ${escapeHtml(settings.workingHours)}</li>` : ''}
      ${settings.mapLink ? `<li><a href="${escapeHtml(settings.mapLink)}" rel="noopener noreferrer">Chỉ đường Google Maps — ${escapeHtml(settings.brandName)}</a></li>` : ''}
    </ul>${socialListHtml}<p><a href="${escapeHtml(lp('/du-an'))}">${escapeHtml(tUi(lang, 'ctaExploreProjects'))}</a> · <a href="${escapeHtml(lp('/san-pham'))}">${escapeHtml(tUi(lang, 'navProducts'))}</a> · <a href="${escapeHtml(lp('/blog'))}">${escapeHtml(tUi(lang, 'navBlog'))}</a></p>`
  }

  return {
    ...common,
    hreflangLinks: buildHreflangLinks(targetBase, origin),
    title,
    description,
    canonical: `${origin}${lp(targetBase)}`,
    robots: 'index, follow',
    ogType: 'website',
    image: normalizeImageUrl(settings.heroImage || settings.defaultShareImage, origin),
    jsonLd: buildHomeJsonLd(settings, origin, lang, { faqs: homeFaqs }),
    ssrHtml: wrap(mainHtml, { basePath: targetBase, isHome }),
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

  const preserveFormat = Boolean(body?.preserveFormat)
  return jsonResp({
    url: preserveFormat ? uploadJson.secure_url : buildOptimizedCloudinaryUrl(uploadJson.secure_url),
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

async function fetchRtdbFresh(rtdbUrl, path) {
  try {
    const resp = await fetch(`${rtdbUrl.replace(/\/+$/, '')}/${path}.json`, {
      signal: typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(3500) : undefined,
      cf: { cacheTtl: 0, cacheEverything: false },
    })
    if (!resp.ok) return null
    return await resp.json()
  } catch {
    return null
  }
}

async function handleZaloBotStatus(request, env) {
  if (request.method !== 'POST') return jsonResp({ error: 'Method Not Allowed' }, 405)

  const firebaseApiKey = String(env?.FIREBASE_API_KEY || '').trim()
  const adminUser = await verifyFirebaseAdminToken(request.headers.get('Authorization'), firebaseApiKey)
  if (!adminUser) return jsonResp({ error: 'Phiên đăng nhập Admin không hợp lệ.' }, 401)

  const body = await request.json().catch(() => ({}))
  const serverToken = String(env?.ZALO_BOT_TOKEN || '').trim()
  const token = serverToken || String(body?.tempToken || '').trim()

  if (!token) {
    return jsonResp({
      ok: false,
      configured: false,
      botInfo: null,
      error: 'Chưa cấu hình biến Secret ZALO_BOT_TOKEN trên Cloudflare Worker.',
    })
  }

  const res = await zaloBotApiCall(token, 'getMe', {}, 7000)
  return jsonResp({
    ok: Boolean(res?.ok),
    configured: Boolean(serverToken),
    usingTempToken: !serverToken && Boolean(token),
    botInfo: res?.ok ? res.result || null : null,
    error: res?.ok ? '' : res?.description || 'Token Bot Zalo không hợp lệ hoặc kết nối thất bại.',
  })
}

async function handleZaloBotUpdates(request, env) {
  if (request.method !== 'POST') return jsonResp({ error: 'Method Not Allowed' }, 405)

  const firebaseApiKey = String(env?.FIREBASE_API_KEY || '').trim()
  const adminUser = await verifyFirebaseAdminToken(request.headers.get('Authorization'), firebaseApiKey)
  if (!adminUser) return jsonResp({ error: 'Phiên đăng nhập Admin không hợp lệ.' }, 401)

  const body = await request.json().catch(() => ({}))
  const serverToken = String(env?.ZALO_BOT_TOKEN || '').trim()
  const token = serverToken || String(body?.tempToken || '').trim()

  if (!token) {
    return jsonResp(
      { ok: false, configured: false, chats: [], error: 'Chưa cấu hình biến Secret ZALO_BOT_TOKEN trên server.' },
      503,
    )
  }

  const scan = await scanZaloRecentChats(token, 5)
  return jsonResp({
    ...scan,
    configured: Boolean(serverToken),
  })
}

async function handleZaloBotTest(request, env) {
  if (request.method !== 'POST') return jsonResp({ error: 'Method Not Allowed' }, 405)

  const firebaseApiKey = String(env?.FIREBASE_API_KEY || '').trim()
  const adminUser = await verifyFirebaseAdminToken(request.headers.get('Authorization'), firebaseApiKey)
  if (!adminUser) return jsonResp({ error: 'Phiên đăng nhập Admin không hợp lệ.' }, 401)

  const body = await request.json().catch(() => ({}))
  const serverToken = String(env?.ZALO_BOT_TOKEN || '').trim()
  const token = serverToken || String(body?.tempToken || '').trim()

  if (!token) {
    return jsonResp(
      { ok: false, configured: false, error: 'Chưa cấu hình biến Secret ZALO_BOT_TOKEN trên Cloudflare Worker.' },
      503,
    )
  }

  const rtdbUrl = String(env?.FIREBASE_RTDB_URL || FIREBASE_RTDB_URL).replace(/\/+$/, '')
  const rawSettings = await fetchRtdbFresh(rtdbUrl, 'settings')
  const settings = mergeSiteSettings(rawSettings)
  const origin = getOrigin(request, env, settings)

  const cfg = normalizeZaloBotConfig(body?.config || settings.zaloBot)
  const targetRecipients = body?.chatId
    ? [{ chatId: String(body.chatId).trim(), name: String(body.name || 'Test').trim(), chatType: body.chatType || 'PRIVATE', enabled: true }]
    : cfg.recipients

  const text =
    String(body?.text || '').trim() ||
    renderZaloLeadMessage(cfg, body?.lead || buildSampleLead(settings.brandName), settings, origin)

  const report = await sendZaloMessageToRecipients(token, targetRecipients, text)
  return jsonResp({
    ...report,
    configured: Boolean(serverToken),
    previewText: text,
  })
}

async function handleZaloBotNotifyLead(request, env) {
  if (request.method !== 'POST') return jsonResp({ error: 'Method Not Allowed' }, 405)

  // Lightweight same-origin guard so third-party spam scripts cannot abuse the relay
  const reqOrigin = request.headers.get('Origin')
  const hostOrigin = new URL(request.url).origin
  if (reqOrigin && reqOrigin !== hostOrigin) {
    return jsonResp({ ok: false, error: 'Forbidden origin' }, 403)
  }

  const serverToken = String(env?.ZALO_BOT_TOKEN || '').trim()
  if (!serverToken) {
    return jsonResp({ ok: false, skipped: true, reason: 'ZALO_BOT_TOKEN_NOT_CONFIGURED' }, 200)
  }

  const body = await request.json().catch(() => ({}))
  const lead = body?.lead || body
  const name = String(lead?.name || '').trim()
  const phone = String(lead?.phone || '').trim()
  if (!name || !phone || name.length > 160 || phone.length > 40) {
    return jsonResp({ ok: false, error: 'Invalid lead payload' }, 400)
  }

  const rtdbUrl = String(env?.FIREBASE_RTDB_URL || FIREBASE_RTDB_URL).replace(/\/+$/, '')
  const rawSettings = await fetchRtdbFresh(rtdbUrl, 'settings')
  const settings = mergeSiteSettings(rawSettings)
  const cfg = normalizeZaloBotConfig(settings.zaloBot)

  if (!cfg.enabled) {
    return jsonResp({ ok: true, skipped: true, reason: 'DISABLED' }, 200)
  }

  const sourceType = String(body?.sourceType || lead?.sourceType || 'modal').toLowerCase()
  if (sourceType === 'contact' && cfg.notifyOnContactPage === false) {
    return jsonResp({ ok: true, skipped: true, reason: 'CONTACT_CHANNEL_OFF' }, 200)
  }
  if (sourceType !== 'contact' && cfg.notifyOnModal === false) {
    return jsonResp({ ok: true, skipped: true, reason: 'MODAL_CHANNEL_OFF' }, 200)
  }

  const activeRecipients = cfg.recipients.filter((r) => r.enabled !== false && r.chatId)
  if (!activeRecipients.length) {
    return jsonResp({ ok: true, skipped: true, reason: 'NO_RECIPIENTS' }, 200)
  }

  const origin = getOrigin(request, env, settings)
  const text = renderZaloLeadMessage(cfg, lead, settings, origin)
  const report = await sendZaloMessageToRecipients(serverToken, activeRecipients, text)
  return jsonResp({
    ok: report.ok,
    sentCount: report.sentCount,
    failedCount: report.failedCount,
  })
}

const FAVICON_ROUTES = {
  '/favicon.ico': { size: 48, format: 'ico' },
  '/favicon-48x48.png': { size: 48, format: 'png' },
  '/favicon-96x96.png': { size: 96, format: 'png' },
  '/favicon-192x192.png': { size: 192, format: 'png' },
  '/favicon-512x512.png': { size: 512, format: 'png' },
  '/apple-touch-icon.png': { size: 180, format: 'png' },
  '/favicon.svg': { size: 64, format: 'svg' },
}

function isPngBytes(bytes) {
  return (
    bytes &&
    bytes.length >= 24 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  )
}

function buildSinglePngIco(pngBytes) {
  const view = new DataView(pngBytes.buffer, pngBytes.byteOffset, pngBytes.byteLength)
  const w = view.getUint32(16, false)
  const h = view.getUint32(20, false)
  const out = new Uint8Array(22 + pngBytes.length)
  const outView = new DataView(out.buffer)
  outView.setUint16(0, 0, true) // reserved
  outView.setUint16(2, 1, true) // type = ICO
  outView.setUint16(4, 1, true) // image count = 1
  out[6] = w >= 256 ? 0 : w
  out[7] = h >= 256 ? 0 : h
  out[8] = 0 // color palette
  out[9] = 0 // reserved
  outView.setUint16(10, 1, true) // color planes
  outView.setUint16(12, 32, true) // bits per pixel
  outView.setUint32(14, pngBytes.length, true) // image data size
  outView.setUint32(18, 22, true) // image data offset
  out.set(pngBytes, 22)
  return out
}

async function handleFaviconRequest(request, env, pathname) {
  const spec = FAVICON_ROUTES[pathname]
  const staticFallback = async () => {
    const resp = await env.ASSETS.fetch(request)
    const headers = new Headers(resp.headers)
    headers.set('Cache-Control', 'public, max-age=86400')
    return new Response(resp.body, { status: resp.status, headers })
  }

  try {
    const rtdbUrl = String(env?.FIREBASE_RTDB_URL || FIREBASE_RTDB_URL).replace(/\/+$/, '')
    const settingsVal = await fetchRtdbJson(rtdbUrl, 'settings')
    const customFavicon = String(settingsVal?.faviconUrl || '').trim()
    if (!customFavicon) {
      return staticFallback()
    }

    if (spec.format === 'svg') {
      if (!/\.svg(\?.*)?$/i.test(customFavicon)) {
        return staticFallback()
      }
      const absUrl = /^https?:\/\//i.test(customFavicon)
        ? customFavicon
        : new URL(customFavicon, request.url).toString()
      const upstream = await fetch(absUrl, { cf: { cacheTtl: 3600, cacheEverything: true } })
      if (!upstream.ok) return staticFallback()
      return new Response(upstream.body, {
        status: 200,
        headers: {
          'Content-Type': 'image/svg+xml; charset=utf-8',
          'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
        },
      })
    }

    // PNG / ICO delivery: transform Cloudinary URL to exact square PNG (never WebP!)
    const sourceUrl = customFavicon.includes('res.cloudinary.com')
      ? buildCloudinaryPngFaviconUrl(customFavicon, spec.size)
      : /^https?:\/\//i.test(customFavicon)
        ? customFavicon
        : new URL(customFavicon, request.url).toString()

    const upstream = await fetch(sourceUrl, { cf: { cacheTtl: 3600, cacheEverything: true } })
    if (!upstream.ok) return staticFallback()

    const bytes = new Uint8Array(await upstream.arrayBuffer())
    if (spec.format === 'ico') {
      if (isPngBytes(bytes)) {
        const icoBytes = buildSinglePngIco(bytes)
        return new Response(icoBytes, {
          status: 200,
          headers: {
            'Content-Type': 'image/x-icon',
            'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
          },
        })
      }
      // If upstream itself is already a valid .ico file
      if (bytes.length >= 6 && bytes[0] === 0 && bytes[1] === 0 && bytes[2] === 1 && bytes[3] === 0) {
        return new Response(bytes, {
          status: 200,
          headers: {
            'Content-Type': 'image/x-icon',
            'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
          },
        })
      }
      return staticFallback()
    }

    const upstreamCt = upstream.headers.get('content-type') || 'image/png'
    return new Response(bytes, {
      status: 200,
      headers: {
        'Content-Type': isPngBytes(bytes) ? 'image/png' : upstreamCt,
        'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
      },
    })
  } catch {
    return staticFallback()
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    const pathname = url.pathname

    // Canonical www -> apex 301 redirect (unifies Google SERP Favicon & Site Name signals)
    const isGetOrHead = request.method === 'GET' || request.method === 'HEAD'
    if (
      isGetOrHead &&
      /^www\./i.test(url.hostname) &&
      !/\.workers\.dev$/i.test(url.hostname)
    ) {
      const envOrigin = normalizeOriginValue(env?.SITE_ORIGIN)
      const envHost = envOrigin ? new URL(envOrigin).hostname.toLowerCase() : ''
      if (!envHost || !envHost.startsWith('www.')) {
        const apexUrl = new URL(request.url)
        apexUrl.hostname = url.hostname.replace(/^www\./i, '')
        apexUrl.protocol = 'https:'
        return Response.redirect(apexUrl.toString(), 301)
      }
    }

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

    // 0b. Zalo Bot Notification & Admin Management APIs
    if (pathname === '/api/zalo-bot/status') {
      return handleZaloBotStatus(request, env)
    }
    if (pathname === '/api/zalo-bot/updates') {
      return handleZaloBotUpdates(request, env)
    }
    if (pathname === '/api/zalo-bot/test') {
      return handleZaloBotTest(request, env)
    }
    if (pathname === '/api/zalo-bot/notify-lead') {
      return handleZaloBotNotifyLead(request, env)
    }

    // 1. Dynamic & Fallback Favicons (same-origin stable URLs for Google SERP + Apple + Browsers)
    if (Object.prototype.hasOwnProperty.call(FAVICON_ROUTES, pathname)) {
      return handleFaviconRequest(request, env, pathname)
    }

    // 1a. Static asset direct passthrough (zero Firebase calls)
    if (pathname.startsWith('/assets/') || pathname.startsWith('/images/')) {
      return env.ASSETS.fetch(request)
    }

    const lowerCleanPath = pathname.toLowerCase().replace(/\/+$/, '') || '/'

    if (lowerCleanPath === '/sitemap.xsl') {
      return new Response(buildSitemapXsl(), {
        headers: {
          'Content-Type': 'application/xml; charset=utf-8',
          'Cache-Control': 'public, max-age=86400',
        },
      })
    }

    // 1b. Early 404 for exploit/scanner probes (.env, .php, .bak, .yaml, .git, wp-*, *.json)
    // Prevents Soft-404 SEO issues and avoids 7 unnecessary Firebase RTDB fetches per probe
    if (isBlockedProbePath(pathname)) {
      return new Response('Not Found', {
        status: 404,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
          'X-Robots-Tag': 'noindex, nofollow',
        },
      })
    }

    // 2. Dynamic WebP media stored in Firebase RTDB /media/{id}
    const mediaMatch = pathname.match(/^\/media\/([a-zA-Z0-9_-]+)\.(?:webp|png|jpe?g)$/i)
    if (mediaMatch) {
      return handleMediaRequest(request, env, ctx, mediaMatch[1])
    }

    // Skip 7 Firebase RTDB reads on /admin and /login (HTML shell is noindex & client-hydrated after auth)
    const isAdminOrLogin =
      lowerCleanPath === '/admin' ||
      lowerCleanPath.startsWith('/admin/') ||
      lowerCleanPath === '/login' ||
      lowerCleanPath.startsWith('/login/')

    // Load live CMS data from Firebase RTDB (with automatic seed fallback)
    const data = isAdminOrLogin
      ? {
          settings: DEFAULT_SITE_SETTINGS,
          projectCategories: [],
          projects: [],
          productCategories: [],
          products: [],
          blogCategories: [],
          blogPosts: [],
        }
      : await loadSiteData(env)
    const origin = getOrigin(request, env, data.settings)

    // 3. Technical SEO & GEO endpoints (normalized for trailing slash & uppercase variants)
    if (lowerCleanPath === '/robots.txt') {
      return new Response(buildRobotsTxt(origin), {
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
      })
    }

    if (lowerCleanPath === '/sitemap' || lowerCleanPath === '/sitemap.xml' || lowerCleanPath === '/sitemap_index.xml') {
      if (pathname !== '/sitemap.xml' && pathname !== '/sitemap_index.xml') {
        const target = lowerCleanPath === '/sitemap_index.xml' ? '/sitemap_index.xml' : '/sitemap.xml'
        return Response.redirect(`${url.origin}${target}`, 301)
      }
      return new Response(buildSitemapIndexXml(origin, data), {
        headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
      })
    }

    if (lowerCleanPath === '/page-sitemap.xml') {
      const sm = computeSitemapMeta(data)
      const coreRoutes = [
        { base: '/', priority: '1.0', lastmod: sm.siteLatestTs, image: normalizeImageUrl(data.settings.heroImage, origin) },
        { base: '/du-an', priority: '0.9', lastmod: maxTimestampMs([sm.latestProjectTs, sm.settingsTs], sm.staticPageTs) },
        { base: '/san-pham', priority: '0.9', lastmod: maxTimestampMs([sm.latestProductTs, sm.settingsTs], sm.staticPageTs) },
        { base: '/blog', priority: '0.9', lastmod: maxTimestampMs([sm.latestPostTs, sm.settingsTs], sm.staticPageTs) },
        { base: '/gioi-thieu', priority: '0.7', lastmod: sm.staticPageTs },
        { base: '/phong-thuy', priority: '0.85', lastmod: sm.staticPageTs },
        ...FENG_SHUI_PURPOSES.map((fp) => ({ base: fp.basePath, priority: '0.8', lastmod: sm.staticPageTs })),
        { base: '/nen-hinh', priority: '0.85', lastmod: sm.staticPageTs },
        { base: '/lien-he', priority: '0.7', lastmod: sm.staticPageTs },
      ]
      const pages = []
      for (const r of coreRoutes) {
        const alternates = buildHreflangLinks(r.base, origin)
        for (const langCode of SUPPORTED_LANGS) {
          pages.push({
            loc: `${origin}${localizePath(r.base, langCode)}`,
            lastmod: r.lastmod,
            priority: langCode === DEFAULT_LANG ? r.priority : String(Math.max(0.5, Number(r.priority) - 0.1).toFixed(1)),
            image: r.image,
            alternates,
          })
        }
      }
      return new Response(buildUrlSetXml(pages), {
        headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
      })
    }

    if (lowerCleanPath === '/category-sitemap.xml') {
      const sm = computeSitemapMeta(data)
      const entries = [
        ...data.projectCategories.map((c) => ({
          loc: `${origin}/du-an/danh-muc/${c.slug}`,
          lastmod: sm.projectCatLastmod.get(c.slug) || sm.latestProjectTs,
          priority: '0.8',
          alternates: buildHreflangLinks(`/du-an/danh-muc/${c.slug}`, origin),
        })),
        ...data.productCategories.map((c) => ({
          loc: `${origin}/san-pham/danh-muc/${c.slug}`,
          lastmod: sm.productCatLastmod.get(c.slug) || sm.latestProductTs,
          priority: '0.8',
          alternates: buildHreflangLinks(`/san-pham/danh-muc/${c.slug}`, origin),
        })),
        ...data.blogCategories.map((c) => ({
          loc: `${origin}/blog/danh-muc/${c.Slug}`,
          lastmod: sm.blogCatLastmod.get(c.Slug) || sm.latestPostTs,
          priority: '0.8',
          alternates: buildHreflangLinks(`/blog/danh-muc/${c.Slug}`, origin),
        })),
      ]
      return new Response(buildUrlSetXml(entries), {
        headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
      })
    }

    if (lowerCleanPath === '/project-sitemap.xml') {
      const entries = data.projects.map((p) => ({
        loc: `${origin}/du-an/${p.slug}`,
        lastmod: p.updatedAt || p.createdAt,
        priority: '0.85',
        image: normalizeImageUrl(p.coverImage, origin),
        imageTitle: p.coverAlt || p.title,
        alternates: buildHreflangLinks(`/du-an/${p.slug}`, origin),
      }))
      return new Response(buildUrlSetXml(entries), {
        headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
      })
    }

    if (lowerCleanPath === '/product-sitemap.xml') {
      const entries = data.products.map((p) => ({
        loc: `${origin}/san-pham/${p.slug}`,
        lastmod: p.updatedAt || p.createdAt,
        priority: '0.85',
        image: normalizeImageUrl(p.coverImage, origin),
        imageTitle: p.coverAlt || p.name,
        alternates: buildHreflangLinks(`/san-pham/${p.slug}`, origin),
      }))
      return new Response(buildUrlSetXml(entries), {
        headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
      })
    }

    if (lowerCleanPath === '/post-sitemap.xml') {
      const entries = data.blogPosts.map((p) => ({
        loc: `${origin}/blog/${p.Slug}`,
        lastmod: p.Updated_at || p.Published_at,
        priority: '0.9',
        image: normalizeImageUrl(p.Featured_Image, origin),
        imageTitle: p.Featured_Alt || p.Title,
        alternates: buildHreflangLinks(`/blog/${p.Slug}`, origin),
      }))
      return new Response(buildUrlSetXml(entries), {
        headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
      })
    }

    if (lowerCleanPath === '/llms.txt' || lowerCleanPath === '/llms-full.txt') {
      const body = buildLlmsTxt(data, origin, lowerCleanPath === '/llms-full.txt')
      return new Response(body, {
        headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
      })
    }

    // 4. Edge SSR HTMLRewriter for all SPA routes
    const indexResp = await env.ASSETS.fetch(new Request(`${url.origin}/index.html`, { method: 'GET' }))
    const seo = resolveRouteSeo(pathname, data, origin)

    const resolvedTheme = !seo.noIndexHeader ? resolveThemeConfig(data.settings) : null

    let rewriter = new HTMLRewriter()
      .on('html', {
        element(el) {
          el.setAttribute('lang', seo.htmlLang || 'vi')
          if (resolvedTheme) {
            el.setAttribute('data-site-theme', 'active')
            el.setAttribute('data-theme-id', resolvedTheme.id)
            el.setAttribute('data-theme-mode', resolvedTheme.isDark ? 'dark' : 'light')
          }
        },
      })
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
      .on('meta[property="og:locale"]', {
        element(el) {
          el.setAttribute('content', seo.ogLocale || 'vi_VN')
        },
      })
      .on('meta[property="og:type"]', {
        element(el) {
          el.setAttribute('content', seo.ogType)
          if (seo.ogType === 'article' && seo.articlePublishedTime) {
            el.after(
              `\n    <meta property="article:published_time" content="${escapeHtml(seo.articlePublishedTime)}" />` +
                (seo.articleModifiedTime
                  ? `\n    <meta property="article:modified_time" content="${escapeHtml(seo.articleModifiedTime)}" />`
                  : ''),
              { html: true },
            )
          }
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

    // When Admin uploads a custom raster favicon (PNG/JPG), omit default SVG favicon tag
    // so modern browsers prefer the custom same-origin PNG favicons instead of the old PH47 SVG.
    const customFavicon = String(data.settings?.faviconUrl || '').trim()
    if (customFavicon && !/\.svg(\?.*)?$/i.test(customFavicon)) {
      rewriter = rewriter.on('link[rel="icon"][type="image/svg+xml"]', {
        element(el) {
          el.remove()
        },
      })
    }

    // Inject slim, route-aware CMS payload into <head> for instant 0ms client hydration
    // (keeps active detail item full while stripping heavy HTML/galleries from all other cards)
    const initPayloadScript = !seo.noIndexHeader
      ? `<script>window.__PH47_DATA__=${JSON.stringify(
          buildSlimHydrationPayload(data, pathname),
        ).replace(/<\/script/gi, '<\\/script')};</script>`
      : ''

    const hreflangTags =
      !seo.noIndexHeader && Array.isArray(seo.hreflangLinks) && seo.hreflangLinks.length
        ? seo.hreflangLinks
            .map(
              (item) =>
                `<link rel="alternate" hreflang="${escapeHtml(item.hreflang)}" href="${escapeHtml(item.href)}" />`,
            )
            .join('')
        : ''

    const themeStyleTag = resolvedTheme
      ? `<style id="ph47-theme-vars">${buildThemeStyleCss(data.settings)}${
          resolvedTheme.isDark
            ? `\nhtml[data-theme-mode="dark"],html[data-theme-mode="dark"] body{background:${resolvedTheme.vars['--bg-cream']};color:${resolvedTheme.vars['--ink']};}`
            : ''
        }</style>${
          resolvedTheme.font?.googleFontsUrl
            ? `<link id="ph47-theme-font" rel="stylesheet" href="${escapeHtml(resolvedTheme.font.googleFontsUrl)}" />`
            : ''
        }`
      : ''

    if (themeStyleTag || hreflangTags || seo.jsonLd || initPayloadScript) {
      rewriter = rewriter.on('head', {
        element(el) {
          if (themeStyleTag) {
            el.append(themeStyleTag, { html: true })
          }
          if (hreflangTags) {
            el.append(hreflangTags, { html: true })
          }
          if (seo.jsonLd) {
            el.append(
              `<script type="application/ld+json" id="ph47-jsonld">${JSON.stringify(seo.jsonLd).replace(/</g, '\\u003c')}</script>`,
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
    headers.set('X-Content-Type-Options', 'nosniff')
    headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
    if (url.protocol === 'https:') {
      headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
    }

    // Protect staging *.workers.dev / *.pages.dev host from duplicate indexing when custom domain is configured
    const configuredCustomOrigin = normalizeOriginValue(data.settings?.siteOrigin || env?.SITE_ORIGIN)
    const configuredHost = configuredCustomOrigin
      ? new URL(configuredCustomOrigin).hostname.toLowerCase()
      : ''
    const isStagingHost =
      Boolean(configuredHost) &&
      url.hostname.toLowerCase() !== configuredHost &&
      /\.(?:workers|pages)\.dev$/i.test(url.hostname)

    const shouldNoIndex = Boolean(seo.noIndexHeader || isStagingHost)
    headers.set('Cache-Control', shouldNoIndex ? 'private, no-store' : 'public, max-age=60')
    if (shouldNoIndex) headers.set('X-Robots-Tag', 'noindex, nofollow')

    const status = seo.status || transformed.status
    return new Response(request.method === 'HEAD' ? null : transformed.body, {
      status,
      headers,
    })
  },
}
