<template>
  <div class="wds-root" :class="{ 'is-disabled': disabled }">
    <!-- Interactive Visual Stage -->
    <div class="wds-stage">
      <div ref="wrapRef" class="wds-canvas-wrap">
        <canvas ref="baseCanvasRef" class="wds-canvas"></canvas>

        <!-- Center Magnetic Snap Guides -->
        <span v-if="snapX" class="wds-guide wds-guide--v" aria-hidden="true"></span>
        <span v-if="snapY" class="wds-guide wds-guide--h" aria-hidden="true"></span>

        <!-- Draggable Watermark Element (for 'logo' & 'text' modes) -->
        <div
          v-if="isDraggableActive"
          ref="itemRef"
          class="wds-item"
          :class="{ 'is-dragging': draggingMode !== '' }"
          :style="itemStyle"
          @pointerdown.stop="startDrag($event, 'move')"
        >
          <img
            v-if="settings.wmMode === 'logo' && settings.wmLogoDataUrl"
            :src="settings.wmLogoDataUrl"
            alt="Logo Watermark"
            class="wds-logo-img"
            :style="logoInlineStyle"
            draggable="false"
            @load="measureBoxes"
          />
          <span
            v-else-if="settings.wmMode === 'text' && trimmedText"
            class="wds-text-el"
            :style="textInlineStyle"
          >
            {{ trimmedText }}
          </span>

          <!-- Bottom-right Corner Resize Handle -->
          <button
            type="button"
            class="wds-resize-handle"
            title="Kéo để phóng to / thu nhỏ"
            aria-label="Kéo để thay đổi kích thước watermark"
            @pointerdown.stop="startDrag($event, 'resize')"
          ></button>
        </div>

        <!-- Empty Hint when mode is selected but no logo/text yet -->
        <div v-else-if="settings.wmMode !== 'tile'" class="wds-empty-overlay">
          <span>
            {{
              settings.wmMode === 'logo'
                ? 'Chọn file Logo PNG / SVG phía trên để kéo thả trực tiếp lên ảnh'
                : 'Nhập nội dung chữ bản quyền phía trên để kéo thả trực tiếp lên ảnh'
            }}
          </span>
        </div>
      </div>
    </div>

    <!-- Bottom Quick-Snap & Coordinate Bar -->
    <div v-if="settings.wmMode !== 'tile'" class="wds-bar">
      <div class="wds-hint">
        <Move :size="13" />
        <span>Kéo thả trực tiếp trên ảnh</span>
        <code v-if="isDraggableActive" class="wds-coord">
          X {{ Math.round(normX * 100) }}% · Y {{ Math.round(normY * 100) }}%
        </code>
      </div>

      <div class="wds-snaps">
        <button
          v-for="sp in QUICK_SNAPS"
          :key="sp.id"
          type="button"
          class="wds-snap-btn"
          :disabled="disabled"
          :title="sp.title"
          @click="snapTo(sp)"
        >
          {{ sp.label }}
        </button>
      </div>
    </div>
    <div v-else class="wds-bar">
      <div class="wds-hint">
        <span>Chế độ lặp chéo (Tile) tự động phủ đều toàn khung ảnh — chỉnh kích thước và độ mờ bên dưới.</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Move } from 'lucide-vue-next'
import { computeOutputDims } from '../utils/imageForgeEngine.js'

const QUICK_SNAPS = [
  { id: 'tl', label: '↖ Trái trên', title: 'Căn góc trên bên trái', pos: 'tl' },
  { id: 'tr', label: '↗ Phải trên', title: 'Căn góc trên bên phải', pos: 'tr' },
  { id: 'mc', label: '⊕ Giữa', title: 'Căn chính giữa ảnh', pos: 'mc' },
  { id: 'bl', label: '↙ Trái dưới', title: 'Căn góc dưới bên trái', pos: 'bl' },
  { id: 'br', label: '↘ Phải dưới', title: 'Căn góc dưới bên phải', pos: 'br' },
]

const props = defineProps({
  entry: { type: Object, default: null },
  settings: { type: Object, required: true },
  disabled: { type: Boolean, default: false },
})

const emit = defineEmits(['change'])

