<template>
  <div>
    <section class="page-banner">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <RouterLink to="/">Trang chủ</RouterLink>
          <span class="sep">›</span>
          <RouterLink v-if="activeCategory" to="/du-an">Dự án</RouterLink>
          <span v-else>Dự án</span>
          <template v-if="activeCategory">
            <span class="sep">›</span>
            <span>{{ activeCategory.name }}</span>
          </template>
        </nav>

        <span class="eyebrow">PORTFOLIO KIẾN TRÚC</span>
        <h1>{{ activeCategory ? activeCategory.name : 'Dự án Kiến trúc & Nội thất' }}</h1>
        <p>
          {{
            activeCategory
              ? activeCategory.description
              : 'Tuyển chọn các công trình biệt thự, nhà phố, căn hộ và không gian văn phòng được thiết kế – thi công chuẩn tỷ lệ tại PH_47 DESIGN.'
          }}
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="filter-bar">
          <div class="pill-group">
            <RouterLink to="/du-an" class="pill" :class="{ 'is-active': !categorySlug }">
              Tất cả ({{ allPublished.length }})
            </RouterLink>
            <RouterLink
              v-for="cat in store.projectCategories"
              :key="cat.id"
              :to="`/du-an/danh-muc/${cat.slug}`"
              class="pill"
              :class="{ 'is-active': categorySlug === cat.slug }"
            >
              {{ cat.name }}
            </RouterLink>
          </div>

          <div class="search-box">
            <Search :size="16" class="search-icon" />
            <input v-model="query" type="search" placeholder="Tìm theo tên, phong cách, khu vực..." />
          </div>
        </div>

        <div v-if="filtered.length" class="grid-2">
          <article
            v-for="(prj, idx) in filtered"
            :key="prj.id"
            class="arch-card"
            v-reveal="(idx % 2) * 90"
          >
            <RouterLink :to="`/du-an/${prj.slug}`" class="arch-card__media">
              <img :src="prj.coverImage" :alt="prj.coverAlt || prj.title" loading="lazy" />
              <span class="arch-card__badge">{{ prj.categoryName }}</span>
            </RouterLink>
            <div class="arch-card__body">
              <div class="arch-card__meta">
                <span v-if="prj.style">{{ prj.style }}</span>
                <span v-if="prj.area">· {{ prj.area }}</span>
                <span v-if="prj.location">· {{ prj.location }}</span>
                <span v-if="prj.year">· {{ prj.year }}</span>
              </div>
              <h2 class="arch-card__title">
                <RouterLink :to="`/du-an/${prj.slug}`">{{ prj.title }}</RouterLink>
              </h2>
              <p class="arch-card__desc">{{ prj.summary }}</p>
              <div class="arch-card__foot">
                <span style="color: var(--ink-subtle)">{{ prj.scale }}</span>
                <RouterLink :to="`/du-an/${prj.slug}`" class="btn btn--ghost">
                  Xem chi tiết <ArrowRight :size="14" />
                </RouterLink>
              </div>
            </div>
          </article>
        </div>

        <div v-else class="empty-state">
          <p>Chưa có dự án nào phù hợp bộ lọc hiện tại.</p>
          <RouterLink to="/du-an" class="btn btn--outline" @click="query = ''">Xem tất cả dự án</RouterLink>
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
import { buildCollectionJsonLd, normalizeVi } from '../../shared/blogSeo.js'

const route = useRoute()
const store = useSiteStore()
const query = ref('')

const categorySlug = computed(() => String(route.params.categorySlug || ''))
const activeCategory = computed(() =>
  store.projectCategories.find((c) => c.slug === categorySlug.value) || null,
)

const allPublished = computed(() =>
  store.projects.filter((p) => p.status !== 'draft' && p.status !== 'hidden'),
)

const filtered = computed(() => {
  const q = normalizeVi(query.value)
  return allPublished.value.filter((p) => {
    if (categorySlug.value && p.categorySlug !== categorySlug.value) return false
    if (!q) return true
    return normalizeVi(`${p.title} ${p.style} ${p.location} ${p.summary} ${p.categoryName}`).includes(q)
  })
})

watchEffect(() => {
  const origin = getEffectiveOrigin(store.settings)
  const title = activeCategory.value
    ? `${activeCategory.value.name} — Dự án ${store.settings.brandName}`
    : `Dự án Kiến trúc & Nội thất — ${store.settings.brandName}`
  const description = activeCategory.value
    ? activeCategory.value.description
    : `Khám phá bộ sưu tập dự án thiết kế kiến trúc biệt thự, nhà phố, căn hộ và nội thất văn phòng bởi ${store.settings.brandName}.`
  const path = activeCategory.value ? `/du-an/danh-muc/${activeCategory.value.slug}` : '/du-an'
  const breadcrumbs = [
    { name: store.settings.brandName, url: '/' },
    { name: 'Dự án', url: '/du-an' },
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
