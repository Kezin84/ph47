<template>
  <div>
    <section class="page-banner">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <RouterLink :to="lp('/')">{{ t('navHome') }}</RouterLink>
          <span class="sep">›</span>
          <RouterLink v-if="activeCategory" :to="lp('/san-pham')">{{ t('navProducts') }}</RouterLink>
          <span v-else>{{ t('navProducts') }}</span>
          <template v-if="activeCategory">
            <span class="sep">›</span>
            <span>{{ field(activeCategory, 'name') }}</span>
          </template>
        </nav>

        <span class="eyebrow" data-cms-field="productsPage.eyebrow">{{ pg.eyebrow }}</span>
        <h1 data-cms-field="productsPage.title">{{ activeCategory ? field(activeCategory, 'name') : pg.title }}</h1>
        <p data-cms-field="productsPage.subtitle">{{ activeCategory ? field(activeCategory, 'description') : pg.subtitle }}</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="filter-bar">
          <div class="pill-group">
            <RouterLink :to="lp('/san-pham')" class="pill" :class="{ 'is-active': !categorySlug }">
              {{ t('allLabel') }} ({{ allPublished.length }})
            </RouterLink>
            <RouterLink
              v-for="cat in store.productCategories"
              :key="cat.id"
              :to="lp(`/san-pham/danh-muc/${cat.slug}`)"
              class="pill"
              :class="{ 'is-active': categorySlug === cat.slug }"
            >
              {{ field(cat, 'name') }}
            </RouterLink>
          </div>

          <div class="search-box">
            <Search :size="16" class="search-icon" />
            <input v-model="query" type="search" :placeholder="t('searchProducts')" />
          </div>
        </div>

        <div v-if="filtered.length" class="grid-3">
          <article
            v-for="(prd, idx) in filtered"
            :key="prd.id"
            class="arch-card"
            v-reveal="(idx % 3) * 80"
          >
            <RouterLink :to="lp(`/san-pham/${prd.slug}`)" class="arch-card__media arch-card__media--square">
              <img :src="prd.coverImage" :alt="prd.coverAlt || field(prd, 'name')" loading="lazy" />
              <span class="arch-card__badge">{{ prd.categoryName }}</span>
            </RouterLink>
            <div class="arch-card__body">
              <div class="arch-card__meta">
                <span v-if="prd.sku">{{ prd.sku }}</span>
                <span v-if="prd.colorTone">· {{ prd.colorTone }}</span>
              </div>
              <h2 class="arch-card__title">
                <RouterLink :to="lp(`/san-pham/${prd.slug}`)">{{ field(prd, 'name') }}</RouterLink>
              </h2>
              <p class="arch-card__desc">{{ field(prd, 'summary') }}</p>
              <div class="arch-card__foot">
                <span class="price-tag">{{ formatPriceVnd(prd.price, prd.priceText, lang) }}</span>
                <RouterLink :to="lp(`/san-pham/${prd.slug}`)" class="btn btn--ghost">
                  {{ t('ctaDetail') }} <ArrowRight :size="14" />
                </RouterLink>
              </div>
            </div>
          </article>
        </div>

        <div v-else class="empty-state">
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
import { Search, ArrowRight } from 'lucide-vue-next'
import { useSiteStore } from '../services/cmsService.js'
import { applyPageHead, getEffectiveOrigin } from '../composables/useHead.js'
import { useI18n } from '../composables/useI18n.js'
import { buildCollectionJsonLd, formatPriceVnd, normalizeVi } from '../../shared/blogSeo.js'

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
