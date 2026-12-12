<template>
  <div class="sub-card brand-identity-card">
    <div class="sub-card__head">
      <div>
        <h4>Logo Website &amp; Favicon (Google SERP · Tab trình duyệt)</h4>
        <small style="color: var(--ink-subtle)">
          Quản lý biểu tượng hiển thị trên kết quả tìm kiếm Google, Tab trình duyệt, Header và Footer.
        </small>
      </div>
      <span class="bi-status-pill" :class="hasCustomFavicon ? 'is-custom' : 'is-default'">
        {{ hasCustomFavicon ? 'Favicon tùy chỉnh (PNG/ICO)' : 'Favicon PH47 chuẩn PNG/ICO' }}
      </span>
    </div>

    <!-- Hidden file inputs -->
    <input
      ref="faviconInputRef"
      type="file"
      accept="image/png,image/svg+xml,image/jpeg,image/webp,image/x-icon,.ico,.svg,.png,.jpg,.jpeg,.webp"
      hidden
      @change="onUploadFavicon"
    />
    <input
      ref="logoLightInputRef"
      type="file"
      accept="image/svg+xml,image/png,image/webp,image/jpeg,.svg,.png,.webp,.jpg,.jpeg"
      hidden
      @change="onUploadLogo('logoUrl', $event)"
    />
    <input
      ref="logoDarkInputRef"
      type="file"
      accept="image/svg+xml,image/png,image/webp,image/jpeg,.svg,.png,.webp,.jpg,.jpeg"
      hidden
      @change="onUploadLogo('logoLightUrl', $event)"
    />

    <!-- 1. FAVICON (GOOGLE SERP + BROWSER TAB + APPLE TOUCH) -->
    <div
      class="bi-slot brand-field-box"
      :class="{ 'is-jump-hl': jumpHighlight === 'favicon' }"
      data-brand-focus="favicon"
      @click="emitFocus('favicon')"
    >
      <div class="bi-slot__head">
        <div>
          <strong>1. Favicon — Logo trên Google Search (SERP) &amp; Tab trình duyệt</strong>
          <small>Ảnh vuông 1:1 · Tự động chuẩn hóa PNG 512×512 và xuất đủ 48/96/192px + <code>/favicon.ico</code> + <code>apple-touch-icon</code>.</small>
        </div>
        <span class="bi-badge">{{ hasCustomFavicon ? 'Tùy chỉnh' : 'Mặc định' }}</span>
      </div>

      <div class="bi-favicon-layout">
        <!-- Primary Square Preview -->
        <div class="bi-favicon-main" title="Xem trước Favicon (64×64)">
          <img
            :src="faviconPreviewSrc"
            alt="Favicon preview"
            @error="onImgErr($event, '/favicon-96x96.png')"
          />
        </div>

        <!-- Mini Real-world Surfaces Strip (SERP Dark / SERP Light / Browser Tab) -->
        <div class="bi-surfaces">
          <div class="bi-surface bi-surface--serp-dark" title="Cách Google SERP Mobile (nền tối) hiển thị">
            <span class="bi-serp-circle">
              <img :src="faviconPreviewSmall" alt="" @error="onImgErr($event, '/favicon-48x48.png')" />
            </span>
            <div class="bi-surface-meta">
              <span>{{ brandLabel }}</span>
              <small>Google SERP (Tối)</small>
            </div>
          </div>

          <div class="bi-surface bi-surface--serp-light" title="Cách Google SERP (nền sáng) hiển thị">
            <span class="bi-serp-circle bi-serp-circle--light">
              <img :src="faviconPreviewSmall" alt="" @error="onImgErr($event, '/favicon-48x48.png')" />
            </span>
            <div class="bi-surface-meta">
              <span>{{ brandLabel }}</span>
              <small>Google SERP (Sáng)</small>
            </div>
          </div>

          <div class="bi-surface bi-surface--tab" title="Cách Tab trình duyệt hiển thị (16×16)">
            <img :src="faviconPreviewSmall" alt="" class="bi-tab-ico" @error="onImgErr($event, '/favicon-48x48.png')" />
            <div class="bi-surface-meta">
              <span>{{ brandLabel }}</span>
              <small>Tab trình duyệt</small>
            </div>
          </div>
        </div>
      </div>

      <div class="bi-actions">
        <button
          type="button"
          class="btn btn--primary btn--sm"
          :disabled="busySlot === 'favicon'"
          @click.stop="faviconInputRef?.click()"
        >
          <UploadCloud :size="14" />
          {{ busySlot === 'favicon' ? 'Đang tạo PNG 512×512...' : 'Tải Favicon mới' }}
        </button>
        <button
          type="button"
          class="btn btn--outline btn--sm"
          :disabled="busySlot === 'favicon'"
          @click.stop="toggleUrlRow('favicon')"
        >
          <Link2 :size="14" /> {{ openUrlSlot === 'favicon' ? 'Ẩn nhập URL' : 'Nhập URL' }}
        </button>
        <button
          v-if="hasCustomFavicon"
          type="button"
          class="btn btn--outline btn--sm"
          :disabled="busySlot === 'favicon'"
          @click.stop="restoreDefault('favicon')"
        >
          <RotateCcw :size="14" /> Mặc định PH47
        </button>
      </div>

      <div v-if="openUrlSlot === 'favicon'" class="bi-url-row" @click.stop>
        <input
          v-model="urlDraft"
          type="text"
          placeholder="https://... (Ưu tiên PNG/ICO vuông ≥ 48×48px, tránh WebP)"
          @keydown.enter.prevent="applyManualUrl('favicon')"
        />
        <button type="button" class="btn btn--outline btn--sm" @click="applyManualUrl('favicon')">Áp dụng</button>
      </div>

      <p class="bi-seo-note">
        <Sparkles :size="13" />
        <span>
          Chuẩn Google SERP: dùng icon vuông 1:1 nét rõ (đẹp cả trên vòng tròn trắng ở Dark Mode). Sau khi lưu &amp; deploy,
          vào <strong>Google Search Console → Kiểm tra URL trang chủ → Yêu cầu lập chỉ mục</strong> để Google cập nhật icon nhanh hơn.
        </span>
      </p>
    </div>

    <!-- 2 & 3. WEBSITE LOGOS (LIGHT BG + DARK BG) -->
    <div class="bi-logos-grid">
      <!-- Logo on Light Surface -->
      <div
        class="bi-slot brand-field-box"
        :class="{ 'is-jump-hl': jumpHighlight === 'logoUrl' }"
        data-brand-focus="logoUrl"
        @click="emitFocus('logoUrl')"
      >
        <div class="bi-slot__head">
          <div>
            <strong>2. Logo nền sáng (Header)</strong>
            <small>Giữ nguyên vector SVG hoặc PNG nền trong suốt.</small>
          </div>
          <span class="bi-badge">{{ isCustomLogoLightBg ? 'Tùy chỉnh' : 'Mặc định' }}</span>
        </div>

        <div class="bi-logo-stage bi-logo-stage--light">
          <img
            :src="resolvedLogoUrl"
            :alt="settings.logoAlt || brandLabel"
            @error="onImgErr($event, DEFAULT_SITE_SETTINGS.logoUrl)"
          />
        </div>

        <div class="bi-actions">
          <button
            type="button"
            class="btn btn--primary btn--sm"
            :disabled="busySlot === 'logoUrl'"
            @click.stop="logoLightInputRef?.click()"
          >
            <UploadCloud :size="14" />
            {{ busySlot === 'logoUrl' ? 'Đang tải...' : 'Tải Logo mới' }}
          </button>
          <button
            type="button"
            class="btn btn--outline btn--sm"
            :disabled="busySlot === 'logoUrl'"
            @click.stop="toggleUrlRow('logoUrl')"
          >
            <Link2 :size="14" /> URL
          </button>
          <button
            v-if="isCustomLogoLightBg"
            type="button"
            class="btn btn--outline btn--sm"
            @click.stop="restoreDefault('logoUrl')"
          >
            <RotateCcw :size="13" /> Mặc định
          </button>
        </div>

        <div v-if="openUrlSlot === 'logoUrl'" class="bi-url-row" @click.stop>
          <input
            v-model="urlDraft"
            type="text"
            placeholder="/images/ph47-logo.svg hoặc https://..."
            @keydown.enter.prevent="applyManualUrl('logoUrl')"
          />
          <button type="button" class="btn btn--outline btn--sm" @click="applyManualUrl('logoUrl')">Áp dụng</button>
        </div>
      </div>

      <!-- Logo on Dark Surface -->
      <div
        class="bi-slot brand-field-box"
        :class="{ 'is-jump-hl': jumpHighlight === 'logoLightUrl' }"
        data-brand-focus="logoLightUrl"
        @click="emitFocus('logoLightUrl')"
      >
        <div class="bi-slot__head">
          <div>
            <strong>3. Logo nền tối (Hero / Footer)</strong>
            <small>Hiển thị trên Hero trong suốt, Footer và Dark Theme.</small>
          </div>
          <span class="bi-badge">{{ isCustomLogoDarkBg ? 'Tùy chỉnh' : 'Mặc định' }}</span>
        </div>

        <div class="bi-logo-stage bi-logo-stage--dark">
          <img
            :src="resolvedLogoLightUrl"
            :alt="settings.logoAlt || brandLabel"
            @error="onImgErr($event, DEFAULT_SITE_SETTINGS.logoLightUrl)"
          />
        </div>

        <div class="bi-actions">
          <button
            type="button"
            class="btn btn--primary btn--sm"
            :disabled="busySlot === 'logoLightUrl'"
            @click.stop="logoDarkInputRef?.click()"
          >
            <UploadCloud :size="14" />
            {{ busySlot === 'logoLightUrl' ? 'Đang tải...' : 'Tải Logo sáng màu' }}
          </button>
          <button
            type="button"
            class="btn btn--outline btn--sm"
            :disabled="busySlot === 'logoLightUrl'"
            @click.stop="toggleUrlRow('logoLightUrl')"
          >
            <Link2 :size="14" /> URL
          </button>
          <button
            v-if="isCustomLogoDarkBg"
            type="button"
            class="btn btn--outline btn--sm"
            @click.stop="restoreDefault('logoLightUrl')"
          >
            <RotateCcw :size="13" /> Mặc định
          </button>
        </div>

        <div v-if="openUrlSlot === 'logoLightUrl'" class="bi-url-row" @click.stop>
          <input
            v-model="urlDraft"
            type="text"
            placeholder="/images/ph47-logo-light.svg hoặc https://..."
            @keydown.enter.prevent="applyManualUrl('logoLightUrl')"
          />
          <button type="button" class="btn btn--outline btn--sm" @click="applyManualUrl('logoLightUrl')">Áp dụng</button>
        </div>
      </div>
    </div>

    <!-- Logo Alt Text -->
    <div class="field" style="margin-top: 14px; margin-bottom: 0">
      <label>Mô tả Alt SEO cho Logo (Header &amp; Footer)</label>
      <input
        v-model="settings.logoAlt"
        placeholder="VD: PH47 DESIGN — Tư vấn Thiết kế Kiến trúc & Nội thất"
      />
    </div>

    <p v-if="errorMsg" class="bi-error">{{ errorMsg }}</p>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { UploadCloud, Link2, RotateCcw, Sparkles } from 'lucide-vue-next'
