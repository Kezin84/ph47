<template>
  <span ref="rootRef" class="tw-wrap">
    <span class="tw-ghost">{{ text }}</span>
    <span class="tw-live" aria-hidden="true">
      <span>{{ displayed }}</span>
      <span
        v-if="showCursor"
        class="tw-cursor"
        :class="{ 'is-typing': isTyping, 'is-done': isDone }"
      ></span>
    </span>
  </span>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  text: { type: String, default: '' },
  speed: { type: Number, default: 18 }, // ms per character (fast, crisp luxury cadence)
  startDelay: { type: Number, default: 110 },
})

const rootRef = ref(null)
const charCount = ref(0)
const hasStarted = ref(false)
const isTyping = ref(false)
const isDone = ref(false)
const hideCursorAfterDone = ref(false)

let observer = null
let rafId = 0
let delayTimer = 0
let cursorTimer = 0

const displayed = computed(() => {
  const full = String(props.text || '')
  if (isDone.value) return full
  return full.slice(0, charCount.value)
})

const showCursor = computed(() => hasStarted.value && !hideCursorAfterDone.value)

function isInstantMode() {
  if (typeof window === 'undefined') return true
  if (window.__PH47_PREVIEW_MODE__ || window.location.search.includes('__preview=1')) return true
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true
  return false
}

function stopTimers() {
  if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = 0
  }
  if (delayTimer) {
    clearTimeout(delayTimer)
    delayTimer = 0
  }
  if (cursorTimer) {
    clearTimeout(cursorTimer)
    cursorTimer = 0
  }
}

function revealImmediately() {
  stopTimers()
  const full = String(props.text || '')
  hasStarted.value = true
  charCount.value = full.length
  isTyping.value = false
  isDone.value = true
  hideCursorAfterDone.value = true
}

function startTyping() {
  stopTimers()
  const full = String(props.text || '')
  if (!full || isInstantMode()) {
    revealImmediately()
    return
  }

  hasStarted.value = true
  charCount.value = 0
  isTyping.value = true
  isDone.value = false
  hideCursorAfterDone.value = false

  delayTimer = window.setTimeout(() => {
    const msPerChar = Math.max(8, Number(props.speed) || 18)
    let startTime = 0

    const tick = (now) => {
      if (!startTime) startTime = now
      const elapsed = now - startTime
      const target = Math.min(full.length, Math.floor(elapsed / msPerChar) + 1)
      charCount.value = target

      if (target < full.length) {
        rafId = requestAnimationFrame(tick)
      } else {
        rafId = 0
        isTyping.value = false
        isDone.value = true
        cursorTimer = window.setTimeout(() => {
          hideCursorAfterDone.value = true
        }, 720)
      }
    }

    rafId = requestAnimationFrame(tick)
  }, Math.max(0, Number(props.startDelay) || 0))
}

watch(
  () => props.text,
  () => {
    if (isInstantMode()) {
      revealImmediately()
    } else if (hasStarted.value) {
      startTyping()
    }
  },
)

onMounted(() => {
  if (isInstantMode() || typeof IntersectionObserver === 'undefined') {
    revealImmediately()
    return
  }
  const el = rootRef.value
  if (!el) {
    startTyping()
    return
  }

  const rect = el.getBoundingClientRect()
  if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
    startTyping()
    return
  }

  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          observer?.disconnect()
          observer = null
          startTyping()
          break
        }
      }
    },
    { threshold: 0.25 },
  )
  observer.observe(el)
})

onBeforeUnmount(() => {
  stopTimers()
  if (observer) {
    observer.disconnect()
    observer = null
  }
})
</script>

<style scoped>
.tw-wrap {
  position: relative;
  display: inline-block;
  width: 100%;
}

.tw-ghost {
  display: block;
  visibility: hidden;
  user-select: none;
}

.tw-live {
  position: absolute;
  inset: 0;
  display: block;
}

.tw-cursor {
  display: inline-block;
  width: 2px;
  height: 1.02em;
  margin-left: 3px;
  vertical-align: -0.14em;
  border-radius: 2px;
  background: var(--bronze-bright);
  box-shadow: 0 0 12px rgba(229, 201, 159, 0.78);
  transition: opacity 0.55s ease;
}

.tw-cursor.is-typing {
  animation: twBlink 0.72s step-end infinite;
}

.tw-cursor.is-done {
  opacity: 0;
  animation: none;
}

@keyframes twBlink {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.15;
  }
}
</style>
