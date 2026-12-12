<template>
  <div>
    <PageBanner :image="bannerMedia.image" :image-focal="bannerMedia.focal">
      <nav class="breadcrumb" aria-label="Breadcrumb" v-reveal="{ delay: 20, y: 10 }">
        <RouterLink :to="lp('/')">{{ t('navHome') }}</RouterLink>
        <span class="sep">›</span>
        <span>{{ t('navContact') }}</span>
      </nav>
      <span class="eyebrow" data-cms-field="contactPage.eyebrow" v-reveal="{ delay: 70, y: 12 }">{{ pg.eyebrow }}</span>
      <h1 data-cms-field="contactPage.title" v-reveal="{ delay: 130, y: 16 }">{{ pg.title }}</h1>
      <p data-cms-field="contactPage.subtitle" v-reveal="{ delay: 190, y: 14 }">{{ pg.subtitle }}</p>
    </PageBanner>

    <section class="section contact-main-sec">
      <div class="container">
        <div class="contact-grid">
          <div class="contact-info" v-reveal>
            <span class="eyebrow">{{ t('contactDirectEyebrow') }}</span>
            <h2>{{ t('contactTalkTitle') }} {{ store.settings.brandName }}</h2>
            <ul class="contact-list">
              <li v-if="store.settings.hotline">
                <Phone :size="18" />
                <div>
                  <strong>Hotline</strong>
                  <a
                    :href="`tel:${store.settings.hotlineRaw || store.settings.hotline}`"
                    @click="trackEvent('click_call', { source: 'contact_page' })"
                  >{{ store.settings.hotline }}</a>
                </div>
              </li>
              <li v-if="store.settings.email">
                <Mail :size="18" />
                <div>
                  <strong>Email</strong>
                  <a :href="`mailto:${store.settings.email}`">{{ store.settings.email }}</a>
                </div>
              </li>
              <li v-if="store.settings.address || store.settings.mapLink">
                <MapPin :size="18" />
                <div>
                  <strong>{{ t('mapEyebrow') }}</strong>
                  <span v-if="store.settings.address">{{ store.settings.address }}</span>
                  <small v-if="store.settings.serviceArea">{{ store.settings.serviceArea }}</small>
                  <a
                    v-if="store.settings.mapLink"
                    :href="store.settings.mapLink"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="map-inline-link"
                  >
                    {{ t('footerMap') }} <ExternalLink :size="13" />
                  </a>
                </div>
              </li>
              <li v-if="store.settings.workingHours">
                <Clock :size="18" />
                <div>
                  <strong>{{ lang === 'vi' ? 'Thời gian làm việc' : 'Studio Hours' }}</strong>
                  <span>{{ store.settings.workingHours }}</span>
                </div>
              </li>
            </ul>

            <div v-if="socialLinks.length" class="channels-block">
              <span class="channels-title">{{ t('contactChannels') }}</span>
              <div class="channels-grid">
                <a
                  v-for="(item, idx) in socialLinks"
                  :key="item.id || idx"
                  :href="item.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="channel-card card-trace card-trace--sm"
                  @click="item.platform === 'zalo' && trackEvent('click_zalo', { source: 'contact_page' })"
                >
                  <span
                    class="channel-badge"
                    :style="{
                      background: platformMeta(item.platform).bg,
                      color: platformMeta(item.platform).iconColor,
                    }"
                  >
                    <SocialPlatformIcon :platform="item.platform" :size="20" />
                  </span>
                  <div class="channel-text">
                    <strong>{{ item.label || platformMeta(item.platform).label }}</strong>
                    <small>{{ item.handle || platformMeta(item.platform).label }}</small>
                  </div>
                  <ArrowUpRight :size="15" class="channel-arrow" />
                </a>
              </div>
            </div>
          </div>

          <div class="contact-form-card" v-reveal="120">
            <template v-if="!sent">
              <h3>{{ t('contactFormTitle') }}</h3>
              <form @submit.prevent="handleSubmit">
                <div class="field">
                  <label>{{ t('fieldName') }}</label>
                  <input v-model="form.name" required />
                </div>
                <div class="two-col">
                  <div class="field">
                    <label>{{ t('fieldPhone') }}</label>
                    <input v-model="form.phone" required type="tel" />
                  </div>
                  <div class="field">
                    <label>{{ t('fieldEmail') }}</label>
                    <input v-model="form.email" type="email" />
                  </div>
                </div>
                <div class="two-col">
                  <div class="field" data-cms-field="contactPage.serviceOptions">
                    <label>{{ t('fieldService') }}</label>
                    <ArchSelect
                      v-model="form.service"
                      :options="serviceOptions"
                      :aria-label="t('fieldService')"
                    />
                  </div>
                  <div class="field">
                    <label>{{ t('fieldArea') }}</label>
                    <input v-model="form.area" placeholder="150m²" />
                  </div>
                </div>
                <div class="field">
                  <label>{{ t('fieldMessage') }}</label>
                  <textarea v-model="form.message" rows="4"></textarea>
                </div>
                <p v-if="errorMsg" style="color: #9f2d2d; font-size: 0.85rem; margin: 0 0 12px">
                  {{ errorMsg }}
                </p>
                <button type="submit" class="btn btn--primary" :disabled="sending" style="width: 100%">
                  {{ sending ? t('btnSending') : t('btnSend') }}
                </button>
              </form>
            </template>

            <div v-else class="sent-box">
              <CheckCircle2 :size="48" style="color: #1f7a4a; margin: 0 auto 12px" />
              <h3>{{ t('sentTitle') }}</h3>
              <p>
                <strong>{{ form.name }}</strong> — <strong>{{ form.phone }}</strong>
              </p>
              <button type="button" class="btn btn--outline" @click="sent = false">{{ t('sentAgain') }}</button>
            </div>
          </div>
        </div>

        <div v-if="mapEmbedSrc || store.settings.mapLink" class="map-section" v-reveal="160">
          <div class="map-section__head">
            <div>
              <span class="eyebrow">{{ t('mapEyebrow') }}</span>
              <h2>{{ t('mapTitle') }} — {{ store.settings.brandName }}</h2>
            </div>
            <a
              v-if="store.settings.mapLink"
              :href="store.settings.mapLink"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn--outline btn--sm"
            >
              <MapPin :size="15" /> {{ t('mapOpenBtn') }}
            </a>
          </div>

          <div v-if="mapEmbedSrc" class="map-frame-wrap">
            <iframe
              :src="mapEmbedSrc"
              title="PH47 DESIGN Google Map"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
              allowfullscreen
            ></iframe>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { reactive, ref, computed, watch, watchEffect } from 'vue'
