<template>
  <div>
    <section class="page-banner">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb" v-reveal="{ delay: 20, y: 10 }">
          <RouterLink :to="lp('/')">{{ t('navHome') }}</RouterLink>
          <span class="sep">›</span>
          <span>{{ t('navAbout') }}</span>
        </nav>
        <span class="eyebrow" data-cms-field="about.eyebrow" v-reveal="{ delay: 70, y: 12 }">{{ about.eyebrow }}</span>
        <h1 data-cms-field="about.title" v-reveal="{ delay: 130, y: 16 }">{{ about.title }}</h1>
        <p data-cms-field="about.subtitle" v-reveal="{ delay: 190, y: 14 }">{{ about.subtitle }}</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="about-grid">
          <div class="about-media" data-cms-field="about.image" v-reveal>
            <img
              :src="about.image || '/images/project-neoclassical-villa.webp'"
              :alt="about.imageAlt || about.title"
            />
          </div>
          <div class="prose" v-reveal="120">
            <span class="eyebrow" data-cms-field="about.storyEyebrow">{{ about.storyEyebrow }}</span>
            <h2 data-cms-field="about.storyTitle">{{ about.storyTitle }}</h2>
            <div data-cms-field="about.storyHtml" v-html="safeStoryHtml"></div>
            <ul v-if="aboutValues.length" data-cms-field="about.values">
              <li v-for="(val, i) in aboutValues" :key="i">{{ val }}</li>
            </ul>
            <div class="about-actions">
              <RouterLink :to="lp('/du-an')" class="btn btn--primary">{{ t('ctaExploreProjects') }}</RouterLink>
              <RouterLink :to="lp('/lien-he')" class="btn btn--outline">{{ t('navContact') }}</RouterLink>
            </div>
          </div>
        </div>
      </div>
    </section>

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
              <a :href="`tel:${store.settings.hotlineRaw || store.settings.hotline}`">{{ store.settings.hotline }}</a>
            </p>
            <p v-if="store.settings.email">
              <strong>Email:</strong>
              <a :href="`mailto:${store.settings.email}`">{{ store.settings.email }}</a>
            </p>
          </div>
          <div class="info-box card-trace card-trace--flat" v-reveal="180">
            <h3>Studio Hours</h3>
            <p>{{ store.settings.workingHours }}</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, watchEffect } from 'vue'
import { RouterLink } from 'vue-router'
import { useSiteStore } from '../services/cmsService.js'
import { applyPageHead, getEffectiveOrigin } from '../composables/useHead.js'
import { useI18n } from '../composables/useI18n.js'
import { buildHomeJsonLd, sanitizeBlogHtml } from '../../shared/blogSeo.js'

const store = useSiteStore()
const { lang, pageContent, t, lp } = useI18n()

const about = computed(() => pageContent.value.about)
const safeStoryHtml = computed(() => sanitizeBlogHtml(about.value.storyHtml || ''))
const aboutValues = computed(() =>
  Array.isArray(about.value.values) ? about.value.values.filter(Boolean) : [],
)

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
.about-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
  gap: 34px;
  align-items: center;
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
  .about-grid {
    grid-template-columns: 1fr;
  }
}
</style>
