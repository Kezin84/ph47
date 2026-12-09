<template>
  <section
    v-if="projectCards.length || productCards.length"
    data-section-id="showcase"
    class="showcase-reel-sec"
  >
    <div class="container">
      <div class="reel-head" v-reveal>
        <div>
          <span class="eyebrow" data-cms-field="home.showcaseEyebrow">{{ eyebrow }}</span>
          <h2 class="reel-title" data-cms-field="home.showcaseTitle">{{ title }}</h2>
        </div>
        <div class="reel-quick-links">
          <RouterLink v-if="projectCards.length" :to="lp('/du-an')" class="reel-link-chip">
            <span>{{ projectsLinkLabel }}</span>
            <ArrowUpRight :size="14" />
          </RouterLink>
          <RouterLink v-if="productCards.length" :to="lp('/san-pham')" class="reel-link-chip">
            <span>{{ productsLinkLabel }}</span>
            <ArrowUpRight :size="14" />
          </RouterLink>
        </div>
      </div>
    </div>

    <div class="reel-stage">
      <!-- Row 1: Architectural Projects — Smooth Left Drift -->
      <div v-if="projectLoopItems.length" class="reel-row reel-row--left">
        <div class="reel-track" :style="{ '--reel-dur': `${projectDuration}s` }">
          <div class="reel-group">
            <RouterLink
              v-for="(prj, idx) in projectLoopItems"
              :key="`prj-a-${prj.id}-${idx}`"
              :to="lp(`/du-an/${prj.slug}`)"
              target="_blank"
              rel="noopener noreferrer"
              class="reel-card card-trace card-trace--sm"
            >
              <div class="reel-card__media">
                <img
                  :src="toCardThumbUrl(prj.coverImage, 540)"
                  :alt="prj.coverAlt || field(prj, 'title')"
                  loading="lazy"
                  decoding="async"
                />
                <span class="reel-card__badge">{{ prj.categoryName || projectsBadge }}</span>
              </div>
              <div class="reel-card__body">
                <h3>{{ field(prj, 'title') }}</h3>
                <div class="reel-card__meta">
                  <span>{{ [prj.location, prj.area, prj.style].filter(Boolean).slice(0, 2).join(' · ') || prj.scale }}</span>
                  <ArrowUpRight :size="15" class="reel-card__arrow" />
                </div>
              </div>
            </RouterLink>
          </div>

          <div class="reel-group" aria-hidden="true">
            <RouterLink
              v-for="(prj, idx) in projectLoopItems"
              :key="`prj-b-${prj.id}-${idx}`"
              :to="lp(`/du-an/${prj.slug}`)"
              target="_blank"
              rel="noopener noreferrer"
              tabindex="-1"
              class="reel-card card-trace card-trace--sm"
            >
              <div class="reel-card__media">
                <img
                  :src="toCardThumbUrl(prj.coverImage, 540)"
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
                <span class="reel-card__badge">{{ prj.categoryName || projectsBadge }}</span>
              </div>
              <div class="reel-card__body">
                <h3>{{ field(prj, 'title') }}</h3>
                <div class="reel-card__meta">
                  <span>{{ [prj.location, prj.area, prj.style].filter(Boolean).slice(0, 2).join(' · ') || prj.scale }}</span>
                  <ArrowUpRight :size="15" class="reel-card__arrow" />
                </div>
              </div>
            </RouterLink>
          </div>
        </div>
      </div>

      <!-- Row 2: Bespoke Interior Products — Smooth Opposite Right Drift -->
      <div v-if="productLoopItems.length" class="reel-row reel-row--right">
        <div class="reel-track" :style="{ '--reel-dur': `${productDuration}s` }">
          <div class="reel-group">
            <RouterLink
              v-for="(prd, idx) in productLoopItems"
              :key="`prd-a-${prd.id}-${idx}`"
              :to="lp(`/san-pham/${prd.slug}`)"
              target="_blank"
              rel="noopener noreferrer"
              class="reel-card reel-card--product card-trace card-trace--sm"
            >
              <div class="reel-card__media reel-card__media--product">
                <img
                  :src="toCardThumbUrl(prd.coverImage, 480)"
                  :alt="prd.coverAlt || field(prd, 'name')"
                  loading="lazy"
                  decoding="async"
                />
                <span class="reel-card__badge">{{ prd.categoryName || productsBadge }}</span>
              </div>
              <div class="reel-card__body">
                <h3>{{ field(prd, 'name') }}</h3>
                <div class="reel-card__meta">
                  <strong class="reel-card__price">{{ formatPriceVnd(prd.price, prd.priceText, lang) }}</strong>
                  <ArrowUpRight :size="15" class="reel-card__arrow" />
                </div>
              </div>
            </RouterLink>
          </div>

          <div class="reel-group" aria-hidden="true">
            <RouterLink
              v-for="(prd, idx) in productLoopItems"
              :key="`prd-b-${prd.id}-${idx}`"
              :to="lp(`/san-pham/${prd.slug}`)"
              target="_blank"
              rel="noopener noreferrer"
              tabindex="-1"
              class="reel-card reel-card--product card-trace card-trace--sm"
            >
              <div class="reel-card__media reel-card__media--product">
                <img
                  :src="toCardThumbUrl(prd.coverImage, 480)"
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
                <span class="reel-card__badge">{{ prd.categoryName || productsBadge }}</span>
              </div>
              <div class="reel-card__body">
                <h3>{{ field(prd, 'name') }}</h3>
                <div class="reel-card__meta">
                  <strong class="reel-card__price">{{ formatPriceVnd(prd.price, prd.priceText, lang) }}</strong>
                  <ArrowUpRight :size="15" class="reel-card__arrow" />
                </div>
              </div>
            </RouterLink>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowUpRight } from 'lucide-vue-next'
