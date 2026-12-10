<template>
  <Teleport to="body">
    <transition name="cmp-fade">
      <div
        v-if="open && entry"
        class="cmp-backdrop"
        role="dialog"
        aria-modal="true"
        :aria-label="`So sánh ảnh ${entry.file.name}`"
        @click.self="$emit('close')"
      >
        <div class="cmp-dialog">
          <!-- Top Bar: Title + Clear View Mode Switcher + Zoom -->
          <div class="cmp-head">
            <div class="cmp-title-wrap">
              <span class="cmp-eyebrow">SO SÁNH TRỰC QUAN TRƯỚC / SAU</span>
              <h3 class="cmp-title">{{ entry.file.name }}</h3>
            </div>

            <!-- 3 Explicit Compare View Modes -->
            <div class="cmp-mode-switch" role="tablist" aria-label="Chế độ hiển thị so sánh">
              <button
                type="button"
                role="tab"
                class="cmp-mode-btn"
                :class="{ 'is-active': viewMode === 'split' }"
                :aria-selected="viewMode === 'split'"
                @click="viewMode = 'split'"
              >
                <Columns2 :size="14" />
                <span>Chia đôi</span>
              </button>
              <button
                type="button"
                role="tab"
                class="cmp-mode-btn"
                :class="{ 'is-active': viewMode === 'side' }"
                :aria-selected="viewMode === 'side'"
                @click="viewMode = 'side'"
              >
                <LayoutGrid :size="14" />
                <span>Song song 2 ảnh</span>
              </button>
              <button
                type="button"
                role="tab"
                class="cmp-mode-btn"
                :class="{ 'is-active': viewMode === 'blink' }"
                :aria-selected="viewMode === 'blink'"
                @click="viewMode = 'blink'"
              >
                <Eye :size="14" />
                <span>Bấm xem Gốc/Nén</span>
              </button>
            </div>

            <div class="cmp-head-actions">
              <div class="cmp-zoom-group" aria-label="Mức phóng to">
                <button
                  v-for="z in [1, 2, 3]"
                  :key="z"
                  type="button"
                  class="cmp-zoom-btn"
                  :class="{ 'is-active': zoomLevel === z }"
                  @click="zoomLevel = z"
                >
                  {{ z }}×
                </button>
              </div>
              <button type="button" class="cmp-close-btn" aria-label="Đóng" @click="$emit('close')">
                <X :size="18" />
              </button>
            </div>
          </div>

          <!-- Active Mode & Effects Summary Strip (Always clear what's being viewed) -->
          <div class="cmp-status-strip">
            <div class="cmp-status-side cmp-status-side--orig">
              <span class="cmp-dot cmp-dot--orig"></span>
              <strong>BÊN TRÁI · ẢNH GỐC:</strong>
              <span>{{ entry.w }}×{{ entry.h }} px · {{ formatBytes(entry.file.size) }}</span>
            </div>

            <div class="cmp-status-side cmp-status-side--after" :class="{ 'is-bigger': isBigger }">
              <span class="cmp-dot" :class="isBigger ? 'cmp-dot--warn' : 'cmp-dot--ok'"></span>
              <strong>BÊN PHẢI · SAU NÉN ({{ activeFormatUpper }}):</strong>
              <span v-if="rendering">Đang xử lý…</span>
              <span v-else>
                {{ outDims.w }}×{{ outDims.h }} px · {{ formatBytes(afterSize) }}
                <em class="cmp-delta">{{ deltaText }}</em>
              </span>
              <span v-for="tag in activeEffectBadges" :key="tag" class="cmp-eff-badge">{{ tag }}</span>
            </div>
          </div>

          <!-- ================= MODE 1: SPLIT CURTAIN SLIDER ================= -->
          <div
            v-if="viewMode === 'split'"
            ref="stageRef"
            class="cmp-stage cmp-stage--split"
            @pointerdown="onPointerDown"
            @pointermove="onPointerMove"
            @pointerup="onPointerUp"
            @pointercancel="onPointerUp"
          >
            <!-- Layer 1 (Right / Full Base): Compressed / After -->
            <div class="cmp-layer">
              <div class="cmp-zoom-inner" :style="zoomStyle">
                <img
                  v-if="afterUrl"
                  :src="afterUrl"
                  alt="Sau nén"
                  class="cmp-img"
                  draggable="false"
                />
              </div>
            </div>

            <!-- Layer 2 (Left Clipped OUTSIDE scale so divider aligns 100% at 1x, 2x, 3x!) -->
            <div
              class="cmp-layer cmp-layer--before"
              :style="{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }"
            >
              <div class="cmp-zoom-inner" :style="zoomStyle">
                <img
                  :src="entry.url"
                  alt="Ảnh gốc"
                  class="cmp-img"
                  draggable="false"
                />
              </div>
            </div>

            <!-- Divider Line + Attached Floating Side Pills that travel WITH the line -->
            <div class="cmp-divider" :style="{ left: `${splitPct}%` }" aria-hidden="true">
              <span v-show="splitPct > 14" class="cmp-line-pill cmp-line-pill--left">
                ◀ ẢNH GỐC
              </span>
              <span
                v-show="splitPct < 86"
                class="cmp-line-pill cmp-line-pill--right"
                :class="{ 'is-bigger': isBigger }"
              >
                SAU NÉN ({{ activeFormatUpper }}) ▶
              </span>
              <div class="cmp-handle">
                <MoveHorizontal :size="16" />
              </div>
            </div>

            <input
              v-model.number="splitPct"
              type="range"
              min="2"
              max="98"
              step="1"
              class="cmp-sr-slider"
              aria-label="Kéo để so sánh ảnh gốc và ảnh sau nén"
            />
          </div>

          <!-- ================= MODE 2: SIDE-BY-SIDE (2 CLEAR PANELS) ================= -->
          <div v-else-if="viewMode === 'side'" class="cmp-side-grid">
            <div class="cmp-pane cmp-pane--orig">
              <div class="cmp-pane-bar">
                <span class="cmp-pane-pill cmp-pane-pill--orig">ẢNH GỐC</span>
                <span>{{ entry.w }}×{{ entry.h }} · {{ formatBytes(entry.file.size) }}</span>
              </div>
              <div class="cmp-pane-view">
                <div class="cmp-zoom-inner" :style="zoomStyle">
                  <img :src="entry.url" alt="Ảnh gốc" class="cmp-img" draggable="false" />
                </div>
              </div>
            </div>

            <div class="cmp-pane cmp-pane--after" :class="{ 'is-bigger': isBigger }">
              <div class="cmp-pane-bar">
                <span class="cmp-pane-pill cmp-pane-pill--after" :class="{ 'is-bigger': isBigger }">
                  SAU NÉN · {{ activeFormatUpper }} {{ entry.settings.format === 'png' ? '' : `${entry.settings.quality}%` }}
                </span>
                <span v-if="rendering">Đang xử lý…</span>
                <span v-else>
                  {{ outDims.w }}×{{ outDims.h }} · {{ formatBytes(afterSize) }}
                  <em class="cmp-delta">{{ deltaText }}</em>
                </span>
              </div>
              <div class="cmp-pane-view">
                <div class="cmp-zoom-inner" :style="zoomStyle">
                  <img v-if="afterUrl" :src="afterUrl" alt="Sau nén" class="cmp-img" draggable="false" />
                </div>
              </div>
            </div>
          </div>

          <!-- ================= MODE 3: BLINK / HOLD TO COMPARE ================= -->
          <div
            v-else
            class="cmp-stage cmp-stage--blink"
            @pointerdown="blinkShowingOriginal = true"
            @pointerup="blinkShowingOriginal = false"
            @pointerleave="blinkShowingOriginal = false"
            @pointercancel="blinkShowingOriginal = false"
          >
            <div class="cmp-zoom-inner" :style="zoomStyle">
              <img
                :src="blinkShowingOriginal || !afterUrl ? entry.url : afterUrl"
                :alt="blinkShowingOriginal ? 'Đang xem ảnh gốc' : 'Đang xem ảnh sau nén'"
                class="cmp-img"
                draggable="false"
              />
            </div>

            <!-- Unmistakable Active State Banner -->
            <div
              class="cmp-blink-badge"
              :class="blinkShowingOriginal ? 'is-orig' : isBigger ? 'is-bigger' : 'is-after'"
            >
              <strong v-if="blinkShowingOriginal">
                ĐANG HIỂN THỊ: ẢNH GỐC ({{ formatBytes(entry.file.size) }})
              </strong>
              <strong v-else>
                ĐANG HIỂN THỊ: SAU NÉN · {{ activeFormatUpper }}
                {{ entry.settings.format === 'png' ? '' : `${entry.settings.quality}%` }}
                ({{ formatBytes(afterSize) }} · {{ deltaText }})
              </strong>
              <span>Nhấn giữ chuột vào ảnh (hoặc giữ phím Space) để chớp qua lại với Ảnh gốc</span>
            </div>
          </div>

          <!-- Footer Controls: Quick Format Switch + Live Quality Dial + Download -->
          <div class="cmp-foot">
            <div class="cmp-foot-left">
              <!-- Quick Format Switcher right inside Compare -->
              <div class="cmp-fmt-switch" role="group" aria-label="Đổi nhanh định dạng xuất">
                <button
                  v-for="fmt in ['webp', 'jpeg', 'png']"
                  :key="fmt"
                  type="button"
                  class="cmp-fmt-btn"
                  :class="{ 'is-active': (entry.settings.format || 'jpeg') === fmt }"
                  @click="$emit('update-format', fmt)"
                >
                  {{ fmt.toUpperCase() }}
                </button>
              </div>

              <div v-if="entry.settings.format !== 'png'" class="cmp-quality-ctrl">
                <label for="cmp-q-range">
                  Chất lượng: <strong>{{ entry.settings.quality }}%</strong>
                </label>
                <input
                  id="cmp-q-range"
                  type="range"
                  min="1"
                  max="100"
                  :value="entry.settings.quality"
                  @input="$emit('update-quality', Number($event.target.value))"
                />
              </div>
              <div v-else class="cmp-png-info">
                PNG nén lossless (không mất nét) · Hỗ trợ XMP iTXt
              </div>
            </div>

            <div class="cmp-foot-actions">
              <button type="button" class="btn btn--outline-light btn--sm" @click="$emit('close')">
                Đóng
              </button>
              <button
                type="button"
                class="btn btn--bronze btn--sm"
                :disabled="rendering"
                @click="$emit('download')"
              >
                <Download :size="14" />
                <span>Tải file này</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Columns2, Download, Eye, LayoutGrid, MoveHorizontal, X } from 'lucide-vue-next'
