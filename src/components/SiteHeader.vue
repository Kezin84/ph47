<template>
  <header class="site-header" :class="{ 'is-transparent': isHeroTransparent, 'is-scrolled': isScrolled }">
    <div class="container header-inner">
      <RouterLink :to="lp('/')" class="header-logo" aria-label="PH47 DESIGN">
        <BrandLogo :light="isHeroTransparent || isDarkTheme" :height="logoHeight" />
      </RouterLink>

      <nav class="header-nav" aria-label="Main navigation">
        <RouterLink :to="lp('/')" exact-active-class="is-active">{{ t('navHome') }}</RouterLink>
        <RouterLink :to="lp('/du-an')" active-class="is-active">{{ t('navProjects') }}</RouterLink>
        <RouterLink :to="lp('/san-pham')" active-class="is-active">{{ t('navProducts') }}</RouterLink>
        <RouterLink :to="lp('/blog')" active-class="is-active">{{ t('navBlog') }}</RouterLink>
        <RouterLink :to="lp('/gioi-thieu')" active-class="is-active">{{ t('navAbout') }}</RouterLink>
        <RouterLink :to="lp('/phong-thuy')" :class="{ 'is-active': isFengShuiRoute }">{{ t('navFengShui') }}</RouterLink>
        <RouterLink :to="lp('/nen-hinh')" active-class="is-active">{{ t('navCompress') }}</RouterLink>
        <RouterLink :to="lp('/lien-he')" active-class="is-active">{{ t('navContact') }}</RouterLink>
      </nav>

      <div class="header-actions">
        <!-- Language Switcher Dropdown -->
        <div ref="langRef" class="lang-switch">
          <button
            type="button"
            class="lang-switch__btn"
            :aria-expanded="langOpen"
            aria-label="Language"
            @click.stop="langOpen = !langOpen"
          >
            <Globe :size="14" class="no-ptr" />
            <span>{{ langMeta.short }}</span>
            <ChevronDown :size="13" class="no-ptr" :class="{ 'is-open': langOpen }" />
          </button>
          <transition name="fade">
            <div v-show="langOpen" class="lang-switch__menu" role="menu">
              <button
                v-for="item in LANG_LIST"
                :key="item.code"
                type="button"
                role="menuitem"
                class="lang-switch__opt"
                :class="{ 'is-active': item.code === lang }"
                @click.stop="selectLang(item.code)"
              >
                <span class="lang-switch__code">{{ item.short }}</span>
                <span class="lang-switch__name">{{ item.nativeName }}</span>
              </button>
            </div>
          </transition>
        </div>

        <button
          type="button"
          class="btn btn--sm header-cta-btn"
          :class="isHeroTransparent ? 'btn--bronze' : 'btn--primary'"
          @click="onHeaderConsultClick"
        >
          {{ t('ctaConsult') }}
        </button>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { Globe, ChevronDown } from 'lucide-vue-next'
import BrandLogo from './BrandLogo.vue'
import { openConsultation } from '../services/cmsService.js'
import { trackEvent } from '../utils/tracking.js'
import { useI18n } from '../composables/useI18n.js'
import { useSiteTheme } from '../composables/useTheme.js'

const route = useRoute()
const { lang, langMeta, t, lp, switchLang, LANG_LIST } = useI18n()
const { isDarkTheme } = useSiteTheme()

const langOpen = ref(false)
const langRef = ref(null)
const scrollY = ref(0)
const isCompact = ref(false)

const isScrolled = computed(() => scrollY.value > 36)
const isHeroTransparent = computed(() => Boolean(route.meta?.hasDarkHero) && !isScrolled.value)
const isFengShuiRoute = computed(() => Boolean(route.meta?.fengShuiGroup))
const logoHeight = computed(() => (isCompact.value ? 34 : 42))

function selectLang(code) {
  langOpen.value = false
  switchLang(code)
}

function onHeaderConsultClick() {
  trackEvent('open_consult_modal', { source: 'header_cta' })
  openConsultation(t('ctaConsult'))
}

