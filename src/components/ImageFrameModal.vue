<template>
  <Teleport to="body">
    <div v-if="open && imageUrl" class="frm-backdrop" @click.self="$emit('close')">
      <div class="frm-dialog" role="dialog" aria-modal="true" aria-label="Căn chỉnh khung hiển thị ảnh">
        <!-- Header -->
        <div class="frm-head">
          <div>
            <span class="frm-eyebrow">CĂN CHỈNH ĐIỂM NHÌN &amp; XEM TRƯỚC TRỰC QUAN</span>
            <h3>Căn khung hiển thị ({{ aspectLabel }})</h3>
          </div>
          <button type="button" class="frm-close" aria-label="Đóng" @click="$emit('close')">
            <X :size="18" />
          </button>
        </div>

        <!-- Split Workspace: Interactive Focal Picker (Left) + True-to-life Previews (Right) -->
        <div class="frm-body">
          <!-- Left: Original Photo + Draggable Focal Crosshair + Sliders -->
          <div class="frm-editor">
            <div class="frm-hint">
              <Crosshair :size="14" />
              <span>Bấm hoặc kéo chấm đồng trên ảnh vào vùng muốn giữ rõ (vd: đỉnh mái, xe, khuôn mặt...)</span>
            </div>

            <div
              ref="stageRef"
              class="frm-stage"
              @pointerdown="onStagePointerDown"
              @pointermove="onStagePointerMove"
              @pointerup="onStagePointerUp"
              @pointercancel="onStagePointerUp"
            >
              <img :src="imageUrl" :alt="imageAlt || 'Ảnh gốc'" class="frm-source-img" draggable="false" />
              <div class="frm-rule-grid" aria-hidden="true"></div>
              <div
                class="frm-focal-dot"
                :style="{ left: `${draft.posX}%`, top: `${draft.posY}%` }"
                aria-hidden="true"
              >
                <span class="frm-focal-ring"></span>
                <span class="frm-focal-core"></span>
              </div>
            </div>

            <!-- Quick Presets -->
            <div class="frm-presets">
              <button type="button" class="frm-preset-btn" @click="applyPreset(50, 18)">Ưu tiên trên</button>
              <button type="button" class="frm-preset-btn" @click="applyPreset(50, 50)">Chính giữa</button>
              <button type="button" class="frm-preset-btn" @click="applyPreset(50, 78)">Ưu tiên dưới</button>
              <button
                v-if="aspectHint === 'hero'"
                type="button"
                class="frm-preset-btn"
                @click="applyPreset(58, 72)"
              >
                Lấy cả nhà &amp; sân/xe
              </button>
              <button type="button" class="frm-preset-btn frm-preset-btn--reset" @click="resetDefault">
                <RotateCcw :size="12" /> Mặc định
              </button>
            </div>

            <!-- Fine-tune Sliders -->
            <div class="frm-sliders">
              <div class="frm-slider-row">
                <label>
                  <span>Vị trí ngang (Trái ↔ Phải)</span>
                  <strong>{{ draft.posX }}%</strong>
                </label>
                <input v-model.number="draft.posX" type="range" min="0" max="100" step="1" />
              </div>

              <div class="frm-slider-row">
                <label>
                  <span>Vị trí dọc (Trên ↕ Dưới)</span>
                  <strong>{{ draft.posY }}%</strong>
                </label>
                <input v-model.number="draft.posY" type="range" min="0" max="100" step="1" />
              </div>

              <div class="frm-slider-row">
                <label>
                  <span>Thu phóng nhẹ (Zoom)</span>
                  <strong>{{ Math.round(draft.zoom * 100) }}%</strong>
                </label>
                <input v-model.number="draft.zoom" type="range" min="1" max="1.5" step="0.02" />
              </div>

              <div v-if="aspectHint === 'hero'" class="frm-slider-row">
                <label>
                  <span>Độ sáng nền ảnh Hero (cân với mô hình 3D)</span>
                  <strong>{{ Math.round((draft.brightness ?? 0.78) * 100) }}%</strong>
                </label>
                <input v-model.number="draft.brightness" type="range" min="0.5" max="1.1" step="0.02" />
              </div>
            </div>
          </div>

          <!-- Right: Live Aspect-Ratio Previews -->
          <div class="frm-previews">
            <span class="frm-preview-label">XEM TRƯỚC KẾT QUẢ HIỂN THỊ NGOÀI WEB</span>

            <!-- HERO PREVIEW: Desktop Wide + Mobile Vertical -->
            <template v-if="aspectHint === 'hero'">
              <div class="frm-prev-block">
                <small>Khung Hero PC (Màn rộng ~1920×900 · kèm lớp phủ &amp; chữ mô phỏng)</small>
                <div class="frm-box frm-box--hero-pc">
                  <img :src="imageUrl" alt="" :style="heroPreviewStyle" />
                  <div class="frm-hero-scrim"></div>
                  <div class="frm-hero-mock-text">
                    <span>PH47 DESIGN</span>
                    <strong>Tư vấn thiết kế kiến trúc, nội thất nhà ở...</strong>
                    <em></em>
                  </div>
                </div>
              </div>

              <div class="frm-prev-row-2">
                <div class="frm-prev-block">
                  <small>Khung Hero Laptop (16:9)</small>
                  <div class="frm-box frm-box--16-9">
                    <img :src="imageUrl" alt="" :style="heroPreviewStyle" />
                    <div class="frm-hero-scrim"></div>
                  </div>
                </div>

                <div class="frm-prev-block">
                  <small>Khung Mobile dọc</small>
                  <div class="frm-box frm-box--hero-mb">
                    <img :src="imageUrl" alt="" :style="heroPreviewStyle" />
                    <div class="frm-hero-scrim is-mobile"></div>
                  </div>
                </div>
              </div>
            </template>

            <!-- SQUARE PREVIEW (Products) -->
            <template v-else-if="aspectHint === 'square'">
              <div class="frm-prev-block">
                <small>Khung Thẻ Sản phẩm (Vuông 1:1)</small>
                <div class="frm-box frm-box--square">
                  <img :src="imageUrl" alt="" :style="cardPreviewStyle" />
                </div>
              </div>
            </template>

            <!-- PORTRAIT / TEAM PREVIEW -->
            <template v-else-if="aspectHint === 'portrait'">
              <div class="frm-prev-row-2">
                <div class="frm-prev-block">
                  <small>Khung Hồ sơ KTS Chủ trì (Chân dung dọc 3:4)</small>
                  <div class="frm-box frm-box--3-4">
                    <img :src="imageUrl" alt="" :style="cardPreviewStyle" />
                  </div>
                </div>
                <div class="frm-prev-block">
                  <small>Avatar tròn (Cộng sự)</small>
                  <div class="frm-box frm-box--circle">
                    <img :src="imageUrl" alt="" :style="cardPreviewStyle" />
                  </div>
                </div>
              </div>
            </template>

            <!-- AVATAR PREVIEW -->
            <template v-else-if="aspectHint === 'avatar'">
              <div class="frm-prev-block">
                <small>Khung Avatar tròn (Chủ nhà / Tác giả)</small>
                <div class="frm-box frm-box--circle-lg">
                  <img :src="imageUrl" alt="" :style="cardPreviewStyle" />
                </div>
              </div>
            </template>

            <!-- DEFAULT LANDSCAPE PREVIEW (Projects, Blog, Testimonials, Studio) -->
            <template v-else>
              <div class="frm-prev-block">
                <small>Khung Thẻ Dự án / Blog / Đánh giá (16:10)</small>
                <div class="frm-box frm-box--16-10">
                  <img :src="imageUrl" alt="" :style="cardPreviewStyle" />
                </div>
              </div>
              <div class="frm-prev-block">
                <small>Khung Dải Lookbook / Mobile (16:9)</small>
                <div class="frm-box frm-box--16-9">
                  <img :src="imageUrl" alt="" :style="cardPreviewStyle" />
                </div>
              </div>
            </template>

            <p class="frm-note">
              Ảnh gốc giữ nguyên 100% chất lượng trên Cloudinary — thay đổi này chỉ điều chỉnh khung hiển thị nên có thể sửa lại bất kỳ lúc nào.
            </p>
          </div>
        </div>

        <!-- Footer -->
        <div class="frm-foot">
          <span class="frm-summary">
            Tọa độ hiện tại: <strong>{{ draft.posX }}% · {{ draft.posY }}%</strong>
            <template v-if="draft.zoom > 1.01"> · Zoom <strong>{{ Math.round(draft.zoom * 100) }}%</strong></template>
            <template v-if="aspectHint === 'hero'"> · Sáng <strong>{{ Math.round((draft.brightness ?? 0.78) * 100) }}%</strong></template>
          </span>
          <div class="frm-foot-actions">
            <button type="button" class="btn btn--outline btn--sm" @click="$emit('close')">Hủy</button>
            <button type="button" class="btn btn--primary btn--sm" @click="confirmSave">
              <Check :size="15" /> Áp dụng khung ảnh
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { reactive, ref, computed, watch } from 'vue'
import { X, Crosshair, RotateCcw, Check } from 'lucide-vue-next'
import {
  DEFAULT_IMAGE_FOCAL,
  DEFAULT_HERO_IMAGE_FOCAL,
  normalizeImageFocal,
  buildImageFrameStyle,
} from '../../shared/imageFraming.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  imageUrl: { type: String, default: '' },
  imageAlt: { type: String, default: '' },
  focal: { type: Object, default: null },
  aspectHint: { type: String, default: 'landscape' }, // 'hero' | 'landscape' | 'square' | 'portrait' | 'avatar'
})