import { computeOutputDims, formatBytes, processImageEntry } from '../utils/imageForgeEngine.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  entry: { type: Object, default: null },
  revision: { type: Number, default: 0 },
})

const emit = defineEmits(['close', 'update-quality', 'update-format', 'download'])

const stageRef = ref(null)
const viewMode = ref('split') // 'split' | 'side' | 'blink'
const splitPct = ref(50)
const zoomLevel = ref(1)
const blinkShowingOriginal = ref(false)
const dragging = ref(false)
const rendering = ref(false)
const afterUrl = ref('')
const afterSize = ref(0)

let renderTimer = null
let renderToken = 0

const activeFormatUpper = computed(() => (props.entry?.settings?.format || 'jpeg').toUpperCase())

const outDims = computed(() => {
  if (!props.entry) return { w: 0, h: 0 }
  return computeOutputDims(props.entry.w, props.entry.h, props.entry.settings)
})

const isBigger = computed(() => {
  if (!props.entry || !afterSize.value) return false
  return afterSize.value > props.entry.file.size
})

const deltaText = computed(() => {
  if (!props.entry || !afterSize.value || !props.entry.file.size) return ''
  const diff = (1 - afterSize.value / props.entry.file.size) * 100
  return diff >= 0 ? `↓${diff.toFixed(1)}%` : `↑${Math.abs(diff).toFixed(1)}%`
})

