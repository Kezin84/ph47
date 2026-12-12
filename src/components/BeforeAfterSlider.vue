<template>
  <div class="ba-wrap" :class="{ 'is-compact': compact, 'is-split-layout': !compact }">
    <div class="ba-head">
      <div class="ba-head-copy">
        <span class="eyebrow">CHỨNG THỰC CHẤT LƯỢNG THI CÔNG</span>
        <h3>So sánh Phối cảnh 3D &amp; Ảnh Thực tế Bàn giao</h3>
        <p v-if="caption">{{ caption }}</p>
      </div>
      <div class="ba-controls-right">
        <div class="ba-modes" role="tablist" aria-label="Chế độ so sánh 3D và thực tế">
          <button
            type="button"
            role="tab"
            class="ba-mode-btn"
            :class="{ 'is-active': mode === 'slider' }"
            :aria-selected="mode === 'slider'"
            @click="mode = 'slider'"
          >
            Kéo trượt
          </button>
          <button
            type="button"
            role="tab"
            class="ba-mode-btn"
            :class="{ 'is-active': mode === 'side' }"
            :aria-selected="mode === 'side'"
            @click="mode = 'side'"
          >
            Đặt cạnh nhau
          </button>
        </div>

        <button
          type="button"
          class="ba-zoom-btn"
          title="Phóng to ảnh toàn màn hình"
          aria-label="Phóng to ảnh toàn màn hình"
          @click="openZoom(splitPct >= 50 ? 0 : 1)"
        >
          <Maximize2 :size="15" />
          <span>Phóng to</span>
        </button>
      </div>
    </div>

    <div class="ba-viewport">
      <!-- Mode 1: Interactive Split Curtain Slider -->
      <div
        v-if="mode === 'slider'"
        ref="stageRef"
        class="ba-stage"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
      >
        <img
          :src="realUrl"
          :alt="`${altBase} — Ảnh thực tế thi công`"
          :style="realImgStyle"
          class="ba-img ba-img--base"
          draggable="false"
          loading="lazy"
        />
        <div class="ba-overlay" :style="{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }">
          <img
            :src="renderUrl"
            :alt="`${altBase} — Phối cảnh 3D thiết kế`"
            :style="renderImgStyle"
            class="ba-img"
            draggable="false"
            loading="lazy"
          />
        </div>

        <span class="ba-pill ba-pill--left" :class="{ 'is-hidden': hideLeftBadge }">
          <span class="ba-lbl-desktop">{{ leftLabel }}</span>
          <span class="ba-lbl-mobile">{{ leftLabelMobile }}</span>
        </span>
        <span class="ba-pill ba-pill--right" :class="{ 'is-hidden': hideRightBadge }">
          <span class="ba-lbl-desktop">{{ rightLabel }}</span>
          <span class="ba-lbl-mobile">{{ rightLabelMobile }}</span>
        </span>

        <div class="ba-divider" :style="{ left: `${splitPct}%` }" aria-hidden="true">
          <span class="ba-handle">
            <MoveHorizontal :size="16" />
          </span>
        </div>

        <input
          v-model.number="splitPct"
          type="range"
          min="2"
          max="98"
          step="1"
          class="ba-range"
          aria-label="Kéo thanh trượt so sánh phối cảnh 3D và ảnh thực tế"
        />
      </div>

      <!-- Mode 2: Side-by-Side Comparison (Click either photo to zoom full-screen) -->
      <div v-else class="ba-side-grid">
        <figure class="ba-side-item" @click="openZoom(0)">
          <div class="ba-side-media">
            <img
              :src="renderUrl"
              :alt="`${altBase} — Phối cảnh 3D thiết kế`"
              :style="renderImgStyle"
              loading="lazy"
            />
            <span class="ba-side-zoom" aria-hidden="true"><Maximize2 :size="14" /></span>
          </div>
          <figcaption>{{ leftLabel }}</figcaption>
        </figure>
        <figure class="ba-side-item" @click="openZoom(1)">
          <div class="ba-side-media">
            <img
              :src="realUrl"
              :alt="`${altBase} — Ảnh thực tế thi công`"
              :style="realImgStyle"
              loading="lazy"
            />
            <span class="ba-side-zoom" aria-hidden="true"><Maximize2 :size="14" /></span>
          </div>
          <figcaption class="is-real">{{ rightLabel }}</figcaption>
        </figure>
      </div>
    </div>

    <ImageLightbox
      :open="zoomOpen"
      :images="zoomImages"
      v-model:active-index="zoomIdx"
      @close="zoomOpen = false"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { MoveHorizontal, Maximize2 } from 'lucide-vue-next'
