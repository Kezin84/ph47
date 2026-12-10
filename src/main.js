import { createApp } from 'vue'
import App from './App.vue'
import router from './router/index.js'
import { hydrateInitialCmsSync, loadCmsData, applyPreviewSettings, useSiteStore } from './services/cmsService.js'
import { applyDocumentTheme } from './composables/useTheme.js'
import { revealDirective } from './directives/reveal.js'
import './style.css'

const isAdminPath = typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')
const isPreviewIframe = typeof window !== 'undefined' && window.location.search.includes('__preview=1')

// 1. Synchronously hydrate live Edge SSR / cached data so Frame 0 has real content & exact theme immediately
hydrateInitialCmsSync()
if (typeof window !== 'undefined') {
  applyDocumentTheme(useSiteStore().settings, isAdminPath)
}

// 2. Wait for initial route resolution before mounting so Frame 0 paints the real view
// immediately (eliminates empty <main> white flash & footer jump on direct/new-tab loads)
const app = createApp(App)
app.use(router)
app.directive('reveal', revealDirective)
router
  .isReady()
  .catch(() => {})
  .finally(() => {
    app.mount('#app')
  })

// 3. Silently refresh live data from Firebase RTDB REST in the background
// (Skip on /admin until Firebase Auth resolves, and don't force-refetch inside ?__preview=1 iframe)
if (!isAdminPath) {
  loadCmsData(!isPreviewIframe)
}

// 4. Live CMS Preview Bridge (only active inside Admin's ?__preview=1 iframe)
if (isPreviewIframe) {
  window.__PH47_PREVIEW_MODE__ = true

  let activeHighlightEl = null
  let activeBadgeEl = null
  let repositionTimer = null

  function clearPreviewHighlight() {
    if (repositionTimer) {
      clearTimeout(repositionTimer)
      repositionTimer = null
    }
    if (activeHighlightEl) {
      activeHighlightEl.classList.remove('ph47-pv-highlight')
      activeHighlightEl = null
    }
    if (activeBadgeEl) {
      activeBadgeEl.remove()
      activeBadgeEl = null
    }
  }

  function positionBadge(el, label) {
    if (!el || !label) return
    const rect = el.getBoundingClientRect()
    if (!activeBadgeEl) {
      activeBadgeEl = document.createElement('div')
      activeBadgeEl.className = 'ph47-pv-badge'
      document.body.appendChild(activeBadgeEl)
    }
    activeBadgeEl.textContent = `✎ ${label}`
    const top = Math.max(8, rect.top + window.scrollY - 30)
    const left = Math.max(10, Math.min(window.innerWidth - 260, rect.left + window.scrollX))
    activeBadgeEl.style.top = `${top}px`
    activeBadgeEl.style.left = `${left}px`
  }

  function scrollIframeOnly(el, align = 'center') {
    if (!el) return
    const rect = el.getBoundingClientRect()
    const elTop = rect.top + window.scrollY
    const targetTop =
      align === 'start'
        ? Math.max(0, elTop - 84)
        : Math.max(0, elTop - Math.max(84, (window.innerHeight - rect.height) / 2))
    window.scrollTo({ top: targetTop, behavior: 'smooth' })
  }

  function applyPreviewHighlight({ fieldKey = '', sectionId = '', label = '' }) {
    let target = null
    if (fieldKey) {
      target = document.querySelector(`[data-cms-field="${CSS.escape(fieldKey)}"]`)
    }
    if (!target && sectionId) {
      target = document.querySelector(`[data-section-id="${CSS.escape(sectionId)}"]`)
    }
    if (!target) {
      clearPreviewHighlight()
      return
    }
    if (activeHighlightEl === target) {
      scrollIframeOnly(target, 'center')
      positionBadge(target, label)
      return
    }

    clearPreviewHighlight()
    activeHighlightEl = target
    target.classList.add('ph47-pv-highlight')
    scrollIframeOnly(target, 'center')
    positionBadge(target, label)
    repositionTimer = setTimeout(() => {
      if (activeHighlightEl === target) positionBadge(target, label)
    }, 320)
  }

  window.addEventListener('message', (event) => {
    if (event.origin !== window.location.origin) return
    const msg = event.data
    if (!msg || typeof msg !== 'object') return

    if (msg.type === 'PH47_PREVIEW_SETTINGS' && msg.settings) {
      applyPreviewSettings(msg.settings)
      applyDocumentTheme(msg.settings, false)
      if (activeHighlightEl && activeBadgeEl) {
        const lbl = activeBadgeEl.textContent.replace(/^✎\s*/, '')
        requestAnimationFrame(() => positionBadge(activeHighlightEl, lbl))
      }
    } else if (msg.type === 'PH47_PREVIEW_NAVIGATE' && typeof msg.path === 'string') {
      if (router.currentRoute.value.path !== msg.path) {
        clearPreviewHighlight()
        router.replace({ path: msg.path, query: { __preview: '1' } })
      }
    } else if (msg.type === 'PH47_PREVIEW_HIGHLIGHT') {
      applyPreviewHighlight(msg)
    } else if (msg.type === 'PH47_PREVIEW_CLEAR_HIGHLIGHT') {
      clearPreviewHighlight()
    } else if (msg.type === 'PH47_PREVIEW_SCROLL' && msg.sectionId) {
      const target = document.querySelector(`[data-section-id="${CSS.escape(msg.sectionId)}"]`)
      if (target) scrollIframeOnly(target, 'start')
    }
  })

  if (window.parent && window.parent !== window) {
    document.addEventListener('click', (e) => {
      const target = e.target
      if (!target || typeof target.closest !== 'function') return
      const fieldEl = target.closest('[data-cms-field]')
      const interactiveEl = target.closest('a, button, input, select, textarea, label')
      if (interactiveEl) {
        // If clicking an editable CTA button/link itself inside live preview, jump to its editor instead of navigating away
        if (fieldEl && fieldEl === interactiveEl) {
          e.preventDefault()
        } else {
          return
        }
      }
      const sectionEl = target.closest('[data-section-id]')
      let area = ''
      if (target.closest('.footer-bottom') || target.closest('.header-logo')) {
        area = 'brand'
      } else if (target.closest('.footer-tagline')) {
        area = 'footer-tagline'
      }
      const fieldKey = fieldEl?.getAttribute('data-cms-field') || ''
      const sectionId = sectionEl?.getAttribute('data-section-id') || ''
      if (fieldKey || sectionId || area) {
        window.parent.postMessage(
          { type: 'PH47_PREVIEW_ELEMENT_CLICK', fieldKey, sectionId, area },
          window.location.origin,
        )
      }
    })
    window.parent.postMessage({ type: 'PH47_PREVIEW_READY' }, window.location.origin)
  }
}
