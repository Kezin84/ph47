<template>
  <div v-if="project">
    <section class="page-banner page-banner--detail">
      <div class="container">
        <nav class="breadcrumb breadcrumb--detail" aria-label="Breadcrumb">
          <RouterLink :to="lp('/')">{{ t('navHome') }}</RouterLink>
          <span class="sep">›</span>
          <RouterLink :to="lp('/du-an')">{{ t('navProjects') }}</RouterLink>
          <template v-if="project.categorySlug">
            <span class="sep">›</span>
            <RouterLink :to="lp(`/du-an/danh-muc/${project.categorySlug}`)">{{ project.categoryName }}</RouterLink>
          </template>
          <span class="sep breadcrumb__current-sep">›</span>
          <span class="breadcrumb__current">{{ field(project, 'title') }}</span>
        </nav>

        <span class="eyebrow">{{ project.categoryName || t('navProjects') }}</span>
        <h1>{{ field(project, 'title') }}</h1>
        <p>{{ field(project, 'summary') }}</p>
      </div>
    </section>

    <section class="section project-detail-sec">
      <div class="container">
        <div class="gallery-stage" :class="{ 'has-thumbs': galleryMedia.length > 1 }">
          <div
            class="gallery-hero"
            :class="{ 'is-video': activeMedia?.type === 'video' }"
            @click="onHeroClick"
            @touchstart.passive="onHeroTouchStart"
            @touchend.passive="onHeroTouchEnd"
          >
            <transition :name="slideDir === 'prev' ? 'gallery-prev' : 'gallery-next'">
              <div
                v-if="activeMedia"
                :key="`${activeMedia.type}-${activeMedia.url}-${activeImgIdx}`"
                class="gallery-slide"
              >
                <video
                  v-if="activeMedia.type === 'video'"
                  ref="heroVideoRef"
                  :src="activeMedia.url"
                  :poster="activeMedia.poster"
                  class="gallery-hero__video"
                  controls
                  autoplay
                  playsinline
                  preload="metadata"
                ></video>
                <img
                  v-else
                  :src="activeMedia.url"
                  :alt="activeMedia.alt || field(project, 'title')"
                  loading="eager"
                  fetchpriority="high"
                />
              </div>
            </transition>

            <template v-if="galleryMedia.length > 1">
              <button
                type="button"
                class="gallery-nav-btn gallery-nav-btn--prev"
                aria-label="Ảnh trước"
                @click.stop="stepSlide(-1)"
              >
                <ChevronLeft :size="20" />
              </button>
              <button
                type="button"
                class="gallery-nav-btn gallery-nav-btn--next"
                aria-label="Ảnh tiếp theo"
                @click.stop="stepSlide(1)"
              >
                <ChevronRight :size="20" />
              </button>
            </template>

            <template v-if="activeMedia?.type === 'video'">
              <span class="video-stage-badge">
                <Play :size="13" /> {{ t('videoEyebrow') }}
              </span>
              <button
                type="button"
                class="zoom-hint zoom-hint--top"
                @click.stop="openLightbox(activeImgIdx)"
              >
                <Maximize2 :size="15" /> {{ t('zoomHint') }}
              </button>
            </template>

            <template v-else-if="activeMedia">
              <button
                v-if="videoSlideIdx >= 0"
                type="button"
                class="video-jump-pill"
                @click.stop="selectSlide(videoSlideIdx)"
              >
                <span class="video-jump-pill__icon"><Play :size="12" /></span>
                <span>{{ t('videoTitle') }}</span>
              </button>
              <span class="zoom-hint"><Maximize2 :size="15" /> {{ t('zoomHint') }}</span>
            </template>
          </div>

          <div v-if="galleryMedia.length > 1" class="gallery-thumbs-rail">
            <div ref="thumbsListRef" class="gallery-thumbs">
              <button
                v-for="(item, i) in galleryMedia"
                :key="item.type === 'video' ? `vid-${item.url}` : `img-${i}`"
                type="button"
                class="thumb-btn"
                :class="{ 'is-active': i === activeImgIdx, 'is-video': item.type === 'video' }"
                :data-thumb-idx="i"
                :aria-label="item.alt || field(project, 'title')"
                @click="selectSlide(i)"
              >
                <img
                  :src="item.type === 'video' ? item.poster : item.url"
                  :alt="item.alt || field(project, 'title')"
                  loading="lazy"
                />
                <span v-if="item.type === 'video'" class="thumb-video-overlay">
                  <span class="thumb-play-dot"><Play :size="15" /></span>
                  <span class="thumb-video-tag">VIDEO</span>
                </span>
              </button>
            </div>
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
      :images="galleryMedia"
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
import { Maximize2, Phone, Play, ChevronLeft, ChevronRight } from 'lucide-vue-next'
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
const slideDir = ref('next')
const lightboxOpen = ref(false)
const heroVideoRef = ref(null)
const thumbsListRef = ref(null)
let touchStartX = 0
let touchStartY = 0
let dirLocked = false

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

