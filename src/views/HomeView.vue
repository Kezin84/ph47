<template>
  <div class="home-page">
    <!-- Continuous Scroll-Driven Three.js Architectural Layer behind all Cream sections -->
    <ThreeArchCanvas variant="ambient-light" />

    <template v-for="secId in orderedSections" :key="secId">
      <!-- 1. Editorial Dark Architectural Hero + Three.js 3D Spatial Wireframe -->
      <section v-if="secId === 'hero' && home.visible.hero !== false" data-section-id="hero" class="hero">
        <div class="hero__bg">
          <img
            :src="store.settings.heroImage || '/images/project-modern-kitchen-living.webp'"
            :alt="store.settings.heroImageAlt || 'PH_47 DESIGN'"
            loading="eager"
            fetchpriority="high"
          />
          <div class="hero__scrim"></div>
        </div>

        <ThreeArchCanvas v-if="home.hero3dEnabled !== false" variant="hero" />

        <div class="container hero__content">
          <span class="hero__eyebrow" data-cms-field="home.heroEyebrow" v-reveal="40">{{ home.heroEyebrow }}</span>
          <h1 class="hero__title" data-cms-field="home.heroTitle" v-reveal="120">{{ home.heroTitle }}</h1>
          <p class="hero__sub" data-cms-field="home.heroSubtitle" v-reveal="200">{{ home.heroSubtitle }}</p>

          <div class="hero__actions" v-reveal="280">
            <RouterLink :to="lp(home.heroPrimaryLink || '/du-an')" class="btn btn--bronze" data-cms-field="home.heroPrimaryBtn">
              {{ home.heroPrimaryBtn || t('ctaExploreProjects') }} <ArrowRight :size="16" />
            </RouterLink>
            <RouterLink
              v-if="home.heroSecondaryBtn"
              :to="lp(home.heroSecondaryLink || '/san-pham')"
              class="btn btn--outline-light"
              data-cms-field="home.heroSecondaryBtn"
            >
              {{ home.heroSecondaryBtn }}
            </RouterLink>
          </div>
        </div>

        <div class="hero__scroll-cue" aria-hidden="true">
          <span>{{ t('scrollExplore') }}</span>
          <i class="hero__scroll-line"></i>
        </div>
      </section>

      <!-- 2. Architectural Credibility Ledger Bar -->
      <section v-else-if="secId === 'metrics' && home.visible.metrics !== false && homeStats.length" data-section-id="metrics" class="metrics-bar">
        <div class="container metrics-grid" data-cms-field="home.stats">
          <div
            v-for="(item, idx) in homeStats"
            :key="idx"
            class="metric-item"
            :data-cms-field="`home.stats.${idx}`"
            v-reveal="idx * 80"
          >
            <strong class="metric-val">
              <CountUpValue :value="item.value" :delay="idx * 100" />
            </strong>
            <span class="metric-lbl">{{ item.label }}</span>
          </div>
        </div>
      </section>

      <!-- 2.25 Dual Opposite Architectural Lookbook Showcase Reel -->
      <ArchitecturalReel
        v-else-if="secId === 'showcase' && home.visible.showcase !== false"
        :projects="publishedProjects"
        :products="publishedProducts"
        :eyebrow="home.showcaseEyebrow"
        :title="home.showcaseTitle"
        :projects-link-label="t('navProjects')"
        :products-link-label="t('navProducts')"
        :projects-badge="t('navProjects')"
        :products-badge="t('navProducts')"
      />

      <!-- 2.5 Quiet Luxury Editorial Atelier Manifesto (Fast Typewriter) -->
      <section v-else-if="secId === 'manifesto' && home.visible.manifesto !== false" data-section-id="manifesto" class="manifesto-band">
        <div class="container manifesto-inner" v-reveal>
          <span class="manifesto-mark" data-cms-field="home.manifestoMark">{{ home.manifestoMark }}</span>
          <blockquote class="manifesto-quote" data-cms-field="home.manifestoQuote">
            <TypewriterText :text="home.manifestoQuote" :speed="18" />
          </blockquote>
          <span class="manifesto-rule" aria-hidden="true"></span>
        </div>
      </section>

      <!-- 3. Featured Architectural Projects -->
      <section v-else-if="secId === 'projects' && home.visible.projects !== false" data-section-id="projects" class="section home-sec-cream">
        <div class="container">
          <div class="section-head" v-reveal>
            <div>
              <span class="eyebrow" data-cms-field="home.projectsEyebrow">{{ home.projectsEyebrow }}</span>
              <h2 class="section-title" data-cms-field="home.projectsTitle">{{ home.projectsTitle }}</h2>
              <p class="section-desc" data-cms-field="home.projectsDesc">{{ home.projectsDesc }}</p>
            </div>
            <RouterLink :to="lp('/du-an')" class="btn btn--outline home-head-cta-desktop">
              {{ t('ctaAllProjects') }} <ArrowUpRight :size="16" />
            </RouterLink>
          </div>

          <CategoryFilterBar
            :items="homeProjectCatItems"
            :active-key="activeProjectCat"
            :searchable="false"
            v-reveal="60"
            @select="activeProjectCat = $event"
          />

          <div class="grid-2">
            <article
              v-for="(prj, idx) in displayedProjects"
              :key="prj.id"
              class="arch-card"
              v-reveal="(idx % 2) * 110"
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
                </div>
                <h3 class="arch-card__title">
                  <RouterLink :to="lp(`/du-an/${prj.slug}`)" target="_blank" rel="noopener noreferrer">
                    {{ field(prj, 'title') }}
                  </RouterLink>
                </h3>
                <p class="arch-card__desc">{{ field(prj, 'summary') }}</p>
                <div class="arch-card__foot">
                  <span style="color: var(--ink-subtle)">{{ prj.scale || '' }}</span>
                  <RouterLink
                    :to="lp(`/du-an/${prj.slug}`)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn btn--ghost"
                  >
                    {{ t('ctaViewProject') }} <ArrowRight :size="14" />
                  </RouterLink>
                </div>
              </div>
            </article>
          </div>

          <div v-if="isMobileViewport && filteredProjects.length" class="home-mobile-actions">
            <button
              v-if="hiddenMobileProjectsCount > 0"
              type="button"
              class="btn btn--outline"
              @click="mobileProjectsExpanded = true"
            >
              {{ mobileMoreLabel }} (+{{ hiddenMobileProjectsCount }})
            </button>
            <RouterLink
              :to="activeProjectCat === 'all' ? lp('/du-an') : lp(`/du-an/danh-muc/${activeProjectCat}`)"
              class="btn btn--primary"
            >
              {{ t('ctaAllProjects') }} <ArrowUpRight :size="16" />
            </RouterLink>
          </div>
        </div>
      </section>

      <!-- 4. Featured Bespoke Interior Products -->
      <section v-else-if="secId === 'products' && home.visible.products !== false" data-section-id="products" class="section home-sec-greige">
        <div class="container">
          <div class="section-head" v-reveal>
            <div>
              <span class="eyebrow" data-cms-field="home.productsEyebrow">{{ home.productsEyebrow }}</span>
              <h2 class="section-title" data-cms-field="home.productsTitle">{{ home.productsTitle }}</h2>
              <p class="section-desc" data-cms-field="home.productsDesc">{{ home.productsDesc }}</p>
            </div>
            <RouterLink :to="lp('/san-pham')" class="btn btn--outline home-head-cta-desktop">
              {{ t('ctaAllProducts') }} <ArrowUpRight :size="16" />
            </RouterLink>
          </div>

          <div class="grid-3">
            <article
              v-for="(prd, idx) in displayedProducts"
              :key="prd.id"
              class="arch-card"
              v-reveal="(idx % 3) * 90"
            >
              <RouterLink
                :to="lp(`/san-pham/${prd.slug}`)"
                target="_blank"
                rel="noopener noreferrer"
                class="arch-card__media arch-card__media--square"
              >
                <img :src="toCardThumbUrl(prd.coverImage, 720)" :alt="prd.coverAlt || field(prd, 'name')" loading="lazy" decoding="async" />
                <span class="arch-card__badge">{{ prd.categoryName }}</span>
              </RouterLink>
              <div class="arch-card__body">
                <div class="arch-card__meta">
                  <span v-if="prd.colorTone">{{ prd.colorTone }}</span>
                </div>
                <h3 class="arch-card__title">
                  <RouterLink :to="lp(`/san-pham/${prd.slug}`)" target="_blank" rel="noopener noreferrer">
                    {{ field(prd, 'name') }}
                  </RouterLink>
                </h3>
                <p class="arch-card__desc">{{ field(prd, 'summary') }}</p>
                <div class="arch-card__foot">
                  <span class="price-tag">{{ formatPriceVnd(prd.price, prd.priceText, lang) }}</span>
                  <RouterLink
                    :to="lp(`/san-pham/${prd.slug}`)"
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

          <div v-if="isMobileViewport && featuredProducts.length" class="home-mobile-actions">
            <button
              v-if="hiddenMobileProductsCount > 0"
              type="button"
              class="btn btn--outline"
              @click="mobileProductsExpanded = true"
            >
              {{ mobileMoreLabel }} (+{{ hiddenMobileProductsCount }})
            </button>
            <RouterLink :to="lp('/san-pham')" class="btn btn--primary">
              {{ t('ctaAllProducts') }} <ArrowUpRight :size="16" />
            </RouterLink>
          </div>
        </div>
      </section>

      <!-- 5. Dark Luxury Contrast Block: Architectural Process -->
      <section v-else-if="secId === 'process' && home.visible.process !== false" data-section-id="process" class="section section--dark process-section">
        <ThreeArchCanvas v-if="home.process3dEnabled !== false" variant="dark" />
        <div class="container process-inner">
          <div class="section-head" v-reveal>
            <div>
              <span class="eyebrow" data-cms-field="home.processEyebrow">{{ home.processEyebrow }}</span>
              <h2 class="section-title" data-cms-field="home.processTitle">{{ home.processTitle }}</h2>
              <p class="section-desc" data-cms-field="home.processDesc">{{ home.processDesc }}</p>
            </div>
            <button
              type="button"
              class="btn btn--bronze"
              data-cms-field="home.processCta"
              @click="openConsultation(home.processCta || t('ctaConsult'))"
            >
              {{ home.processCta || t('ctaConsult') }} <ArrowRight :size="16" />
            </button>
          </div>

          <div class="grid-4 process-grid">
            <div
              v-for="(step, idx) in homeProcessSteps"
              :key="step.num || idx"
              class="process-card card-trace card-trace--dark"
              :data-cms-field="`home.processSteps.${idx}`"
              v-reveal="idx * 90"
            >
              <span class="process-num">{{ step.num }}</span>
              <h3>{{ step.title }}</h3>
              <p>{{ step.desc }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- 5.5 Fully Admin-Customizable Design Fee Schedule & Quick Estimator -->
      <section
        v-else-if="secId === 'pricing' && home.visible.pricing !== false && pricingConfig.enabled !== false && localizedPackages.length"
        data-section-id="pricing"
        class="section home-sec-greige pricing-section"
      >
        <div class="container">
          <div class="section-head" v-reveal>
            <div>
              <span class="eyebrow" data-cms-field="home.pricingEyebrow">{{ home.pricingEyebrow }}</span>
              <h2 class="section-title" data-cms-field="home.pricingTitle">{{ home.pricingTitle }}</h2>
              <p class="section-desc" data-cms-field="home.pricingDesc">{{ home.pricingDesc }}</p>
            </div>
            <button
              type="button"
              class="btn btn--outline"
              @click="openConsultation(home.pricingTitle || t('ctaQuote'))"
            >
              {{ t('ctaQuote') }} <ArrowUpRight :size="16" />
            </button>
          </div>

          <div :class="[pricingGridClass, 'pricing-grid']" data-cms-field="home.pricingPackages">
            <div
              v-for="(pkg, idx) in localizedPackages"
              :key="pkg.id"
              class="pricing-card card-trace"
              :class="{ 'is-featured card-trace--dark': pkg.recommended }"
              :data-cms-field="`home.pricingPkg.${idx}`"
              v-reveal="idx * 90"
            >
              <div class="pricing-card__top">
                <span class="pricing-code">{{ pkg.code }}</span>
                <span v-if="pkg.recommended" class="pricing-pill">{{ t('popularBadge') }}</span>
              </div>
              <h3>{{ pkg.name }}</h3>
              <div class="pricing-rate">{{ pkg.priceLabel }}</div>
              <p class="pricing-suit">{{ pkg.suitableFor }}</p>

              <ul class="pricing-features">
                <li v-for="(feat, fIdx) in pkg.features" :key="fIdx">
                  <Check :size="15" />
                  <span>{{ feat }}</span>
                </li>
              </ul>

              <button
                type="button"
                class="btn"
                :class="pkg.recommended ? 'btn--bronze' : 'btn--outline'"
                style="width: 100%; margin-top: auto"
                @click="selectPackageAndConsult(pkg)"
              >
                {{ t('ctaQuote') }}
              </button>
            </div>
          </div>

          <!-- Interactive Architectural Fee Estimator (100% Configurable from Admin) -->
          <div v-if="pricingConfig.estimatorEnabled !== false" class="estimator-card" data-cms-field="home.pricingSlider" v-reveal="140">
            <div class="estimator-left">
              <span class="eyebrow" data-cms-field="home.estimatorEyebrow">{{ home.estimatorEyebrow }}</span>
              <h3 data-cms-field="home.estimatorTitle">{{ home.estimatorTitle }}</h3>

              <div class="estimator-controls">
                <div class="est-group">
                  <label>{{ t('estChoosePkg') }}</label>
                  <div class="est-pkg-pills">
                    <button
                      v-for="pkg in localizedPackages"
                      :key="pkg.id"
                      type="button"
                      class="est-pill"
                      :class="{ 'is-active': selectedPackage?.id === pkg.id }"
                      @click="selectedPkgId = pkg.id"
                    >
                      {{ pkg.name }}
                    </button>
                  </div>
                </div>

                <!-- Optional Add-ons (Admin-configured) -->
                <div v-if="activeAddons.length" class="est-group" data-cms-field="home.pricingAddons">
                  <label>{{ t('estAddons') }}</label>
                  <div class="est-addons">
                    <button
                      v-for="addon in activeAddons"
                      :key="addon.id"
                      type="button"
                      class="est-addon-btn"
                      :class="{ 'is-checked': selectedAddonIds.includes(addon.id) }"
                      @click="toggleAddon(addon.id)"
                    >
                      <span class="est-addon-check">
                        <Check v-if="selectedAddonIds.includes(addon.id)" :size="12" />
                      </span>
                      <span>{{ addon.label }}</span>
                      <small>+{{ formatMoney(addon.rateAdd) }}/{{ pricingConfig.unit }}</small>
                    </button>
                  </div>
                </div>

                <div class="est-group">
                  <div class="est-area-head">
                    <label for="ph47-area-range">{{ t('estAreaLabel') }}</label>
                    <div class="est-area-input-wrap">
                      <input
                        v-model.number="estimatedArea"
                        type="number"
                        :min="Math.max(10, Math.round(pricingConfig.minArea / 2))"
                        :max="Math.max(5000, pricingConfig.maxArea * 3)"
                        :step="pricingConfig.step"
                        :aria-label="t('estAreaLabel')"
                      />
                      <span>{{ pricingConfig.unit }}</span>
                    </div>
                  </div>
                  <input
                    id="ph47-area-range"
                    v-model.number="estimatedArea"
                    type="range"
                    :min="pricingConfig.minArea"
                    :max="pricingConfig.maxArea"
                    :step="pricingConfig.step"
                    class="est-slider"
                  />
                  <div class="est-scale">
                    <span v-for="(tick, tIdx) in scaleTicks" :key="tIdx">{{ tick }} {{ pricingConfig.unit }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="estimator-result">
              <span class="est-res-kicker">{{ t('estResultKicker') }} ({{ safeArea }} {{ pricingConfig.unit }})</span>
              <div class="est-res-price">{{ estimatedRangeText }}</div>
              <p class="est-res-note" data-cms-field="home.estimatorNote">
                {{ t('estAppliedRate') }}: <strong>{{ selectedPackage?.priceLabel }}</strong>
                <template v-if="addonsRateTotal > 0">
                  (+{{ formatMoney(addonsRateTotal) }}/{{ pricingConfig.unit }})
                </template>.
                {{ home.estimatorNote }}
              </p>
              <button
                type="button"
                class="btn btn--bronze"
                style="width: 100%"
                @click="openEstimatorConsult"
              >
                {{ t('estBtnPrefix') }} {{ safeArea }} {{ pricingConfig.unit }} <ArrowRight :size="15" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- 6. Latest Blog Articles -->
      <section v-else-if="secId === 'blog' && home.visible.blog !== false" data-section-id="blog" class="section home-sec-cream">
        <div class="container">
          <div class="section-head" v-reveal>
            <div>
              <span class="eyebrow" data-cms-field="home.blogEyebrow">{{ home.blogEyebrow }}</span>
              <h2 class="section-title" data-cms-field="home.blogTitle">{{ home.blogTitle }}</h2>
              <p class="section-desc" data-cms-field="home.blogDesc">{{ home.blogDesc }}</p>
            </div>
            <RouterLink :to="lp('/blog')" class="btn btn--outline">
              {{ t('ctaAllPosts') }} <ArrowUpRight :size="16" />
            </RouterLink>
          </div>

          <div class="grid-3">
            <article
              v-for="(post, idx) in latestPosts"
              :key="post.ID"
              class="arch-card"
              v-reveal="idx * 95"
            >
              <RouterLink
                :to="lp(`/blog/${post.Slug}`)"
                target="_blank"
                rel="noopener noreferrer"
                class="arch-card__media"
              >
                <img :src="toCardThumbUrl(post.Featured_Image, 720)" :alt="post.Featured_Alt || field(post, 'Title')" loading="lazy" decoding="async" />
                <span class="arch-card__badge">{{ post.Category_Name }}</span>
              </RouterLink>
              <div class="arch-card__body">
                <div class="arch-card__meta">
                  <span>{{ resolvePostAuthor(post, store.settings).name }}</span>
                  <span>· {{ formatDateVi(post.Published_at || post.Updated_at) }}</span>
                  <span>· ~{{ post._readingMinutes || estimateReadingMinutes(field(post, 'Content_HTML')) }} {{ t('readMin') }}</span>
                </div>
                <h3 class="arch-card__title">
                  <RouterLink :to="lp(`/blog/${post.Slug}`)" target="_blank" rel="noopener noreferrer">
                    {{ field(post, 'Title') }}
                  </RouterLink>
                </h3>
                <p class="arch-card__desc">{{ field(post, 'Excerpt') }}</p>
                <div class="arch-card__foot">
                  <RouterLink
                    :to="lp(`/blog/danh-muc/${post.Category_Slug}`)"
                    class="arch-card__cat-link"
                    style="color: var(--ink-subtle)"
                  >
                    {{ post.Category_Name }}
                  </RouterLink>
                  <RouterLink
                    :to="lp(`/blog/${post.Slug}`)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn btn--ghost"
                  >
                    {{ t('ctaReadMore') }} <ArrowRight :size="14" />
                  </RouterLink>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <!-- 7. Closing Architectural CTA Band -->
      <section v-else-if="secId === 'cta' && home.visible.cta !== false" data-section-id="cta" class="cta-band">
        <div class="container cta-band__inner" v-reveal>
          <div>
            <span class="eyebrow" data-cms-field="home.ctaEyebrow">{{ home.ctaEyebrow }}</span>
            <h2 data-cms-field="home.ctaTitle">{{ home.ctaTitle }}</h2>
            <p data-cms-field="home.ctaDesc">{{ home.ctaDesc }}</p>
          </div>
          <div class="cta-band__actions">
            <button
              type="button"
              class="btn btn--primary"
              data-cms-field="home.ctaBtn"
              @click="openConsultation(home.ctaBtn || t('ctaConsult'))"
            >
              {{ home.ctaBtn || t('ctaConsult') }} <ArrowRight :size="16" />
            </button>
            <a :href="`tel:${store.settings.hotlineRaw || '0702777857'}`" class="btn btn--outline">
              <Phone :size="16" /> {{ store.settings.hotline }}
            </a>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, watch, watchEffect, onMounted, onUnmounted } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowRight, ArrowUpRight, Phone, Check } from 'lucide-vue-next'
