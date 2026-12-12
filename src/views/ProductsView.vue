<template>
  <div>
    <PageBanner :image="bannerMedia.image" :image-focal="bannerMedia.focal">
      <nav class="breadcrumb" aria-label="Breadcrumb" v-reveal="{ delay: 20, y: 10 }">
        <RouterLink :to="lp('/')">{{ t('navHome') }}</RouterLink>
        <span class="sep">›</span>
        <RouterLink v-if="activeCategory" :to="lp('/san-pham')">{{ t('navProducts') }}</RouterLink>
        <span v-else>{{ t('navProducts') }}</span>
        <template v-if="activeCategory">
          <span class="sep">›</span>
          <span>{{ field(activeCategory, 'name') }}</span>
        </template>
      </nav>

      <span class="eyebrow" data-cms-field="productsPage.eyebrow" v-reveal="{ delay: 70, y: 12 }">{{ pg.eyebrow }}</span>
      <h1 data-cms-field="productsPage.title" v-reveal="{ delay: 130, y: 16 }">{{ activeCategory ? field(activeCategory, 'name') : pg.title }}</h1>
      <p data-cms-field="productsPage.subtitle" v-reveal="{ delay: 190, y: 14 }">{{ activeCategory ? field(activeCategory, 'description') : pg.subtitle }}</p>
    </PageBanner>

    <section class="section">
      <div class="container">
        <CategoryFilterBar
          :items="categoryItems"
          :active-key="categorySlug || 'all'"
          v-model:search-query="query"
          :search-placeholder="t('searchProducts')"
          v-reveal="{ delay: 150, y: 12 }"
        />

        <div v-if="filtered.length" class="grid-3">
          <article
            v-for="(prd, idx) in visibleProducts"
            :key="`${categorySlug}-${prd.id}`"
            class="arch-card"
            v-reveal="(idx % 3) * 80"
          >
            <RouterLink
              :to="lp(`/san-pham/${prd.slug}`)"
              target="_blank"
              rel="noopener noreferrer"
              class="arch-card__media arch-card__media--square"
            >
              <img
                :src="toCardThumbUrl(prd.coverImage, 720)"
                :alt="prd.coverAlt || field(prd, 'name')"
                :style="buildImageFrameStyle(prd.coverFocal)"
                loading="lazy"
                decoding="async"
              />
              <span class="arch-card__badge">{{ prd.categoryName }}</span>
            </RouterLink>
            <div class="arch-card__body">
              <div class="arch-card__meta">
                <span v-if="prd.sku">{{ prd.sku }}</span>
                <span v-if="prd.colorTone">· {{ prd.colorTone }}</span>
              </div>
              <h2 class="arch-card__title">
                <RouterLink :to="lp(`/san-pham/${prd.slug}`)" target="_blank" rel="noopener noreferrer">
                  {{ field(prd, 'name') }}
                </RouterLink>
              </h2>
              <p class="arch-card__desc">{{ field(prd, 'summary') }}</p>
              <div class="arch-card__foot">
                <span class="price-tag">{{ formatPriceVnd(prd.price, prd.priceText, lang) }}</span>
                <RouterLink
                  :to="lp(`/san-pham/${prd.slug}`)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn--ghost"
                >
                  {{ t('ctaDetail') }} <ArrowRight :size="14" />
                </RouterLink>
              </div>
            </div>
          </article>
        </div>

        <LazyLoadMore
          v-if="filtered.length"
          :visible-count="visibleCount"
          :total-count="totalCount"
          :step="12"
          @load-more="loadMore"
        />

        <div v-if="!filtered.length" class="empty-state">
          <p>{{ t('emptyProducts') }}</p>
          <RouterLink :to="lp('/san-pham')" class="btn btn--outline" @click="query = ''">{{ t('ctaAllProducts') }}</RouterLink>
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
import { buildCollectionJsonLd, formatPriceVnd, normalizeVi } from '../../shared/blogSeo.js'
import { toCardThumbUrl } from '../../shared/perfHelpers.js'
import { buildImageFrameStyle } from '../../shared/imageFraming.js'

const route = useRoute()
const store = useSiteStore()
const { lang, pageContent, t, lp, field } = useI18n()
const query = ref('')

const pg = computed(() => pageContent.value.productsPage)
const categorySlug = computed(() => String(route.params.categorySlug || ''))
const activeCategory = computed(
  () => store.productCategories.find((c) => c.slug === categorySlug.value) || null,
)

const allPublished = computed(() =>
  store.products.filter((p) => p.status !== 'draft' && p.status !== 'hidden'),
)

const categoryItems = computed(() => [
  {
    key: 'all',
    label: t('allLabel'),
    count: allPublished.value.length,
    to: lp('/san-pham'),
  },
  ...store.productCategories.map((cat) => ({
    key: cat.slug,
    label: field(cat, 'name'),
    count: allPublished.value.filter((p) => p.categorySlug === cat.slug).length,
    to: lp(`/san-pham/danh-muc/${cat.slug}`),
  })),
])

const filtered = computed(() => {
  const q = normalizeVi(query.value)
  return allPublished.value.filter((p) => {
    if (categorySlug.value && p.categorySlug !== categorySlug.value) return false
    if (!q) return true
    return normalizeVi(
      `${field(p, 'name')} ${p.name} ${p.sku} ${p.material} ${p.colorTone} ${field(p, 'summary')} ${p.summary}`,
    ).includes(q)
  })
})

const {
  visibleItems: visibleProducts,
  visibleCount,
  totalCount,
  loadMore,
} = useLazyList(filtered, { initial: 12, step: 12, resetDeps: [categorySlug, query] })

const bannerMedia = computed(() => {
  const custom = store.settings.pageBanners?.products
  if (activeCategory.value) {
    const firstInCat = filtered.value.find((p) => String(p.coverImage || '').trim())
    if (firstInCat) {
      return { image: firstInCat.coverImage, focal: firstInCat.coverFocal || null }
    }
  }
  if (custom?.image) {
    return { image: custom.image, focal: custom.focal || null }
  }
  const firstAny = allPublished.value.find((p) => String(p.coverImage || '').trim())
  if (firstAny) {
    return { image: firstAny.coverImage, focal: firstAny.coverFocal || null }
  }
  return { image: store.settings.heroImage || '', focal: store.settings.heroImageFocal || null }
})

watchEffect(() => {
  const origin = getEffectiveOrigin(store.settings)
  const title = activeCategory.value
    ? `${field(activeCategory.value, 'name')} — ${store.settings.brandName}`
    : pg.value.seoTitle || pg.value.title
  const description = activeCategory.value
    ? field(activeCategory.value, 'description')
    : pg.value.seoDescription || pg.value.subtitle
  const basePath = activeCategory.value ? `/san-pham/danh-muc/${activeCategory.value.slug}` : '/san-pham'
  const breadcrumbs = [
    { name: store.settings.brandName, url: '/' },
    { name: t('navProducts'), url: '/san-pham' },
    ...(activeCategory.value ? [{ name: field(activeCategory.value, 'name'), url: basePath }] : []),
  ]
  applyPageHead({
    title,
    description,
    basePath,
    lang: lang.value,
    image: filtered.value[0]?.coverImage || store.settings.defaultShareImage,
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
