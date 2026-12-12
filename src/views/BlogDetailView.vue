<template>
  <div v-if="post" class="blog-detail-page">
    <article class="blog-article">
      <header class="blog-header">
        <div class="container blog-narrow">
          <nav class="breadcrumb breadcrumb--detail" aria-label="Breadcrumb">
            <RouterLink :to="lp('/')">{{ t('navHome') }}</RouterLink>
            <span class="sep">›</span>
            <RouterLink :to="lp('/blog')">{{ t('navBlog') }}</RouterLink>
            <template v-if="post.Category_Slug">
              <span class="sep">›</span>
              <RouterLink :to="lp(`/blog/danh-muc/${post.Category_Slug}`)">{{ post.Category_Name }}</RouterLink>
            </template>
            <span class="sep breadcrumb__current-sep">›</span>
            <span class="breadcrumb__current">{{ locTitle }}</span>
          </nav>

          <RouterLink
            v-if="post.Category_Slug"
            :to="lp(`/blog/danh-muc/${post.Category_Slug}`)"
            class="cat-pill"
          >
            {{ post.Category_Name }}
          </RouterLink>

          <h1 class="article-h1">{{ locTitle }}</h1>

          <div class="article-meta">
            <span><User :size="14" /> {{ resolvedAuthor.name }}</span>
            <span><Calendar :size="14" /> {{ t('updatedAt') }}: {{ formatDateVi(post.Updated_at || post.Published_at) }}</span>
            <span><Clock :size="14" /> ~{{ readingMinutes }} {{ t('readMin') }}</span>
          </div>
        </div>
      </header>

      <div class="container blog-narrow blog-body-wrap">
        <figure v-if="post.Featured_Image" class="article-cover">
          <img
            :src="post.Featured_Image"
            :alt="post.Featured_Alt || locTitle"
            loading="eager"
            fetchpriority="high"
          />
          <figcaption v-if="post.Featured_Alt">{{ post.Featured_Alt }}</figcaption>
        </figure>

        <!-- Auto-TOC -->
        <nav
          v-if="post.TOC_Enabled !== false && tocItems.length > 0"
          class="toc-box"
          :aria-label="tocHeadingTitle"
        >
          <button type="button" class="toc-toggle" @click="tocOpen = !tocOpen">
            <span class="toc-title">
              <ListTree :size="17" />
              {{ tocHeadingTitle }}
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

        <!-- Sanitized Body Content -->
        <div class="prose article-content" v-html="renderedHtml"></div>

        <!-- Conversion Bridge CTA -->
        <section class="conversion-cta">
          <div>
            <span class="eyebrow">{{ pageContent.home.ctaEyebrow }}</span>
            <h2>{{ pageContent.home.ctaTitle }}</h2>
            <p>{{ pageContent.home.ctaDesc }}</p>
          </div>
          <div class="conversion-cta__actions">
            <button
              type="button"
              class="btn btn--bronze"
              @click="openConsultation(`${t('ctaConsult')}: ${locTitle}`)"
            >
              {{ t('ctaConsultNow') }}
            </button>
            <RouterLink :to="lp('/du-an')" class="btn btn--outline-light">{{ t('ctaExploreProjects') }}</RouterLink>
            <RouterLink :to="lp('/san-pham')" class="btn btn--outline-light">{{ t('navProducts') }}</RouterLink>
          </div>
        </section>

        <!-- FAQ Accordion -->
        <section v-if="faqItems.length > 0" class="faq-section">
          <h2>{{ t('faqHeading') }}</h2>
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

        <!-- References Box -->
        <section v-if="references.length > 0" class="refs-box">
          <h3>{{ t('refsHeading') }}</h3>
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
              <RouterLink v-else :to="lp(refItem.url)">{{ refItem.label }}</RouterLink>
            </li>
          </ul>
        </section>

        <!-- Author E-E-A-T Card -->
        <section class="author-card card-trace card-trace--flat">
          <div class="author-avatar" aria-hidden="true">
            <img v-if="resolvedAuthor.avatar" :src="resolvedAuthor.avatar" :alt="resolvedAuthor.avatarAlt" />
            <span v-else>{{ authorInitials }}</span>
          </div>
          <div class="author-info">
            <span class="author-kicker">{{ t('authorKicker') }}</span>
            <h3>
              <a
                v-if="resolvedAuthor.profileUrl && /^https?:\/\//i.test(resolvedAuthor.profileUrl)"
                :href="resolvedAuthor.profileUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="author-name-link"
              >
                {{ resolvedAuthor.name }} <ExternalLink :size="14" />
              </a>
              <template v-else>{{ resolvedAuthor.name }}</template>
            </h3>
            <p v-if="resolvedAuthor.role" class="author-role">{{ resolvedAuthor.role }}</p>
            <p v-if="resolvedAuthor.bio" class="author-bio">{{ resolvedAuthor.bio }}</p>
          </div>
        </section>
      </div>
    </article>

    <!-- Related Posts -->
    <section v-if="relatedPosts.length" class="section section--alt">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">{{ t('siloEyebrow') }}</span>
            <h2 class="section-title">{{ t('relatedPosts') }}</h2>
          </div>
          <RouterLink :to="lp('/blog')" class="btn btn--outline">{{ t('ctaAllPosts') }}</RouterLink>
        </div>

        <div class="grid-3">
          <article v-for="item in relatedPosts" :key="item.ID" class="arch-card">
            <RouterLink
              :to="lp(`/blog/${item.Slug}`)"
              target="_blank"
              rel="noopener noreferrer"
              class="arch-card__media"
            >
              <img :src="toCardThumbUrl(item.Featured_Image, 720)" :alt="item.Featured_Alt || field(item, 'Title')" loading="lazy" decoding="async" />
              <span class="arch-card__badge">{{ item.Category_Name }}</span>
            </RouterLink>
            <div class="arch-card__body">
              <div class="arch-card__meta">
                <span>{{ formatDateVi(item.Published_at || item.Updated_at) }}</span>
                <span>· ~{{ item._readingMinutes || estimateReadingMinutes(field(item, 'Content_HTML')) }} {{ t('readMin') }}</span>
              </div>
              <h3 class="arch-card__title">
                <RouterLink :to="lp(`/blog/${item.Slug}`)" target="_blank" rel="noopener noreferrer">
                  {{ field(item, 'Title') }}
                </RouterLink>
              </h3>
              <p class="arch-card__desc">{{ field(item, 'Excerpt') }}</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  </div>

  <section v-else class="section" style="padding-top: 140px; text-align: center">
    <div class="container">
      <h1>404</h1>
      <p style="color: var(--ink-muted); margin: 14px 0 24px">{{ t('emptyBlog') }}</p>
      <RouterLink :to="lp('/blog')" class="btn btn--primary">{{ t('ctaAllPosts') }}</RouterLink>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, watch, watchEffect } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { User, Calendar, Clock, ListTree, ChevronDown, ExternalLink } from 'lucide-vue-next'
