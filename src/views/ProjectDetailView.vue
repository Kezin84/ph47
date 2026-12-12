<template>
  <div v-if="project">
    <!-- FULL-SCREEN 100vw ARCHITECTURAL HERO COVER (Aman / Architectural Digest Monograph Style) -->
    <header class="project-hero-cover" @click="openLightbox(heroPreviewIdx)">
      <div class="phc-media" aria-hidden="true">
        <transition name="hero-crossfade">
          <img
            v-if="heroCoverUrl"
            :key="heroCoverUrl"
            :src="heroCoverUrl"
            :alt="field(project, 'title')"
            :style="heroPreviewIdx === 0 ? buildImageFrameStyle(project.coverFocal) : undefined"
            class="phc-img"
            loading="eager"
            fetchpriority="high"
            decoding="async"
          />
        </transition>
        <div class="phc-scrim"></div>
      </div>

      <div class="container phc-inner">
        <div class="phc-bottom-grid">
          <div class="phc-copy" @click.stop>
            <nav class="breadcrumb breadcrumb--detail phc-breadcrumb" aria-label="Breadcrumb">
              <RouterLink :to="lp('/')">{{ t('navHome') }}</RouterLink>
              <span class="sep">›</span>
              <RouterLink :to="lp('/du-an')">{{ t('navProjects') }}</RouterLink>
              <template v-if="project.categorySlug">
                <span class="sep">›</span>
                <RouterLink :to="lp(`/du-an/danh-muc/${project.categorySlug}`)">{{ project.categoryName }}</RouterLink>
              </template>
            </nav>

            <div class="phc-eyebrow-row">
              <span class="eyebrow">{{ project.categoryName || t('navProjects') }}</span>
              <span
                class="phc-status-tag"
                :class="project.deliveryStatus === 'built' ? 'is-built' : 'is-concept'"
              >
                {{ project.deliveryStatus === 'built' ? 'Công trình đã bàn giao' : 'Mẫu thiết kế' }}
              </span>
            </div>

            <h1 class="phc-title">{{ field(project, 'title') }}</h1>
            <p v-if="field(project, 'summary')" class="phc-summary">{{ field(project, 'summary') }}</p>
          </div>

          <!-- Live Architectural Photo Preview Tray (Pure thumbnails on top, luxury hairline controls beneath) -->
          <div v-if="galleryMedia.length" class="phc-gallery-tray" @click.stop>
            <div v-if="galleryMedia.length > 1" class="phc-thumb-strip">
              <button
                v-for="slot in heroPreviewSlots"
                :key="`hero-slot-${slot.index}-${slot.item.url}`"
                type="button"
                class="phc-thumb"
                :class="{ 'is-active': slot.index === heroPreviewIdx }"
                :aria-label="slot.item.alt || `Góc nhìn ${slot.index + 1}`"
                @click="onHeroThumbClick(slot)"
              >
                <img
                  :src="slot.item.type === 'video' ? slot.item.poster : toCardThumbUrl(slot.item.url, 320)"
                  :alt="slot.item.alt || field(project, 'title')"
                  loading="eager"
                  decoding="async"
                />
                <span v-if="slot.item.type === 'video'" class="phc-thumb-play">
                  <Play :size="12" />
                </span>
              </button>

              <button
                v-if="heroExtraMedia"
                type="button"
                class="phc-thumb phc-thumb--more"
                :aria-label="`Xem thêm ${heroExtraCount} ảnh`"
                @click="openLightbox(heroExtraMedia.index)"
              >
                <img
                  :src="heroExtraMedia.item.type === 'video' ? heroExtraMedia.item.poster : toCardThumbUrl(heroExtraMedia.item.url, 320)"
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
                <span class="phc-more-veil">+{{ heroExtraCount }}</span>
              </button>
            </div>

            <!-- 1.5px Animated Bronze Progress Hairline -->
            <div v-if="galleryMedia.length > 1" class="phc-progress-track" aria-hidden="true">
              <span
                class="phc-progress-fill"
                :style="{ width: `${((heroPreviewIdx + 1) / galleryMedia.length) * 100}%` }"
              ></span>
            </div>

            <!-- Ultra-Refined Minimal Editorial Control Line (Below Photos) -->
            <div class="phc-tray-foot">
              <div class="phc-foot-nav">
                <div class="phc-tray-counter">
                  <strong>{{ String(heroPreviewIdx + 1).padStart(2, '0') }}</strong>
                  <span>/</span>
                  <span>{{ String(galleryMedia.length).padStart(2, '0') }}</span>
                </div>
                <template v-if="galleryMedia.length > 1">
                  <span class="phc-foot-sep" aria-hidden="true"></span>
                  <button type="button" class="phc-nav-link" aria-label="Ảnh trước" @click="stepHeroPreview(-1)">
                    <ChevronLeft :size="15" />
                  </button>
                  <button type="button" class="phc-nav-link" aria-label="Ảnh tiếp theo" @click="stepHeroPreview(1)">
                    <ChevronRight :size="15" />
                  </button>
                </template>
              </div>

              <div class="phc-foot-actions">
                <button
                  type="button"
                  class="phc-action-link"
                  @click="openLightbox(heroPreviewIdx)"
                >
                  <Maximize2 :size="13" />
                  <span>Phóng to</span>
                </button>
                <template v-if="allGalleryPlates.length">
                  <span class="phc-foot-sep" aria-hidden="true"></span>
                  <button
                    type="button"
                    class="phc-action-link is-accent"
                    @click="scrollToPhotoEssay"
                  >
                    <span>Bộ ảnh</span>
                    <ArrowDown :size="13" />
                  </button>
                </template>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>

    <section id="project-overview" ref="overviewSectionRef" class="section project-detail-sec">
      <div class="container">
        <!-- CHAPTER 2: Clean 2-Column Editorial Overview (Left: Hairline Specs Ledger · Right: Pure Story Prose) -->
        <div class="overview-spread">
          <aside class="spec-ledger">
            <span class="eyebrow">HỒ SƠ CÔNG TRÌNH</span>
            <dl class="spec-ledger__list">
              <div v-if="project.style" class="spec-row">
                <dt><Layers :size="13" /> {{ t('specStyle') }}</dt>
                <dd>{{ project.style }}</dd>
              </div>
              <div v-if="project.area" class="spec-row">
                <dt><Maximize :size="13" /> {{ t('specArea') }}</dt>
                <dd>{{ project.area }}</dd>
              </div>
              <div v-if="project.location" class="spec-row">
                <dt><MapPin :size="13" /> {{ t('specLocation') }}</dt>
                <dd>{{ project.location }}</dd>
              </div>
              <div v-if="project.scale" class="spec-row">
                <dt><Compass :size="13" /> {{ t('specScale') }}</dt>
                <dd>{{ project.scale }}</dd>
              </div>
              <div v-if="project.year" class="spec-row">
                <dt><Calendar :size="13" /> {{ t('specYear') }}</dt>
                <dd>{{ project.year }}</dd>
              </div>
              <div v-if="project.budget" class="spec-row">
                <dt><Wallet :size="13" /> Ngân sách</dt>
                <dd>{{ project.budget }}</dd>
              </div>
              <div v-if="project.duration" class="spec-row">
                <dt><Clock :size="13" /> Thời gian</dt>
                <dd>{{ project.duration }}</dd>
              </div>
            </dl>

            <!-- Client Initial Brief Callout (Neatly tucked inside Project Ledger) -->
            <div v-if="project.clientBrief" class="ledger-brief">
              <span class="ledger-brief__lbl">Bài toán ban đầu của chủ nhà</span>
              <p>{{ project.clientBrief }}</p>
            </div>
          </aside>

          <div class="story-col">
            <article class="prose project-prose" v-html="safeDescriptionHtml"></article>

            <!-- Optional Construction Reel / TikTok / YouTube Video -->
            <div v-if="projectReelEmbed.type !== 'none'" class="project-reel-box">
              <span class="eyebrow">VIDEO THỰC TẾ CÔNG TRÌNH</span>
              <h3>Quay thực tế tại công trường</h3>
              <div v-if="projectReelEmbed.type === 'video'" class="project-reel-frame">
                <video :src="projectReelEmbed.embedUrl" controls playsinline preload="metadata"></video>
              </div>
              <div
                v-else-if="projectReelEmbed.embedUrl"
                class="project-reel-frame"
                :class="{ 'is-vertical': projectReelEmbed.type === 'tiktok' }"
              >
                <iframe
                  :src="projectReelEmbed.embedUrl"
                  :title="`Video thực tế ${field(project, 'title')}`"
                  loading="lazy"
                  allowfullscreen
                ></iframe>
              </div>
              <a
                v-else
                :href="projectReelEmbed.url"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn--outline"
              >
                Xem video thực tế trên nền tảng gốc
              </a>
            </div>
          </div>
        </div>

        <!-- CHAPTER 3: Flush 1200px 2-Column 3D vs Real Comparison (Compact image on right, aligned left/right edges) -->
        <BeforeAfterSlider
          v-if="project.compare3dUrl && project.compareRealUrl"
          :render-url="project.compare3dUrl"
          :real-url="project.compareRealUrl"
          :render-focal="project.compare3dFocal || null"
          :real-focal="project.compareRealFocal || null"
          :default-mode="project.compareDefaultMode || 'slider'"
          :caption="project.compareCaption || 'Đối chiếu trực tiếp phối cảnh 3D thiết kế và ảnh thực tế hoàn thiện tại công trình.'"
          :alt-base="field(project, 'title')"
        />

        <!-- CHAPTER 4: Flush 1200px Architectural Photo Gallery (Uniform 3-col / 4-col Wall — Zero clutter) -->
        <div v-if="allGalleryPlates.length" ref="photoEssayRef" class="gallery-wall">
          <div class="gallery-wall__head">
            <div>
              <span class="eyebrow">GÓC NHÌN KHÔNG GIAN</span>
              <h2>Thư viện ảnh công trình</h2>
            </div>
            <button type="button" class="essay-full-btn" @click="openLightbox(0)">
              <Maximize2 :size="14" />
              <span>Xem toàn màn hình ({{ String(allGalleryPlates.length).padStart(2, '0') }})</span>
            </button>
          </div>

          <div class="gallery-wall__grid" :class="`is-cols-${galleryWallCols}`">
            <figure
              v-for="plate in allGalleryPlates"
              :key="`wall-${plate.mediaIndex}-${plate.item.url}`"
              class="wall-tile"
              :class="{ 'is-video': plate.item.type === 'video' }"
              @click="openLightbox(plate.mediaIndex)"
            >
              <div class="wall-tile__frame">
                <img
                  :src="
                    plate.item.type === 'video'
                      ? plate.item.poster
                      : toCardThumbUrl(plate.item.url, galleryWallCols <= 2 ? 960 : 720)
                  "
                  :alt="plate.caption"
                  loading="lazy"
                  decoding="async"
                />
                <span class="wall-tile__num">{{ String(plate.mediaIndex + 1).padStart(2, '0') }}</span>
                <span v-if="plate.item.type === 'video'" class="wall-tile__video">
                  <span class="wall-tile__play"><Play :size="16" /></span>
                </span>
              </div>
              <figcaption class="wall-tile__cap">{{ plate.caption }}</figcaption>
            </figure>
          </div>
        </div>

        <!-- CHAPTER 5A: Flush 1200px Minimalist 4-Column Architectural Deliverables Strip (Zero heavy card boxes!) -->
        <div v-if="deliverablesBox.visible && deliverablesBox.items.length" class="deliverables-strip">
          <div class="deliverables-strip__head">
            <span v-if="deliverablesBox.eyebrow" class="eyebrow">{{ deliverablesBox.eyebrow }}</span>
            <h2>{{ deliverablesBox.title }}</h2>
          </div>

          <div class="deliverables-strip__grid">
            <div
              v-for="(dItem, dIdx) in deliverablesBox.items"
              :key="dIdx"
              class="deliv-col"
            >
              <span class="deliv-col__num">{{ String(dIdx + 1).padStart(2, '0') }}</span>
              <strong v-if="dItem.title">{{ dItem.title }}</strong>
              <p v-if="dItem.desc">{{ dItem.desc }}</p>
            </div>
          </div>
        </div>

        <!-- Unified Full-Width Dark Architectural Quote Band (Merges Reference Rate + Architect + Hotline + 3-Field Form) -->
        <div id="project-quote-form" ref="quoteFormSectionRef" class="project-inline-lead">
          <InlineLeadForm
            variant="project"
            heading-tag="h3"
            eyebrow="NHẬN BÁO GIÁ & PHƯƠNG ÁN THEO KHU ĐẤT CỦA BẠN"
            :title="`Thích phong cách mẫu “${field(project, 'title')}”?`"
            desc="Để lại diện tích đất và SĐT/Zalo — KTS PH47 DESIGN sẽ gửi bảng dự toán tham khảo và mặt bằng gợi ý phù hợp đất nhà bạn."
            button-text="Nhận báo giá mẫu này"
            :default-service="`Mẫu tương tự: ${field(project, 'title')}`"
            :default-area="project.area || ''"
            :rate-label="t('refRateLabel')"
            :rate-value="pricingConfig.enabled !== false ? store.settings.designPricingRange || '' : ''"
            :architect="leadArchitect"
            :show-hotline="true"
            source-type="inline_project"
          />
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

    <!-- Mobile Sticky Bottom Action Bar (replaces generic mobile dock cleanly on Project Detail) -->
    <div class="project-sticky-bar" role="region" aria-label="Hành động nhanh cho dự án">
      <button
        type="button"
        class="psb-btn psb-btn--quote"
        @click="onProjectQuoteClick('project_mobile_sticky')"
      >
        Nhận báo giá mẫu này
      </button>
      <a
        :href="primaryZaloUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="psb-btn psb-btn--zalo"
        @click="trackEvent('click_zalo', { source: 'project_mobile_sticky', project: project.slug })"
      >
        <SocialPlatformIcon platform="zalo" :size="17" />
        <span>Zalo</span>
      </a>
      <a
        :href="`tel:${store.settings.hotlineRaw || '0702777857'}`"
        class="psb-btn psb-btn--call"
        aria-label="Gọi hotline"
        @click="trackEvent('click_call', { source: 'project_mobile_sticky', project: project.slug })"
      >
        <Phone :size="17" />
      </a>
    </div>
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
import {
  Maximize2,
  Maximize,
  Phone,
  Play,
  ChevronLeft,
  ChevronRight,
  ArrowDown,
  Layers,
  MapPin,
  Compass,
  Calendar,
  Wallet,
  Clock,
} from 'lucide-vue-next'
import ImageLightbox from '../components/ImageLightbox.vue'
import BeforeAfterSlider from '../components/BeforeAfterSlider.vue'
import InlineLeadForm from '../components/InlineLeadForm.vue'
import SocialPlatformIcon from '../components/SocialPlatformIcon.vue'
import { useSiteStore, openConsultation, ensureProjectFull } from '../services/cmsService.js'
import { trackEvent, getPrimaryZaloUrl, parseVideoEmbed } from '../utils/tracking.js'
import { normalizeTeamMembers, resolveProjectDeliverables } from '../../shared/siteDefaults.js'
import { buildImageFrameStyle } from '../../shared/imageFraming.js'
import { toCardThumbUrl } from '../../shared/perfHelpers.js'
import { applyPageHead, getEffectiveOrigin } from '../composables/useHead.js'
import { useI18n } from '../composables/useI18n.js'
import { sanitizeBlogHtml, wrapResponsiveTables, buildProjectJsonLd } from '../../shared/blogSeo.js'

