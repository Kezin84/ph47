<template>
  <div>
    <PageBanner :image="bannerMedia.image" :image-focal="bannerMedia.focal">
      <nav class="breadcrumb" aria-label="Breadcrumb" v-reveal="{ delay: 20, y: 10 }">
        <RouterLink :to="lp('/')">{{ t('navHome') }}</RouterLink>
        <span class="sep">›</span>
        <span>{{ t('navAbout') }}</span>
      </nav>
      <span class="eyebrow" data-cms-field="about.eyebrow" v-reveal="{ delay: 70, y: 12 }">{{ about.eyebrow }}</span>
      <h1 data-cms-field="about.title" v-reveal="{ delay: 130, y: 16 }">{{ about.title }}</h1>
      <p data-cms-field="about.subtitle" v-reveal="{ delay: 190, y: 14 }">{{ about.subtitle }}</p>
    </PageBanner>

    <section class="section about-story-sec">
      <div class="container">
        <div class="about-grid">
          <div class="about-media" data-cms-field="about.image" v-reveal>
            <img
              :src="about.image || '/images/project-neoclassical-villa.webp'"
              :alt="about.imageAlt || about.title"
              :style="buildImageFrameStyle(about.imageFocal)"
            />
          </div>
          <div class="about-copy" v-reveal="120">
            <span class="eyebrow" data-cms-field="about.storyEyebrow">{{ about.storyEyebrow }}</span>
            <h2 class="about-story-title" data-cms-field="about.storyTitle">{{ about.storyTitle }}</h2>
            <div class="prose about-prose">
              <div data-cms-field="about.storyHtml" v-html="safeStoryHtml"></div>
              <ul v-if="aboutValues.length" data-cms-field="about.values">
                <li v-for="(val, i) in aboutValues" :key="i">{{ val }}</li>
              </ul>
            </div>
            <div class="about-actions">
              <RouterLink :to="lp('/du-an')" class="btn btn--primary">{{ t('ctaExploreProjects') }}</RouterLink>
              <RouterLink :to="lp('/lien-he')" class="btn btn--outline">{{ t('navContact') }}</RouterLink>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Architect & Studio Personnel Profile Section (Matches Homepage Profile Dossier) -->
    <HomeTeamSection
      :eyebrow="about.teamEyebrow"
      :title="about.teamTitle"
      :desc="about.teamDesc"
      :show-studio-link="false"
      surface="sand"
      cms-prefix="about"
    />

    <!-- Real Studio (163 Nguyen Hue) & CNC Workshop Photo Gallery -->
    <section v-if="studioGallery.length" class="section section--mist studio-gallery-sec">
      <div class="container">
        <div class="section-head" v-reveal>
          <div>
            <span class="eyebrow" data-cms-field="about.studioGalleryEyebrow">
              {{ about.studioGalleryEyebrow || 'VĂN PHÒNG & XƯỞNG SẢN XUẤT' }}
            </span>
            <h2 class="section-title" data-cms-field="about.studioGalleryTitle">
              {{ about.studioGalleryTitle || 'Không gian Studio 163 Nguyễn Huệ & Xưởng CNC' }}
            </h2>
            <p v-if="about.studioGalleryDesc" class="section-desc" data-cms-field="about.studioGalleryDesc">
              {{ about.studioGalleryDesc }}
            </p>
          </div>
        </div>

        <div class="studio-gallery-grid">
          <figure
            v-for="(img, idx) in studioGallery"
            :key="img.id || idx"
            class="studio-photo-card"
            v-reveal="(idx % 3) * 70"
          >
            <div class="studio-photo-media">
              <img
                :src="toCardThumbUrl(img.url, 840)"
                :alt="img.alt || img.caption || 'Không gian PH47 DESIGN'"
                :style="buildImageFrameStyle(img.focal)"
                loading="lazy"
                decoding="async"
              />
              <span v-if="img.tag" class="studio-photo-tag">{{ img.tag }}</span>
            </div>
            <figcaption v-if="img.caption">{{ img.caption }}</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <!-- Material & Brand Partners Ecosystem (Shared seamlessly with Homepage — Dark Navy Accent Band) -->
    <PartnersSection
      v-if="about.showPartnersSection !== false"
      :eyebrow="about.partnersEyebrow"
      :title="about.partnersTitle"
      :desc="about.partnersDesc"
      surface="dark"
      cms-prefix="about"
    />

    <section v-if="about.showEntitySection !== false" class="section section--alt" data-cms-field="about.entity">
      <div class="container">
        <div class="section-head" v-reveal>
          <div>
            <span class="eyebrow">{{ t('contactDirectEyebrow') }}</span>
            <h2 class="section-title">{{ store.settings.brandName }}</h2>
          </div>
        </div>

        <div class="grid-3">
          <div class="info-box card-trace card-trace--flat" v-reveal="0">
            <h3>{{ t('mapTitle') }}</h3>
            <p>{{ store.settings.address }}</p>
            <p style="color: var(--taupe); margin-top: 6px">{{ store.settings.serviceArea }}</p>
          </div>
          <div v-if="store.settings.hotline || store.settings.email" class="info-box card-trace card-trace--flat" v-reveal="90">
            <h3>Hotline &amp; Email</h3>
            <p v-if="store.settings.hotline">
              <strong>Hotline:</strong>
              <a
                :href="`tel:${store.settings.hotlineRaw || store.settings.hotline}`"
                @click="trackEvent('click_call', { source: 'about_page' })"
              >{{ store.settings.hotline }}</a>
            </p>
            <p v-if="store.settings.email">
              <strong>Email:</strong>
              <a :href="`mailto:${store.settings.email}`">{{ store.settings.email }}</a>
            </p>
            <p v-if="store.settings.workingHours" style="margin-top: 6px">
              <strong>Giờ làm việc:</strong> {{ store.settings.workingHours }}
            </p>
          </div>
          <div class="info-box card-trace card-trace--flat" v-reveal="180">
            <h3>{{ hasLegalInfo ? 'Pháp nhân & Chứng chỉ' : (lang === 'vi' ? 'Thời gian làm việc' : 'Studio Hours') }}</h3>
            <template v-if="hasLegalInfo">
              <p v-if="store.settings.legalEntityName">
                <strong>Đơn vị:</strong> {{ store.settings.legalEntityName }}
              </p>
              <p v-if="store.settings.taxId" style="margin-top: 4px">
                <strong>Mã số thuế:</strong> {{ store.settings.taxId }}
              </p>
              <p v-if="store.settings.legalRepresentative" style="margin-top: 4px">
                <strong>Đại diện:</strong> {{ store.settings.legalRepresentative }}
              </p>
              <p v-if="store.settings.practiceLicense" style="margin-top: 4px">
                <strong>Chứng chỉ hành nghề:</strong> {{ store.settings.practiceLicense }}
              </p>
            </template>
            <p v-else>{{ store.settings.workingHours }}</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, watchEffect } from 'vue'
