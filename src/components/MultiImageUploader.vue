<template>
  <div class="uploader-box">
    <div class="uploader-head">
      <div class="uploader-head-left">
        <label class="uploader-label">{{ label }}</label>
        <span
          v-if="items.length"
          class="alt-summary-pill"
          :class="missingAltCount === 0 ? 'is-ok' : 'is-warn'"
        >
          {{
            missingAltCount === 0
              ? `✓ Đủ Alt SEO (${items.length}/${items.length})`
              : `⚠ Thiếu Alt SEO (${missingAltCount}/${items.length})`
          }}
        </span>
      </div>
      <span class="uploader-hint">Tự động nén WebP &amp; lưu lên Cloudinary CDN siêu nhanh</span>
    </div>

    <!-- Hidden file inputs -->
    <input
      ref="fileInput"
      type="file"
      accept="image/*"
      :multiple="multiple"
      hidden
      @change="onFileSelect"
    />
    <input
      ref="replaceFileInput"
      type="file"
      accept="image/*"
      hidden
      @change="onReplaceFileSelect"
    />

    <!-- ================= SINGLE IMAGE MODE (Hero / Cover / Studio) ================= -->
    <template v-if="!multiple && items.length > 0">
      <div
        class="single-card"
        :class="{ 'is-dragging': dragging, 'is-busy': uploading }"
        @dragover.prevent="dragging = true"
        @dragleave.prevent="dragging = false"
        @drop.prevent="onSingleReplaceDrop"
      >
        <div class="single-preview">
          <img :src="items[0].url" :alt="items[0].alt || ''" :style="thumbFrameStyle(items[0])" />
          <span v-if="items[0].sizeBytes" class="size-tag">
            WebP {{ Math.round(items[0].sizeBytes / 1024) }}KB
          </span>
          <span v-if="allowFraming && hasCustomFocal(items[0])" class="focal-tag">
            {{ focalBadgeText(items[0]) }}
          </span>

          <div v-if="uploading" class="single-overlay is-visible">
            <UploadCloud :size="24" />
            <span>Đang nén WebP &amp; tải ảnh thay thế...</span>
          </div>
          <div v-else-if="dragging" class="single-overlay is-visible">
            <RefreshCw :size="24" />
            <span>Thả ảnh vào đây để thay thế ngay</span>
          </div>
          <button
            v-else
            type="button"
            class="single-hover-btn"
            @click="triggerReplace(0)"
          >
            <RefreshCw :size="15" /> {{ replaceLabel }}
          </button>
        </div>

        <div class="single-body">
          <div class="single-toolbar">
            <button
              type="button"
              class="btn btn--primary btn--sm"
              :disabled="uploading"
              @click="triggerReplace(0)"
            >
              <RefreshCw :size="14" /> {{ uploading ? 'Đang tải...' : replaceLabel }}
            </button>
            <button
              v-if="allowFraming"
              type="button"
              class="btn btn--outline btn--sm"
              :disabled="uploading"
              @click="openFrameModal(0)"
            >
              <Crosshair :size="14" /> Căn khung ảnh
            </button>
            <button
              type="button"
              class="btn btn--outline btn--sm"
              :disabled="uploading"
              @click="showUrlBox = !showUrlBox"
            >
              <Link2 :size="14" /> {{ showUrlBox ? 'Ẩn nhập URL' : 'Thay bằng URL' }}
            </button>
            <button
              v-if="defaultImage && items[0].url !== defaultImage"
              type="button"
              class="btn btn--outline btn--sm"
              :disabled="uploading"
              @click="restoreDefaultImage"
            >
              <RotateCcw :size="14" /> Ảnh mặc định
            </button>
            <button
              type="button"
              class="mini-btn mini-btn--danger"
              :disabled="uploading"
              title="Xóa ảnh"
              @click="removeAt(0)"
            >
              <Trash2 :size="13" /> Xóa ảnh
            </button>
          </div>

          <div v-if="showUrlBox" class="url-add-row" style="margin-top: 0">
            <input
              v-model="manualUrl"
              type="text"
              placeholder="Dán link ảnh mới (/images/... hoặc https://...)"
              @keydown.enter.prevent="addManualUrl"
            />
            <input
              v-model="manualAlt"
              type="text"
              placeholder="Alt SEO cho ảnh (tùy chọn)..."
              @keydown.enter.prevent="addManualUrl"
            />
            <button type="button" class="btn btn--outline btn--sm" @click="addManualUrl">Áp dụng</button>
          </div>

          <div class="alt-field-wrap">
            <div class="alt-field-head">
              <span class="alt-field-lbl">Alt SEO cho ảnh (Google Image &amp; Trợ năng)</span>
              <span class="alt-status-dot" :class="String(items[0].alt || '').trim() ? 'is-ok' : 'is-warn'">
                {{ String(items[0].alt || '').trim() ? '✓ Đạt SEO' : '⚠ Chưa nhập Alt' }}
              </span>
            </div>
            <input
              :value="items[0].alt"
              type="text"
              class="single-alt-input"
              :class="{ 'is-missing-alt': !String(items[0].alt || '').trim() }"
              placeholder="VD: Không gian phòng khách biệt thự phong cách Quiet Luxury PH47 DESIGN..."
              @input="updateAlt(0, $event.target.value)"
            />
          </div>
        </div>
      </div>

      <p v-if="errorMsg" class="uploader-error">{{ errorMsg }}</p>
    </template>

    <!-- ================= MULTI IMAGE MODE OR EMPTY SINGLE MODE ================= -->
    <template v-else>
      <!-- Dropzone -->
      <div
        class="dropzone"
        :class="{ 'is-dragging': dragging, 'is-busy': uploading }"
        @dragover.prevent="dragging = true"
        @dragleave.prevent="dragging = false"
        @drop.prevent="onDrop"
        @click="fileInput?.click()"
      >
        <UploadCloud :size="26" class="drop-icon" />
        <p v-if="!uploading">
          <strong>Kéo thả ảnh vào đây</strong> hoặc bấm để chọn từ máy tính
        </p>
        <p v-else>
          <strong>Đang nén WebP &amp; tải lên ({{ progressText }})...</strong>
        </p>
        <small>Hỗ trợ JPG, PNG, WebP · {{ multiple ? 'Chọn được nhiều ảnh cùng lúc' : 'Chọn 1 ảnh' }}</small>
      </div>

      <!-- Manual URL Add -->
      <div class="url-add-row">
        <input
          v-model="manualUrl"
          type="text"
          placeholder="Hoặc dán link ảnh có sẵn (/images/... hoặc https://...)"
          @keydown.enter.prevent="addManualUrl"
        />
        <input
          v-model="manualAlt"
          type="text"
          placeholder="Mô tả Alt SEO cho ảnh..."
          @keydown.enter.prevent="addManualUrl"
        />
        <button type="button" class="btn btn--outline btn--sm" @click="addManualUrl">Thêm URL</button>
        <button
          v-if="!multiple && defaultImage"
          type="button"
          class="btn btn--outline btn--sm"
          @click="restoreDefaultImage"
        >
          <RotateCcw :size="13" /> Dùng ảnh mặc định
        </button>
      </div>

      <p v-if="errorMsg" class="uploader-error">{{ errorMsg }}</p>

      <!-- Uploaded Images List -->
      <div v-if="items.length" class="img-grid">
        <div v-for="(img, idx) in items" :key="img.url + idx" class="img-card">
          <div class="img-thumb">
            <img :src="img.url" :alt="img.alt || ''" :style="thumbFrameStyle(img)" />
            <span v-if="idx === 0 && multiple" class="cover-tag">Ảnh bìa</span>
            <span v-if="img.sizeBytes" class="size-tag">
              WebP {{ Math.round(img.sizeBytes / 1024) }}KB
            </span>
            <span v-if="allowFraming && hasCustomFocal(img)" class="focal-tag">
              {{ focalBadgeText(img) }}
            </span>
          </div>

          <div class="img-meta">
            <div class="alt-field-head">
              <span class="alt-field-lbl">Alt SEO ảnh #{{ idx + 1 }}</span>
              <span class="alt-status-dot" :class="String(img.alt || '').trim() ? 'is-ok' : 'is-warn'">
                {{ String(img.alt || '').trim() ? '✓ SEO' : '⚠ Thiếu Alt' }}
              </span>
            </div>
            <input
              :value="img.alt"
              type="text"
              :class="{ 'is-missing-alt': !String(img.alt || '').trim() }"
              placeholder="Nhập mô tả Alt chuẩn SEO cho ảnh..."
              @input="updateAlt(idx, $event.target.value)"
            />
            <div class="img-actions">
              <button
                v-if="allowFraming"
                type="button"
                class="mini-btn"
                title="Căn khung & điểm nhìn ảnh"
                :disabled="uploading"
                @click="openFrameModal(idx)"
              >
                <Crosshair :size="12" /> Căn khung
              </button>
              <button
                type="button"
                class="mini-btn"
                title="Thay thế ảnh này"
                :disabled="uploading"
                @click="triggerReplace(idx)"
              >
                <RefreshCw :size="12" /> Thay ảnh
              </button>
              <button
                v-if="multiple && idx > 0"
                type="button"
                class="mini-btn"
                title="Đặt làm ảnh bìa"
                @click="makeCover(idx)"
              >
                <Star :size="13" /> Làm bìa
              </button>
              <button
                v-if="multiple && idx > 0"
                type="button"
                class="mini-btn"
                title="Di chuyển lên"
                @click="move(idx, -1)"
              >
                <ArrowLeft :size="13" />
              </button>
              <button
                v-if="multiple && idx < items.length - 1"
                type="button"
                class="mini-btn"
                title="Di chuyển xuống"
                @click="move(idx, 1)"
              >
                <ArrowRight :size="13" />
              </button>
              <button
                type="button"
                class="mini-btn mini-btn--danger"
                title="Xóa ảnh"
                @click="removeAt(idx)"
              >
                <Trash2 :size="13" /> Xóa
              </button>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- Visual Focal Point & Framing Modal -->
    <ImageFrameModal
      v-if="allowFraming"
      :open="frameModalOpen"
      :image-url="frameTargetItem?.url || ''"
      :image-alt="frameTargetItem?.alt || ''"
      :focal="frameTargetItem?.focal || null"
      :aspect-hint="aspectHint"
      @close="frameModalOpen = false"
      @save="onFrameSaved"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import {
  UploadCloud,
  Star,
  ArrowLeft,
  ArrowRight,
  Trash2,
  RefreshCw,
  Link2,
  RotateCcw,
  Crosshair,
} from 'lucide-vue-next'
import ImageFrameModal from './ImageFrameModal.vue'
import { uploadWebPImage, deleteUploadedMedia } from '../services/mediaService.js'
import {
  DEFAULT_IMAGE_FOCAL,
  DEFAULT_HERO_IMAGE_FOCAL,
  isCustomFocal,
  formatFocalSummary,
  buildImageFrameStyle,
} from '../../shared/imageFraming.js'

