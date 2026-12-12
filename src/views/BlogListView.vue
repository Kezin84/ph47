<template>
  <div>
    <PageBanner :image="bannerMedia.image" :image-focal="bannerMedia.focal">
      <nav class="breadcrumb" aria-label="Breadcrumb" v-reveal="{ delay: 20, y: 10 }">
        <RouterLink :to="lp('/')">{{ t('navHome') }}</RouterLink>
        <span class="sep">›</span>
        <RouterLink v-if="activeCategory" :to="lp('/blog')">{{ t('navBlog') }}</RouterLink>
        <span v-else>{{ t('navBlog') }}</span>
        <template v-if="activeCategory">
          <span class="sep">›</span>
          <span>{{ activeCategory.Name }}</span>
        </template>
      </nav>

      <span class="eyebrow" data-cms-field="blogPage.eyebrow" v-reveal="{ delay: 70, y: 12 }">{{ pg.eyebrow }}</span>
      <h1 data-cms-field="blogPage.title" v-reveal="{ delay: 130, y: 16 }">{{ activeCategory ? activeCategory.Name : pg.title }}</h1>
      <p data-cms-field="blogPage.subtitle" v-reveal="{ delay: 190, y: 14 }">{{ activeCategory ? activeCategory.Description : pg.subtitle }}</p>
    </PageBanner>

    <section class="section">
      <div class="container">
        <CategoryFilterBar
          :items="categoryItems"
          :active-key="categorySlug || 'all'"
          v-model:search-query="query"
          :search-placeholder="t('searchBlog')"
          v-reveal="{ delay: 150, y: 12 }"
        />

        <div v-if="filteredPosts.length" class="grid-3">
          <article
            v-for="(post, idx) in visiblePosts"
            :key="`${categorySlug}-${post.ID}`"
            class="arch-card"
            :class="{ 'is-pinned': post.Pinned }"
            v-reveal="(idx % 3) * 80"
          >
            <RouterLink
              :to="lp(`/blog/${post.Slug}`)"
              target="_blank"
              rel="noopener noreferrer"
              class="arch-card__media"
            >
              <img
                :src="toCardThumbUrl(post.Featured_Image, 720)"
                :alt="post.Featured_Alt || field(post, 'Title')"
                :style="buildImageFrameStyle(post.Featured_Focal)"
                loading="lazy"
                decoding="async"
              />
              <span class="arch-card__badge">
                {{ post.Pinned ? '★ ' : '' }}{{ post.Category_Name }}
              </span>
            </RouterLink>
            <div class="arch-card__body">
              <div class="arch-card__meta">
                <span>{{ resolvePostAuthor(post, store.settings).name }}</span>
                <span>· {{ formatDateVi(post.Published_at || post.Updated_at) }}</span>
                <span>· ~{{ post._readingMinutes || estimateReadingMinutes(field(post, 'Content_HTML')) }} {{ t('readMin') }}</span>
              </div>
              <h2 class="arch-card__title">
                <RouterLink :to="lp(`/blog/${post.Slug}`)" target="_blank" rel="noopener noreferrer">
                  {{ field(post, 'Title') }}
                </RouterLink>
              </h2>
              <p class="arch-card__desc">{{ field(post, 'Excerpt') }}</p>
              <div class="arch-card__foot">
                <RouterLink
                  :to="lp(`/blog/danh-muc/${post.Category_Slug}`)"
                  class="arch-card__cat-link"
                  style="color: var(--ink-subtle)"
                >
                  {{ post.Category_Name }}
                </RouterLink>
                <RouterLink
                  :to="lp(`/blog/${post.Slug}`)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn--ghost"
                >
                  {{ t('ctaReadMore') }} <ArrowRight :size="14" />
                </RouterLink>
              </div>
            </div>
          </article>
        </div>

        <LazyLoadMore
          v-if="filteredPosts.length"
          :visible-count="visibleCount"
          :total-count="totalCount"
          :step="12"
          @load-more="loadMore"
        />

        <div v-if="!filteredPosts.length" class="empty-state">
          <p>{{ t('emptyBlog') }}</p>
          <RouterLink :to="lp('/blog')" class="btn btn--outline" @click="query = ''">{{ t('ctaAllPosts') }}</RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, watchEffect } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { ArrowRight } from 'lucide-vue-next'
