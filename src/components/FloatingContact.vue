<template>
  <div
    ref="rootRef"
    class="floating-contact"
    :class="{ 'is-open': open, 'is-dock-up': dockVisible, 'is-sheet-hidden': dockSheetOpen }"
  >
    <transition name="fab-fade">
      <button
        v-if="showTop && !open"
        type="button"
        class="fab-top"
        aria-label="Top"
        @click="scrollToTop"
      >
        <ArrowUp :size="18" />
      </button>
    </transition>

    <transition name="fab-stack">
      <div v-if="open" class="fab-menu" role="menu">
        <button
          type="button"
          class="fab-item"
          style="--idx: 0"
          @click="onQuickConsult"
        >
          <span class="fab-item__label">{{ t('floatingQuickConsult') }}</span>
          <span class="fab-item__icon" style="background: var(--bronze)">
            <MessageSquareText :size="17" />
          </span>
        </button>

        <a
          v-if="store.settings.hotline"
          :href="`tel:${store.settings.hotlineRaw || store.settings.hotline}`"
          class="fab-item"
          style="--idx: 1"
          @click="onCallClick('fab_menu')"
        >
          <span class="fab-item__label">{{ t('ctaCall') }} {{ store.settings.hotline }}</span>
          <span class="fab-item__icon" style="background: var(--band-dark)">
            <Phone :size="17" />
          </span>
        </a>

        <a
          v-for="(item, i) in socialLinks"
          :key="item.id || i"
          :href="item.url"
          target="_blank"
          rel="noopener noreferrer"
          class="fab-item"
          :style="{ '--idx': i + 2 }"
          @click="onSocialClick(item)"
        >
          <span class="fab-item__label">{{ item.label }}</span>
          <span
            class="fab-item__icon"
            :style="{
              background: platformMeta(item.platform).bg,
              color: platformMeta(item.platform).iconColor,
            }"
          >
            <SocialPlatformIcon :platform="item.platform" :size="21" />
          </span>
        </a>

        <a
          v-if="store.settings.mapLink"
          :href="store.settings.mapLink"
          target="_blank"
          rel="noopener noreferrer"
          class="fab-item"
          :style="{ '--idx': socialLinks.length + 2 }"
          @click="open = false"
        >
          <span class="fab-item__label">{{ t('floatingMap') }}</span>
          <span class="fab-item__icon" style="background: #5f4632">
            <MapPin :size="17" />
          </span>
        </a>
      </div>
    </transition>

    <!-- 1-Tap Direct Floating Zalo Button (always visible when menu is collapsed) -->
    <transition name="fab-fade">
      <a
        v-if="!open && primaryZaloUrl"
        :href="primaryZaloUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="fab-zalo"
        aria-label="Chat Zalo tư vấn thiết kế PH47 DESIGN"
        @click="onZaloDirectClick"
      >
        <span class="fab-zalo__pulse" aria-hidden="true"></span>
        <span class="fab-zalo__core">
          <SocialPlatformIcon platform="zalo" :size="24" />
        </span>
        <span class="fab-zalo__tip">Chat Zalo ngay</span>
      </a>
    </transition>

    <button
      type="button"
      class="fab-main"
      :aria-expanded="open"
      :aria-label="open ? t('closeLabel') : t('floatingLabel')"
      @click.stop="open = !open"
    >
      <span v-show="!open" class="fab-pulse fab-pulse--1" aria-hidden="true"></span>
      <span v-show="!open" class="fab-pulse fab-pulse--2" aria-hidden="true"></span>
      <span class="fab-main__core">
        <X v-show="open" :size="22" class="fab-icon-svg" />
        <PhoneCall v-show="!open" :size="21" class="fab-ring-icon fab-icon-svg" />
      </span>
      <span v-show="!open" class="fab-pill-label">{{ t('floatingLabel') }}</span>
    </button>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { PhoneCall, Phone, MessageSquareText, MapPin, X, ArrowUp } from 'lucide-vue-next'
