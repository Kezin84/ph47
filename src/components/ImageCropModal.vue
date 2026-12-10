<template>
  <Teleport to="body">
    <transition name="crp-fade">
      <div
        v-if="open && entry"
        class="crp-backdrop"
        role="dialog"
        aria-modal="true"
        :aria-label="`Cắt & Xoay ảnh ${entry.file.name}`"
        @click.self="$emit('close')"
      >
        <div class="crp-dialog">
          <!-- Header -->
          <div class="crp-head">
            <div class="crp-head-title">
              <span class="crp-eyebrow">CẮT KHUNG (CROP) · XOAY · LẬT ẢNH</span>
              <h3>{{ entry.file.name }}</h3>
            </div>
            <button type="button" class="crp-close" aria-label="Đóng" @click="$emit('close')">
              <X :size="18" />
            </button>
          </div>

          <!-- Transform + Ratio Toolbar -->
          <div class="crp-toolbar">
            <div class="crp-tool-group">
              <button type="button" class="crp-tbtn" title="Xoay trái 90°" @click="rotateBy(-90)">
                <RotateCcw :size="14" /> <span>Xoay trái</span>
              </button>
              <button type="button" class="crp-tbtn" title="Xoay phải 90°" @click="rotateBy(90)">
                <RotateCw :size="14" /> <span>Xoay phải</span>
              </button>
              <button
                type="button"
                class="crp-tbtn"
                :class="{ 'is-on': draft.flipH }"
                title="Lật ngang"
                @click="draft.flipH = !draft.flipH; drawStage()"
              >
                <FlipHorizontal2 :size="14" /> <span>Lật ngang</span>
              </button>
              <button
                type="button"
                class="crp-tbtn"
                :class="{ 'is-on': draft.flipV }"
                title="Lật dọc"
                @click="draft.flipV = !draft.flipV; drawStage()"
              >
                <FlipVertical2 :size="14" /> <span>Lật dọc</span>
              </button>
              <button
                type="button"
                class="crp-tbtn"
                title="Thu gọn 5% mỗi cạnh để loại bỏ viền/góc thừa nhanh"
                @click="trimEdges(0.05)"
              >
                <Scissors :size="14" /> <span>Gọt viền 5%</span>
              </button>
              <button type="button" class="crp-tbtn crp-tbtn--ghost" @click="resetTransform">
                Khôi phục gốc
              </button>
            </div>

            <div class="crp-ratio-bar">
              <button
                v-for="r in CROP_RATIOS"
                :key="r.id"
                type="button"
                class="crp-rchip"
                :class="{ 'is-on': activeRatioId === r.id }"
                @click="selectRatio(r)"
              >
                {{ r.label }}
              </button>
            </div>
          </div>

          <!-- Interactive Stage -->
          <div class="crp-stage">
            <div ref="boxWrapRef" class="crp-canvas-wrap">
              <canvas ref="previewCanvasRef" class="crp-canvas"></canvas>

              <!-- Crop Selection Overlay -->
              <div
                class="crp-selection"
                :style="selectionStyle"
                @pointerdown.stop="startDrag($event, 'move')"
              >
                <!-- Rule of Thirds Grid -->
                <span class="crp-grid-h crp-grid-h1"></span>
                <span class="crp-grid-h crp-grid-h2"></span>
                <span class="crp-grid-v crp-grid-v1"></span>
                <span class="crp-grid-v crp-grid-v2"></span>

                <!-- 4 Corners + 4 Edges Handles -->
                <button type="button" class="crp-h crp-h--nw" aria-label="Kéo góc trên trái" @pointerdown.stop="startDrag($event, 'nw')"></button>
                <button type="button" class="crp-h crp-h--ne" aria-label="Kéo góc trên phải" @pointerdown.stop="startDrag($event, 'ne')"></button>
                <button type="button" class="crp-h crp-h--sw" aria-label="Kéo góc dưới trái" @pointerdown.stop="startDrag($event, 'sw')"></button>
                <button type="button" class="crp-h crp-h--se" aria-label="Kéo góc dưới phải" @pointerdown.stop="startDrag($event, 'se')"></button>
                <button type="button" class="crp-h crp-h--n" aria-label="Kéo cạnh trên" @pointerdown.stop="startDrag($event, 'n')"></button>
                <button type="button" class="crp-h crp-h--s" aria-label="Kéo cạnh dưới" @pointerdown.stop="startDrag($event, 's')"></button>
                <button type="button" class="crp-h crp-h--w" aria-label="Kéo cạnh trái" @pointerdown.stop="startDrag($event, 'w')"></button>
                <button type="button" class="crp-h crp-h--e" aria-label="Kéo cạnh phải" @pointerdown.stop="startDrag($event, 'e')"></button>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="crp-foot">
            <div class="crp-stats">
              <span>Khung sau cắt:</span>
              <strong>{{ croppedPx.w }} × {{ croppedPx.h }} px</strong>
              <span v-if="draft.rotate" class="crp-badge">Xoay {{ draft.rotate }}°</span>
              <span v-if="draft.flipH" class="crp-badge">Lật ngang</span>
              <span v-if="draft.flipV" class="crp-badge">Lật dọc</span>
            </div>

            <div class="crp-foot-btns">
              <button type="button" class="btn btn--outline-light btn--sm" @click="$emit('close')">
                Hủy
              </button>
              <button type="button" class="btn btn--bronze btn--sm" @click="applyCrop">
                <Check :size="14" />
                <span>Áp dụng cắt &amp; xoay</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import {
  Check,
  FlipHorizontal2,
  FlipVertical2,
  RotateCcw,
  RotateCw,
  Scissors,
  X,
} from 'lucide-vue-next'