import ThreeArchCanvas from '../components/ThreeArchCanvas.vue'
import CountUpValue from '../components/CountUpValue.vue'
import CategoryFilterBar from '../components/CategoryFilterBar.vue'
import TypewriterText from '../components/TypewriterText.vue'
import ArchitecturalReel from '../components/ArchitecturalReel.vue'
import { useSiteStore, openConsultation } from '../services/cmsService.js'
import { applyPageHead, getEffectiveOrigin } from '../composables/useHead.js'
import { useI18n } from '../composables/useI18n.js'
import {
  buildHomeJsonLd,
  formatPriceVnd,
  formatDateVi,
  estimateReadingMinutes,
} from '../../shared/blogSeo.js'
import { normalizeHomeSectionOrder } from '../../shared/i18n.js'
import { resolvePostAuthor } from '../../shared/siteDefaults.js'
import { toCardThumbUrl } from '../../shared/perfHelpers.js'

const store = useSiteStore()
const { lang, pageContent, pricingConfig, t, lp, field } = useI18n()

const activeProjectCat = ref('all')
const home = computed(() => pageContent.value.home)

// Keep mobile homepage compact: show 2 cards for Projects & Products + Show more / View all buttons
const isMobileViewport = ref(
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(max-width: 720px)').matches
    : false,
)
const mobileProjectsExpanded = ref(false)
const mobileProductsExpanded = ref(false)
let mobileMql = null