const route = useRoute()
const store = useSiteStore()
const { lang, pricingConfig, t, lp, field } = useI18n()
const activeImgIdx = ref(0)
const heroPreviewIdx = ref(0)
const lightboxOpen = ref(false)
const overviewSectionRef = ref(null)
const photoEssayRef = ref(null)
const quoteFormSectionRef = ref(null)

function scrollToPhotoEssay() {
  const target = photoEssayRef.value || overviewSectionRef.value
  target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const leadArchitect = computed(() => {
  const list = normalizeTeamMembers(
    store.settings.teamMembers,
    Boolean(store.settings.teamMembersManaged),
  ).filter((m) => m.enabled !== false && m.name)
  return list[0] || null
})

const deliverablesBox = computed(() =>
  resolveProjectDeliverables(project.value || {}, store.settings),
)

function scrollToQuoteForm() {
  const el = quoteFormSectionRef.value
  if (!el) {
    onProjectQuoteClick('project_aside')
    return
  }
  el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  setTimeout(() => {
    const phoneInput = el.querySelector('input[type="tel"]')
    if (phoneInput) phoneInput.focus({ preventScroll: true })
  }, 460)
}
const project = computed(
  () => store.projects.find((p) => p.slug === String(route.params.slug || '')) || null,
)

const heroCoverUrl = computed(() => {
  const prj = project.value
  const activeItem = galleryMedia.value[heroPreviewIdx.value] || galleryMedia.value[0] || null
  const raw =
    String(activeItem ? (activeItem.type === 'video' ? activeItem.poster : activeItem.url) : '').trim() ||
    String(prj?.coverImage || '').trim() ||
    String(store.settings.pageBanners?.projects?.image || '').trim() ||
    String(store.settings.heroImage || '').trim()
  return raw ? toCardThumbUrl(raw, 1600) : ''
})

const heroPreviewSlots = computed(() => {
  const list = galleryMedia.value
  if (list.length <= 1) return []
  const maxDirect = list.length > 5 ? 4 : list.length
  let start = 0
  if (list.length > 5 && heroPreviewIdx.value >= maxDirect) {
    start = Math.min(heroPreviewIdx.value - maxDirect + 1, list.length - maxDirect)
  }
  return list.slice(start, start + maxDirect).map((item, offset) => ({
    item,
    index: start + offset,
  }))
})

const heroExtraCount = computed(() => {
  const list = galleryMedia.value
  if (list.length <= 5) return 0
  return list.length - 4
})

const heroExtraMedia = computed(() => {
  const list = galleryMedia.value
  if (list.length <= 5) return null
  const shownEnd = (heroPreviewSlots.value[heroPreviewSlots.value.length - 1]?.index ?? 3) + 1
  const targetIdx = shownEnd < list.length ? shownEnd : 0
  return { item: list[targetIdx], index: targetIdx }
})

function stepHeroPreview(delta) {
  const total = galleryMedia.value.length
  if (total <= 1) return
  heroPreviewIdx.value = (heroPreviewIdx.value + delta + total) % total
}

function onHeroThumbClick(slot) {
  if (!slot) return
  if (slot.item?.type === 'video') {
    openLightbox(slot.index)
    return
  }
  heroPreviewIdx.value = slot.index
}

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
    heroPreviewIdx.value = 0
  },
)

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