const CROP_RATIOS = [
  { id: 'free', label: 'Tự do', ratio: null },
  { id: 'orig', label: 'Tỉ lệ gốc', ratio: 'orig' },
  { id: '16:9', label: '16:9', ratio: 16 / 9 },
  { id: '16:10', label: '16:10', ratio: 16 / 10 },
  { id: '3:2', label: '3:2', ratio: 3 / 2 },
  { id: '4:3', label: '4:3', ratio: 4 / 3 },
  { id: 'og', label: 'OG 1.91:1', ratio: 1200 / 630 },
  { id: '1:1', label: '1:1', ratio: 1 },
  { id: '4:5', label: '4:5', ratio: 4 / 5 },
  { id: '3:4', label: '3:4', ratio: 3 / 4 },
  { id: '9:16', label: '9:16', ratio: 9 / 16 },
]

const MIN_NORM = 0.06

const props = defineProps({
  open: { type: Boolean, default: false },
  entry: { type: Object, default: null },
})

const emit = defineEmits(['close', 'apply'])

const previewCanvasRef = ref(null)
const boxWrapRef = ref(null)
const activeRatioId = ref('free')

const draft = reactive({
  rotate: 0,
  flipH: false,
  flipV: false,
  x: 0,
  y: 0,
  w: 1,
  h: 1,
})

const stageDims = computed(() => {
  const e = props.entry
  if (!e || !e.w || !e.h) return { w: 800, h: 600 }
  const swap = draft.rotate === 90 || draft.rotate === 270
  return {
    w: swap ? e.h : e.w,
    h: swap ? e.w : e.h,
  }
})

const croppedPx = computed(() => ({
  w: Math.max(1, Math.round(stageDims.value.w * draft.w)),
  h: Math.max(1, Math.round(stageDims.value.h * draft.h)),
}))

const selectionStyle = computed(() => ({
  left: `${(draft.x * 100).toFixed(3)}%`,
  top: `${(draft.y * 100).toFixed(3)}%`,
  width: `${(draft.w * 100).toFixed(3)}%`,
  height: `${(draft.h * 100).toFixed(3)}%`,
}))

function getLockedNumericRatio() {
  const item = CROP_RATIOS.find((r) => r.id === activeRatioId.value)
  if (!item || !item.ratio) return null
  if (item.ratio === 'orig') {
    return stageDims.value.w / Math.max(1, stageDims.value.h)
  }
  return item.ratio
}