import { uploadFaviconPng, uploadBrandLogo } from '../services/mediaService.js'
import {
  DEFAULT_SITE_SETTINGS,
  resolveBrandLogoUrl,
  resolveFaviconPreviewUrl,
} from '../../shared/siteDefaults.js'

const props = defineProps({
  settings: { type: Object, required: true },
  jumpHighlight: { type: String, default: '' },
})

const emit = defineEmits(['focus-field', 'notify'])

const faviconInputRef = ref(null)
const logoLightInputRef = ref(null)
const logoDarkInputRef = ref(null)

const busySlot = ref('')
const openUrlSlot = ref('')
const urlDraft = ref('')
const errorMsg = ref('')

const brandLabel = computed(
  () => String(props.settings?.brandName || '').trim() || DEFAULT_SITE_SETTINGS.brandName,
)

const hasCustomFavicon = computed(() => Boolean(String(props.settings?.faviconUrl || '').trim()))
const faviconPreviewSrc = computed(() => resolveFaviconPreviewUrl(props.settings, 192))
const faviconPreviewSmall = computed(() => resolveFaviconPreviewUrl(props.settings, 48))

const resolvedLogoUrl = computed(() => resolveBrandLogoUrl(props.settings, false))
const resolvedLogoLightUrl = computed(() => resolveBrandLogoUrl(props.settings, true))