const emit = defineEmits(['close', 'save'])

const stageRef = ref(null)
let dragging = false

const defaultsObj = computed(() =>
  props.aspectHint === 'hero'
    ? DEFAULT_HERO_IMAGE_FOCAL
    : props.aspectHint === 'portrait' || props.aspectHint === 'avatar'
      ? { posX: 50, posY: 22, zoom: 1 }
      : DEFAULT_IMAGE_FOCAL,
)

const draft = reactive({
  posX: 50,
  posY: 50,
  zoom: 1,
  brightness: 0.78,
})

watch(
  () => [props.open, props.focal, props.aspectHint],
  ([isOpen]) => {
    if (!isOpen) return
    const norm = normalizeImageFocal(props.focal, defaultsObj.value)
    draft.posX = norm.posX
    draft.posY = norm.posY
    draft.zoom = norm.zoom
    draft.brightness = norm.brightness ?? DEFAULT_HERO_IMAGE_FOCAL.brightness
  },
  { immediate: true },
)

const aspectLabel = computed(() => {
  switch (props.aspectHint) {
    case 'hero':
      return 'Ảnh nền Hero PC & Mobile'
    case 'square':
      return 'Thẻ Sản phẩm 1:1'
    case 'portrait':
      return 'Ảnh Chân dung / Đội ngũ'
    case 'avatar':
      return 'Avatar tròn'
    default:
      return 'Thẻ Dự án / Blog / Gallery 16:10'
  }
})

