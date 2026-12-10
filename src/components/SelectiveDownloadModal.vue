<template>
  <Teleport to="body">
    <transition name="sdl-fade">
      <div
        v-if="open"
        class="sdl-backdrop"
        role="dialog"
        aria-modal="true"
        aria-label="Chọn ảnh hoặc file muốn tải về"
        @click.self="onRequestClose"
      >
        <div class="sdl-dialog">
          <!-- Header -->
          <div class="sdl-head">
            <div class="sdl-head-txt">
              <span class="sdl-eyebrow">XUẤT FILE TÙY CHỌN</span>
              <h3>Chọn ảnh / file muốn tải về</h3>
            </div>
            <button
              type="button"
              class="sdl-close"
              aria-label="Đóng"
              :disabled="busy"
              @click="onRequestClose"
            >
              <X :size="18" />
            </button>
          </div>

          <!-- Quick Selection Toolbar -->
          <div class="sdl-toolbar">
            <div class="sdl-toolbar-btns">
              <button
                type="button"
                class="sdl-pill"
                :class="{ 'is-on': allSelected && files.length > 0 }"
                :disabled="busy || !files.length"
                @click="toggleSelectAll"
              >
                <CheckSquare v-if="allSelected && files.length > 0" :size="13" />
                <Square v-else :size="13" />
                <span>{{ allSelected ? 'Bỏ chọn tất cả' : `Chọn tất cả (${files.length})` }}</span>
              </button>

              <button
                v-if="selectedCount > 0 && !allSelected"
                type="button"
                class="sdl-pill"
                :disabled="busy"
                @click="clearSelection"
              >
                Bỏ chọn
              </button>

              <button
                v-if="hasImages && hasPdfs"
                type="button"
                class="sdl-pill"
                :disabled="busy"
                @click="selectByType('image')"
              >
                Chỉ ảnh ({{ imageCount }})
              </button>

              <button
                v-if="hasImages && hasPdfs"
                type="button"
                class="sdl-pill"
                :disabled="busy"
                @click="selectByType('pdf')"
              >
                Chỉ PDF ({{ pdfCount }})
              </button>

              <button
                v-if="hasSomeDownloaded && undownloadedCount > 0"
                type="button"
                class="sdl-pill sdl-pill--accent"
                :disabled="busy"
                @click="selectUndownloaded"
              >
                Chọn file chưa tải ({{ undownloadedCount }})
              </button>
            </div>

            <div class="sdl-summary">
              <span class="sdl-count">
                Đã chọn <strong>{{ selectedCount }}/{{ files.length }}</strong>
              </span>
              <span v-if="selectedSummary.hasSize" class="sdl-size-pill" :class="{ 'is-bigger': selectedSummary.bigger }">
                {{ formatBytes(selectedSummary.est) }}
                <template v-if="selectedSummary.deltaText"> · {{ selectedSummary.deltaText }}</template>
              </span>
            </div>
          </div>

          <!-- Selectable Visual Grid -->
          <div class="sdl-body">
            <p class="sdl-hint">
              Nhấn trực tiếp vào ảnh để chọn file muốn tải về — chọn <strong>1 file</strong> sẽ tải trực tiếp, chọn từ <strong>2 file trở lên</strong> sẽ tự động gom thành 1 file ZIP.
            </p>

            <div class="sdl-grid">
              <div
                v-for="(entry, idx) in files"
                :key="entry.id"
                class="sdl-card"
                :class="{
                  'is-selected': isSelected(entry.id),
                  'is-downloaded': isDownloaded(entry.id),
                  'is-disabled': busy || (entry.isPdf && !entry.pdfDoc),
                }"
                role="checkbox"
                :aria-checked="isSelected(entry.id)"
                tabindex="0"
                @click="toggleEntry(entry)"
                @keydown.enter.prevent="toggleEntry(entry)"
                @keydown.space.prevent="toggleEntry(entry)"
              >
                <!-- Thumbnail Frame -->
                <div class="sdl-thumb-wrap">
                  <img :src="entry.url" :alt="entry.file.name" class="sdl-thumb" />

                  <!-- Selection Checkbox Indicator -->
                  <span class="sdl-check" :class="{ 'is-on': isSelected(entry.id) }" aria-hidden="true">
                    <Check v-if="isSelected(entry.id)" :size="13" :stroke-width="3" />
                  </span>

                  <!-- Top-Right Badges -->
                  <div class="sdl-top-badges">
                    <span class="sdl-fmt" :class="`sdl-fmt--${entry.isPdf ? 'pdf' : entry.settings.format}`">
                      {{ (entry.isPdf ? 'pdf' : entry.settings.format).toUpperCase() }}
                    </span>
                    <span v-if="isDownloaded(entry.id)" class="sdl-dl-done">
                      <Check :size="10" :stroke-width="3" /> Đã tải
                    </span>
                  </div>

                  <!-- PDF pages tag -->
                  <span v-if="entry.isPdf && entry.pages" class="sdl-pages">
                    {{ entry.pages }} trang
                  </span>
                </div>

                <!-- Card Info -->
                <div class="sdl-info">
                  <div class="sdl-name" :title="displayName(entry, idx)">
                    {{ displayName(entry, idx) }}
                  </div>

                  <div class="sdl-meta-row">
                    <div class="sdl-sizes">
                      <span class="sdl-orig">{{ formatBytes(entry.file.size) }}</span>
                      <span class="sdl-arr">→</span>
                      <span
                        class="sdl-est"
                        :class="{
                          'is-loading': entry.estSize === null,
                          'is-bigger': entry.estSize !== null && entry.estSize > entry.file.size,
                        }"
                      >
                        {{ entry.estSize === null ? '…' : (entry.isPdf ? '~' : '') + formatBytes(entry.estSize) }}
                      </span>
                    </div>

                    <button
                      type="button"
                      class="sdl-quick-dl"
                      :title="`Tải ngay: ${displayName(entry, idx)}`"
                      :disabled="busy || (entry.isPdf && !entry.pdfDoc)"
                      @click.stop="$emit('download-one', idx)"
                    >
                      <Download :size="13" />
                    </button>
                  </div>

                  <div class="sdl-sub-row">
                    <span v-if="entry.isPdf && !entry.pdfDoc" class="sdl-dim is-warn">Đang đọc PDF…</span>
                    <span v-else-if="!entry.isPdf && entry.w" class="sdl-dim">
                      {{ outDimText(entry) }}
                    </span>
                    <span v-else-if="entry.isPdf && entry.w" class="sdl-dim">
                      {{ entry.settings.pdfDpi }} DPI · {{ entry.settings.pdfQ }}%
                    </span>
                    <span
                      v-if="entryDeltaText(entry)"
                      class="sdl-delta"
                      :class="{ 'is-bigger': entry.estSize > entry.file.size }"
                    >
                      {{ entryDeltaText(entry) }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Progress Strip (while exporting) -->
          <div v-if="progress.visible" class="sdl-prog-bar">
            <div class="sdl-prog-track">
              <div class="sdl-prog-fill" :style="{ width: `${progress.pct}%` }"></div>
            </div>
            <div class="sdl-prog-lbl">{{ progress.label }}</div>
          </div>

          <!-- Footer -->
          <div class="sdl-foot">
            <button
              type="button"
              class="btn btn--outline btn--sm"
              :disabled="busy"
              @click="onRequestClose"
            >
              Đóng
            </button>

            <div class="sdl-foot-actions">
              <button
                type="button"
                class="btn btn--bronze btn--sm"
                :disabled="busy || selectedCount === 0"
                @click="onDownloadSelected"
              >
                <FileArchive v-if="selectedCount > 1" :size="14" />
                <Download v-else :size="14" />
                <span>
                  {{
                    selectedCount === 0
                      ? 'Chọn ít nhất 1 file'
                      : selectedCount === 1
                        ? 'Tải 1 file đã chọn'
                        : `Tải ZIP (${selectedCount} file đã chọn)`
                  }}
                </span>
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
import { Check, CheckSquare, Download, FileArchive, Square, X } from 'lucide-vue-next'
import { buildOutputFilename, computeOutputDims, formatBytes } from '../utils/imageForgeEngine.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  files: { type: Array, default: () => [] },
  renameOpts: {
    type: Object,
    default: () => ({ enabled: false, prefix: '', suffix: '', keepOriginal: false }),
  },
  downloadedIds: { type: Array, default: () => [] },
  busy: { type: Boolean, default: false },
  progress: {
    type: Object,
    default: () => ({ visible: false, pct: 0, label: '' }),
  },
})

