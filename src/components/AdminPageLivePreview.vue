<template>
  <aside class="preview-shell">
    <div class="preview-toolbar">
      <div class="preview-toolbar__left">
        <span class="preview-dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="preview-url" :title="previewPath">{{ previewPath }}</span>
      </div>
      <div class="preview-toolbar__right">
        <div class="vp-switch" role="group" aria-label="Chế độ xem">
          <button
            type="button"
            class="vp-btn"
            :class="{ 'is-active': viewport === 'desktop' }"
            title="Xem dạng Desktop"
            @click="viewport = 'desktop'"
          >
            <Monitor :size="14" />
            <span>PC</span>
          </button>
          <button
            type="button"
            class="vp-btn"
            :class="{ 'is-active': viewport === 'mobile' }"
            title="Xem dạng Điện thoại"
            @click="viewport = 'mobile'"
          >
            <Smartphone :size="14" />
            <span>Mobile</span>
          </button>
        </div>
        <a
          :href="previewPath"
          target="_blank"
          rel="noopener noreferrer"
          class="vp-open"
          title="Mở trang thật ở tab mới (dữ liệu đã lưu)"
        >
          <ExternalLink :size="13" />
        </a>
      </div>
    </div>

    <div class="preview-stage" :class="{ 'is-mobile': viewport === 'mobile' }">
      <div class="pv-canvas" :class="{ 'is-mobile': viewport === 'mobile' }">
        <!-- Mini Mock Header -->
        <div class="pv-header" :class="{ 'is-dark': activePage === 'home' && firstVisibleSection === 'hero' }">
          <strong class="pv-brand">{{ settings.brandName || 'PH_47 DESIGN' }}</strong>
          <div class="pv-nav">
            <span>{{ t('navHome') }}</span>
            <span>{{ t('navProjects') }}</span>
            <span>{{ t('navProducts') }}</span>
            <span>{{ t('navBlog') }}</span>
            <span>{{ t('navAbout') }}</span>
            <span>{{ t('navContact') }}</span>
          </div>
          <span class="pv-lang-chip">{{ editLang.toUpperCase() }}</span>
        </div>

        <!-- ==================== HOME PREVIEW ==================== -->
        <template v-if="activePage === 'home'">
          <template v-for="secId in orderedSections" :key="secId">
            <!-- 1. HERO -->
            <section
              v-if="secId === 'hero' && viHome.visible.hero !== false"
              class="pv-block pv-hero"
              @click="$emit('select-section', 'hero')"
            >
              <span class="pv-jump-tag">1. Hero · Bấm để sửa</span>
              <img
                v-if="settings.heroImage"
                :src="settings.heroImage"
                alt=""
                class="pv-hero__bg"
              />
              <div class="pv-hero__scrim"></div>
              <div class="pv-hero__body">
                <div class="pv-eyebrow pv-eyebrow--gold">{{ curHome.heroEyebrow }}</div>
                <h1 class="pv-hero__title">{{ curHome.heroTitle }}</h1>
                <p class="pv-hero__sub">{{ curHome.heroSubtitle }}</p>
                <div class="pv-hero__btns">
                  <span class="pv-btn pv-btn--bronze">{{ curHome.heroPrimaryBtn || t('ctaExploreProjects') }} →</span>
                  <span v-if="curHome.heroSecondaryBtn" class="pv-btn pv-btn--ghost-light">
                    {{ curHome.heroSecondaryBtn }}
                  </span>
                </div>
                <span v-if="viHome.hero3dEnabled !== false" class="pv-3d-chip">3D CAD Wireframe: BẬT</span>
              </div>
            </section>

            <!-- 2. METRICS -->
            <section
              v-else-if="secId === 'metrics' && viHome.visible.metrics !== false"
              class="pv-block pv-metrics"
              @click="$emit('select-section', 'metrics')"
            >
              <span class="pv-jump-tag">2. Chỉ số · Bấm để sửa</span>
              <div class="pv-metrics-grid">
                <div v-for="(st, i) in curHome.stats || []" :key="i" class="pv-metric">
                  <strong>{{ st.value }}</strong>
                  <span>{{ st.label }}</span>
                </div>
              </div>
            </section>

            <!-- 3. MANIFESTO -->
            <section
              v-else-if="secId === 'manifesto' && viHome.visible.manifesto !== false"
              class="pv-block pv-manifesto"
              @click="$emit('select-section', 'manifesto')"
            >
              <span class="pv-jump-tag">3. Triết lý · Bấm để sửa</span>
              <div class="pv-eyebrow">{{ curHome.manifestoMark }}</div>
              <blockquote>{{ curHome.manifestoQuote }}</blockquote>
              <i class="pv-rule"></i>
            </section>

            <!-- 4. PROJECTS -->
            <section
              v-else-if="secId === 'projects' && viHome.visible.projects !== false"
              class="pv-block pv-sec-cream"
              @click="$emit('select-section', 'projects')"
            >
              <span class="pv-jump-tag">4. Dự án ({{ projectsLimit }} mục) · Bấm để sửa</span>
              <div class="pv-sec-head">
                <div class="pv-eyebrow">{{ curHome.projectsEyebrow }}</div>
                <h2>{{ curHome.projectsTitle }}</h2>
                <p>{{ curHome.projectsDesc }}</p>
              </div>
              <div class="pv-grid-2">
                <div v-for="prj in previewProjects" :key="prj.id" class="pv-card">
                  <div class="pv-card__img">
                    <img :src="prj.coverImage" :alt="prj.title" />
                    <span class="pv-badge">{{ prj.categoryName }}</span>
                  </div>
                  <div class="pv-card__body">
                    <strong>{{ pick(prj, 'title') }}</strong>
                    <span>{{ prj.area }} {{ prj.location ? `· ${prj.location}` : '' }}</span>
                  </div>
                </div>
              </div>
            </section>

            <!-- 5. PRODUCTS -->
            <section
              v-else-if="secId === 'products' && viHome.visible.products !== false"
              class="pv-block pv-sec-greige"
              @click="$emit('select-section', 'products')"
            >
              <span class="pv-jump-tag">5. Sản phẩm ({{ productsLimit }} mục) · Bấm để sửa</span>
              <div class="pv-sec-head">
                <div class="pv-eyebrow">{{ curHome.productsEyebrow }}</div>
                <h2>{{ curHome.productsTitle }}</h2>
                <p>{{ curHome.productsDesc }}</p>
              </div>
              <div class="pv-grid-3">
                <div v-for="prd in previewProducts" :key="prd.id" class="pv-card">
                  <div class="pv-card__img pv-card__img--sq">
                    <img :src="prd.coverImage" :alt="prd.name" />
                  </div>
                  <div class="pv-card__body">
                    <strong>{{ pick(prd, 'name') }}</strong>
                    <span class="pv-price">{{ formatPriceVnd(prd.price, prd.priceText, editLang) }}</span>
                  </div>
                </div>
              </div>
            </section>

            <!-- 6. PROCESS -->
            <section
              v-else-if="secId === 'process' && viHome.visible.process !== false"
              class="pv-block pv-sec-dark"
              @click="$emit('select-section', 'process')"
            >
              <span class="pv-jump-tag">6. Quy trình · Bấm để sửa</span>
              <div class="pv-sec-head pv-sec-head--dark">
                <div class="pv-eyebrow pv-eyebrow--gold">{{ curHome.processEyebrow }}</div>
                <h2>{{ curHome.processTitle }}</h2>
                <p>{{ curHome.processDesc }}</p>
                <div style="display: flex; gap: 6px; align-items: center; margin-top: 8px; flex-wrap: wrap">
                  <span class="pv-btn pv-btn--bronze">{{ curHome.processCta || t('ctaConsult') }} →</span>
                  <span v-if="viHome.process3dEnabled !== false" class="pv-3d-chip">3D Nền tối: BẬT</span>
                </div>
              </div>
              <div class="pv-grid-2">
                <div v-for="(step, i) in curHome.processSteps || []" :key="i" class="pv-step-card">
                  <span class="pv-step-num">{{ step.num }}</span>
                  <strong>{{ step.title }}</strong>
                  <p>{{ step.desc }}</p>
                </div>
              </div>
            </section>

            <!-- 7. PRICING -->
            <section
              v-else-if="secId === 'pricing' && viHome.visible.pricing !== false && previewPackages.length"
              class="pv-block pv-sec-greige"
              @click="$emit('select-section', 'pricing')"
            >
              <span class="pv-jump-tag">7. Bảng giá &amp; Khái toán · Bấm để sửa</span>
              <div class="pv-sec-head">
                <div class="pv-eyebrow">{{ curHome.pricingEyebrow }}</div>
                <h2>{{ curHome.pricingTitle }}</h2>
                <p>{{ curHome.pricingDesc }}</p>
              </div>
              <div :class="previewPackages.length === 2 ? 'pv-grid-2' : 'pv-grid-3'">
                <div
                  v-for="pkg in previewPackages"
                  :key="pkg.id"
                  class="pv-pkg"
                  :class="{ 'is-featured': pkg.recommended }"
                >
                  <span class="pv-pkg__code">{{ pkg.code }}</span>
                  <strong>{{ pkg.name }}</strong>
                  <div class="pv-pkg__rate">{{ pkg.priceLabel }}</div>
                  <small>{{ pkg.suitableFor }}</small>
                </div>
              </div>
              <div v-if="pricingCfg.estimatorEnabled !== false" class="pv-est-box">
                <div class="pv-eyebrow">{{ curHome.estimatorEyebrow }}</div>
                <strong>{{ curHome.estimatorTitle }}</strong>
                <div class="pv-est-meta">
                  <span>{{ pricingCfg.minArea }} – {{ pricingCfg.maxArea }} {{ pricingCfg.unit }} (mặc định {{ pricingCfg.defaultArea }} {{ pricingCfg.unit }})</span>
                </div>
                <div v-if="previewAddons.length" class="pv-opt-chips" style="margin-top: 6px">
                  <span v-for="ad in previewAddons" :key="ad.id" class="pv-opt-chip">
                    + {{ ad.label }} (+{{ formatMoney(ad.rateAdd) }}/{{ pricingCfg.unit }})
                  </span>
                </div>
                <div v-if="sampleEstimateText" class="pv-est-sample">
                  {{ pricingCfg.defaultArea }} {{ pricingCfg.unit }} ≈ <strong>{{ sampleEstimateText }}</strong>
                </div>
                <small>{{ curHome.estimatorNote }}</small>
              </div>
            </section>

            <!-- 8. BLOG -->
            <section
              v-else-if="secId === 'blog' && viHome.visible.blog !== false"
              class="pv-block pv-sec-cream"
              @click="$emit('select-section', 'blog')"
            >
              <span class="pv-jump-tag">8. Blog · Bấm để sửa</span>
              <div class="pv-sec-head">
                <div class="pv-eyebrow">{{ curHome.blogEyebrow }}</div>
                <h2>{{ curHome.blogTitle }}</h2>
                <p>{{ curHome.blogDesc }}</p>
              </div>
              <div class="pv-grid-3">
                <div v-for="post in previewPosts" :key="post.ID" class="pv-card">
                  <div class="pv-card__img">
                    <img :src="post.Featured_Image" :alt="post.Title" />
                  </div>
                  <div class="pv-card__body">
                    <strong>{{ pick(post, 'Title') }}</strong>
                  </div>
                </div>
              </div>
            </section>

            <!-- 9. CTA -->
            <section
              v-else-if="secId === 'cta' && viHome.visible.cta !== false"
              class="pv-block pv-cta"
              @click="$emit('select-section', 'cta')"
            >
              <span class="pv-jump-tag">9. CTA cuối trang · Bấm để sửa</span>
              <div class="pv-eyebrow">{{ curHome.ctaEyebrow }}</div>
              <h2>{{ curHome.ctaTitle }}</h2>
              <p>{{ curHome.ctaDesc }}</p>
              <div class="pv-hero__btns" style="margin-top: 10px">
                <span class="pv-btn pv-btn--navy">{{ curHome.ctaBtn || t('ctaConsult') }} →</span>
                <span class="pv-btn pv-btn--outline">{{ settings.hotline }}</span>
              </div>
            </section>
          </template>

          <div v-if="hiddenSectionNames.length" class="pv-hidden-note">
            Đang ẩn: {{ hiddenSectionNames.join(', ') }}
          </div>
        </template>

        <!-- ==================== ABOUT PREVIEW ==================== -->
        <template v-else-if="activePage === 'about'">
          <section class="pv-banner">
            <div class="pv-crumb">{{ t('navHome') }} › {{ t('navAbout') }}</div>
            <div class="pv-eyebrow">{{ curAbout.eyebrow }}</div>
            <h1>{{ curAbout.title }}</h1>
            <p>{{ curAbout.subtitle }}</p>
          </section>

          <section class="pv-sec-cream">
            <div class="pv-about-grid">
              <div class="pv-about-img">
                <img :src="viAbout.image || '/images/project-neoclassical-villa.webp'" :alt="curAbout.title" />
              </div>
              <div class="pv-about-copy">
                <div class="pv-eyebrow">{{ curAbout.storyEyebrow }}</div>
                <h2>{{ curAbout.storyTitle }}</h2>
                <div class="pv-prose" v-html="safeAboutStory"></div>
                <ul v-if="(curAbout.values || []).length" class="pv-values">
                  <li v-for="(val, i) in curAbout.values" :key="i">{{ val }}</li>
                </ul>
              </div>
            </div>
          </section>

          <section v-if="viAbout.showEntitySection !== false" class="pv-sec-greige">
            <div class="pv-eyebrow">{{ t('contactDirectEyebrow') }}</div>
            <div class="pv-grid-3" style="margin-top: 8px">
              <div class="pv-mini-info">
                <strong>{{ t('mapTitle') }}</strong>
                <span>{{ settings.address }}</span>
              </div>
              <div class="pv-mini-info">
                <strong>Hotline &amp; Email</strong>
                <span>{{ settings.hotline }} · {{ settings.email }}</span>
              </div>
              <div class="pv-mini-info">
                <strong>Studio Hours</strong>
                <span>{{ settings.workingHours }}</span>
              </div>
            </div>
          </section>
        </template>

        <!-- ==================== PROJECTS / PRODUCTS / BLOG / CONTACT PREVIEW ==================== -->
        <template v-else>
          <section class="pv-banner">
            <div class="pv-crumb">{{ t('navHome') }} › {{ simplePageCrumb }}</div>
            <div class="pv-eyebrow">{{ curSimplePage.eyebrow }}</div>
            <h1>{{ curSimplePage.title }}</h1>
            <p>{{ curSimplePage.subtitle }}</p>
          </section>

          <!-- Projects listing preview -->
          <section v-if="activePage === 'projectsPage'" class="pv-sec-cream">
            <div class="pv-pills">
              <span class="pv-pill is-active">{{ t('allLabel') }}</span>
              <span v-for="c in store.projectCategories.slice(0, 4)" :key="c.id" class="pv-pill">{{ c.name }}</span>
            </div>
            <div class="pv-grid-2">
              <div v-for="prj in store.projects.slice(0, 4)" :key="prj.id" class="pv-card">
                <div class="pv-card__img">
                  <img :src="prj.coverImage" :alt="prj.title" />
                </div>
                <div class="pv-card__body">
                  <strong>{{ pick(prj, 'title') }}</strong>
                </div>
              </div>
            </div>
          </section>

          <!-- Products listing preview -->
          <section v-else-if="activePage === 'productsPage'" class="pv-sec-cream">
            <div class="pv-pills">
              <span class="pv-pill is-active">{{ t('allLabel') }}</span>
              <span v-for="c in store.productCategories.slice(0, 4)" :key="c.id" class="pv-pill">{{ c.name }}</span>
            </div>
            <div class="pv-grid-3">
              <div v-for="prd in store.products.slice(0, 6)" :key="prd.id" class="pv-card">
                <div class="pv-card__img pv-card__img--sq">
                  <img :src="prd.coverImage" :alt="prd.name" />
                </div>
                <div class="pv-card__body">
                  <strong>{{ pick(prd, 'name') }}</strong>
                  <span class="pv-price">{{ formatPriceVnd(prd.price, prd.priceText, editLang) }}</span>
                </div>
              </div>
            </div>
          </section>

          <!-- Blog listing preview -->
          <section v-else-if="activePage === 'blogPage'" class="pv-sec-cream">
            <div class="pv-pills">
              <span class="pv-pill is-active">{{ t('allLabel') }}</span>
              <span v-for="c in store.blogCategories" :key="c.ID" class="pv-pill">{{ c.Name }}</span>
            </div>
            <div class="pv-grid-3">
              <div v-for="post in store.blogPosts.slice(0, 3)" :key="post.ID" class="pv-card">
                <div class="pv-card__img">
                  <img :src="post.Featured_Image" :alt="post.Title" />
                </div>
                <div class="pv-card__body">
                  <strong>{{ pick(post, 'Title') }}</strong>
                </div>
              </div>
            </div>
          </section>

          <!-- Contact page preview -->
          <section v-else-if="activePage === 'contactPage'" class="pv-sec-cream">
            <div class="pv-contact-grid">
              <div class="pv-mini-info">
                <strong>{{ t('contactTalkTitle') }} {{ settings.brandName }}</strong>
                <span>Hotline: {{ settings.hotline }}</span>
                <span>Email: {{ settings.email }}</span>
                <span>{{ settings.address }}</span>
              </div>
              <div class="pv-contact-form">
                <strong>{{ t('contactFormTitle') }}</strong>
                <div class="pv-fake-input">{{ t('fieldName') }}</div>
                <div class="pv-fake-input">{{ t('fieldPhone') }}</div>
                <div class="pv-fake-select-lbl">{{ t('fieldService') }}:</div>
                <div class="pv-opt-chips">
                  <span
                    v-for="(opt, idx) in curSimplePage.serviceOptions || []"
                    :key="idx"
                    class="pv-opt-chip"
                  >
                    {{ opt }}
                  </span>
                </div>
                <span class="pv-btn pv-btn--navy" style="margin-top: 8px; display: inline-block">
                  {{ t('btnSend') }}
                </span>
              </div>
            </div>
          </section>

          <!-- Google SERP Snippet Preview -->
          <section class="pv-serp-wrap">
            <span class="pv-serp-kicker">Xem trước kết quả Google Search ({{ editLang.toUpperCase() }})</span>
            <div class="pv-serp-box">
              <div class="pv-serp-url">{{ previewOrigin }}{{ previewPath }}</div>
              <div class="pv-serp-title">{{ curSimplePage.seoTitle || curSimplePage.title }}</div>
              <div class="pv-serp-desc">{{ curSimplePage.seoDescription || curSimplePage.subtitle }}</div>
            </div>
          </section>
        </template>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Monitor, Smartphone, ExternalLink } from 'lucide-vue-next'