function drawStage() {
  const cv = previewCanvasRef.value
  const img = props.entry?.img
  if (!cv || !img) return

  const origW = img.naturalWidth || props.entry.w
  const origH = img.naturalHeight || props.entry.h
  const swap = draft.rotate === 90 || draft.rotate === 270
  const fullW = swap ? origH : origW
  const fullH = swap ? origW : origH

  // Downscale preview canvas smoothly to max 1100px for crisp 60fps interaction
  const maxPreview = 1100
  const scale = Math.min(1, maxPreview / Math.max(fullW, fullH, 1))
  cv.width = Math.max(1, Math.round(fullW * scale))
  cv.height = Math.max(1, Math.round(fullH * scale))

  const ctx = cv.getContext('2d')
  ctx.clearRect(0, 0, cv.width, cv.height)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.save()
  ctx.translate(cv.width / 2, cv.height / 2)
  if (draft.rotate) ctx.rotate((draft.rotate * Math.PI) / 180)
  ctx.scale(draft.flipH ? -1 : 1, draft.flipV ? -1 : 1)
  ctx.drawImage(img, (-origW * scale) / 2, (-origH * scale) / 2, origW * scale, origH * scale)
  ctx.restore()
}

watch(
  () => [props.open, props.entry?.id],
  ([isOpen]) => {
    if (!isOpen || !props.entry) return
    const s = props.entry.settings || {}
    draft.rotate = ((Number(s.rotate) || 0) % 360 + 360) % 360
    draft.flipH = Boolean(s.flipH)
    draft.flipV = Boolean(s.flipV)
    if (s.crop && Number(s.crop.w) > 0 && Number(s.crop.h) > 0) {
      draft.x = Math.max(0, Math.min(0.95, Number(s.crop.x) || 0))
      draft.y = Math.max(0, Math.min(0.95, Number(s.crop.y) || 0))
      draft.w = Math.max(MIN_NORM, Math.min(1 - draft.x, Number(s.crop.w)))
      draft.h = Math.max(MIN_NORM, Math.min(1 - draft.y, Number(s.crop.h)))
    } else {
      draft.x = 0
      draft.y = 0
      draft.w = 1
      draft.h = 1
    }
    activeRatioId.value = 'free'
    nextTick(drawStage)
  },
  { immediate: true },
)

function rotateBy(delta) {
  draft.rotate = (((draft.rotate + delta) % 360) + 360) % 360
  // Reset crop box cleanly on 90deg orientation swap so coordinates stay valid
  draft.x = 0
  draft.y = 0
  draft.w = 1
  draft.h = 1
  nextTick(() => {
    drawStage()
    const locked = getLockedNumericRatio()
    if (locked) fitCenteredRatio(locked)
  })
}

function fitCenteredRatio(targetRatio) {
  const imgRatio = stageDims.value.w / Math.max(1, stageDims.value.h)
  let w = 1
  let h = 1
  if (targetRatio > imgRatio) {
    // Wider than image -> full width, reduced height
    w = 1
    h = imgRatio / targetRatio
  } else {
    // Taller than image -> full height, reduced width
    h = 1
    w = targetRatio / imgRatio
  }
  draft.w = Math.max(MIN_NORM, Math.min(1, w))
  draft.h = Math.max(MIN_NORM, Math.min(1, h))
  draft.x = (1 - draft.w) / 2
  draft.y = (1 - draft.h) / 2
}

function selectRatio(r) {
  activeRatioId.value = r.id
  const target = getLockedNumericRatio()
  if (target) fitCenteredRatio(target)
}

function trimEdges(pct = 0.05) {
  const nextX = Math.min(0.35, draft.x + draft.w * pct)
  const nextY = Math.min(0.35, draft.y + draft.h * pct)
  const nextW = Math.max(MIN_NORM, draft.w * (1 - pct * 2))
  const nextH = Math.max(MIN_NORM, draft.h * (1 - pct * 2))
  draft.x = nextX
  draft.y = nextY
  draft.w = Math.min(1 - nextX, nextW)
  draft.h = Math.min(1 - nextY, nextH)
}