const wrapRef = ref(null)
const baseCanvasRef = ref(null)
const itemRef = ref(null)

const stageW = ref(480)
const stageH = ref(300)
const itemW = ref(80)
const itemH = ref(30)
const draggingMode = ref('')
const snapX = ref(false)
const snapY = ref(false)

let resizeObs = null
let dragCtx = null
let cachedLogoImg = null
let cachedLogoSrc = ''

const trimmedText = computed(() => String(props.settings.wmText || '').trim())

const isDraggableActive = computed(() => {
  const m = props.settings.wmMode
  if (m === 'logo') return Boolean(props.settings.wmLogoDataUrl)
  if (m === 'text') return Boolean(trimmedText.value)
  return false
})

function posCodeToDefaultNorm(pos, sw, sh, iw, ih, marginPct) {
  const mPx = Math.min(sw, sh) * ((Number(marginPct) ?? 3) / 100)
  const availX = Math.max(1, sw - iw)
  const availY = Math.max(1, sh - ih)
  const col = pos?.[1] || 'r'
  const row = pos?.[0] || 'b'

  let nx = Math.min(1, Math.max(0, mPx / availX))
  if (col === 'c') nx = 0.5
  else if (col === 'r') nx = Math.max(0, Math.min(1, (availX - mPx) / availX))

  let ny = Math.min(1, Math.max(0, mPx / availY))
  if (row === 'm') ny = 0.5
  else if (row === 'b') ny = Math.max(0, Math.min(1, (availY - mPx) / availY))

  return { nx, ny }
}

const normX = computed(() => {
  const x = props.settings.wmX
  if (x !== null && x !== undefined && Number.isFinite(Number(x))) {
    return Math.max(0, Math.min(1, Number(x)))
  }
  return posCodeToDefaultNorm(
    props.settings.wmPosition || 'br',
    stageW.value,
    stageH.value,
    itemW.value,
    itemH.value,
    props.settings.wmMargin ?? 3,
  ).nx
})

const normY = computed(() => {
  const y = props.settings.wmY
  if (y !== null && y !== undefined && Number.isFinite(Number(y))) {
    return Math.max(0, Math.min(1, Number(y)))
  }
  return posCodeToDefaultNorm(
    props.settings.wmPosition || 'br',
    stageW.value,
    stageH.value,
    itemW.value,
    itemH.value,
    props.settings.wmMargin ?? 3,
  ).ny
})

const itemStyle = computed(() => {
  const scale = Math.max(5, Math.min(60, Number(props.settings.wmScale) || 18))
  const opacity = Math.max(0.08, Math.min(1, (Number(props.settings.wmOpacity) || 55) / 100))
  const leftPx = normX.value * Math.max(0, stageW.value - itemW.value)
  const topPx = normY.value * Math.max(0, stageH.value - itemH.value)

  const style = {
    left: `${leftPx.toFixed(1)}px`,
    top: `${topPx.toFixed(1)}px`,
    opacity,
  }
  if (props.settings.wmMode === 'logo') {
    style.width = `${Math.max(20, Math.round((stageW.value * scale) / 100))}px`
  }
  return style
})

const logoInlineStyle = computed(() => {
  const pct = Math.max(0, Math.min(50, Number(props.settings.wmRadius) || 0))
  if (pct <= 0) return { borderRadius: '0px' }
  const px = Math.round(Math.min(itemW.value || 80, itemH.value || 80) * (pct / 100))
  return { borderRadius: `${px}px` }
})

const textInlineStyle = computed(() => {
  const scale = Math.max(5, Math.min(60, Number(props.settings.wmScale) || 18))
  const fontPx = Math.max(10, Math.round(stageW.value * (scale / 100) * 0.24))
  const color = props.settings.wmTextColor || '#ffffff'
  const shadow =
    color.toLowerCase() === '#111827'
      ? `0 1px ${Math.max(3, Math.round(fontPx * 0.25))}px rgba(255,255,255,0.65)`
      : `0 1px ${Math.max(4, Math.round(fontPx * 0.28))}px rgba(0,0,0,0.55)`
  return {
    fontSize: `${fontPx}px`,
    color,
    textShadow: shadow,
    maxWidth: `${Math.max(60, stageW.value - 8)}px`,
  }
})