// Flush uniform full-width gallery wall (auto-selects 2, 3, or 4 columns so rows balance cleanly)
const allGalleryPlates = computed(() => {
  const list = galleryMedia.value
  const title = String(field(project.value, 'title') || '').trim().toLowerCase()
  return list.map((item, idx) => {
    const rawAlt = String(item.alt || '').trim()
    const caption =
      rawAlt && rawAlt.toLowerCase() !== title
        ? rawAlt
        : item.type === 'video'
          ? t('videoTitle')
          : idx === 0
            ? 'Phối cảnh tổng thể công trình'
            : `Góc nhìn kiến trúc #${String(idx + 1).padStart(2, '0')}`
    return { item, mediaIndex: idx, caption }
  })
})

const galleryWallCols = computed(() => {
  const n = allGalleryPlates.value.length
  if (n <= 2) return Math.max(1, n)
  if (n === 4 || n === 8 || n === 12 || n >= 10) return 4
  return 3
})

const videoSlideIdx = computed(() =>
  galleryMedia.value.findIndex((item) => item.type === 'video'),
)

const safeDescriptionHtml = computed(() =>
  wrapResponsiveTables(sanitizeBlogHtml(field(project.value, 'descriptionHtml') || '')),
)

const primaryZaloUrl = computed(() => getPrimaryZaloUrl(store.settings))
const projectReelEmbed = computed(() => parseVideoEmbed(project.value?.reelVideoUrl || ''))