const emit = defineEmits(['close', 'download-selected', 'download-one'])

const selectedIds = ref([])

const downloadedSet = computed(() => new Set(props.downloadedIds || []))

const imageCount = computed(() => props.files.filter((f) => !f.isPdf).length)
const pdfCount = computed(() => props.files.filter((f) => f.isPdf).length)
const hasImages = computed(() => imageCount.value > 0)
const hasPdfs = computed(() => pdfCount.value > 0)

const readyFiles = computed(() => props.files.filter((f) => !(f.isPdf && !f.pdfDoc)))

const selectedCount = computed(() => {
  const validIds = new Set(props.files.map((f) => f.id))
  return selectedIds.value.filter((id) => validIds.has(id)).length
})

const allSelected = computed(
  () => readyFiles.value.length > 0 && readyFiles.value.every((f) => selectedIds.value.includes(f.id)),
)

const hasSomeDownloaded = computed(() => props.files.some((f) => downloadedSet.value.has(f.id)))
const undownloadedCount = computed(
  () => readyFiles.value.filter((f) => !downloadedSet.value.has(f.id)).length,
)

const selectedSummary = computed(() => {
  const selSet = new Set(selectedIds.value)
  const picked = props.files.filter((f) => selSet.has(f.id) && f.estSize !== null)
  if (!picked.length) return { hasSize: false, orig: 0, est: 0, bigger: false, deltaText: '' }
  const orig = picked.reduce((sum, f) => sum + f.file.size, 0)
  const est = picked.reduce((sum, f) => sum + f.estSize, 0)
  const bigger = est > orig
  const diff = orig ? (1 - est / orig) * 100 : 0
  return {
    hasSize: true,
    orig,
    est,
    bigger,
    deltaText: diff >= 0 ? `↓${diff.toFixed(0)}%` : `↑${Math.abs(diff).toFixed(0)}%`,
  }
})

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      // Start clean so user deliberately picks the exact files they want
      selectedIds.value = []
    }
  },
)

