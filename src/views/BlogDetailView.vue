<template>
  <div v-if="post" class="blog-detail-page">
    <article class="blog-article">
      <header class="blog-header">
        <div class="container blog-narrow">
          <!-- 1. Breadcrumb -->
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <RouterLink to="/">Trang chủ</RouterLink>
            <span class="sep">›</span>
            <RouterLink to="/blog">Blog</RouterLink>
            <template v-if="post.Category_Slug">
              <span class="sep">›</span>
              <RouterLink :to="`/blog/danh-muc/${post.Category_Slug}`">{{ post.Category_Name }}</RouterLink>
            </template>
            <span class="sep">›</span>
            <span>{{ post.Title }}</span>
          </nav>

          <!-- 2. Header: Category Badge + H1 + Compact Meta -->
          <RouterLink
            v-if="post.Category_Slug"
            :to="`/blog/danh-muc/${post.Category_Slug}`"
            class="cat-pill"
          >
            {{ post.Category_Name }}
          </RouterLink>

          <h1 class="article-h1">{{ post.Title }}</h1>

          <div class="article-meta">
            <span><User :size="14" /> {{ post.Author || store.settings.brandName }}</span>
            <span><Calendar :size="14" /> Cập nhật: {{ formatDateVi(post.Updated_at || post.Published_at) }}</span>
            <span><Clock :size="14" /> ~{{ readingMinutes }} phút đọc</span>
          </div>
        </div>
      </header>

      <div class="container blog-narrow blog-body-wrap">
        <!-- 3. Featured Image 16:9 -->
        <figure v-if="post.Featured_Image" class="article-cover">
          <img
            :src="post.Featured_Image"
            :alt="post.Featured_Alt || post.Title"
            loading="eager"
            fetchpriority="high"
          />
          <figcaption v-if="post.Featured_Alt">{{ post.Featured_Alt }}</figcaption>
        </figure>

        <!-- 4. Auto-TOC (Collapsible, Hierarchical 1. / 1.1.) -->
        <nav
          v-if="post.TOC_Enabled !== false && tocItems.length > 0"
          class="toc-box"
          aria-label="Mục lục bài viết"
        >
          <button type="button" class="toc-toggle" @click="tocOpen = !tocOpen">
            <span class="toc-title">
              <ListTree :size="17" />
              {{ post.TOC_Title || 'Mục lục bài viết' }}
            </span>
            <ChevronDown :size="18" :class="{ 'is-rotated': tocOpen }" />
          </button>

          <ol v-show="tocOpen" class="toc-list">
            <li
              v-for="item in tocItems"
              :key="item.id"
              :class="`toc-lvl-${item.level}`"
            >
              <a :href="`#${item.id}`" @click.prevent="scrollToHeading(item.id)">
                <span class="toc-num">{{ item.number }}.</span>
                <span>{{ item.text }}</span>
              </a>
            </li>
          </ol>
        </nav>

        <!-- 5. Sanitized Body Content with Responsive Tables -->
        <div class="prose article-content" v-html="renderedHtml"></div>

        <!-- 6. Conversion Bridge CTA -->
        <section class="conversion-cta">
          <div>
            <span class="eyebrow">TƯ VẤN TRỰC TIẾP CÙNG KIẾN TRÚC SƯ</span>
            <h2>Cần phương án thiết kế &amp; dự toán chuẩn cho công trình của bạn?</h2>
            <p>
              Khám phá thêm dự án thực tế hoặc để lại thông tin để đội ngũ {{ store.settings.brandName }} tư vấn miễn phí về mặt bằng, vật liệu xám – đà – kem và tiến độ thi công.
            </p>
          </div>
          <div class="conversion-cta__actions">
            <button
              type="button"
              class="btn btn--bronze"
              @click="openConsultation(`Tư vấn từ bài viết: ${post.Title}`)"
            >
              Đăng ký tư vấn ngay
            </button>
            <RouterLink to="/du-an" class="btn btn--outline-light">Xem dự án thực tế</RouterLink>
            <RouterLink to="/san-pham" class="btn btn--outline-light">Sản phẩm may đo</RouterLink>
          </div>
        </section>

        <!-- 7. FAQ Accordion (Matches JSON-LD FAQPage 100%) -->
        <section v-if="faqItems.length > 0" class="faq-section">
          <h2>Câu hỏi thường gặp</h2>
          <div class="faq-list">
            <div
              v-for="(faq, idx) in faqItems"
              :key="idx"
              class="faq-item"
              :class="{ 'is-open': openFaqIdx === idx }"
            >
              <button
                type="button"
                class="faq-q"
                :aria-expanded="openFaqIdx === idx"
                @click="openFaqIdx = openFaqIdx === idx ? -1 : idx"
              >
                <span>{{ faq.q }}</span>
                <ChevronDown :size="18" />
              </button>
              <div v-show="openFaqIdx === idx" class="faq-a">
                <p>{{ faq.a }}</p>
              </div>
            </div>
          </div>
        </section>

        <!-- 8. References Box (E-E-A-T Citations) -->
        <section v-if="references.length > 0" class="refs-box">
          <h3>Nguồn tham khảo &amp; Tài liệu đối chiếu</h3>
          <ul>
            <li v-for="(refItem, i) in references" :key="i">
              <a
                v-if="/^https?:\/\//i.test(refItem.url)"
                :href="refItem.url"
                target="_blank"
                rel="noopener noreferrer"
              >
                {{ refItem.label }} <ExternalLink :size="13" />
              </a>
              <RouterLink v-else :to="refItem.url">{{ refItem.label }}</RouterLink>
            </li>
          </ul>
        </section>

        <!-- 9. Author E-E-A-T Card -->
        <section class="author-card">
          <div class="author-avatar" aria-hidden="true">
            <img v-if="post.Author_Avatar" :src="post.Author_Avatar" :alt="post.Author" />
            <span v-else>{{ authorInitials }}</span>
          </div>
          <div class="author-info">
            <span class="author-kicker">Tác giả &amp; Kiểm duyệt chuyên môn</span>
            <h3>{{ post.Author || store.settings.brandName }}</h3>
            <p v-if="post.Author_Role" class="author-role">{{ post.Author_Role }}</p>
            <p v-if="post.Author_Bio" class="author-bio">{{ post.Author_Bio }}</p>
          </div>
        </section>
      </div>
    </article>

    <!-- 10. Related Posts in Same Silo (3–6 posts) -->
    <section v-if="relatedPosts.length" class="section section--alt">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">CÙNG CHUYÊN MỤC SILO</span>
            <h2 class="section-title">Bài viết liên quan</h2>
          </div>
          <RouterLink to="/blog" class="btn btn--outline">Tất cả bài viết</RouterLink>
        </div>

        <div class="grid-3">
          <article v-for="item in relatedPosts" :key="item.ID" class="arch-card">
            <RouterLink :to="`/blog/${item.Slug}`" class="arch-card__media">
              <img :src="item.Featured_Image" :alt="item.Featured_Alt || item.Title" loading="lazy" />
              <span class="arch-card__badge">{{ item.Category_Name }}</span>
            </RouterLink>
            <div class="arch-card__body">
              <div class="arch-card__meta">
                <span>{{ formatDateVi(item.Published_at || item.Updated_at) }}</span>
                <span>· ~{{ estimateReadingMinutes(item.Content_HTML) }} phút đọc</span>
              </div>
              <h3 class="arch-card__title">
                <RouterLink :to="`/blog/${item.Slug}`">{{ item.Title }}</RouterLink>
              </h3>
              <p class="arch-card__desc">{{ item.Excerpt }}</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  </div>

  <section v-else class="section" style="padding-top: 140px; text-align: center">
    <div class="container">
      <h1>Không tìm thấy bài viết</h1>
      <p style="color: var(--ink-muted); margin: 14px 0 24px">Bài viết này không tồn tại hoặc đang ở trạng thái bản nháp.</p>
      <RouterLink to="/blog" class="btn btn--primary">Quay lại trang Blog</RouterLink>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, watch, watchEffect } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { User, Calendar, Clock, ListTree, ChevronDown, ExternalLink } from 'lucide-vue-next'