function resetTransform() {
  draft.rotate = 0
  draft.flipH = false
  draft.flipV = false
  draft.x = 0
  draft.y = 0
  draft.w = 1
  draft.h = 1
  activeRatioId.value = 'free'
  nextTick(drawStage)
}

// ─── Pointer Dragging (Move + 8 Resize Handles) ─────────────────────────────

let dragState = null

function startDrag(ev, mode) {
  const rect = boxWrapRef.value?.getBoundingClientRect()
  if (!rect || !rect.width || !rect.height) return
  ev.preventDefault()
  dragState = {
    mode,
    startClientX: ev.clientX,
    startClientY: ev.clientY,
    rectW: rect.width,
    rectH: rect.height,
    startX: draft.x,
    startY: draft.y,
    startW: draft.w,
    startH: draft.h,
    ratio: getLockedNumericRatio(),
    imgRatio: stageDims.value.w / Math.max(1, stageDims.value.h),
  }
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
  window.addEventListener('pointercancel', onPointerUp)
}

function onPointerMove(ev) {
  if (!dragState) return
  const dx = (ev.clientX - dragState.startClientX) / dragState.rectW
  const dy = (ev.clientY - dragState.startClientY) / dragState.rectH
  const { mode, startX, startY, startW, startH, ratio, imgRatio } = dragState

  if (mode === 'move') {
    draft.x = Math.max(0, Math.min(1 - startW, startX + dx))
    draft.y = Math.max(0, Math.min(1 - startH, startY + dy))
    return
  }

  let left = startX
  let top = startY
  let right = startX + startW
  let bottom = startY + startH

  if (mode.includes('w')) left = Math.max(0, Math.min(right - MIN_NORM, startX + dx))
  if (mode.includes('e')) right = Math.min(1, Math.max(left + MIN_NORM, startX + startW + dx))
  if (mode.includes('n')) top = Math.max(0, Math.min(bottom - MIN_NORM, startY + dy))
  if (mode.includes('s')) bottom = Math.min(1, Math.max(top + MIN_NORM, startY + startH + dy))

  let w = right - left
  let h = bottom - top

  if (ratio) {
    // Convert desired pixel ratio into normalized space: (w * imgW) / (h * imgH) = ratio => w / h = ratio / imgRatio
    const normRatio = ratio / imgRatio
    const drivenByY = mode === 'n' || mode === 's'
    if (drivenByY) {
      w = h * normRatio
      if (left + w > 1) {
        w = 1 - left
        h = w / normRatio
      }
      if (mode === 'n') top = bottom - h
      else bottom = top + h
      right = left + w
    } else {
      h = w / normRatio
      if (mode.includes('n')) {
        top = bottom - h
        if (top < 0) {
          top = 0
          h = bottom
          w = h * normRatio
          if (mode.includes('w')) left = right - w
          else right = left + w
        }
      } else {
        bottom = top + h
        if (bottom > 1) {
          bottom = 1
          h = 1 - top
          w = h * normRatio
          if (mode.includes('w')) left = right - w
          else right = left + w
        }
      }
    }
  }

  draft.x = Math.max(0, Math.min(1 - MIN_NORM, left))
  draft.y = Math.max(0, Math.min(1 - MIN_NORM, top))
  draft.w = Math.max(MIN_NORM, Math.min(1 - draft.x, w))
  draft.h = Math.max(MIN_NORM, Math.min(1 - draft.y, h))
}

function onPointerUp() {
  dragState = null
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
  window.removeEventListener('pointercancel', onPointerUp)
}

function applyCrop() {
  const isFullFrame = draft.x < 0.002 && draft.y < 0.002 && draft.w > 0.998 && draft.h > 0.998
  emit('apply', {
    rotate: draft.rotate,
    flipH: draft.flipH,
    flipV: draft.flipV,
    crop: isFullFrame
      ? null
      : {
          x: Number(draft.x.toFixed(5)),
          y: Number(draft.y.toFixed(5)),
          w: Number(draft.w.toFixed(5)),
          h: Number(draft.h.toFixed(5)),
        },
  })
}