function syncMobileViewport(e) {
  isMobileViewport.value = Boolean(e?.matches)
}

onMounted(() => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
  mobileMql = window.matchMedia('(max-width: 720px)')
  isMobileViewport.value = mobileMql.matches
  if (typeof mobileMql.addEventListener === 'function') {
    mobileMql.addEventListener('change', syncMobileViewport)
  } else if (typeof mobileMql.addListener === 'function') {
    mobileMql.addListener(syncMobileViewport)
  }
})

onUnmounted(() => {
  if (!mobileMql) return
  if (typeof mobileMql.removeEventListener === 'function') {
    mobileMql.removeEventListener('change', syncMobileViewport)
  } else if (typeof mobileMql.removeListener === 'function') {
    mobileMql.removeListener(syncMobileViewport)
  }
  mobileMql = null
})

watch(activeProjectCat, () => {
  mobileProjectsExpanded.value = false
})

const MOBILE_MORE_LABELS = {
  vi: 'Xem thêm',
  en: 'Show more',
  zh: '查看更多',
  ko: '더 보기',
  ja: 'もっと見る',
  de: 'Mehr anzeigen',
}
const mobileMoreLabel = computed(() => MOBILE_MORE_LABELS[lang.value] || MOBILE_MORE_LABELS.en)