import SocialPlatformIcon from './SocialPlatformIcon.vue'
import { useSiteStore, openConsultation } from '../services/cmsService.js'
import { useI18n } from '../composables/useI18n.js'
import { useScrollDock } from '../composables/useScrollDock.js'
import { getSocialPlatformMeta, getActiveSocialLinks } from '../../shared/siteDefaults.js'
import { trackEvent, getPrimaryZaloUrl } from '../utils/tracking.js'

const store = useSiteStore()
const { t } = useI18n()
const { dockVisible, dockSheetOpen } = useScrollDock()
const open = ref(false)
const showTop = ref(false)
const rootRef = ref(null)

watch(dockSheetOpen, (isOpen) => {
  if (isOpen) open.value = false
})

const socialLinks = computed(() => getActiveSocialLinks(store.settings))
const primaryZaloUrl = computed(() => getPrimaryZaloUrl(store.settings))

function onQuickConsult() {
  open.value = false
  trackEvent('open_consult_modal', { source: 'fab_menu' })
  openConsultation(t('floatingQuickConsult'))
}

function onCallClick(source) {
  open.value = false
  trackEvent('click_call', { source, hotline: store.settings.hotline || '' })
}

function onZaloDirectClick() {
  trackEvent('click_zalo', { source: 'floating_zalo_direct' })
}

function onSocialClick(item) {
  open.value = false
  if (item?.platform === 'zalo') {
    trackEvent('click_zalo', { source: 'fab_menu' })
  }
}

function platformMeta(key) {
  return getSocialPlatformMeta(key)
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function onScroll() {
  showTop.value = (window.scrollY || 0) > 420
}

function onDocPointerDown(e) {
  if (!open.value || !rootRef.value) return
  const path = typeof e.composedPath === 'function' ? e.composedPath() : []
  if (path.includes(rootRef.value) || rootRef.value.contains(e.target)) return
  open.value = false
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('pointerdown', onDocPointerDown)
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  document.removeEventListener('pointerdown', onDocPointerDown)
})
</script>

<style scoped>
.floating-contact {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 80;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 12px;
  transition:
    bottom 0.42s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.22s ease,
    transform 0.22s ease;
}

.floating-contact.is-sheet-hidden {
  opacity: 0;
  pointer-events: none;
  transform: translateY(10px);
}

.fab-top {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  backdrop-filter: blur(8px);
  color: var(--navy);
  display: grid;
  place-items: center;
  cursor: pointer;
  box-shadow: var(--shadow-sm);
  transition: all 0.25s ease;
}

.fab-top:hover {
  background: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
  transform: translateY(-2px);
}

.fab-menu {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
  max-height: 68vh;
  overflow-y: auto;
  padding: 4px 2px 4px 8px;
  scrollbar-width: none;
}

.fab-menu::-webkit-scrollbar {
  display: none;
}

.fab-item {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
  text-decoration: none;
  animation: fabPopIn 0.34s cubic-bezier(0.22, 1, 0.36, 1) backwards;
  animation-delay: calc(var(--idx, 0) * 42ms);
}

.fab-item__label {
  padding: 7px 13px;
  background: var(--bg-surface);
  color: var(--navy);
  border: 1px solid var(--border-strong);
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 600;
  box-shadow: var(--shadow-md);
  white-space: nowrap;
  transition: transform 0.2s, border-color 0.2s;
}

.fab-item:hover .fab-item__label {
  transform: translateX(-3px);
  border-color: var(--bronze);
}

.fab-item__icon {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  color: #fff;
  display: grid;
  place-items: center;
  box-shadow: 0 8px 22px rgba(17, 27, 42, 0.24);
  transition: transform 0.22s ease;
}

