<template>
  <nav
    class="mobile-dock"
    :class="{ 'is-hidden': !dockVisible }"
    aria-label="Mobile navigation dock"
  >
    <div class="mobile-dock__pill">
      <RouterLink
        v-for="item in navItems"
        :key="item.base"
        :to="lp(item.base)"
        class="dock-item"
        :class="{ 'is-active': isItemActive(item) }"
        :aria-current="isItemActive(item) ? 'page' : undefined"
      >
        <span class="dock-item__icon">
          <component :is="item.icon" :size="18" :stroke-width="1.9" />
        </span>
        <span class="dock-item__label">{{ item.label }}</span>
      </RouterLink>
    </div>
  </nav>
</template>

<script setup>
import { computed, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { Home, Building2, Armchair, BookOpen, Info, Compass, ImageDown } from 'lucide-vue-next'
import { useI18n } from '../composables/useI18n.js'
import { useScrollDock } from '../composables/useScrollDock.js'
import { extractLangAndPath } from '../../shared/i18n.js'

const route = useRoute()
const { t, lp } = useI18n()
const { dockVisible, showDockNow } = useScrollDock()

const navItems = computed(() => [
  { base: '/', label: t('navHome'), icon: Home, exact: true },
  { base: '/du-an', label: t('navProjects'), icon: Building2 },
  { base: '/san-pham', label: t('navProducts'), icon: Armchair },
  { base: '/blog', label: t('navBlog'), icon: BookOpen },
  { base: '/gioi-thieu', label: t('navAbout'), icon: Info },
  { base: '/phong-thuy', label: t('navFengShui'), icon: Compass },
  { base: '/nen-hinh', label: t('navCompress'), icon: ImageDown },
])

const cleanPath = computed(() => extractLangAndPath(route.path || '/').basePath)

function isItemActive(item) {
  if (item.exact) return cleanPath.value === '/'
  return cleanPath.value === item.base || cleanPath.value.startsWith(`${item.base}/`)
}

watch(
  () => route.fullPath,
  () => {
    showDockNow()
  },
)
</script>

<style scoped>
.mobile-dock {
  display: none;
}

@media (max-width: 1120px) {
  .mobile-dock {
    display: block;
    position: fixed;
    left: 50%;
    bottom: calc(12px + env(safe-area-inset-bottom, 0px));
    z-index: 78;
    width: min(calc(100vw - 12px), 520px);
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
    grid-template-columns: repeat(7, minmax(0, 1fr));
    align-items: center;
    gap: 2px;
    padding: 6px 6px;
    border-radius: 999px;
    background: rgba(13, 22, 34, 0.9);
    background: color-mix(in srgb, var(--band-deep) 88%, transparent);
    backdrop-filter: blur(18px) saturate(145%);
    -webkit-backdrop-filter: blur(18px) saturate(145%);
    border: 1px solid var(--border-bronze);
    box-shadow:
      0 14px 36px rgba(0, 0, 0, 0.32),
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
    padding: 7px 2px 6px;
    border-radius: 999px;
    color: var(--ink-on-dark-muted);
    text-decoration: none;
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
    font-size: 0.62rem;
    font-weight: 600;
    line-height: 1.15;
    letter-spacing: 0.01em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .dock-item:hover {
    color: var(--ink-on-dark);
  }

  .dock-item.is-active {
    background: var(--bronze-grad);
    color: #fff;
    box-shadow: 0 6px 16px rgba(184, 142, 92, 0.36);
  }

  .dock-item.is-active .dock-item__icon {
    transform: translateY(-1px);
  }
}

@media (max-width: 370px) {
  .dock-item__label {
    font-size: 0.56rem;
  }
  .mobile-dock__pill {
    padding: 5px 4px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mobile-dock {
    transition: opacity 0.2s ease;
  }
}
</style>