const props = defineProps({
  modelValue: { type: Array, default: () => [] },
  label: { type: String, default: 'Hình ảnh (tự nén WebP)' },
  folder: { type: String, default: 'uploads' },
  defaultAltPrefix: { type: String, default: '' },
  multiple: { type: Boolean, default: true },
  defaultImage: { type: String, default: '' },
  replaceLabel: { type: String, default: 'Thay thế ảnh' },
  aspectHint: { type: String, default: 'landscape' }, // 'hero' | 'landscape' | 'square' | 'portrait' | 'avatar'
  allowFraming: { type: Boolean, default: true },
})

const emit = defineEmits(['update:modelValue'])

const fileInput = ref(null)
const replaceFileInput = ref(null)
const replaceTargetIdx = ref(0)
const dragging = ref(false)
const uploading = ref(false)
const progressText = ref('')
const errorMsg = ref('')
const manualUrl = ref('')
const manualAlt = ref('')
const showUrlBox = ref(false)
const frameModalOpen = ref(false)
const frameTargetIdx = ref(0)

const items = computed(() =>
  Array.isArray(props.modelValue)
    ? props.modelValue.map((x) => (typeof x === 'string' ? { url: x, alt: '' } : { ...x }))
    : [],
)

const frameTargetItem = computed(() => items.value[frameTargetIdx.value] || null)

