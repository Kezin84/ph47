<template>
  <!-- Mobile 5-item Navigation & Conversion Dock (auto-yields on Project Detail where dedicated Project Sticky Bar renders) -->
  <div v-if="!isProjectDetailRoute">
    <transition name="dock-sheet-fade">
      <div v-if="activeSheet" class="dock-sheet-backdrop" @click="activeSheet = ''"></div>
    </transition>

    <!-- Slide-up Sheet 1: Contact Hub (Hotline, Zalo, Socials, Address, Hours, Quick Form) -->
    <transition name="dock-sheet-slide">
      <div
        v-if="activeSheet === 'contact'"
        class="dock-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Thông tin liên hệ PH47 DESIGN"
      >
        <div class="dock-sheet__head">
          <div>
            <span class="dock-sheet__eyebrow">{{ store.settings.brandName }}</span>
            <strong>Liên hệ trực tiếp Kiến trúc sư</strong>
          </div>
          <button type="button" class="dock-sheet__close" aria-label="Đóng" @click="activeSheet = ''">
            <X :size="18" />
          </button>
        </div>

        <div class="dock-contact-primary">
          <a
            v-if="store.settings.hotline"
            :href="`tel:${store.settings.hotlineRaw || store.settings.hotline}`"
            class="dock-contact-btn dock-contact-btn--call"
            @click="onCallClick('mobile_contact_sheet')"
          >
            <Phone :size="17" />
            <div>
              <small>Gọi Hotline ngay</small>
              <strong>{{ store.settings.hotline }}</strong>
            </div>
          </a>

          <a
            :href="primaryZaloUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="dock-contact-btn dock-contact-btn--zalo"
            @click="onZaloClick('mobile_contact_sheet')"
          >
            <SocialPlatformIcon platform="zalo" :size="19" />
            <div>
              <small>Nhắn tin nhanh</small>
              <strong>Chat Zalo 1 chạm</strong>
            </div>
          </a>
        </div>

        <div class="dock-contact-info">
          <div v-if="store.settings.address" class="dock-info-row">
            <MapPin :size="15" />
            <span>{{ store.settings.address }}</span>
          </div>
          <div v-if="store.settings.workingHours" class="dock-info-row">
            <Clock :size="15" />
            <span>{{ store.settings.workingHours }}</span>
          </div>
          <div v-if="store.settings.email" class="dock-info-row">
            <Mail :size="15" />
            <a :href="`mailto:${store.settings.email}`">{{ store.settings.email }}</a>
          </div>
        </div>

        <div v-if="otherSocialLinks.length || store.settings.mapLink" class="dock-social-pills">
          <a
            v-for="(item, idx) in otherSocialLinks"
            :key="item.id || idx"
            :href="item.url"
            target="_blank"
            rel="noopener noreferrer"
            class="dock-social-pill"
            @click="activeSheet = ''"
          >
            <span
              class="dock-social-dot"
              :style="{
                background: getSocialPlatformMeta(item.platform).bg,
                color: getSocialPlatformMeta(item.platform).iconColor,
              }"
            >
              <SocialPlatformIcon :platform="item.platform" :size="12" />
            </span>
            <span>{{ item.label }}</span>
          </a>
          <a
            v-if="store.settings.mapLink"
            :href="store.settings.mapLink"
            target="_blank"
            rel="noopener noreferrer"
            class="dock-social-pill"
            @click="activeSheet = ''"
          >
            <span class="dock-social-dot" style="background: var(--band-dark); color: var(--bronze-bright)">
              <MapPin :size="12" />
            </span>
            <span>Chỉ đường Maps</span>
          </a>
        </div>

        <div class="dock-sheet__foot">
          <button type="button" class="dock-sheet__cta dock-sheet__cta--bronze" @click="onSheetConsultClick">
            <MessageSquareText :size="15" />
            <span>Đăng ký tư vấn</span>
          </button>
          <RouterLink :to="lp('/lien-he')" class="dock-sheet__cta dock-sheet__cta--outline" @click="activeSheet = ''">
            <span>Trang Liên hệ</span>
            <ArrowUpRight :size="15" />
          </RouterLink>
        </div>
      </div>
    </transition>

    <!-- Slide-up Sheet 2: Full Navigation Menu -->
    <transition name="dock-sheet-slide">
      <div
        v-if="activeSheet === 'menu'"
        class="dock-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Menu điều hướng PH47 DESIGN"
      >
        <div class="dock-sheet__head">
          <div>
            <span class="dock-sheet__eyebrow">{{ store.settings.brandName }}</span>
            <strong>Danh mục Website</strong>
          </div>
          <button type="button" class="dock-sheet__close" aria-label="Đóng menu" @click="activeSheet = ''">
            <X :size="18" />
          </button>
        </div>

        <nav class="dock-sheet__grid" aria-label="Danh mục trang">
          <RouterLink
            v-for="item in drawerItems"
            :key="item.base"
            :to="lp(item.base)"
            class="dock-sheet__link"
            :class="{ 'is-active': isBaseActive(item.base, item.exact) }"
            @click="activeSheet = ''"
          >
            <span class="dock-sheet__link-icon">
              <component :is="item.icon" :size="18" :stroke-width="1.85" />
            </span>
            <span>{{ item.label }}</span>
          </RouterLink>
        </nav>
      </div>
    </transition>

    <!-- 5-Item Bottom Pill: Trang chủ · Dự án · Báo giá · Liên hệ · Menu -->
    <nav
      class="mobile-dock"
      :class="{ 'is-hidden': !dockVisible && !activeSheet }"
      aria-label="Thanh điều hướng nhanh"
    >
      <div class="mobile-dock__pill">
        <RouterLink
          :to="lp('/')"
          class="dock-item"
          :class="{ 'is-active': !activeSheet && isBaseActive('/', true) }"
          @click="activeSheet = ''"
        >
          <span class="dock-item__icon"><Home :size="18" :stroke-width="1.9" /></span>
          <span class="dock-item__label">{{ t('navHome') }}</span>
        </RouterLink>

        <RouterLink
          :to="lp('/du-an')"
          class="dock-item"
          :class="{ 'is-active': !activeSheet && isBaseActive('/du-an', false) }"
          @click="activeSheet = ''"
        >
          <span class="dock-item__icon"><Building2 :size="18" :stroke-width="1.9" /></span>
          <span class="dock-item__label">{{ t('navProjects') }}</span>
        </RouterLink>

        <button
          type="button"
          class="dock-item dock-item--quote"
          @click="onQuoteClick"
        >
          <span class="dock-item__icon"><Calculator :size="18" :stroke-width="1.9" /></span>
          <span class="dock-item__label">Báo giá</span>
        </button>

        <button
          type="button"
          class="dock-item"
          :class="{ 'is-active': activeSheet === 'contact' || (!activeSheet && isBaseActive('/lien-he', false)) }"
          :aria-expanded="activeSheet === 'contact'"
          @click="toggleSheet('contact')"
        >
          <span class="dock-item__icon"><PhoneCall :size="18" :stroke-width="1.9" /></span>
          <span class="dock-item__label">{{ t('navContact') }}</span>
        </button>

        <button
          type="button"
          class="dock-item"
          :class="{ 'is-active': activeSheet === 'menu' }"
          :aria-expanded="activeSheet === 'menu'"
          @click="toggleSheet('menu')"
        >
          <span class="dock-item__icon">
            <X v-if="activeSheet === 'menu'" :size="18" :stroke-width="2" />
            <Menu v-else :size="18" :stroke-width="1.9" />
          </span>
          <span class="dock-item__label">Menu</span>
        </button>
      </div>
    </nav>
  </div>
