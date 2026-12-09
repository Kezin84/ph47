<template>
  <div v-if="product">
    <section class="product-top">
      <div class="container">
        <nav class="breadcrumb breadcrumb--detail" aria-label="Breadcrumb">
          <RouterLink :to="lp('/')">{{ t('navHome') }}</RouterLink>
          <span class="sep">›</span>
          <RouterLink :to="lp('/san-pham')">{{ t('navProducts') }}</RouterLink>
          <template v-if="product.categorySlug">
            <span class="sep">›</span>
            <RouterLink :to="lp(`/san-pham/danh-muc/${product.categorySlug}`)">{{ product.categoryName }}</RouterLink>
          </template>
          <span class="sep breadcrumb__current-sep">›</span>
          <span class="breadcrumb__current">{{ field(product, 'name') }}</span>
        </nav>

        <div class="product-hero-grid">
          <div>
            <div class="product-stage" @click="openLightbox(activeImgIdx)">
              <img
                :src="galleryImages[activeImgIdx]?.url"
                :alt="galleryImages[activeImgIdx]?.alt || field(product, 'name')"
                loading="eager"
                fetchpriority="high"
              />
              <span class="zoom-hint"><Maximize2 :size="15" /> {{ t('zoomHint') }}</span>
            </div>

            <div v-if="galleryImages.length > 1" class="product-thumbs">
              <button
                v-for="(img, i) in galleryImages"
                :key="i"
                type="button"
                class="thumb-btn"
                :class="{ 'is-active': i === activeImgIdx }"
                @click="activeImgIdx = i"
              >
                <img :src="img.url" :alt="img.alt || field(product, 'name')" loading="lazy" />
              </button>
            </div>
          </div>

          <div class="product-info">
            <div class="product-badges">
              <span class="badge badge--muted">{{ product.categoryName }}</span>
              <span v-if="product.sku" class="sku-text">SKU: {{ product.sku }}</span>
            </div>

            <h1>{{ field(product, 'name') }}</h1>
            <div class="product-price">{{ formatPriceVnd(product.price, product.priceText, lang) }}</div>
            <p class="product-summary">{{ field(product, 'summary') }}</p>

            <dl class="specs-list">
              <div v-if="product.dimensions">
                <dt>{{ t('specDimensions') }}</dt>
                <dd>{{ product.dimensions }}</dd>
              </div>
              <div v-if="product.material">
                <dt>{{ t('specMaterial') }}</dt>
                <dd>{{ field(product, 'material') }}</dd>
              </div>
              <div v-if="product.colorTone">
                <dt>{{ t('specColorTone') }}</dt>
                <dd>{{ product.colorTone }}</dd>
              </div>
              <div v-if="product.warranty">
                <dt>{{ t('specWarranty') }}</dt>
                <dd>{{ product.warranty }}</dd>
              </div>
            </dl>

            <div class="product-ctas">
              <button
                type="button"
                class="btn btn--primary"
                style="flex: 1"
                @click="openConsultation(`${t('ctaQuote')}: ${field(product, 'name')} (${product.sku || ''})`)"
              >
                {{ t('ctaQuote') }}
              </button>
              <a
                v-if="store.settings.zaloUrl"
                :href="store.settings.zaloUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn--bronze"
              >
                {{ t('chatZalo') }}
              </a>
              <a :href="`tel:${store.settings.hotlineRaw || '0702777857'}`" class="btn btn--outline">
                <Phone :size="16" /> {{ store.settings.hotline }}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="product-desc-box">
          <h2>{{ t('productDetailHeading') }}</h2>
          <div class="prose" v-html="safeDescriptionHtml"></div>
        </div>

        <div v-if="relatedProducts.length" class="related-block">
          <div class="section-head">
            <div>
              <span class="eyebrow">{{ t('similarEyebrow') }}</span>
              <h2 class="section-title">{{ t('relatedProducts') }}</h2>
            </div>
            <RouterLink :to="lp('/san-pham')" class="btn btn--outline">{{ t('ctaAllProducts') }}</RouterLink>
          </div>
          <div class="grid-3">
            <article v-for="item in relatedProducts" :key="item.id" class="arch-card">
              <RouterLink
                :to="lp(`/san-pham/${item.slug}`)"
                target="_blank"
                rel="noopener noreferrer"
                class="arch-card__media arch-card__media--square"
              >
                <img :src="toCardThumbUrl(item.coverImage, 720)" :alt="item.coverAlt || field(item, 'name')" loading="lazy" decoding="async" />
                <span class="arch-card__badge">{{ item.categoryName }}</span>
              </RouterLink>
              <div class="arch-card__body">
                <h3 class="arch-card__title">
                  <RouterLink :to="lp(`/san-pham/${item.slug}`)" target="_blank" rel="noopener noreferrer">
                    {{ field(item, 'name') }}
                  </RouterLink>
                </h3>
                <div class="arch-card__foot">
                  <span class="price-tag">{{ formatPriceVnd(item.price, item.priceText, lang) }}</span>
                </div>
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
      <p style="color: var(--ink-muted); margin: 14px 0 24px">{{ t('emptyProducts') }}</p>
      <RouterLink :to="lp('/san-pham')" class="btn btn--primary">{{ t('ctaAllProducts') }}</RouterLink>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, watch, watchEffect } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { Maximize2, Phone } from 'lucide-vue-next'
import ImageLightbox from '../components/ImageLightbox.vue'
import { useSiteStore, openConsultation, ensureProductFull } from '../services/cmsService.js'
import { toCardThumbUrl } from '../../shared/perfHelpers.js'
import { applyPageHead, getEffectiveOrigin } from '../composables/useHead.js'
import { useI18n } from '../composables/useI18n.js'
import {
  formatPriceVnd,
  sanitizeBlogHtml,
  wrapResponsiveTables,
  buildProductJsonLd,
} from '../../shared/blogSeo.js'