watch(activeImgIdx, (idx, oldIdx) => {
  if (!dirLocked && typeof oldIdx === 'number' && idx !== oldIdx) {
    slideDir.value = idx > oldIdx ? 'next' : 'prev'
  }
  dirLocked = false
  const el = thumbsListRef.value?.querySelector(`[data-thumb-idx="${idx}"]`)
  if (el && typeof el.scrollIntoView === 'function') {
    el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' })
  }
  preloadAdjacentSlides(idx)
})

function preloadAdjacentSlides(idx) {
  if (typeof window === 'undefined') return
  const list = galleryMedia.value
  if (list.length <= 1) return
  const targets = [list[(idx + 1) % list.length], list[(idx - 1 + list.length) % list.length]]
  for (const item of targets) {
    if (item && item.type === 'image' && item.url) {
      const img = new Image()
      img.src = item.url
    }
  }
}

function selectSlide(idx) {
  const total = galleryMedia.value.length
  if (!total || idx === activeImgIdx.value) return
  slideDir.value = idx > activeImgIdx.value ? 'next' : 'prev'
  dirLocked = true
  activeImgIdx.value = idx
}

function stepSlide(delta) {
  const total = galleryMedia.value.length
  if (total <= 1) return
  slideDir.value = delta < 0 ? 'prev' : 'next'
  dirLocked = true
  activeImgIdx.value = (activeImgIdx.value + delta + total) % total
}

function onHeroTouchStart(e) {
  const pt = e.touches?.[0]
  if (!pt) return
  touchStartX = pt.clientX
  touchStartY = pt.clientY
}

function onHeroTouchEnd(e) {
  if (galleryMedia.value.length <= 1 || activeMedia.value?.type === 'video') return
  const pt = e.changedTouches?.[0]
  if (!pt) return
  const dx = pt.clientX - touchStartX
  const dy = pt.clientY - touchStartY
  if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.25) {
    stepSlide(dx < 0 ? 1 : -1)
  }
}

const galleryMedia = computed(() => {
  if (!project.value) return []
  const locTitle = field(project.value, 'title')
  const list =
    Array.isArray(project.value.images) && project.value.images.length
      ? project.value.images.map((img) => {
          const item = typeof img === 'string' ? { url: img, alt: locTitle } : img
          return { type: 'image', url: item.url, alt: item.alt || locTitle }
        })
      : []
  if (!list.length && project.value.coverImage) {
    list.push({
      type: 'image',
      url: project.value.coverImage,
      alt: project.value.coverAlt || locTitle,
    })
  }
  const videoUrl = String(project.value.videoUrl || '').trim()
  if (videoUrl) {
    const poster = project.value.coverImage || list[0]?.url || ''
    const videoItem = {
      type: 'video',
      url: videoUrl,
      poster,
      alt: `${t('videoTitle')} — ${locTitle}`,
    }
    if (list.length >= 1) list.splice(1, 0, videoItem)
    else list.push(videoItem)
  }
  return list
})

