<template>
  <div>
    <section class="page-banner">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <RouterLink to="/">Trang chủ</RouterLink>
          <span class="sep">›</span>
          <RouterLink v-if="activeCategory" to="/san-pham">Sản phẩm</RouterLink>
          <span v-else>Sản phẩm</span>
          <template v-if="activeCategory">
            <span class="sep">›</span>
            <span>{{ activeCategory.name }}</span>
          </template>
        </nav>

        <span class="eyebrow">NỘI THẤT &amp; VẬT LIỆU MAY ĐO</span>
        <h1>{{ activeCategory ? activeCategory.name : 'Sản phẩm Nội thất & Kiến trúc' }}</h1>
        <p>
          {{
            activeCategory
              ? activeCategory.description
              : 'Các dòng bàn giám đốc, đảo bếp đá nung kết, hệ tủ âm tường và vách ốp kiến trúc chế tác theo kích thước công trình bởi PH_47 DESIGN.'
          }}
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="filter-bar">
          <div class="pill-group">
            <RouterLink to="/san-pham" class="pill" :class="{ 'is-active': !categorySlug }">
              Tất cả ({{ allPublished.length }})
            </RouterLink>
            <RouterLink
              v-for="cat in store.productCategories"
              :key="cat.id"
              :to="`/san-pham/danh-muc/${cat.slug}`"
              class="pill"
              :class="{ 'is-active': categorySlug === cat.slug }"
            >
              {{ cat.name }}
            </RouterLink>
          </div>

          <div class="search-box">
            <Search :size="16" class="search-icon" />
            <input v-model="query" type="search" placeholder="Tìm tên sản phẩm, chất liệu..." />
          </div>
        </div>

        <div v-if="filtered.length" class="grid-3">
          <article
            v-for="(prd, idx) in filtered"
            :key="prd.id"
            class="arch-card"
            v-reveal="(idx % 3) * 80"
          >
            <RouterLink :to="`/san-pham/${prd.slug}`" class="arch-card__media arch-card__media--square">
              <img :src="prd.coverImage" :alt="prd.coverAlt || prd.name" loading="lazy" />
              <span class="arch-card__badge">{{ prd.categoryName }}</span>
            </RouterLink>
            <div class="arch-card__body">
              <div class="arch-card__meta">
                <span v-if="prd.sku">{{ prd.sku }}</span>
                <span v-if="prd.colorTone">· {{ prd.colorTone }}</span>
              </div>
              <h2 class="arch-card__title">
                <RouterLink :to="`/san-pham/${prd.slug}`">{{ prd.name }}</RouterLink>
              </h2>
              <p class="arch-card__desc">{{ prd.summary }}</p>
              <div class="arch-card__foot">
                <span class="price-tag">{{ formatPriceVnd(prd.price, prd.priceText) }}</span>
                <RouterLink :to="`/san-pham/${prd.slug}`" class="btn btn--ghost">
                  Xem chi tiết <ArrowRight :size="14" />
                </RouterLink>
              </div>
            </div>
          </article>
        </div>

        <div v-else class="empty-state">
          <p>Không tìm thấy sản phẩm phù hợp với từ khóa hiện tại.</p>
          <RouterLink to="/san-pham" class="btn btn--outline" @click="query = ''">Xem tất cả sản phẩm</RouterLink>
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
import { buildCollectionJsonLd, formatPriceVnd, normalizeVi } from '../../shared/blogSeo.js'

const route = useRoute()
const store = useSiteStore()
const query = ref('')

const categorySlug = computed(() => String(route.params.categorySlug || ''))
const activeCategory = computed(() =>
  store.productCategories.find((c) => c.slug === categorySlug.value) || null,
)

const allPublished = computed(() =>
  store.products.filter((p) => p.status !== 'draft' && p.status !== 'hidden'),
)

const filtered = computed(() => {
  const q = normalizeVi(query.value)
  return allPublished.value.filter((p) => {
    if (categorySlug.value && p.categorySlug !== categorySlug.value) return false
    if (!q) return true
    return normalizeVi(`${p.name} ${p.sku} ${p.material} ${p.colorTone} ${p.summary}`).includes(q)
  })
})

watchEffect(() => {
  const origin = getEffectiveOrigin(store.settings)
  const title = activeCategory.value
    ? `${activeCategory.value.name} — Sản phẩm ${store.settings.brandName}`
    : `Sản phẩm Nội thất & Hạng mục Kiến trúc — ${store.settings.brandName}`
  const description = activeCategory.value
    ? activeCategory.value.description
    : `Bộ sưu tập sản phẩm nội thất may đo: bàn giám đốc, đảo bếp đá nung kết, tủ âm tường và vách ốp kiến trúc tại ${store.settings.brandName}.`
  const path = activeCategory.value ? `/san-pham/danh-muc/${activeCategory.value.slug}` : '/san-pham'
  const breadcrumbs = [
    { name: store.settings.brandName, url: '/' },
    { name: 'Sản phẩm', url: '/san-pham' },
    ...(activeCategory.value ? [{ name: activeCategory.value.name, url: path }] : []),
  ]
  applyPageHead({
    title,
    description,
    canonicalPath: path,
    image: filtered.value[0]?.coverImage || store.settings.defaultShareImage,
    settings: store.settings,
    jsonLd: buildCollectionJsonLd({
      title,
      description,
      url: path,
      breadcrumbs,
      origin,
      brandName: store.settings.brandName,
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