const route = useRoute()
const store = useSiteStore()
const { lang, t, lp, field } = useI18n()
const activeImgIdx = ref(0)
const lightboxOpen = ref(false)

const product = computed(
  () => store.products.find((p) => p.slug === String(route.params.slug || '')) || null,
)

watch(
  () => product.value,
  (val) => {
    if (val?._slim) ensureProductFull(val)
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
  if (!product.value) return []
  const locName = field(product.value, 'name')
  const list =
    Array.isArray(product.value.images) && product.value.images.length
      ? product.value.images.map((img) =>
          typeof img === 'string' ? { url: img, alt: locName } : img,
        )
      : []
  if (!list.length && product.value.coverImage) {
    list.push({ url: product.value.coverImage, alt: product.value.coverAlt || locName })
  }
  return list
})

const safeDescriptionHtml = computed(() =>
  wrapResponsiveTables(sanitizeBlogHtml(field(product.value, 'descriptionHtml') || '')),
)

const relatedProducts = computed(() => {
  if (!product.value) return []
  const others = store.products.filter(
    (p) => p.id !== product.value.id && p.status !== 'draft' && p.status !== 'hidden',
  )
  const sameCat = others.filter((p) => p.categorySlug === product.value.categorySlug)
  return [...sameCat, ...others.filter((p) => p.categorySlug !== product.value.categorySlug)].slice(0, 3)
})

function openLightbox(idx) {
  activeImgIdx.value = idx
  lightboxOpen.value = true
}

watchEffect(() => {
  if (!product.value) return
  const origin = getEffectiveOrigin(store.settings)
  const locName = field(product.value, 'name')
  const locSummary = field(product.value, 'summary')
  const locSeoTitle = field(product.value, 'seoTitle') || `${locName} | ${store.settings.brandName}`
  const locSeoDesc = field(product.value, 'seoDescription') || locSummary
  applyPageHead({
    title: locSeoTitle,
    description: locSeoDesc,
    basePath: `/san-pham/${product.value.slug}`,
    lang: lang.value,
    image: product.value.coverImage,
    settings: store.settings,
    jsonLd: buildProductJsonLd(
      { ...product.value, name: locName, summary: locSummary, seoDescription: locSeoDesc },
      store.settings,
      origin,
      lang.value,
    ),
  })
})
</script>

<style scoped>
.product-top {
  padding: calc(var(--header-h) + 42px) 0 48px;
  background: var(--bg-cream-alt);
  border-bottom: 1px solid var(--border);
}

.product-hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr);
  gap: 44px;
  align-items: start;
}

.product-stage {
  position: relative;
  aspect-ratio: 4 / 3;
  background: var(--bg-greige);
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 1px solid var(--border);
  cursor: zoom-in;
}

.product-stage img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.zoom-hint {
  position: absolute;
  right: 14px;
  bottom: 14px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(24, 37, 56, 0.8);
  color: var(--ink-on-dark);
  font-size: 0.76rem;
}

.product-thumbs {
  display: flex;
  gap: 10px;
  margin-top: 12px;
  overflow-x: auto;
}

.thumb-btn {
  width: 96px;
  height: 68px;
  flex-shrink: 0;
  padding: 0;
  border: 2px solid transparent;
  border-radius: var(--radius-sm);
  overflow: hidden;
  cursor: pointer;
  opacity: 0.72;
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

.product-badges {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.sku-text {
  font-size: 0.8rem;
  color: var(--ink-subtle);
}

.product-info h1 {
  font-size: clamp(1.9rem, 3.2vw, 2.7rem);
  margin-bottom: 12px;
}

.product-price {
  font-family: var(--font-sans);
  font-variant-numeric: lining-nums tabular-nums;
  font-size: 1.38rem;
  font-weight: 700;
  color: var(--taupe);
  margin-bottom: 16px;
}

.product-summary {
  color: var(--ink-muted);
  margin: 0 0 22px;
  font-size: 0.96rem;
}

.specs-list {
  margin: 0 0 26px;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.specs-list > div {
  display: grid;
  grid-template-columns: 155px 1fr;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border);
  font-size: 0.88rem;
}

.specs-list > div:last-child {
  border-bottom: none;
}

.specs-list dt {
  font-weight: 600;
  color: var(--navy);
}

.specs-list dd {
  margin: 0;
  color: var(--ink-muted);
}

.product-ctas {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.product-desc-box {
  max-width: 820px;
}

.product-desc-box > h2 {
  font-size: 2rem;
  margin-bottom: 18px;
}

.related-block {
  margin-top: 48px;
  padding-top: 36px;
  border-top: 1px solid var(--border);
}

@media (max-width: 900px) {
  .product-hero-grid {
    grid-template-columns: 1fr;
    gap: 24px;
  }
  .specs-list > div {
    grid-template-columns: 1fr;
    gap: 3px;
  }
}

@media (max-width: 720px) {
  .product-top {
    padding: calc(var(--header-h) + 12px) 0 26px;
  }
  .product-hero-grid {
    gap: 18px;
  }
  .product-badges {
    margin-bottom: 8px;
  }
  .product-info h1 {
    font-size: clamp(1.4rem, 5.4vw, 1.76rem);
    line-height: 1.24;
    margin-bottom: 8px;
  }
  .product-price {
    font-size: 1.2rem;
    margin-bottom: 10px;
  }
  .product-summary {
    font-size: 0.87rem;
    line-height: 1.55;
    margin-bottom: 16px;
  }
  .specs-list {
    margin-bottom: 18px;
  }
  .thumb-btn {
    width: 80px;
    height: 58px;
  }
}
</style>
