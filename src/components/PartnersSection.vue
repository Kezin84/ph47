<template>
  <section
    v-if="activePartners.length"
    data-section-id="partners"
    class="section partners-sec"
    :class="[`is-surface-${surface}`, { 'section--dark': surface === 'dark' }]"
  >
    <ThreeArchCanvas v-if="surface === 'dark'" variant="dark" />

    <div class="container partners-inner">
      <div class="section-head partners-head" v-reveal>
        <div>
          <span class="eyebrow" :data-cms-field="cmsPrefix ? `${cmsPrefix}.partnersEyebrow` : undefined">
            {{ eyebrow || 'ĐỐI TÁC & THƯƠNG HIỆU ĐỒNG HÀNH' }}
          </span>
          <h2 class="section-title" :data-cms-field="cmsPrefix ? `${cmsPrefix}.partnersTitle` : undefined">
            {{ title || 'Hệ sinh thái vật liệu & đối tác chính hãng' }}
          </h2>
          <p
            v-if="desc"
            class="section-desc"
            :data-cms-field="cmsPrefix ? `${cmsPrefix}.partnersDesc` : undefined"
          >
            {{ desc }}
          </p>
        </div>

        <div class="partners-head-aside">
          <span class="partners-count-badge">
            <span class="partners-count-dot" aria-hidden="true"></span>
            {{ String(activePartners.length).padStart(2, '0') }} ĐỐI TÁC CHÍNH HÃNG
          </span>
        </div>
      </div>

      <!-- Seamless 1200px Architectural Hairline Roster Grid -->
      <div class="partners-frame" :class="gridColsClass" v-reveal="80">
        <component
          :is="isSafeUrl(p.url) ? 'a' : 'div'"
          v-for="(p, idx) in displayedPartners"
          :key="p.id || idx"
          :href="isSafeUrl(p.url) ? p.url : undefined"
          :target="isSafeUrl(p.url) ? '_blank' : undefined"
          :rel="isSafeUrl(p.url) ? 'noopener noreferrer' : undefined"
          class="partner-cell"
          :class="{ 'is-link': isSafeUrl(p.url) }"
        >
          <div class="partner-cell-top">
            <span class="partner-idx">{{ String(idx + 1).padStart(2, '0') }}</span>
            <span v-if="isSafeUrl(p.url)" class="partner-ext" aria-hidden="true">
              <ArrowUpRight :size="14" />
            </span>
          </div>

          <div class="partner-mark" :class="{ 'has-logo': Boolean(p.logo) }">
            <img
              v-if="p.logo"
              :src="toCardThumbUrl(p.logo, 420)"
              :alt="p.name || 'Đối tác PH47 DESIGN'"
              :style="logoImgStyle(p.logoFocal)"
              loading="lazy"
              decoding="async"
            />
            <span v-else class="partner-wordmark">{{ p.name }}</span>
          </div>

          <div class="partner-meta">
            <span v-if="p.category" class="partner-cat">{{ p.category }}</span>
            <strong v-if="p.logo && p.name" class="partner-name-sub">{{ p.name }}</strong>
            <p v-if="p.note" class="partner-note">{{ p.note }}</p>
          </div>
        </component>
      </div>

      <div v-if="isMobile && activePartners.length > mobileLimit" class="partners-mobile-more">
        <button
          type="button"
          class="partners-more-btn"
          @click="mobileExpanded = !mobileExpanded"
        >
          <span>
            {{
              mobileExpanded
                ? 'Thu gọn danh sách đối tác'
                : `Xem tiếp ${hiddenCount} đối tác chính hãng`
            }}
          </span>
          <ChevronDown :size="15" :class="{ 'is-rotated': mobileExpanded }" />
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ArrowUpRight, ChevronDown } from 'lucide-vue-next'
import ThreeArchCanvas from './ThreeArchCanvas.vue'
import { useSiteStore } from '../services/cmsService.js'
import { useMobileViewport } from '../composables/useMobileViewport.js'
import { normalizePartners } from '../../shared/siteDefaults.js'
import { toCardThumbUrl } from '../../shared/perfHelpers.js'

const props = defineProps({
  eyebrow: { type: String, default: '' },
  title: { type: String, default: '' },
  desc: { type: String, default: '' },
  surface: { type: String, default: 'dark' }, // 'dark' | 'mist' | 'cream' | 'sand'
  cmsPrefix: { type: String, default: 'home' },
  mobileLimit: { type: Number, default: 2 },
})

const store = useSiteStore()
const isMobile = useMobileViewport('(max-width: 720px)')
const mobileExpanded = ref(false)

const activePartners = computed(() =>
  normalizePartners(store.settings.partners, Boolean(store.settings.partnersManaged)).filter(
    (p) => p && p.enabled !== false && (p.name || p.logo),
  ),
)

