<template>
  <div v-if="post" class="blog-detail-page">
    <article class="blog-article">
      <PageBanner
        as="header"
        :image="bannerMedia.image"
        :image-focal="bannerMedia.focal"
        :ambient="true"
        :detail="true"
        extra-class="blog-header"
        :container-class="hasSidebar ? 'blog-wide' : 'blog-narrow'"
      >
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
      </PageBanner>

      <div class="container blog-body-wrap" :class="hasSidebar ? 'blog-wide' : 'blog-narrow'">
        <div class="blog-detail-grid" :class="{ 'has-sidebar': hasSidebar }">
          <div ref="articleColRef" class="blog-detail-main">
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
              <span>{{ tocHeadingTitle }}</span>
              <span v-if="tocCountBadge" class="toc-count-pill">{{ tocCountBadge }}</span>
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

          <!-- RIGHT SIDEBAR (FEATURED POSTS + SHOWCASE CTA + SILO CATEGORIES + STICKY MINI TOC + STICKY CTA) -->
          <aside v-if="hasSidebar" class="blog-right-sidebar" aria-label="Bài viết nổi bật và dịch vụ">
            <!-- 1. FEATURED POSTS -->
            <section v-if="sidebarFeatured.visible && stickyFallbackBlock !== 'featured'" class="brs-card">
              <h2 class="brs-heading">{{ sidebarFeatured.title }}</h2>
              <ul class="brs-featured-list">
                <li v-for="(fp, idx) in sidebarFeatured.items" :key="'brs-f-' + (fp.ID || fp.Slug)">
                  <RouterLink :to="lp(`/blog/${fp.Slug}`)" class="brs-featured-link">
                    <div class="brs-featured-thumb">
                      <img
                        v-if="fp.Featured_Image"
                        :src="toCardThumbUrl(fp.Featured_Image, 220)"
                        :alt="fp.Featured_Alt || field(fp, 'Title')"
                        loading="lazy"
                        decoding="async"
                      />
                      <span v-else>{{ String(idx + 1).padStart(2, '0') }}</span>
                    </div>
                    <div class="brs-featured-meta">
                      <span class="brs-featured-title">{{ field(fp, 'Title') }}</span>
                      <span v-if="fp.Category_Name" class="brs-featured-cat">{{ fp.Category_Name }}</span>
                    </div>
                  </RouterLink>
                </li>
              </ul>
            </section>

            <!-- 2. SHOWCASE PROJECTS/SERVICES + CTA -->
            <section v-if="effectiveSidebar.showcase.visible && stickyFallbackBlock !== 'showcase'" class="brs-card">
              <h2 class="brs-heading">{{ effectiveSidebar.showcase.title }}</h2>
              <ul v-if="sidebarShowcaseItems.length" class="brs-showcase-list">
                <li v-for="item in sidebarShowcaseItems" :key="'brs-sh-' + item.key">
                  <RouterLink :to="lp(item.path)" class="brs-showcase-link">
                    <span>{{ item.label }}</span>
                    <ArrowRight :size="14" />
                  </RouterLink>
                </li>
              </ul>
              <button
                type="button"
                class="brs-cta-btn"
                @click="openConsultation(`${t('ctaConsult')}: ${locTitle}`)"
              >
                <span>{{ effectiveSidebar.showcase.ctaText }}</span>
                <ArrowRight :size="15" />
              </button>
              <p v-if="effectiveSidebar.showcase.ctaSub" class="brs-cta-sub">
                {{ effectiveSidebar.showcase.ctaSub }}
              </p>
            </section>

            <!-- 3. BLOG CATEGORIES (SILO) -->
            <section
              v-if="effectiveSidebar.categories.visible && sidebarBlogCategories.length && stickyFallbackBlock !== 'categories'"
              class="brs-card"
            >
              <h2 class="brs-heading">{{ effectiveSidebar.categories.title }}</h2>
              <ul class="brs-cat-list">
                <li v-for="cat in sidebarBlogCategories" :key="'brs-c-' + cat.Slug">
                  <RouterLink
                    :to="lp(`/blog/danh-muc/${cat.Slug}`)"
                    class="brs-cat-link"
                    :class="{ active: post.Category_Slug === cat.Slug }"
                  >
                    <span>{{ cat.Name }}</span>
                    <span class="brs-cat-count">{{ cat.count }}</span>
                  </RouterLink>
                </li>
              </ul>
            </section>

            <!-- 4. STICKY UNIT: MINI TOC + CUSTOM STICKY CTA CARD (OR AUTO-FALLBACK SO SIDEBAR NEVER GOES EMPTY) -->
            <div class="brs-sticky-group">
              <template v-if="stickyFallbackBlock === 'default'">
                <nav
                  v-if="showMiniTocWidget"
                  class="brs-card brs-mini-toc"
                  :aria-label="effectiveSidebar.miniToc.title"
                >
                  <div class="brs-mtoc-head">
                    <h2 class="brs-heading is-compact">{{ effectiveSidebar.miniToc.title }}</h2>
                    <span class="brs-progress-pill">{{ readProgress }}%</span>
                  </div>
                  <div class="brs-progress-track" aria-hidden="true">
                    <div class="brs-progress-fill" :style="{ width: readProgress + '%' }"></div>
                  </div>
                  <ol class="brs-mtoc-list">
                    <li
                      v-for="item in tocItems"
                      :key="'brs-t-' + item.id"
                      :class="[`lvl-${item.level}`, { active: activeTocId === item.id }]"
                    >
                      <a :href="`#${item.id}`" @click.prevent="scrollToHeading(item.id)">
                        <span class="brs-mtoc-num">{{ item.number }}.</span>
                        <span>{{ item.text }}</span>
                      </a>
                    </li>
                  </ol>
                </nav>

                <!-- 5. CUSTOMIZABLE STICKY CONVERSION CTA CARD -->
                <section v-if="showStickyCtaCard" class="brs-card brs-sticky-cta-card">
                  <span class="brs-scta-eyebrow">{{ store.settings?.brandName || 'PH47 DESIGN' }}</span>
                  <h3 class="brs-scta-title">{{ effectiveSidebar.stickyCta.title }}</h3>
                  <p v-if="effectiveSidebar.stickyCta.desc" class="brs-scta-desc">
                    {{ effectiveSidebar.stickyCta.desc }}
                  </p>
                  <div class="brs-scta-actions">
                    <RouterLink
                      v-if="stickyPrimaryUrl && stickyPrimaryUrl.startsWith('/')"
                      :to="lp(stickyPrimaryUrl)"
                      class="brs-scta-primary"
                    >
                      <span>{{ effectiveSidebar.stickyCta.btnText }}</span>
                      <ArrowRight :size="15" />
                    </RouterLink>
                    <a
                      v-else-if="stickyPrimaryUrl"
                      :href="stickyPrimaryUrl"
                      :target="/^https?:\/\//i.test(stickyPrimaryUrl) ? '_blank' : undefined"
                      :rel="/^https?:\/\//i.test(stickyPrimaryUrl) ? 'noopener noreferrer' : undefined"
                      class="brs-scta-primary"
                    >
                      <span>{{ effectiveSidebar.stickyCta.btnText }}</span>
                      <ArrowRight :size="15" />
                    </a>
                    <button
                      v-else
                      type="button"
                      class="brs-scta-primary"
                      @click="openConsultation(`${t('ctaConsult')}: ${locTitle}`)"
                    >
                      <span>{{ effectiveSidebar.stickyCta.btnText }}</span>
                      <ArrowRight :size="15" />
                    </button>

                    <template v-if="effectiveSidebar.stickyCta.secondaryText">
                      <RouterLink
                        v-if="stickySecondaryUrl.startsWith('/')"
                        :to="lp(stickySecondaryUrl)"
                        class="brs-scta-secondary"
                      >
                        <span>{{ effectiveSidebar.stickyCta.secondaryText }}</span>
                      </RouterLink>
                      <a
                        v-else
                        :href="stickySecondaryUrl"
                        :target="/^https?:\/\//i.test(stickySecondaryUrl) ? '_blank' : undefined"
                        :rel="/^https?:\/\//i.test(stickySecondaryUrl) ? 'noopener noreferrer' : undefined"
                        class="brs-scta-secondary"
                      >
                        <span>{{ effectiveSidebar.stickyCta.secondaryText }}</span>
                      </a>
                    </template>
                  </div>
                </section>
              </template>

              <section v-else-if="stickyFallbackBlock === 'showcase'" class="brs-card">
                <h2 class="brs-heading">{{ effectiveSidebar.showcase.title }}</h2>
                <ul v-if="sidebarShowcaseItems.length" class="brs-showcase-list">
                  <li v-for="item in sidebarShowcaseItems" :key="'brs-shs-' + item.key">
                    <RouterLink :to="lp(item.path)" class="brs-showcase-link">
                      <span>{{ item.label }}</span>
                      <ArrowRight :size="14" />
                    </RouterLink>
                  </li>
                </ul>
                <button
                  type="button"
                  class="brs-cta-btn"
                  @click="openConsultation(`${t('ctaConsult')}: ${locTitle}`)"
                >
                  <span>{{ effectiveSidebar.showcase.ctaText }}</span>
                  <ArrowRight :size="15" />
                </button>
                <p v-if="effectiveSidebar.showcase.ctaSub" class="brs-cta-sub">
                  {{ effectiveSidebar.showcase.ctaSub }}
                </p>
              </section>

              <section v-else-if="stickyFallbackBlock === 'featured'" class="brs-card">
                <h2 class="brs-heading">{{ sidebarFeatured.title }}</h2>
                <ul class="brs-featured-list">
                  <li v-for="(fp, idx) in sidebarFeatured.items" :key="'brs-fs-' + (fp.ID || fp.Slug)">
                    <RouterLink :to="lp(`/blog/${fp.Slug}`)" class="brs-featured-link">
                      <div class="brs-featured-thumb">
                        <img
                          v-if="fp.Featured_Image"
                          :src="toCardThumbUrl(fp.Featured_Image, 220)"
                          :alt="fp.Featured_Alt || field(fp, 'Title')"
                          loading="lazy"
                          decoding="async"
                        />
                        <span v-else>{{ String(idx + 1).padStart(2, '0') }}</span>
                      </div>
                      <div class="brs-featured-meta">
                        <span class="brs-featured-title">{{ field(fp, 'Title') }}</span>
                        <span v-if="fp.Category_Name" class="brs-featured-cat">{{ fp.Category_Name }}</span>
                      </div>
                    </RouterLink>
                  </li>
                </ul>
              </section>

              <section v-else-if="stickyFallbackBlock === 'categories'" class="brs-card">
                <h2 class="brs-heading">{{ effectiveSidebar.categories.title }}</h2>
                <ul class="brs-cat-list">
                  <li v-for="cat in sidebarBlogCategories" :key="'brs-cs-' + cat.Slug">
                    <RouterLink
                      :to="lp(`/blog/danh-muc/${cat.Slug}`)"
                      class="brs-cat-link"
                      :class="{ active: post.Category_Slug === cat.Slug }"
                    >
                      <span>{{ cat.Name }}</span>
                      <span class="brs-cat-count">{{ cat.count }}</span>
                    </RouterLink>
                  </li>
                </ul>
              </section>
            </div>
          </aside>
        </div>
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
import { ref, computed, watch, watchEffect, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { User, Calendar, Clock, ListTree, ChevronDown, ExternalLink, ArrowRight } from 'lucide-vue-next'
import PageBanner from '../components/PageBanner.vue'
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
  formatTocCountBadge,
  resolveEffectiveBlogSidebar,
  resolveSidebarBlogCategories,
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
const activeTocId = ref('')
const readProgress = ref(0)
const articleColRef = ref(null)

const post = computed(
  () => store.blogPosts.find((p) => p.Slug === String(route.params.slug || '')) || null,
)

const bannerMedia = computed(() => {
  const p = post.value
  if (p?.Featured_Image) {
    return { image: p.Featured_Image, focal: p.Featured_Focal || null }
  }
  const custom = store.settings.pageBanners?.blog
  if (custom?.image) {
    return { image: custom.image, focal: custom.focal || null }
  }
  return { image: store.settings.heroImage || '', focal: store.settings.heroImageFocal || null }
})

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
    hiddenIds: post.value.TOC_Hidden_Ids || [],
  })
  return {
    htmlWithIds: wrapResponsiveTables(htmlWithIds),
    tocItems,
  }
})