const focalDefaults = computed(() =>
  props.aspectHint === 'hero' ? DEFAULT_HERO_IMAGE_FOCAL : DEFAULT_IMAGE_FOCAL,
)

function hasCustomFocal(img) {
  return isCustomFocal(img?.focal, focalDefaults.value)
}

function focalBadgeText(img) {
  return formatFocalSummary(img?.focal, focalDefaults.value)
}

function thumbFrameStyle(img) {
  return buildImageFrameStyle(img?.focal, {
    includeHeroFilter: props.aspectHint === 'hero',
    defaults: focalDefaults.value,
  })
}

function openFrameModal(idx) {
  frameTargetIdx.value = idx
  frameModalOpen.value = true
}

function onFrameSaved(nextFocal) {
  const idx = frameTargetIdx.value
  const next = items.value.map((x, i) => (i === idx ? { ...x, focal: { ...nextFocal } } : x))
  emitList(next)
  frameModalOpen.value = false
}

const missingAltCount = computed(
  () => items.value.filter((x) => !String(x?.alt || '').trim()).length,
)

function emitList(next) {
  emit('update:modelValue', next)
}

async function processFiles(fileList) {
  const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'))
  if (!files.length) return
  const queue = props.multiple ? files : [files[0]]
  uploading.value = true
  errorMsg.value = ''

  const next = props.multiple ? [...items.value] : []
  let done = 0
  try {
    for (const file of queue) {
      done += 1
      progressText.value = `${done}/${queue.length}`
      const defaultAlt = props.defaultAltPrefix
        ? `${props.defaultAltPrefix}${next.length ? ` — góc nhìn ${next.length + 1}` : ''}`
        : file.name.replace(/\.[^.]+$/, '')
      const uploaded = await uploadWebPImage(file, {
        folder: props.folder,
        alt: defaultAlt,
      })
      next.push(uploaded)
    }
    emitList(next)
  } catch (err) {
    errorMsg.value =
      'Lỗi tải ảnh lên Cloudinary: ' +
      (err?.message || 'Kiểm tra CLOUDINARY_API_SECRET trên Cloudflare & đăng nhập Admin.')
  } finally {
    uploading.value = false
    progressText.value = ''
    if (fileInput.value) fileInput.value.value = ''
  }
}

