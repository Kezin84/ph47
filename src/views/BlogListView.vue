<template>
  <div>
    <section class="page-banner">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <RouterLink to="/">Trang chủ</RouterLink>
          <span class="sep">›</span>
          <RouterLink v-if="activeCategory" to="/blog">Blog</RouterLink>
          <span v-else>Blog</span>
          <template v-if="activeCategory">
            <span class="sep">›</span>
            <span>{{ activeCategory.Name }}</span>
          </template>
        </nav>

        <span class="eyebrow">KIẾN THỨC &amp; CẨM NANG CHUYÊN SÂU</span>
        <h1>
          {{
            activeCategory
              ? activeCategory.Name
              : `Blog Kiến trúc & Nội thất — ${store.settings.brandName}`
          }}
        </h1>
        <p>
          {{
            activeCategory
              ? activeCategory.Description
              : 'Chia sẻ kinh nghiệm thiết kế kiến trúc, phối màu nội thất xám – đà – kem, lựa chọn vật liệu bền vững và dự toán chi phí thực chiến từ đội ngũ kiến trúc sư.'
          }}
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="filter-bar">
          <div class="pill-group">
            <RouterLink to="/blog" class="pill" :class="{ 'is-active': !categorySlug }">
              Tất cả ({{ publishedPosts.length }})
            </RouterLink>
            <RouterLink
              v-for="cat in store.blogCategories"
              :key="cat.ID"
              :to="`/blog/danh-muc/${cat.Slug}`"
              class="pill"
              :class="{ 'is-active': categorySlug === cat.Slug }"
            >
              {{ cat.Name }}
            </RouterLink>
          </div>

          <div class="search-box">
            <Search :size="16" class="search-icon" />
            <input v-model="query" type="search" placeholder="Tìm bài viết kiến trúc, nội thất..." />
          </div>
        </div>

        <div v-if="filteredPosts.length" class="grid-3">
          <article
            v-for="(post, idx) in filteredPosts"
            :key="post.ID"
            class="arch-card"
            :class="{ 'is-pinned': post.Pinned }"
            v-reveal="(idx % 3) * 80"
          >
            <RouterLink :to="`/blog/${post.Slug}`" class="arch-card__media">
              <img :src="post.Featured_Image" :alt="post.Featured_Alt || post.Title" loading="lazy" />
              <span class="arch-card__badge">
                {{ post.Pinned ? '★ ' : '' }}{{ post.Category_Name }}
              </span>
            </RouterLink>
            <div class="arch-card__body">
              <div class="arch-card__meta">
                <span>{{ post.Author }}</span>
                <span>· {{ formatDateVi(post.Published_at || post.Updated_at) }}</span>
                <span>· ~{{ estimateReadingMinutes(post.Content_HTML) }} phút đọc</span>
              </div>
              <h2 class="arch-card__title">
                <RouterLink :to="`/blog/${post.Slug}`">{{ post.Title }}</RouterLink>
              </h2>
              <p class="arch-card__desc">{{ post.Excerpt }}</p>
              <div class="arch-card__foot">
                <RouterLink
                  :to="`/blog/danh-muc/${post.Category_Slug}`"
                  style="color: var(--ink-subtle)"
                >
                  {{ post.Category_Name }}
                </RouterLink>
                <RouterLink :to="`/blog/${post.Slug}`" class="btn btn--ghost">
                  Đọc chi tiết <ArrowRight :size="14" />
                </RouterLink>
              </div>
            </div>
          </article>
        </div>

        <div v-else class="empty-state">
          <p>Không tìm thấy bài viết nào khớp với từ khóa của bạn.</p>
          <RouterLink to="/blog" class="btn btn--outline" @click="query = ''">Xem tất cả bài viết</RouterLink>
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
import {
  buildCollectionJsonLd,
  formatDateVi,
  estimateReadingMinutes,
  normalizeVi,
} from '../../shared/blogSeo.js'

const route = useRoute()
const store = useSiteStore()
const query = ref('')

const categorySlug = computed(() => String(route.params.categorySlug || ''))
const activeCategory = computed(
  () => store.blogCategories.find((c) => c.Slug === categorySlug.value) || null,
)

const publishedPosts = computed(() =>
  store.blogPosts.filter((p) => p.Status === 'published'),
)

const filteredPosts = computed(() => {
  const q = normalizeVi(query.value)
  return publishedPosts.value.filter((p) => {
    if (categorySlug.value && p.Category_Slug !== categorySlug.value) return false
    if (!q) return true
    return normalizeVi(`${p.Title} ${p.Excerpt} ${p.Tags} ${p.Category_Name}`).includes(q)
  })
})

watchEffect(() => {
  const origin = getEffectiveOrigin(store.settings)
  const title = activeCategory.value
    ? `${activeCategory.value.Name} — Blog ${store.settings.brandName}`
    : `Blog & Cẩm nang Kiến trúc Nội thất — ${store.settings.brandName}`
  const description = activeCategory.value
    ? activeCategory.value.Description
    : `Tổng hợp bài viết chuyên sâu về thiết kế kiến trúc, thi công nội thất xám – đà – kem và báo giá chuẩn thực tế từ ${store.settings.brandName}.`
  const path = activeCategory.value ? `/blog/danh-muc/${activeCategory.value.Slug}` : '/blog'
  const breadcrumbs = [
    { name: store.settings.brandName, url: '/' },
    { name: 'Blog', url: '/blog' },
    ...(activeCategory.value ? [{ name: activeCategory.value.Name, url: path }] : []),
  ]
  applyPageHead({
    title,
    description,
    canonicalPath: path,
    image: filteredPosts.value[0]?.Featured_Image || store.settings.defaultShareImage,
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