import { useSiteStore } from '../services/cmsService.js'
import {
  DEFAULT_HOME_SECTION_ORDER,
  localizePath,
  pickLocalized,
  tUi,
  getResolvedPricingConfig,
} from '../../shared/i18n.js'
import { formatPriceVnd, sanitizeBlogHtml } from '../../shared/blogSeo.js'

const props = defineProps({
  settings: { type: Object, required: true },
  editLang: { type: String, default: 'vi' },
  activePage: { type: String, default: 'home' },
  viHome: { type: Object, required: true },
  curHome: { type: Object, required: true },
  viAbout: { type: Object, required: true },
  curAbout: { type: Object, required: true },
  curSimplePage: { type: Object, required: true },
})

defineEmits(['select-section'])

const store = useSiteStore()
const viewport = ref('desktop')

const PAGE_BASE_PATHS = {
  home: '/',
  about: '/gioi-thieu',
  projectsPage: '/du-an',
  productsPage: '/san-pham',
  blogPage: '/blog',
  contactPage: '/lien-he',
}

const SECTION_LABELS = {
  hero: 'Hero',
  metrics: 'Chỉ số',
  manifesto: 'Triết lý',
  projects: 'Dự án',
  products: 'Sản phẩm',
  process: 'Quy trình',
  pricing: 'Bảng giá',
  blog: 'Blog',
  cta: 'CTA cuối',
}

