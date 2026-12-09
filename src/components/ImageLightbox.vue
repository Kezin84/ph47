<template>
  <Teleport to="body">
    <transition name="lb-modal">
      <div
        v-if="open && current"
        class="lightbox"
        @click.self="$emit('close')"
        @touchstart.passive="onTouchStart"
        @touchend.passive="onTouchEnd"
      >
        <button type="button" class="lb-btn lb-close" aria-label="Đóng" @click="$emit('close')">
          <X :size="24" />
        </button>

        <button
          v-if="images.length > 1"
          type="button"
          class="lb-btn lb-prev"
          aria-label="Ảnh trước"
          @click="step(-1)"
        >
          <ChevronLeft :size="28" />
        </button>

        <figure class="lb-figure">
          <div class="lb-stage">
            <transition :name="slideDir === 'prev' ? 'lb-prev' : 'lb-next'">
              <div
                :key="`${current.type || 'img'}-${current.url}-${activeIndex}`"
                class="lb-slide"
              >
                <video
                  v-if="current.type === 'video'"
                  :src="current.url"
                  :poster="current.poster"
                  class="lb-video"
                  controls
                  autoplay
                  playsinline
                ></video>
                <img v-else :src="current.url" :alt="current.alt || ''" />
              </div>
            </transition>
          </div>
          <figcaption v-if="current.alt || images.length > 1">
            <span>{{ current.alt }}</span>
            <span class="lb-count">{{ activeIndex + 1 }} / {{ images.length }}</span>
          </figcaption>
        </figure>

        <button
          v-if="images.length > 1"
          type="button"
          class="lb-btn lb-next"
          aria-label="Ảnh tiếp"
          @click="step(1)"
        >
          <ChevronRight :size="28" />
        </button>
      </div>
    </transition>
  </Teleport>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { X, ChevronLeft, ChevronRight } from 'lucide-vue-next'

const props = defineProps({
  open: Boolean,
  images: { type: Array, default: () => [] },
  activeIndex: { type: Number, default: 0 },
})
const emit = defineEmits(['close', 'update:activeIndex'])

const slideDir = ref('next')
let dirLocked = false
let touchStartX = 0
let touchStartY = 0

const current = computed(() => props.images[props.activeIndex] || null)

watch(
  () => props.activeIndex,
  (idx, oldIdx) => {
    if (!dirLocked && typeof oldIdx === 'number' && idx !== oldIdx) {
      slideDir.value = idx > oldIdx ? 'next' : 'prev'
    }
    dirLocked = false
  },
)

function step(delta) {
  if (!props.images.length) return
  slideDir.value = delta < 0 ? 'prev' : 'next'
  dirLocked = true
  const next = (props.activeIndex + delta + props.images.length) % props.images.length
  emit('update:activeIndex', next)
}

function onTouchStart(e) {
  const pt = e.touches?.[0]
  if (!pt) return
  touchStartX = pt.clientX
  touchStartY = pt.clientY
}

function onTouchEnd(e) {
  if (props.images.length <= 1 || current.value?.type === 'video') return
  const pt = e.changedTouches?.[0]
  if (!pt) return
  const dx = pt.clientX - touchStartX
  const dy = pt.clientY - touchStartY
  if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.25) {
    step(dx < 0 ? 1 : -1)
  }
}

function onKey(e) {
  if (!props.open) return
  if (e.key === 'Escape') emit('close')
  else if (e.key === 'ArrowRight') step(1)
  else if (e.key === 'ArrowLeft') step(-1)
}

onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>

<style scoped>
.lightbox {
  position: fixed;
  inset: 0;
  z-index: 120;
  background: rgba(17, 27, 42, 0.94);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 28px;
}

.lb-figure {
  margin: 0;
  max-width: min(1100px, 88vw);
  max-height: 86vh;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.lb-stage {
  display: grid;
  place-items: center;
  width: 100%;
}

.lb-slide {
  grid-area: 1 / 1;
  display: flex;
  align-items: center;
  justify-content: center;
  will-change: opacity, transform;
}

.lb-modal-enter-active,
.lb-modal-leave-active {
  transition: opacity 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

.lb-modal-enter-from,
.lb-modal-leave-to {
  opacity: 0;
}

.lb-next-enter-active,
.lb-next-leave-active,
.lb-prev-enter-active,
.lb-prev-leave-active {
  transition:
    opacity 0.38s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.44s cubic-bezier(0.22, 1, 0.36, 1);
}

.lb-next-enter-from {
  opacity: 0;
  transform: translate3d(38px, 0, 0) scale(0.98);
}

.lb-next-leave-to {
  opacity: 0;
  transform: translate3d(-32px, 0, 0) scale(0.97);
}

.lb-prev-enter-from {
  opacity: 0;
  transform: translate3d(-38px, 0, 0) scale(0.98);
}

.lb-prev-leave-to {
  opacity: 0;
  transform: translate3d(32px, 0, 0) scale(0.97);
}

.lb-figure img,
.lb-figure .lb-video {
  max-width: 100%;
  max-height: 76vh;
  object-fit: contain;
  border-radius: 6px;
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.45);
}

.lb-figure .lb-video {
  background: #070b12;
  min-width: min(760px, 84vw);
}

.lb-figure figcaption {
  margin-top: 14px;
  color: var(--ink-on-dark-muted);
  font-size: 0.88rem;
  display: flex;
  align-items: center;
  gap: 16px;
  text-align: center;
}

.lb-count {
  color: var(--bronze-light);
  font-weight: 600;
  white-space: nowrap;
}

.lb-btn {
  position: fixed;
  background: rgba(245, 242, 236, 0.12);
  border: 1px solid rgba(245, 242, 236, 0.25);
  color: #fff;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: background 0.2s;
}

.lb-btn:hover {
  background: var(--bronze);
}

.lb-close {
  top: 22px;
  right: 22px;
}

.lb-prev {
  left: 22px;
  top: 50%;
  transform: translateY(-50%);
}

.lb-next {
  right: 22px;
  top: 50%;
  transform: translateY(-50%);
}
</style>