import { RouterLink } from 'vue-router'
import PageBanner from '../components/PageBanner.vue'
import HomeTeamSection from '../components/HomeTeamSection.vue'
import PartnersSection from '../components/PartnersSection.vue'
import { useSiteStore } from '../services/cmsService.js'
import { applyPageHead, getEffectiveOrigin } from '../composables/useHead.js'
import { useI18n } from '../composables/useI18n.js'
import { buildHomeJsonLd, sanitizeBlogHtml } from '../../shared/blogSeo.js'
import { toCardThumbUrl } from '../../shared/perfHelpers.js'
import { buildImageFrameStyle } from '../../shared/imageFraming.js'
import { trackEvent } from '../utils/tracking.js'

const store = useSiteStore()
const { lang, pageContent, t, lp } = useI18n()

const about = computed(() => pageContent.value.about)
const safeStoryHtml = computed(() => sanitizeBlogHtml(about.value.storyHtml || ''))
const aboutValues = computed(() =>
  Array.isArray(about.value.values) ? about.value.values.filter(Boolean) : [],
)

const studioGallery = computed(() =>
  (Array.isArray(store.settings.studioGallery) ? store.settings.studioGallery : []).filter(
    (img) => img && String(img.url || '').trim(),
  ),
)

const bannerMedia = computed(() => {
  const custom = store.settings.pageBanners?.about
  if (custom?.image) {
    return { image: custom.image, focal: custom.focal || null }
  }
  if (studioGallery.value[0]?.url) {
    return { image: studioGallery.value[0].url, focal: null }
  }
  return {
    image: store.settings.heroImage || about.value.image || '/images/project-neoclassical-villa.webp',
    focal: store.settings.heroImageFocal || null,
  }
})

