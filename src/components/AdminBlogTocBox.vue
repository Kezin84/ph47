<template>
  <div class="sub-card toc-admin-card">
    <div class="sub-card__head">
      <div>
        <h4>
          Bảng Mục lục (Table of Contents)
          <span
            class="toc-status-pill"
            :class="isTocEnabled ? (tocItems.length ? 'is-ok' : 'is-warn') : 'is-off'"
          >
            {{
              !isTocEnabled
                ? 'Đang tắt'
                : tocItems.length
                  ? `Đang bật · ${tocItems.length} mục`
                  : 'Chưa có H2/H3 trong bài'
            }}
          </span>
        </h4>
        <small style="color: var(--ink-subtle)">
          Tùy chỉnh tên khung Mục lục theo chủ đề từng bài viết và rút gọn tên từng mục H2/H3 nếu cần (giữ nguyên tiêu đề gốc trong nội dung).
        </small>
      </div>
      <label class="toggle-inline">
        <input
          :checked="isTocEnabled"
          type="checkbox"
          style="width: auto"
          @change="post.TOC_Enabled = $event.target.checked"
        />
        Hiển thị Mục lục
      </label>
    </div>

    <div v-if="isTocEnabled" class="toc-admin-body">
      <!-- TOC Title + Quick Suggestions -->
      <div class="field" style="margin-bottom: 10px">
        <label>Tên bảng mục lục riêng cho bài viết này</label>
        <input
          v-model="post.TOC_Title"
          placeholder="Mục lục bài viết (để trống = dùng mặc định)"
        />
        <div class="toc-suggest-row">
          <span class="toc-suggest-lbl">Gợi ý nhanh:</span>
          <button
            v-for="s in titleSuggestions"
            :key="s.label"
            type="button"
            class="toc-chip"
            :class="{ 'is-active': String(post.TOC_Title || '').trim() === s.value }"
            @click="post.TOC_Title = s.value"
          >
            {{ s.label }}
          </button>
        </div>
      </div>

      <!-- Depth, Count Label & Default Open State -->
      <div class="form-grid-3" style="margin-bottom: 14px">
        <div class="field" style="margin-bottom: 0">
          <label>Cấp độ Heading đưa vào Mục lục</label>
          <select
            :value="Number(post.TOC_Max_Level) || 3"
            @change="post.TOC_Max_Level = Number($event.target.value)"
          >
            <option :value="2">Chỉ H2 (Gọn nhất)</option>
            <option :value="3">H2 &amp; H3 (Khuyên dùng)</option>
            <option :value="4">H2, H3 &amp; H4 (Chi tiết)</option>
          </select>
        </div>
        <div class="field" style="margin-bottom: 0">
          <div class="toc-label-row">
            <label>Nhãn đếm mục</label>
            <label class="toc-mini-check">
              <input
                :checked="post.TOC_Show_Count !== false"
                type="checkbox"
                style="width: auto"
                @change="post.TOC_Show_Count = $event.target.checked"
              />
              <span>Hiện</span>
            </label>
          </div>
          <input
            v-model="post.TOC_Count_Label"
            :disabled="post.TOC_Show_Count === false"
            placeholder="mục (VD: phần, bước...)"
          />
        </div>
        <div class="field" style="margin-bottom: 0">
          <label>Trạng thái khi khách mở bài</label>
          <select
            :value="post.TOC_Default_Open === false ? 'closed' : 'open'"
            @change="post.TOC_Default_Open = $event.target.value !== 'closed'"
          >
            <option value="open">Mở sẵn danh sách mục lục</option>
            <option value="closed">Thu gọn mặc định (bấm để mở)</option>
          </select>
        </div>
      </div>

      <!-- Per-Heading Custom Row Labels & Hide Toggle -->
      <div v-if="allTocItems.length" class="toc-rows-panel">
        <div class="toc-rows-head">
          <button
            type="button"
            class="toc-rows-toggle"
            @click="rowsEditorOpen = !rowsEditorOpen"
          >
            <ListTree :size="15" />
            <span>
              Tùy chỉnh từng mục ({{ tocItems.length }}/{{ allTocItems.length }} hiện{{ customCount ? ` · ${customCount} đã đổi tên` : '' }}{{ hiddenCount ? ` · ${hiddenCount} đang ẩn` : '' }})
            </span>
            <ChevronDown :size="15" :class="{ 'is-rotated': rowsEditorOpen }" />
          </button>
          <button
            v-if="customCount > 0 || hiddenCount > 0"
            type="button"
            class="mini-ctrl"
            title="Khôi phục toàn bộ tên mục & hiện lại các mục đã ẩn"
            @click="resetAllLabels"
          >
            <RotateCcw :size="12" /> Đặt lại tất cả
          </button>
        </div>

        <div v-show="rowsEditorOpen" class="toc-rows-list">
          <div
            v-for="item in allTocItems"
            :key="item.id"
            class="toc-row-item"
            :class="[`is-lvl-${item.level}`, { 'is-hidden': item.hidden }]"
          >
            <div class="toc-row-orig">
              <span class="toc-lvl-tag">H{{ item.level }}</span>
              <span class="toc-row-num">{{ item.hidden ? 'Ẩn' : `${item.number}.` }}</span>
              <span class="toc-row-src" :title="item.originalText">{{ item.originalText }}</span>
            </div>
            <div class="toc-row-input-wrap">
              <input
                :value="getCustomLabel(item.id)"
                type="text"
                :disabled="item.hidden"
                :placeholder="item.originalText"
                @input="setCustomLabel(item.id, $event.target.value)"
              />
              <button
                v-if="!item.hidden && item.isCustom"
                type="button"
                class="toc-row-reset"
                title="Dùng lại tiêu đề gốc"
                @click="setCustomLabel(item.id, '')"
              >
                <RotateCcw :size="12" />
              </button>
              <button
                type="button"
                class="toc-row-reset"
                :class="{ 'is-eye-off': item.hidden }"
                :title="item.hidden ? 'Hiện lại mục này trong Mục lục' : 'Ẩn mục này khỏi Mục lục'"
                @click="toggleHidden(item.id)"
              >
                <EyeOff v-if="item.hidden" :size="13" />
                <Eye v-else :size="13" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <p v-else class="toc-empty-hint">
        Thêm thẻ <code>&lt;h2&gt;</code> hoặc <code>&lt;h3&gt;</code> trong nội dung bài viết phía trên — bảng mục lục sẽ tự động xuất hiện để tùy chỉnh tại đây.
      </p>

      <!-- Live Reader Preview -->
      <div v-if="tocItems.length" class="toc-live-preview">
        <div class="toc-live-preview__kicker">Xem trước hiển thị trên bài viết</div>
        <div class="toc-preview-box">
          <button type="button" class="toc-preview-head" @click="previewExpanded = !previewExpanded">
            <span class="toc-preview-title">
              <ListTree :size="15" />
              <span>{{ resolvedPreviewTitle }}</span>
              <span v-if="previewCountBadge" class="toc-preview-count">{{ previewCountBadge }}</span>
            </span>
            <ChevronDown :size="15" :class="{ 'is-rotated': previewExpanded }" />
          </button>
          <ol v-show="previewExpanded" class="toc-preview-list">
            <li
              v-for="item in tocItems"
              :key="`pv-${item.id}`"
              :class="`pv-lvl-${item.level}`"
            >
              <span class="pv-num">{{ item.number }}.</span>
              <span>{{ item.text }}</span>
              <em v-if="item.isCustom" class="pv-custom-dot">tùy chỉnh</em>
            </li>
          </ol>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ListTree, ChevronDown, RotateCcw, Eye, EyeOff } from 'lucide-vue-next'