const orderedSections = computed(() => normalizeHomeSectionOrder(home.value?.sectionOrder))

const homeStats = computed(() => (Array.isArray(home.value?.stats) ? home.value.stats : []))
const homeProcessSteps = computed(() =>
  Array.isArray(home.value?.processSteps) ? home.value.processSteps : [],
)

// Localized Packages & Add-ons driven 100% by Admin Pricing Config
const localizedPackages = computed(() => {
  const list = Array.isArray(pricingConfig.value.packages) ? pricingConfig.value.packages : []
  return list.map((pkg, idx) => {
    const tr = lang.value !== 'vi' ? pkg.translations?.[lang.value] : null
    const trFeats = Array.isArray(tr?.features) && tr.features.filter(Boolean).length ? tr.features : null
    return {
      ...pkg,
      code: pkg.code || String(idx + 1).padStart(2, '0'),
      name: (tr?.name && String(tr.name).trim()) || pkg.name || '',
      priceLabel: (tr?.priceLabel && String(tr.priceLabel).trim()) || pkg.priceLabel || '',
      suitableFor: (tr?.suitableFor && String(tr.suitableFor).trim()) || pkg.suitableFor || '',
      features: trFeats || (Array.isArray(pkg.features) ? pkg.features : []),
    }
  })
})