function onKeydown(e) {
  if (props.open && e.key === 'Escape') emit('close')
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  onPointerUp()
  window.removeEventListener('keydown', onKeydown)
})
</script>

<style scoped>
.crp-backdrop {
  position: fixed;
  inset: 0;
  z-index: 155;
  background: rgba(8, 13, 21, 0.86);
  backdrop-filter: blur(12px);
  display: grid;
  place-items: center;
  padding: 18px;
}

.crp-dialog {
  width: min(1040px, 100%);
  max-height: calc(100vh - 36px);
  display: flex;
  flex-direction: column;
  background: var(--band-deep, #0d1622);
  color: var(--ink-on-dark, #f4f0e8);
  border: 1px solid var(--border-bronze);
  border-radius: var(--radius-lg, 18px);
  box-shadow: 0 32px 90px rgba(0, 0, 0, 0.58);
  overflow: hidden;
}

.crp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 15px 22px;
  border-bottom: 1px solid rgba(212, 176, 130, 0.2);
  background: rgba(20, 32, 48, 0.65);
}

.crp-head-title {
  min-width: 0;
}

.crp-eyebrow {
  display: block;
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  color: var(--bronze-light);
  margin-bottom: 2px;
}

.crp-head h3 {
  margin: 0;
  font-family: var(--font-sans);
  font-size: 0.96rem;
  font-weight: 600;
  color: var(--ink-on-dark);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.crp-close {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid rgba(212, 176, 130, 0.34);
  background: rgba(255, 255, 255, 0.06);
  color: var(--ink-on-dark);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.crp-close:hover {
  background: rgba(212, 176, 130, 0.22);
}

.crp-toolbar {
  padding: 10px 22px;
  border-bottom: 1px solid rgba(212, 176, 130, 0.16);
  background: rgba(16, 26, 40, 0.62);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.crp-tool-group {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.crp-tbtn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 11px;
  border-radius: 7px;
  border: 1px solid rgba(212, 176, 130, 0.28);
  background: rgba(255, 255, 255, 0.05);
  color: var(--ink-on-dark);
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.16s;
}

.crp-tbtn:hover,
.crp-tbtn.is-on {
  background: var(--bronze);
  border-color: var(--bronze);
  color: #fff;
}

.crp-tbtn--ghost {
  margin-left: auto;
  border-color: rgba(255, 255, 255, 0.16);
  color: var(--ink-on-dark-muted);
}

.crp-ratio-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.crp-rchip {
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid rgba(212, 176, 130, 0.24);
  background: transparent;
  color: var(--ink-on-dark-muted);
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}

.crp-rchip:hover {
  border-color: var(--bronze-bright);
  color: var(--ink-on-dark);
}

.crp-rchip.is-on {
  background: var(--bronze-grad);
  border-color: transparent;
  color: #fff;
}

.crp-stage {
  flex: 1 1 auto;
  min-height: 280px;
  height: 54vh;
  max-height: 580px;
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  user-select: none;
  touch-action: none;
  background-color: #0e131b;
  background-image:
    linear-gradient(45deg, rgba(255, 255, 255, 0.035) 25%, transparent 25%),
    linear-gradient(-45deg, rgba(255, 255, 255, 0.035) 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, rgba(255, 255, 255, 0.035) 75%),
    linear-gradient(-45deg, transparent 75%, rgba(255, 255, 255, 0.035) 75%);
  background-size: 18px 18px;
  background-position: 0 0, 0 9px, 9px -9px, -9px 0;
}

.crp-canvas-wrap {
  position: relative;
  display: inline-flex;
  max-width: 100%;
  max-height: 100%;
  overflow: hidden;
  box-shadow: 0 12px 38px rgba(0, 0, 0, 0.55);
}

.crp-canvas {
  display: block;
  max-width: min(940px, calc(100vw - 80px));
  max-height: calc(54vh - 40px);
  width: auto;
  height: auto;
  pointer-events: none;
}

.crp-selection {
  position: absolute;
  border: 1.5px solid var(--bronze-bright, #e5c99f);
  box-shadow: 0 0 0 9999px rgba(8, 13, 21, 0.66);
  cursor: move;
  touch-action: none;
}

.crp-grid-h,
.crp-grid-v {
  position: absolute;
  pointer-events: none;
  background: rgba(255, 255, 255, 0.34);
}

.crp-grid-h {
  left: 0;
  right: 0;
  height: 1px;
}

.crp-grid-h1 {
  top: 33.33%;
}

.crp-grid-h2 {
  top: 66.66%;
}

.crp-grid-v {
  top: 0;
  bottom: 0;
  width: 1px;
}

.crp-grid-v1 {
  left: 33.33%;
}

.crp-grid-v2 {
  left: 66.66%;
}

/* Handles */
.crp-h {
  position: absolute;
  padding: 0;
  border: none;
  background: transparent;
  z-index: 3;
}

.crp-h--nw,
.crp-h--ne,
.crp-h--sw,
.crp-h--se {
  width: 20px;
  height: 20px;
}

.crp-h--nw::after,
.crp-h--ne::after,
.crp-h--sw::after,
.crp-h--se::after {
  content: '';
  position: absolute;
  width: 12px;
  height: 12px;
  border-color: #fff;
  border-style: solid;
}

.crp-h--nw {
  top: -8px;
  left: -8px;
  cursor: nwse-resize;
}
.crp-h--nw::after {
  top: 6px;
  left: 6px;
  border-width: 3px 0 0 3px;
}

.crp-h--ne {
  top: -8px;
  right: -8px;
  cursor: nesw-resize;
}
.crp-h--ne::after {
  top: 6px;
  right: 6px;
  border-width: 3px 3px 0 0;
}

.crp-h--sw {
  bottom: -8px;
  left: -8px;
  cursor: nesw-resize;
}
.crp-h--sw::after {
  bottom: 6px;
  left: 6px;
  border-width: 0 0 3px 3px;
}

.crp-h--se {
  bottom: -8px;
  right: -8px;
  cursor: nwse-resize;
}
.crp-h--se::after {
  bottom: 6px;
  right: 6px;
  border-width: 0 3px 3px 0;
}

.crp-h--n,
.crp-h--s {
  left: 16px;
  right: 16px;
  height: 14px;
  cursor: ns-resize;
}

.crp-h--n {
  top: -7px;
}

.crp-h--s {
  bottom: -7px;
}

.crp-h--w,
.crp-h--e {
  top: 16px;
  bottom: 16px;
  width: 14px;
  cursor: ew-resize;
}

.crp-h--w {
  left: -7px;
}

.crp-h--e {
  right: -7px;
}

.crp-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  padding: 13px 22px;
  border-top: 1px solid rgba(212, 176, 130, 0.2);
  background: rgba(20, 32, 48, 0.72);
}

.crp-stats {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 0.82rem;
  color: var(--ink-on-dark-muted);
}

.crp-stats strong {
  color: var(--bronze-bright);
}

.crp-badge {
  font-size: 0.7rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(212, 176, 130, 0.16);
  color: var(--bronze-bright);
}

.crp-foot-btns {
  display: flex;
  align-items: center;
  gap: 10px;
}

.crp-fade-enter-active,
.crp-fade-leave-active {
  transition: opacity 0.2s ease;
}

.crp-fade-enter-from,
.crp-fade-leave-to {
  opacity: 0;
}

@media (max-width: 640px) {
  .crp-backdrop {
    padding: 8px;
  }
  .crp-head,
  .crp-toolbar,
  .crp-foot {
    padding-left: 12px;
    padding-right: 12px;
  }
  .crp-stage {
    padding: 10px;
    height: 46vh;
  }
  .crp-canvas {
    max-height: calc(46vh - 20px);
  }
}
</style>