import { useSiteStore, openConsultation } from '../services/cmsService.js'
import { applyPageHead, getEffectiveOrigin } from '../composables/useHead.js'
import {
  sanitizeBlogHtml,
  extractTocAndInjectHeadingIds,
  wrapResponsiveTables,
  estimateReadingMinutes,
  formatDateVi,
  parseFaqItems,
  buildBlogJsonLd,
} from '../../shared/blogSeo.js'

const route = useRoute()
const store = useSiteStore()
const tocOpen = ref(true)
const openFaqIdx = ref(0)

const post = computed(() =>
  store.blogPosts.find((p) => p.Slug === String(route.params.slug || '')) || null,
)

watch(
  () => post.value?.ID,
  () => {
    tocOpen.value = post.value?.TOC_Default_Open !== false
    openFaqIdx.value = 0
  },
  { immediate: true },
)

const processedContent = computed(() => {
  if (!post.value) return { htmlWithIds: '', tocItems: [] }
  const clean = sanitizeBlogHtml(post.value.Content_HTML || '')
  const { htmlWithIds, tocItems } = extractTocAndInjectHeadingIds(clean, {
    maxLevel: Number(post.value.TOC_Max_Level) || 3,
  })
  return {
    htmlWithIds: wrapResponsiveTables(htmlWithIds),
    tocItems,
  }
})

