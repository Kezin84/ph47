import { computed } from 'vue'
import { useSiteStore } from '../services/cmsService.js'
import { resolveThemeConfig, buildThemeStyleCss } from '../../shared/themes.js'

export function applyDocumentTheme(settings = {}, isAdminRoute = false) {
  if (typeof document === 'undefined') return
  const root = document.documentElement

  if (isAdminRoute) {
    root.removeAttribute('data-site-theme')
    root.removeAttribute('data-theme-id')
    root.removeAttribute('data-theme-mode')
    return
  }

  const resolved = resolveThemeConfig(settings)
  root.setAttribute('data-site-theme', 'active')
  root.setAttribute('data-theme-id', resolved.id)
  root.setAttribute('data-theme-mode', resolved.isDark ? 'dark' : 'light')

  let styleEl = document.head.querySelector('#ph47-theme-vars')
  if (!styleEl) {
    styleEl = document.createElement('style')
    styleEl.id = 'ph47-theme-vars'
    document.head.appendChild(styleEl)
  }
  const css = buildThemeStyleCss(settings)
  if (styleEl.textContent !== css) {
    styleEl.textContent = css
  }

  const fontUrl = resolved.font?.googleFontsUrl || ''
  let linkEl = document.head.querySelector('#ph47-theme-font')
  if (fontUrl) {
    if (!linkEl) {
      linkEl = document.createElement('link')
      linkEl.id = 'ph47-theme-font'
      linkEl.rel = 'stylesheet'
      document.head.appendChild(linkEl)
    }
    if (linkEl.getAttribute('href') !== fontUrl) {
      linkEl.setAttribute('href', fontUrl)
    }
  } else if (linkEl) {
    linkEl.remove()
  }
}

export function useSiteTheme() {
  const store = useSiteStore()
  const theme = computed(() => resolveThemeConfig(store.settings))
  const isDarkTheme = computed(() => Boolean(theme.value.isDark))
  return { theme, isDarkTheme }
}