const previewPath = computed(() =>
  localizePath(PAGE_BASE_PATHS[props.activePage] || '/', props.editLang),
)

const previewOrigin = computed(() => {
  if (props.settings?.siteOrigin) return props.settings.siteOrigin.replace(/\/+$/, '')
  if (typeof window !== 'undefined' && window.location?.origin) return window.location.origin
  return 'https://ph47design.vn'
})

function t(key) {
  return tUi(props.editLang, key)
}

function pick(entity, key) {
  return pickLocalized(entity, key, props.editLang)
}

const orderedSections = computed(() => {
  const custom = Array.isArray(props.viHome?.sectionOrder) ? props.viHome.sectionOrder : []
  const valid = custom.filter((id) => DEFAULT_HOME_SECTION_ORDER.includes(id))
  for (const id of DEFAULT_HOME_SECTION_ORDER) {
    if (!valid.includes(id)) valid.push(id)
  }
  return valid
})

const firstVisibleSection = computed(
  () => orderedSections.value.find((id) => props.viHome?.visible?.[id] !== false) || 'hero',
)

const hiddenSectionNames = computed(() =>
  orderedSections.value
    .filter((id) => props.viHome?.visible?.[id] === false)
    .map((id) => SECTION_LABELS[id] || id),
)

const projectsLimit = computed(() =>
  Number(props.viHome?.projectsLimit) > 0 ? Number(props.viHome.projectsLimit) : 6,
)
const productsLimit = computed(() =>
  Number(props.viHome?.productsLimit) > 0 ? Number(props.viHome.productsLimit) : 6,
)