import ImageLightbox from './ImageLightbox.vue'
import { buildImageFrameStyle } from '../../shared/imageFraming.js'

const props = defineProps({
  renderUrl: { type: String, required: true },
  realUrl: { type: String, required: true },
  renderFocal: { type: Object, default: null },
  realFocal: { type: Object, default: null },
  defaultMode: { type: String, default: 'slider' }, // 'slider' | 'side'
  compact: { type: Boolean, default: false },
  caption: { type: String, default: '' },
  altBase: { type: String, default: 'Công trình PH47 DESIGN' },
  leftLabel: { type: String, default: 'Phối cảnh 3D thiết kế' },
  rightLabel: { type: String, default: 'Ảnh thực tế thi công' },
  leftLabelMobile: { type: String, default: '3D Thiết kế' },
  rightLabelMobile: { type: String, default: 'Thực tế' },
})

const mode = ref(props.defaultMode === 'side' ? 'side' : 'slider')
const splitPct = ref(50)
const stageRef = ref(null)
const zoomOpen = ref(false)
const zoomIdx = ref(0)
let dragging = false

watch(
  () => props.defaultMode,
  (val) => {
    mode.value = val === 'side' ? 'side' : 'slider'
  },
)

const renderImgStyle = computed(() => buildImageFrameStyle(props.renderFocal))
const realImgStyle = computed(() => buildImageFrameStyle(props.realFocal))

// Hide the badge on the side being covered when dragging so the photo is completely unobstructed
const hideLeftBadge = computed(() => splitPct.value < 42)
const hideRightBadge = computed(() => splitPct.value > 58)

const zoomImages = computed(() => [
  { type: 'image', url: props.renderUrl, alt: `${props.altBase} — ${props.leftLabel}` },
  { type: 'image', url: props.realUrl, alt: `${props.altBase} — ${props.rightLabel}` },
])

function openZoom(idx = 0) {
  zoomIdx.value = idx
  zoomOpen.value = true
}

function updateFromClientX(clientX) {
  const el = stageRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  if (!rect.width) return
  const pct = ((clientX - rect.left) / rect.width) * 100
  splitPct.value = Math.max(2, Math.min(98, Math.round(pct)))
}

function onPointerDown(e) {
  dragging = true
  e.currentTarget?.setPointerCapture?.(e.pointerId)
  updateFromClientX(e.clientX)
}

function onPointerMove(e) {
  if (!dragging) return
  updateFromClientX(e.clientX)
}

function onPointerUp(e) {
  dragging = false
  try {
    e.currentTarget?.releasePointerCapture?.(e.pointerId)
  } catch {
    // ignore
  }
}
</script>

<style scoped>
.ba-wrap {
  width: 100%;
  margin: 48px 0 0;
  padding: 44px 0 0;
  border-top: 1px solid var(--border);
}

.ba-wrap.is-split-layout {
  display: grid;
  grid-template-columns: minmax(280px, 0.36fr) minmax(0, 0.64fr);
  gap: 38px;
  align-items: center;
}

.ba-wrap.is-compact {
  margin: 14px 0 0;
  padding: 16px;
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  border: 1px solid var(--border-bronze);
}

.ba-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}

.ba-wrap.is-split-layout .ba-head {
  flex-direction: column;
  align-items: flex-start;
  gap: 20px;
  margin-bottom: 0;
}

.ba-head h3 {
  margin: 4px 0 0;
  font-family: var(--font-display);
  font-size: clamp(1.38rem, 2.2vw, 1.9rem);
  font-weight: 500;
  line-height: 1.22;
  color: var(--navy);
}

.ba-wrap.is-compact .ba-head h3 {
  font-size: 1.08rem;
}

.ba-head p {
  margin: 10px 0 0;
  font-size: 0.9rem;
  line-height: 1.65;
  color: var(--ink-muted);
}

.ba-viewport {
  min-width: 0;
}