function measureBoxes() {
  if (wrapRef.value) {
    const r = wrapRef.value.getBoundingClientRect()
    if (r.width > 0 && r.height > 0) {
      stageW.value = r.width
      stageH.value = r.height
    }
  }
  if (itemRef.value) {
    const ir = itemRef.value.getBoundingClientRect()
    if (ir.width > 0 && ir.height > 0) {
      itemW.value = ir.width
      itemH.value = ir.height
    }
  }
}

async function getLogoImage(src) {
  if (!src) return null
  if (cachedLogoSrc === src && cachedLogoImg) return cachedLogoImg
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      cachedLogoSrc = src
      cachedLogoImg = img
      resolve(img)
    }
    img.onerror = () => resolve(null)
    img.src = src
  })
}

async function renderStageCanvas() {
  const cv = baseCanvasRef.value
  if (!cv) return
  const s = props.settings
  const e = props.entry

  const maxPreview = 760

  if (e && !e.isPdf && e.img && e.w && e.h) {
    const origW = e.img.naturalWidth || e.w
    const origH = e.img.naturalHeight || e.h
    const outDims = computeOutputDims(origW, origH, s)
    const ratio = Math.min(1, maxPreview / Math.max(outDims.w, outDims.h, 1))
    const dstW = Math.max(1, Math.round(outDims.w * ratio))
    const dstH = Math.max(1, Math.round(outDims.h * ratio))
    cv.width = dstW
    cv.height = dstH

    const ctx = cv.getContext('2d')
    ctx.clearRect(0, 0, dstW, dstH)
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'

    // Stage 1: Rotate & Flip
    const rot = ((Number(s.rotate) || 0) % 360 + 360) % 360
    const flipH = Boolean(s.flipH)
    const flipV = Boolean(s.flipV)
    let srcDraw = e.img
    let stW = origW
    let stH = origH
    if (rot !== 0 || flipH || flipV) {
      stW = rot === 90 || rot === 270 ? origH : origW
      stH = rot === 90 || rot === 270 ? origW : origH
      const tCv = document.createElement('canvas')
      tCv.width = stW
      tCv.height = stH
      const tCtx = tCv.getContext('2d')
      tCtx.translate(stW / 2, stH / 2)
      if (rot) tCtx.rotate((rot * Math.PI) / 180)
      tCtx.scale(flipH ? -1 : 1, flipV ? -1 : 1)
      tCtx.drawImage(e.img, -origW / 2, -origH / 2, origW, origH)
      srcDraw = tCv
    }

    // Stage 2: Crop
    let cSx = 0
    let cSy = 0
    let cSw = stW
    let cSh = stH
    if (s.crop && Number(s.crop.w) > 0 && Number(s.crop.h) > 0) {
      cSx = Math.round((Number(s.crop.x) || 0) * stW)
      cSy = Math.round((Number(s.crop.y) || 0) * stH)
      cSw = Math.max(1, Math.round(Number(s.crop.w) * stW))
      cSh = Math.max(1, Math.round(Number(s.crop.h) * stH))
    }

    if ((s.format || 'jpeg') === 'jpeg') {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, dstW, dstH)
    }

    const fitMode = s.resizeMode === 'custom' ? s.fitMode || 'cover' : 'stretch'
    if (fitMode === 'cover') {
      const sc = Math.max(dstW / cSw, dstH / cSh)
      const dw = dstW / sc
      const dh = dstH / sc
      ctx.drawImage(srcDraw, cSx + (cSw - dw) / 2, cSy + (cSh - dh) / 2, dw, dh, 0, 0, dstW, dstH)
    } else if (fitMode === 'contain') {
      const sc = Math.min(dstW / cSw, dstH / cSh)
      const dw = cSw * sc
      const dh = cSh * sc
      ctx.drawImage(srcDraw, cSx, cSy, cSw, cSh, (dstW - dw) / 2, (dstH - dh) / 2, dw, dh)
    } else {
      ctx.drawImage(srcDraw, cSx, cSy, cSw, cSh, 0, 0, dstW, dstH)
    }

    if (s.wmMode === 'tile') {
      await drawTilePreview(ctx, dstW, dstH, s)
    }
  } else {
    // Admin Preset Modal sample architectural canvas (16:10 or custom ratio)
    const sampleW = 640
    const sampleH =
      s.resizeMode === 'custom' && s.rW > 0 && s.rH > 0
        ? Math.max(240, Math.min(540, Math.round((sampleW * s.rH) / s.rW)))
        : 400
    cv.width = sampleW
    cv.height = sampleH
    const ctx = cv.getContext('2d')
    const grad = ctx.createLinearGradient(0, 0, sampleW, sampleH)
    grad.addColorStop(0, '#1a2738')
    grad.addColorStop(0.55, '#2b394a')
    grad.addColorStop(1, '#4a3d31')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, sampleW, sampleH)

    // Subtle architectural grid lines
    ctx.strokeStyle = 'rgba(212, 176, 130, 0.14)'
    ctx.lineWidth = 1
    for (let x = 40; x < sampleW; x += 40) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, sampleH)
      ctx.stroke()
    }
    for (let y = 40; y < sampleH; y += 40) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(sampleW, y)
      ctx.stroke()
    }

    ctx.fillStyle = 'rgba(244, 240, 232, 0.34)'
    ctx.font = '600 13px "Manrope", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('KHUNG ẢNH MẪU — KÉO THẢ LOGO ĐẾN VỊ TRÍ MẶC ĐỊNH', sampleW / 2, sampleH / 2)
    ctx.textAlign = 'left'

    if (s.wmMode === 'tile') {
      await drawTilePreview(ctx, sampleW, sampleH, s)
    }
  }

  await nextTick()
  measureBoxes()
}