const previewProjects = computed(() =>
  store.projects
    .filter((p) => p.status !== 'draft' && p.status !== 'hidden')
    .slice(0, Math.min(4, projectsLimit.value)),
)

const previewProducts = computed(() =>
  store.products
    .filter((p) => p.status !== 'draft' && p.status !== 'hidden')
    .slice(0, Math.min(3, productsLimit.value)),
)

const previewPosts = computed(() =>
  store.blogPosts.filter((p) => p.Status === 'published').slice(0, 3),
)

const pricingCfg = computed(() => getResolvedPricingConfig(props.settings))

const previewPackages = computed(() =>
  (pricingCfg.value.packages || []).map((pkg, idx) => {
    const tr = props.editLang !== 'vi' ? pkg.translations?.[props.editLang] : null
    return {
      ...pkg,
      code: pkg.code || String(idx + 1).padStart(2, '0'),
      name: (tr?.name && String(tr.name).trim()) || pkg.name,
      priceLabel: (tr?.priceLabel && String(tr.priceLabel).trim()) || pkg.priceLabel,
      suitableFor: (tr?.suitableFor && String(tr.suitableFor).trim()) || pkg.suitableFor,
    }
  }),
)

const previewAddons = computed(() =>
  (pricingCfg.value.addons || [])
    .filter((a) => a && a.enabled !== false)
    .map((a) => {
      const tr = props.editLang !== 'vi' ? a.translations?.[props.editLang] : null
      return {
        ...a,
        label: (tr?.label && String(tr.label).trim()) || a.label,
        rateAdd: Number(a.rateAdd) || 0,
      }
    }),
)