const displayedPartners = computed(() =>
  isMobile.value && !mobileExpanded.value
    ? activePartners.value.slice(0, props.mobileLimit)
    : activePartners.value,
)

const hiddenCount = computed(() =>
  Math.max(0, activePartners.value.length - displayedPartners.value.length),
)

const gridColsClass = computed(() => {
  const n = activePartners.value.length
  if (n === 1) return 'cols-1'
  if (n === 2) return 'cols-2'
  if (n === 3 || n === 6) return 'cols-3'
  return 'cols-4'
})

function isSafeUrl(url) {
  return /^https?:\/\//i.test(String(url || '').trim())
}

function logoImgStyle(focal) {
  if (!focal || typeof focal !== 'object') return {}
  const zoom = Number(focal.zoom)
  if (Number.isFinite(zoom) && zoom > 1 && zoom <= 2.2) {
    return { transform: `scale(${zoom.toFixed(2)})` }
  }
  return {}
}
</script>

<style scoped>
.partners-sec {
  position: relative;
  overflow: hidden;
}

.partners-inner {
  position: relative;
  z-index: 2;
}

/* Signature PH47 Dark Navy Surface + Three.js Wireframe + Bronze Hairlines */
.partners-sec.is-surface-dark {
  background:
    radial-gradient(ellipse 68% 85% at 88% 14%, rgba(184, 142, 92, 0.16) 0%, transparent 60%),
    radial-gradient(ellipse 56% 70% at 10% 92%, rgba(212, 176, 130, 0.09) 0%, transparent 58%),
    linear-gradient(180deg, var(--band-dark) 0%, var(--band-deep) 100%);
  color: var(--ink-on-dark);
  border-top: 1px solid rgba(212, 176, 130, 0.24);
  border-bottom: 1px solid rgba(212, 176, 130, 0.24);
}

.partners-sec.is-surface-dark :deep(.three-arch-canvas.is-dark.is-ready) {
  opacity: 0.56;
}

.partners-sec.is-surface-mist {
  background: var(--sec-mist-bg, color-mix(in srgb, var(--bg-surface) 84%, transparent));
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
}

.partners-sec.is-surface-cream {
  background: var(--bg-cream);
}

.partners-sec.is-surface-sand {
  background: color-mix(in srgb, var(--bg-greige) 56%, var(--bg-cream));
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
}

.partners-head {
  align-items: flex-end;
}

.partners-head-aside {
  flex-shrink: 0;
}

.partners-count-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid var(--border-strong);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--taupe);
  white-space: nowrap;
}

.partners-sec.is-surface-dark .partners-count-badge {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(212, 176, 130, 0.36);
  color: var(--bronze-bright);
  backdrop-filter: blur(8px);
}

.partners-count-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--bronze);
}

.partners-sec.is-surface-dark .partners-count-dot {
  background: var(--bronze-bright);
  box-shadow: 0 0 8px rgba(212, 176, 130, 0.65);
}

/* Flush 1200px Hairline Grid — Quiet Luxury Studio Brand Roster */
.partners-frame {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1px;
  background: var(--border);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  overflow: hidden;
  box-shadow: 0 12px 32px rgba(17, 27, 42, 0.04);
}

.partners-sec.is-surface-dark .partners-frame {
  background: rgba(212, 176, 130, 0.18);
  border-color: rgba(212, 176, 130, 0.28);
  box-shadow: 0 24px 52px rgba(5, 10, 18, 0.34);
}

.partners-frame.cols-3 {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.partners-frame.cols-2 {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.partners-frame.cols-1 {
  grid-template-columns: 1fr;
}

.partner-cell {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 20px 20px 22px;
  background: #fcfaf6;
  color: inherit;
  text-decoration: none;
  transition: background 0.24s ease;
  min-width: 0;
}

.partners-sec.is-surface-dark .partner-cell {
  background: rgba(14, 24, 38, 0.92);
  backdrop-filter: blur(8px);
}

.partner-cell::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--bronze-grad);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

.partner-cell:hover {
  background: #ffffff;
}

.partners-sec.is-surface-dark .partner-cell:hover {
  background: rgba(22, 36, 56, 0.96);
}

.partner-cell:hover::before {
  transform: scaleX(1);
}

.partner-cell-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 14px;
}

.partner-idx {
  font-family: var(--font-display);
  font-size: 0.84rem;
  font-weight: 500;
  letter-spacing: 0.06em;
  color: var(--bronze);
}

.partners-sec.is-surface-dark .partner-idx {
  color: var(--bronze-bright);
}

.partner-ext {
  color: var(--ink-subtle);
  display: inline-flex;
  transition: color 0.22s ease, transform 0.22s ease;
}

.partners-sec.is-surface-dark .partner-ext {
  color: rgba(244, 240, 232, 0.45);
}