import {
  sanitizeBlogHtml,
  extractTocAndInjectHeadingIds,
  resolveBlogTocTitle,
  formatTocCountBadge,
  normalizeIdList,
} from '../../shared/blogSeo.js'

const props = defineProps({
  post: { type: Object, required: true },
})

const rowsEditorOpen = ref(false)
const previewExpanded = ref(true)

const isTocEnabled = computed(() => props.post?.TOC_Enabled !== false)

const extractedToc = computed(() => {
  const clean = sanitizeBlogHtml(props.post?.Content_HTML || '')
  return extractTocAndInjectHeadingIds(clean, {
    maxLevel: Number(props.post?.TOC_Max_Level) || 3,
    customLabels: props.post?.TOC_Custom_Labels || {},
    hiddenIds: props.post?.TOC_Hidden_Ids || [],
  })
})

const tocItems = computed(() => extractedToc.value.tocItems)
const allTocItems = computed(() => extractedToc.value.allTocItems || extractedToc.value.tocItems)

const customCount = computed(() => allTocItems.value.filter((x) => x.isCustom && !x.hidden).length)
const hiddenCount = computed(() => allTocItems.value.filter((x) => x.hidden).length)

const resolvedPreviewTitle = computed(() => resolveBlogTocTitle(props.post, 'vi'))
const previewCountBadge = computed(() =>
  formatTocCountBadge(
    tocItems.value.length,
    props.post?.TOC_Count_Label,
    props.post?.TOC_Show_Count !== false,
  ),
)