watch(
  () => props.files.map((f) => f.id),
  (ids) => {
    const idSet = new Set(ids)
    selectedIds.value = selectedIds.value.filter((id) => idSet.has(id))
  },
)

function isSelected(id) {
  return selectedIds.value.includes(id)
}

function isDownloaded(id) {
  return downloadedSet.value.has(id)
}

function toggleEntry(entry) {
  if (props.busy) return
  if (entry.isPdf && !entry.pdfDoc) return
  const idx = selectedIds.value.indexOf(entry.id)
  if (idx >= 0) {
    selectedIds.value.splice(idx, 1)
  } else {
    selectedIds.value.push(entry.id)
  }
}

function toggleSelectAll() {
  if (props.busy) return
  if (allSelected.value) {
    selectedIds.value = []
  } else {
    selectedIds.value = readyFiles.value.map((f) => f.id)
  }
}

function clearSelection() {
  if (props.busy) return
  selectedIds.value = []
}

function selectByType(kind) {
  if (props.busy) return
  selectedIds.value = readyFiles.value
    .filter((f) => (kind === 'pdf' ? f.isPdf : !f.isPdf))
    .map((f) => f.id)
}

function selectUndownloaded() {
  if (props.busy) return
  selectedIds.value = readyFiles.value
    .filter((f) => !downloadedSet.value.has(f.id))
    .map((f) => f.id)
}

function getSelectedIndices() {
  const selSet = new Set(selectedIds.value)
  const indices = []
  props.files.forEach((f, idx) => {
    if (selSet.has(f.id)) indices.push(idx)
  })
  return indices
}

function displayName(entry, idx) {
  return buildOutputFilename(entry, idx, props.renameOpts)
}

function outDimText(entry) {
  const dims = computeOutputDims(entry.w, entry.h, entry.settings)
  return `${dims.w || entry.w}×${dims.h || entry.h} px`
}

function entryDeltaText(entry) {
  if (entry.estSize === null || !entry.file.size) return ''
  const diff = (1 - entry.estSize / entry.file.size) * 100
  return diff >= 0 ? `↓${diff.toFixed(0)}%` : `↑${Math.abs(diff).toFixed(0)}%`
}

function onDownloadSelected() {
  const indices = getSelectedIndices()
  if (!indices.length || props.busy) return
  emit('download-selected', indices)
}

function onRequestClose() {
  if (props.busy) return
  emit('close')
}

function onKeyDown(ev) {
  if (!props.open) return
  if (ev.key === 'Escape') {
    onRequestClose()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown)
})
</script>

<style scoped>
.sdl-backdrop {
  position: fixed;
  inset: 0;
  z-index: 150;
  background: rgba(11, 18, 28, 0.76);
  backdrop-filter: blur(6px);
  display: grid;
  place-items: center;
  padding: 20px;
}