const renderedHtml = computed(() => processedContent.value.htmlWithIds)
const tocItems = computed(() => processedContent.value.tocItems)
const tocCountBadge = computed(() =>
  formatTocCountBadge(
    tocItems.value.length,
    post.value?.TOC_Count_Label,
    post.value?.TOC_Show_Count !== false,
  ),
)

const effectiveSidebar = computed(() =>
  resolveEffectiveBlogSidebar(post.value, store.blogPosts || [], store.settings?.blogSidebarConfig),
)

const sidebarFeatured = computed(() => effectiveSidebar.value.featured)

const sidebarShowcaseItems = computed(() => {
  const sh = effectiveSidebar.value.showcase
  if (!sh.visible) return []
  const allItems = []
  for (const cat of store.projectCategories || []) {
    if (!cat?.slug) continue
    allItems.push({
      key: `pc-${cat.slug}`,
      label: field(cat, 'name') || cat.name,
      path: `/du-an/danh-muc/${cat.slug}`,
    })
  }
  for (const prj of store.projects || []) {
    if (!prj?.slug || prj.status === 'draft' || prj.status === 'hidden') continue
    allItems.push({
      key: `p-${prj.slug}`,
      label: field(prj, 'title') || prj.title,
      path: `/du-an/${prj.slug}`,
    })
  }
  if (sh.source === 'manual' && sh.itemKeys.length > 0) {
    const byKey = new Map(allItems.map((x) => [x.key, x]))
    const picked = sh.itemKeys.map((k) => byKey.get(k)).filter(Boolean)
    if (picked.length > 0) return picked
  }
  return allItems.slice(0, sh.maxCount)
})

