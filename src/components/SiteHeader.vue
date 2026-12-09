<template>
  <header class="site-header" :class="{ 'is-transparent': isHeroTransparent, 'is-scrolled': isScrolled }">
    <div class="container header-inner">
      <RouterLink :to="lp('/')" class="header-logo" aria-label="PH_47 DESIGN" @click="menuOpen = false">
        <BrandLogo :light="isHeroTransparent || isDarkTheme" :height="42" />
      </RouterLink>

      <nav class="header-nav" aria-label="Main navigation">
        <RouterLink :to="lp('/')" exact-active-class="is-active">{{ t('navHome') }}</RouterLink>
        <RouterLink :to="lp('/du-an')" active-class="is-active">{{ t('navProjects') }}</RouterLink>
        <RouterLink :to="lp('/san-pham')" active-class="is-active">{{ t('navProducts') }}</RouterLink>
        <RouterLink :to="lp('/blog')" active-class="is-active">{{ t('navBlog') }}</RouterLink>
        <RouterLink :to="lp('/gioi-thieu')" active-class="is-active">{{ t('navAbout') }}</RouterLink>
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

        <a :href="`tel:${store.settings.hotlineRaw || '0702777857'}`" class="header-phone">
          <Phone :size="15" />
          <span>{{ store.settings.hotline }}</span>
        </a>
        <button
          type="button"
          class="btn btn--sm"
          :class="isHeroTransparent ? 'btn--bronze' : 'btn--primary'"
          @click="openConsultation(t('ctaConsult'))"
        >
          {{ t('ctaConsult') }}
        </button>
        <button
          type="button"
          class="header-burger"
          :aria-label="menuOpen ? t('closeLabel') : 'Menu'"
          @click="menuOpen = !menuOpen"
        >
          <X v-if="menuOpen" :size="22" />
          <Menu v-else :size="22" />
        </button>
      </div>
    </div>

    <transition name="fade">
      <div v-if="menuOpen" class="mobile-drawer">
        <div class="container mobile-drawer__inner">
          <RouterLink :to="lp('/')" @click="menuOpen = false">{{ t('navHome') }}</RouterLink>
          <RouterLink :to="lp('/du-an')" @click="menuOpen = false">{{ t('navProjects') }}</RouterLink>
          <RouterLink :to="lp('/san-pham')" @click="menuOpen = false">{{ t('navProducts') }}</RouterLink>
          <RouterLink :to="lp('/blog')" @click="menuOpen = false">{{ t('navBlog') }}</RouterLink>
          <RouterLink :to="lp('/gioi-thieu')" @click="menuOpen = false">{{ t('navAbout') }}</RouterLink>
          <RouterLink :to="lp('/lien-he')" @click="menuOpen = false">{{ t('navContact') }}</RouterLink>

          <div class="mobile-lang-grid">
            <button
              v-for="item in LANG_LIST"
              :key="item.code"
              type="button"
              class="mobile-lang-pill"
              :class="{ 'is-active': item.code === lang }"
              @click="selectLang(item.code)"
            >
              <strong>{{ item.short }}</strong>
              <span>{{ item.label }}</span>
            </button>
          </div>

          <div class="mobile-drawer__cta">
            <a :href="`tel:${store.settings.hotlineRaw || '0702777857'}`" class="btn btn--outline" style="width: 100%">
              <Phone :size="16" /> {{ t('ctaCall') }} {{ store.settings.hotline }}
            </a>
            <button
              type="button"
              class="btn btn--primary"
              style="width: 100%"
              @click="menuOpen = false; openConsultation(t('ctaConsult'))"
            >
              {{ t('ctaConsultNow') }}
            </button>
          </div>
        </div>
      </div>
    </transition>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { Phone, Menu, X, Globe, ChevronDown } from 'lucide-vue-next'
import BrandLogo from './BrandLogo.vue'
import { useSiteStore, openConsultation } from '../services/cmsService.js'
import { useI18n } from '../composables/useI18n.js'
import { useSiteTheme } from '../composables/useTheme.js'

const route = useRoute()
const store = useSiteStore()
const { lang, langMeta, t, lp, switchLang, LANG_LIST } = useI18n()
const { isDarkTheme } = useSiteTheme()

const menuOpen = ref(false)
const langOpen = ref(false)
const langRef = ref(null)
const scrollY = ref(0)

const isScrolled = computed(() => scrollY.value > 36)
const isHeroTransparent = computed(() => Boolean(route.meta?.isHome) && !isScrolled.value && !menuOpen.value)

function selectLang(code) {
  langOpen.value = false
  menuOpen.value = false
  switchLang(code)
}

function onScroll() {
  scrollY.value = window.scrollY || 0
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
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('pointerdown', onPointerDownOutside)
})
onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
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
  gap: 24px;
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
  transition: color 0.25s;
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

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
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
  border-radius: var(--radius-sm);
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
  border-radius: 3px;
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

.header-phone {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--taupe);
  white-space: nowrap;
}

.site-header.is-transparent .header-phone {
  color: var(--ink-on-dark);
}

.header-burger {
  display: none;
  background: transparent;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 7px;
  cursor: pointer;
  color: var(--navy);
}

.site-header.is-transparent .header-burger {
  color: var(--ink-on-dark);
  border-color: rgba(245, 242, 236, 0.3);
}

.mobile-drawer {
  position: fixed;
  top: var(--header-h);
  left: 0;
  right: 0;
  max-height: calc(100vh - var(--header-h));
  overflow-y: auto;
  background: var(--bg-cream);
  border-bottom: 1px solid var(--border-strong);
  box-shadow: var(--shadow-lg);
  padding: 18px 0 28px;
}

.mobile-drawer__inner {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.mobile-drawer__inner > a {
  padding: 12px 4px;
  font-size: 1rem;
  font-weight: 500;
  color: var(--navy);
  border-bottom: 1px solid var(--border);
}

.mobile-lang-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-top: 14px;
}

.mobile-lang-pill {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 8px 6px;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--navy);
  font-size: 0.76rem;
  cursor: pointer;
}

.mobile-lang-pill strong {
  font-size: 0.72rem;
  color: var(--bronze);
}

.mobile-lang-pill.is-active {
  background: var(--btn-primary-bg);
  border-color: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
}

.mobile-lang-pill.is-active strong {
  color: var(--bronze-light);
}

.mobile-drawer__cta {
  display: grid;
  gap: 10px;
  margin-top: 16px;
}

@media (max-width: 1120px) {
  .header-nav,
  .header-phone {
    display: none;
  }
  .header-burger {
    display: inline-flex;
  }
}
</style>