.ba-controls-right {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.ba-modes {
  display: inline-flex;
  gap: 4px;
  padding: 4px;
  border-radius: 999px;
  background: var(--bg-cream);
  border: 1px solid var(--border-strong);
}

.ba-mode-btn {
  padding: 6px 14px;
  border-radius: 999px;
  border: none;
  background: transparent;
  color: var(--ink-muted);
  font-family: inherit;
  font-size: 0.76rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}

.ba-mode-btn.is-active {
  background: var(--band-dark);
  color: var(--ink-on-dark);
}

.ba-zoom-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 13px;
  border-radius: 999px;
  border: 1px solid var(--border-bronze);
  background: var(--bg-cream);
  color: var(--navy);
  font-family: inherit;
  font-size: 0.74rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.ba-zoom-btn:hover {
  background: var(--navy);
  border-color: var(--navy);
  color: #fff;
}

.ba-stage {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  max-height: 460px;
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--band-deep);
  border: 1px solid var(--border);
  box-shadow: 0 18px 42px rgba(13, 22, 34, 0.1);
  cursor: ew-resize;
  touch-action: none;
  user-select: none;
}

.ba-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  pointer-events: none;
}

.ba-overlay {
  position: absolute;
  inset: 0;
}

.ba-pill {
  position: absolute;
  top: 14px;
  z-index: 3;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  pointer-events: none;
  backdrop-filter: blur(8px);
  transition: opacity 0.24s ease, transform 0.24s ease;
}

.ba-lbl-mobile {
  display: none;
}

.ba-pill--left {
  left: 14px;
  background: rgba(13, 22, 34, 0.82);
  color: var(--bronze-bright);
  border: 1px solid rgba(212, 176, 130, 0.45);
}

.ba-pill--left.is-hidden {
  opacity: 0;
  transform: translateX(-10px);
}

.ba-pill--right {
  right: 14px;
  background: rgba(20, 108, 67, 0.86);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.35);
}

.ba-pill--right.is-hidden {
  opacity: 0;
  transform: translateX(10px);
}

.ba-divider {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2px;
  background: #fff;
  transform: translateX(-50%);
  z-index: 4;
  pointer-events: none;
  box-shadow: 0 0 14px rgba(0, 0, 0, 0.5);
}

.ba-handle {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--bronze-grad);
  color: #fff;
  border: 2px solid #fff;
  display: grid;
  place-items: center;
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.38);
}

.ba-range {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: ew-resize;
  z-index: 5;
}

.ba-side-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.ba-side-item {
  margin: 0;
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 1px solid var(--border);
  background: var(--bg-cream);
  cursor: zoom-in;
}

.ba-side-media {
  position: relative;
  overflow: hidden;
}

.ba-side-item img {
  width: 100%;
  aspect-ratio: 16 / 10;
  max-height: 280px;
  object-fit: cover;
  display: block;
  transition: transform 0.5s ease;
}

.ba-side-item:hover img {
  transform: scale(1.025);
}

.ba-side-zoom {
  position: absolute;
  right: 10px;
  bottom: 10px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(13, 22, 34, 0.72);
  border: 1px solid rgba(212, 176, 130, 0.45);
  color: #fff;
  display: grid;
  place-items: center;
  opacity: 0;
  transition: opacity 0.22s ease;
}

.ba-side-item:hover .ba-side-zoom {
  opacity: 1;
}

.ba-side-item figcaption {
  padding: 9px 12px;
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--navy);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.ba-side-item figcaption.is-real {
  color: #166534;
}

@media (max-width: 960px) {
  .ba-wrap.is-split-layout {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  .ba-wrap.is-split-layout .ba-head {
    flex-direction: row;
    align-items: flex-end;
    justify-content: space-between;
  }
}

@media (max-width: 680px) {
  .ba-wrap {
    margin-top: 34px;
    padding-top: 28px;
  }
  .ba-wrap.is-compact {
    padding: 14px;
  }
  .ba-wrap.is-split-layout .ba-head {
    flex-direction: column;
    align-items: flex-start;
    gap: 14px;
  }
  .ba-side-grid {
    grid-template-columns: 1fr;
  }
  .ba-lbl-desktop {
    display: none;
  }
  .ba-lbl-mobile {
    display: inline;
  }
  .ba-pill {
    top: 8px;
    font-size: 0.6rem;
    letter-spacing: 0.04em;
    padding: 3px 8px;
  }
  .ba-pill--left {
    left: 8px;
  }
  .ba-pill--right {
    right: 8px;
  }
  .ba-handle {
    width: 34px;
    height: 34px;
  }
  .ba-zoom-btn span {
    display: none;
  }
  .ba-zoom-btn {
    width: 34px;
    height: 34px;
    padding: 0;
    justify-content: center;
  }
}
</style>
