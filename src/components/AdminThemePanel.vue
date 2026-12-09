<template>
  <div class="theme-panel">
    <!-- 1. Curated Architectural Luxury Color Templates -->
    <div class="sub-card">
      <div class="sub-card__head">
        <div>
          <h4>1. Chọn Template Màu Kiến trúc &amp; Nội thất ({{ SITE_THEMES.length }} bộ màu chuẩn)</h4>
          <small class="hint-txt">
            Bấm từng mẫu để xem toàn bộ website thật bên phải đổi màu ngay lập tức (bao gồm Header, Hero, Card, Bảng giá, Footer, Logo và nét 3D Three.js).
          </small>
        </div>
      </div>

      <div class="theme-grid">
        <button
          v-for="tpl in SITE_THEMES"
          :key="tpl.id"
          type="button"
          class="theme-card"
          :class="{ 'is-active': currentThemeId === tpl.id }"
          @click="selectTheme(tpl.id)"
        >
          <!-- Mini Visual Strip -->
          <div class="theme-strip" :style="{ background: tpl.vars['--bg-cream'] }">
            <span class="theme-strip__hero" :style="{ background: tpl.vars['--band-deep'] }">
              <i class="theme-strip__accent" :style="{ background: tpl.vars['--bronze'] }"></i>
            </span>
            <span class="theme-strip__swatches">
              <i
                v-for="(hex, i) in tpl.swatches"
                :key="i"
                :style="{ background: hex }"
                :title="hex"
              ></i>
            </span>
            <span class="theme-mode-pill" :class="{ 'is-dark': tpl.isDark }">
              {{ tpl.isDark ? 'Dark Luxury' : 'Light Editorial' }}
            </span>
          </div>

          <div class="theme-card__body">
            <div class="theme-card__top">
              <strong>{{ tpl.name }}</strong>
              <span v-if="currentThemeId === tpl.id" class="theme-active-badge">
                <Check :size="12" /> Đang chọn
              </span>
            </div>
            <span class="theme-tag">{{ tpl.tag }}</span>
            <p class="theme-desc">{{ tpl.desc }}</p>
          </div>
        </button>
      </div>
    </div>

    <!-- 2. Custom Accent Color Override -->
    <div class="sub-card">
      <div class="sub-card__head">
        <div>
          <h4>2. Tùy chỉnh Màu nhấn Kim loại / Nút CTA (Accent Color — Tùy chọn)</h4>
          <small class="hint-txt">
            Giữ nguyên bảng nền của Template nhưng thay đổi màu đồng/vàng nhấn cho nút bấm, viền, thẻ giá và khung 3D.
          </small>
        </div>
        <button
          v-if="settings.customAccent"
          type="button"
          class="btn btn--outline btn--sm"
          @click="settings.customAccent = ''"
        >
          Dùng màu chuẩn của Template
        </button>
      </div>

      <div class="accent-row">
        <label class="color-picker-wrap">
          <input
            type="color"
            :value="effectiveAccentHex"
            @input="settings.customAccent = $event.target.value"
          />
          <span>{{ settings.customAccent || 'Mặc định Template' }}</span>
        </label>

        <div class="quick-accents">
          <button
            v-for="sw in QUICK_ACCENTS"
            :key="sw.hex"
            type="button"
            class="quick-swatch"
            :class="{ 'is-active': (settings.customAccent || '').toLowerCase() === sw.hex.toLowerCase() }"
            :title="sw.label"
            @click="settings.customAccent = sw.hex"
          >
            <i :style="{ background: sw.hex }"></i>
            <span>{{ sw.label }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- 3. Typography / Font Pairings -->
    <div class="sub-card">
      <div class="sub-card__head">
        <div>
          <h4>3. Bộ Font chữ Kiến trúc (Hỗ trợ đầy đủ dấu Tiếng Việt)</h4>
          <small class="hint-txt">
            Đổi sắc thái thương hiệu từ Hoàng gia Cổ điển sang Hiện đại Tối giản chỉ với 1 bấm.
          </small>
        </div>
      </div>

      <div class="font-grid">
        <button
          v-for="fp in FONT_PRESETS"
          :key="fp.id"
          type="button"
          class="font-card"
          :class="{ 'is-active': currentFontId === fp.id }"
          @click="settings.fontPreset = fp.id"
        >
          <div class="font-card__head">
            <span class="font-style-tag">{{ fp.style }}</span>
            <span v-if="currentFontId === fp.id" class="theme-active-badge">
              <Check :size="12" /> Đang chọn
            </span>
          </div>
          <strong class="font-card__title">{{ fp.name }}</strong>
          <p class="font-card__desc">{{ fp.desc }}</p>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Check } from 'lucide-vue-next'
import {
  SITE_THEMES,
  FONT_PRESETS,
  DEFAULT_THEME_ID,
  DEFAULT_FONT_PRESET_ID,
  getThemeById,
} from '../../shared/themes.js'

const props = defineProps({
  settings: { type: Object, required: true },
})