.partner-cell.is-link:hover .partner-ext {
  color: var(--bronze);
  transform: translate(2px, -2px);
}

.partners-sec.is-surface-dark .partner-cell.is-link:hover .partner-ext {
  color: var(--bronze-bright);
}

/* Warm Ivory Museum Logo Plaque — guarantees crisp legibility for both SVG & uploaded PNG/JPG logos */
.partner-mark {
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  margin-bottom: 14px;
  padding-bottom: 14px;
  border-bottom: 1px solid rgba(115, 87, 61, 0.14);
  overflow: hidden;
}

.partners-sec.is-surface-dark .partner-mark:not(.has-logo) {
  border-bottom-color: rgba(212, 176, 130, 0.2);
}

.partner-mark.has-logo {
  justify-content: center;
  background: rgba(244, 240, 232, 0.56);
  border-radius: var(--radius-sm);
  border-bottom: none;
  padding: 10px 14px;
  height: 76px;
}

.partners-sec.is-surface-dark .partner-mark.has-logo {
  background: linear-gradient(180deg, #faf7f2 0%, #f3eee4 100%);
  border: 1px solid rgba(212, 176, 130, 0.34);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.75), 0 8px 20px rgba(6, 12, 20, 0.28);
  transition: border-color 0.24s ease, box-shadow 0.24s ease, transform 0.24s ease;
}

.partners-sec.is-surface-dark .partner-cell:hover .partner-mark.has-logo {
  border-color: var(--bronze-bright);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 12px 26px rgba(6, 12, 20, 0.36);
}

.partner-mark img {
  max-height: 52px;
  max-width: 90%;
  width: auto;
  height: auto;
  object-fit: contain;
  display: block;
  transition: transform 0.26s ease;
}

.partner-cell:hover .partner-mark img {
  transform: scale(1.03);
}

.partner-wordmark {
  font-family: var(--font-display);
  font-size: clamp(1.16rem, 1.55vw, 1.38rem);
  font-weight: 600;
  letter-spacing: 0.015em;
  line-height: 1.2;
  color: var(--navy);
  transition: color 0.22s ease;
}

.partners-sec.is-surface-dark .partner-wordmark {
  color: #faf7f2;
}

.partner-cell:hover .partner-wordmark {
  color: var(--taupe);
}

.partners-sec.is-surface-dark .partner-cell:hover .partner-wordmark {
  color: var(--bronze-bright);
}

.partner-meta {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-top: auto;
}

.partner-cat {
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.13em;
  text-transform: uppercase;
  color: var(--taupe);
}

.partners-sec.is-surface-dark .partner-cat {
  color: var(--bronze-bright);
}

.partner-name-sub {
  font-size: 0.94rem;
  font-weight: 700;
  color: var(--navy);
  line-height: 1.28;
}

.partners-sec.is-surface-dark .partner-name-sub {
  color: #faf7f2;
}

.partner-note {
  margin: 2px 0 0;
  font-size: 0.8rem;
  line-height: 1.55;
  color: var(--ink-muted);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.partners-sec.is-surface-dark .partner-note {
  color: var(--ink-on-dark-muted);
}

.partners-mobile-more {
  margin-top: 16px;
}

.partners-more-btn {
  width: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding: 0 18px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  color: var(--navy);
  font-family: inherit;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.partners-sec.is-surface-dark .partners-more-btn {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(212, 176, 130, 0.38);
  color: var(--bronze-bright);
  backdrop-filter: blur(8px);
}

.partners-sec.is-surface-dark .partners-more-btn:hover {
  background: rgba(212, 176, 130, 0.14);
  border-color: var(--bronze-bright);
}

.partners-more-btn svg {
  transition: transform 0.24s ease;
}

.partners-more-btn svg.is-rotated {
  transform: rotate(180deg);
}

@media (max-width: 1024px) {
  .partners-frame,
  .partners-frame.cols-3 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .partners-head {
    gap: 12px;
  }
  .partners-frame,
  .partners-frame.cols-3,
  .partners-frame.cols-2 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .partner-cell {
    padding: 14px 13px 16px;
  }
  .partner-cell-top {
    margin-bottom: 10px;
  }
  .partner-mark {
    height: 54px;
    margin-bottom: 10px;
    padding-bottom: 10px;
  }
  .partner-mark.has-logo {
    height: 62px;
    padding: 8px 10px;
  }
  .partner-mark img {
    max-height: 42px;
  }
  .partner-wordmark {
    font-size: 1.04rem;
  }
  .partner-cat {
    font-size: 0.6rem;
    letter-spacing: 0.09em;
  }
  .partner-name-sub {
    font-size: 0.84rem;
  }
  .partner-note {
    font-size: 0.74rem;
    -webkit-line-clamp: 2;
  }
}
</style>