import { RouterLink } from 'vue-router'
import { Phone, Mail, MapPin, Clock, CheckCircle2, ExternalLink, ArrowUpRight } from 'lucide-vue-next'
import SocialPlatformIcon from '../components/SocialPlatformIcon.vue'
import PageBanner from '../components/PageBanner.vue'
import ArchSelect from '../components/ArchSelect.vue'
import { useSiteStore, submitLead } from '../services/cmsService.js'
import { trackEvent } from '../utils/tracking.js'
import { applyPageHead, getEffectiveOrigin } from '../composables/useHead.js'
import { useI18n } from '../composables/useI18n.js'
import { buildHomeJsonLd } from '../../shared/blogSeo.js'
import {
  getSocialPlatformMeta,
  getActiveSocialLinks,
  resolveGoogleMapEmbedUrl,
} from '../../shared/siteDefaults.js'

const store = useSiteStore()
const { lang, pageContent, t, lp } = useI18n()
const sending = ref(false)
const sent = ref(false)
const errorMsg = ref('')

const pg = computed(() => pageContent.value.contactPage)
const serviceOptions = computed(() =>
  Array.isArray(pg.value.serviceOptions) && pg.value.serviceOptions.length
    ? pg.value.serviceOptions
    : ['PH47 DESIGN'],
)

const form = reactive({
  name: '',
  phone: '',
  email: '',
  service: '',
  area: '',
  message: '',
})

watch(
  serviceOptions,
  (opts) => {
    if (opts.length && !opts.includes(form.service)) {
      form.service = opts[0]
    }
  },
  { immediate: true },
)

const socialLinks = computed(() => getActiveSocialLinks(store.settings))
const mapEmbedSrc = computed(() => resolveGoogleMapEmbedUrl(store.settings))

const bannerMedia = computed(() => {
  const custom = store.settings.pageBanners?.contact
  if (custom?.image) {
    return { image: custom.image, focal: custom.focal || null }
  }
  const firstStudio = (Array.isArray(store.settings.studioGallery) ? store.settings.studioGallery : []).find(
    (g) => g && String(g.url || '').trim(),
  )
  if (firstStudio?.url) {
    return { image: firstStudio.url, focal: null }
  }
  return { image: store.settings.heroImage || '', focal: store.settings.heroImageFocal || null }
})