const pricingGridClass = computed(() => {
  const n = localizedPackages.value.length
  if (n === 1) return 'grid-1-center'
  if (n === 2) return 'grid-2'
  if (n === 4) return 'grid-4'
  return 'grid-3'
})

const activeAddons = computed(() => {
  const list = Array.isArray(pricingConfig.value.addons) ? pricingConfig.value.addons : []
  return list
    .filter((a) => a && a.enabled !== false)
    .map((a) => {
      const tr = lang.value !== 'vi' ? a.translations?.[lang.value] : null
      return {
        ...a,
        label: (tr?.label && String(tr.label).trim()) || a.label || '',
        rateAdd: Number(a.rateAdd) || 0,
      }
    })
})

const selectedPkgId = ref('')
const selectedAddonIds = ref([])
const estimatedArea = ref(pricingConfig.value.defaultArea || 200)

watch(
  () => pricingConfig.value.defaultArea,
  (val) => {
    if (Number(val) > 0) estimatedArea.value = Number(val)
  },
)

watch(
  localizedPackages,
  (list) => {
    if (!list.length) return
    if (!list.some((p) => p.id === selectedPkgId.value)) {
      const rec = list.find((p) => p.recommended) || list[0]
      selectedPkgId.value = rec.id
    }
  },
  { immediate: true },
)

const selectedPackage = computed(
  () => localizedPackages.value.find((p) => p.id === selectedPkgId.value) || localizedPackages.value[0] || null,
)

function toggleAddon(id) {
  const idx = selectedAddonIds.value.indexOf(id)
  if (idx >= 0) selectedAddonIds.value.splice(idx, 1)
  else selectedAddonIds.value.push(id)
}

const addonsRateTotal = computed(() =>
  activeAddons.value
    .filter((a) => selectedAddonIds.value.includes(a.id))
    .reduce((sum, a) => sum + (Number(a.rateAdd) || 0), 0),
)

const safeArea = computed(() => {
  const minVal = Math.max(10, Math.round((pricingConfig.value.minArea || 50) / 2))
  const maxVal = Math.max(5000, (pricingConfig.value.maxArea || 600) * 3)
  const n = Number(estimatedArea.value)
  if (!n || Number.isNaN(n) || n < minVal) return pricingConfig.value.defaultArea || 100
  return Math.min(maxVal, Math.round(n))
})

const scaleTicks = computed(() => {
  const min = Number(pricingConfig.value.minArea) || 50
  const max = Number(pricingConfig.value.maxArea) || 600
  const step = Number(pricingConfig.value.step) || 10
  if (max <= min) return [min]
  const t1 = Math.round((min + (max - min) / 3) / step) * step
  const t2 = Math.round((min + ((max - min) * 2) / 3) / step) * step
  return [min, t1, t2, max]
})

function formatMoney(amount) {
  const suffix = pricingConfig.value.currencySuffix || '₫'
  return `${Math.round(Number(amount) || 0).toLocaleString('vi-VN')} ${suffix}`
}

const estimatedRangeText = computed(() => {
  const pkg = selectedPackage.value
  if (!pkg) return ''
  const baseMin = Number(pkg.minRate) || 0
  const baseMax = Number(pkg.maxRate) || baseMin
  const minVal = safeArea.value * (baseMin + addonsRateTotal.value)
  const maxVal = safeArea.value * (baseMax + addonsRateTotal.value)
  if (minVal === maxVal) return formatMoney(minVal)
  return `${formatMoney(minVal)} – ${formatMoney(maxVal)}`
})

function selectPackageAndConsult(pkg) {
  openConsultation(`${t('ctaQuote')}: ${pkg.name} (${pkg.priceLabel})`)
}

function openEstimatorConsult() {
  const pkg = selectedPackage.value
  const checkedNames = activeAddons.value
    .filter((a) => selectedAddonIds.value.includes(a.id))
    .map((a) => a.label)
  const addonPart = checkedNames.length ? ` + ${checkedNames.join(', ')}` : ''
  openConsultation(
    `${pkg?.name || t('ctaQuote')}${addonPart} — ${safeArea.value} ${pricingConfig.value.unit} (${estimatedRangeText.value})`,
  )
}

const publishedProjects = computed(() =>
  store.projects.filter((p) => p.status !== 'draft' && p.status !== 'hidden'),
)

const publishedProducts = computed(() =>
  store.products.filter((p) => p.status !== 'draft' && p.status !== 'hidden'),
)

const homeProjectCatItems = computed(() => [
  {
    key: 'all',
    label: t('allLabel'),
    count: publishedProjects.value.length,
  },
  ...store.projectCategories.map((cat) => ({
    key: cat.slug,
    label: field(cat, 'name'),
    count: publishedProjects.value.filter((p) => p.categorySlug === cat.slug).length,
  })),
])

