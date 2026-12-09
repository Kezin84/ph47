<template>
  <div class="rich-editor" :class="{ 'is-focused': focused }">
    <!-- Main Formatting Toolkit Bar -->
    <div class="rich-toolbar" @mousedown.prevent>
      <!-- Group 1: Headings & Paragraph -->
      <div class="tk-group">
        <button
          type="button"
          class="tk-btn tk-btn--txt"
          :class="{ 'is-on': activeFmt.block === 'p' }"
          title="Đoạn văn bản thường (<p>)"
          @click="applyBlock('p')"
        >
          P
        </button>
        <button
          type="button"
          class="tk-btn tk-btn--txt"
          :class="{ 'is-on': activeFmt.block === 'h2' }"
          title="Tiêu đề mục chính H2 (chuẩn SEO)"
          @click="applyBlock('h2')"
        >
          H2
        </button>
        <button
          type="button"
          class="tk-btn tk-btn--txt"
          :class="{ 'is-on': activeFmt.block === 'h3' }"
          title="Tiêu đề mục phụ H3"
          @click="applyBlock('h3')"
        >
          H3
        </button>
      </div>

      <span class="tk-sep" aria-hidden="true"></span>

      <!-- Group 2: Inline Text Styling -->
      <div class="tk-group">
        <button
          type="button"
          class="tk-btn"
          :class="{ 'is-on': activeFmt.bold }"
          title="In đậm (Ctrl+B)"
          @click="applyInline('bold', 'strong')"
        >
          <Bold :size="14" />
        </button>
        <button
          type="button"
          class="tk-btn"
          :class="{ 'is-on': activeFmt.italic }"
          title="In nghiêng (Ctrl+I)"
          @click="applyInline('italic', 'em')"
        >
          <Italic :size="14" />
        </button>
        <button
          type="button"
          class="tk-btn"
          :class="{ 'is-on': activeFmt.underline }"
          title="Gạch chân (Ctrl+U)"
          @click="applyInline('underline', 'u')"
        >
          <Underline :size="14" />
        </button>
        <button
          type="button"
          class="tk-btn"
          title="Xóa định dạng rác (giữ chữ sạch)"
          @click="clearFormatting"
        >
          <RemoveFormatting :size="14" />
        </button>
      </div>

      <span class="tk-sep" aria-hidden="true"></span>

      <!-- Group 3: Lists, Quote & Divider -->
      <div class="tk-group">
        <button
          type="button"
          class="tk-btn"
          :class="{ 'is-on': activeFmt.ul }"
          title="Danh sách dấu chấm"
          @click="applyList('ul')"
        >
          <List :size="14" />
        </button>
        <button
          type="button"
          class="tk-btn"
          :class="{ 'is-on': activeFmt.ol }"
          title="Danh sách đánh số 1, 2, 3"
          @click="applyList('ol')"
        >
          <ListOrdered :size="14" />
        </button>
        <button
          type="button"
          class="tk-btn"
          :class="{ 'is-on': activeFmt.block === 'blockquote' }"
          title="Khung trích dẫn nổi bật"
          @click="applyBlock('blockquote')"
        >
          <Quote :size="14" />
        </button>
        <button
          type="button"
          class="tk-btn"
          title="Đường kẻ ngang phân đoạn"
          @click="insertHr"
        >
          <Minus :size="14" />
        </button>
      </div>

      <span class="tk-sep" aria-hidden="true"></span>

      <!-- Group 4: Insert Link, Table & Image -->
      <div class="tk-group">
        <button
          type="button"
          class="tk-btn"
          :class="{ 'is-on': activePanel === 'link' }"
          title="Chèn liên kết (Link)"
          @click="toggleLinkPanel"
        >
          <Link2 :size="14" />
        </button>
        <button
          type="button"
          class="tk-btn"
          :class="{ 'is-on': activePanel === 'table' }"
          title="Chèn bảng thông số"
          @click="toggleTablePanel"
        >
          <Table2 :size="14" />
        </button>
        <button
          type="button"
          class="tk-btn tk-btn--labeled"
          :class="{ 'is-on': activePanel === 'image' }"
          :disabled="uploadingImg"
          title="Chèn ảnh WebP chuẩn SEO (có nhập mô tả Alt)"
          @click="toggleImagePanel"
        >
          <ImagePlus :size="14" />
          <span>{{ uploadingImg ? 'Đang tải...' : 'Ảnh' }}</span>
        </button>
        <input
          ref="imgFileRef"
          type="file"
          accept="image/*"
          hidden
          @change="onImageSelected"
        />
      </div>

      <span v-if="mode === 'visual'" class="tk-sep" aria-hidden="true"></span>

      <!-- Group 5: Undo / Redo (Visual mode) -->
      <div v-if="mode === 'visual'" class="tk-group">
        <button type="button" class="tk-btn" title="Hoàn tác (Ctrl+Z)" @click="execSimple('undo')">
          <Undo2 :size="14" />
        </button>
        <button type="button" class="tk-btn" title="Làm lại (Ctrl+Y)" @click="execSimple('redo')">
          <Redo2 :size="14" />
        </button>
      </div>

      <!-- Right: Mode Toggle (Visual vs HTML Code) -->
      <div class="tk-mode-switch">
        <button
          type="button"
          class="tk-mode-btn"
          :class="{ 'is-active': mode === 'visual' }"
          @click="switchMode('visual')"
        >
          <Eye :size="13" /> Trực quan
        </button>
        <button
          type="button"
          class="tk-mode-btn"
          :class="{ 'is-active': mode === 'code' }"
          @click="switchMode('code')"
        >
          <Code2 :size="13" /> HTML
        </button>
      </div>
    </div>

    <!-- Inline Popover: Insert Link -->
    <div v-if="activePanel === 'link'" class="tk-subbar">
      <input
        v-model="linkDraft.text"
        type="text"
        placeholder="Chữ hiển thị (VD: Xem dự án biệt thự)"
        @keydown.enter.prevent="confirmInsertLink"
      />
      <input
        v-model="linkDraft.url"
        type="text"
        placeholder="Đường dẫn (/du-an hoặc https://...)"
        @keydown.enter.prevent="confirmInsertLink"
      />
      <label class="tk-check">
        <input v-model="linkDraft.blank" type="checkbox" style="width: auto" /> Tab mới
      </label>
      <button type="button" class="tk-action-btn" @click="confirmInsertLink">Chèn link</button>
      <button type="button" class="tk-cancel-btn" @click="activePanel = ''">Hủy</button>
    </div>

    <!-- Inline Popover: Insert Table -->
    <div v-if="activePanel === 'table'" class="tk-subbar">
      <span class="tk-subbar-lbl">Số cột:</span>
      <input v-model.number="tableDraft.cols" type="number" min="2" max="6" style="width: 64px" />
      <span class="tk-subbar-lbl">Số dòng dữ liệu:</span>
      <input v-model.number="tableDraft.rows" type="number" min="1" max="12" style="width: 64px" />
      <button type="button" class="tk-action-btn" @click="confirmInsertTable">Chèn bảng</button>
      <button type="button" class="tk-cancel-btn" @click="activePanel = ''">Hủy</button>
    </div>

    <!-- Inline Popover: Insert SEO Image (Upload or URL + Alt + Caption) -->
    <div v-if="activePanel === 'image'" class="tk-subbar tk-img-panel">
      <div class="tk-img-row">
        <button
          type="button"
          class="tk-action-btn"
          :disabled="uploadingImg"
          @click="imgFileRef?.click()"
        >
          {{ uploadingImg ? 'Đang nén WebP...' : 'Chọn ảnh từ máy' }}
        </button>
        <input
          v-model="imgDraft.url"
          type="text"
          placeholder="Hoặc dán URL ảnh (/images/... hoặc https://...)"
          @keydown.enter.prevent="confirmInsertImage"
        />
      </div>
      <div v-if="imgDraft.url" class="tk-img-preview-row">
        <img :src="imgDraft.url" :alt="imgDraft.alt || ''" class="tk-img-thumb" />
        <div class="tk-img-fields">
          <div class="tk-img-alt-head">
            <span class="tk-subbar-lbl">Alt SEO cho ảnh *</span>
            <span class="tk-alt-pill" :class="imgDraft.alt.trim() ? 'is-ok' : 'is-warn'">
              {{ imgDraft.alt.trim() ? '✓ Chuẩn SEO' : '⚠ Nên nhập Alt SEO' }}
            </span>
          </div>
          <input
            v-model="imgDraft.alt"
            type="text"
            placeholder="Mô tả nội dung ảnh chứa từ khóa SEO..."
            @keydown.enter.prevent="confirmInsertImage"
          />
          <input
            v-model="imgDraft.caption"
            type="text"
            placeholder="Chú thích hiển thị dưới ảnh (tùy chọn — để trống nếu không cần)"
            @keydown.enter.prevent="confirmInsertImage"
          />
        </div>
      </div>
      <div class="tk-img-actions">
        <button
          type="button"
          class="tk-action-btn"
          :disabled="!imgDraft.url.trim()"
          @click="confirmInsertImage"
        >
          Chèn ảnh chuẩn SEO
        </button>
        <button type="button" class="tk-cancel-btn" @click="closeImagePanel">Hủy</button>
      </div>
    </div>

    <!-- Inline Inspector: Click any existing <img> in Visual Editor to edit its SEO Alt -->
    <div v-if="editingImg.active && mode === 'visual'" class="tk-subbar tk-img-panel is-inspect">
      <div class="tk-img-preview-row">
        <img :src="editingImg.src" :alt="editingImg.alt || ''" class="tk-img-thumb" />
        <div class="tk-img-fields">
          <div class="tk-img-alt-head">
            <span class="tk-subbar-lbl">Chỉnh sửa Alt SEO ảnh đang chọn</span>
            <span class="tk-alt-pill" :class="editingImg.alt.trim() ? 'is-ok' : 'is-warn'">
              {{ editingImg.alt.trim() ? '✓ Đạt SEO' : '⚠ Thiếu Alt SEO' }}
            </span>
          </div>
          <input
            v-model="editingImg.alt"
            type="text"
            placeholder="Nhập mô tả Alt SEO cho ảnh này..."
            @keydown.enter.prevent="applySelectedImgAlt"
          />
          <input
            v-model="editingImg.caption"
            type="text"
            placeholder="Chú thích dưới ảnh (figcaption — tùy chọn)"
            @keydown.enter.prevent="applySelectedImgAlt"
          />
        </div>
      </div>
      <div class="tk-img-actions">
        <button type="button" class="tk-action-btn" @click="applySelectedImgAlt">Cập nhật Alt</button>
        <button type="button" class="tk-cancel-btn tk-danger-btn" @click="deleteSelectedImg">Xóa ảnh</button>
        <button type="button" class="tk-cancel-btn" @click="clearSelectedImg">Đóng</button>
      </div>
    </div>

    <!-- Upload Error -->
    <p v-if="uploadErr" class="tk-err">{{ uploadErr }}</p>

    <!-- Visual WYSIWYG Area -->
    <div
      v-show="mode === 'visual'"
      ref="visualRef"
      class="rich-visual prose"
      :style="{ minHeight: `${minHeight}px` }"
      contenteditable="true"
      :data-placeholder="placeholder"
      @input="onVisualInput"
      @click="onVisualClick"
      @focus="focused = true; refreshActiveFormats()"
      @blur="onVisualBlur"
      @keyup="refreshActiveFormats"
      @mouseup="refreshActiveFormats"
    ></div>

    <!-- Raw HTML Code Area -->
    <textarea
      v-show="mode === 'code'"
      ref="codeRef"
      :value="modelValue"
      :rows="codeRows"
      :placeholder="placeholder"
      class="rich-code"
      @focus="focused = true"
      @blur="focused = false"
      @input="onCodeInput"
    ></textarea>

    <!-- Subtle Footer Status -->
    <div class="rich-foot">
      <span>{{ mode === 'visual' ? 'Chế độ Trực quan (bôi đen chữ để định dạng · bấm vào ảnh để sửa Alt SEO)' : 'Chế độ Mã HTML (bôi đen văn bản rồi bấm nút để bọc thẻ)' }}</span>
      <div class="rich-foot-right">
        <span
          v-if="htmlImgStats.total > 0"
          class="tk-alt-pill"
          :class="htmlImgStats.missing === 0 ? 'is-ok' : 'is-warn'"
        >
          {{
            htmlImgStats.missing === 0
              ? `✓ ${htmlImgStats.total}/${htmlImgStats.total} ảnh đủ Alt SEO`
              : `⚠ ${htmlImgStats.missing}/${htmlImgStats.total} ảnh thiếu Alt SEO`
          }}
        </span>
        <span class="rich-words">{{ wordCount }} từ</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, nextTick } from 'vue'
