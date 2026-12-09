<template>
  <div class="uploader-box">
    <div class="uploader-head">
      <label class="uploader-label">{{ label }}</label>
      <span class="uploader-hint">Tự động nén WebP &amp; lưu lên Cloudinary CDN siêu nhanh</span>
    </div>

    <!-- Dropzone -->
    <div
      class="dropzone"
      :class="{ 'is-dragging': dragging, 'is-busy': uploading }"
      @dragover.prevent="dragging = true"
      @dragleave.prevent="dragging = false"
      @drop.prevent="onDrop"
      @click="fileInput?.click()"
    >
      <input
        ref="fileInput"
        type="file"
        accept="image/*"
        :multiple="multiple"
        hidden
        @change="onFileSelect"
      />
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
      <button type="button" class="btn btn--outline btn--sm" @click="addManualUrl">Thêm URL</button>
    </div>

    <p v-if="errorMsg" class="uploader-error">{{ errorMsg }}</p>

    <!-- Uploaded Images List -->
    <div v-if="items.length" class="img-grid">
      <div v-for="(img, idx) in items" :key="img.url + idx" class="img-card">
        <div class="img-thumb">
          <img :src="img.url" :alt="img.alt || ''" />
          <span v-if="idx === 0 && multiple" class="cover-tag">Ảnh bìa</span>
          <span v-if="img.sizeBytes" class="size-tag">
            WebP {{ Math.round(img.sizeBytes / 1024) }}KB
          </span>
        </div>

        <div class="img-meta">
          <input
            :value="img.alt"
            type="text"
            placeholder="Nhập mô tả Alt chuẩn SEO cho ảnh..."
            @input="updateAlt(idx, $event.target.value)"
          />
          <div class="img-actions">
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
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { UploadCloud, Star, ArrowLeft, ArrowRight, Trash2 } from 'lucide-vue-next'
import { uploadWebPImage, deleteUploadedMedia } from '../services/mediaService.js'

const props = defineProps({
  modelValue: { type: Array, default: () => [] },
  label: { type: String, default: 'Hình ảnh (tự nén WebP)' },
  folder: { type: String, default: 'uploads' },
  defaultAltPrefix: { type: String, default: '' },
  multiple: { type: Boolean, default: true },
})

const emit = defineEmits(['update:modelValue'])

const fileInput = ref(null)
const dragging = ref(false)
const uploading = ref(false)
const progressText = ref('')
const errorMsg = ref('')
const manualUrl = ref('')

const items = computed(() =>
  Array.isArray(props.modelValue)
    ? props.modelValue.map((x) => (typeof x === 'string' ? { url: x, alt: '' } : { ...x }))
    : [],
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

function onFileSelect(e) {
  processFiles(e.target.files)
}

function onDrop(e) {
  dragging.value = false
  processFiles(e.dataTransfer.files)
}

function addManualUrl() {
  const url = manualUrl.value.trim()
  if (!url) return
  const item = { url, alt: props.defaultAltPrefix || '' }
  emitList(props.multiple ? [...items.value, item] : [item])
  manualUrl.value = ''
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
}

.url-add-row input {
  flex: 1;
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
</style>