const titleSuggestions = computed(() => {
  const list = []
  const kw = String(props.post?.Focus_Keyword || '').trim()
  const rawTitle = String(props.post?.Title || '').trim()

  if (kw) {
    const capKw = kw.charAt(0).toUpperCase() + kw.slice(1)
    list.push({ label: `Nội dung: ${capKw}`, value: `Nội dung chính: ${capKw}` })
    list.push({ label: `Mục lục: ${capKw}`, value: `Mục lục ${kw}` })
  }
  if (rawTitle) {
    const shortTitle =
      rawTitle.split(/[—–|:-]/)[0].trim().slice(0, 48) || rawTitle.slice(0, 48)
    if (shortTitle && (!kw || shortTitle.toLowerCase() !== kw.toLowerCase())) {
      list.push({ label: `Theo tiêu đề bài`, value: `Nội dung chính: ${shortTitle}` })
    }
  }
  list.push({ label: 'Tóm tắt nội dung', value: 'Tóm tắt nội dung bài viết' })
  list.push({ label: 'Mặc định', value: 'Mục lục bài viết' })
  return list
})

function getCustomLabel(id) {
  return props.post?.TOC_Custom_Labels?.[id] || ''
}

function setCustomLabel(id, val) {
  if (!props.post.TOC_Custom_Labels || typeof props.post.TOC_Custom_Labels !== 'object') {
    props.post.TOC_Custom_Labels = {}
  }
  const clean = String(val || '')
  if (clean.trim()) {
    props.post.TOC_Custom_Labels[id] = clean
  } else {
    delete props.post.TOC_Custom_Labels[id]
  }
}

function toggleHidden(id) {
  const current = normalizeIdList(props.post?.TOC_Hidden_Ids)
  const idx = current.indexOf(id)
  if (idx >= 0) current.splice(idx, 1)
  else current.push(id)
  props.post.TOC_Hidden_Ids = current
}

function resetAllLabels() {
  props.post.TOC_Custom_Labels = {}
  props.post.TOC_Hidden_Ids = []
}
</script>

<style scoped>
.toc-admin-card {
  margin-top: 18px;
}

.toc-status-pill {
  display: inline-block;
  margin-left: 8px;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  vertical-align: middle;
}

.toc-status-pill.is-ok {
  background: rgba(31, 122, 74, 0.12);
  color: #166534;
}

.toc-status-pill.is-warn {
  background: rgba(180, 136, 91, 0.18);
  color: #7a5228;
}

.toc-status-pill.is-off {
  background: rgba(100, 116, 139, 0.14);
  color: #475569;
}

.toc-admin-body {
  padding-top: 4px;
}

.toc-suggest-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: 7px;
}

.toc-suggest-lbl {
  font-size: 0.74rem;
  color: var(--ink-subtle);
  font-weight: 600;
}

.toc-chip {
  padding: 4px 9px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  color: var(--navy);
  font-size: 0.73rem;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s, color 0.15s;
}