async function replaceAt(idx, fileList) {
  const file = Array.from(fileList || []).find((f) => f.type.startsWith('image/'))
  if (!file) return
  uploading.value = true
  errorMsg.value = ''
  progressText.value = '1/1'
  try {
    const existingAlt = items.value[idx]?.alt
    const defaultAlt = existingAlt || props.defaultAltPrefix || file.name.replace(/\.[^.]+$/, '')
    const uploaded = await uploadWebPImage(file, {
      folder: props.folder,
      alt: defaultAlt,
    })
    const next = [...items.value]
    if (idx >= 0 && idx < next.length) {
      next[idx] = uploaded
    } else {
      next.push(uploaded)
    }
    emitList(next)
    showUrlBox.value = false
  } catch (err) {
    errorMsg.value =
      'Lỗi tải ảnh thay thế lên Cloudinary: ' +
      (err?.message || 'Kiểm tra CLOUDINARY_API_SECRET trên Cloudflare & đăng nhập Admin.')
  } finally {
    uploading.value = false
    progressText.value = ''
    if (replaceFileInput.value) replaceFileInput.value.value = ''
  }
}

function triggerReplace(idx) {
  replaceTargetIdx.value = idx
  replaceFileInput.value?.click()
}

function onFileSelect(e) {
  processFiles(e.target.files)
}

function onReplaceFileSelect(e) {
  replaceAt(replaceTargetIdx.value, e.target.files)
}

function onDrop(e) {
  dragging.value = false
  processFiles(e.dataTransfer.files)
}

function onSingleReplaceDrop(e) {
  dragging.value = false
  replaceAt(0, e.dataTransfer.files)
}

function addManualUrl() {
  const url = manualUrl.value.trim()
  if (!url) return
  const existingAlt = !props.multiple ? items.value[0]?.alt : ''
  const chosenAlt = manualAlt.value.trim() || existingAlt || props.defaultAltPrefix || ''
  const item = { url, alt: chosenAlt }
  emitList(props.multiple ? [...items.value, item] : [item])
  manualUrl.value = ''
  manualAlt.value = ''
  showUrlBox.value = false
}

function restoreDefaultImage() {
  if (!props.defaultImage) return
  emitList([{ url: props.defaultImage, alt: items.value[0]?.alt || props.defaultAltPrefix || '' }])
  showUrlBox.value = false
}

function updateAlt(idx, val) {
  const next = items.value.map((x, i) => (i === idx ? { ...x, alt: val } : x))
  emitList(next)
}

function makeCover(idx) {
  const next = [...items.value]
  const [chosen] = next.splice(idx, 1)
  next.unshift(chosen)
  emitList(next)
}

function move(idx, delta) {
  const target = idx + delta
  if (target < 0 || target >= items.value.length) return
  const next = [...items.value]
  const [item] = next.splice(idx, 1)
  next.splice(target, 0, item)
  emitList(next)
}

async function removeAt(idx) {
  const target = items.value[idx]
  const next = items.value.filter((_, i) => i !== idx)
  emitList(next)
  if (target?.url || target?.publicId) {
    await deleteUploadedMedia(target.url, target.publicId)
  }
}
</script>

<style scoped>
.uploader-box {
  margin-bottom: 18px;
}

.uploader-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}

.uploader-label {
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--navy);
}

