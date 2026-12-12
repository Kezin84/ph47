import { ref, onMounted, onUnmounted } from 'vue'

const dockVisible = ref(true)
const dockSheetOpen = ref(false)

export function setDockSheetOpen(val) {
  dockSheetOpen.value = Boolean(val)
}

let activeSubscribers = 0
let lastY = 0
let accumDelta = 0
let rafId = 0

function updateScrollDock() {
  rafId = 0
  if (typeof window === 'undefined') return
  const y = Math.max(0, window.scrollY || window.pageYOffset || 0)
  const docEl = document.documentElement
  const maxScroll = Math.max(0, (docEl?.scrollHeight || 0) - window.innerHeight)

  // Always show near top or bottom of page
  if (y <= 44 || (maxScroll > 140 && y >= maxScroll - 64)) {
    dockVisible.value = true
    lastY = y
    accumDelta = 0
    return
  }

  const diff = y - lastY
  lastY = y

  // Reset accumulator on direction reversal for crisp responsiveness
  if ((diff > 0 && accumDelta < 0) || (diff < 0 && accumDelta > 0)) {
    accumDelta = 0
  }
  accumDelta += diff

  if (accumDelta > 14 && y > 72) {
    dockVisible.value = false
    accumDelta = 0
  } else if (accumDelta < -7) {
    dockVisible.value = true
    accumDelta = 0
  }
}

function onScroll() {
  if (!rafId) {
    rafId = window.requestAnimationFrame(updateScrollDock)
  }
}

export function showDockNow() {
  dockVisible.value = true
  accumDelta = 0
  if (typeof window !== 'undefined') {
    lastY = Math.max(0, window.scrollY || 0)
  }
}

export function useScrollDock() {
  onMounted(() => {
    if (typeof window === 'undefined') return
    activeSubscribers += 1
    if (activeSubscribers === 1) {
      lastY = Math.max(0, window.scrollY || 0)
      dockVisible.value = true
      window.addEventListener('scroll', onScroll, { passive: true })
    }
  })

  onUnmounted(() => {
    if (typeof window === 'undefined') return
    activeSubscribers = Math.max(0, activeSubscribers - 1)
    if (activeSubscribers === 0) {
      window.removeEventListener('scroll', onScroll)
      if (rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
    }
  })

  return {
    dockVisible,
    dockSheetOpen,
    showDockNow,
    setDockSheetOpen,
  }
}
