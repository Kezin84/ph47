<template>
  <div>
    <section class="page-banner">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb" v-reveal="{ delay: 20, y: 10 }">
          <RouterLink :to="lp('/')">{{ t('navHome') }}</RouterLink>
          <span class="sep">›</span>
          <RouterLink v-if="activeCategory" :to="lp('/du-an')">{{ t('navProjects') }}</RouterLink>
          <span v-else>{{ t('navProjects') }}</span>
          <template v-if="activeCategory">
            <span class="sep">›</span>
            <span>{{ field(activeCategory, 'name') }}</span>
          </template>
        </nav>

        <span class="eyebrow" data-cms-field="projectsPage.eyebrow" v-reveal="{ delay: 70, y: 12 }">{{ pg.eyebrow }}</span>
        <h1 data-cms-field="projectsPage.title" v-reveal="{ delay: 130, y: 16 }">{{ activeCategory ? field(activeCategory, 'name') : pg.title }}</h1>
        <p data-cms-field="projectsPage.subtitle" v-reveal="{ delay: 190, y: 14 }">{{ activeCategory ? field(activeCategory, 'description') : pg.subtitle }}</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <CategoryFilterBar
          :items="categoryItems"
          :active-key="categorySlug || 'all'"
          v-model:search-query="query"
          :search-placeholder="t('searchProjects')"
          v-reveal="{ delay: 150, y: 12 }"
        />

        <div v-if="filtered.length" class="grid-2">
          <article
            v-for="(prj, idx) in visibleProjects"
            :key="`${categorySlug}-${prj.id}`"
            class="arch-card"
            v-reveal="(idx % 2) * 90"
          >
            <RouterLink
              :to="lp(`/du-an/${prj.slug}`)"
              target="_blank"
              rel="noopener noreferrer"
              class="arch-card__media"
            >
              <img :src="toCardThumbUrl(prj.coverImage, 840)" :alt="prj.coverAlt || field(prj, 'title')" loading="lazy" decoding="async" />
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
                <RouterLink :to="lp(`/du-an/${prj.slug}`)" target="_blank" rel="noopener noreferrer">
                  {{ field(prj, 'title') }}
                </RouterLink>
              </h2>
              <p class="arch-card__desc">{{ field(prj, 'summary') }}</p>
              <div class="arch-card__foot">
                <span style="color: var(--ink-subtle)">{{ prj.scale }}</span>
                <RouterLink
                  :to="lp(`/du-an/${prj.slug}`)"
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
          :step="8"
          @load-more="loadMore"
        />

        <div v-if="!filtered.length" class="empty-state">
          <p>{{ t('emptyProjects') }}</p>
          <RouterLink :to="lp('/du-an')" class="btn btn--outline" @click="query = ''">{{ t('ctaAllProjects') }}</RouterLink>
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
import LazyLoadMore from '../components/LazyLoadMore.vue'
import { useLazyList } from '../composables/useLazyList.js'
import { useSiteStore } from '../services/cmsService.js'
import { applyPageHead, getEffectiveOrigin } from '../composables/useHead.js'
import { useI18n } from '../composables/useI18n.js'
import { buildCollectionJsonLd, normalizeVi } from '../../shared/blogSeo.js'
import { toCardThumbUrl } from '../../shared/perfHelpers.js'

const route = useRoute()
const store = useSiteStore()
const { lang, pageContent, t, lp, field } = useI18n()
const query = ref('')

const pg = computed(() => pageContent.value.projectsPage)
const categorySlug = computed(() => String(route.params.categorySlug || ''))
const activeCategory = computed(
  () => store.projectCategories.find((c) => c.slug === categorySlug.value) || null,
)

const allPublished = computed(() =>
  store.projects.filter((p) => p.status !== 'draft' && p.status !== 'hidden'),
)

const categoryItems = computed(() => [
  {
    key: 'all',
    label: t('allLabel'),
    count: allPublished.value.length,
    to: lp('/du-an'),
  },
  ...store.projectCategories.map((cat) => ({
    key: cat.slug,
    label: field(cat, 'name'),
    count: allPublished.value.filter((p) => p.categorySlug === cat.slug).length,
    to: lp(`/du-an/danh-muc/${cat.slug}`),
  })),
])

const filtered = computed(() => {
  const q = normalizeVi(query.value)
  return allPublished.value.filter((p) => {
    if (categorySlug.value && p.categorySlug !== categorySlug.value) return false
    if (!q) return true
    return normalizeVi(
      `${field(p, 'title')} ${p.title} ${p.style} ${p.location} ${field(p, 'summary')} ${p.summary} ${p.categoryName}`,
    ).includes(q)
  })
})

const {
  visibleItems: visibleProjects,
  visibleCount,
  totalCount,
  loadMore,
} = useLazyList(filtered, { initial: 8, step: 8, resetDeps: [categorySlug, query] })

watchEffect(() => {
  const origin = getEffectiveOrigin(store.settings)
  const title = activeCategory.value
    ? `${field(activeCategory.value, 'name')} — ${store.settings.brandName}`
    : pg.value.seoTitle || pg.value.title
  const description = activeCategory.value
    ? field(activeCategory.value, 'description')
    : pg.value.seoDescription || pg.value.subtitle
  const basePath = activeCategory.value ? `/du-an/danh-muc/${activeCategory.value.slug}` : '/du-an'
  const breadcrumbs = [
    { name: store.settings.brandName, url: '/' },
    { name: t('navProjects'), url: '/du-an' },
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