const heroPreviewStyle = computed(() =>
  buildImageFrameStyle(draft, { includeHeroFilter: true }),
)

const cardPreviewStyle = computed(() =>
  buildImageFrameStyle({ posX: draft.posX, posY: draft.posY, zoom: draft.zoom }),
)

function updateFromPointer(e) {
  const el = stageRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  if (!rect.width || !rect.height) return
  const x = Math.round(((e.clientX - rect.left) / rect.width) * 100)
  const y = Math.round(((e.clientY - rect.top) / rect.height) * 100)
  draft.posX = Math.max(0, Math.min(100, x))
  draft.posY = Math.max(0, Math.min(100, y))
}

function onStagePointerDown(e) {
  dragging = true
  e.currentTarget?.setPointerCapture?.(e.pointerId)
  updateFromPointer(e)
}

function onStagePointerMove(e) {
  if (!dragging) return
  updateFromPointer(e)
}

function onStagePointerUp(e) {
  dragging = false
  try {
    e.currentTarget?.releasePointerCapture?.(e.pointerId)
  } catch {
    // ignore
  }
}

function applyPreset(x, y) {
  draft.posX = x
  draft.posY = y
}

function resetDefault() {
  const d = defaultsObj.value
  draft.posX = d.posX
  draft.posY = d.posY
  draft.zoom = d.zoom
  if (props.aspectHint === 'hero') {
    draft.brightness = DEFAULT_HERO_IMAGE_FOCAL.brightness
  }
}