const renderedHtml = computed(() => processedContent.value.htmlWithIds)
const tocItems = computed(() => processedContent.value.tocItems)
const readingMinutes = computed(() => estimateReadingMinutes(post.value?.Content_HTML || ''))
const faqItems = computed(() => parseFaqItems(post.value?.FAQ_Items))

const references = computed(() => {
  const raw = post.value?.References
  if (!raw) return []
  return String(raw)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split('|')
      if (parts.length >= 2) {
        return { label: parts[0].trim(), url: parts.slice(1).join('|').trim() }
      }
      return { label: line, url: line }
    })
    .filter((r) => /^(https?:\/\/|\/)/i.test(r.url))
})

const authorInitials = computed(() => {
  const name = String(post.value?.Author || 'PH').trim()
  const parts = name.split(/\s+/).filter(Boolean)
  return parts
    .slice(-2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('')
})

const relatedPosts = computed(() => {
  if (!post.value) return []
  const others = store.blogPosts.filter(
    (p) => p.ID !== post.value.ID && p.Status === 'published',
  )
  const sameSilo = others.filter((p) => p.Category_Slug === post.value.Category_Slug)
  const rest = others.filter((p) => p.Category_Slug !== post.value.Category_Slug)
  return [...sameSilo, ...rest].slice(0, 3)
})

function scrollToHeading(id) {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

watchEffect(() => {
  if (!post.value) return
  const origin = getEffectiveOrigin(store.settings)
  applyPageHead({
    title: post.value.SEO_Title || post.value.Title,
    description: post.value.SEO_Description || post.value.Excerpt,
    canonicalPath: `/blog/${post.value.Slug}`,
    canonicalUrl: post.value.Canonical_URL || '',
    robots: post.value.Robots || 'index, follow',
    ogType: 'article',
    image: post.value.Featured_Image || store.settings.defaultShareImage,
    settings: store.settings,
    jsonLd: buildBlogJsonLd(post.value, store.settings, origin),
  })
})
</script>

<style scoped>
.blog-narrow {
  max-width: 860px;
}

.blog-header {
  padding: calc(var(--header-h) + 46px) 0 34px;
  background: linear-gradient(180deg, var(--bg-cream-alt) 0%, var(--bg-cream) 100%);
  border-bottom: 1px solid var(--border);
}

.cat-pill {
  display: inline-block;
  padding: 5px 13px;
  font-size: 0.74rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  background: var(--navy);
  color: var(--ink-on-dark);
  border-radius: 3px;
  margin-bottom: 14px;
}

.article-h1 {
  font-size: clamp(2rem, 4vw, 3.1rem);
  line-height: 1.15;
  margin-bottom: 18px;
}

.article-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  font-size: 0.85rem;
  color: var(--ink-muted);
}

.article-meta span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.blog-body-wrap {
  padding-top: 34px;
  padding-bottom: 72px;
}

.article-cover {
  margin: 0 0 30px;
}

.article-cover img {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
}

.article-cover figcaption {
  margin-top: 8px;
  font-size: 0.82rem;
  color: var(--ink-subtle);
  text-align: center;
}

/* Auto-TOC */
.toc-box {
  background: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-left: 3px solid var(--bronze);
  border-radius: var(--radius-md);
  margin-bottom: 32px;
  overflow: hidden;
}

.toc-toggle {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 20px;
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--navy);
  font-weight: 600;
  font-size: 0.94rem;
}

