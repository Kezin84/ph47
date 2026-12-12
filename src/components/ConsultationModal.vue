<template>
  <Teleport to="body">
    <div v-if="store.consultationModal.open" class="modal-backdrop" @click.self="closeConsultation">
      <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="consult-title">
        <button type="button" class="modal-close" :aria-label="t('closeLabel')" @click="closeConsultation">
          <X :size="19" />
        </button>

        <template v-if="!submitted">
          <div class="modal-head">
            <span class="eyebrow">{{ store.settings.brandName }}</span>
            <h2 id="consult-title" class="modal-title">{{ t('modalTitle') }}</h2>
            <p class="modal-sub">{{ t('modalSub') }}</p>
          </div>

          <form class="modal-form" @submit.prevent="onSubmit">
            <div class="modal-body">
              <div class="field">
                <label>{{ t('fieldName') }}</label>
                <input v-model="form.name" required placeholder="Nguyễn Văn A" />
              </div>

              <div class="modal-row">
                <div class="field">
                  <label>{{ t('fieldPhone') }}</label>
                  <input v-model="form.phone" required type="tel" placeholder="09xx xxx xxx" />
                </div>
                <div class="field">
                  <label>{{ t('fieldArea') }}</label>
                  <input v-model="form.area" placeholder="120m²" />
                </div>
              </div>

              <div class="field">
                <label>{{ t('fieldService') }}</label>
                <input v-model="form.service" />
              </div>

              <div class="field" style="margin-bottom: 0">
                <label>{{ t('fieldMessage') }}</label>
                <textarea v-model="form.message" rows="2" placeholder="Ghi chú thêm về nhu cầu, số tầng, thời gian dự kiến..."></textarea>
              </div>

              <p v-if="errorMsg" class="modal-error">{{ errorMsg }}</p>
            </div>

            <div class="modal-actions">
              <button type="submit" class="btn btn--primary modal-submit-btn" :disabled="submitting">
                {{ submitting ? t('btnSending') : t('btnSend') }}
              </button>
              <a
                :href="`tel:${store.settings.hotlineRaw || '0702777857'}`"
                class="btn btn--outline modal-call-btn"
                @click="trackEvent('click_call', { source: 'consult_modal' })"
              >
                <Phone :size="15" /> {{ store.settings.hotline }}
              </a>
            </div>
          </form>
        </template>

        <div v-else class="modal-success">
          <CheckCircle2 :size="48" class="success-icon" />
          <h3>{{ t('sentTitle') }}</h3>
          <p>
            <strong>{{ form.name }}</strong> — <strong>{{ form.phone }}</strong>
          </p>
          <button type="button" class="btn btn--primary" @click="resetAndClose">{{ t('closeLabel') }}</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { reactive, ref, watch } from 'vue'
import { X, Phone, CheckCircle2 } from 'lucide-vue-next'
import { useSiteStore, closeConsultation, submitLead } from '../services/cmsService.js'
import { trackEvent } from '../utils/tracking.js'
import { useI18n } from '../composables/useI18n.js'

const store = useSiteStore()
const { t } = useI18n()
const submitting = ref(false)
const submitted = ref(false)
const errorMsg = ref('')

const form = reactive({
  name: '',
  phone: '',
  area: '',
  service: '',
  message: '',
})

watch(
  () => store.consultationModal.open,
  (isOpen) => {
    if (isOpen) {
      submitted.value = false
      errorMsg.value = ''
      form.service = store.consultationModal.subject || t('ctaConsult')
    }
  },
)

async function onSubmit() {
  errorMsg.value = ''
  submitting.value = true
  try {
    await submitLead({
      ...form,
      sourceUrl: store.consultationModal.sourceUrl,
      sourceType: 'modal',
    })
    submitted.value = true
  } catch {
    errorMsg.value = `${t('ctaCall')} ${store.settings.hotline}`
  } finally {
    submitting.value = false
  }
}

function resetAndClose() {
  form.name = ''
  form.phone = ''
  form.area = ''
  form.message = ''
  submitted.value = false
  closeConsultation()
}
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 120;
  background: rgba(17, 27, 42, 0.68);
  backdrop-filter: blur(6px);
  display: grid;
  place-items: center;
  padding: 16px;
}

.modal-card {
  position: relative;
  width: 100%;
  max-width: 540px;
  max-height: min(90dvh, 720px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--bg-cream);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
}

.modal-close {
  position: absolute;
  top: 14px;
  right: 14px;
  z-index: 3;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid var(--border);
  background: var(--bg-surface);
  color: var(--navy);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.modal-head {
  flex-shrink: 0;
  padding: 26px 52px 14px 28px;
  border-bottom: 1px solid var(--border);
  background: var(--bg-cream);
}

.modal-title {
  font-size: clamp(1.5rem, 3.2vw, 1.95rem);
  line-height: 1.2;
  margin: 4px 0 6px;
}

.modal-sub {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.5;
  color: var(--ink-muted);
}

.modal-form {
  display: flex;
  flex-direction: column;
  min-height: 0;
  flex: 1;
}

.modal-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 18px 28px;
  scrollbar-width: thin;
  scrollbar-color: rgba(184, 142, 92, 0.45) transparent;
}

.modal-body::-webkit-scrollbar {
  width: 5px;
}

.modal-body::-webkit-scrollbar-track {
  background: transparent;
}

.modal-body::-webkit-scrollbar-thumb {
  background: rgba(184, 142, 92, 0.45);
  border-radius: 999px;
}

.modal-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.modal-actions {
  flex-shrink: 0;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  padding: 14px 28px calc(16px + env(safe-area-inset-bottom, 0px));
  border-top: 1px solid var(--border);
  background: var(--bg-surface);
}

.modal-submit-btn {
  flex: 1 1 160px;
}

.modal-call-btn {
  flex: 0 1 auto;
}

.modal-error {
  color: #9f2d2d;
  font-size: 0.84rem;
  margin: 10px 0 0;
}

.modal-success {
  text-align: center;
  padding: 36px 24px;
}

.success-icon {
  color: #1f7a4a;
  margin: 0 auto 14px;
}

.modal-success h3 {
  font-size: 1.7rem;
  margin-bottom: 8px;
}

.modal-success p {
  color: var(--ink-muted);
  margin: 0 0 22px;
}

@media (max-width: 560px) {
  .modal-backdrop {
    padding: 10px;
  }
  .modal-card {
    max-height: 92dvh;
    border-radius: 16px;
  }
  .modal-head {
    padding: 18px 48px 12px 18px;
  }
  .modal-title {
    font-size: 1.42rem;
    margin: 3px 0 4px;
  }
  .modal-sub {
    font-size: 0.82rem;
  }
  .modal-body {
    padding: 14px 18px;
  }
  .modal-body :deep(.field) {
    margin-bottom: 12px;
  }
  .modal-row {
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }
  .modal-actions {
    padding: 12px 18px calc(14px + env(safe-area-inset-bottom, 0px));
    gap: 8px;
  }
  .modal-submit-btn,
  .modal-call-btn {
    padding: 11px 14px;
    font-size: 0.78rem;
  }
}

@media (max-width: 380px) {
  .modal-row {
    grid-template-columns: 1fr;
    gap: 0;
  }
}
</style>