const activeMedia = computed(
  () => galleryMedia.value[activeImgIdx.value] || galleryMedia.value[0] || null,
)

const videoSlideIdx = computed(() =>
  galleryMedia.value.findIndex((item) => item.type === 'video'),
)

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

function onHeroClick() {
  if (activeMedia.value?.type === 'video') return
  openLightbox(activeImgIdx.value)
}

function openLightbox(idx) {
  if (heroVideoRef.value && typeof heroVideoRef.value.pause === 'function') {
    heroVideoRef.value.pause()
  }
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

.gallery-stage.has-thumbs {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 168px;
  gap: 14px;
  align-items: stretch;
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

.gallery-hero.is-video {
  background: var(--band-deep);
  cursor: default;
  border-color: var(--border-bronze);
}

.gallery-hero img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.gallery-slide {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  will-change: opacity, transform;
}

.gallery-next-enter-active,
.gallery-next-leave-active,
.gallery-prev-enter-active,
.gallery-prev-leave-active {
  transition:
    opacity 0.46s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.54s cubic-bezier(0.22, 1, 0.36, 1);
}

.gallery-next-enter-from {
  opacity: 0;
  transform: translate3d(28px, 0, 0) scale(1.03);
}

.gallery-next-leave-to {
  opacity: 0;
  transform: translate3d(-22px, 0, 0) scale(0.985);
}

.gallery-prev-enter-from {
  opacity: 0;
  transform: translate3d(-28px, 0, 0) scale(1.03);
}

.gallery-prev-leave-to {
  opacity: 0;
  transform: translate3d(22px, 0, 0) scale(0.985);
}

.gallery-nav-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 4;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid rgba(212, 176, 130, 0.45);
  background: rgba(13, 22, 34, 0.62);
  color: var(--ink-on-dark);
  display: grid;
  place-items: center;
  cursor: pointer;
  backdrop-filter: blur(8px);
  opacity: 0;
  transition: opacity 0.25s ease, background-color 0.22s ease, border-color 0.22s ease, transform 0.22s ease;
}

.gallery-hero:hover .gallery-nav-btn,
.gallery-nav-btn:focus-visible {
  opacity: 1;
}

.gallery-nav-btn:hover {
  background: var(--bronze);
  border-color: var(--bronze-bright);
  color: #fff;
  transform: translateY(-50%) scale(1.06);
}

.gallery-nav-btn--prev {
  left: 14px;
}

.gallery-nav-btn--next {
  right: 14px;
}

@media (any-hover: none) {
  .gallery-nav-btn {
    opacity: 0.82;
    width: 34px;
    height: 34px;
  }
}

.gallery-hero__video {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
  background: var(--band-deep);
}

.video-stage-badge {
  position: absolute;
  top: 16px;
  left: 16px;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 13px;
  border-radius: 999px;
  background: rgba(13, 22, 34, 0.82);
  border: 1px solid rgba(212, 176, 130, 0.48);
  color: var(--bronze-bright);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  backdrop-filter: blur(8px);
  pointer-events: none;
}

.video-jump-pill {
  position: absolute;
  left: 16px;
  bottom: 16px;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 14px 7px 8px;
  border-radius: 999px;
  border: 1px solid rgba(212, 176, 130, 0.56);
  background: rgba(13, 22, 34, 0.86);
  color: var(--ink-on-dark);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  cursor: pointer;
  backdrop-filter: blur(8px);
  box-shadow: 0 10px 26px rgba(8, 14, 22, 0.36);
  transition: transform 0.24s ease, border-color 0.24s ease, background-color 0.24s ease;
}

.video-jump-pill:hover {
  transform: translateY(-2px);
  background: var(--band-dark);
  border-color: var(--bronze-bright);
}

.video-jump-pill__icon {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--bronze-grad);
  color: #fff;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.video-jump-pill__icon svg {
  margin-left: 1px;
}