function platformMeta(key) {
  return getSocialPlatformMeta(key)
}

async function handleSubmit() {
  sending.value = true
  errorMsg.value = ''
  try {
    await submitLead({ ...form, sourceUrl: lp('/lien-he'), sourceType: 'contact' })
    sent.value = true
  } catch {
    errorMsg.value = `${t('ctaCall')} ${store.settings.hotline}`
  } finally {
    sending.value = false
  }
}

watchEffect(() => {
  const origin = getEffectiveOrigin(store.settings)
  applyPageHead({
    title: pg.value.seoTitle || pg.value.title,
    description: pg.value.seoDescription || pg.value.subtitle,
    basePath: '/lien-he',
    lang: lang.value,
    settings: store.settings,
    jsonLd: buildHomeJsonLd(store.settings, origin, lang.value),
  })
})
</script>

<style scoped>
.contact-main-sec {
  padding: 50px 0;
}

.contact-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.96fr) minmax(0, 1.04fr);
  gap: 34px;
  align-items: start;
}

.contact-info,
.contact-form-card {
  min-width: 0;
}

.contact-info h2 {
  font-size: 2.1rem;
  margin-bottom: 24px;
}

.contact-list {
  list-style: none;
  padding: 0;
  margin: 0 0 28px;
  display: grid;
  gap: 16px;
}

.contact-list li {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border);
}

.contact-list svg {
  color: var(--bronze);
  margin-top: 3px;
  flex-shrink: 0;
}

.contact-list strong {
  display: block;
  font-size: 0.76rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--ink-subtle);
  margin-bottom: 3px;
}

.contact-list a,
.contact-list span {
  display: block;
  color: var(--navy);
  font-weight: 500;
  overflow-wrap: anywhere;
}

.contact-list small {
  display: block;
  color: var(--ink-muted);
  margin-top: 3px;
}

.map-inline-link {
  display: inline-flex !important;
  align-items: center;
  gap: 5px;
  margin-top: 8px;
  font-size: 0.84rem;
  color: var(--taupe) !important;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.channels-block {
  margin-top: 24px;
}

.channels-title {
  display: block;
  font-size: 0.76rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--taupe);
  margin-bottom: 12px;
}

.channels-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.channel-card {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 11px 13px;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
}

.channel-card:hover .channel-arrow {
  color: var(--bronze);
  transform: translate(2px, -2px);
}

.channel-badge {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  color: #fff;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  box-shadow: 0 4px 12px rgba(17, 27, 42, 0.14);
}

.channel-text {
  min-width: 0;
  flex: 1;
}

.channel-text strong {
  display: block;
  font-size: 0.85rem;
  color: var(--navy);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.channel-text small {
  display: block;
  font-size: 0.75rem;
  color: var(--ink-subtle);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.channel-arrow {
  color: var(--ink-subtle);
  flex-shrink: 0;
  transition: color 0.25s ease, transform 0.25s ease;
}

.contact-form-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-md);
  padding: 34px 30px;
  box-shadow: var(--shadow-sm);
}

.contact-form-card h3 {
  font-size: 1.7rem;
  margin-bottom: 20px;
}

.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.sent-box {
  text-align: center;
  padding: 32px 12px;
}

.sent-box h3 {
  margin-bottom: 10px;
}

.sent-box p {
  color: var(--ink-muted);
  margin: 0 0 22px;
}

.map-section {
  margin-top: 42px;
  padding-top: 34px;
  border-top: 1px solid var(--border);
}

.map-section__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 22px;
}

.map-section__head h2 {
  font-size: 1.95rem;
}

.map-frame-wrap {
  width: 100%;
  height: 410px;
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 1px solid var(--border-strong);
  box-shadow: var(--shadow-sm);
  background: var(--bg-greige-soft);
}

.map-frame-wrap iframe {
  width: 100%;
  height: 100%;
  border: 0;
  display: block;
}

@media (max-width: 900px) {
  .contact-main-sec {
    padding: 36px 0;
  }
  .contact-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .two-col,
  .channels-grid {
    grid-template-columns: 1fr;
  }
  .contact-form-card {
    padding: 24px 18px;
  }
  .map-frame-wrap {
    height: 310px;
  }
}
</style>