async function drawTilePreview(ctx, dstW, dstH, s) {
  const opacity = Math.max(0.05, Math.min(1, (Number(s.wmOpacity) || 55) / 100))
  const scalePct = Math.max(5, Math.min(60, Number(s.wmScale) || 18)) / 100
  const wmRadius = Math.max(0, Math.min(50, Number(s.wmRadius) || 0))
  const logoImg = s.wmLogoDataUrl ? await getLogoImage(s.wmLogoDataUrl) : null
  const textStr = String(s.wmText || '').trim()
  if (!logoImg && !textStr) return

  const diag = Math.hypot(dstW, dstH)
  ctx.save()
  ctx.globalAlpha = opacity
  ctx.translate(dstW / 2, dstH / 2)
  ctx.rotate((-26 * Math.PI) / 180)

  if (logoImg && logoImg.naturalWidth && logoImg.naturalHeight) {
    const iw = Math.max(24, Math.round(dstW * scalePct * 0.72))
    const ih = Math.max(14, Math.round((iw * logoImg.naturalHeight) / logoImg.naturalWidth))
    const stepX = Math.max(iw * 1.85, 90)
    const stepY = Math.max(ih * 2.4, 80)
    let r = 0
    for (let y = -diag / 2 - stepY; y <= diag / 2 + stepY; y += stepY) {
      const ox = r % 2 === 1 ? stepX / 2 : 0
      for (let x = -diag / 2 - stepX; x <= diag / 2 + stepX; x += stepX) {
        if (wmRadius > 0) {
          const rad = Math.min(iw, ih) * (wmRadius / 100)
          const px = x + ox
          ctx.save()
          ctx.beginPath()
          ctx.moveTo(px + rad, y)
          ctx.arcTo(px + iw, y, px + iw, y + ih, rad)
          ctx.arcTo(px + iw, y + ih, px, y + ih, rad)
          ctx.arcTo(px, y + ih, px, y, rad)
          ctx.arcTo(px, y, px + iw, y, rad)
          ctx.closePath()
          ctx.clip()
          ctx.drawImage(logoImg, px, y, iw, ih)
          ctx.restore()
        } else {
          ctx.drawImage(logoImg, x + ox, y, iw, ih)
        }
      }
      r += 1
    }
  } else if (textStr) {
    const basePx = Math.max(11, Math.round(dstW * scalePct * 0.2))
    ctx.font = `600 ${basePx}px "Manrope", "Segoe UI", Arial, sans-serif`
    ctx.textBaseline = 'middle'
    ctx.fillStyle = s.wmTextColor || '#ffffff'
    const tw = ctx.measureText(textStr).width
    const stepX = Math.max(tw + basePx * 3.2, 130)
    const stepY = Math.max(basePx * 4.4, 78)
    let r = 0
    for (let y = -diag / 2 - stepY; y <= diag / 2 + stepY; y += stepY) {
      const ox = r % 2 === 1 ? stepX / 2 : 0
      for (let x = -diag / 2 - stepX; x <= diag / 2 + stepX; x += stepX) {
        ctx.fillText(textStr, x + ox, y)
      }
      r += 1
    }
  }
  ctx.restore()
}