function onProjectQuoteClick(source) {
  trackEvent('open_consult_modal', { source, project: project.value?.slug || '' })
  openConsultation(`${t('ctaQuote')}: ${field(project.value, 'title')}`)
}

const relatedProjects = computed(() => {
  if (!project.value) return []
  const others = store.projects.filter(
    (p) => p.id !== project.value.id && p.status !== 'draft' && p.status !== 'hidden',
  )
  const sameCat = others.filter((p) => p.categorySlug === project.value.categorySlug)
  return [...sameCat, ...others.filter((p) => p.categorySlug !== project.value.categorySlug)].slice(0, 3)
})

function openLightbox(idx = 0) {
  if (!galleryMedia.value.length) return
  activeImgIdx.value = Math.max(0, Math.min(idx, galleryMedia.value.length - 1))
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
/* ==================== 100vw FULL-SCREEN ARCHITECTURAL HERO COVER ==================== */
.project-hero-cover {
  position: relative;
  width: 100%;
  min-height: clamp(560px, 82vh, 780px);
  display: flex;
  align-items: stretch;
  overflow: hidden;
  background: var(--band-deep);
  color: var(--ink-on-dark);
  border-bottom: 1.5px solid var(--border-bronze);
  cursor: zoom-in;
}

.phc-media {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
}

.phc-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 1.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.hero-crossfade-enter-active,
.hero-crossfade-leave-active {
  transition: opacity 0.52s cubic-bezier(0.22, 1, 0.36, 1);
}

.hero-crossfade-enter-from,
.hero-crossfade-leave-to {
  opacity: 0;
}

.project-hero-cover:hover .phc-img {
  transform: scale(1.018);
}

.phc-scrim {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background:
    radial-gradient(
      ellipse 72% 62% at 16% 18%,
      rgba(10, 17, 26, 0.78) 0%,
      rgba(10, 17, 26, 0.42) 52%,
      transparent 100%
    ),
    linear-gradient(
      180deg,
      rgba(10, 17, 26, 0.72) 0%,
      rgba(10, 17, 26, 0.24) 32%,
      rgba(10, 17, 26, 0.04) 56%,
      rgba(10, 17, 26, 0.34) 78%,
      rgba(10, 17, 26, 0.86) 100%
    );
}

.phc-inner {
  position: relative;
  z-index: 2;
  width: 100%;
  display: flex;
  flex-direction: column;
  padding-top: calc(var(--header-h) + 34px);
  padding-bottom: 34px;
  pointer-events: none;
}

.phc-bottom-grid {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 32px;
}

.phc-copy {
  align-self: flex-start;
  max-width: 720px;
  min-width: 0;
  pointer-events: auto;
  cursor: default;
}

.phc-breadcrumb {
  margin-bottom: 14px;
  color: rgba(244, 240, 232, 0.68);
}

.phc-breadcrumb a {
  color: rgba(244, 240, 232, 0.82);
}

.phc-breadcrumb a:hover {
  color: var(--bronze-bright);
}

.phc-breadcrumb .sep {
  color: var(--bronze-light);
}

.phc-eyebrow-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}