import { useSiteStore, openConsultation, ensureBlogPostFull } from '../services/cmsService.js'
import { toCardThumbUrl } from '../../shared/perfHelpers.js'
import { applyPageHead, getEffectiveOrigin } from '../composables/useHead.js'
import { useI18n } from '../composables/useI18n.js'
import { resolvePostAuthor } from '../../shared/siteDefaults.js'
import {
  sanitizeBlogHtml,
  extractTocAndInjectHeadingIds,
  resolveBlogTocTitle,
  resolveBlogTocCustomLabels,
  wrapResponsiveTables,
  estimateReadingMinutes,
  formatDateVi,
  parseFaqItems,
  buildBlogJsonLd,
} from '../../shared/blogSeo.js'

const route = useRoute()
const store = useSiteStore()
const { lang, pageContent, t, lp, field } = useI18n()
const tocOpen = ref(true)
const openFaqIdx = ref(0)

const post = computed(
  () => store.blogPosts.find((p) => p.Slug === String(route.params.slug || '')) || null,
)

const locTitle = computed(() => field(post.value, 'Title'))
const locExcerpt = computed(() => field(post.value, 'Excerpt'))
const locContentHtml = computed(() => field(post.value, 'Content_HTML'))

watch(
  () => post.value,
  (val) => {
    if (val?._slim) ensureBlogPostFull(val)
  },
  { immediate: true },
)

