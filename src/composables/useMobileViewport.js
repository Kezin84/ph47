import { ref, onMounted, onBeforeUnmount } from 'vue'

/**
 * Reactive mobile viewport matcher (SSR-safe: always defaults false on server so SEO/crawlers receive full DOM).
 */
export function useMobileViewport(query = '(max-width: 720px)') {
  const isMobile = ref(false)
  let mql = null

  function sync(e) {
    isMobile.value = Boolean(e?.matches)
  }

  onMounted(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    mql = window.matchMedia(query)
    isMobile.value = mql.matches
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', sync)
    } else if (typeof mql.addListener === 'function') {
      mql.addListener(sync)
    }
  })

  onBeforeUnmount(() => {
    if (!mql) return
    if (typeof mql.removeEventListener === 'function') {
      mql.removeEventListener('change', sync)
    } else if (typeof mql.removeListener === 'function') {
      mql.removeListener(sync)
    }
    mql = null
  })

  return isMobile
}