.phc-eyebrow-row .eyebrow {
  margin-bottom: 0;
  color: var(--bronze-bright);
}

.phc-status-tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  backdrop-filter: blur(10px);
}

.phc-status-tag.is-built {
  background: rgba(16, 108, 67, 0.78);
  color: #ecfdf5;
  border: 1px solid rgba(167, 243, 208, 0.45);
}

.phc-status-tag.is-concept {
  background: rgba(212, 176, 130, 0.14);
  color: var(--bronze-bright);
  border: 1px solid rgba(212, 176, 130, 0.44);
}

.phc-title {
  margin: 0 0 12px;
  font-family: var(--font-display);
  font-size: clamp(2.1rem, 4.3vw, 3.55rem);
  font-weight: 500;
  line-height: 1.09;
  color: #faf7f2;
  text-shadow: 0 12px 36px rgba(6, 12, 20, 0.55);
}

.phc-summary {
  margin: 0;
  max-width: 660px;
  font-size: 0.96rem;
  line-height: 1.62;
  color: rgba(244, 240, 232, 0.84);
}

/* Live Architectural Photo Preview Tray (Bottom-Right diagonal balance with Top-Left title) */
.phc-gallery-tray {
  align-self: flex-end;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 11px;
  flex-shrink: 0;
  pointer-events: auto;
  cursor: default;
}

.phc-thumb-strip {
  display: flex;
  align-items: center;
  gap: 8px;
}