const activeEffectBadges = computed(() => {
  const s = props.entry?.settings
  if (!s) return []
  const list = []
  if (s.crop || (Number(s.rotate) || 0) !== 0 || s.flipH || s.flipV) list.push('Đã Cắt/Xoay')
  if (s.wmMode && s.wmMode !== 'none') list.push('Có Logo/WM')
  if (s.stripMetadata) list.push('Ảnh sạch')
  return list
})

const zoomStyle = computed(() => ({
  transform: `scale(${zoomLevel.value})`,
}))

function revokeAfterUrl() {
  if (afterUrl.value && afterUrl.value.startsWith('blob:')) {
    URL.revokeObjectURL(afterUrl.value)
  }
  afterUrl.value = ''
}

async function generatePreview() {
  if (!props.open || !props.entry || props.entry.isPdf || !props.entry.w) return
  const token = ++renderToken
  rendering.value = true
  try {
    const res = await processImageEntry(props.entry, props.entry.settings)
    if (token !== renderToken) return
    revokeAfterUrl()
    afterUrl.value = URL.createObjectURL(res.blob)
    afterSize.value = res.blob.size
  } catch {
    // keep previous preview
  } finally {
    if (token === renderToken) rendering.value = false
  }
}

function schedulePreview(delay = 120) {
  clearTimeout(renderTimer)
  renderTimer = setTimeout(generatePreview, delay)
}