const QUICK_ACCENTS = [
  { label: 'Vàng 24K', hex: '#d4af37' },
  { label: 'Đồng Champagne', hex: '#b88e5c' },
  { label: 'Vàng Đồng Cổ', hex: '#c49b4e' },
  { label: 'Vàng Hồng', hex: '#c88c6c' },
  { label: 'Đồng Đỏ', hex: '#b86b43' },
  { label: 'Bạc Titan', hex: '#8f8374' },
  { label: 'Ngọc Lục Bảo', hex: '#287a5e' },
]

const currentThemeId = computed(() => props.settings.themeId || DEFAULT_THEME_ID)
const currentFontId = computed(() => props.settings.fontPreset || DEFAULT_FONT_PRESET_ID)

const effectiveAccentHex = computed(() => {
  if (/^#[0-9a-f]{6}$/i.test(String(props.settings.customAccent || ''))) {
    return props.settings.customAccent
  }
  return getThemeById(currentThemeId.value).vars['--bronze'] || '#b88e5c'
})

function selectTheme(id) {
  props.settings.themeId = id
  props.settings.customAccent = ''
}
</script>

<style scoped>
.theme-panel {
  display: grid;
  gap: 18px;
}

.hint-txt {
  color: var(--ink-subtle);
  font-size: 0.8rem;
}

.theme-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.theme-card {
  display: flex;
  flex-direction: column;
  text-align: left;
  padding: 0;
  background: #fff;
  border: 1.5px solid var(--border);
  border-radius: var(--radius-md);
  overflow: hidden;
  cursor: pointer;
  transition: border-color 0.2s, transform 0.2s, box-shadow 0.2s;
}

.theme-card:hover {
  border-color: var(--bronze);
  transform: translateY(-2px);
  box-shadow: var(--shadow-sm);
}

.theme-card.is-active {
  border-color: var(--navy);
  box-shadow: 0 0 0 2px rgba(20, 32, 48, 0.22);
}

.theme-strip {
  position: relative;
  height: 62px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 10px;
  border-bottom: 1px solid rgba(20, 32, 48, 0.1);
}

.theme-strip__hero {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 42%;
  display: flex;
  align-items: flex-end;
  padding: 8px;
}

.theme-strip__accent {
  display: block;
  width: 34px;
  height: 5px;
  border-radius: 999px;
}

.theme-strip__swatches {
  position: relative;
  z-index: 2;
  margin-left: auto;
  display: inline-flex;
  gap: 5px;
  padding: 4px 7px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 999px;
  border: 1px solid rgba(20, 32, 48, 0.14);
}

.theme-strip__swatches i {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  border: 1px solid rgba(0, 0, 0, 0.16);
}

.theme-mode-pill {
  position: absolute;
  left: 8px;
  top: 7px;
  z-index: 2;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  background: rgba(255, 255, 255, 0.16);
  color: #f5f2eb;
  border: 1px solid rgba(255, 255, 255, 0.24);
}

.theme-mode-pill.is-dark {
  background: rgba(212, 175, 55, 0.24);
  color: #f4dc8e;
  border-color: rgba(212, 175, 55, 0.55);
}

.theme-card__body {
  padding: 11px 12px 13px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.theme-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.theme-card__top strong {
  font-size: 0.9rem;
  color: var(--navy);
}

.theme-active-badge {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--navy);
  color: #f4f0e8;
  font-size: 0.66rem;
  font-weight: 700;
}

.theme-tag {
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--taupe);
}

.theme-desc {
  margin: 3px 0 0;
  font-size: 0.76rem;
  line-height: 1.48;
  color: var(--ink-muted);
}

.accent-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.color-picker-wrap {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  background: #fff;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--navy);
  cursor: pointer;
}

.color-picker-wrap input[type='color'] {
  width: 26px;
  height: 26px;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
}

.quick-accents {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.quick-swatch {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  background: #fff;
  border: 1px solid var(--border);
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 500;
  color: var(--navy);
  cursor: pointer;
}

.quick-swatch i {
  width: 13px;
  height: 13px;
  border-radius: 50%;
  border: 1px solid rgba(0, 0, 0, 0.15);
}

.quick-swatch.is-active {
  border-color: var(--navy);
  background: var(--bg-cream-alt);
  font-weight: 700;
}

.font-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.font-card {
  text-align: left;
  padding: 13px 14px;
  background: #fff;
  border: 1.5px solid var(--border);
  border-radius: var(--radius-sm);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 4px;
  transition: border-color 0.2s;
}

.font-card:hover {
  border-color: var(--bronze);
}

.font-card.is-active {
  border-color: var(--navy);
  background: var(--bg-cream);
}

.font-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.font-style-tag {
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--taupe);
}

.font-card__title {
  font-size: 0.94rem;
  color: var(--navy);
}

.font-card__desc {
  margin: 0;
  font-size: 0.76rem;
  line-height: 1.45;
  color: var(--ink-muted);
}

@media (max-width: 720px) {
  .theme-grid,
  .font-grid {
    grid-template-columns: 1fr;
  }
}
</style>