.phc-thumb {
  position: relative;
  width: 82px;
  height: 54px;
  padding: 0;
  border-radius: var(--radius-sm);
  overflow: hidden;
  border: 1.5px solid rgba(255, 255, 255, 0.22);
  background: var(--band-deep);
  cursor: pointer;
  opacity: 0.66;
  transition: opacity 0.24s ease, border-color 0.24s ease, transform 0.24s ease, box-shadow 0.24s ease;
}

.phc-progress-track {
  position: relative;
  width: 100%;
  height: 1.5px;
  background: rgba(244, 240, 232, 0.16);
  border-radius: 999px;
  overflow: hidden;
}

.phc-progress-fill {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  background: var(--bronze-grad);
  border-radius: 999px;
  transition: width 0.36s cubic-bezier(0.22, 1, 0.36, 1);
}

.phc-tray-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  width: 100%;
}

.phc-foot-nav,
.phc-foot-actions {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.phc-tray-counter {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  font-size: 0.72rem;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.12em;
  color: rgba(244, 240, 232, 0.56);
}

.phc-tray-counter strong {
  font-family: var(--font-display);
  font-size: 1.16rem;
  font-weight: 500;
  color: var(--bronze-bright);
  line-height: 1;
}

.phc-foot-sep {
  width: 1px;
  height: 12px;
  background: rgba(212, 176, 130, 0.3);
  margin: 0 2px;
}

.phc-nav-link {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 1px solid transparent;
  background: transparent;
  color: rgba(244, 240, 232, 0.78);
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease, background-color 0.2s ease;
}

.phc-nav-link:hover {
  color: var(--bronze-bright);
  border-color: rgba(212, 176, 130, 0.42);
  background: rgba(212, 176, 130, 0.12);
}

.phc-action-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 0;
  border: none;
  border-bottom: 1px solid transparent;
  background: transparent;
  color: rgba(244, 240, 232, 0.8);
  font-family: inherit;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease;
}

.phc-action-link:hover {
  color: #fff;
  border-bottom-color: rgba(244, 240, 232, 0.52);
}

.phc-action-link.is-accent {
  color: var(--bronze-bright);
}

.phc-action-link.is-accent:hover {
  color: #fff;
  border-bottom-color: var(--bronze-bright);
}

.phc-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.phc-thumb:hover {
  opacity: 0.96;
  border-color: rgba(255, 255, 255, 0.72);
  transform: translateY(-2px);
}

.phc-thumb.is-active {
  opacity: 1;
  border-color: var(--bronze-bright);
  box-shadow: 0 0 0 1px rgba(229, 201, 159, 0.45), 0 10px 24px rgba(0, 0, 0, 0.42);
  transform: translateY(-2px);
}

.phc-thumb-play {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(13, 22, 34, 0.45);
  color: #fff;
}

.phc-thumb--more {
  opacity: 0.92;
  border-color: rgba(212, 176, 130, 0.56);
}

.phc-more-veil {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(10, 17, 26, 0.64);
  backdrop-filter: blur(2px);
  color: #faf7f2;
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.phc-thumb--more:hover .phc-more-veil {
  background: rgba(184, 142, 92, 0.88);
  color: #fff;
}

/* ==================== CHAPTER 2: CLEAN 2-COLUMN OVERVIEW (SPECS LEDGER + PURE PROSE) ==================== */
.project-detail-sec {
  padding-top: 48px;
}

.overview-spread {
  display: grid;
  grid-template-columns: minmax(270px, 0.34fr) minmax(0, 0.66fr);
  gap: 52px;
  align-items: start;
}

.spec-ledger {
  min-width: 0;
}

.spec-ledger__list {
  margin: 14px 0 0;
  padding: 0;
  border-top: 2px solid var(--bronze);
}

.spec-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  padding: 13px 0;
  border-bottom: 1px solid var(--border);
}

.spec-row dt {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ink-subtle);
  flex-shrink: 0;
}

.spec-row dt svg {
  color: var(--bronze);
}

.spec-row dd {
  margin: 0;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--navy);
  text-align: right;
  line-height: 1.42;
}

.ledger-brief {
  margin-top: 22px;
  padding: 14px 0 4px 16px;
  border-left: 2px solid var(--bronze);
}

.ledger-brief__lbl {
  display: block;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--taupe);
  margin-bottom: 6px;
}

.ledger-brief p {
  margin: 0;
  font-family: var(--font-display);
  font-style: italic;
  font-size: 0.96rem;
  line-height: 1.62;
  color: var(--navy);
}

.story-col {
  min-width: 0;
}

/* Editorial Architectural Prose Refinement */
.project-prose :deep(> p:first-of-type) {
  font-size: 1.08rem;
  line-height: 1.8;
  color: var(--navy);
  margin-top: 0;
  margin-bottom: 26px;
}

.project-prose :deep(h2),
.project-prose :deep(h3) {
  margin-top: 28px;
  margin-bottom: 14px;
}

.project-prose :deep(ul) {
  list-style: none;
  padding-left: 0;
  margin: 14px 0 22px;
  display: grid;
  gap: 13px;
}

.project-prose :deep(ul > li) {
  position: relative;
  padding-left: 22px;
  line-height: 1.72;
}