const filteredProjects = computed(() => {
  const limit = Number(home.value?.projectsLimit) > 0 ? Number(home.value.projectsLimit) : 6
  const list =
    activeProjectCat.value === 'all'
      ? publishedProjects.value
      : publishedProjects.value.filter((p) => p.categorySlug === activeProjectCat.value)
  return list.slice(0, limit)
})

const displayedProjects = computed(() =>
  isMobileViewport.value && !mobileProjectsExpanded.value
    ? filteredProjects.value.slice(0, 2)
    : filteredProjects.value,
)

const hiddenMobileProjectsCount = computed(() =>
  Math.max(0, filteredProjects.value.length - displayedProjects.value.length),
)

const featuredProducts = computed(() => {
  const limit = Number(home.value?.productsLimit) > 0 ? Number(home.value.productsLimit) : 6
  const list = publishedProducts.value
  const feat = list.filter((p) => p.featured)
  return (feat.length >= 3 ? feat : list).slice(0, limit)
})

const displayedProducts = computed(() =>
  isMobileViewport.value && !mobileProductsExpanded.value
    ? featuredProducts.value.slice(0, 2)
    : featuredProducts.value,
)

const hiddenMobileProductsCount = computed(() =>
  Math.max(0, featuredProducts.value.length - displayedProducts.value.length),
)

const latestPosts = computed(() =>
  store.blogPosts.filter((p) => p.Status === 'published').slice(0, 3),
)

watchEffect(() => {
  const origin = getEffectiveOrigin(store.settings)
  const title =
    lang.value === 'vi'
      ? store.settings.seoTitle
      : `${store.settings.brandName} — ${home.value.heroTitle}`
  const description =
    lang.value === 'vi' ? store.settings.seoDescription : home.value.heroSubtitle
  applyPageHead({
    title,
    description,
    basePath: '/',
    lang: lang.value,
    image: store.settings.heroImage || store.settings.defaultShareImage,
    settings: store.settings,
    jsonLd: buildHomeJsonLd(store.settings, origin, lang.value),
  })
})
</script>

<style scoped>
.home-page {
  position: relative;
  background: var(--bg-cream);
}

.hero {
  position: relative;
  z-index: 2;
  min-height: min(92vh, 840px);
  display: flex;
  align-items: center;
  padding: calc(var(--header-h) + 56px) 0 82px;
  background: var(--band-deep);
  color: var(--ink-on-dark);
  overflow: hidden;
}

/* Keep the left Hero typography 100% crisp with zero 3D wireframe crossing behind text */
.hero :deep(.three-arch-canvas.is-hero) {
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, transparent 40%, rgba(0, 0, 0, 0.35) 54%, #000 72%);
  mask-image: linear-gradient(90deg, transparent 0%, transparent 40%, rgba(0, 0, 0, 0.35) 54%, #000 72%);
}

.hero__bg {
  position: absolute;
  inset: 0;
  z-index: 0;
}

.hero__bg img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1.03);
  filter: saturate(0.84) contrast(1.05);
}

.hero__scrim {
  position: absolute;
  inset: 0;
  background: var(--hero-scrim);
}

.hero__content {
  position: relative;
  z-index: 2;
  max-width: 1260px;
}

.hero__eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: var(--bronze-bright);
  margin-bottom: 22px;
}

.hero__eyebrow::before {
  content: '';
  width: 44px;
  height: 1px;
  background: var(--bronze-grad);
}

.hero__title {
  color: var(--ink-on-dark);
  font-size: clamp(2.05rem, 5vw, 4.2rem);
  font-weight: 500;
  max-width: 680px;
  line-height: 1.14;
  margin-bottom: 24px;
  text-shadow: 0 12px 40px rgba(8, 14, 22, 0.42);
}

.hero__sub {
  max-width: 540px;
  font-size: 1rem;
  font-weight: 300;
  color: rgba(244, 240, 232, 0.84);
  margin: 0 0 38px;
  line-height: 1.8;
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}

.hero__scroll-cue {
  position: absolute;
  left: 50%;
  bottom: 22px;
  transform: translateX(-50%);
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  font-size: 0.64rem;
  font-weight: 600;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: rgba(229, 201, 159, 0.76);
}

.hero__scroll-line {
  display: block;
  width: 1px;
  height: 34px;
  background: linear-gradient(180deg, var(--bronze-light) 0%, transparent 100%);
  animation: scrollDrop 2.4s ease-in-out infinite;
}

@keyframes scrollDrop {
  0%,
  100% {
    transform: scaleY(0.55);
    transform-origin: top;
    opacity: 0.45;
  }
  50% {
    transform: scaleY(1);
    transform-origin: top;
    opacity: 1;
  }
}

.metrics-bar {
  position: relative;
  z-index: 1;
  background: var(--metrics-bg);
  border-top: 1px solid var(--border-bronze);
  border-bottom: 1px solid var(--border);
  padding: 28px 0;
}

.manifesto-band {
  position: relative;
  z-index: 2;
  overflow: hidden;
  padding: 52px 0;
  background:
    radial-gradient(ellipse 68% 92% at 50% 0%, rgba(184, 142, 92, 0.22) 0%, transparent 66%),
    radial-gradient(ellipse 54% 82% at 50% 100%, rgba(212, 176, 130, 0.1) 0%, transparent 62%),
    linear-gradient(112deg, var(--band-deep) 0%, var(--band-dark) 50%, var(--band-deep) 100%);
  color: var(--ink-on-dark);
  border-top: 1px solid var(--border-bronze);
  border-bottom: 1.5px solid var(--border-bronze);
}

.manifesto-band::before {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(to right, rgba(212, 176, 130, 0.09) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(212, 176, 130, 0.09) 1px, transparent 1px);
  background-size: 46px 46px;
  -webkit-mask-image: radial-gradient(ellipse 72% 100% at 50% 50%, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.25) 58%, transparent 88%);
  mask-image: radial-gradient(ellipse 72% 100% at 50% 50%, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.25) 58%, transparent 88%);
}

