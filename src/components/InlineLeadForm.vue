<template>
  <div class="inline-lead-card" :class="[`is-${variant}`]">
    <ThreeArchCanvas variant="dark" />

    <div class="inline-lead-inner">
      <div class="inline-lead-head">
        <div>
          <span v-if="eyebrow" class="eyebrow">{{ eyebrow }}</span>
          <h2 v-if="headingTag === 'h2'" class="inline-lead-title">{{ title }}</h2>
          <h3 v-else class="inline-lead-title">{{ title }}</h3>
          <p v-if="desc" class="inline-lead-desc">{{ desc }}</p>
        </div>
        <a
          v-if="showZaloShortcut && zaloUrl"
          :href="zaloUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-lead-zalo"
          @click="onZaloClick"
        >
          <span class="il-zalo-dot"><SocialPlatformIcon platform="zalo" :size="14" /></span>
          <span>Chat Zalo trực tiếp</span>
        </a>
      </div>

      <!-- Optional Unified Trust Meta Bar (Design Rate + Lead Architect + Direct Hotline) -->
      <div v-if="rateValue || architect || (showHotline && store.settings.hotline)" class="il-trust-bar">
        <div v-if="architect" class="il-arch-chip">
          <div class="il-arch-avatar">
            <img
              v-if="architect.avatar"
              :src="toCardThumbUrl(architect.avatar, 140)"
              :alt="architect.name"
              :style="buildImageFrameStyle(architect.avatarFocal, { fallbackPos: '50% 20%' })"
              loading="lazy"
            />
            <span v-else>PH</span>
          </div>
          <div class="il-arch-meta">
            <strong>{{ architect.name }}</strong>
            <span>{{ architect.role }}</span>
          </div>
        </div>

        <div v-if="rateValue" class="il-rate-chip">
          <span>{{ rateLabel || 'Đơn giá thiết kế tham khảo' }}</span>
          <strong>{{ rateValue }}</strong>
        </div>

        <a
          v-if="showHotline && store.settings.hotline"
          :href="`tel:${store.settings.hotlineRaw || '0702777857'}`"
          class="il-hotline-chip"
          @click="trackEvent('click_call', { source: sourceType || 'inline_lead' })"
        >
          <Phone :size="15" />
          <div>
            <span>Hotline KTS</span>
            <strong>{{ store.settings.hotline }}</strong>
          </div>
        </a>
      </div>

      <form v-if="!submitted" class="inline-lead-form" @submit.prevent="onSubmit">
        <div class="il-field il-field--service">
          <label>{{ typeLabel }}</label>
          <ArchSelect
            v-if="projectTypes.length"
            v-model="form.service"
            :options="projectTypes"
            :aria-label="typeLabel"
          />
          <input
            v-else
            v-model="form.service"
            type="text"
            :title="form.service"
            :placeholder="servicePlaceholder"
          />
        </div>

        <div class="il-field il-field--area">
          <label>Diện tích đất / sàn</label>
          <input
            v-model="form.area"
            type="text"
            :title="form.area"
            :placeholder="areaPlaceholder"
          />
        </div>

        <div class="il-field il-field--phone">
          <label>Số điện thoại / Zalo <span class="il-req">*</span></label>
          <input
            v-model="form.phone"
            type="tel"
            required
            placeholder="09xx xxx xxx"
          />
        </div>

        <div class="il-submit">
          <button type="submit" class="btn btn--bronze il-btn" :disabled="submitting">
            <span>{{ submitting ? 'Đang gửi...' : buttonText }}</span>
            <ArrowRight :size="16" />
          </button>
        </div>

        <p v-if="errorMsg" class="il-error">{{ errorMsg }}</p>
      </form>

      <div v-else class="inline-lead-ok">
        <CheckCircle2 :size="26" class="il-ok-icon" />
        <div class="il-ok-text">
          <strong>Đã nhận yêu cầu tư vấn của bạn!</strong>
          <span>
            KTS PH47 DESIGN sẽ liên hệ số <strong>{{ form.phone }}</strong> trong vòng 30 phút (hỗ trợ 24/24).
          </span>
        </div>
        <div class="il-ok-actions">
          <a
            v-if="zaloUrl"
            :href="zaloUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-lead-zalo"
            @click="onZaloClick"
          >
            <span class="il-zalo-dot"><SocialPlatformIcon platform="zalo" :size="14" /></span>
            <span>Mở Zalo ngay</span>
          </a>
          <button type="button" class="btn btn--outline-light btn--sm" @click="resetForm">
            Gửi yêu cầu khác
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, computed, watch } from 'vue'
import { ArrowRight, CheckCircle2, Phone } from 'lucide-vue-next'
import ArchSelect from './ArchSelect.vue'
import SocialPlatformIcon from './SocialPlatformIcon.vue'
import ThreeArchCanvas from './ThreeArchCanvas.vue'
import { useSiteStore, submitLead } from '../services/cmsService.js'
import { getPrimaryZaloUrl, trackEvent } from '../utils/tracking.js'
import { toCardThumbUrl } from '../../shared/perfHelpers.js'
import { buildImageFrameStyle } from '../../shared/imageFraming.js'