.project-prose :deep(ul > li::before) {
  content: '';
  position: absolute;
  left: 3px;
  top: 10px;
  width: 6px;
  height: 6px;
  background: var(--bronze);
  transform: rotate(45deg);
}

.project-prose :deep(ul > li strong) {
  color: var(--navy);
}

/* ==================== CHAPTER 4: FLUSH 1200px ARCHITECTURAL PHOTO WALL ==================== */
.gallery-wall {
  margin-top: 52px;
  padding-top: 44px;
  border-top: 1px solid var(--border);
  scroll-margin-top: calc(var(--header-h) + 24px);
}

.gallery-wall__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}

.gallery-wall__head h2 {
  margin: 4px 0 0;
  font-family: var(--font-display);
  font-size: clamp(1.55rem, 2.6vw, 2.2rem);
  font-weight: 500;
  color: var(--navy);
}

.essay-full-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 38px;
  padding: 0 18px;
  border-radius: 999px;
  background: var(--card-bg);
  border: 1px solid var(--border-bronze);
  color: var(--navy);
  font-family: inherit;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
}

.essay-full-btn:hover {
  background: var(--navy);
  border-color: var(--navy);
  color: #faf7f2;
  transform: translateY(-1px);
}

.gallery-wall__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px 18px;
}

.gallery-wall__grid.is-cols-2 {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.gallery-wall__grid.is-cols-4 {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px 14px;
}

.wall-tile {
  margin: 0;
  cursor: zoom-in;
}

.wall-tile__frame {
  position: relative;
  aspect-ratio: 4 / 3;
  border-radius: var(--radius-sm);
  overflow: hidden;
  background: var(--bg-greige);
  box-shadow: 0 10px 26px rgba(13, 22, 34, 0.07);
}

.wall-tile__frame img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.75s cubic-bezier(0.22, 1, 0.36, 1);
}

.wall-tile:hover .wall-tile__frame img {
  transform: scale(1.045);
}

.wall-tile__num {
  position: absolute;
  top: 9px;
  left: 9px;
  z-index: 2;
  padding: 2px 7px;
  border-radius: 4px;
  background: rgba(13, 22, 34, 0.7);
  border: 1px solid rgba(212, 176, 130, 0.34);
  color: var(--bronze-bright);
  font-size: 0.64rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.08em;
  backdrop-filter: blur(6px);
}

.wall-tile__video {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: grid;
  place-items: center;
  background: rgba(13, 22, 34, 0.32);
}

.wall-tile__play {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: rgba(250, 247, 242, 0.94);
  color: var(--navy);
  display: grid;
  place-items: center;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.34);
}

.wall-tile__play svg {
  margin-left: 2px;
}

.wall-tile__cap {
  margin-top: 9px;
  font-size: 0.8rem;
  line-height: 1.45;
  color: var(--ink-muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* ==================== CHAPTER 5A: MINIMALIST 4-COLUMN HORIZONTAL DELIVERABLES STRIP ==================== */
.deliverables-strip {
  margin-top: 52px;
  padding-top: 44px;
  border-top: 1px solid var(--border);
}

.deliverables-strip__head {
  margin-bottom: 28px;
}

.deliverables-strip__head h2 {
  margin: 4px 0 0;
  font-family: var(--font-display);
  font-size: clamp(1.5rem, 2.5vw, 2.1rem);
  font-weight: 500;
  color: var(--navy);
}

.deliverables-strip__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 28px;
}

.deliv-col {
  padding-top: 16px;
  border-top: 1px solid var(--border);
  position: relative;
}

.deliv-col::before {
  content: '';
  position: absolute;
  top: -1px;
  left: 0;
  width: 32px;
  height: 2px;
  background: var(--bronze);
}

.deliv-col__num {
  display: block;
  font-family: var(--font-display);
  font-size: 1.55rem;
  font-weight: 500;
  line-height: 1;
  color: var(--bronze);
  margin-bottom: 12px;
}

.deliv-col strong {
  display: block;
  font-size: 0.94rem;
  font-weight: 700;
  color: var(--navy);
  line-height: 1.38;
  margin-bottom: 7px;
}

.deliv-col p {
  margin: 0;
  font-size: 0.84rem;
  line-height: 1.62;
  color: var(--ink-muted);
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

@media (max-width: 1020px) {
  .phc-gallery-tray {
    width: 100%;
    max-width: 440px;
  }
  .overview-spread {
    grid-template-columns: 1fr;
    gap: 32px;
  }
  .deliverables-strip__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px 20px;
  }
  .gallery-wall__grid,
  .gallery-wall__grid.is-cols-4 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 760px) {
  .project-hero-cover {
    min-height: 70svh;
  }
  .phc-inner {
    padding-top: calc(var(--header-h) + 18px);
    padding-bottom: 22px;
  }
  .phc-gallery-tray {
    align-self: stretch;
    max-width: 100%;
    gap: 8px;
  }
  .phc-title {
    font-size: clamp(1.62rem, 6.2vw, 2.2rem);
    margin-bottom: 8px;
  }
  .phc-summary {
    font-size: 0.85rem;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .phc-thumb-strip {
    width: 100%;
    gap: 6px;
  }
  .phc-thumb {
    flex: 1 1 0;
    width: auto;
    height: 48px;
  }
  .project-detail-sec {
    padding-top: 28px;
  }
  .gallery-wall {
    margin-top: 36px;
    padding-top: 28px;
  }
  .gallery-wall__grid,
  .gallery-wall__grid.is-cols-2,
  .gallery-wall__grid.is-cols-4 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px 10px;
  }
  .wall-tile__cap {
    font-size: 0.74rem;
    margin-top: 6px;
  }
  .deliverables-strip {
    margin-top: 36px;
    padding-top: 28px;
  }
}

@media (max-width: 560px) {
  .deliverables-strip__grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }
}