.manifesto-band::after {
  content: '';
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: min(320px, 60%);
  height: 1px;
  background: linear-gradient(90deg, transparent 0%, var(--bronze-bright) 50%, transparent 100%);
  opacity: 0.85;
  pointer-events: none;
}

.manifesto-inner {
  position: relative;
  z-index: 2;
  max-width: 860px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.manifesto-mark {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.26em;
  text-transform: uppercase;
  color: var(--bronze-bright);
}

.manifesto-mark::before,
.manifesto-mark::after {
  content: '';
  width: 28px;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--bronze-light));
  opacity: 0.75;
}

.manifesto-mark::after {
  background: linear-gradient(90deg, var(--bronze-light), transparent);
}

.manifesto-quote {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.45rem, 2.55vw, 2.1rem);
  font-weight: 500;
  line-height: 1.48;
  color: var(--ink-on-dark);
  text-shadow: 0 8px 28px rgba(8, 14, 22, 0.36);
}

.manifesto-rule {
  width: 84px;
  height: 2px;
  border-radius: 2px;
  background: var(--bronze-grad);
  margin-top: 4px;
  opacity: 0.92;
}

.home-sec-cream {
  position: relative;
  z-index: 1;
  background: var(--sec-cream-bg);
}

.home-sec-greige {
  position: relative;
  z-index: 1;
  background: var(--sec-greige-bg);
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
}

.home-sec-cream :deep(.arch-card),
.home-sec-greige :deep(.arch-card) {
  background: var(--card-bg);
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 28px;
}

.metric-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-left: 22px;
  border-left: 1px solid var(--border-bronze);
}

.metric-val {
  font-family: var(--font-sans);
  font-variant-numeric: lining-nums tabular-nums;
  font-size: 2.25rem;
  font-weight: 700;
  color: var(--navy);
  line-height: 1.05;
  letter-spacing: -0.02em;
}

.metric-lbl {
  font-size: 0.78rem;
  letter-spacing: 0.04em;
  color: var(--ink-muted);
}

.process-section {
  position: relative;
  z-index: 2;
  overflow: hidden;
}

.process-inner {
  position: relative;
  z-index: 2;
}

.process-card {
  padding: 24px 22px;
  background: var(--process-card-bg);
  border: 1px solid var(--border-dark);
  border-top: 2px solid var(--border-bronze);
  border-radius: var(--radius-md);
}

.process-card:hover {
  background: var(--band-dark);
}

.process-num {
  display: inline-block;
  font-family: var(--font-sans);
  font-variant-numeric: lining-nums tabular-nums;
  font-size: 1.75rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--bronze-light);
  margin-bottom: 14px;
}

.process-card h3 {
  font-size: 1.3rem;
  margin-bottom: 10px;
}

.process-card p {
  margin: 0;
  font-size: 0.88rem;
  color: var(--ink-on-dark-muted);
  line-height: 1.7;
}

.grid-1-center {
  display: grid;
  grid-template-columns: minmax(0, 520px);
  justify-content: center;
  gap: 24px;
}

.pricing-card {
  padding: 24px 22px;
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-sm);
}

.pricing-card.is-featured {
  background: var(--band-dark);
  color: var(--ink-on-dark);
  border-color: var(--border-bronze);
  border-top: 3px solid var(--bronze-light);
  box-shadow: var(--shadow-lg);
}

@media (any-hover: hover) {
  .pricing-card.is-featured:hover {
    box-shadow: var(--card-shadow-hover-dark);
  }
}

.pricing-card.is-featured h3 {
  color: var(--ink-on-dark);
}

.pricing-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.pricing-code {
  font-family: var(--font-sans);
  font-variant-numeric: lining-nums tabular-nums;
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: var(--bronze);
}

.pricing-card.is-featured .pricing-code {
  color: var(--bronze-bright);
}

.pricing-pill {
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(212, 176, 130, 0.2);
  border: 1px solid rgba(212, 176, 130, 0.45);
  color: var(--bronze-bright);
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.pricing-card h3 {
  font-size: 1.55rem;
  margin-bottom: 10px;
}

.pricing-rate {
  font-family: var(--font-sans);
  font-variant-numeric: lining-nums tabular-nums;
  font-size: 1.24rem;
  font-weight: 700;
  color: var(--taupe);
  padding-bottom: 14px;
  margin-bottom: 14px;
  border-bottom: 1px solid var(--border);
}

.pricing-card.is-featured .pricing-rate {
  color: var(--bronze-bright);
  border-bottom-color: var(--border-dark);
}

.pricing-suit {
  font-size: 0.85rem;
  color: var(--ink-muted);
  margin: 0 0 18px;
}

.pricing-card.is-featured .pricing-suit {
  color: var(--ink-on-dark-muted);
}

.pricing-features {
  list-style: none;
  padding: 0;
  margin: 0 0 26px;
  display: grid;
  gap: 10px;
  font-size: 0.87rem;
}

.pricing-features li {
  display: flex;
  align-items: flex-start;
  gap: 9px;
}

.pricing-features svg {
  flex-shrink: 0;
  margin-top: 3px;
  color: var(--bronze);
}

.pricing-card.is-featured .pricing-features svg {
  color: var(--bronze-bright);
}

.estimator-card {
  margin-top: 24px;
  padding: 26px 26px;
  background: var(--bg-surface);
  border: 1px solid var(--border-bronze);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(290px, 0.85fr);
  gap: 28px;
  align-items: center;
}

.estimator-left {
  min-width: 0;
}

.estimator-left h3 {
  font-size: 1.75rem;
  margin-bottom: 20px;
}

.estimator-controls {
  display: grid;
  gap: 20px;
}

.est-group label {
  display: block;
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-muted);
  margin-bottom: 10px;
}