.sdl-dialog {
  width: min(860px, 100%);
  max-height: calc(100dvh - 40px);
  display: flex;
  flex-direction: column;
  background: var(--bg-surface, #faf7f2);
  color: var(--ink, #1b2027);
  border: 1px solid var(--border-bronze);
  border-radius: var(--radius-lg, 18px);
  box-shadow: 0 28px 80px rgba(0, 0, 0, 0.4);
  overflow: hidden;
  min-width: 0;
}

.sdl-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 16px 22px;
  background: var(--band-deep, #0d1622);
  color: var(--ink-on-dark, #f4f0e8);
  border-bottom: 1px solid var(--border-bronze);
  flex-shrink: 0;
}

.sdl-head-txt {
  min-width: 0;
}

.sdl-eyebrow {
  display: block;
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  color: var(--bronze-light);
  margin-bottom: 2px;
}

.sdl-head h3 {
  margin: 0;
  font-size: 1.12rem;
  color: var(--ink-on-dark);
}

.sdl-close {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid rgba(212, 176, 130, 0.35);
  background: rgba(255, 255, 255, 0.06);
  color: var(--ink-on-dark);
  display: grid;
  place-items: center;
  flex-shrink: 0;
  cursor: pointer;
  transition: background 0.18s;
}

.sdl-close:hover:not(:disabled) {
  background: rgba(212, 176, 130, 0.2);
}

.sdl-close:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* Toolbar */
.sdl-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px 14px;
  flex-wrap: wrap;
  padding: 12px 22px;
  background: var(--bg-cream, #f4f0e8);
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}

.sdl-toolbar-btns {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
}

.sdl-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 11px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  color: var(--navy);
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.16s, background 0.16s, color 0.16s;
}

.sdl-pill:hover:not(:disabled) {
  border-color: var(--bronze);
  color: var(--taupe);
}

.sdl-pill.is-on {
  border-color: var(--bronze);
  background: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
}

.sdl-pill--accent {
  border-color: var(--border-bronze);
  background: color-mix(in srgb, var(--bronze) 12%, var(--bg-surface));
  color: var(--taupe);
}

.sdl-pill:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.sdl-summary {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 0.8rem;
  color: var(--ink-muted);
}

.sdl-count strong {
  color: var(--navy);
}

.sdl-size-pill {
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 0.73rem;
  font-weight: 700;
  background: rgba(22, 138, 72, 0.14);
  color: #167943;
}

.sdl-size-pill.is-bigger {
  background: rgba(217, 119, 6, 0.16);
  color: #b45309;
}

/* Body & Cards Grid */
.sdl-body {
  padding: 16px 22px 20px;
  overflow-y: auto;
  flex: 1 1 auto;
  min-height: 0;
}

.sdl-hint {
  margin: 0 0 14px;
  font-size: 0.8rem;
  color: var(--ink-subtle);
  line-height: 1.5;
}

.sdl-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(185px, 1fr));
  gap: 12px;
}

.sdl-card {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  border-radius: var(--radius-md, 12px);
  border: 1.5px solid var(--border);
  background: var(--bg-surface);
  overflow: hidden;
  cursor: pointer;
  user-select: none;
  transition: border-color 0.18s, box-shadow 0.18s, transform 0.16s;
}

.sdl-card:hover:not(.is-disabled) {
  border-color: var(--border-bronze);
  transform: translateY(-1px);
  box-shadow: var(--shadow-sm);
}

.sdl-card.is-selected {
  border-color: var(--bronze);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--bronze) 30%, transparent);
  background: color-mix(in srgb, var(--bronze) 6%, var(--bg-surface));
}

.sdl-card.is-disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.sdl-thumb-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  background: var(--bg-greige-soft, #ebe6dc);
  overflow: hidden;
}

.sdl-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.22s ease;
}

.sdl-card.is-selected .sdl-thumb {
  transform: scale(1.02);
}

.sdl-check {
  position: absolute;
  top: 8px;
  left: 8px;
  width: 22px;
  height: 22px;
  border-radius: 6px;
  border: 2px solid rgba(255, 255, 255, 0.92);
  background: rgba(13, 22, 34, 0.52);
  backdrop-filter: blur(4px);
  color: #fff;
  display: grid;
  place-items: center;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.24);
  transition: background 0.16s, border-color 0.16s, transform 0.16s;
}

