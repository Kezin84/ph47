<template>
  <section v-if="validFaqs.length" data-section-id="faq" class="section home-sec-cream faq-section">
    <div class="container">
      <div class="section-head" v-reveal>
        <div>
          <span class="eyebrow" data-cms-field="home.faqEyebrow">{{ eyebrow }}</span>
          <h2 class="section-title" data-cms-field="home.faqTitle">{{ title }}</h2>
          <p class="section-desc" data-cms-field="home.faqDesc">{{ desc }}</p>
        </div>
        <a
          v-if="zaloUrl"
          :href="zaloUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn--outline"
          @click="onZaloClick"
        >
          <SocialPlatformIcon platform="zalo" :size="16" />
          <span>Hỏi trực tiếp KTS qua Zalo</span>
        </a>
      </div>

      <div class="faq-list" data-cms-field="home.faqs">
        <div
          v-for="(item, idx) in displayedFaqs"
          :key="idx"
          class="faq-item"
          :class="{ 'is-open': openIdx === idx }"
        >
          <button
            type="button"
            class="faq-q"
            :aria-expanded="openIdx === idx"
            @click="openIdx = openIdx === idx ? -1 : idx"
          >
            <span class="faq-num">{{ String(idx + 1).padStart(2, '0') }}</span>
            <span class="faq-q-text">{{ item.q }}</span>
            <ChevronDown :size="18" class="faq-chevron" />
          </button>
          <div v-show="openIdx === idx" class="faq-a">
            <p>{{ item.a }}</p>
          </div>
        </div>
      </div>

      <div v-if="isMobile && validFaqs.length > mobileLimit" class="faq-mobile-more">
        <button
          type="button"
          class="btn btn--outline faq-more-btn"
          @click="mobileExpanded = !mobileExpanded"
        >
          <span>
            {{
              mobileExpanded
                ? 'Thu gọn câu hỏi'
                : `Xem tiếp ${hiddenFaqsCount} câu hỏi khác`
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
import { ChevronDown } from 'lucide-vue-next'
import SocialPlatformIcon from './SocialPlatformIcon.vue'
import { useSiteStore } from '../services/cmsService.js'
import { useMobileViewport } from '../composables/useMobileViewport.js'
import { getPrimaryZaloUrl, trackEvent } from '../utils/tracking.js'

const props = defineProps({
  eyebrow: { type: String, default: '' },
  title: { type: String, default: '' },
  desc: { type: String, default: '' },
  faqs: { type: Array, default: () => [] },
  mobileLimit: { type: Number, default: 2 },
})

const store = useSiteStore()
const openIdx = ref(0)
const isMobile = useMobileViewport('(max-width: 720px)')
const mobileExpanded = ref(false)
const zaloUrl = computed(() => getPrimaryZaloUrl(store.settings))

const validFaqs = computed(() =>
  (Array.isArray(props.faqs) ? props.faqs : [])
    .map((f) => ({ q: String(f?.q || '').trim(), a: String(f?.a || '').trim() }))
    .filter((f) => f.q && f.a),
)

const displayedFaqs = computed(() =>
  isMobile.value && !mobileExpanded.value
    ? validFaqs.value.slice(0, props.mobileLimit)
    : validFaqs.value,
)

const hiddenFaqsCount = computed(() =>
  Math.max(0, validFaqs.value.length - displayedFaqs.value.length),
)

function onZaloClick() {
  trackEvent('click_zalo', { source: 'home_faq' })
}
</script>

<style scoped>
.faq-section {
  position: relative;
  z-index: 1;
  background: color-mix(in srgb, var(--bg-surface) 84%, transparent);
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
}

.faq-list {
  display: grid;
  gap: 12px;
  max-width: 920px;
}

.faq-item {
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  background: var(--card-bg);
  overflow: hidden;
  transition: border-color 0.22s ease, box-shadow 0.22s ease;
}

.faq-item.is-open {
  border-color: var(--bronze);
  box-shadow: var(--shadow-sm);
}

.faq-q {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 20px;
  border: none;
  background: transparent;
  color: var(--navy);
  text-align: left;
  font-family: inherit;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
}

.faq-num {
  font-size: 0.76rem;
  font-weight: 800;
  color: var(--bronze);
  letter-spacing: 0.08em;
  flex-shrink: 0;
}

.faq-q-text {
  flex: 1;
  line-height: 1.45;
}

.faq-chevron {
  flex-shrink: 0;
  color: var(--bronze);
  transition: transform 0.24s ease;
}

.faq-item.is-open .faq-chevron {
  transform: rotate(180deg);
}

.faq-a {
  padding: 0 20px 20px 52px;
}

.faq-a p {
  margin: 0;
  font-size: 0.92rem;
  line-height: 1.72;
  color: var(--ink-muted);
}

.faq-mobile-more {
  margin-top: 14px;
  max-width: 920px;
}

.faq-more-btn {
  width: 100%;
  justify-content: center;
}

.faq-more-btn svg {
  transition: transform 0.24s ease;
}

.faq-more-btn svg.is-rotated {
  transform: rotate(180deg);
}

@media (max-width: 640px) {
  .faq-q {
    padding: 15px 16px;
    font-size: 0.94rem;
  }
  .faq-a {
    padding: 0 16px 16px 16px;
  }
}
</style>