import {
  Bold,
  Italic,
  Underline,
  RemoveFormatting,
  List,
  ListOrdered,
  Quote,
  Minus,
  Link2,
  Table2,
  ImagePlus,
  Undo2,
  Redo2,
  Eye,
  Code2,
} from 'lucide-vue-next'
import { uploadWebPImage } from '../services/mediaService.js'

const props = defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: 'Nhập nội dung chi tiết...' },
  folder: { type: String, default: 'content' },
  defaultAlt: { type: String, default: 'PH_47 DESIGN' },
  minHeight: { type: Number, default: 170 },
  codeRows: { type: Number, default: 8 },
})

const emit = defineEmits(['update:modelValue'])

const mode = ref('visual')
const focused = ref(false)
const activePanel = ref('')
const uploadingImg = ref(false)
const uploadErr = ref('')

const visualRef = ref(null)
const codeRef = ref(null)
const imgFileRef = ref(null)

let lastSyncedHtml = ''
let savedRange = null

const linkDraft = reactive({ text: '', url: '', blank: false })
const tableDraft = reactive({ cols: 2, rows: 3 })
const imgDraft = reactive({ url: '', alt: '', caption: '' })
const editingImg = reactive({ active: false, src: '', alt: '', caption: '' })
let selectedImgEl = null