function onScroll() {
  scrollY.value = window.scrollY || 0
}

function onResize() {
  isCompact.value = window.innerWidth <= 560
}

function onPointerDownOutside(e) {
  if (!langOpen.value) return
  const path = typeof e.composedPath === 'function' ? e.composedPath() : []
  if (langRef.value && !path.includes(langRef.value) && !langRef.value.contains(e.target)) {
    langOpen.value = false
  }
}

onMounted(() => {
  onScroll()
  onResize()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize, { passive: true })
  document.addEventListener('pointerdown', onPointerDownOutside)
})
onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onResize)
  document.removeEventListener('pointerdown', onPointerDownOutside)
})
</script>

<style scoped>
.site-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 60;
  height: var(--header-h);
  background: var(--header-bg);
  border-bottom: 1px solid var(--border-bronze);
  transition: background 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
}

.site-header.is-transparent {
  background: var(--header-top-grad);
  backdrop-filter: none;
  border-bottom-color: rgba(212, 176, 130, 0.14);
}

.site-header.is-scrolled {
  box-shadow: 0 12px 36px rgba(13, 22, 34, 0.08);
}

.header-inner {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.header-nav {
  display: flex;
  align-items: center;
  gap: clamp(12px, 1.35vw, 18px);
}

.header-nav a {
  position: relative;
  font-size: 0.74rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--navy);
  padding: 6px 0;
  white-space: nowrap;
  outline: none;
  transition: color 0.25s;
}

.header-nav a:focus-visible {
  outline: 1.5px solid var(--bronze);
  outline-offset: 5px;
  border-radius: 4px;
}

.site-header.is-transparent .header-nav a {
  color: var(--ink-on-dark);
}

.header-nav a::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 1.5px;
  background: var(--bronze);
  transform: scaleX(0);
  transform-origin: right;
  transition: transform 0.25s ease;
}

.header-nav a:hover::after,
.header-nav a.is-active::after {
  transform: scaleX(1);
  transform-origin: left;
}

.header-logo {
  display: inline-flex;
  align-items: center;
  min-width: 0;
  flex-shrink: 1;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.lang-switch {
  position: relative;
}

.lang-switch__btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 10px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  color: var(--navy);
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, color 0.2s;
}

.lang-switch__btn:hover {
  border-color: var(--bronze);
}

.site-header.is-transparent .lang-switch__btn {
  background: rgba(13, 22, 34, 0.42);
  border-color: rgba(212, 176, 130, 0.36);
  color: var(--ink-on-dark);
}

.lang-switch__btn svg.is-open {
  transform: rotate(180deg);
}

.no-ptr {
  pointer-events: none;
  transition: transform 0.2s ease;
}

.lang-switch__menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 176px;
  background: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-md);
  box-shadow: 0 16px 38px rgba(13, 22, 34, 0.16);
  padding: 6px;
  display: grid;
  gap: 2px;
  z-index: 80;
}

.lang-switch__opt {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 8px 10px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--navy);
  font-size: 0.84rem;
  text-align: left;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}

.lang-switch__opt:hover {
  background: var(--bg-cream);
}

.lang-switch__opt.is-active {
  background: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
}

.lang-switch__code {
  min-width: 34px;
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--bronze);
  letter-spacing: 0.06em;
}

.lang-switch__opt.is-active .lang-switch__code {
  color: var(--bronze-light);
}

.lang-switch__name {
  font-weight: 500;
}

@media (max-width: 1120px) {
  .header-nav {
    display: none;
  }
}

@media (max-width: 560px) {
  .header-inner {
    gap: 8px;
  }
  .header-actions {
    gap: 7px;
  }
  .lang-switch__btn {
    padding: 6px 8px;
    font-size: 0.7rem;
  }
  .header-cta-btn {
    padding: 8px 11px;
    font-size: 0.66rem;
    letter-spacing: 0.06em;
  }
}
</style>
