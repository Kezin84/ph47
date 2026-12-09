<template>
  <div v-if="project">
    <section class="page-banner">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <RouterLink :to="lp('/')">{{ t('navHome') }}</RouterLink>
          <span class="sep">›</span>
          <RouterLink :to="lp('/du-an')">{{ t('navProjects') }}</RouterLink>
          <template v-if="project.categorySlug">
            <span class="sep">›</span>
            <RouterLink :to="lp(`/du-an/danh-muc/${project.categorySlug}`)">{{ project.categoryName }}</RouterLink>
          </template>
          <span class="sep">›</span>
          <span>{{ field(project, 'title') }}</span>
        </nav>

        <span class="eyebrow">{{ project.categoryName || t('navProjects') }}</span>
        <h1>{{ field(project, 'title') }}</h1>
        <p>{{ field(project, 'summary') }}</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="gallery-stage">
          <div class="gallery-hero" @click="openLightbox(activeImgIdx)">
            <img
              :src="galleryImages[activeImgIdx]?.url"
              :alt="galleryImages[activeImgIdx]?.alt || field(project, 'title')"
              loading="eager"
              fetchpriority="high"
            />
            <span class="zoom-hint"><Maximize2 :size="15" /> {{ t('zoomHint') }}</span>
          </div>

          <div v-if="galleryImages.length > 1" class="gallery-thumbs">
            <button
              v-for="(img, i) in galleryImages"
              :key="i"
              type="button"
              class="thumb-btn"
              :class="{ 'is-active': i === activeImgIdx }"
              @click="activeImgIdx = i"
            >
              <img :src="img.url" :alt="img.alt || field(project, 'title')" loading="lazy" />
            </button>
          </div>
        </div>

        <div class="specs-strip">
          <div v-if="project.style" class="spec-cell">
            <span>{{ t('specStyle') }}</span>
            <strong>{{ project.style }}</strong>
          </div>
          <div v-if="project.area" class="spec-cell">
            <span>{{ t('specArea') }}</span>
            <strong>{{ project.area }}</strong>
          </div>
          <div v-if="project.location" class="spec-cell">
            <span>{{ t('specLocation') }}</span>
            <strong>{{ project.location }}</strong>
          </div>
          <div v-if="project.scale" class="spec-cell">
            <span>{{ t('specScale') }}</span>
            <strong>{{ project.scale }}</strong>
          </div>
          <div v-if="project.year" class="spec-cell">
            <span>{{ t('specYear') }}</span>
            <strong>{{ project.year }}</strong>
          </div>
        </div>

        <div class="detail-layout">
          <div>
            <article class="prose" v-html="safeDescriptionHtml"></article>

            <div v-if="project.videoUrl" class="project-video-block">
              <div class="project-video-head">
                <span class="eyebrow">{{ t('videoEyebrow') }}</span>
                <h2>{{ t('videoTitle') }}</h2>
              </div>
              <div class="project-video-frame">
                <video
                  :src="project.videoUrl"
                  :poster="project.coverImage"
                  controls
                  playsinline
                  preload="metadata"
                ></video>
              </div>
            </div>
          </div>

          <aside class="detail-aside">
            <div class="aside-card card-trace card-trace--flat">
              <span class="eyebrow">{{ t('consultBoxEyebrow') }}</span>
              <h3>{{ t('consultBoxTitle') }}</h3>
              <div v-if="pricingConfig.enabled !== false && store.settings.designPricingRange" class="aside-rate-pill">
                <span>{{ t('refRateLabel') }}</span>
                <strong>{{ store.settings.designPricingRange }}</strong>
              </div>
              <p>{{ t('consultBoxDesc') }}</p>
              <button
                type="button"
                class="btn btn--primary"
                style="width: 100%; margin-bottom: 10px"
                @click="openConsultation(`${t('ctaQuote')}: ${field(project, 'title')}`)"
              >
                {{ t('ctaQuote') }}
              </button>
              <a
                :href="`tel:${store.settings.hotlineRaw || '0702777857'}`"
                class="btn btn--outline"
                style="width: 100%"
              >
                <Phone :size="16" /> {{ t('ctaCall') }} {{ store.settings.hotline }}
              </a>
            </div>
          </aside>
        </div>

        <div v-if="relatedProjects.length" class="related-block">
          <div class="section-head">
            <div>
              <span class="eyebrow">{{ t('similarEyebrow') }}</span>
              <h2 class="section-title">{{ t('relatedProjects') }}</h2>
            </div>
            <RouterLink :to="lp('/du-an')" class="btn btn--outline">{{ t('ctaAllProjects') }}</RouterLink>
          </div>
          <div class="grid-3">
            <article v-for="item in relatedProjects" :key="item.id" class="arch-card">
              <RouterLink
                :to="lp(`/du-an/${item.slug}`)"
                target="_blank"
                rel="noopener noreferrer"
                class="arch-card__media"
              >
                <img :src="toCardThumbUrl(item.coverImage, 720)" :alt="item.coverAlt || field(item, 'title')" loading="lazy" decoding="async" />
                <span class="arch-card__badge">{{ item.categoryName }}</span>
              </RouterLink>
              <div class="arch-card__body">
                <h3 class="arch-card__title">
                  <RouterLink :to="lp(`/du-an/${item.slug}`)" target="_blank" rel="noopener noreferrer">
                    {{ field(item, 'title') }}
                  </RouterLink>
                </h3>
                <p class="arch-card__desc">{{ field(item, 'summary') }}</p>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>

    <ImageLightbox
      :open="lightboxOpen"
      :images="galleryImages"
      v-model:active-index="activeImgIdx"
      @close="lightboxOpen = false"
    />
  </div>

  <section v-else class="section" style="padding-top: 140px; text-align: center">
    <div class="container">
      <h1>404</h1>
      <p style="color: var(--ink-muted); margin: 14px 0 24px">{{ t('emptyProjects') }}</p>
      <RouterLink :to="lp('/du-an')" class="btn btn--primary">{{ t('ctaAllProjects') }}</RouterLink>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, watch, watchEffect } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { Maximize2, Phone } from 'lucide-vue-next'