const activeFmt = reactive({
  bold: false,
  italic: false,
  underline: false,
  ul: false,
  ol: false,
  block: 'p',
})

const wordCount = computed(() => {
  const plain = String(props.modelValue || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return plain ? plain.split(' ').length : 0
})

const htmlImgStats = computed(() => {
  const html = String(props.modelValue || '')
  const tags = html.match(/<img\b[^>]*>/gi) || []
  let missing = 0
  for (const tag of tags) {
    const m = tag.match(/\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i)
    const val = (m?.[1] ?? m?.[2] ?? '').trim()
    if (!val) missing += 1
  }
  return { total: tags.length, missing }
})

function escapeHtmlAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function escapeHtmlText(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function normalizeVisualHtml(rawHtml) {
  const clean = String(rawHtml || '')
    .replace(/\s+class="is-selected-img"/gi, '')
    .replace(/\bis-selected-img\b/gi, '')
    .replace(/\s+class="\s*"/gi, '')
    .trim()
  if (!clean || clean === '<br>' || clean === '<p><br></p>') return ''
  return clean
}

function syncVisualFromProp(val) {
  const next = String(val || '')
  if (visualRef.value && next !== lastSyncedHtml) {
    visualRef.value.innerHTML = next
    lastSyncedHtml = next
  }
}

function emitFromVisual() {
  if (!visualRef.value) return
  const html = normalizeVisualHtml(visualRef.value.innerHTML)
  lastSyncedHtml = html
  emit('update:modelValue', html)
}

function onVisualInput() {
  emitFromVisual()
  refreshActiveFormats()
}

function onVisualBlur() {
  focused.value = false
  saveSelection()
}

function onCodeInput(e) {
  const val = e.target.value
  lastSyncedHtml = val
  emit('update:modelValue', val)
}

function saveSelection() {
  if (mode.value !== 'visual' || !visualRef.value) return
  const sel = window.getSelection?.()
  if (sel && sel.rangeCount > 0) {
    const range = sel.getRangeAt(0)
    if (visualRef.value.contains(range.commonAncestorContainer)) {
      savedRange = range.cloneRange()
    }
  }
}

function restoreSelection() {
  if (!visualRef.value) return
  visualRef.value.focus()
  if (savedRange) {
    const sel = window.getSelection?.()
    if (sel) {
      sel.removeAllRanges()
      sel.addRange(savedRange)
    }
  }
}

function refreshActiveFormats() {
  if (mode.value !== 'visual' || typeof document === 'undefined') return
  try {
    activeFmt.bold = Boolean(document.queryCommandState('bold'))
    activeFmt.italic = Boolean(document.queryCommandState('italic'))
    activeFmt.underline = Boolean(document.queryCommandState('underline'))
    activeFmt.ul = Boolean(document.queryCommandState('insertUnorderedList'))
    activeFmt.ol = Boolean(document.queryCommandState('insertOrderedList'))
    const blk = String(document.queryCommandValue('formatBlock') || '').toLowerCase().replace(/[<>]/g, '')
    activeFmt.block = ['h2', 'h3', 'blockquote', 'p'].includes(blk) ? blk : 'p'
  } catch {
    // ignore unsupported command state
  }
}

/* ---------- CODE-MODE SELECTION HELPER ---------- */
function wrapCodeSelection(before, after, fallbackText = '') {
  const el = codeRef.value
  const current = String(props.modelValue || '')
  if (!el) {
    const next = `${current}${current ? '\n' : ''}${before}${fallbackText}${after}`
    lastSyncedHtml = next
    emit('update:modelValue', next)
    return
  }
  const start = el.selectionStart ?? current.length
  const end = el.selectionEnd ?? current.length
  const selected = current.slice(start, end) || fallbackText
  const next = current.slice(0, start) + before + selected + after + current.slice(end)
  lastSyncedHtml = next
  emit('update:modelValue', next)
  nextTick(() => {
    el.focus()
    const pos = start + before.length + selected.length + after.length
    el.setSelectionRange(pos, pos)
  })
}

function insertHtmlAtCursor(htmlSnippet) {
  if (mode.value === 'code') {
    wrapCodeSelection(htmlSnippet, '', '')
    return
  }
  restoreSelection()
  try {
    document.execCommand('insertHTML', false, htmlSnippet)
  } catch {
    if (visualRef.value) {
      visualRef.value.innerHTML += htmlSnippet
    }
  }
  emitFromVisual()
  refreshActiveFormats()
}

/* ---------- TOOLKIT ACTIONS ---------- */
function execSimple(cmd) {
  if (mode.value !== 'visual') return
  restoreSelection()
  document.execCommand(cmd, false, null)
  emitFromVisual()
  refreshActiveFormats()
}

function applyBlock(tag) {
  if (mode.value === 'code') {
    const labels = {
      p: 'Nội dung đoạn văn...',
      h2: 'Tiêu đề mục chính H2',
      h3: 'Tiêu đề phụ H3',
      blockquote: 'Điểm nhấn hoặc trích dẫn chuyên môn từ PH_47 DESIGN...',
    }
    wrapCodeSelection(`<${tag}>`, `</${tag}>\n`, labels[tag] || '')
    return
  }
  restoreSelection()
  document.execCommand('formatBlock', false, `<${tag}>`)
  emitFromVisual()
  refreshActiveFormats()
}

function applyInline(cmd, tag) {
  if (mode.value === 'code') {
    wrapCodeSelection(`<${tag}>`, `</${tag}>`, 'nội dung')
    return
  }
  restoreSelection()
  document.execCommand(cmd, false, null)
  emitFromVisual()
  refreshActiveFormats()
}

function applyList(type) {
  if (mode.value === 'code') {
    wrapCodeSelection(`<${type}>\n  <li>`, `</li>\n</${type}>\n`, 'Nội dung mục')
    return
  }
  restoreSelection()
  document.execCommand(type === 'ul' ? 'insertUnorderedList' : 'insertOrderedList', false, null)
  emitFromVisual()
  refreshActiveFormats()
}

function clearFormatting() {
  if (mode.value === 'code') {
    const el = codeRef.value
    const current = String(props.modelValue || '')
    if (!el) return
    const start = el.selectionStart ?? 0
    const end = el.selectionEnd ?? 0
    if (end > start) {
      const stripped = current.slice(start, end).replace(/<[^>]+>/g, '')
      const next = current.slice(0, start) + stripped + current.slice(end)
      lastSyncedHtml = next
      emit('update:modelValue', next)
    }
    return
  }
  restoreSelection()
  document.execCommand('removeFormat', false, null)
  emitFromVisual()
  refreshActiveFormats()
}

function insertHr() {
  insertHtmlAtCursor('<hr />')
}

function toggleLinkPanel() {
  saveSelection()
  if (activePanel.value === 'link') {
    activePanel.value = ''
    return
  }
  let selectedText = ''
  if (mode.value === 'visual') {
    selectedText = String(window.getSelection?.()?.toString() || '').trim()
  } else if (codeRef.value) {
    const cur = String(props.modelValue || '')
    selectedText = cur.slice(codeRef.value.selectionStart || 0, codeRef.value.selectionEnd || 0).trim()
  }
  linkDraft.text = selectedText
  linkDraft.url = ''
  linkDraft.blank = false
  activePanel.value = 'link'
}

function confirmInsertLink() {
  const url = String(linkDraft.url || '').trim()
  if (!url) return
  const safeHref = /^(https?:|mailto:|tel:|\/|#)/i.test(url) ? url : `https://${url}`
  const text = String(linkDraft.text || '').trim() || safeHref
  const attrs = linkDraft.blank ? ' target="_blank" rel="noopener noreferrer"' : ''
  const html = `<a href="${escapeHtmlAttr(safeHref)}"${attrs}>${escapeHtmlText(text)}</a>`
  activePanel.value = ''
  insertHtmlAtCursor(html)
}

function toggleTablePanel() {
  saveSelection()
  activePanel.value = activePanel.value === 'table' ? '' : 'table'
}

function confirmInsertTable() {
  const cols = Math.min(6, Math.max(2, Number(tableDraft.cols) || 2))
  const rows = Math.min(12, Math.max(1, Number(tableDraft.rows) || 3))
  const headCells = Array.from({ length: cols }, (_, i) => `<th>Cột ${i + 1}</th>`).join('')
  const bodyRows = Array.from({ length: rows }, (_, r) => {
    const cells = Array.from({ length: cols }, (_, c) => `<td>Nội dung ${r + 1}.${c + 1}</td>`).join('')
    return `<tr>${cells}</tr>`
  }).join('')
  const html = `<table><thead><tr>${headCells}</tr></thead><tbody>${bodyRows}</tbody></table><p></p>`
  activePanel.value = ''
  insertHtmlAtCursor(html)
}

function toggleImagePanel() {
  saveSelection()
  uploadErr.value = ''
  clearSelectedImg()
  if (activePanel.value === 'image') {
    activePanel.value = ''
    return
  }
  imgDraft.url = ''
  imgDraft.alt = props.defaultAlt || ''
  imgDraft.caption = ''
  activePanel.value = 'image'
}

function closeImagePanel() {
  activePanel.value = ''
  imgDraft.url = ''
  imgDraft.alt = ''
  imgDraft.caption = ''
}

async function onImageSelected(e) {
  const file = e.target.files?.[0]
  if (!file) return
  uploadingImg.value = true
  uploadErr.value = ''
  try {
    const suggestedAlt = imgDraft.alt.trim() || props.defaultAlt || file.name.replace(/\.[^.]+$/, '')
    const uploaded = await uploadWebPImage(file, { folder: props.folder, alt: suggestedAlt })
    imgDraft.url = uploaded.url
    if (!imgDraft.alt.trim()) imgDraft.alt = suggestedAlt
    activePanel.value = 'image'
  } catch (err) {
    uploadErr.value = 'Lỗi tải ảnh: ' + (err?.message || 'Kiểm tra kết nối Cloudinary.')
  } finally {
    uploadingImg.value = false
    if (imgFileRef.value) imgFileRef.value.value = ''
  }
}

function confirmInsertImage() {
  const url = String(imgDraft.url || '').trim()
  if (!url) return
  const alt = String(imgDraft.alt || '').trim() || props.defaultAlt || 'PH_47 DESIGN'
  const caption = String(imgDraft.caption || '').trim()
  const captionHtml = caption ? `<figcaption>${escapeHtmlText(caption)}</figcaption>` : ''
  const figureHtml = `<figure><img src="${escapeHtmlAttr(url)}" alt="${escapeHtmlAttr(alt)}" loading="lazy" />${captionHtml}</figure><p></p>`
  closeImagePanel()
  insertHtmlAtCursor(figureHtml)
}

function clearSelectedImg() {
  if (selectedImgEl) {
    selectedImgEl.classList.remove('is-selected-img')
    selectedImgEl = null
  }
  editingImg.active = false
  editingImg.src = ''
  editingImg.alt = ''
  editingImg.caption = ''
}

function onVisualClick(e) {
  const target = e.target
  if (target && target.tagName === 'IMG' && visualRef.value?.contains(target)) {
    if (selectedImgEl && selectedImgEl !== target) {
      selectedImgEl.classList.remove('is-selected-img')
    }
    selectedImgEl = target
    selectedImgEl.classList.add('is-selected-img')
    const fig = selectedImgEl.closest('figure')
    const capEl = fig?.querySelector('figcaption')
    editingImg.active = true
    editingImg.src = selectedImgEl.getAttribute('src') || ''
    editingImg.alt = selectedImgEl.getAttribute('alt') || ''
    editingImg.caption = capEl ? capEl.textContent || '' : ''
    activePanel.value = ''
  } else if (editingImg.active) {
    clearSelectedImg()
  }
}

function applySelectedImgAlt() {
  if (!selectedImgEl || !visualRef.value?.contains(selectedImgEl)) {
    clearSelectedImg()
    return
  }
  const cleanAlt = String(editingImg.alt || '').trim()
  const cleanCaption = String(editingImg.caption || '').trim()
  selectedImgEl.setAttribute('alt', cleanAlt)

  const fig = selectedImgEl.closest('figure')
  if (fig) {
    let capEl = fig.querySelector('figcaption')
    if (cleanCaption) {
      if (!capEl) {
        capEl = document.createElement('figcaption')
        fig.appendChild(capEl)
      }
      capEl.textContent = cleanCaption
    } else if (capEl) {
      capEl.remove()
    }
  } else if (cleanCaption) {
    const wrapper = document.createElement('figure')
    const capEl = document.createElement('figcaption')
    capEl.textContent = cleanCaption
    selectedImgEl.parentNode?.insertBefore(wrapper, selectedImgEl)
    wrapper.appendChild(selectedImgEl)
    wrapper.appendChild(capEl)
  }

  selectedImgEl.classList.remove('is-selected-img')
  emitFromVisual()
  selectedImgEl.classList.add('is-selected-img')
}

function deleteSelectedImg() {
  if (!selectedImgEl || !visualRef.value?.contains(selectedImgEl)) {
    clearSelectedImg()
    return
  }
  const fig = selectedImgEl.closest('figure')
  if (fig) fig.remove()
  else selectedImgEl.remove()
  clearSelectedImg()
  emitFromVisual()
}

function switchMode(nextMode) {
  if (mode.value === nextMode) return
  activePanel.value = ''
  mode.value = nextMode
  if (nextMode === 'visual') {
    nextTick(() => {
      if (visualRef.value) {
        visualRef.value.innerHTML = String(props.modelValue || '')
        lastSyncedHtml = String(props.modelValue || '')
      }
    })
  }
}

watch(
  () => props.modelValue,
  (val) => {
    if (mode.value === 'visual') {
      syncVisualFromProp(val)
    }
  },
)

onMounted(() => {
  syncVisualFromProp(props.modelValue)
})
</script>

<style scoped>
.rich-editor {
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  overflow: hidden;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.rich-editor.is-focused {
  border-color: var(--bronze);
  box-shadow: 0 0 0 3px rgba(184, 142, 92, 0.16);
}

.rich-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
  padding: 7px 10px;
  background: var(--bg-cream);
  border-bottom: 1px solid var(--border);
}

.tk-group {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}

.tk-sep {
  width: 1px;
  height: 18px;
  background: var(--border-strong);
  margin: 0 3px;
}

.tk-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-width: 29px;
  height: 29px;
  padding: 0 7px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: var(--navy);
  font-size: 0.76rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s, color 0.15s;
}

.tk-btn:hover {
  background: #fff;
  border-color: var(--border-strong);
}

.tk-btn.is-on {
  background: var(--navy);
  color: #f5f2ec;
  border-color: var(--navy);
}

.tk-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.tk-btn--txt {
  font-family: var(--font-sans);
  letter-spacing: 0.02em;
}

.tk-btn--labeled {
  padding: 0 9px;
  background: #fff;
  border-color: var(--border);
  font-weight: 600;
}

.tk-btn--labeled:hover {
  border-color: var(--bronze);
  color: var(--taupe);
}

.tk-mode-switch {
  margin-left: auto;
  display: inline-flex;
  background: var(--bg-cream-alt);
  border: 1px solid var(--border);
  border-radius: 7px;
  padding: 2px;
  gap: 2px;
}

.tk-mode-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 9px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--ink-muted);
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}

