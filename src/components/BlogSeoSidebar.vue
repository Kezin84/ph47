<template>
  <aside class="seo-sidebar">
    <!-- Score Card -->
    <div class="seo-card">
      <div class="score-head">
        <div>
          <span class="score-kicker">ĐIỂM SEO &amp; E-E-A-T</span>
          <strong class="score-num" :class="scoreClass">{{ audit.score }}<span>/100</span></strong>
        </div>
        <span class="badge" :class="audit.passed ? 'badge--ok' : 'badge--warn'">
          {{ audit.passed ? 'Đạt chuẩn xuất bản' : 'Cần tối ưu thêm' }}
        </span>
      </div>

      <div class="score-bar">
        <div class="score-fill" :class="scoreClass" :style="{ width: audit.score + '%' }"></div>
      </div>

      <div class="quick-stats">
        <span><strong>{{ audit.wordCount }}</strong> từ</span>
        <span><strong>{{ audit.h2Count }}</strong> H2</span>
        <span><strong>{{ audit.kwDensity }}%</strong> mật độ KW</span>
        <span><strong>{{ audit.internalLinks }}</strong> Int. link</span>
      </div>
    </div>

    <!-- Google SERP Preview -->
    <div class="seo-card">
      <div class="serp-head">
        <span>Google SERP Preview</span>
        <div class="serp-tabs">
          <button type="button" :class="{ active: serpMode === 'desktop' }" @click="serpMode = 'desktop'">
            Desktop
          </button>
          <button type="button" :class="{ active: serpMode === 'mobile' }" @click="serpMode = 'mobile'">
            Mobile
          </button>
        </div>
      </div>

      <div class="serp-box" :class="`serp-${serpMode}`">
        <div class="serp-url">{{ previewUrl }}</div>
        <div class="serp-title">{{ previewTitle }}</div>
        <div class="serp-desc">{{ previewDesc }}</div>
      </div>
    </div>

    <!-- 12 Checklist Items -->
    <div class="seo-card">
      <div class="check-head">Checklist 12 tiêu chí (seo-geo-master)</div>
      <ul class="check-list">
        <li v-for="(chk, idx) in audit.checks" :key="idx" :class="{ 'is-ok': chk.ok }">
          <CheckCircle2 v-if="chk.ok" :size="15" class="chk-icon ok" />
          <AlertCircle v-else :size="15" class="chk-icon warn" />
          <div>
            <strong>{{ chk.label }}</strong>
            <small>{{ chk.detail }} ({{ chk.earned }}/{{ chk.maxPts }}đ)</small>
          </div>
        </li>
      </ul>
    </div>
  </aside>
</template>

<script setup>
import { ref, computed } from 'vue'
import { CheckCircle2, AlertCircle } from 'lucide-vue-next'
import { auditSeoPost } from '../../shared/blogSeo.js'

const props = defineProps({
  post: { type: Object, required: true },
  origin: { type: String, default: 'https://ph47-design.workers.dev' },
})

const serpMode = ref('desktop')
const audit = computed(() => auditSeoPost(props.post))

const scoreClass = computed(() => {
  if (audit.value.score >= 100 && audit.value.passed) return 'is-perfect'
  if (audit.value.score >= 75) return 'is-mid'
  return 'is-low'
})

const previewUrl = computed(() => {
  const base = (props.origin || 'https://ph47-design.workers.dev').replace(/\/+$/, '')
  return `${base} › blog › ${props.post.Slug || 'duong-dan-bai-viet'}`
})

const previewTitle = computed(
  () => props.post.SEO_Title || props.post.Title || 'Tiêu đề bài viết hiển thị trên Google...',
)

const previewDesc = computed(
  () =>
    props.post.SEO_Description ||
    props.post.Excerpt ||
    'Mô tả Meta Description chuẩn 110–160 ký tự giúp tăng tỷ lệ nhấp chuột (CTR) từ Google Search.',
)
</script>

<style scoped>
.seo-sidebar {
  display: grid;
  gap: 14px;
  position: sticky;
  top: 20px;
}

.seo-card {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 16px;
}

.score-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
}

.score-kicker {
  display: block;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  color: var(--ink-subtle);
}

.score-num {
  font-family: var(--font-display);
  font-size: 2.1rem;
  line-height: 1;
}

.score-num span {
  font-size: 1rem;
  color: var(--ink-subtle);
}

.score-num.is-perfect {
  color: #1c6239;
}

.score-num.is-mid {
  color: #9e6514;
}

.score-num.is-low {
  color: #9f2d2d;
}

.score-bar {
  height: 7px;
  background: var(--bg-greige-soft);
  border-radius: 999px;
  overflow: hidden;
  margin-bottom: 12px;
}

.score-fill {
  height: 100%;
  transition: width 0.25s ease;
}

.score-fill.is-perfect {
  background: #1c6239;
}

.score-fill.is-mid {
  background: #c88725;
}

.score-fill.is-low {
  background: #b53838;
}

.quick-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px;
  font-size: 0.78rem;
  color: var(--ink-muted);
}

.serp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--navy);
  margin-bottom: 10px;
}

.serp-tabs {
  display: inline-flex;
  border: 1px solid var(--border);
  border-radius: 4px;
  overflow: hidden;
}

.serp-tabs button {
  border: none;
  background: transparent;
  padding: 3px 8px;
  font-size: 0.72rem;
  cursor: pointer;
}

.serp-tabs button.active {
  background: var(--navy);
  color: #fff;
}

.serp-box {
  padding: 12px;
  background: #fff;
  border: 1px solid #e4e4e7;
  border-radius: 6px;
  font-family: Arial, sans-serif;
}

.serp-mobile {
  max-width: 310px;
}

.serp-url {
  font-size: 0.72rem;
  color: #3c4043;
  margin-bottom: 3px;
  word-break: break-all;
}

.serp-title {
  font-size: 0.96rem;
  color: #1a0dab;
  line-height: 1.3;
  margin-bottom: 4px;
}

.serp-desc {
  font-size: 0.78rem;
  color: #4d5156;
  line-height: 1.45;
}

.check-head {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--navy);
  margin-bottom: 10px;
}

.check-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 9px;
}

.check-list li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 0.78rem;
}

.check-list strong {
  display: block;
  color: var(--navy);
  font-weight: 600;
}

.check-list small {
  color: var(--ink-subtle);
}

.chk-icon {
  flex-shrink: 0;
  margin-top: 2px;
}

.chk-icon.ok {
  color: #1c6239;
}

.chk-icon.warn {
  color: #b46a18;
}
</style>