watch(
  () => [
    props.open,
    props.entry?.id,
    props.revision,
    props.entry?.settings?.format,
    props.entry?.settings?.quality,
    props.entry?.settings?.resizeMode,
    props.entry?.settings?.rW,
    props.entry?.settings?.rH,
    props.entry?.settings?.fitMode,
    props.entry?.settings?.pct,
    props.entry?.settings?.maxW,
    props.entry?.settings?.maxH,
    props.entry?.settings?.rotate,
    props.entry?.settings?.flipH,
    props.entry?.settings?.flipV,
    props.entry?.settings?.crop?.x,
    props.entry?.settings?.crop?.y,
    props.entry?.settings?.crop?.w,
    props.entry?.settings?.crop?.h,
    props.entry?.settings?.wmMode,
    props.entry?.settings?.wmLogoDataUrl,
    props.entry?.settings?.wmText,
    props.entry?.settings?.wmTextColor,
    props.entry?.settings?.wmPosition,
    props.entry?.settings?.wmX,
    props.entry?.settings?.wmY,
    props.entry?.settings?.wmScale,
    props.entry?.settings?.wmOpacity,
    props.entry?.settings?.wmMargin,
    props.entry?.settings?.wmRadius,
  ],
  ([isOpen]) => {
    if (isOpen) {
      schedulePreview(80)
    } else {
      zoomLevel.value = 1
      splitPct.value = 50
      blinkShowingOriginal.value = false
      revokeAfterUrl()
    }
  },
  { immediate: true },
)

function updateSplitFromClientX(clientX) {
  if (!stageRef.value) return
  const rect = stageRef.value.getBoundingClientRect()
  if (!rect.width) return
  const pct = ((clientX - rect.left) / rect.width) * 100
  splitPct.value = Math.max(2, Math.min(98, Math.round(pct * 10) / 10))
}

function onPointerDown(e) {
  if (e.target.closest('button') || e.target.closest('input')) return
  dragging.value = true
  stageRef.value?.setPointerCapture?.(e.pointerId)
  updateSplitFromClientX(e.clientX)
}

function onPointerMove(e) {
  if (!dragging.value) return
  updateSplitFromClientX(e.clientX)
}

function onPointerUp(e) {
  if (!dragging.value) return
  dragging.value = false
  try {
    stageRef.value?.releasePointerCapture?.(e.pointerId)
  } catch {
    // ignore
  }
}