import CategoryFilterBar from '../components/CategoryFilterBar.vue'
import PageBanner from '../components/PageBanner.vue'
import LazyLoadMore from '../components/LazyLoadMore.vue'
import { useLazyList } from '../composables/useLazyList.js'
import { useSiteStore } from '../services/cmsService.js'
import { applyPageHead, getEffectiveOrigin } from '../composables/useHead.js'
import { useI18n } from '../composables/useI18n.js'
import {
  buildCollectionJsonLd,
  formatDateVi,
  estimateReadingMinutes,
  normalizeVi,
} from '../../shared/blogSeo.js'
import { resolvePostAuthor } from '../../shared/siteDefaults.js'
import { toCardThumbUrl } from '../../shared/perfHelpers.js'
import { buildImageFrameStyle } from '../../shared/imageFraming.js'

const route = useRoute()
const store = useSiteStore()
const { lang, pageContent, t, lp, field } = useI18n()
const query = ref('')

const pg = computed(() => pageContent.value.blogPage)
const categorySlug = computed(() => String(route.params.categorySlug || ''))
const activeCategory = computed(
  () => store.blogCategories.find((c) => c.Slug === categorySlug.value) || null,
)

const publishedPosts = computed(() =>
  store.blogPosts.filter((p) => p.Status === 'published'),
)

const categoryItems = computed(() => [
  {
    key: 'all',
    label: t('allLabel'),
    count: publishedPosts.value.length,
    to: lp('/blog'),
  },
  ...store.blogCategories.map((cat) => ({
    key: cat.Slug,
    label: cat.Name,
    count: publishedPosts.value.filter((p) => p.Category_Slug === cat.Slug).length,
    to: lp(`/blog/danh-muc/${cat.Slug}`),
  })),
])

const filteredPosts = computed(() => {
  const q = normalizeVi(query.value)
  return publishedPosts.value.filter((p) => {
    if (categorySlug.value && p.Category_Slug !== categorySlug.value) return false
    if (!q) return true
    return normalizeVi(
      `${field(p, 'Title')} ${p.Title} ${field(p, 'Excerpt')} ${p.Excerpt} ${p.Tags} ${p.Category_Name} ${resolvePostAuthor(p, store.settings).name}`,
    ).includes(q)
  })
})

const {
  visibleItems: visiblePosts,
  visibleCount,
  totalCount,
  loadMore,
} = useLazyList(filteredPosts, { initial: 12, step: 12, resetDeps: [categorySlug, query] })

const bannerMedia = computed(() => {
  const custom = store.settings.pageBanners?.blog
  if (activeCategory.value) {
    const firstInCat = filteredPosts.value.find((p) => String(p.Featured_Image || '').trim())
    if (firstInCat) {
      return { image: firstInCat.Featured_Image, focal: firstInCat.Featured_Focal || null }
    }
  }
  if (custom?.image) {
    return { image: custom.image, focal: custom.focal || null }
  }
  const firstAny = publishedPosts.value.find((p) => String(p.Featured_Image || '').trim())
  if (firstAny) {
    return { image: firstAny.Featured_Image, focal: firstAny.Featured_Focal || null }
  }
  return { image: store.settings.heroImage || '', focal: store.settings.heroImageFocal || null }
})

watchEffect(() => {
  const origin = getEffectiveOrigin(store.settings)
  const title = activeCategory.value
    ? `${activeCategory.value.Name} — ${t('navBlog')} ${store.settings.brandName}`
    : pg.value.seoTitle || pg.value.title
  const description = activeCategory.value
    ? activeCategory.value.Description
    : pg.value.seoDescription || pg.value.subtitle
  const basePath = activeCategory.value ? `/blog/danh-muc/${activeCategory.value.Slug}` : '/blog'
  const breadcrumbs = [
    { name: store.settings.brandName, url: '/' },
    { name: t('navBlog'), url: '/blog' },
    ...(activeCategory.value ? [{ name: activeCategory.value.Name, url: basePath }] : []),
  ]
  applyPageHead({
    title,
    description,
    basePath,
    lang: lang.value,
    image: filteredPosts.value[0]?.Featured_Image || store.settings.defaultShareImage,
    settings: store.settings,
    jsonLd: buildCollectionJsonLd({
      title,
      description,
      url: basePath,
      breadcrumbs,
      origin,
      brandName: store.settings.brandName,
      lang: lang.value,
    }),
  })
})
</script>

<style scoped>
.arch-card.is-pinned {
  border-color: rgba(180, 136, 91, 0.55);
}
.empty-state {
  text-align: center;
  padding: 56px 20px;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
}
.empty-state p {
  color: var(--ink-muted);
  margin: 0 0 18px;
}
</style>
