<template>
  <span ref="rootRef" class="tw-editorial" :class="{ 'is-illuminated': isIlluminated }">
    {{ text }}
  </span>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

defineProps({
  text: { type: String, default: '' },
  speed: { type: Number, default: 18 },
  startDelay: { type: Number, default: 110 },
})

// Text is ALWAYS visible immediately (never renders an empty dark screen on fast mobile scroll).
// Entering the viewport gently raises opacity from 0.72 -> 1 with zero layout shift.
const rootRef = ref(null)
const isIlluminated = ref(true)
let observer = null

onMounted(() => {
  if (
    typeof window === 'undefined' ||
    window.__PH47_PREVIEW_MODE__ ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
    typeof IntersectionObserver === 'undefined'
  ) {
    isIlluminated.value = true
    return
  }
  const el = rootRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
    isIlluminated.value = true
    return
  }
  isIlluminated.value = false
  observer = new IntersectionObserver(
    (entries) => {
      if (entries[0]?.isIntersecting) {
        isIlluminated.value = true
        observer?.disconnect()
        observer = null
      }
    },
    { threshold: 0.08, rootMargin: '120px 0px' },
  )
  observer.observe(el)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
})
</script>

<style scoped>
.tw-editorial {
  display: inline-block;
  width: 100%;
  opacity: 0.78;
  transform: translate3d(0, 6px, 0);
  transition:
    opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
}

.tw-editorial.is-illuminated {
  opacity: 1;
  transform: translate3d(0, 0, 0);
}

@media (prefers-reduced-motion: reduce) {
  .tw-editorial {
    opacity: 1;
    transform: none;
    transition: none;
  }
}
</style>