.sdl-check.is-on {
  border-color: var(--bronze-light, #d4b082);
  background: var(--bronze, #b68a57);
  transform: scale(1.05);
}

.sdl-top-badges {
  position: absolute;
  top: 8px;
  right: 8px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.sdl-fmt {
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  padding: 2px 6px;
  border-radius: 4px;
  backdrop-filter: blur(4px);
}

.sdl-fmt--jpeg {
  background: rgba(37, 99, 235, 0.88);
  color: #fff;
}

.sdl-fmt--webp {
  background: rgba(22, 138, 72, 0.9);
  color: #fff;
}

.sdl-fmt--png {
  background: rgba(124, 58, 237, 0.88);
  color: #fff;
}

.sdl-fmt--pdf {
  background: rgba(185, 28, 28, 0.9);
  color: #fff;
}

.sdl-dl-done {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 0.62rem;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 999px;
  background: rgba(22, 138, 72, 0.92);
  color: #fff;
}

.sdl-pages {
  position: absolute;
  bottom: 6px;
  right: 6px;
  padding: 2px 6px;
  border-radius: 4px;
  background: rgba(13, 22, 34, 0.82);
  color: #fff;
  font-size: 0.64rem;
  font-weight: 700;
}

.sdl-info {
  padding: 9px 10px 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.sdl-name {
  font-size: 0.77rem;
  font-weight: 600;
  color: var(--navy);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sdl-meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  min-width: 0;
}

.sdl-sizes {
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 0.71rem;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
}

.sdl-orig {
  color: var(--ink-subtle);
  text-decoration: line-through;
}

.sdl-arr {
  color: var(--ink-subtle);
}

.sdl-est {
  font-weight: 700;
  color: #167943;
}

.sdl-est.is-bigger {
  color: #c2650c;
}

.sdl-est.is-loading {
  color: var(--ink-subtle);
}

.sdl-quick-dl {
  width: 26px;
  height: 26px;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  background: var(--bg-cream);
  color: var(--ink-muted);
  display: grid;
  place-items: center;
  flex-shrink: 0;
  cursor: pointer;
  transition: border-color 0.16s, background 0.16s, color 0.16s;
}

.sdl-quick-dl:hover:not(:disabled) {
  border-color: var(--bronze);
  background: var(--bronze);
  color: #fff;
}

.sdl-quick-dl:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.sdl-sub-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-size: 0.68rem;
}

.sdl-dim {
  color: var(--ink-subtle);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sdl-dim.is-warn {
  color: #c2650c;
  font-weight: 600;
}

.sdl-delta {
  font-weight: 700;
  color: #167943;
  flex-shrink: 0;
}

.sdl-delta.is-bigger {
  color: #c2650c;
}

/* Progress Strip */
.sdl-prog-bar {
  padding: 10px 22px;
  background: var(--bg-cream);
  border-top: 1px solid var(--border);
  flex-shrink: 0;
}

.sdl-prog-track {
  width: 100%;
  height: 6px;
  border-radius: 999px;
  background: var(--border);
  overflow: hidden;
  margin-bottom: 5px;
}

.sdl-prog-fill {
  height: 100%;
  background: var(--bronze-grad);
  transition: width 0.2s ease;
}

.sdl-prog-lbl {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--taupe);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Footer */
.sdl-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 14px 22px;
  background: var(--bg-cream, #f4f0e8);
  border-top: 1px solid var(--border);
  flex-shrink: 0;
}

.sdl-foot-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

/* Transition */
.sdl-fade-enter-active,
.sdl-fade-leave-active {
  transition: opacity 0.2s ease;
}

.sdl-fade-enter-from,
.sdl-fade-leave-to {
  opacity: 0;
}

/* Responsive Mobile */
@media (max-width: 640px) {
  .sdl-backdrop {
    padding: 10px;
  }
  .sdl-dialog {
    max-height: calc(100dvh - 20px);
    border-radius: var(--radius-md, 14px);
  }
  .sdl-head {
    padding: 13px 14px;
  }
  .sdl-head h3 {
    font-size: 1rem;
  }
  .sdl-toolbar {
    padding: 10px 14px;
  }
  .sdl-body {
    padding: 12px 14px 16px;
  }
  .sdl-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
  }
  .sdl-info {
    padding: 7px 8px 8px;
  }
  .sdl-name {
    font-size: 0.72rem;
  }
  .sdl-sizes {
    font-size: 0.66rem;
  }
  .sdl-foot {
    padding: 11px 14px;
  }
  .sdl-foot-actions {
    flex: 1 1 auto;
    justify-content: flex-end;
  }
  .sdl-foot-actions .btn {
    flex: 1 1 auto;
    justify-content: center;
  }
}

@media (max-width: 340px) {
  .sdl-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