const isCustomLogoLightBg = computed(() => {
  const cur = String(props.settings?.logoUrl || '').trim()
  return Boolean(cur && cur !== DEFAULT_SITE_SETTINGS.logoUrl)
})

const isCustomLogoDarkBg = computed(() => {
  const cur = String(props.settings?.logoLightUrl || '').trim()
  return Boolean(cur && cur !== DEFAULT_SITE_SETTINGS.logoLightUrl)
})

function emitFocus(key) {
  emit('focus-field', key)
}

function toggleUrlRow(slot) {
  if (openUrlSlot.value === slot) {
    openUrlSlot.value = ''
    urlDraft.value = ''
    return
  }
  openUrlSlot.value = slot
  if (slot === 'favicon') urlDraft.value = props.settings.faviconUrl || ''
  else if (slot === 'logoUrl') urlDraft.value = props.settings.logoUrl || ''
  else urlDraft.value = props.settings.logoLightUrl || ''
}

function applyManualUrl(slot) {
  const val = String(urlDraft.value || '').trim()
  if (!val) return
  if (slot === 'favicon') props.settings.faviconUrl = val
  else if (slot === 'logoUrl') props.settings.logoUrl = val
  else props.settings.logoLightUrl = val
  openUrlSlot.value = ''
  urlDraft.value = ''
  errorMsg.value = ''
  emit('notify', 'Đã cập nhật đường dẫn — bấm "Lưu cài đặt" để áp dụng lên website.')
}