function formatMoney(v) {
  return `${Math.round(Number(v) || 0).toLocaleString('vi-VN')} ${pricingCfg.value.currencySuffix || '₫'}`
}

const sampleEstimateText = computed(() => {
  const pkg = previewPackages.value.find((p) => p.recommended) || previewPackages.value[0]
  if (!pkg) return ''
  const area = Number(pricingCfg.value.defaultArea) || 200
  const minV = area * (Number(pkg.minRate) || 0)
  const maxV = area * (Number(pkg.maxRate) || Number(pkg.minRate) || 0)
  return minV === maxV ? formatMoney(minV) : `${formatMoney(minV)} – ${formatMoney(maxV)}`
})

const safeAboutStory = computed(() => sanitizeBlogHtml(props.curAbout?.storyHtml || ''))

const simplePageCrumb = computed(() => {
  if (props.activePage === 'projectsPage') return t('navProjects')
  if (props.activePage === 'productsPage') return t('navProducts')
  if (props.activePage === 'blogPage') return t('navBlog')
  return t('navContact')
})
</script>

<style scoped>
.preview-shell {
  position: sticky;
  top: 76px;
  display: flex;
  flex-direction: column;
  height: calc(100vh - 96px);
  min-height: 540px;
  background: #e6dfd4;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}

.preview-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 12px;
  background: var(--navy-deep);
  color: var(--ink-on-dark);
  border-bottom: 1px solid rgba(212, 176, 130, 0.28);
  flex-shrink: 0;
}

.preview-toolbar__left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.preview-dots {
  display: inline-flex;
  gap: 4px;
}

.preview-dots i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(244, 240, 232, 0.32);
}

