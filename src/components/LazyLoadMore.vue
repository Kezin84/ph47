<template>
  <div v-if="hasMore" ref="sentinelRef" class="lazy-more-wrap">
    <div class="lazy-progress">
      <span class="lazy-progress__text">
        {{ labels.showing }} <strong>{{ visibleCount }}</strong> / {{ totalCount }}
      </span>
      <span class="lazy-progress__bar" aria-hidden="true">
        <i :style="{ width: `${progressPct}%` }"></i>
      </span>
    </div>
    <button type="button" class="btn btn--outline lazy-more-btn" @click="$emit('load-more')">
      {{ labels.loadMore }} (+{{ nextBatchCount }})
    </button>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useI18n } from '../composables/useI18n.js'

const props = defineProps({
  visibleCount: { type: Number, required: true },
  totalCount: { type: Number, required: true },
  step: { type: Number, default: 12 },
})

const emit = defineEmits(['load-more'])
const { lang } = useI18n()

const sentinelRef = ref(null)
let observer = null
let cooldownTimer = null

const hasMore = computed(() => props.visibleCount < props.totalCount)
const nextBatchCount = computed(() => Math.min(props.step, Math.max(0, props.totalCount - props.visibleCount)))
const progressPct = computed(() =>
  props.totalCount > 0 ? Math.min(100, Math.round((props.visibleCount / props.totalCount) * 100)) : 0,
)

const LABELS = {
  vi: { showing: 'Đang hiển thị', loadMore: 'Xem thêm' },
  en: { showing: 'Showing', loadMore: 'Load more' },
  zh: { showing: '已显示', loadMore: '加载更多' },
  ko: { showing: '표시 중', loadMore: '더 보기' },
  ja: { showing: '表示中', loadMore: 'もっと見る' },
  de: { showing: 'Angezeigt', loadMore: 'Mehr laden' },
}
const labels = computed(() => LABELS[lang.value] || LABELS.en)

function bindObserver() {
  disconnectObserver()
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return
  if (!sentinelRef.value || !hasMore.value) return
  observer = new IntersectionObserver(
    (entries) => {
      if (entries[0]?.isIntersecting && hasMore.value && !cooldownTimer) {
        emit('load-more')
        // Small cooldown prevents jumping multiple batches in a single layout frame
        cooldownTimer = setTimeout(() => {
          cooldownTimer = null
        }, 220)
      }
    },
    { rootMargin: '320px 0px' },
  )
  observer.observe(sentinelRef.value)
}

function disconnectObserver() {
  if (observer) {
    observer.disconnect()
    observer = null
  }
  if (cooldownTimer) {
    clearTimeout(cooldownTimer)
    cooldownTimer = null
  }
}

onMounted(bindObserver)
watch([hasMore, sentinelRef], bindObserver)
onUnmounted(disconnectObserver)
</script>

<style scoped>
.lazy-more-wrap {
  margin-top: 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}

.lazy-progress {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: min(260px, 100%);
}

.lazy-progress__text {
  font-size: 0.78rem;
  letter-spacing: 0.04em;
  color: var(--ink-subtle);
}

.lazy-progress__text strong {
  color: var(--navy);
}

.lazy-progress__bar {
  width: 100%;
  height: 2px;
  border-radius: 999px;
  background: var(--border);
  overflow: hidden;
}

.lazy-progress__bar i {
  display: block;
  height: 100%;
  background: var(--bronze-grad);
  transition: width 0.35s ease;
}

.lazy-more-btn {
  min-width: 190px;
}
</style>