.est-pkg-pills,
.est-addons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.est-pill {
  max-width: 100%;
  padding: 9px 14px;
  font-size: 0.82rem;
  font-weight: 600;
  text-align: left;
  white-space: normal;
  border: 1px solid var(--border-strong);
  background: var(--bg-cream);
  color: var(--navy);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all 0.2s;
}

.est-pill.is-active {
  background: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
  border-color: var(--btn-primary-bg);
}

.est-addon-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: 100%;
  padding: 8px 12px;
  font-size: 0.8rem;
  font-weight: 500;
  text-align: left;
  white-space: normal;
  border: 1px solid var(--border-strong);
  background: var(--bg-cream);
  color: var(--navy);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all 0.2s;
}

.est-addon-btn small {
  font-family: var(--font-sans);
  font-variant-numeric: lining-nums tabular-nums;
  font-weight: 700;
  color: var(--taupe);
}

.est-addon-check {
  width: 17px;
  height: 17px;
  border-radius: 3px;
  border: 1px solid var(--border-strong);
  background: #fff;
  display: grid;
  place-items: center;
  color: #fff;
}

.est-addon-btn.is-checked {
  border-color: var(--bronze);
  background: rgba(184, 142, 92, 0.12);
}

.est-addon-btn.is-checked .est-addon-check {
  background: var(--bronze);
  border-color: var(--bronze);
}

.est-area-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px 12px;
  margin-bottom: 10px;
}

.est-area-head label {
  margin-bottom: 0;
}

.est-area-input-wrap {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: var(--bg-cream);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
}

.est-area-input-wrap input {
  width: 72px;
  border: none;
  background: transparent;
  font-family: var(--font-sans);
  font-variant-numeric: lining-nums tabular-nums;
  font-size: 1rem;
  font-weight: 700;
  color: var(--navy);
  text-align: right;
  outline: none;
}

.est-area-input-wrap span {
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--taupe);
}

.est-slider {
  width: 100%;
  accent-color: var(--bronze);
  cursor: pointer;
}

.est-scale {
  display: flex;
  justify-content: space-between;
  font-size: 0.74rem;
  font-variant-numeric: lining-nums tabular-nums;
  color: var(--ink-subtle);
  margin-top: 4px;
}

.estimator-result {
  min-width: 0;
  padding: 28px 24px;
  background: var(--band-dark);
  color: var(--ink-on-dark);
  border-radius: var(--radius-md);
  border-top: 2px solid var(--bronze-light);
  overflow: hidden;
}

.est-res-kicker {
  display: block;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: var(--bronze-light);
  margin-bottom: 10px;
}

.est-res-price {
  font-family: var(--font-sans);
  font-variant-numeric: lining-nums tabular-nums;
  font-size: clamp(1.3rem, 2.2vw, 1.65rem);
  font-weight: 700;
  color: #fff;
  line-height: 1.3;
  margin-bottom: 12px;
}

.est-res-note {
  font-size: 0.82rem;
  color: var(--ink-on-dark-muted);
  margin: 0 0 20px;
  line-height: 1.65;
}

.cta-band {
  position: relative;
  z-index: 1;
  background: var(--cta-band-bg);
  border-top: 1px solid var(--border);
  padding: 48px 0;
}

.cta-band__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
  flex-wrap: wrap;
}

.cta-band h2 {
  font-size: clamp(1.85rem, 3vw, 2.45rem);
  max-width: 620px;
  margin-bottom: 10px;
}

.cta-band p {
  margin: 0;
  max-width: 580px;
  color: var(--ink-muted);
}

.cta-band__actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

@media (max-width: 960px) {
  .hero {
    min-height: 82vh;
    align-items: center;
    padding: calc(var(--header-h) + 64px) 0 64px;
  }
  .hero :deep(.three-arch-canvas.is-hero) {
    opacity: 0.42;
    -webkit-mask-image: radial-gradient(circle at 65% 48%, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.35) 55%, transparent 90%);
    mask-image: radial-gradient(circle at 65% 48%, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.35) 55%, transparent 90%);
  }
  .hero__scroll-cue {
    display: none;
  }
  .estimator-card {
    grid-template-columns: 1fr;
    padding: 24px 20px;
  }
}

@media (max-width: 900px) {
  .metrics-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.home-mobile-actions {
  display: none;
}

@media (max-width: 720px) {
  .home-head-cta-desktop {
    display: none;
  }
  .home-mobile-actions {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 22px;
  }
  .home-mobile-actions .btn {
    width: 100%;
    justify-content: center;
  }
  .home-page {
    overflow-x: clip;
    max-width: 100%;
  }
  .hero__eyebrow {
    gap: 10px;
    font-size: 0.68rem;
    letter-spacing: 0.14em;
    margin-bottom: 16px;
  }
  .hero__eyebrow::before {
    width: 22px;
    flex-shrink: 0;
  }
  .hero__actions {
    flex-direction: column;
    align-items: stretch;
  }
  .hero__actions .btn {
    width: 100%;
  }
  .metrics-grid {
    gap: 18px;
  }
  .metric-item {
    min-width: 0;
    padding-left: 14px;
  }
  .metric-val {
    font-size: 1.75rem;
  }
  .manifesto-band {
    padding: 38px 0;
  }
  .manifesto-mark {
    gap: 10px;
    font-size: 0.66rem;
    letter-spacing: 0.18em;
  }
  .manifesto-mark::before,
  .manifesto-mark::after {
    width: 18px;
  }
  .pricing-card {
    padding: 24px 18px;
    min-width: 0;
  }
  .estimator-card {
    padding: 20px 16px;
    gap: 22px;
  }
  .estimator-result {
    padding: 22px 18px;
  }
  .cta-band {
    padding: 36px 0;
  }
  .cta-band__actions {
    width: 100%;
  }
  .cta-band__actions .btn {
    flex: 1 1 auto;
  }
}

@media (max-height: 760px) {
  .hero__scroll-cue {
    display: none;
  }
}
</style>