const props = defineProps({
  variant: { type: String, default: 'home' }, // 'home' | 'project'
  headingTag: { type: String, default: 'h2' },
  eyebrow: { type: String, default: '' },
  title: { type: String, default: 'Nhận tư vấn mặt bằng & khái toán sơ bộ miễn phí' },
  desc: { type: String, default: '' },
  buttonText: { type: String, default: 'Nhận báo giá qua Zalo' },
  typeLabel: { type: String, default: 'Loại công trình' },
  projectTypes: { type: Array, default: () => [] },
  defaultService: { type: String, default: '' },
  defaultArea: { type: String, default: '' },
  servicePlaceholder: { type: String, default: 'VD: Nhà phố 3 tầng, Biệt thự vườn...' },
  areaPlaceholder: { type: String, default: 'VD: 5×20m (200m²)' },
  sourceType: { type: String, default: 'inline_home' },
  showZaloShortcut: { type: Boolean, default: true },
  rateLabel: { type: String, default: '' },
  rateValue: { type: String, default: '' },
  architect: { type: Object, default: null },
  showHotline: { type: Boolean, default: false },
})

const store = useSiteStore()
const submitting = ref(false)
const submitted = ref(false)
const errorMsg = ref('')

const zaloUrl = computed(() => getPrimaryZaloUrl(store.settings))

const form = reactive({
  service: props.defaultService || props.projectTypes?.[0] || '',
  area: props.defaultArea || '',
  phone: '',
})

watch(
  () => [props.defaultService, props.defaultArea, props.projectTypes],
  () => {
    if (!form.service) {
      form.service = props.defaultService || props.projectTypes?.[0] || ''
    }
    if (!form.area && props.defaultArea) {
      form.area = props.defaultArea
    }
  },
)

function onZaloClick() {
  trackEvent('click_zalo', { source: props.sourceType || 'inline_lead' })
}

async function onSubmit() {
  const cleanPhone = String(form.phone || '').trim()
  if (!cleanPhone) {
    errorMsg.value = 'Vui lòng nhập số điện thoại hoặc Zalo.'
    return
  }
  errorMsg.value = ''
  submitting.value = true
  try {
    await submitLead({
      name: `Khách tư vấn nhanh (${cleanPhone})`,
      phone: cleanPhone,
      service: form.service || props.defaultService || 'Tư vấn thiết kế nhà ở',
      area: form.area,
      message: `Đăng ký từ form nhanh (${props.sourceType}): ${form.service || ''} · Diện tích: ${form.area || 'Chưa rõ'}`,
      sourceUrl: typeof window !== 'undefined' ? window.location.pathname : '/',
      sourceType: props.sourceType,
    })
    submitted.value = true
  } catch {
    errorMsg.value = `Không gửi được, vui lòng gọi trực tiếp ${store.settings.hotline || '0702 777 857'}.`
  } finally {
    submitting.value = false
  }
}

function resetForm() {
  form.phone = ''
  submitted.value = false
}
</script>