import ImageLightbox from '../components/ImageLightbox.vue'
import { useSiteStore, openConsultation, ensureProjectFull } from '../services/cmsService.js'
import { toCardThumbUrl } from '../../shared/perfHelpers.js'
import { applyPageHead, getEffectiveOrigin } from '../composables/useHead.js'
import { useI18n } from '../composables/useI18n.js'
import { sanitizeBlogHtml, wrapResponsiveTables, buildProjectJsonLd } from '../../shared/blogSeo.js'

const route = useRoute()
const store = useSiteStore()
const { lang, pricingConfig, t, lp, field } = useI18n()
const activeImgIdx = ref(0)
const lightboxOpen = ref(false)

const project = computed(
  () => store.projects.find((p) => p.slug === String(route.params.slug || '')) || null,
)

watch(
  () => project.value,
  (val) => {
    if (val?._slim) ensureProjectFull(val)
  },
  { immediate: true },
)

watch(
  () => route.params.slug,
  () => {
    activeImgIdx.value = 0
  },
)

const galleryImages = computed(() => {
  if (!project.value) return []
  const locTitle = field(project.value, 'title')
  const list =
    Array.isArray(project.value.images) && project.value.images.length
      ? project.value.images.map((img) =>
          typeof img === 'string' ? { url: img, alt: locTitle } : img,
        )
      : []
  if (!list.length && project.value.coverImage) {
    list.push({ url: project.value.coverImage, alt: project.value.coverAlt || locTitle })
  }
  return list
})

const safeDescriptionHtml = computed(() =>
  wrapResponsiveTables(sanitizeBlogHtml(field(project.value, 'descriptionHtml') || '')),
)

const relatedProjects = computed(() => {
  if (!project.value) return []
  const others = store.projects.filter(
    (p) => p.id !== project.value.id && p.status !== 'draft' && p.status !== 'hidden',
  )
  const sameCat = others.filter((p) => p.categorySlug === project.value.categorySlug)
  return [...sameCat, ...others.filter((p) => p.categorySlug !== project.value.categorySlug)].slice(0, 3)
})