// ─── Drag & Corner Resize ───────────────────────────────────────────────────

function startDrag(ev, mode) {
  if (props.disabled) return
  ev.preventDefault()
  measureBoxes()

  const curLeft = normX.value * Math.max(0, stageW.value - itemW.value)
  const curTop = normY.value * Math.max(0, stageH.value - itemH.value)

  draggingMode.value = mode
  dragCtx = {
    mode,
    startClientX: ev.clientX,
    startClientY: ev.clientY,
    startLeft: curLeft,
    startTop: curTop,
    startScale: Number(props.settings.wmScale) || 18,
    sw: stageW.value,
    sh: stageH.value,
    iw: itemW.value,
    ih: itemH.value,
  }

  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
  window.addEventListener('pointercancel', onPointerUp)
}

function onPointerMove(ev) {
  if (!dragCtx) return
  const dx = ev.clientX - dragCtx.startClientX
  const dy = ev.clientY - dragCtx.startClientY

  if (dragCtx.mode === 'resize') {
    const deltaPct = (dx / Math.max(120, dragCtx.sw)) * 100
    const nextScale = Math.max(5, Math.min(50, Math.round(dragCtx.startScale + deltaPct)))
    props.settings.wmScale = nextScale
    nextTick(measureBoxes)
    return
  }

  const availX = Math.max(1, dragCtx.sw - dragCtx.iw)
  const availY = Math.max(1, dragCtx.sh - dragCtx.ih)
  let nx = Math.max(0, Math.min(1, (dragCtx.startLeft + dx) / availX))
  let ny = Math.max(0, Math.min(1, (dragCtx.startTop + dy) / availY))

  // Gentle magnetic snap to exact center
  if (Math.abs(nx - 0.5) < 0.025) {
    nx = 0.5
    snapX.value = true
  } else {
    snapX.value = false
  }
  if (Math.abs(ny - 0.5) < 0.025) {
    ny = 0.5
    snapY.value = true
  } else {
    snapY.value = false
  }

  props.settings.wmX = Number(nx.toFixed(4))
  props.settings.wmY = Number(ny.toFixed(4))
}

function onPointerUp() {
  if (!dragCtx) return
  dragCtx = null
  draggingMode.value = ''
  snapX.value = false
  snapY.value = false
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
  window.removeEventListener('pointercancel', onPointerUp)
  emit('change')
}

function snapTo(sp) {
  if (props.disabled) return
  measureBoxes()
  props.settings.wmPosition = sp.pos
  const { nx, ny } = posCodeToDefaultNorm(
    sp.pos,
    stageW.value,
    stageH.value,
    itemW.value,
    itemH.value,
    props.settings.wmMargin ?? 3,
  )
  props.settings.wmX = Number(nx.toFixed(4))
  props.settings.wmY = Number(ny.toFixed(4))
  emit('change')
}

watch(
  () => [
    props.entry?.id,
    props.entry?.w,
    props.entry?.h,
    props.settings.format,
    props.settings.resizeMode,
    props.settings.rW,
    props.settings.rH,
    props.settings.fitMode,
    props.settings.rotate,
    props.settings.flipH,
    props.settings.flipV,
    props.settings.crop?.x,
    props.settings.crop?.y,
    props.settings.crop?.w,
    props.settings.crop?.h,
    props.settings.wmMode,
    props.settings.wmLogoDataUrl,
    props.settings.wmText,
    props.settings.wmTextColor,
    props.settings.wmScale,
    props.settings.wmOpacity,
    props.settings.wmRadius,
  ],
  () => {
    renderStageCanvas()
  },
  { immediate: true },
)

