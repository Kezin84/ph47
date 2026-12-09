<template>
  <div class="tr-box">
    <div class="tr-head">
      <div>
        <h4>Bản dịch Đa ngôn ngữ (EN · 中文 · 한국어 · 日本語 · DE)</h4>
        <small>Tùy chọn — bỏ trống bất kỳ ngôn ngữ nào website sẽ tự động hiển thị bản gốc Tiếng Việt.</small>
      </div>
      <div class="tr-tabs">
        <button
          v-for="item in EXTRA_LANGS"
          :key="item.code"
          type="button"
          class="tr-tab"
          :class="{ 'is-active': activeLang === item.code, 'has-data': hasLangData(item.code) }"
          @click="activeLang = item.code"
        >
          <span>{{ item.short }}</span>
          <i v-if="hasLangData(item.code)" class="tr-dot" aria-hidden="true"></i>
        </button>
      </div>
    </div>

    <div class="tr-body">
      <div v-for="f in fields" :key="f.key" class="field">
        <label>
          {{ f.label }} — [{{ currentLangMeta.nativeName }}]
        </label>
        <AdminHtmlEditor
          v-if="f.type === 'html'"
          :key="`tr-${activeLang}-${f.key}`"
          :model-value="getVal(f.key)"
          :placeholder="placeholderFor(f.key)"
          :min-height="150"
          :code-rows="f.rows || 6"
          @update:model-value="setVal(f.key, $event)"
        />
        <textarea
          v-else-if="f.type === 'textarea'"
          :value="getVal(f.key)"
          :rows="f.rows || 2"
          :placeholder="placeholderFor(f.key)"
          @input="setVal(f.key, $event.target.value)"
        ></textarea>
        <input
          v-else
          :value="getVal(f.key)"
          :placeholder="placeholderFor(f.key)"
          @input="setVal(f.key, $event.target.value)"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import AdminHtmlEditor from './AdminHtmlEditor.vue'
import { LANG_LIST } from '../../shared/i18n.js'

const props = defineProps({
  entity: { type: Object, required: true },
  fields: { type: Array, required: true },
})

const EXTRA_LANGS = LANG_LIST.filter((l) => l.code !== 'vi')
const activeLang = ref('en')

const currentLangMeta = computed(
  () => EXTRA_LANGS.find((l) => l.code === activeLang.value) || EXTRA_LANGS[0],
)

function hasLangData(code) {
  const bucket = props.entity?.translations?.[code]
  if (!bucket) return false
  return Object.values(bucket).some((v) => String(v || '').trim() !== '')
}

function getVal(key) {
  return props.entity?.translations?.[activeLang.value]?.[key] || ''
}

function setVal(key, val) {
  if (!props.entity.translations || typeof props.entity.translations !== 'object') {
    props.entity.translations = {}
  }
  if (!props.entity.translations[activeLang.value]) {
    props.entity.translations[activeLang.value] = {}
  }
  props.entity.translations[activeLang.value][key] = val
}

function placeholderFor(key) {
  const orig = String(props.entity?.[key] || '').trim()
  if (!orig) return 'Để trống = dùng Tiếng Việt'
  return orig.length > 90 ? `VI: ${orig.slice(0, 90)}...` : `VI: ${orig}`
}
</script>

<style scoped>
.tr-box {
  margin-top: 22px;
  padding: 18px 20px;
  background: var(--bg-cream);
  border: 1px solid var(--border-bronze);
  border-radius: var(--radius-md);
}

.tr-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}

.tr-head h4 {
  margin: 0;
  font-size: 0.96rem;
  color: var(--navy);
}

.tr-head small {
  display: block;
  margin-top: 2px;
  font-size: 0.78rem;
  color: var(--ink-subtle);
}

.tr-tabs {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.tr-tab {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 11px;
  font-size: 0.76rem;
  font-weight: 700;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  background: #fff;
  color: var(--navy);
  cursor: pointer;
}

.tr-tab.is-active {
  background: var(--navy);
  border-color: var(--navy);
  color: var(--ink-on-dark);
}

.tr-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #1f7a4a;
}

.tr-body {
  display: grid;
  gap: 4px;
}

.code-textarea {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.84rem;
}
</style>