.preview-dots i:first-child {
  background: #d4b082;
}

.preview-url {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.72rem;
  color: rgba(244, 240, 232, 0.85);
  background: rgba(255, 255, 255, 0.08);
  padding: 3px 9px;
  border-radius: 999px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.preview-toolbar__right {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.vp-switch {
  display: inline-flex;
  background: rgba(255, 255, 255, 0.08);
  padding: 2px;
  border-radius: 5px;
}

.vp-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: rgba(244, 240, 232, 0.72);
  font-size: 0.7rem;
  font-weight: 600;
  cursor: pointer;
}

.vp-btn.is-active {
  background: var(--bronze);
  color: #fff;
}

.vp-open {
  width: 26px;
  height: 26px;
  border-radius: 4px;
  border: 1px solid rgba(244, 240, 232, 0.22);
  color: var(--bronze-light);
  display: grid;
  place-items: center;
}

.preview-stage {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
}

.preview-stage.is-mobile {
  display: flex;
  justify-content: center;
  padding: 14px 10px;
}

.pv-canvas {
  width: 100%;
  background: #f4f0e8;
  color: #1b2027;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid rgba(20, 32, 48, 0.14);
  box-shadow: 0 8px 24px rgba(13, 22, 34, 0.12);
  font-size: 12px;
  line-height: 1.5;
}

.pv-canvas.is-mobile {
  width: 340px;
  max-width: 100%;
  border-radius: 18px;
  border: 5px solid #142030;
  height: fit-content;
}

/* Mock Header */
.pv-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 14px;
  background: rgba(244, 240, 232, 0.96);
  border-bottom: 1px solid rgba(184, 142, 92, 0.25);
}

.pv-header.is-dark {
  background: #0d1622;
  color: #f4f0e8;
  border-bottom-color: rgba(212, 176, 130, 0.2);
}

.pv-brand {
  font-size: 0.72rem;
  letter-spacing: 0.1em;
}

.pv-nav {
  display: flex;
  gap: 8px;
  font-size: 0.6rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  opacity: 0.85;
}

.pv-canvas.is-mobile .pv-nav {
  display: none;
}

.pv-lang-chip {
  font-size: 0.6rem;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 3px;
  border: 1px solid var(--bronze);
  color: var(--bronze-light);
}

.pv-header:not(.is-dark) .pv-lang-chip {
  color: var(--navy);
}

/* Interactive Preview Blocks */
.pv-block {
  position: relative;
  cursor: pointer;
  transition: outline 0.15s ease;
}

.pv-block:hover {
  outline: 2px solid var(--bronze);
  outline-offset: -2px;
}

.pv-jump-tag {
  position: absolute;
  top: 6px;
  right: 6px;
  z-index: 5;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(13, 22, 34, 0.85);
  color: #e5c99f;
  font-size: 0.6rem;
  font-weight: 600;
  opacity: 0;
  transition: opacity 0.15s ease;
  pointer-events: none;
}

.pv-block:hover .pv-jump-tag {
  opacity: 1;
}

/* Hero */
.pv-hero {
  position: relative;
  min-height: 215px;
  background: #0d1622;
  color: #f4f0e8;
  display: flex;
  align-items: flex-end;
  overflow: hidden;
}

.pv-hero__bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.48;
}

.pv-hero__scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(100deg, rgba(10, 17, 27, 0.94) 0%, rgba(14, 23, 36, 0.72) 60%, rgba(16, 26, 40, 0.35) 100%);
}

.pv-hero__body {
  position: relative;
  z-index: 2;
  padding: 22px 16px 18px;
  max-width: 86%;
}

.pv-canvas.is-mobile .pv-hero__body {
  max-width: 100%;
}

.pv-eyebrow {
  font-size: 0.56rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #8c6b48;
  margin-bottom: 5px;
}

.pv-eyebrow--gold {
  color: #e5c99f;
}

.pv-hero__title {
  font-family: var(--font-display);
  font-size: 1.25rem;
  line-height: 1.18;
  color: #f4f0e8;
  margin: 0 0 7px;
}

.pv-hero__sub {
  font-size: 0.68rem;
  color: rgba(244, 240, 232, 0.82);
  margin: 0 0 11px;
}