.fab-item__short {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.fab-item:hover .fab-item__icon {
  transform: scale(1.08);
}

.fab-zalo {
  position: relative;
  display: inline-flex;
  align-items: center;
  padding: 4px;
  text-decoration: none;
}

.fab-zalo__core {
  position: relative;
  z-index: 2;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: linear-gradient(135deg, #0078ff 0%, #005de0 100%);
  color: #fff;
  border: 2px solid rgba(255, 255, 255, 0.85);
  display: grid;
  place-items: center;
  box-shadow: 0 10px 26px rgba(0, 104, 255, 0.36);
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease;
}

.fab-zalo:hover .fab-zalo__core {
  transform: scale(1.08);
  box-shadow: 0 14px 32px rgba(0, 104, 255, 0.48);
}

.fab-zalo__pulse {
  position: absolute;
  right: 4px;
  top: 4px;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  border: 1.5px solid rgba(0, 120, 255, 0.65);
  pointer-events: none;
  animation: fabRipple 3.2s cubic-bezier(0.2, 0.7, 0.4, 1) infinite;
}

.fab-zalo__tip {
  position: absolute;
  right: 64px;
  padding: 5px 12px;
  border-radius: 999px;
  background: #0068ff;
  color: #fff;
  font-size: 0.76rem;
  font-weight: 700;
  white-space: nowrap;
  box-shadow: 0 8px 20px rgba(0, 104, 255, 0.28);
  opacity: 0;
  transform: translateX(6px);
  pointer-events: none;
  transition: opacity 0.22s ease, transform 0.22s ease;
}

.fab-zalo:hover .fab-zalo__tip {
  opacity: 1;
  transform: translateX(0);
}

@media (max-width: 1120px) {
  /* Keep compact 1-tap floating Zalo visible right above FAB on mobile too */
  .fab-zalo__core,
  .fab-zalo__pulse {
    width: 48px;
    height: 48px;
  }
  .fab-zalo__tip {
    display: none;
  }
}

.fab-main {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 6px;
  background: transparent;
  border: none;
  cursor: pointer;
}

.fab-main__core {
  position: relative;
  z-index: 2;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--band-dark) 0%, var(--band-deep) 100%);
  color: var(--ink-on-dark);
  border: 2px solid var(--bronze-light);
  display: grid;
  place-items: center;
  box-shadow: 0 12px 30px rgba(17, 27, 42, 0.34);
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), background 0.25s;
}

.fab-main:hover .fab-main__core {
  transform: scale(1.06);
  background: var(--bronze-grad);
}

.fab-pill-label {
  position: absolute;
  right: 70px;
  padding: 6px 13px;
  border-radius: 999px;
  background: var(--band-dark);
  color: var(--ink-on-dark);
  border: 1px solid var(--border-bronze);
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  white-space: nowrap;
  box-shadow: var(--shadow-md);
  animation: fabFloat 3.4s ease-in-out infinite;
}

.fab-pulse {
  position: absolute;
  right: 6px;
  top: 6px;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  border: 1.5px solid var(--bronze-light);
  pointer-events: none;
  animation: fabRipple 2.8s cubic-bezier(0.2, 0.7, 0.4, 1) infinite;
}

.fab-pulse--2 {
  animation-delay: 1.4s;
}

.fab-icon-svg {
  pointer-events: none;
}

.fab-ring-icon {
  animation: fabRing 3.6s ease-in-out infinite;
}

@keyframes fabRipple {
  0% { transform: scale(1); opacity: 0.72; }
  100% { transform: scale(1.62); opacity: 0; }
}

@keyframes fabRing {
  0%, 72%, 100% { transform: rotate(0deg); }
  78% { transform: rotate(-14deg); }
  84% { transform: rotate(14deg); }
  90% { transform: rotate(-9deg); }
  95% { transform: rotate(7deg); }
}

@keyframes fabFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-3px); }
}

@keyframes fabPopIn {
  from { opacity: 0; transform: translateY(12px) scale(0.94); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.fab-fade-enter-active,
.fab-fade-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease;
}

.fab-fade-enter-from,
.fab-fade-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

.fab-stack-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.fab-stack-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (max-width: 1120px) {
  .floating-contact {
    right: 16px;
    bottom: calc(18px + env(safe-area-inset-bottom, 0px));
  }
  .floating-contact.is-dock-up,
  .floating-contact.is-open {
    bottom: calc(86px + env(safe-area-inset-bottom, 0px));
  }
}

@media (max-width: 600px) {
  .floating-contact {
    right: 14px;
  }
  .fab-pill-label {
    display: none;
  }
  .fab-menu {
    max-height: 54vh;
  }
}
</style>