.toc-chip:hover {
  border-color: var(--bronze);
  background: var(--bg-cream);
}

.toc-chip.is-active {
  background: var(--navy);
  border-color: var(--navy);
  color: var(--ink-on-dark);
}

.toc-rows-panel {
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  overflow: hidden;
  margin-bottom: 12px;
}

.toc-rows-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 12px;
  background: var(--bg-cream);
}

.toc-rows-toggle {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border: none;
  background: transparent;
  padding: 0;
  color: var(--navy);
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
}

.toc-rows-toggle svg.is-rotated,
.toc-preview-head svg.is-rotated {
  transform: rotate(180deg);
}

.toc-rows-list {
  padding: 10px 12px;
  display: grid;
  gap: 10px;
  border-top: 1px solid var(--border);
}

.toc-row-item {
  display: grid;
  gap: 5px;
  padding-bottom: 9px;
  border-bottom: 1px dashed var(--border);
}

.toc-row-item:last-child {
  padding-bottom: 0;
  border-bottom: none;
}

.toc-row-item.is-lvl-3 {
  padding-left: 16px;
}

.toc-row-item.is-lvl-4 {
  padding-left: 30px;
}

.toc-row-item.is-hidden {
  opacity: 0.56;
}

.toc-row-item.is-hidden input {
  text-decoration: line-through;
}

.toc-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.toc-mini-check {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.74rem;
  font-weight: 600;
  color: var(--ink-subtle);
  cursor: pointer;
}

.toc-row-reset.is-eye-off {
  opacity: 0.72;
  background: var(--bg-greige-soft);
}

.toc-preview-count {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(180, 136, 91, 0.16);
  color: #7a5228;
}

.toc-row-orig {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.76rem;
  color: var(--ink-subtle);
  min-width: 0;
}

.toc-lvl-tag {
  flex-shrink: 0;
  font-size: 0.65rem;
  font-weight: 700;
  padding: 1px 5px;
  border-radius: 4px;
  background: rgba(24, 37, 56, 0.08);
  color: var(--navy);
}

.toc-row-num {
  flex-shrink: 0;
  font-weight: 700;
  color: var(--taupe);
}

.toc-row-src {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.toc-row-input-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
}

.toc-row-input-wrap input {
  flex: 1;
  min-width: 0;
  font-size: 0.84rem;
  padding: 7px 10px;
}

.toc-row-reset {
  flex-shrink: 0;
  width: 30px;
  height: 30px;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  background: var(--bg-cream);
  color: var(--navy);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.toc-row-reset:hover {
  border-color: var(--bronze);
}

.toc-empty-hint {
  margin: 0;
  font-size: 0.8rem;
  color: var(--ink-subtle);
}

.toc-empty-hint code {
  background: var(--bg-cream);
  padding: 1px 5px;
  border-radius: 4px;
  color: var(--navy);
}

.toc-live-preview {
  margin-top: 10px;
}

.toc-live-preview__kicker {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--taupe);
  margin-bottom: 6px;
}

.toc-preview-box {
  background: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-left: 3px solid var(--bronze);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.toc-preview-head {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 11px 14px;
  border: none;
  background: transparent;
  color: var(--navy);
  font-size: 0.86rem;
  font-weight: 600;
  cursor: pointer;
}

.toc-preview-title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  text-align: left;
}

.toc-preview-list {
  list-style: none;
  margin: 0;
  padding: 10px 14px 12px;
  border-top: 1px solid var(--border);
  display: grid;
  gap: 5px;
  font-size: 0.82rem;
  color: var(--ink-muted);
}

.toc-preview-list li {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.toc-preview-list li.pv-lvl-3 {
  padding-left: 16px;
}

.toc-preview-list li.pv-lvl-4 {
  padding-left: 30px;
}

.pv-num {
  color: var(--taupe);
  font-weight: 600;
}

.pv-custom-dot {
  font-style: normal;
  font-size: 0.66rem;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(180, 136, 91, 0.16);
  color: #7a5228;
}
</style>
