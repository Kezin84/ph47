<template>
  <Teleport to="body">
    <div v-if="store.consultationModal.open" class="modal-backdrop" @click.self="closeConsultation">
      <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="consult-title">
        <button type="button" class="modal-close" :aria-label="t('closeLabel')" @click="closeConsultation">
          <X :size="20" />
        </button>

        <template v-if="!submitted">
          <span class="eyebrow">{{ store.settings.brandName }}</span>
          <h2 id="consult-title" class="modal-title">{{ t('modalTitle') }}</h2>
          <p class="modal-sub">{{ t('modalSub') }}</p>

          <form @submit.prevent="onSubmit">
            <div class="field">
              <label>{{ t('fieldName') }}</label>
              <input v-model="form.name" required />
            </div>

            <div class="modal-row">
              <div class="field">
                <label>{{ t('fieldPhone') }}</label>
                <input v-model="form.phone" required type="tel" />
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

            <div class="field">
              <label>{{ t('fieldMessage') }}</label>
              <textarea v-model="form.message" rows="3"></textarea>
            </div>

            <p v-if="errorMsg" class="modal-error">{{ errorMsg }}</p>

            <div class="modal-actions">
              <button type="submit" class="btn btn--primary" :disabled="submitting" style="flex: 1">
                {{ submitting ? t('btnSending') : t('btnSend') }}
              </button>
              <a
                :href="`tel:${store.settings.hotlineRaw || '0702777857'}`"
                class="btn btn--outline"
              >
                <Phone :size="16" /> {{ store.settings.hotline }}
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
  z-index: 100;
  background: rgba(17, 27, 42, 0.65);
  backdrop-filter: blur(6px);
  display: grid;
  place-items: center;
  padding: 20px;
}

.modal-card {
  position: relative;
  width: 100%;
  max-width: 540px;
  max-height: 92vh;
  overflow-y: auto;
  background: var(--bg-cream);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-lg);
  padding: 34px 32px;
  box-shadow: var(--shadow-lg);
}

.modal-close {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid var(--border);
  background: var(--bg-surface);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.modal-title {
  font-size: 2rem;
  margin-bottom: 8px;
}

.modal-sub {
  margin: 0 0 22px;
  font-size: 0.9rem;
  color: var(--ink-muted);
}

.modal-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.modal-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 8px;
}

.modal-error {
  color: #9f2d2d;
  font-size: 0.84rem;
  margin: 0 0 12px;
}

.modal-success {
  text-align: center;
  padding: 18px 8px;
}

.success-icon {
  color: #1f7a4a;
  margin: 0 auto 14px;
}

.modal-success h3 {
  font-size: 1.8rem;
  margin-bottom: 8px;
}

.modal-success p {
  color: var(--ink-muted);
  margin: 0 0 22px;
}

@media (max-width: 560px) {
  .modal-card {
    padding: 24px 20px;
  }
  .modal-row {
    grid-template-columns: 1fr;
    gap: 0;
  }
}
</style>