function confirmSave() {
  const payload = {
    posX: Math.round(draft.posX),
    posY: Math.round(draft.posY),
    zoom: Number(Number(draft.zoom || 1).toFixed(2)),
  }
  if (props.aspectHint === 'hero') {
    payload.brightness = Number(Number(draft.brightness ?? DEFAULT_HERO_IMAGE_FOCAL.brightness).toFixed(2))
  }
  emit('save', payload)
}
</script>

<style scoped>
.frm-backdrop {
  position: fixed;
  inset: 0;
  z-index: 140;
  background: rgba(11, 18, 28, 0.72);
  backdrop-filter: blur(6px);
  display: grid;
  place-items: center;
  padding: 16px;
}

.frm-dialog {
  width: min(100%, 980px);
  max-height: 92dvh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--bg-cream);
  color: var(--navy);
  border: 1px solid var(--border-bronze);
  border-radius: 18px;
  box-shadow: 0 28px 72px rgba(0, 0, 0, 0.42);
}

.frm-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 22px;
  border-bottom: 1px solid var(--border);
  background: var(--bg-surface);
}

.frm-eyebrow {
  display: block;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: var(--bronze);
}

.frm-head h3 {
  margin: 2px 0 0;
  font-size: 1.2rem;
}

.frm-close {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid var(--border-strong);
  background: var(--bg-cream);
  color: var(--navy);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.frm-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
  gap: 20px;
  padding: 18px 22px;
}

.frm-hint {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 0.78rem;
  color: var(--ink-muted);
  margin-bottom: 10px;
}

.frm-hint svg {
  color: var(--bronze);
  flex-shrink: 0;
}

.frm-stage {
  position: relative;
  width: 100%;
  border-radius: 12px;
  overflow: hidden;
  background: #0d1622;
  border: 1px solid var(--border-strong);
  cursor: crosshair;
  touch-action: none;
  user-select: none;
}

.frm-source-img {
  width: 100%;
  max-height: 340px;
  object-fit: contain;
  display: block;
  margin: 0 auto;
  pointer-events: none;
}

.frm-rule-grid {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(to right, rgba(255, 255, 255, 0.16) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.16) 1px, transparent 1px);
  background-size: 33.333% 33.333%;
}

.frm-focal-dot {
  position: absolute;
  transform: translate(-50%, -50%);
  pointer-events: none;
  z-index: 3;
}

.frm-focal-ring {
  display: block;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 2px solid #fff;
  box-shadow: 0 0 0 2px rgba(184, 142, 92, 0.9), 0 4px 14px rgba(0, 0, 0, 0.55);
  background: rgba(184, 142, 92, 0.24);
}

.frm-focal-core {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #fff;
  transform: translate(-50%, -50%);
}

.frm-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 12px 0;
}

.frm-preset-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 10px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  color: var(--navy);
  font-family: inherit;
  font-size: 0.74rem;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.18s, background 0.18s;
}