import { useI18n } from '../composables/useI18n.js'
import { formatPriceVnd } from '../../shared/blogSeo.js'
import { toCardThumbUrl } from '../../shared/perfHelpers.js'

const props = defineProps({
  projects: { type: Array, default: () => [] },
  products: { type: Array, default: () => [] },
  eyebrow: { type: String, default: '' },
  title: { type: String, default: '' },
  projectsLinkLabel: { type: String, default: '' },
  productsLinkLabel: { type: String, default: '' },
  projectsBadge: { type: String, default: '' },
  productsBadge: { type: String, default: '' },
})

const { lang, lp, field } = useI18n()

const projectCards = computed(() =>
  (props.projects || []).filter((p) => p && p.slug && p.coverImage).slice(0, 14),
)

const productCards = computed(() =>
  (props.products || []).filter((p) => p && p.slug && p.coverImage).slice(0, 14),
)

function buildLoopTrack(items, minCount = 6) {
  if (!items.length) return []
  const out = [...items]
  while (out.length < minCount) {
    out.push(...items)
  }
  return out
}

const projectLoopItems = computed(() => buildLoopTrack(projectCards.value, 6))
const productLoopItems = computed(() => buildLoopTrack(productCards.value, 7))

const projectDuration = computed(() => Math.max(30, projectLoopItems.value.length * 5.2))
const productDuration = computed(() => Math.max(32, productLoopItems.value.length * 4.8))
</script>

<style scoped>
.showcase-reel-sec {
  position: relative;
  z-index: 1;
  padding: 40px 0 42px;
  background: var(--sec-greige-bg);
  border-bottom: 1px solid var(--border);
  overflow: hidden;
}

.reel-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.reel-head .eyebrow {
  margin-bottom: 8px;
}

.reel-title {
  font-size: clamp(1.55rem, 2.6vw, 2.25rem);
  font-weight: 500;
  line-height: 1.2;
}

.reel-quick-links {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.reel-link-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  color: var(--navy);
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  transition: border-color 0.24s ease, background-color 0.24s ease, color 0.24s ease, transform 0.24s ease;
}