.uploader-hint {
  font-size: 0.76rem;
  color: var(--taupe);
}

.focal-tag {
  position: absolute;
  left: 8px;
  bottom: 8px;
  z-index: 2;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(13, 22, 34, 0.84);
  color: var(--bronze-bright);
  border: 1px solid rgba(212, 176, 130, 0.45);
  font-size: 0.66rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

/* Single Image Replace Card */
.single-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-md);
  overflow: hidden;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.single-card.is-dragging {
  border-color: var(--bronze);
  box-shadow: 0 0 0 3px rgba(184, 142, 92, 0.2);
}

.single-card.is-busy {
  opacity: 0.85;
}

.single-preview {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 8.5;
  max-height: 270px;
  background: var(--bg-greige);
  overflow: hidden;
}

.single-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.single-hover-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 14px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.35);
  background: rgba(17, 27, 42, 0.82);
  backdrop-filter: blur(8px);
  color: #f5f2ec;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.28);
  transition: background 0.2s, transform 0.2s;
}

.single-hover-btn:hover {
  background: var(--bronze);
  border-color: var(--bronze-light);
  transform: translateY(-1px);
}

.single-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: rgba(15, 23, 35, 0.72);
  backdrop-filter: blur(4px);
  color: #f5f2ec;
  font-size: 0.86rem;
  font-weight: 600;
}

.single-body {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.single-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.single-alt-input {
  width: 100%;
  padding: 7px 10px;
  font-size: 0.8rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--bg-cream);
}

.dropzone {
  border: 1.5px dashed var(--bronze);
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  padding: 22px 16px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
}

.dropzone:hover,
.dropzone.is-dragging {
  background: var(--bg-cream-alt);
  border-color: var(--navy);
}

.dropzone.is-busy {
  opacity: 0.7;
  pointer-events: none;
}

.drop-icon {
  color: var(--bronze);
  margin: 0 auto 8px;
}

.dropzone p {
  margin: 0 0 4px;
  font-size: 0.88rem;
  color: var(--navy);
}

.dropzone small {
  font-size: 0.76rem;
  color: var(--ink-subtle);
}

.url-add-row {
  display: flex;
  gap: 8px;
  margin-top: 10px;
  flex-wrap: wrap;
}

.url-add-row input {
  flex: 1;
  min-width: 180px;
  padding: 8px 12px;
  background: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  font-size: 0.84rem;
}

.uploader-error {
  margin: 8px 0 0;
  font-size: 0.82rem;
  color: #9f2d2d;
}

.img-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 12px;
  margin-top: 14px;
}

.img-card {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.img-thumb {
  position: relative;
  aspect-ratio: 16 / 10;
  background: var(--bg-greige);
}

.img-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cover-tag {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 2px 8px;
  font-size: 0.7rem;
  font-weight: 600;
  background: var(--navy);
  color: #fff;
  border-radius: 3px;
}

.size-tag {
  position: absolute;
  bottom: 6px;
  right: 6px;
  padding: 2px 7px;
  font-size: 0.68rem;
  background: rgba(24, 37, 56, 0.78);
  color: #f5f2ec;
  border-radius: 3px;
}

.img-meta {
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.img-meta input {
  width: 100%;
  padding: 6px 9px;
  font-size: 0.78rem;
  border: 1px solid var(--border);
  border-radius: 3px;
  background: var(--bg-cream);
}

.img-actions {
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
}

.mini-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  font-size: 0.72rem;
  border: 1px solid var(--border);
  background: var(--bg-cream);
  border-radius: 3px;
  cursor: pointer;
}

.mini-btn:hover {
  border-color: var(--navy);
}

.mini-btn--danger {
  color: #9f2d2d;
  margin-left: auto;
}

.uploader-head-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.alt-summary-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 700;
}

.alt-summary-pill.is-ok {
  background: rgba(31, 122, 74, 0.13);
  color: #166534;
}

.alt-summary-pill.is-warn {
  background: rgba(180, 108, 24, 0.16);
  color: #9a4d09;
}

.alt-field-wrap {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.alt-field-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.alt-field-lbl {
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--taupe);
}

.alt-status-dot {
  font-size: 0.68rem;
  font-weight: 700;
}

.alt-status-dot.is-ok {
  color: #166534;
}

.alt-status-dot.is-warn {
  color: #a6540d;
}

.single-alt-input.is-missing-alt,
.img-meta input.is-missing-alt {
  border-color: rgba(180, 108, 24, 0.55);
  background: rgba(255, 248, 236, 0.9);
}
</style>
