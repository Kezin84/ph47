/**
 * Gentle architectural scroll-reveal directive (`v-reveal`)
 * Usage:
 *   v-reveal
 *   v-reveal="120"                -> 120ms stagger delay
 *   v-reveal="{ delay: 150, y: 32 }"
 */
export const revealDirective = {
  mounted(el, binding) {
    const val = binding.value
    const delay = typeof val === 'number' ? val : Number(val?.delay || 0)
    const y = typeof val === 'object' && val?.y !== undefined ? Number(val.y) : 26

    el.classList.add('reveal')
    if (delay > 0) el.style.setProperty('--reveal-delay', `${delay}ms`)
    if (y !== 26) el.style.setProperty('--reveal-y', `${y}px`)

    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      el.classList.add('is-visible')
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.classList.add('is-visible')
            observer.unobserve(el)
          }
        }
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -36px 0px',
      },
    )

    el._ph47RevealObserver = observer
    observer.observe(el)
  },
  unmounted(el) {
    if (el._ph47RevealObserver) {
      el._ph47RevealObserver.disconnect()
      delete el._ph47RevealObserver
    }
  },
}