function openLightbox(idx) {
  activeImgIdx.value = idx
  lightboxOpen.value = true
}

watchEffect(() => {
  if (!project.value) return
  const origin = getEffectiveOrigin(store.settings)
  const locTitle = field(project.value, 'title')
  const locSummary = field(project.value, 'summary')
  const locSeoTitle = field(project.value, 'seoTitle') || `${locTitle} | ${store.settings.brandName}`
  const locSeoDesc = field(project.value, 'seoDescription') || locSummary
  applyPageHead({
    title: locSeoTitle,
    description: locSeoDesc,
    basePath: `/du-an/${project.value.slug}`,
    lang: lang.value,
    image: project.value.coverImage,
    settings: store.settings,
    jsonLd: buildProjectJsonLd(
      { ...project.value, title: locTitle, summary: locSummary, seoTitle: locSeoTitle, seoDescription: locSeoDesc },
      store.settings,
      origin,
      lang.value,
    ),
  })
})
</script>

<style scoped>
.gallery-stage {
  margin-bottom: 32px;
}

.gallery-hero {
  position: relative;
  aspect-ratio: 16 / 9;
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--bg-greige);
  cursor: zoom-in;
  border: 1px solid var(--border);
}

.gallery-hero img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.zoom-hint {
  position: absolute;
  right: 16px;
  bottom: 16px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 13px;
  border-radius: 999px;
  background: rgba(24, 37, 56, 0.8);
  color: var(--ink-on-dark);
  font-size: 0.78rem;
  backdrop-filter: blur(6px);
}

.gallery-thumbs {
  display: flex;
  gap: 12px;
  margin-top: 14px;
  overflow-x: auto;
  padding-bottom: 4px;
}

.thumb-btn {
  width: 112px;
  height: 74px;
  flex-shrink: 0;
  padding: 0;
  border: 2px solid transparent;
  border-radius: var(--radius-sm);
  overflow: hidden;
  cursor: pointer;
  background: var(--bg-greige);
  opacity: 0.72;
  transition: all 0.2s;
}

.thumb-btn img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumb-btn.is-active,
.thumb-btn:hover {
  opacity: 1;
  border-color: var(--bronze);
}

.specs-strip {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
  gap: 16px;
  padding: 22px 24px;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  margin-bottom: 42px;
}

.spec-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.spec-cell span {
  font-size: 0.74rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--ink-subtle);
}

.spec-cell strong {
  font-size: 0.94rem;
  color: var(--navy);
}

.detail-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 44px;
  align-items: start;
}

.aside-card {
  position: sticky;
  top: calc(var(--header-h) + 24px);
  padding: 28px 24px;
  background: var(--bg-cream-alt);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
}

.aside-card h3 {
  font-size: 1.55rem;
  margin-bottom: 12px;
}

.aside-rate-pill {
  padding: 12px 14px;
  margin-bottom: 16px;
  background: var(--bg-surface);
  border: 1px solid var(--border-bronze);
  border-radius: var(--radius-sm);
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.aside-rate-pill span {
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-subtle);
}

.aside-rate-pill strong {
  font-family: var(--font-sans);
  font-variant-numeric: lining-nums tabular-nums;
  font-size: 1.02rem;
  font-weight: 700;
  color: var(--taupe);
}

.project-video-block {
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid var(--border);
}

.project-video-head h2 {
  font-size: 1.85rem;
  margin-bottom: 18px;
}

.project-video-frame {
  max-width: 440px;
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 1px solid var(--border-strong);
  background: var(--band-deep);
  box-shadow: var(--shadow-md);
}

.project-video-frame video {
  width: 100%;
  max-height: 620px;
  display: block;
}

.aside-card p {
  font-size: 0.89rem;
  color: var(--ink-muted);
  margin: 0 0 20px;
}

.related-block {
  margin-top: 48px;
  padding-top: 36px;
  border-top: 1px solid var(--border);
}

@media (max-width: 960px) {
  .detail-layout {
    grid-template-columns: 1fr;
  }
}
</style>