const sidebarBlogCategories = computed(() =>
  resolveSidebarBlogCategories(
    effectiveSidebar.value.categories,
    store.blogCategories || [],
    store.blogPosts || [],
  ),
)

const showMiniTocWidget = computed(() =>
  Boolean(
    effectiveSidebar.value.enabled &&
      effectiveSidebar.value.miniToc.visible &&
      post.value?.TOC_Enabled !== false &&
      tocItems.value.length > 0,
  ),
)

const showStickyCtaCard = computed(() =>
  Boolean(effectiveSidebar.value.enabled && effectiveSidebar.value.stickyCta.visible),
)

const stickyPrimaryUrl = computed(() => String(effectiveSidebar.value.stickyCta.btnUrl || '').trim())
const stickySecondaryUrl = computed(
  () => String(effectiveSidebar.value.stickyCta.secondaryUrl || '').trim() || '/bang-gia',
)

const stickyFallbackBlock = computed(() => {
  if (showMiniTocWidget.value || showStickyCtaCard.value) return 'default'
  if (effectiveSidebar.value.showcase.visible) return 'showcase'
  if (sidebarFeatured.value.visible) return 'featured'
  if (effectiveSidebar.value.categories.visible && sidebarBlogCategories.value.length > 0) {
    return 'categories'
  }
  return 'default'
})