.tk-mode-btn.is-active {
  background: var(--navy);
  color: #f5f2ec;
}

.tk-subbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 9px 12px;
  background: #fffdf8;
  border-bottom: 1px solid var(--border-bronze);
}

.tk-subbar input {
  flex: 1;
  min-width: 140px;
  padding: 6px 10px !important;
  font-size: 0.82rem !important;
  border: 1px solid var(--border-strong) !important;
  border-radius: 6px !important;
  background: #fff !important;
}

.tk-subbar-lbl {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--navy);
}

.tk-check {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.78rem;
  color: var(--navy);
  white-space: nowrap;
  cursor: pointer;
}

.tk-action-btn {
  padding: 6px 12px;
  border-radius: 6px;
  border: none;
  background: var(--navy);
  color: #fff;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
}

.tk-cancel-btn {
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  background: transparent;
  color: var(--ink-muted);
  font-size: 0.78rem;
  cursor: pointer;
}

.tk-err {
  margin: 0;
  padding: 7px 12px;
  background: #fdecec;
  color: #9f2d2d;
  font-size: 0.78rem;
  border-bottom: 1px solid rgba(159, 45, 45, 0.2);
}

.rich-visual {
  padding: 14px 16px;
  font-size: 0.93rem;
  line-height: 1.72;
  color: var(--ink);
  outline: none;
  max-height: 560px;
  overflow-y: auto;
  word-break: break-word;
}

