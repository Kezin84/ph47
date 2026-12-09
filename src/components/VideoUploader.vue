<template>
  <div class="vid-uploader">
    <div class="vid-head">
      <label class="vid-label">{{ label }}</label>
      <span class="vid-hint">Tải video MP4/MOV trực tiếp lên Cloudinary CDN (tối đa 95MB)</span>
    </div>

    <div
      v-if="!modelValue"
      class="vid-dropzone"
      :class="{ 'is-dragging': dragging, 'is-busy': uploading }"
      @dragover.prevent="dragging = true"
      @dragleave.prevent="dragging = false"
      @drop.prevent="onDrop"
      @click="fileInput?.click()"
    >
      <input ref="fileInput" type="file" accept="video/mp4,video/quicktime,video/webm,video/*" hidden @change="onSelect" />
      <Film :size="26" class="vid-icon" />
      <p v-if="!uploading">
        <strong>Kéo thả video phối cảnh vào đây</strong> hoặc bấm để chọn từ máy tính
      </p>
      <div v-else class="vid-progress-wrap">
        <p><strong>Đang tải video lên Cloudinary ({{ progress }}%)...</strong></p>
        <div class="vid-bar">
          <div class="vid-bar-fill" :style="{ width: progress + '%' }"></div>
        </div>
      </div>
      <small>Hỗ trợ MP4, MOV, WebM · Tự động tối ưu phát mượt trên điện thoại &amp; PC</small>
    </div>

    <div v-else class="vid-preview-card">
      <video :src="modelValue" controls playsinline preload="metadata" class="vid-player"></video>
      <div class="vid-preview-actions">
        <input ref="replaceInput" type="file" accept="video/mp4,video/quicktime,video/webm,video/*" hidden @change="onSelect" />
        <button type="button" class="btn btn--outline btn--sm" :disabled="uploading" @click="replaceInput?.click()">
          {{ uploading ? `Đang tải (${progress}%)...` : 'Thay video khác' }}
        </button>
        <button type="button" class="btn btn--danger btn--sm" :disabled="uploading" @click="removeVideo">
          <Trash2 :size="14" /> Xóa video
        </button>
      </div>
    </div>

    <p v-if="errorMsg" class="vid-error">{{ errorMsg }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Film, Trash2 } from 'lucide-vue-next'
import { uploadCloudinaryVideo, deleteUploadedMedia } from '../services/mediaService.js'

const props = defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, default: 'Video phối cảnh công trình (Tùy chọn)' },
  folder: { type: String, default: 'videos' },
})

const emit = defineEmits(['update:modelValue'])

const fileInput = ref(null)
const replaceInput = ref(null)
const dragging = ref(false)
const uploading = ref(false)
const progress = ref(0)
const errorMsg = ref('')

async function handleFile(file) {
  if (!file || !file.type.startsWith('video/')) {
    errorMsg.value = 'Vui lòng chọn đúng tệp video (MP4, MOV hoặc WebM).'
    return
  }
  uploading.value = true
  progress.value = 0
  errorMsg.value = ''
  const prevUrl = props.modelValue
  try {
    const res = await uploadCloudinaryVideo(file, {
      folder: props.folder,
      onProgress: (pct) => {
        progress.value = pct
      },
    })
    emit('update:modelValue', res.url)
    if (prevUrl && prevUrl !== res.url) {
      await deleteUploadedMedia(prevUrl, '', 'video')
    }
  } catch (err) {
    errorMsg.value = err?.message || 'Lỗi tải video lên Cloudinary.'
  } finally {
    uploading.value = false
    progress.value = 0
    if (fileInput.value) fileInput.value.value = ''
    if (replaceInput.value) replaceInput.value.value = ''
  }
}

function onSelect(e) {
  const file = e.target.files?.[0]
  if (file) handleFile(file)
}

function onDrop(e) {
  dragging.value = false
  const file = e.dataTransfer.files?.[0]
  if (file) handleFile(file)
}

async function removeVideo() {
  const prev = props.modelValue
  emit('update:modelValue', '')
  if (prev) {
    await deleteUploadedMedia(prev, '', 'video')
  }
}
</script>

<style scoped>
.vid-uploader {
  margin-bottom: 18px;
}

.vid-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}

.vid-label {
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--navy);
}

.vid-hint {
  font-size: 0.76rem;
  color: var(--taupe);
}

.vid-dropzone {
  border: 1.5px dashed var(--border-strong);
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  padding: 20px 16px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
}

.vid-dropzone:hover,
.vid-dropzone.is-dragging {
  background: var(--bg-cream-alt);
  border-color: var(--bronze);
}

.vid-dropzone.is-busy {
  pointer-events: none;
  opacity: 0.85;
}

.vid-icon {
  color: var(--bronze);
  margin: 0 auto 8px;
}

.vid-dropzone p {
  margin: 0 0 4px;
  font-size: 0.88rem;
  color: var(--navy);
}

.vid-dropzone small {
  font-size: 0.76rem;
  color: var(--ink-subtle);
}

.vid-progress-wrap {
  max-width: 340px;
  margin: 0 auto 6px;
}

.vid-bar {
  height: 7px;
  background: var(--bg-greige);
  border-radius: 999px;
  overflow: hidden;
  margin-top: 6px;
}

.vid-bar-fill {
  height: 100%;
  background: var(--bronze-grad);
  transition: width 0.2s ease;
}

.vid-preview-card {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  flex-wrap: wrap;
  padding: 14px;
  background: var(--bg-cream);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
}

.vid-player {
  width: 240px;
  max-height: 280px;
  border-radius: 4px;
  background: var(--navy-deep);
}

.vid-preview-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.vid-error {
  margin: 8px 0 0;
  font-size: 0.82rem;
  color: #9f2d2d;
}
</style>