onMounted(() => {
  renderStageCanvas()
  if (typeof ResizeObserver !== 'undefined' && wrapRef.value) {
    resizeObs = new ResizeObserver(() => measureBoxes())
    resizeObs.observe(wrapRef.value)
  }
})

onBeforeUnmount(() => {
  onPointerUp()
  resizeObs?.disconnect()
})
</script>

<style scoped>
.wds-root {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  background: var(--bg-cream);
  overflow: hidden;
  margin-bottom: 14px;
}

.wds-root.is-disabled {
  opacity: 0.55;
  pointer-events: none;
}

.wds-stage {
  padding: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #131922;
  background-image:
    linear-gradient(45deg, rgba(255, 255, 255, 0.04) 25%, transparent 25%),
    linear-gradient(-45deg, rgba(255, 255, 255, 0.04) 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, rgba(255, 255, 255, 0.04) 75%),
    linear-gradient(-45deg, transparent 75%, rgba(255, 255, 255, 0.04) 75%);
  background-size: 16px 16px;
  background-position: 0 0, 0 8px, 8px -8px, -8px 0;
  user-select: none;
  touch-action: none;
}

.wds-canvas-wrap {
  position: relative;
  display: inline-flex;
  max-width: 100%;
  overflow: hidden;
  border-radius: 6px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45);
}

.wds-canvas {
  display: block;
  max-width: 100%;
  max-height: 360px;
  width: auto;
  height: auto;
  pointer-events: none;
}

.wds-guide {
  position: absolute;
  pointer-events: none;
  z-index: 3;
}

.wds-guide--v {
  top: 0;
  bottom: 0;
  left: 50%;
  border-left: 1.5px dashed var(--bronze-bright, #e5c99f);
}

.wds-guide--h {
  left: 0;
  right: 0;
  top: 50%;
  border-top: 1.5px dashed var(--bronze-bright, #e5c99f);
}

.wds-item {
  position: absolute;
  z-index: 4;
  cursor: grab;
  touch-action: none;
  border: 1.5px dashed rgba(229, 201, 159, 0.72);
  border-radius: 4px;
  padding: 2px;
  transition: border-color 0.14s, box-shadow 0.14s;
}

.wds-item:hover,
.wds-item.is-dragging {
  border-color: var(--bronze-bright, #e5c99f);
  box-shadow: 0 0 0 2px rgba(184, 142, 92, 0.28);
}

.wds-item.is-dragging {
  cursor: grabbing;
}

.wds-logo-img {
  display: block;
  width: 100%;
  height: auto;
  pointer-events: none;
}

.wds-text-el {
  display: block;
  font-family: var(--font-sans, 'Manrope', sans-serif);
  font-weight: 600;
  line-height: 1.18;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  pointer-events: none;
}

.wds-resize-handle {
  position: absolute;
  right: -7px;
  bottom: -7px;
  width: 15px;
  height: 15px;
  padding: 0;
  border-radius: 50%;
  border: 2px solid #fff;
  background: var(--bronze, #b88e5c);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.45);
  cursor: nwse-resize;
  z-index: 5;
}

.wds-empty-overlay {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 18px;
  text-align: center;
  background: rgba(13, 22, 34, 0.48);
  color: var(--ink-on-dark, #f4f0e8);
  font-size: 0.8rem;
  font-weight: 600;
  pointer-events: none;
}

.wds-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 9px 14px;
  border-top: 1px solid var(--border);
  background: var(--bg-surface);
}

.wds-hint {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.75rem;
  color: var(--ink-muted);
}

.wds-coord {
  padding: 2px 7px;
  border-radius: 4px;
  background: var(--bg-cream-alt);
  color: var(--taupe);
  font-size: 0.72rem;
  font-weight: 700;
}

.wds-snaps {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.wds-snap-btn {
  padding: 4px 8px;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  background: var(--bg-cream);
  color: var(--navy);
  font-size: 0.7rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.14s;
}

.wds-snap-btn:hover:not(:disabled) {
  border-color: var(--bronze);
  color: var(--taupe);
}
</style>