.rich-visual:empty::before {
  content: attr(data-placeholder);
  color: var(--ink-subtle);
  pointer-events: none;
}

.rich-visual :deep(h2) {
  font-size: 1.38rem;
  margin: 1em 0 0.45em;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--border);
}

.rich-visual :deep(h3) {
  font-size: 1.12rem;
  margin: 0.9em 0 0.4em;
}

.rich-visual :deep(p) {
  margin: 0 0 0.8em;
}

.rich-visual :deep(blockquote) {
  margin: 0.9em 0;
  padding: 12px 16px;
  font-size: 0.96rem;
}

.rich-visual :deep(figure) {
  margin: 1em 0;
}

.rich-visual :deep(img) {
  max-height: 280px;
  width: auto;
  border-radius: 8px;
  cursor: pointer;
  transition: box-shadow 0.16s, outline 0.16s;
}

.rich-visual :deep(img:hover) {
  box-shadow: 0 0 0 2px rgba(184, 142, 92, 0.55);
}

.rich-visual :deep(img.is-selected-img) {
  outline: 2.5px solid var(--bronze);
  outline-offset: 2px;
}

.rich-visual :deep(table) {
  min-width: 0;
  width: 100%;
  margin: 0.8em 0;
  border: 1px solid var(--border);
  font-size: 0.84rem;
}