<style scoped>
.inline-lead-card {
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(ellipse 68% 92% at 88% 12%, rgba(184, 142, 92, 0.2) 0%, transparent 62%),
    linear-gradient(135deg, var(--band-dark) 0%, var(--band-deep) 100%);
  color: var(--ink-on-dark);
  border: 1px solid rgba(212, 176, 130, 0.38);
  border-radius: var(--radius-lg);
  padding: 28px 30px;
  box-shadow: 0 22px 48px rgba(10, 18, 28, 0.2);
}

.inline-lead-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  z-index: 3;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(212, 176, 130, 0.65) 35%,
    rgba(229, 201, 159, 0.85) 65%,
    transparent 100%
  );
  pointer-events: none;
}

.inline-lead-card :deep(.three-arch-canvas.is-dark.is-ready) {
  opacity: 0.7;
}

.inline-lead-card :deep(.three-arch-canvas.is-dark) {
  -webkit-mask-image: linear-gradient(90deg, rgba(0, 0, 0, 0.2) 0%, rgba(0, 0, 0, 0.45) 45%, rgba(0, 0, 0, 0.94) 100%);
  mask-image: linear-gradient(90deg, rgba(0, 0, 0, 0.2) 0%, rgba(0, 0, 0, 0.45) 45%, rgba(0, 0, 0, 0.94) 100%);
}

.inline-lead-inner {
  position: relative;
  z-index: 2;
}

.inline-lead-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: nowrap;
  margin-bottom: 22px;
}

.inline-lead-head > div {
  flex: 1;
  min-width: 0;
}

.inline-lead-card .eyebrow {
  color: var(--bronze-bright);
}

.inline-lead-title {
  margin: 4px 0 0;
  font-family: var(--font-display);
  font-size: clamp(1.32rem, 2.2vw, 1.85rem);
  font-weight: 500;
  line-height: 1.24;
  color: var(--ink-on-dark);
}

.inline-lead-card.is-project .inline-lead-title {
  font-size: clamp(1.34rem, 2vw, 1.72rem);
}

.inline-lead-desc {
  margin: 8px 0 0;
  font-size: 0.9rem;
  line-height: 1.62;
  color: var(--ink-on-dark-muted);
  max-width: 640px;
}

/* Refined Quiet-Luxury Zalo Button (harmonizes with Navy + Bronze palette) */
.inline-lead-zalo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  height: 42px;
  padding: 0 16px 0 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(212, 176, 130, 0.44);
  color: var(--ink-on-dark);
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  text-decoration: none;
  transition: transform 0.2s ease, background 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
  white-space: nowrap;
  flex-shrink: 0;
  margin-top: 2px;
}

.inline-lead-zalo:hover {
  transform: translateY(-1px);
  background: rgba(212, 176, 130, 0.16);
  border-color: var(--bronze-bright);
  box-shadow: 0 10px 24px rgba(10, 18, 28, 0.32);
}

.il-zalo-dot {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #0068ff;
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 2px 8px rgba(0, 104, 255, 0.38);
}

/* Unified Trust Meta Bar (Architect + Reference Rate + Hotline merged cleanly into the Quote Band) */
.il-trust-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px 24px;
  flex-wrap: wrap;
  padding: 14px 18px;
  margin-bottom: 20px;
  border-radius: var(--radius-md);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(212, 176, 130, 0.24);
  backdrop-filter: blur(8px);
}

.il-arch-chip {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.il-arch-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  overflow: hidden;
  border: 1.5px solid var(--bronze-bright);
  background: var(--band-deep);
  color: var(--bronze-bright);
  display: grid;
  place-items: center;
  font-family: var(--font-display);
  font-size: 0.9rem;
  flex-shrink: 0;
}

.il-arch-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.il-arch-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.il-arch-meta strong {
  font-size: 0.9rem;
  color: #faf7f2;
  line-height: 1.25;
}

.il-arch-meta span {
  font-size: 0.75rem;
  color: var(--ink-on-dark-muted);
}

.il-rate-chip {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-left: 20px;
  border-left: 1px solid rgba(212, 176, 130, 0.24);
}

.il-rate-chip span {
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(244, 240, 232, 0.62);
}