</template>

<script setup>
import { ref, computed, watch, onUnmounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import {
  Home,
  Building2,
  Armchair,
  BookOpen,
  Info,
  Compass,
  ImageDown,
  Phone,
  PhoneCall,
  Mail,
  MapPin,
  Clock,
  MessageSquareText,
  ArrowUpRight,
  Calculator,
  Menu,
  X,
} from 'lucide-vue-next'
import SocialPlatformIcon from './SocialPlatformIcon.vue'
import { useSiteStore, openConsultation } from '../services/cmsService.js'
import { useI18n } from '../composables/useI18n.js'
import { useScrollDock } from '../composables/useScrollDock.js'
import { extractLangAndPath } from '../../shared/i18n.js'
import { getActiveSocialLinks, getSocialPlatformMeta } from '../../shared/siteDefaults.js'
import { trackEvent, getPrimaryZaloUrl } from '../utils/tracking.js'

const route = useRoute()
const store = useSiteStore()
const { t, lp } = useI18n()
const { dockVisible, showDockNow, setDockSheetOpen } = useScrollDock()
const activeSheet = ref('') // '' | 'contact' | 'menu'

watch(activeSheet, (val) => {
  setDockSheetOpen(Boolean(val))
})

onUnmounted(() => {
  setDockSheetOpen(false)
})

const cleanPath = computed(() => extractLangAndPath(route.path || '/').basePath)
const primaryZaloUrl = computed(() => getPrimaryZaloUrl(store.settings))
const otherSocialLinks = computed(() =>
  getActiveSocialLinks(store.settings).filter((x) => x.platform !== 'zalo'),
)

const isProjectDetailRoute = computed(() => {
  const p = cleanPath.value
  return p.startsWith('/du-an/') && !p.startsWith('/du-an/danh-muc/')
})

const drawerItems = computed(() => [
  { base: '/', label: t('navHome'), icon: Home, exact: true },
  { base: '/du-an', label: t('navProjects'), icon: Building2 },
  { base: '/san-pham', label: t('navProducts'), icon: Armchair },
  { base: '/blog', label: t('navBlog'), icon: BookOpen },
  { base: '/gioi-thieu', label: t('navAbout'), icon: Info },
  { base: '/phong-thuy', label: t('navFengShui'), icon: Compass },
  { base: '/nen-hinh', label: t('navCompress'), icon: ImageDown },
  { base: '/lien-he', label: t('navContact'), icon: Mail },
])

function isBaseActive(base, exact = false) {
  if (exact) return cleanPath.value === '/'
  return cleanPath.value === base || cleanPath.value.startsWith(`${base}/`)
}

function toggleSheet(name) {
  activeSheet.value = activeSheet.value === name ? '' : name
}

function onQuoteClick() {
  activeSheet.value = ''
  const pricingEl = typeof document !== 'undefined' ? document.querySelector('[data-section-id="pricing"]') : null
  if (cleanPath.value === '/' && pricingEl) {
    pricingEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return
  }
  trackEvent('open_consult_modal', { source: 'mobile_dock_quote' })
  openConsultation(t('ctaQuote'))
}

function onSheetConsultClick() {
  activeSheet.value = ''
  trackEvent('open_consult_modal', { source: 'mobile_contact_sheet' })
  openConsultation(t('ctaConsult'))
}

function onZaloClick(source) {
  activeSheet.value = ''
  trackEvent('click_zalo', { source })
}

function onCallClick(source) {
  activeSheet.value = ''
  trackEvent('click_call', { source, hotline: store.settings.hotline || '' })
}

watch(
  () => route.fullPath,
  () => {
    activeSheet.value = ''
    showDockNow()
  },
)
</script>

<style scoped>
.mobile-dock,
.dock-sheet,
.dock-sheet-backdrop {
  display: none;
}

@media (max-width: 1120px) {
  .dock-sheet-backdrop {
    display: block;
    position: fixed;
    inset: 0;
    z-index: 84;
    background: rgba(11, 18, 28, 0.56);
    backdrop-filter: blur(4px);
  }

  .dock-sheet {
    display: block;
    position: fixed;
    left: 50%;
    bottom: calc(84px + env(safe-area-inset-bottom, 0px));
    z-index: 88;
    width: min(calc(100vw - 20px), 440px);
    max-height: calc(100dvh - 110px);
    overflow-y: auto;
    transform: translateX(-50%);
    background: var(--bg-cream);
    color: var(--navy);
    border: 1px solid var(--border-bronze);
    border-radius: 20px;
    padding: 18px 16px 16px;
    box-shadow: 0 24px 56px rgba(10, 18, 28, 0.34);
  }

  .dock-sheet__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 14px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--border);
  }

  .dock-sheet__eyebrow {
    display: block;
    font-size: 0.64rem;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--bronze);
  }

  .dock-sheet__head strong {
    font-family: var(--font-display);
    font-size: 1.12rem;
    color: var(--navy);
  }

  .dock-sheet__close {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    border: 1px solid var(--border-strong);
    background: var(--bg-surface);
    color: var(--navy);
    display: grid;
    place-items: center;
    cursor: pointer;
    flex-shrink: 0;
  }

  .dock-contact-primary {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-bottom: 12px;
  }

  .dock-contact-btn {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 11px 12px;
    border-radius: 12px;
    text-decoration: none;
    line-height: 1.25;
  }

  .dock-contact-btn small {
    display: block;
    font-size: 0.68rem;
    opacity: 0.85;
  }

  .dock-contact-btn strong {
    display: block;
    font-size: 0.84rem;
    font-weight: 700;
  }

  .dock-contact-btn--call {
    background: var(--band-dark);
    color: var(--ink-on-dark);
    border: 1px solid var(--border-bronze);
  }

  .dock-contact-btn--zalo {
    background: #0068ff;
    color: #fff;
  }

  .dock-contact-info {
    display: grid;
    gap: 8px;
    padding: 12px;
    border-radius: 12px;
    background: var(--bg-surface);
    border: 1px solid var(--border);
    margin-bottom: 10px;
  }

  .dock-info-row {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    font-size: 0.8rem;
    line-height: 1.45;
    color: var(--ink-muted);
  }

  .dock-info-row svg {
    flex-shrink: 0;
    margin-top: 2px;
    color: var(--bronze);
  }

  .dock-info-row a {
    color: var(--navy);
    font-weight: 600;
  }

  .dock-social-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 12px;
  }

  .dock-social-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px 5px 5px;
    border-radius: 999px;
    border: 1px solid var(--border-strong);
    background: var(--bg-surface);
    color: var(--navy);
    font-size: 0.74rem;
    font-weight: 600;
    text-decoration: none;
  }

  .dock-social-dot {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    flex-shrink: 0;
  }

  .dock-sheet__grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .dock-sheet__link {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid var(--border);
    background: var(--bg-surface);
    color: var(--navy);
    font-size: 0.86rem;
    font-weight: 600;
    text-decoration: none;
    transition: border-color 0.2s, background 0.2s, color 0.2s;
  }

  .dock-sheet__link.is-active {
    background: var(--band-dark);
    border-color: var(--bronze);
    color: var(--ink-on-dark);
  }

  .dock-sheet__link-icon {
    color: var(--bronze);
    display: grid;
    place-items: center;
    flex-shrink: 0;
  }

  .dock-sheet__foot {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    padding-top: 10px;
    border-top: 1px solid var(--border);
  }

  .dock-sheet__cta {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 10px 12px;
    border-radius: 10px;
    font-family: inherit;
    font-size: 0.8rem;
    font-weight: 700;
    text-decoration: none;
    cursor: pointer;
    border: 1px solid transparent;
  }

  .dock-sheet__cta--bronze {
    background: var(--bronze-grad);
    color: #fff;
  }

  .dock-sheet__cta--outline {
    background: var(--bg-surface);
    border-color: var(--border-strong);
    color: var(--navy);
  }

  .mobile-dock {
    display: block;
    position: fixed;
    left: 50%;
    bottom: calc(10px + env(safe-area-inset-bottom, 0px));
    z-index: 86;
    width: min(calc(100vw - 16px), 460px);
    transform: translate3d(-50%, 0, 0) scale(1);
    opacity: 1;
    transition:
      transform 0.42s cubic-bezier(0.22, 1, 0.36, 1),
      opacity 0.3s ease;
    will-change: transform, opacity;
  }

  .mobile-dock.is-hidden {
    transform: translate3d(-50%, calc(100% + 28px), 0) scale(0.95);
    opacity: 0;
    pointer-events: none;
  }

  .mobile-dock__pill {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    align-items: center;
    gap: 3px;
    padding: 6px 6px;
    border-radius: 999px;
    background: rgba(13, 22, 34, 0.94);
    background: color-mix(in srgb, var(--band-deep) 92%, transparent);
    backdrop-filter: blur(18px) saturate(145%);
    -webkit-backdrop-filter: blur(18px) saturate(145%);
    border: 1px solid var(--border-bronze);
    box-shadow:
      0 14px 36px rgba(0, 0, 0, 0.34),
      inset 0 1px 0 rgba(255, 255, 255, 0.08);
  }

  .dock-item {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    min-width: 0;
    padding: 7px 3px 6px;
    border-radius: 999px;
    border: none;
    background: transparent;
    color: var(--ink-on-dark-muted);
    text-decoration: none;
    cursor: pointer;
    font-family: inherit;
    transition:
      color 0.24s ease,
      background 0.24s ease,
      transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
    -webkit-tap-highlight-color: transparent;
  }

  .dock-item:active {
    transform: scale(0.93);
  }

  .dock-item__icon {
    display: grid;
    place-items: center;
    line-height: 1;
    transition: transform 0.24s ease;
  }

  .dock-item__label {
    display: block;
    max-width: 100%;
    padding: 0 2px;
    font-size: 0.66rem;
    font-weight: 600;
    line-height: 1.15;
    letter-spacing: 0.01em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .dock-item--quote {
    color: var(--bronze-bright);
  }

  .dock-item:hover {
    color: var(--ink-on-dark);
  }

  .dock-item.is-active {
    background: var(--bronze-grad);
    color: #fff;
    box-shadow: 0 6px 16px rgba(184, 142, 92, 0.36);
  }

  .dock-sheet-fade-enter-active,
  .dock-sheet-fade-leave-active {
    transition: opacity 0.22s ease;
  }
  .dock-sheet-fade-enter-from,
  .dock-sheet-fade-leave-to {
    opacity: 0;
  }

  .dock-sheet-slide-enter-active,
  .dock-sheet-slide-leave-active {
    transition: opacity 0.24s ease, transform 0.26s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .dock-sheet-slide-enter-from,
  .dock-sheet-slide-leave-to {
    opacity: 0;
    transform: translate(-50%, 16px) scale(0.97);
  }
}

@media (max-width: 370px) {
  .dock-item__label {
    font-size: 0.6rem;
  }
  .dock-contact-primary {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mobile-dock {
    transition: opacity 0.2s ease;
  }
}
</style>
