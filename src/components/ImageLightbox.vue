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
          <X :size="22" />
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
            <span v-if="current.alt" class="lb-cap-text">{{ current.alt }}</span>
            <span class="lb-count">{{ String(activeIndex + 1).padStart(2, '0') }} / {{ String(images.length).padStart(2, '0') }}</span>
          </figcaption>

          <div v-if="images.length > 1" ref="thumbsRef" class="lb-thumbs" @click.stop>
            <button
              v-for="(item, idx) in images"
              :key="`${item.url}-${idx}`"
              type="button"
              class="lb-thumb"
              :class="{ 'is-active': idx === activeIndex }"
              :data-lb-thumb="idx"
              :aria-label="item.alt || `Ảnh ${idx + 1}`"
              @click="selectIdx(idx)"
            >
              <img :src="item.type === 'video' ? item.poster : item.url" :alt="item.alt || ''" loading="lazy" />
            </button>
          </div>
        </figure>

        <button
          v-if="images.length > 1"
          type="button"
          class="lb-btn lb-prev"
          aria-label="Ảnh trước"
          @click.stop="step(-1)"
        >
          <ChevronLeft :size="24" />
        </button>

        <button
          v-if="images.length > 1"
          type="button"
          class="lb-btn lb-next"
          aria-label="Ảnh tiếp"
          @click.stop="step(1)"
        >
          <ChevronRight :size="24" />
        </button>
      </div>
    </transition>
  </Teleport>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { X, ChevronLeft, ChevronRight } from 'lucide-vue-next'

const props = defineProps({
  open: Boolean,
  images: { type: Array, default: () => [] },
  activeIndex: { type: Number, default: 0 },
})
const emit = defineEmits(['close', 'update:activeIndex'])

const slideDir = ref('next')
const thumbsRef = ref(null)
let dirLocked = false
let touchStartX = 0
let touchStartY = 0

const current = computed(() => props.images[props.activeIndex] || null)

watch(
  () => props.activeIndex,
  async (idx, oldIdx) => {
    if (!dirLocked && typeof oldIdx === 'number' && idx !== oldIdx) {
      slideDir.value = idx > oldIdx ? 'next' : 'prev'
    }
    dirLocked = false
    await nextTick()
    const el = thumbsRef.value?.querySelector(`[data-lb-thumb="${idx}"]`)
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
    }
  },
)

watch(
  () => props.open,
  (isOpen) => {
    if (typeof document !== 'undefined') {
      document.body.style.overflow = isOpen ? 'hidden' : ''
    }
  },
)

function step(delta) {
  if (!props.images.length) return
  slideDir.value = delta < 0 ? 'prev' : 'next'
  dirLocked = true
  const next = (props.activeIndex + delta + props.images.length) % props.images.length
  emit('update:activeIndex', next)
}

function selectIdx(idx) {
  if (idx === props.activeIndex) return
  slideDir.value = idx > props.activeIndex ? 'next' : 'prev'
  dirLocked = true
  emit('update:activeIndex', idx)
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
onUnmounted(() => {
  window.removeEventListener('keydown', onKey)
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
})
</script>

<style scoped>
.lightbox {
  position: fixed;
  inset: 0;
  z-index: 140;
  background: rgba(11, 19, 30, 0.95);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 28px 76px;
}

.lb-figure {
  position: relative;
  z-index: 2;
  margin: 0;
  width: 100%;
  max-width: min(1100px, calc(100vw - 152px));
  max-height: 92svh;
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
  width: 100%;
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
    opacity 0.36s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.42s cubic-bezier(0.22, 1, 0.36, 1);
}

.lb-next-enter-from {
  opacity: 0;
  transform: translate3d(34px, 0, 0) scale(0.98);
}

.lb-next-leave-to {
  opacity: 0;
  transform: translate3d(-28px, 0, 0) scale(0.97);
}

.lb-prev-enter-from {
  opacity: 0;
  transform: translate3d(-34px, 0, 0) scale(0.98);
}

.lb-prev-leave-to {
  opacity: 0;
  transform: translate3d(28px, 0, 0) scale(0.97);
}

.lb-figure img,
.lb-figure .lb-video {
  max-width: 100%;
  max-height: 68svh;
  object-fit: contain;
  border-radius: 8px;
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.45);
}

.lb-thumbs {
  margin-top: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: 100%;
  overflow-x: auto;
  padding: 2px;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.lb-thumbs::-webkit-scrollbar {
  display: none;
}

.lb-thumb {
  width: 68px;
  height: 46px;
  flex: 0 0 auto;
  padding: 0;
  border-radius: 6px;
  overflow: hidden;
  border: 1.5px solid rgba(255, 255, 255, 0.16);
  background: #0d1622;
  opacity: 0.48;
  cursor: pointer;
  transition: opacity 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
}

.lb-thumb img {
  width: 100%;
  height: 100%;
  max-height: none;
  object-fit: cover;
  border-radius: 0;
  box-shadow: none;
  display: block;
}

.lb-thumb:hover {
  opacity: 0.85;
}

.lb-thumb.is-active {
  opacity: 1;
  border-color: var(--bronze-bright);
  transform: translateY(-1px);
}

.lb-figure .lb-video {
  background: #070b12;
  min-width: min(760px, 84vw);
}

.lb-figure figcaption {
  margin-top: 14px;
  color: var(--ink-on-dark-muted);
  font-size: 0.88rem;
  line-height: 1.45;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  text-align: center;
  max-width: 100%;
}

.lb-cap-text {
  min-width: 0;
}

.lb-count {
  color: var(--bronze-bright);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.08em;
  white-space: nowrap;
  flex-shrink: 0;
}

.lb-btn {
  position: fixed;
  z-index: 20;
  background: rgba(13, 22, 34, 0.68);
  border: 1px solid rgba(212, 176, 130, 0.42);
  backdrop-filter: blur(10px);
  color: #fff;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
}

.lb-btn:hover {
  background: var(--bronze);
  border-color: var(--bronze-bright);
}

.lb-close {
  top: 18px;
  right: 18px;
  z-index: 25;
}

.lb-prev {
  left: 20px;
  top: 50%;
  transform: translateY(-50%);
}

.lb-next {
  right: 20px;
  top: 50%;
  transform: translateY(-50%);
}

@media (max-width: 720px) {
  .lightbox {
    padding: 64px 12px 20px;
  }
  .lb-figure {
    max-width: 100%;
    max-height: calc(100svh - 84px);
  }
  .lb-figure img,
  .lb-figure .lb-video {
    max-height: 54svh;
    min-width: 0;
    border-radius: 8px;
  }
  .lb-figure figcaption {
    margin-top: 12px;
    padding: 0 6px;
    flex-direction: column;
    gap: 5px;
    font-size: 0.82rem;
  }
  .lb-btn {
    width: 38px;
    height: 38px;
  }
  .lb-close {
    top: 14px;
    right: 14px;
  }
  .lb-prev {
    left: 10px;
    top: 44%;
  }
  .lb-next {
    right: 10px;
    top: 44%;
  }
  .lb-thumbs {
    margin-top: 12px;
    gap: 6px;
  }
  .lb-thumb {
    width: 58px;
    height: 40px;
  }
}
</style>