const hasSidebar = computed(() =>
  Boolean(
    post.value &&
      effectiveSidebar.value.enabled &&
      (sidebarFeatured.value.visible ||
        effectiveSidebar.value.showcase.visible ||
        (effectiveSidebar.value.categories.visible && sidebarBlogCategories.value.length > 0) ||
        showMiniTocWidget.value ||
        showStickyCtaCard.value),
  ),
)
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
  activeTocId.value = id
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

let scrollRafId = 0
function updateScrollSpy() {
  scrollRafId = 0
  const items = tocItems.value || []
  if (items.length) {
    let current = items[0].id
    for (const item of items) {
      const el = document.getElementById(item.id)
      if (!el) continue
      if (el.getBoundingClientRect().top <= 136) {
        current = item.id
      } else {
        break
      }
    }
    activeTocId.value = current
  } else {
    activeTocId.value = ''
  }

  const colEl = articleColRef.value
  if (colEl) {
    const rect = colEl.getBoundingClientRect()
    const totalScrollable = Math.max(1, rect.height - window.innerHeight * 0.55)
    const scrolled = Math.max(0, -rect.top + 96)
    readProgress.value = Math.min(100, Math.max(0, Math.round((scrolled / totalScrollable) * 100)))
  } else {
    readProgress.value = 0
  }
}

function onWindowScroll() {
  if (scrollRafId) return
  scrollRafId = window.requestAnimationFrame(updateScrollSpy)
}

onMounted(() => {
  window.addEventListener('scroll', onWindowScroll, { passive: true })
  nextTick(updateScrollSpy)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onWindowScroll)
  if (scrollRafId) {
    window.cancelAnimationFrame(scrollRafId)
    scrollRafId = 0
  }
})

watch(
  () => [post.value?.ID, tocItems.value.length],
  () => {
    nextTick(updateScrollSpy)
  },
)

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
.blog-narrow,
:deep(.blog-narrow) {
  max-width: 860px;
}

.blog-wide,
:deep(.blog-wide) {
  max-width: 1180px;
}

.blog-detail-grid {
  display: block;
}

.blog-detail-grid.has-sidebar {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 32px;
  align-items: stretch;
}

.blog-detail-main {
  min-width: 0;
  align-self: start;
}