const hasLegalInfo = computed(() =>
  Boolean(
    String(store.settings.legalEntityName || '').trim() ||
      String(store.settings.taxId || '').trim() ||
      String(store.settings.legalRepresentative || '').trim() ||
      String(store.settings.practiceLicense || '').trim(),
  ),
)

function getInitials(name = '') {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (!parts.length) return 'PH'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

watchEffect(() => {
  const origin = getEffectiveOrigin(store.settings)
  applyPageHead({
    title: about.value.title || `${t('navAbout')} — ${store.settings.brandName}`,
    description: about.value.subtitle || store.settings.seoDescription,
    basePath: '/gioi-thieu',
    lang: lang.value,
    image: about.value.image || '/images/project-neoclassical-villa.webp',
    settings: store.settings,
    jsonLd: buildHomeJsonLd(store.settings, origin, lang.value),
  })
})
</script>

<style scoped>
.about-story-sec {
  padding: 50px 0;
}

.about-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
  gap: 38px;
  align-items: center;
}

.about-copy {
  min-width: 0;
}

.about-copy .eyebrow {
  margin-bottom: 10px;
}

.about-story-title {
  font-size: clamp(1.62rem, 2.5vw, 2.08rem);
  line-height: 1.24;
  margin: 0 0 18px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}

.about-prose {
  font-size: 0.98rem;
  line-height: 1.78;
}

.about-prose :deep(p:last-child),
.about-prose ul:last-child {
  margin-bottom: 0;
}

.about-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 22px;
}

.about-actions .btn {
  font-weight: 800;
}

.about-media img {
  width: 100%;
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-md);
}

.team-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
}

.team-card {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
}

.team-card__avatar {
  position: relative;
  aspect-ratio: 4 / 3;
  background: var(--band-dark);
  overflow: hidden;
}

.team-card__avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 20%;
  display: block;
}

.team-card__initials {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  font-family: var(--font-display);
  font-size: 2.6rem;
  color: var(--bronze-bright);
  background: linear-gradient(135deg, var(--band-dark) 0%, var(--band-deep) 100%);
}

.team-card__exp {
  position: absolute;
  bottom: 10px;
  left: 10px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(13, 22, 34, 0.85);
  color: var(--bronze-bright);
  font-size: 0.7rem;
  font-weight: 700;
  border: 1px solid rgba(212, 176, 130, 0.42);
}

.team-card__body {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.team-card__body h3 {
  margin: 0;
  font-size: 1.24rem;
}

.team-card__role {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--taupe);
}

.team-card__license {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.76rem;
  color: #166534;
  font-weight: 600;
}

.team-card__body p {
  margin: 6px 0 0;
  font-size: 0.88rem;
  line-height: 1.65;
  color: var(--ink-muted);
}

.studio-gallery-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.studio-photo-card {
  margin: 0;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}

.studio-photo-media {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: var(--bg-greige);
}

.studio-photo-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.studio-photo-tag {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(13, 22, 34, 0.84);
  color: var(--bronze-bright);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.studio-photo-card figcaption {
  padding: 11px 14px;
  font-size: 0.84rem;
  color: var(--ink-muted);
}

.info-box {
  padding: 26px 24px;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
}

.info-box h3 {
  font-size: 1.35rem;
  margin-bottom: 10px;
}

.info-box p {
  margin: 0;
  color: var(--ink-muted);
  font-size: 0.92rem;
}

@media (max-width: 900px) {
  .about-story-sec {
    padding: 38px 0;
  }
  .about-grid {
    grid-template-columns: 1fr;
    gap: 24px;
  }
  .team-grid,
  .studio-gallery-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .team-grid,
  .studio-gallery-grid {
    grid-template-columns: 1fr;
  }
}
</style>