.pv-hero__btns {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.pv-btn {
  display: inline-block;
  padding: 5px 10px;
  font-size: 0.62rem;
  font-weight: 600;
  border-radius: 3px;
}

.pv-btn--bronze {
  background: linear-gradient(135deg, #b88e5c, #d4b082);
  color: #0d1622;
}

.pv-btn--navy {
  background: #142030;
  color: #f4f0e8;
}

.pv-btn--outline {
  border: 1px solid rgba(20, 32, 48, 0.35);
  color: #142030;
}

.pv-btn--ghost-light {
  border: 1px solid rgba(244, 240, 232, 0.35);
  color: #f4f0e8;
}

.pv-3d-chip {
  display: inline-block;
  margin-top: 8px;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(212, 176, 130, 0.18);
  border: 1px solid rgba(212, 176, 130, 0.45);
  color: #e5c99f;
  font-size: 0.56rem;
  font-weight: 600;
}

/* Metrics */
.pv-metrics {
  padding: 14px 16px;
  background: #faf7f2;
  border-bottom: 1px solid rgba(20, 32, 48, 0.1);
}

.pv-metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.pv-canvas.is-mobile .pv-metrics-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.pv-metric {
  border-left: 1.5px solid #b88e5c;
  padding-left: 8px;
}

.pv-metric strong {
  display: block;
  font-size: 0.95rem;
  color: #142030;
  font-variant-numeric: lining-nums tabular-nums;
}

.pv-metric span {
  font-size: 0.58rem;
  color: #5b6370;
}

/* Manifesto */
.pv-manifesto {
  padding: 18px 20px;
  text-align: center;
  background: #f4f0e8;
}

.pv-manifesto blockquote {
  margin: 4px 0 8px;
  font-family: var(--font-display);
  font-size: 0.85rem;
  color: #142030;
  line-height: 1.45;
}

.pv-rule {
  display: inline-block;
  width: 36px;
  height: 1px;
  background: #b88e5c;
}

/* Generic Sections */
.pv-sec-cream {
  padding: 18px 16px;
  background: #f4f0e8;
}

.pv-sec-greige {
  padding: 18px 16px;
  background: #eae4da;
  border-top: 1px solid rgba(20, 32, 48, 0.08);
  border-bottom: 1px solid rgba(20, 32, 48, 0.08);
}

.pv-sec-dark {
  padding: 18px 16px;
  background: #142030;
  color: #f4f0e8;
}

.pv-sec-head {
  margin-bottom: 12px;
}

.pv-sec-head h2 {
  font-family: var(--font-display);
  font-size: 1rem;
  margin: 0 0 4px;
  color: #142030;
}

.pv-sec-head p {
  font-size: 0.66rem;
  color: #555e6a;
  margin: 0;
}

.pv-sec-head--dark h2 {
  color: #f4f0e8;
}

.pv-sec-head--dark p {
  color: rgba(244, 240, 232, 0.78);
}

.pv-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.pv-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.pv-canvas.is-mobile .pv-grid-2,
.pv-canvas.is-mobile .pv-grid-3,
.pv-canvas.is-mobile .pv-about-grid,
.pv-canvas.is-mobile .pv-contact-grid {
  grid-template-columns: 1fr;
}

.pv-card {
  background: #faf7f2;
  border: 1px solid rgba(20, 32, 48, 0.1);
  border-radius: 4px;
  overflow: hidden;
}

.pv-card__img {
  position: relative;
  aspect-ratio: 16 / 10;
  background: #dcd4c8;
  overflow: hidden;
}

.pv-card__img--sq {
  aspect-ratio: 4 / 3;
}

.pv-card__img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.pv-badge {
  position: absolute;
  left: 5px;
  bottom: 5px;
  padding: 1px 5px;
  background: rgba(13, 22, 34, 0.8);
  color: #f4f0e8;
  font-size: 0.52rem;
  border-radius: 2px;
}

.pv-card__body {
  padding: 7px 8px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.pv-card__body strong {
  font-size: 0.66rem;
  color: #142030;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.pv-card__body span {
  font-size: 0.58rem;
  color: #6b7280;
}

.pv-price {
  color: #8c6b48 !important;
  font-weight: 700;
  font-variant-numeric: lining-nums tabular-nums;
}

/* Process steps */
.pv-step-card {
  padding: 10px;
  background: rgba(13, 22, 34, 0.72);
  border: 1px solid rgba(212, 176, 130, 0.25);
  border-top: 2px solid #d4b082;
  border-radius: 3px;
}

.pv-step-num {
  display: block;
  font-size: 0.78rem;
  font-weight: 700;
  color: #d4b082;
}

.pv-step-card strong {
  display: block;
  font-size: 0.68rem;
  margin: 2px 0;
}

.pv-step-card p {
  margin: 0;
  font-size: 0.58rem;
  color: rgba(244, 240, 232, 0.75);
}

/* Pricing */
.pv-pkg {
  padding: 10px;
  background: #faf7f2;
  border: 1px solid rgba(20, 32, 48, 0.12);
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.pv-pkg.is-featured {
  background: #142030;
  color: #f4f0e8;
  border-top: 2px solid #d4b082;
}

.pv-pkg__code {
  font-size: 0.58rem;
  font-weight: 700;
  color: #b88e5c;
}

.pv-pkg strong {
  font-size: 0.7rem;
}

.pv-pkg__rate {
  font-size: 0.66rem;
  font-weight: 700;
  color: #8c6b48;
  font-variant-numeric: lining-nums tabular-nums;
}

.pv-pkg.is-featured .pv-pkg__rate {
  color: #e5c99f;
}

.pv-pkg small {
  font-size: 0.56rem;
  opacity: 0.78;
}

.pv-est-box {
  margin-top: 10px;
  padding: 10px 12px;
  background: #faf7f2;
  border: 1px solid rgba(184, 142, 92, 0.5);
  border-radius: 4px;
}

.pv-est-box strong {
  display: block;
  font-size: 0.74rem;
  color: #142030;
}

.pv-est-box small {
  font-size: 0.6rem;
  color: #5b6370;
}

.pv-est-meta {
  font-size: 0.6rem;
  color: #6b7280;
  margin-top: 2px;
}

.pv-est-sample {
  margin: 7px 0 4px;
  padding: 6px 9px;
  background: #142030;
  color: #f4f0e8;
  border-radius: 3px;
  font-size: 0.66rem;
  font-variant-numeric: lining-nums tabular-nums;
}

.pv-est-sample strong {
  display: inline;
  color: #e5c99f;
}

/* CTA */
.pv-cta {
  padding: 18px 16px;
  background: #eae4da;
  border-top: 1px solid rgba(20, 32, 48, 0.1);
}

.pv-cta h2 {
  font-family: var(--font-display);
  font-size: 0.96rem;
  margin: 0 0 4px;
  color: #142030;
}

.pv-cta p {
  margin: 0;
  font-size: 0.66rem;
  color: #555e6a;
}

.pv-hidden-note {
  padding: 8px 12px;
  background: #fff7ed;
  border-top: 1px dashed #b88e5c;
  color: #7c5630;
  font-size: 0.68rem;
  text-align: center;
}

/* Subpages Banner */
.pv-banner {
  padding: 18px 16px;
  background: linear-gradient(180deg, #eae4da 0%, #f4f0e8 100%);
  border-bottom: 1px solid rgba(20, 32, 48, 0.1);
}

.pv-crumb {
  font-size: 0.58rem;
  color: #6b7280;
  margin-bottom: 6px;
}

.pv-banner h1 {
  font-family: var(--font-display);
  font-size: 1.15rem;
  margin: 0 0 5px;
  color: #142030;
}

.pv-banner p {
  margin: 0;
  font-size: 0.68rem;
  color: #555e6a;
}

/* About */
.pv-about-grid {
  display: grid;
  grid-template-columns: 0.9fr 1.1fr;
  gap: 14px;
  align-items: start;
}

.pv-about-img img {
  width: 100%;
  border-radius: 5px;
  border: 1px solid rgba(20, 32, 48, 0.12);
}

.pv-about-copy h2 {
  font-family: var(--font-display);
  font-size: 0.92rem;
  margin: 0 0 6px;
  color: #142030;
}

.pv-prose :deep(p) {
  margin: 0 0 6px;
  font-size: 0.66rem;
  color: #3f4752;
}

.pv-values {
  margin: 8px 0 0;
  padding-left: 14px;
  display: grid;
  gap: 4px;
  font-size: 0.64rem;
  color: #2f3742;
}

.pv-mini-info {
  padding: 10px;
  background: #faf7f2;
  border: 1px solid rgba(20, 32, 48, 0.1);
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.pv-mini-info strong {
  font-size: 0.68rem;
  color: #142030;
}

.pv-mini-info span {
  font-size: 0.6rem;
  color: #555e6a;
}

/* Pills & Contact */
.pv-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-bottom: 10px;
}

.pv-pill {
  padding: 3px 8px;
  border-radius: 999px;
  border: 1px solid rgba(20, 32, 48, 0.2);
  font-size: 0.58rem;
  color: #142030;
}

.pv-pill.is-active {
  background: #142030;
  color: #f4f0e8;
  border-color: #142030;
}

.pv-contact-grid {
  display: grid;
  grid-template-columns: 0.85fr 1.15fr;
  gap: 10px;
}

.pv-contact-form {
  padding: 10px;
  background: #faf7f2;
  border: 1px solid rgba(20, 32, 48, 0.14);
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.pv-contact-form strong {
  font-size: 0.72rem;
  color: #142030;
}

.pv-fake-input {
  padding: 5px 8px;
  background: #fff;
  border: 1px solid rgba(20, 32, 48, 0.16);
  border-radius: 3px;
  font-size: 0.6rem;
  color: #8a929e;
}

.pv-fake-select-lbl {
  font-size: 0.6rem;
  font-weight: 600;
  color: #142030;
}

.pv-opt-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.pv-opt-chip {
  padding: 2px 6px;
  background: #eae4da;
  border-radius: 3px;
  font-size: 0.56rem;
  color: #142030;
}

/* SERP */
.pv-serp-wrap {
  padding: 12px 16px 16px;
  background: #fff;
  border-top: 1px solid rgba(20, 32, 48, 0.1);
}

.pv-serp-kicker {
  display: block;
  font-size: 0.6rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #8c6b48;
  margin-bottom: 6px;
}

.pv-serp-box {
  padding: 10px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  background: #fff;
}

.pv-serp-url {
  font-size: 0.62rem;
  color: #202124;
  margin-bottom: 2px;
}

.pv-serp-title {
  font-size: 0.82rem;
  color: #1a0dab;
  font-weight: 600;
  margin-bottom: 3px;
}

.pv-serp-desc {
  font-size: 0.66rem;
  color: #4d5156;
  line-height: 1.45;
}

@media (max-width: 1279px) {
  .preview-shell {
    position: static;
    height: auto;
    max-height: 680px;
  }
}
</style>