watch(
  () => post.value?.ID,
  () => {
    tocOpen.value = post.value?.TOC_Default_Open !== false
    openFaqIdx.value = 0
  },
  { immediate: true },
)

const tocHeadingTitle = computed(() => resolveBlogTocTitle(post.value || {}, lang.value))

const processedContent = computed(() => {
  if (!post.value) return { htmlWithIds: '', tocItems: [] }
  const clean = sanitizeBlogHtml(locContentHtml.value || '')
  const customLabels = resolveBlogTocCustomLabels(post.value, lang.value)
  const { htmlWithIds, tocItems } = extractTocAndInjectHeadingIds(clean, {
    maxLevel: Number(post.value.TOC_Max_Level) || 3,
    customLabels,
  })
  return {
    htmlWithIds: wrapResponsiveTables(htmlWithIds),
    tocItems,
  }
})

const renderedHtml = computed(() => processedContent.value.htmlWithIds)
const tocItems = computed(() => processedContent.value.tocItems)
const readingMinutes = computed(() => estimateReadingMinutes(locContentHtml.value || ''))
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

const resolvedAuthor = computed(() => resolvePostAuthor(post.value || {}, store.settings))

const authorInitials = computed(() => {
  const name = String(resolvedAuthor.value?.name || 'PH').trim()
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
  const seoTitle = field(post.value, 'SEO_Title') || locTitle.value
  const seoDesc = field(post.value, 'SEO_Description') || locExcerpt.value
  applyPageHead({
    title: seoTitle,
    description: seoDesc,
    basePath: `/blog/${post.value.Slug}`,
    canonicalUrl: post.value.Canonical_URL || '',
    lang: lang.value,
    robots: post.value.Robots || 'index, follow',
    ogType: 'article',
    image: post.value.Featured_Image || store.settings.defaultShareImage,
    settings: store.settings,
    jsonLd: buildBlogJsonLd(
      { ...post.value, Title: locTitle.value, Excerpt: locExcerpt.value, SEO_Title: seoTitle, SEO_Description: seoDesc },
      store.settings,
      origin,
      lang.value,
    ),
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
  background: var(--band-dark);
  color: var(--ink-on-dark);
  border-radius: 6px;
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

.conversion-cta {
  margin: 30px 0;
  padding: 26px 24px;
  background: var(--band-dark);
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

.author-card {
  margin-top: 38px;
  padding: 26px;
  background: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.author-avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  flex-shrink: 0;
  background: var(--band-dark);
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

.author-name-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--navy);
  transition: color 0.18s;
}

.author-name-link:hover {
  color: var(--taupe);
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

@media (max-width: 720px) {
  .blog-header {
    padding: calc(var(--header-h) + 12px) 0 18px;
  }
  .cat-pill {
    padding: 3px 9px;
    font-size: 0.66rem;
    margin-bottom: 8px;
  }
  .article-h1 {
    font-size: clamp(1.4rem, 5.4vw, 1.8rem);
    line-height: 1.24;
    margin-bottom: 10px;
  }
  .article-meta {
    gap: 6px 14px;
    font-size: 0.78rem;
  }
  .blog-body-wrap {
    padding-top: 18px;
    padding-bottom: 44px;
  }
  .article-cover {
    margin-bottom: 20px;
  }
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