.blog-right-sidebar {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.brs-sticky-group {
  position: sticky;
  top: calc(var(--header-h, 74px) + 16px);
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.brs-card {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 20px;
}

.brs-heading {
  margin: 0 0 14px;
  padding-bottom: 9px;
  font-family: var(--font-sans, inherit);
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--navy);
  position: relative;
}

.brs-heading::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: 0;
  width: 34px;
  height: 2px;
  background: var(--bronze);
}

.brs-heading.is-compact {
  margin-bottom: 0;
  padding-bottom: 0;
}

.brs-heading.is-compact::after {
  display: none;
}

.brs-featured-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.brs-featured-link {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
  text-decoration: none;
  color: inherit;
}

.brs-featured-list li:last-child .brs-featured-link {
  padding-bottom: 0;
  border-bottom: none;
}

.brs-featured-thumb {
  width: 64px;
  height: 46px;
  border-radius: 6px;
  overflow: hidden;
  background: var(--bg-cream);
  border: 1px solid var(--border);
  display: grid;
  place-items: center;
  flex-shrink: 0;
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--bronze);
}

.brs-featured-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.brs-featured-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.brs-featured-title {
  font-size: 0.86rem;
  font-weight: 600;
  line-height: 1.42;
  color: var(--navy);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: color 0.16s;
}

.brs-featured-link:hover .brs-featured-title {
  color: var(--bronze);
}

.brs-featured-cat {
  font-size: 0.74rem;
  color: var(--ink-subtle);
}

.brs-showcase-list {
  list-style: none;
  margin: 0 0 14px;
  padding: 0;
}

.brs-showcase-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 2px;
  border-bottom: 1px solid var(--border);
  font-size: 0.86rem;
  font-weight: 500;
  color: var(--ink-muted);
  text-decoration: none;
  transition: color 0.16s, padding-left 0.16s;
}

.brs-showcase-list li:last-child .brs-showcase-link {
  border-bottom: none;
}

.brs-showcase-link:hover {
  color: var(--navy);
  padding-left: 4px;
}

.brs-cta-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 11px 16px;
  border: none;
  border-radius: 999px;
  background: var(--navy);
  color: var(--ink-on-dark);
  font-size: 0.86rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.16s, transform 0.16s;
}

.brs-cta-btn:hover {
  background: var(--bronze);
  transform: translateY(-1px);
}

.brs-cta-sub {
  margin: 8px 0 0;
  text-align: center;
  font-size: 0.76rem;
  color: var(--ink-subtle);
  line-height: 1.45;
}

.brs-cat-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.brs-cat-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 7px;
  font-size: 0.86rem;
  font-weight: 500;
  color: var(--ink-muted);
  text-decoration: none;
  transition: background 0.15s, color 0.15s;
}

.brs-cat-link:hover,
.brs-cat-link.active {
  background: var(--bg-cream);
  color: var(--navy);
  font-weight: 600;
}

.brs-cat-count {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 999px;
  background: var(--bg-greige-soft);
  color: var(--taupe);
}

.brs-cat-link.active .brs-cat-count {
  background: var(--navy);
  color: var(--ink-on-dark);
}

.brs-mini-toc {
  border-left: 3px solid var(--bronze);
}

.brs-mtoc-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.brs-progress-pill {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(180, 136, 91, 0.16);
  color: var(--taupe);
}

.brs-progress-track {
  height: 3px;
  border-radius: 999px;
  background: var(--border);
  overflow: hidden;
  margin-bottom: 10px;
}

.brs-progress-fill {
  height: 100%;
  background: var(--bronze);
  border-radius: 999px;
  transition: width 0.12s linear;
}