function onKeydown(e) {
  if (!props.open) return
  if (e.key === 'Escape') emit('close')
  if (e.code === 'Space' && viewMode.value === 'blink') {
    e.preventDefault()
    blinkShowingOriginal.value = true
  }
}

function onKeyup(e) {
  if (!props.open) return
  if (e.code === 'Space' && viewMode.value === 'blink') {
    blinkShowingOriginal.value = false
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('keyup', onKeyup)
})

onBeforeUnmount(() => {
  clearTimeout(renderTimer)
  revokeAfterUrl()
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('keyup', onKeyup)
})
</script>

<style scoped>
.cmp-backdrop {
  position: fixed;
  inset: 0;
  z-index: 140;
  background: rgba(8, 13, 21, 0.86);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  display: grid;
  place-items: center;
  padding: 16px;
}

.cmp-dialog {
  width: min(1140px, 100%);
  max-height: calc(100vh - 32px);
  display: flex;
  flex-direction: column;
  background: var(--band-deep, #0d1622);
  color: var(--ink-on-dark, #f4f0e8);
  border: 1px solid var(--border-bronze);
  border-radius: var(--radius-lg, 18px);
  box-shadow: 0 32px 90px rgba(0, 0, 0, 0.56);
  overflow: hidden;
}

.cmp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  padding: 13px 20px;
  border-bottom: 1px solid rgba(212, 176, 130, 0.2);
  background: rgba(20, 32, 48, 0.72);
}

.cmp-title-wrap {
  min-width: 0;
  flex: 1 1 200px;
}

.cmp-eyebrow {
  display: block;
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  color: var(--bronze-light);
  margin-bottom: 2px;
}

.cmp-title {
  margin: 0;
  font-family: var(--font-sans);
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--ink-on-dark);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* View Mode Segmented Switch */
.cmp-mode-switch {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border-radius: 999px;
  background: rgba(7, 12, 20, 0.62);
  border: 1px solid rgba(212, 176, 130, 0.28);
}

.cmp-mode-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: var(--ink-on-dark-muted);
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.18s ease;
  white-space: nowrap;
}

.cmp-mode-btn:hover {
  color: var(--ink-on-dark);
}

.cmp-mode-btn.is-active {
  background: var(--bronze-grad);
  color: #fff;
  box-shadow: 0 4px 12px rgba(184, 142, 92, 0.35);
}

.cmp-head-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.cmp-zoom-group {
  display: inline-flex;
  border-radius: 999px;
  overflow: hidden;
  border: 1px solid rgba(212, 176, 130, 0.32);
  background: rgba(255, 255, 255, 0.04);
}

.cmp-zoom-btn {
  padding: 6px 10px;
  border: none;
  background: transparent;
  color: var(--ink-on-dark-muted);
  font-size: 0.74rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.16s;
}

.cmp-zoom-btn.is-active {
  background: rgba(212, 176, 130, 0.25);
  color: var(--bronze-bright);
}

.cmp-close-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid rgba(212, 176, 130, 0.3);
  background: rgba(255, 255, 255, 0.06);
  color: var(--ink-on-dark);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.cmp-close-btn:hover {
  background: rgba(212, 176, 130, 0.22);
}

/* Status Summary Strip */
.cmp-status-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 8px 20px;
  background: rgba(11, 18, 29, 0.88);
  border-bottom: 1px solid rgba(212, 176, 130, 0.16);
  font-size: 0.76rem;
}

.cmp-status-side {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
  color: var(--ink-on-dark-muted);
}

.cmp-status-side strong {
  color: var(--ink-on-dark);
  letter-spacing: 0.04em;
  font-size: 0.72rem;
}

.cmp-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.cmp-dot--orig {
  background: #94a3b8;
}

.cmp-dot--ok {
  background: #4ade80;
}

.cmp-dot--warn {
  background: #fbbf24;
}

.cmp-delta {
  font-style: normal;
  font-weight: 700;
  margin-left: 5px;
  color: #4ade80;
}