.reel-link-chip:hover {
  border-color: var(--bronze);
  background: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
  transform: translateY(-2px);
}

.reel-stage {
  display: flex;
  flex-direction: column;
  gap: 4px;
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 5%, #000 95%, transparent 100%);
  mask-image: linear-gradient(90deg, transparent 0%, #000 5%, #000 95%, transparent 100%);
}

.reel-row {
  width: 100%;
  overflow: hidden;
  padding: 10px 0 16px;
}

.reel-track {
  display: flex;
  width: max-content;
  will-change: transform;
  animation: ph47ReelLeft var(--reel-dur, 42s) linear infinite;
}

.reel-row--right .reel-track {
  animation-name: ph47ReelRight;
}

.reel-row:hover .reel-track,
.reel-row:focus-within .reel-track {
  animation-play-state: paused;
}

.reel-group {
  display: flex;
  gap: 16px;
  padding-right: 16px;
  flex-shrink: 0;
}

.reel-card {
  display: flex;
  flex-direction: column;
  width: 326px;
  flex-shrink: 0;
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  text-decoration: none;
}

.reel-card--product {
  width: 286px;
}

.reel-card__media {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: var(--bg-greige);
}

.reel-card__media--product {
  aspect-ratio: 4 / 3;
}

.reel-card__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.72s cubic-bezier(0.16, 1, 0.3, 1);
}

.reel-card:hover .reel-card__media img {
  transform: scale(1.06);
}

.reel-card__badge {
  position: absolute;
  top: 11px;
  left: 11px;
  z-index: 2;
  max-width: calc(100% - 22px);
  padding: 4px 9px;
  border-radius: 6px;
  background: var(--badge-bg);
  border: 1px solid rgba(212, 176, 130, 0.34);
  color: var(--bronze-bright);
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.reel-card__body {
  padding: 12px 14px 13px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.reel-card__body h3 {
  font-family: var(--font-display);
  font-size: 1.04rem;
  font-weight: 500;
  line-height: 1.3;
  color: var(--navy);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.22s ease;
}

.reel-card:hover .reel-card__body h3 {
  color: var(--taupe);
}

.reel-card__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 0.76rem;
  color: var(--ink-subtle);
}

.reel-card__meta > span {
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.reel-card__price {
  font-family: var(--font-sans);
  font-variant-numeric: lining-nums tabular-nums;
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--taupe);
  white-space: nowrap;
}

.reel-card__arrow {
  flex-shrink: 0;
  color: var(--bronze);
  transition: transform 0.22s ease;
}

.reel-card:hover .reel-card__arrow {
  transform: translate(2px, -2px);
}

@keyframes ph47ReelLeft {
  from {
    transform: translate3d(0, 0, 0);
  }
  to {
    transform: translate3d(-50%, 0, 0);
  }
}

@keyframes ph47ReelRight {
  from {
    transform: translate3d(-50%, 0, 0);
  }
  to {
    transform: translate3d(0, 0, 0);
  }
}

@media (max-width: 720px) {
  .showcase-reel-sec {
    padding: 28px 0 30px;
  }
  .reel-head {
    margin-bottom: 10px;
    gap: 10px;
  }
  .reel-stage {
    -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 3%, #000 97%, transparent 100%);
    mask-image: linear-gradient(90deg, transparent 0%, #000 3%, #000 97%, transparent 100%);
  }
  .reel-row {
    padding: 6px 0 12px;
  }
  .reel-group {
    gap: 12px;
    padding-right: 12px;
  }
  .reel-card {
    width: 256px;
  }
  .reel-card--product {
    width: 224px;
  }
  .reel-card__body {
    padding: 10px 12px 11px;
  }
  .reel-card__body h3 {
    font-size: 0.96rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .reel-row {
    overflow-x: auto;
  }
  .reel-track {
    animation: none;
  }
  .reel-group[aria-hidden='true'] {
    display: none;
  }
}
</style>
