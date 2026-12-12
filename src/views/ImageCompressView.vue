<template>
  <div class="ic-page">
    <!-- Compact Dark Architectural Contrast Banner -->
    <PageBanner
      :image="bannerMedia.image"
      :image-focal="bannerMedia.focal"
      extra-class="ic-banner"
    >
      <nav class="breadcrumb" aria-label="Breadcrumb" v-reveal="{ delay: 20, y: 10 }">
        <RouterLink :to="lp('/')">{{ t('navHome') }}</RouterLink>
        <span class="sep">›</span>
        <span>{{ t('navCompress') }}</span>
      </nav>

      <span class="eyebrow" v-reveal="{ delay: 60, y: 12 }">
        {{ pageMeta.eyebrow }}
      </span>
      <h1 v-reveal="{ delay: 110, y: 16 }">
        {{ pageMeta.title }}
      </h1>
      <p v-reveal="{ delay: 160, y: 14 }">
        {{ pageMeta.subtitle }}
      </p>
    </PageBanner>

    <!-- Main Interactive Workspace (100% Neutral Public Mode) -->
    <section class="section ic-workspace-section">
      <div class="container ic-wide-container">
        <ImageForgeWorkspace mode="public" />
      </div>
    </section>

    <!-- Architectural FAQ Section (SEO & GEO) -->
    <section v-if="pageMeta.faqs?.length" class="section section--alt ic-faq-section">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">HƯỚNG DẪN &amp; KỸ THUẬT</span>
            <h2 class="section-title">{{ pageMeta.faqTitle }}</h2>
          </div>
        </div>
        <div class="ic-faq-list">
          <details
            v-for="(item, idx) in pageMeta.faqs"
            :key="idx"
            class="ic-faq-item"
            :open="idx === 0"
          >
            <summary>
              <span>{{ item.q }}</span>
              <ChevronDown :size="18" class="ic-faq-chev" />
            </summary>
            <p>{{ item.a }}</p>
          </details>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, watchEffect } from 'vue'
import { RouterLink } from 'vue-router'
import { ChevronDown } from 'lucide-vue-next'
import PageBanner from '../components/PageBanner.vue'
import ImageForgeWorkspace from '../components/ImageForgeWorkspace.vue'
import { useSiteStore } from '../services/cmsService.js'
import { useI18n } from '../composables/useI18n.js'
import { applyPageHead, getEffectiveOrigin } from '../composables/useHead.js'
import { getImageCompressMeta } from '../../shared/imageCompressContent.js'
import { buildImageCompressJsonLd } from '../../shared/blogSeo.js'

const store = useSiteStore()
const { lang, t, lp } = useI18n()

const pageMeta = computed(() => getImageCompressMeta(lang.value))

const bannerMedia = computed(() => {
  const custom = store.settings.pageBanners?.compress
  return custom?.image ? { image: custom.image, focal: custom.focal || null } : { image: '', focal: null }
})

watchEffect(() => {
  const m = pageMeta.value
  const origin = getEffectiveOrigin(store.settings)
  applyPageHead({
    title: m.seoTitle,
    description: m.seoDescription,
    basePath: '/nen-hinh',
    lang: lang.value,
    settings: store.settings,
    jsonLd: buildImageCompressJsonLd(m, store.settings, origin, lang.value),
  })
})
</script>

<style scoped>
.ic-banner {
  padding-bottom: 28px;
}

.ic-banner h1 {
  margin-bottom: 8px;
}

.ic-workspace-section {
  padding-top: 32px;
  padding-bottom: 64px;
}

.ic-wide-container {
  max-width: 1440px;
}

@media (max-width: 1120px) {
  .ic-page {
    padding-bottom: 72px;
  }
  .ic-workspace-section {
    padding-top: 20px;
    padding-bottom: 40px;
  }
}

/* FAQ Section */
.ic-faq-list {
  display: grid;
  gap: 12px;
  max-width: 920px;
}

.ic-faq-item {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  overflow: hidden;
  transition: border-color 0.2s;
}

.ic-faq-item[open] {
  border-color: var(--border-bronze);
}

.ic-faq-item summary {
  list-style: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 22px;
  font-weight: 700;
  color: var(--navy);
  cursor: pointer;
}

.ic-faq-item summary::-webkit-details-marker {
  display: none;
}

.ic-faq-chev {
  color: var(--bronze);
  flex-shrink: 0;
  transition: transform 0.25s ease;
}

.ic-faq-item[open] .ic-faq-chev {
  transform: rotate(180deg);
}

.ic-faq-item p {
  margin: 0;
  padding: 0 22px 18px;
  font-size: 0.92rem;
  line-height: 1.72;
  color: var(--ink-muted);
}
</style>