.banner-eyebrow-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.project-delivery-pill {
  display: inline-flex;
  align-items: center;
  padding: 4px 11px;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.project-delivery-pill.is-built {
  background: rgba(20, 108, 67, 0.92);
  color: #fff;
  border: 1px solid rgba(167, 243, 208, 0.45);
}

.project-delivery-pill.is-concept {
  background: rgba(212, 176, 130, 0.16);
  color: var(--bronze-bright);
  border: 1px solid rgba(212, 176, 130, 0.42);
}

.client-brief-box {
  margin: 0 0 28px;
  padding: 20px 24px;
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-left: 3px solid var(--bronze);
}

.client-brief-box p {
  margin: 6px 0 0;
  font-size: 0.95rem;
  line-height: 1.72;
  color: var(--ink-muted);
}

.project-reel-box {
  margin: 34px 0 12px;
  padding: 22px;
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  border: 1px solid var(--border);
}

.project-reel-box h3 {
  margin: 4px 0 14px;
  font-size: 1.35rem;
}

.project-reel-frame {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: var(--radius-sm);
  overflow: hidden;
  background: #000;
}

.project-reel-frame.is-vertical {
  aspect-ratio: auto;
  height: 540px;
  max-width: 360px;
}

.project-reel-frame iframe,
.project-reel-frame video {
  width: 100%;
  height: 100%;
  border: 0;
  display: block;
}

.project-inline-lead {
  margin-top: 44px;
  scroll-margin-top: calc(var(--header-h) + 28px);
}

.aside-deliverables {
  list-style: none;
  margin: 0 0 18px;
  padding: 0;
  display: grid;
  gap: 10px;
}

.aside-deliverables li {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  font-size: 0.84rem;
  line-height: 1.5;
  color: var(--ink-muted);
}

.aside-deliverables li svg {
  color: var(--bronze);
  flex-shrink: 0;
  margin-top: 3px;
}

.aside-architect {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0 16px;
  margin-bottom: 16px;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
}

.aside-arch-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  overflow: hidden;
  border: 1.5px solid var(--border-bronze);
  background: var(--band-dark);
  color: var(--bronze-bright);
  display: grid;
  place-items: center;
  font-family: var(--font-display);
  font-size: 0.92rem;
  flex-shrink: 0;
}

.aside-arch-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.aside-arch-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.aside-arch-info strong {
  font-size: 0.86rem;
  color: var(--navy);
  line-height: 1.25;
}

.aside-arch-info span {
  font-size: 0.74rem;
  color: var(--ink-subtle);
  line-height: 1.3;
}

.aside-hotline-link {
  margin-top: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 0.8rem;
  color: var(--ink-muted);
  text-decoration: none;
  padding: 6px 4px 0;
  transition: color 0.18s ease;
}

.aside-hotline-link strong {
  color: var(--navy);
}

.aside-hotline-link:hover,
.aside-hotline-link:hover strong {
  color: var(--bronze);
}

.project-sticky-bar {
  display: none;
}

@media (max-width: 1120px) {
  .project-sticky-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    position: fixed;
    left: 10px;
    right: 10px;
    bottom: calc(10px + env(safe-area-inset-bottom, 0px));
    z-index: 82;
    padding: 8px;
    border-radius: 16px;
    background: rgba(13, 22, 34, 0.95);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border: 1px solid var(--border-bronze);
    box-shadow: 0 14px 36px rgba(0, 0, 0, 0.36);
  }

  .psb-btn {
    height: 44px;
    border-radius: 11px;
    border: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    font-family: inherit;
    font-size: 0.84rem;
    font-weight: 700;
    text-decoration: none;
    cursor: pointer;
  }

  .psb-btn--quote {
    flex: 1;
    background: var(--bronze-grad);
    color: #fff;
    padding: 0 14px;
  }

  .psb-btn--zalo {
    background: #0068ff;
    color: #fff;
    padding: 0 15px;
    flex-shrink: 0;
  }

  .psb-btn--call {
    width: 44px;
    background: rgba(255, 255, 255, 0.12);
    color: var(--ink-on-dark);
    border: 1px solid rgba(255, 255, 255, 0.18);
    flex-shrink: 0;
  }
}
</style>
