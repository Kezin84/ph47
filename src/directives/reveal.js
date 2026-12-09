/**
 * Silky 60fps architectural scroll-reveal directive (`v-reveal`)
 * - Uses GPU-only opacity + translate3d
 * - Double-rAF guarantees smooth entrance for above-the-fold elements without snapping
 * - Cleans up `will-change` after animation completes to avoid GPU layer bloat
 */
export const revealDirective = {
  mounted(el, binding) {
    const val = binding.value
    const delay = typeof val === 'number' ? val : Number(val?.delay || 0)
    const y = typeof val === 'object' && val?.y !== undefined ? Number(val.y) : 18

    el.classList.add('reveal')
    if (delay > 0) el.style.setProperty('--reveal-delay', `${delay}ms`)
    if (y !== 18) el.style.setProperty('--reveal-y', `${y}px`)

    if (
      typeof window === 'undefined' ||
      !('IntersectionObserver' in window) ||
      window.__PH47_PREVIEW_MODE__ ||
      window.location.search.includes('__preview=1')
    ) {
      el.classList.add('is-visible', 'is-settled')
      return
    }

    const revealNow = () => {
      if (el.classList.contains('is-visible')) return
      el.classList.add('is-visible')
      const onEnd = (e) => {
        if (e.target === el && (e.propertyName === 'transform' || e.propertyName === 'opacity')) {
          el.classList.add('is-settled')
          el.removeEventListener('transitionend', onEnd)
        }
      }
      el.addEventListener('transitionend', onEnd)
    }

    // If element is already inside initial viewport (e.g. Hero / Banner), trigger smoothly after 1 painted frame
    const rect = el.getBoundingClientRect()
    if (rect.top < window.innerHeight * 0.98 && rect.bottom > 0) {
      requestAnimationFrame(() => {
        requestAnimationFrame(revealNow)
      })
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            requestAnimationFrame(revealNow)
            observer.unobserve(el)
          }
        }
      },
      {
        threshold: 0.02,
        rootMargin: '0px 0px -12px 0px',
      },
    )

    el._ph47RevealObserver = observer
    observer.observe(el)

    // Safety check after route scroll reset completes
    el._ph47RevealTimer = window.setTimeout(() => {
      if (!el.isConnected || el.classList.contains('is-visible')) return
      const r = el.getBoundingClientRect()
      if (r.top < window.innerHeight * 0.98 && r.bottom > 0) {
        revealNow()
        observer.unobserve(el)
      }
    }, 220)
  },
  unmounted(el) {
    if (el._ph47RevealTimer) {
      clearTimeout(el._ph47RevealTimer)
      delete el._ph47RevealTimer
    }
    if (el._ph47RevealObserver) {
      el._ph47RevealObserver.disconnect()
      delete el._ph47RevealObserver
    }
  },
}