function restoreDefault(slot) {
  if (slot === 'favicon') {
    props.settings.faviconUrl = ''
  } else if (slot === 'logoUrl') {
    props.settings.logoUrl = DEFAULT_SITE_SETTINGS.logoUrl
  } else {
    props.settings.logoLightUrl = DEFAULT_SITE_SETTINGS.logoLightUrl
  }
  if (openUrlSlot.value === slot) {
    openUrlSlot.value = ''
    urlDraft.value = ''
  }
  errorMsg.value = ''
  emit('notify', 'Đã khôi phục về mặc định PH47 — bấm "Lưu cài đặt" để lưu.')
}

async function onUploadFavicon(ev) {
  const file = ev.target?.files?.[0]
  if (!file) return
  busySlot.value = 'favicon'
  errorMsg.value = ''
  try {
    const uploaded = await uploadFaviconPng(file, { folder: 'brand', size: 512 })
    props.settings.faviconUrl = uploaded.url
    emitFocus('favicon')
    emit('notify', 'Đã tạo Favicon PNG 512×512 chuẩn Google SERP! Bấm "Lưu cài đặt" để áp dụng.')
  } catch (err) {
    errorMsg.value = err?.message || 'Không thể tải Favicon lên.'
  } finally {
    busySlot.value = ''
    if (faviconInputRef.value) faviconInputRef.value.value = ''
  }
}

async function onUploadLogo(fieldKey, ev) {
  const file = ev.target?.files?.[0]
  if (!file) return
  busySlot.value = fieldKey
  errorMsg.value = ''
  try {
    const uploaded = await uploadBrandLogo(file, { folder: 'brand' })
    props.settings[fieldKey] = uploaded.url
    emitFocus(fieldKey)
    emit(
      'notify',
      `Đã tải Logo (${uploaded.format.toUpperCase()}) thành công! Bấm "Lưu cài đặt" để áp dụng.`,
    )
  } catch (err) {
    errorMsg.value = err?.message || 'Không thể tải Logo lên.'
  } finally {
    busySlot.value = ''
    if (logoLightInputRef.value) logoLightInputRef.value.value = ''
    if (logoDarkInputRef.value) logoDarkInputRef.value.value = ''
  }
}

function onImgErr(e, fallback) {
  const img = e?.target
  if (!img || img.dataset.fb) return
  img.dataset.fb = '1'
  img.src = fallback
}
</script>

<style scoped>
.brand-identity-card {
  margin-bottom: 22px;
}

