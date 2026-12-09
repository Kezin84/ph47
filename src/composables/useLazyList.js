import { ref, computed, watch } from 'vue'

/**
 * Progressive client-side list lazy loader (infinite scroll + load-more fallback).
 * Prevents DOM bloat when Projects, Products, or Blog grow to hundreds of items.
 */
export function useLazyList(sourceRef, { initial = 12, step = 12, resetDeps = [] } = {}) {
  const limit = ref(initial)

  if (Array.isArray(resetDeps) && resetDeps.length) {
    watch(resetDeps, () => {
      limit.value = initial
    })
  }

  const totalCount = computed(() => (Array.isArray(sourceRef.value) ? sourceRef.value.length : 0))
  const visibleCount = computed(() => Math.min(limit.value, totalCount.value))
  const visibleItems = computed(() =>
    Array.isArray(sourceRef.value) ? sourceRef.value.slice(0, limit.value) : [],
  )
  const hasMore = computed(() => visibleCount.value < totalCount.value)

  function loadMore() {
    if (hasMore.value) {
      limit.value += step
    }
  }

  return {
    visibleItems,
    visibleCount,
    totalCount,
    hasMore,
    loadMore,
  }
}