.frm-preset-btn:hover {
  border-color: var(--bronze);
  background: rgba(184, 142, 92, 0.12);
}

.frm-preset-btn--reset {
  margin-left: auto;
  color: var(--taupe);
}

.frm-sliders {
  display: grid;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 10px;
  background: var(--bg-surface);
  border: 1px solid var(--border);
}

.frm-slider-row label {
  display: flex;
  justify-content: space-between;
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--ink-muted);
  margin-bottom: 3px;
}

.frm-slider-row strong {
  color: var(--navy);
  font-variant-numeric: tabular-nums;
}

.frm-slider-row input[type='range'] {
  width: 100%;
  accent-color: var(--bronze);
  cursor: pointer;
}

.frm-previews {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.frm-preview-label {
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  color: var(--bronze);
}

.frm-prev-block small {
  display: block;
  font-size: 0.74rem;
  color: var(--ink-muted);
  margin-bottom: 6px;
}

.frm-prev-row-2 {
  display: grid;
  grid-template-columns: 1.5fr 0.72fr;
  gap: 12px;
  align-items: start;
}

.frm-box {
  position: relative;
  width: 100%;
  overflow: hidden;
  border-radius: 10px;
  border: 1px solid var(--border-strong);
  background: #0d1622;
}

.frm-box img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.frm-box--hero-pc {
  aspect-ratio: 2.15 / 1;
}

.frm-box--hero-mb {
  aspect-ratio: 9 / 15;
}

.frm-box--16-10 {
  aspect-ratio: 16 / 10;
}

.frm-box--16-9 {
  aspect-ratio: 16 / 9;
}

.frm-box--square {
  aspect-ratio: 1 / 1;
  max-width: 280px;
}

.frm-box--4-3 {
  aspect-ratio: 4 / 3;
  max-width: 320px;
}

.frm-box--3-4 {
  aspect-ratio: 3 / 4;
  max-width: 210px;
}

.frm-box--circle {
  width: 84px;
  height: 84px;
  border-radius: 50%;
}

.frm-box--circle-lg {
  width: 150px;
  height: 150px;
  border-radius: 50%;
}

.frm-hero-scrim {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(
    102deg,
    rgba(10, 17, 27, 0.88) 0%,
    rgba(13, 22, 34, 0.72) 42%,
    rgba(14, 24, 38, 0.42) 72%,
    rgba(14, 24, 38, 0.34) 100%
  );
}

.frm-hero-scrim.is-mobile {
  background: linear-gradient(
    180deg,
    rgba(10, 17, 27, 0.72) 0%,
    rgba(12, 21, 33, 0.54) 44%,
    rgba(10, 17, 27, 0.84) 100%
  );
}

.frm-hero-mock-text {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  max-width: 48%;
  pointer-events: none;
  color: #f4f0e8;
}

.frm-hero-mock-text span {
  display: block;
  font-size: 0.5rem;
  letter-spacing: 0.16em;
  color: #e5c99f;
  margin-bottom: 3px;
}

.frm-hero-mock-text strong {
  display: block;
  font-family: var(--font-display);
  font-size: 0.78rem;
  line-height: 1.22;
  font-weight: 500;
}

.frm-hero-mock-text em {
  display: block;
  margin-top: 6px;
  width: 58px;
  height: 12px;
  border-radius: 4px;
  background: var(--bronze-grad);
}

.frm-note {
  margin: auto 0 0;
  font-size: 0.74rem;
  line-height: 1.5;
  color: var(--ink-subtle);
}

.frm-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 13px 22px;
  border-top: 1px solid var(--border);
  background: var(--bg-surface);
}

.frm-summary {
  font-size: 0.8rem;
  color: var(--ink-muted);
}

.frm-foot-actions {
  display: flex;
  gap: 8px;
}

@media (max-width: 820px) {
  .frm-body {
    grid-template-columns: 1fr;
  }
}
</style>