.bi-status-pill {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
  white-space: nowrap;
}

.bi-status-pill.is-default {
  background: rgba(31, 122, 74, 0.12);
  color: #166534;
}

.bi-status-pill.is-custom {
  background: rgba(180, 136, 91, 0.18);
  color: #7a5228;
}

.bi-slot {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 14px 16px;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.bi-slot__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.bi-slot__head strong {
  display: block;
  font-size: 0.88rem;
  color: var(--navy);
}

.bi-slot__head small {
  display: block;
  margin-top: 2px;
  font-size: 0.76rem;
  color: var(--ink-subtle);
  line-height: 1.45;
}

.bi-slot__head code {
  font-size: 0.72rem;
  background: var(--bg-cream);
  padding: 1px 5px;
  border-radius: 4px;
  color: var(--navy);
}

.bi-badge {
  flex-shrink: 0;
  font-size: 0.7rem;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 999px;
  background: var(--bg-cream);
  border: 1px solid var(--border);
  color: var(--taupe);
}

.bi-favicon-layout {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.bi-favicon-main {
  width: 68px;
  height: 68px;
  flex-shrink: 0;
  border-radius: 12px;
  border: 1px solid var(--border-strong);
  background: repeating-conic-gradient(#ece7de 0% 25%, #f8f5ef 0% 50%) 50% / 12px 12px;
  display: grid;
  place-items: center;
  padding: 6px;
}

.bi-favicon-main img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: 6px;
}

.bi-surfaces {
  flex: 1;
  min-width: 240px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.bi-surface {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 10px;
  border-radius: 8px;
  border: 1px solid var(--border);
  min-width: 0;
}

.bi-surface--serp-dark {
  background: #202124;
  border-color: #3c4043;
  color: #e8eaed;
}

.bi-surface--serp-light {
  background: #ffffff;
  color: #202124;
}

.bi-surface--tab {
  background: #eaeef3;
  border-color: #d2d9e2;
  color: #1f2937;
}

.bi-serp-circle {
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.25);
  display: grid;
  place-items: center;
  padding: 3px;
}

.bi-serp-circle--light {
  background: #f1f3f4;
  border-color: #dadce0;
}

.bi-serp-circle img {
  width: 18px;
  height: 18px;
  object-fit: contain;
  border-radius: 3px;
}

.bi-tab-ico {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  object-fit: contain;
  border-radius: 2px;
}

.bi-surface-meta {
  min-width: 0;
  display: grid;
  gap: 1px;
}

.bi-surface-meta span {
  font-size: 0.74rem;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bi-surface-meta small {
  font-size: 0.66rem;
  opacity: 0.72;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bi-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.bi-url-row {
  display: flex;
  gap: 8px;
  margin-top: 10px;
}

.bi-url-row input {
  flex: 1;
  min-width: 0;
}

.bi-seo-note {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  margin: 11px 0 0;
  padding: 9px 11px;
  border-radius: 8px;
  background: rgba(180, 136, 91, 0.1);
  border: 1px solid rgba(180, 136, 91, 0.25);
  font-size: 0.75rem;
  color: var(--ink-muted);
  line-height: 1.5;
}

.bi-seo-note svg {
  flex-shrink: 0;
  margin-top: 2px;
  color: var(--bronze);
}

.bi-logos-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 12px;
}

.bi-logo-stage {
  height: 76px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px 16px;
  margin-bottom: 12px;
  border: 1px solid var(--border);
  overflow: hidden;
}

.bi-logo-stage--light {
  background: #f5f2ec;
}

.bi-logo-stage--dark {
  background: linear-gradient(135deg, #0d1622 0%, #182538 100%);
  border-color: rgba(212, 176, 130, 0.28);
}

.bi-logo-stage img {
  max-height: 46px;
  max-width: 100%;
  width: auto;
  object-fit: contain;
  display: block;
}

.bi-error {
  margin: 10px 0 0;
  color: #b91c1c;
  font-size: 0.8rem;
  font-weight: 600;
}

@media (max-width: 780px) {
  .bi-surfaces {
    grid-template-columns: 1fr;
  }
  .bi-logos-grid {
    grid-template-columns: 1fr;
  }
}
</style>