.rich-visual :deep(th),
.rich-visual :deep(td) {
  padding: 8px 10px;
  border: 1px solid var(--border);
}

.rich-code {
  width: 100%;
  display: block;
  border: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  padding: 14px 16px !important;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace !important;
  font-size: 0.83rem !important;
  line-height: 1.62;
  background: #fdfbf7 !important;
  color: #142030 !important;
  resize: vertical;
  outline: none;
}

.rich-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 6px 12px;
  background: var(--bg-cream);
  border-top: 1px solid var(--border);
  font-size: 0.72rem;
  color: var(--ink-subtle);
}

.rich-words {
  font-weight: 700;
  color: var(--taupe);
  white-space: nowrap;
}

.rich-foot-right {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.tk-img-panel {
  flex-direction: column;
  align-items: stretch !important;
  gap: 10px !important;
  padding: 12px 14px !important;
}

.tk-img-panel.is-inspect {
  background: rgba(184, 142, 92, 0.1) !important;
  border-bottom: 1px solid var(--border-bronze);
}

.tk-img-row {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
}

.tk-img-row input {
  flex: 1;
  min-width: 200px;
}

.tk-img-preview-row {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  flex-wrap: wrap;
}

.tk-img-thumb {
  width: 96px;
  height: 70px;
  object-fit: cover;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  flex-shrink: 0;
}

.tk-img-fields {
  flex: 1;
  min-width: 220px;
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.tk-img-alt-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.tk-alt-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 700;
}

.tk-alt-pill.is-ok {
  background: rgba(31, 122, 74, 0.14);
  color: #166534;
}

.tk-alt-pill.is-warn {
  background: rgba(180, 108, 24, 0.16);
  color: #9a4d09;
}

.tk-img-actions {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
}

.tk-danger-btn {
  color: #9f2d2d !important;
  border-color: rgba(159, 45, 45, 0.3) !important;
}
</style>