.il-rate-chip strong {
  font-size: 0.98rem;
  font-weight: 700;
  font-variant-numeric: lining-nums tabular-nums;
  color: var(--bronze-bright);
}

.il-hotline-chip {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding-left: 20px;
  border-left: 1px solid rgba(212, 176, 130, 0.24);
  text-decoration: none;
  color: #faf7f2;
  transition: color 0.18s ease;
}

.il-hotline-chip svg {
  color: var(--bronze-bright);
  flex-shrink: 0;
}

.il-hotline-chip div {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.il-hotline-chip span {
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(244, 240, 232, 0.58);
}

.il-hotline-chip strong {
  font-size: 0.94rem;
  font-variant-numeric: tabular-nums;
  color: #faf7f2;
}

.il-hotline-chip:hover strong {
  color: var(--bronze-bright);
}

.inline-lead-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px 18px;
  align-items: end;
}

.il-field {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}

.il-field label {
  font-size: 0.71rem;
  font-weight: 700;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--bronze-bright);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.il-req {
  color: #f3c88a;
}

.il-field input {
  width: 100%;
  height: 46px;
  padding: 0 14px;
  border-radius: var(--radius-sm);
  border: 1px solid rgba(212, 176, 130, 0.36);
  background: rgba(250, 247, 242, 0.96);
  color: var(--navy);
  font-family: inherit;
  font-size: 0.9rem;
  transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
}

.il-field input::placeholder {
  color: rgba(24, 38, 56, 0.44);
}

.il-field input:focus {
  outline: none;
  background: #fff;
  border-color: var(--bronze-bright);
  box-shadow: 0 0 0 3px rgba(212, 176, 130, 0.28);
}

/* Sync ArchSelect trigger seamlessly with inline inputs */
.il-field :deep(.arch-select__trigger) {
  height: 46px;
  min-height: 46px;
  padding: 0 14px;
  border-radius: var(--radius-sm);
  border: 1px solid rgba(212, 176, 130, 0.36);
  background: rgba(250, 247, 242, 0.96);
  color: var(--navy);
  font-size: 0.9rem;
}

.il-field :deep(.arch-select.is-open .arch-select__trigger),
.il-field :deep(.arch-select__trigger:hover) {
  border-color: var(--bronze-bright);
}

.il-btn {
  height: 46px;
  padding: 0 24px;
  white-space: nowrap;
  width: 100%;
}

.il-error {
  grid-column: 1 / -1;
  margin: 2px 0 0;
  color: #fca5a5;
  font-size: 0.84rem;
}

.inline-lead-ok {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding: 18px 20px;
  border-radius: var(--radius-md);
  background: rgba(31, 122, 74, 0.18);
  border: 1px solid rgba(74, 222, 128, 0.38);
  color: var(--ink-on-dark);
}

.il-ok-icon {
  color: #4ade80;
  flex-shrink: 0;
}

.il-ok-text {
  flex: 1;
  min-width: 220px;
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-size: 0.9rem;
}

.il-ok-text span {
  color: var(--ink-on-dark-muted);
}

.il-ok-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.btn--outline-light {
  background: transparent;
  color: var(--ink-on-dark);
  border: 1px solid rgba(244, 240, 232, 0.34);
}

.btn--outline-light:hover {
  border-color: var(--bronze-bright);
  color: var(--bronze-bright);
}

@media (max-width: 820px) {
  .inline-lead-head {
    flex-direction: column;
    align-items: flex-start;
    gap: 14px;
  }
  .inline-lead-head > div {
    flex: none;
    width: 100%;
  }
  .inline-lead-zalo {
    margin-top: 0;
  }
  .il-trust-bar {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
    padding: 14px;
  }
  .il-rate-chip,
  .il-hotline-chip {
    padding-left: 0;
    border-left: none;
    padding-top: 10px;
    border-top: 1px solid rgba(212, 176, 130, 0.18);
    width: 100%;
  }
}

@media (max-width: 680px) {
  .inline-lead-card {
    padding: 22px 18px;
  }
  .inline-lead-form {
    grid-template-columns: 1fr;
    gap: 14px;
  }
}
</style>