.toc-title {
  display: inline-flex;
  align-items: center;
  gap: 9px;
}

.toc-toggle svg.is-rotated {
  transform: rotate(180deg);
}

.toc-list {
  list-style: none;
  margin: 0;
  padding: 0 20px 18px;
  display: grid;
  gap: 7px;
  border-top: 1px solid var(--border);
  padding-top: 14px;
}

.toc-list a {
  display: inline-flex;
  gap: 8px;
  font-size: 0.9rem;
  color: var(--ink-muted);
  transition: color 0.2s;
}

.toc-list a:hover {
  color: var(--navy);
}

.toc-num {
  color: var(--taupe);
  font-weight: 600;
}

.toc-lvl-3 {
  padding-left: 20px;
}

.toc-lvl-4 {
  padding-left: 38px;
}

/* Conversion Bridge CTA */
.conversion-cta {
  margin: 44px 0;
  padding: 34px 30px;
  background: var(--navy);
  color: var(--ink-on-dark);
  border-radius: var(--radius-md);
  border-top: 3px solid var(--bronze);
}

.conversion-cta .eyebrow {
  color: var(--bronze-light);
}

.conversion-cta h2 {
  color: var(--ink-on-dark);
  font-size: clamp(1.55rem, 2.6vw, 2.1rem);
  margin-bottom: 10px;
}

.conversion-cta p {
  color: var(--ink-on-dark-muted);
  margin: 0 0 22px;
  font-size: 0.94rem;
}

.conversion-cta__actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

/* FAQ Accordion */
.faq-section {
  margin: 44px 0;
}

.faq-section h2 {
  font-size: 1.9rem;
  margin-bottom: 18px;
}

.faq-list {
  display: grid;
  gap: 10px;
}

.faq-item {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.faq-item.is-open {
  border-color: rgba(180, 136, 91, 0.6);
}

.faq-q {
  width: 100%;
  text-align: left;
  padding: 16px 20px;
  background: transparent;
  border: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  font-weight: 600;
  font-size: 0.96rem;
  color: var(--navy);
  cursor: pointer;
}

.faq-item.is-open .faq-q svg {
  transform: rotate(180deg);
}

.faq-a {
  padding: 0 20px 18px;
  color: var(--ink-muted);
  font-size: 0.93rem;
}

.faq-a p {
  margin: 0;
}

/* References */
.refs-box {
  margin: 36px 0;
  padding: 22px 24px;
  background: var(--bg-cream-alt);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
}

.refs-box h3 {
  font-family: var(--font-sans);
  font-size: 0.86rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--taupe);
  margin-bottom: 12px;
}

.refs-box ul {
  margin: 0;
  padding-left: 18px;
  display: grid;
  gap: 8px;
  font-size: 0.88rem;
}

.refs-box a {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--navy);
  text-decoration: underline;
  text-decoration-color: rgba(180, 136, 91, 0.5);
}

/* Author E-E-A-T Card */
.author-card {
  margin-top: 38px;
  padding: 26px;
  background: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-md);
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.author-avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  flex-shrink: 0;
  background: var(--navy);
  color: var(--bronze-light);
  display: grid;
  place-items: center;
  font-family: var(--font-display);
  font-size: 1.5rem;
  font-weight: 700;
  overflow: hidden;
}

.author-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.author-kicker {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.14em;
  color: var(--taupe);
  font-weight: 600;
}

.author-info h3 {
  font-size: 1.45rem;
  margin: 4px 0 2px;
}

.author-role {
  margin: 0 0 8px;
  font-size: 0.85rem;
  color: var(--taupe);
  font-weight: 500;
}

.author-bio {
  margin: 0;
  font-size: 0.9rem;
  color: var(--ink-muted);
}

@media (max-width: 600px) {
  .author-card {
    flex-direction: column;
  }
  .conversion-cta {
    padding: 24px 20px;
  }
}
</style>