.is-bigger .cmp-delta {
  color: #fbbf24;
}

.cmp-eff-badge {
  padding: 1px 7px;
  border-radius: 999px;
  background: rgba(212, 176, 130, 0.18);
  color: var(--bronze-bright);
  font-size: 0.68rem;
  font-weight: 700;
}

/* Stage (Split & Blink) */
.cmp-stage {
  position: relative;
  flex: 1 1 auto;
  min-height: 340px;
  height: 55vh;
  max-height: 600px;
  overflow: hidden;
  user-select: none;
  touch-action: none;
  background-color: #11161f;
  background-image:
    linear-gradient(45deg, rgba(255, 255, 255, 0.04) 25%, transparent 25%),
    linear-gradient(-45deg, rgba(255, 255, 255, 0.04) 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, rgba(255, 255, 255, 0.04) 75%),
    linear-gradient(-45deg, transparent 75%, rgba(255, 255, 255, 0.04) 75%);
  background-size: 20px 20px;
  background-position: 0 0, 0 10px, 10px -10px, -10px 0;
}

.cmp-stage--split {
  cursor: ew-resize;
}

.cmp-stage--blink {
  cursor: pointer;
}

.cmp-layer {
  position: absolute;
  inset: 0;
}

.cmp-zoom-inner {
  position: relative;
  width: 100%;
  height: 100%;
  transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1);
  transform-origin: center center;
}

.cmp-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
}

/* Split Divider & Attached Traveling Pills */
.cmp-divider {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2px;
  background: var(--bronze-bright, #e5c99f);
  box-shadow: 0 0 16px rgba(0, 0, 0, 0.8);
  transform: translateX(-1px);
  pointer-events: none;
  z-index: 6;
}

.cmp-line-pill {
  position: absolute;
  top: 14px;
  padding: 5px 10px;
  border-radius: 6px;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.07em;
  white-space: nowrap;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
}

.cmp-line-pill--left {
  right: 12px;
  background: rgba(15, 23, 42, 0.92);
  color: #e2e8f0;
  border: 1px solid rgba(148, 163, 184, 0.48);
}

.cmp-line-pill--right {
  left: 12px;
  background: rgba(16, 60, 38, 0.94);
  color: #bbf7d0;
  border: 1px solid rgba(74, 222, 128, 0.55);
}

.cmp-line-pill--right.is-bigger {
  background: rgba(88, 46, 8, 0.94);
  color: #fde68a;
  border-color: rgba(251, 191, 36, 0.55);
}

.cmp-handle {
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
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.5);
}

/* Side-by-Side 2-Panel Mode */
.cmp-side-grid {
  flex: 1 1 auto;
  min-height: 340px;
  height: 55vh;
  max-height: 600px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  padding: 12px;
  background: #0b1018;
}

.cmp-pane {
  display: flex;
  flex-direction: column;
  border-radius: 10px;
  overflow: hidden;
  border: 1.5px solid rgba(148, 163, 184, 0.28);
  background: #11161f;
}

.cmp-pane--after {
  border-color: rgba(74, 222, 128, 0.42);
}

.cmp-pane--after.is-bigger {
  border-color: rgba(251, 191, 36, 0.46);
}

.cmp-pane-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  padding: 8px 12px;
  background: rgba(15, 23, 42, 0.92);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  font-size: 0.75rem;
  color: var(--ink-on-dark-muted);
}

.cmp-pane-pill {
  padding: 2px 8px;
  border-radius: 5px;
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.06em;
}

.cmp-pane-pill--orig {
  background: rgba(148, 163, 184, 0.2);
  color: #f1f5f9;
}

.cmp-pane-pill--after {
  background: rgba(34, 197, 94, 0.2);
  color: #86efac;
}

.cmp-pane-pill--after.is-bigger {
  background: rgba(245, 158, 11, 0.22);
  color: #fde68a;
}