.zoom-hint {
  position: absolute;
  right: 16px;
  bottom: 16px;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 13px;
  border-radius: 999px;
  border: 1px solid rgba(244, 240, 232, 0.18);
  background: rgba(13, 22, 34, 0.82);
  color: var(--ink-on-dark);
  font-size: 0.78rem;
  backdrop-filter: blur(6px);
  cursor: pointer;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.zoom-hint--top {
  top: 16px;
  bottom: auto;
}

.zoom-hint:hover {
  border-color: var(--bronze-light);
  background: rgba(13, 22, 34, 0.94);
}

.gallery-thumbs-rail {
  position: relative;
  min-width: 0;
  min-height: 0;
}

.gallery-thumbs {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow-y: auto;
  overflow-x: hidden;
  padding-right: 4px;
  scrollbar-width: thin;
  scrollbar-color: var(--bronze) transparent;
}

.gallery-thumbs::-webkit-scrollbar {
  width: 5px;
  height: 5px;
}

.gallery-thumbs::-webkit-scrollbar-track {
  background: transparent;
}

.gallery-thumbs::-webkit-scrollbar-thumb {
  background: rgba(184, 142, 92, 0.48);
  border-radius: 999px;
}

.gallery-thumbs::-webkit-scrollbar-thumb:hover {
  background: var(--bronze);
}

.thumb-btn {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  height: auto;
  flex-shrink: 0;
  padding: 0;
  border: 2px solid transparent;
  border-radius: var(--radius-sm);
  overflow: hidden;
  cursor: pointer;
  background: var(--bg-greige);
  opacity: 0.74;
  transition: all 0.22s ease;
}

.thumb-btn img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumb-btn.is-video {
  opacity: 0.92;
  background: var(--band-deep);
}

.thumb-video-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(13, 22, 34, 0.24) 0%, rgba(13, 22, 34, 0.72) 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  pointer-events: none;
}

.thumb-play-dot {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--bronze-grad);
  color: #fff;
  display: grid;
  place-items: center;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.42);
  transition: transform 0.22s ease;
}

.thumb-play-dot svg {
  margin-left: 2px;
}

.thumb-btn.is-video:hover .thumb-play-dot,
.thumb-btn.is-video.is-active .thumb-play-dot {
  transform: scale(1.08);
}

.thumb-video-tag {
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  color: var(--bronze-bright);
  text-shadow: 0 2px 6px rgba(0, 0, 0, 0.65);
}

.thumb-btn.is-active,
.thumb-btn:hover {
  opacity: 1;
  border-color: var(--bronze);
  box-shadow: 0 6px 16px rgba(13, 22, 34, 0.16);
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
  .gallery-stage.has-thumbs {
    display: block;
  }
  .gallery-thumbs-rail {
    position: static;
  }
  .gallery-thumbs {
    position: static;
    flex-direction: row;
    gap: 10px;
    margin-top: 12px;
    padding-right: 0;
    padding-bottom: 4px;
    overflow-x: auto;
    overflow-y: hidden;
  }
  .thumb-btn {
    width: 108px;
    height: 70px;
    aspect-ratio: auto;
  }
  .detail-layout {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .project-detail-sec {
    padding-top: 18px;
  }
  .gallery-stage {
    margin-bottom: 20px;
  }
  .specs-strip {
    padding: 16px;
    gap: 12px;
    margin-bottom: 26px;
  }
}

@media (max-width: 640px) {
  .video-stage-badge {
    top: 10px;
    left: 10px;
    padding: 4px 10px;
    font-size: 0.64rem;
  }
  .video-jump-pill {
    left: 10px;
    bottom: 10px;
    padding: 5px 10px 5px 6px;
    font-size: 0.7rem;
    gap: 6px;
    max-width: calc(56% - 14px);
  }
  .video-jump-pill span:last-child {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .video-jump-pill__icon {
    width: 20px;
    height: 20px;
  }
  .zoom-hint {
    right: 10px;
    bottom: 10px;
    padding: 5px 10px;
    font-size: 0.7rem;
  }
  .zoom-hint--top {
    top: 10px;
    bottom: auto;
  }
  .thumb-btn {
    width: 92px;
    height: 62px;
  }
}
</style>