.brs-mtoc-list {
  list-style: none;
  margin: 0;
  padding: 0 6px 0 0;
  max-height: min(260px, calc(100vh - 380px));
  min-height: 96px;
  overflow-y: auto;
  overscroll-behavior: contain;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

@supports not selector(::-webkit-scrollbar) {
  .brs-mtoc-list {
    scrollbar-width: thin;
    scrollbar-color: rgba(115, 87, 61, 0.35) transparent;
  }
}

.brs-mtoc-list::-webkit-scrollbar {
  width: 4px;
}

.brs-mtoc-list::-webkit-scrollbar-track {
  background: transparent;
}

.brs-mtoc-list::-webkit-scrollbar-thumb {
  background: rgba(115, 87, 61, 0.28);
  border-radius: 999px;
}

.brs-mtoc-list:hover::-webkit-scrollbar-thumb {
  background: rgba(115, 87, 61, 0.48);
}

.brs-mtoc-list::-webkit-scrollbar-thumb:hover {
  background: var(--bronze);
}

.brs-mtoc-list::-webkit-scrollbar-button {
  display: none;
}

.brs-mtoc-list li a {
  display: flex;
  align-items: baseline;
  gap: 5px;
  padding: 5px 8px;
  border-left: 2px solid transparent;
  border-radius: 0 6px 6px 0;
  font-size: 0.82rem;
  line-height: 1.42;
  color: var(--ink-subtle);
  text-decoration: none;
  transition: color 0.15s, background 0.15s, border-color 0.15s;
}

.brs-mtoc-list li.lvl-2 a {
  font-weight: 600;
  color: var(--ink-muted);
}

.brs-mtoc-list li.lvl-3 a {
  padding-left: 16px;
}

.brs-mtoc-list li.lvl-4 a {
  padding-left: 24px;
  font-size: 0.78rem;
}

.brs-mtoc-list li a:hover {
  color: var(--navy);
  background: var(--bg-cream);
}

.brs-mtoc-list li.active a {
  border-left-color: var(--bronze);
  background: var(--bg-cream);
  color: var(--navy);
  font-weight: 600;
}

.brs-mtoc-num {
  color: var(--taupe);
  font-weight: 700;
  flex-shrink: 0;
}

.brs-sticky-cta-card {
  background: var(--navy);
  border-color: var(--navy);
  color: var(--ink-on-dark);
}

.brs-scta-eyebrow {
  display: inline-block;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--bronze-light, #d4af87);
  margin-bottom: 6px;
}

.brs-scta-title {
  margin: 0 0 6px;
  font-size: 1.05rem;
  line-height: 1.35;
  color: #fff;
}

.brs-scta-desc {
  margin: 0 0 14px;
  font-size: 0.81rem;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.78);
}

.brs-scta-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.brs-scta-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 11px 14px;
  border: none;
  border-radius: 999px;
  background: var(--bronze);
  color: #fff;
  font-size: 0.86rem;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
  transition: filter 0.16s ease, transform 0.16s ease;
}

.brs-scta-primary:hover {
  filter: brightness(1.08);
  transform: translateY(-1px);
}

.brs-scta-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 9px 12px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.34);
  background: transparent;
  color: #fff;
  font-size: 0.82rem;
  font-weight: 600;
  text-decoration: none;
  transition: background 0.16s ease, border-color 0.16s ease;
}

.brs-scta-secondary:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.6);
}

.brs-mini-cta-btn {
  margin-top: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  padding: 9px 12px;
  border-radius: 8px;
  border: 1px solid var(--border-bronze);
  background: var(--bg-cream);
  color: var(--navy);
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}

.brs-mini-cta-btn:hover {
  background: var(--navy);
  color: var(--ink-on-dark);
}

.toc-count-pill {
  font-size: 0.74rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(180, 136, 91, 0.16);
  color: var(--taupe);
}

.cat-pill {
  display: inline-block;
  padding: 5px 13px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  background: rgba(212, 176, 130, 0.16);
  color: var(--bronze-bright);
  border: 1px solid rgba(212, 176, 130, 0.44);
  backdrop-filter: blur(6px);
  border-radius: 6px;
  margin-bottom: 14px;
  transition: background 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.cat-pill:hover {
  background: rgba(212, 176, 130, 0.28);
  border-color: var(--bronze-bright);
  color: #fff;
}

.article-h1 {
  font-size: clamp(2rem, 3.8vw, 3rem);
  line-height: 1.16;
  margin-bottom: 18px;
  color: var(--ink-on-dark);
  max-width: 860px;
}

.article-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  font-size: 0.85rem;
  color: var(--ink-on-dark-muted);
}

.article-meta span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.article-meta svg {
  color: var(--bronze-bright);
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

@media (max-width: 1080px) {
  .blog-wide,
  :deep(.blog-wide) {
    max-width: 860px;
  }
  .blog-detail-grid.has-sidebar {
    grid-template-columns: 1fr;
    gap: 28px;
  }
  .brs-sticky-group {
    position: static;
  }
  .brs-mini-toc {
    display: none;
  }
}

@media (max-width: 720px) {
  .blog-header,
  :deep(.blog-header.has-banner-bg) {
    padding: calc(var(--header-h) + 14px) 0 20px;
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