.cmp-pane-view {
  position: relative;
  flex: 1 1 auto;
  overflow: hidden;
  background-image:
    linear-gradient(45deg, rgba(255, 255, 255, 0.035) 25%, transparent 25%),
    linear-gradient(-45deg, rgba(255, 255, 255, 0.035) 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, rgba(255, 255, 255, 0.035) 75%),
    linear-gradient(-45deg, transparent 75%, rgba(255, 255, 255, 0.035) 75%);
  background-size: 16px 16px;
  background-position: 0 0, 0 8px, 8px -8px, -8px 0;
}

/* Blink / Hold Mode Banner */
.cmp-blink-badge {
  position: absolute;
  left: 50%;
  bottom: 16px;
  transform: translateX(-50%);
  z-index: 6;
  padding: 10px 18px;
  border-radius: 12px;
  text-align: center;
  backdrop-filter: blur(10px);
  display: flex;
  flex-direction: column;
  gap: 3px;
  max-width: calc(100% - 28px);
  pointer-events: none;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.5);
}

.cmp-blink-badge.is-after {
  background: rgba(16, 60, 38, 0.92);
  border: 1px solid rgba(74, 222, 128, 0.55);
  color: #dcfce7;
}

.cmp-blink-badge.is-bigger {
  background: rgba(88, 46, 8, 0.92);
  border: 1px solid rgba(251, 191, 36, 0.55);
  color: #fef3c7;
}

.cmp-blink-badge.is-orig {
  background: rgba(15, 23, 42, 0.94);
  border: 1px solid rgba(148, 163, 184, 0.6);
  color: #f8fafc;
}

.cmp-blink-badge strong {
  font-size: 0.8rem;
  letter-spacing: 0.04em;
}

.cmp-blink-badge span {
  font-size: 0.72rem;
  opacity: 0.86;
}

.cmp-sr-slider {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}

/* Footer */
.cmp-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding: 13px 20px;
  border-top: 1px solid rgba(212, 176, 130, 0.2);
  background: rgba(20, 32, 48, 0.78);
}

.cmp-foot-left {
  flex: 1 1 340px;
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.cmp-fmt-switch {
  display: inline-flex;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid rgba(212, 176, 130, 0.34);
  background: rgba(7, 12, 20, 0.55);
}

.cmp-fmt-btn {
  padding: 6px 11px;
  border: none;
  background: transparent;
  color: var(--ink-on-dark-muted);
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  cursor: pointer;
  transition: all 0.16s;
}

.cmp-fmt-btn.is-active {
  background: var(--bronze);
  color: #fff;
}

.cmp-quality-ctrl {
  flex: 1 1 200px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.cmp-quality-ctrl label {
  font-size: 0.8rem;
  color: var(--ink-on-dark-muted);
  white-space: nowrap;
}

.cmp-quality-ctrl strong {
  color: var(--bronze-bright);
}

.cmp-quality-ctrl input[type='range'] {
  flex: 1;
  accent-color: var(--bronze);
  cursor: pointer;
}

.cmp-png-info {
  font-size: 0.78rem;
  color: var(--ink-on-dark-muted);
}

.cmp-foot-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.cmp-fade-enter-active,
.cmp-fade-leave-active {
  transition: opacity 0.22s ease;
}

.cmp-fade-enter-from,
.cmp-fade-leave-to {
  opacity: 0;
}

@media (max-width: 760px) {
  .cmp-backdrop {
    padding: 8px;
  }
  .cmp-head,
  .cmp-status-strip,
  .cmp-foot {
    padding: 10px 12px;
  }
  .cmp-mode-switch {
    width: 100%;
    order: 3;
    justify-content: space-between;
  }
  .cmp-mode-btn {
    flex: 1;
    justify-content: center;
    padding: 6px 6px;
    font-size: 0.7rem;
  }
  .cmp-stage,
  .cmp-side-grid {
    height: 45vh;
    min-height: 240px;
  }
  .cmp-side-grid {
    grid-template-columns: minmax(0, 1fr);
    overflow-y: auto;
  }
  .cmp-foot-left {
    flex: 1 1 100%;
    min-width: 0;
  }
  .cmp-foot-actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
