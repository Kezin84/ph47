<template>
  <footer ref="footerRef" class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <RouterLink :to="lp('/')">
            <BrandLogo :light="true" :height="46" />
          </RouterLink>
          <p class="footer-tagline">{{ pageContent.home.heroSubtitle }}</p>
          <ul class="footer-nap">
            <li v-if="store.settings.address"><MapPin :size="15" /> <span>{{ store.settings.address }}</span></li>
            <li v-if="store.settings.hotline">
              <Phone :size="15" />
              <a
                :href="`tel:${store.settings.hotlineRaw || store.settings.hotline}`"
                @click="trackEvent('click_call', { source: 'footer' })"
              >{{ store.settings.hotline }}</a>
            </li>
            <li v-if="store.settings.email">
              <Mail :size="15" />
              <a :href="`mailto:${store.settings.email}`">{{ store.settings.email }}</a>
            </li>
            <li v-if="store.settings.workingHours"><Clock :size="15" /> <span>{{ store.settings.workingHours }}</span></li>
            <li v-if="store.settings.mapLink && !showMap">
              <ExternalLink :size="15" />
              <a :href="store.settings.mapLink" target="_blank" rel="noopener noreferrer">{{ t('footerMap') }}</a>
            </li>
          </ul>
          <div v-if="socialLinks.length" class="footer-socials">
            <a
              v-for="(item, idx) in socialLinks"
              :key="item.id || idx"
              :href="item.url"
              target="_blank"
              rel="noopener noreferrer"
              class="footer-social-pill"
              :title="item.label"
              @click="item.platform === 'zalo' && trackEvent('click_zalo', { source: 'footer' })"
            >
              <span
                class="footer-social-icon"
                :style="{
                  background: getSocialPlatformMeta(item.platform).bg,
                  color: getSocialPlatformMeta(item.platform).iconColor,
                }"
              >
                <SocialPlatformIcon :platform="item.platform" :size="12" />
              </span>
              <span>{{ item.label }}</span>
            </a>
          </div>
        </div>

        <div class="footer-right">
          <div class="footer-cols">
            <div>
              <h3 class="footer-heading">{{ t('footerProjects') }}</h3>
              <ul class="footer-links">
                <li><RouterLink :to="lp('/du-an')">{{ t('ctaAllProjects') }}</RouterLink></li>
                <li v-for="cat in store.projectCategories" :key="cat.id">
                  <RouterLink :to="lp(`/du-an/danh-muc/${cat.slug}`)">{{ field(cat, 'name') }}</RouterLink>
                </li>
              </ul>
            </div>

            <div>
              <h3 class="footer-heading">{{ t('footerProducts') }}</h3>
              <ul class="footer-links">
                <li><RouterLink :to="lp('/san-pham')">{{ t('ctaAllProducts') }}</RouterLink></li>
                <li v-for="cat in store.productCategories" :key="cat.id">
                  <RouterLink :to="lp(`/san-pham/danh-muc/${cat.slug}`)">{{ field(cat, 'name') }}</RouterLink>
                </li>
              </ul>
            </div>

            <div>
              <h3 class="footer-heading">{{ t('footerBlog') }}</h3>
              <ul class="footer-links">
                <li><RouterLink :to="lp('/blog')">{{ t('navBlog') }}</RouterLink></li>
                <li v-for="cat in store.blogCategories" :key="cat.ID">
                  <RouterLink :to="lp(`/blog/danh-muc/${cat.Slug}`)">{{ cat.Name }}</RouterLink>
                </li>
                <li><RouterLink :to="lp('/gioi-thieu')">{{ t('footerAbout') }}</RouterLink></li>
                <li><RouterLink :to="lp('/phong-thuy')">{{ t('navFengShui') }}</RouterLink></li>
                <li v-for="fp in FENG_SHUI_PURPOSES" :key="fp.key">
                  <RouterLink :to="lp(fp.basePath)">{{ pickLang(fp.shortLabel, lang) }}</RouterLink>
                </li>
                <li><RouterLink :to="lp('/nen-hinh')">{{ t('navCompress') }}</RouterLink></li>
                <li><RouterLink :to="lp('/lien-he')">{{ t('footerContact') }}</RouterLink></li>
              </ul>
            </div>
          </div>

          <!-- Luxury Muted Lazy-Loaded Google Map spanning beneath the 3 columns -->
          <div v-if="showMap" class="footer-map-box">
            <div class="footer-map-head">
              <h3 class="footer-heading footer-map-title">{{ t('mapTitle') }}</h3>
              <a
                v-if="store.settings.mapLink"
                :href="store.settings.mapLink"
                target="_blank"
                rel="noopener noreferrer"
                class="footer-map-btn"
              >
                <span>{{ t('footerMap') }}</span>
                <ExternalLink :size="13" />
              </a>
            </div>
            <div class="footer-map-frame">
              <iframe
                v-if="mapInView"
                :src="mapEmbedSrc"
                :title="`${store.settings.brandName} Google Maps`"
                loading="lazy"
                referrerpolicy="no-referrer-when-downgrade"
                allowfullscreen
              ></iframe>
              <div v-else class="footer-map-placeholder">
                <MapPin :size="18" />
                <span>{{ store.settings.brandName }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <p>© {{ year }} {{ store.settings.brandName }}. {{ t('footerRights') }}</p>
        <p v-if="footerLegalLine" class="footer-legal">{{ footerLegalLine }}</p>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { RouterLink } from 'vue-router'
import { MapPin, Phone, Mail, Clock, ExternalLink } from 'lucide-vue-next'
import BrandLogo from './BrandLogo.vue'
import SocialPlatformIcon from './SocialPlatformIcon.vue'
import { useSiteStore } from '../services/cmsService.js'
import { trackEvent } from '../utils/tracking.js'
import { useI18n } from '../composables/useI18n.js'
import {
  getActiveSocialLinks,
  getSocialPlatformMeta,
  resolveGoogleMapEmbedUrl,
} from '../../shared/siteDefaults.js'
import { FENG_SHUI_PURPOSES } from '../../shared/fengShuiPurposes.js'
import { pickLang } from '../../shared/fengShui.js'

const store = useSiteStore()
const { lang, pageContent, t, lp, field } = useI18n()
const socialLinks = computed(() => getActiveSocialLinks(store.settings))
const mapEmbedSrc = computed(() => resolveGoogleMapEmbedUrl(store.settings))
const showMap = computed(() => store.settings.showFooterMap !== false && Boolean(mapEmbedSrc.value))
const year = new Date().getFullYear()
const footerLegalLine = computed(() => {
  const parts = []
  if (String(store.settings.legalEntityName || '').trim()) parts.push(store.settings.legalEntityName.trim())
  if (String(store.settings.taxId || '').trim()) parts.push(`MST: ${store.settings.taxId.trim()}`)
  if (String(store.settings.legalRepresentative || '').trim()) parts.push(`Đại diện: ${store.settings.legalRepresentative.trim()}`)
  if (String(store.settings.practiceLicense || '').trim()) parts.push(`CCHN: ${store.settings.practiceLicense.trim()}`)
  return parts.join(' · ')
})

const footerRef = ref(null)
const mapInView = ref(false)
let obs = null

onMounted(() => {
  if (typeof window === 'undefined') return
  if (window.__PH47_PREVIEW_MODE__ || !('IntersectionObserver' in window)) {
    mapInView.value = true
    return
  }
  obs = new IntersectionObserver(
    (entries) => {
      if (entries[0]?.isIntersecting) {
        mapInView.value = true
        obs?.disconnect()
        obs = null
      }
    },
    { rootMargin: '360px 0px' },
  )
  if (footerRef.value) obs.observe(footerRef.value)
})

onUnmounted(() => {
  obs?.disconnect()
})
</script>

<style scoped>
.site-footer {
  position: relative;
  z-index: 2;
  background: radial-gradient(circle at 12% 0%, rgba(184, 142, 92, 0.12) 0%, transparent 42%),
    linear-gradient(180deg, var(--band-dark) 0%, var(--band-deep) 100%);
  color: var(--ink-on-dark-muted);
  padding: 56px 0 28px;
  border-top: 1px solid var(--border-bronze);
}

.footer-grid {
  display: grid;
  grid-template-columns: minmax(290px, 1.15fr) minmax(0, 2.35fr);
  gap: 44px;
  align-items: stretch;
  padding-bottom: 34px;
  border-bottom: 1px solid var(--border-dark);
}

.footer-brand,
.footer-right,
.footer-cols > div {
  min-width: 0;
}

.footer-right {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 26px;
}

.footer-cols {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 28px;
}

.footer-tagline {
  margin: 18px 0 22px;
  font-size: 0.88rem;
  line-height: 1.7;
  max-width: 340px;
}

.footer-nap {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 10px;
  font-size: 0.84rem;
}

.footer-nap li {
  display: flex;
  align-items: flex-start;
  gap: 9px;
}

.footer-nap svg {
  flex-shrink: 0;
  margin-top: 3px;
  color: var(--bronze-light);
}

.footer-socials {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 18px;
}

.footer-social-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 4px 11px 4px 5px;
  font-size: 0.74rem;
  border: 1px solid rgba(245, 242, 236, 0.22);
  border-radius: 999px;
  color: var(--ink-on-dark);
  transition: all 0.2s;
}

.footer-social-icon {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.footer-social-pill:hover {
  border-color: var(--bronze-light);
  color: var(--bronze-light);
}

.footer-heading {
  font-family: var(--font-sans);
  font-size: 0.76rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--bronze-light);
  margin: 0 0 18px;
}

.footer-links {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 10px;
  font-size: 0.86rem;
}

.footer-links a {
  transition: color 0.2s;
}

.footer-links a:hover {
  color: var(--ink-on-dark);
}

/* Luxury Muted Architectural Mini Map (spanning under the 3 link columns) */
.footer-map-box {
  display: flex;
  flex-direction: column;
  padding-top: 22px;
  border-top: 1px solid var(--border-dark);
}

.footer-map-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.footer-map-title {
  margin: 0;
}

.footer-map-frame {
  position: relative;
  width: 100%;
  height: 156px;
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 1px solid var(--border-bronze);
  background: rgba(255, 255, 255, 0.04);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.25);
}

.footer-map-frame iframe {
  width: 100%;
  height: 100%;
  border: 0;
  display: block;
  filter: grayscale(0.76) contrast(1.06) brightness(0.84) sepia(0.16);
  transition: filter 0.38s ease;
}

.footer-map-frame:hover iframe,
.footer-map-frame:focus-within iframe {
  filter: grayscale(0.06) contrast(1.02) brightness(1) sepia(0);
}

.footer-map-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 0.78rem;
  color: var(--bronze-light);
  opacity: 0.75;
}

.footer-map-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--bronze-light);
  transition: color 0.2s, transform 0.2s;
}

.footer-map-btn:hover {
  color: var(--ink-on-dark);
  transform: translateX(2px);
}

.footer-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding-top: 26px;
  font-size: 0.82rem;
}

.footer-bottom p {
  margin: 0;
}

.footer-legal {
  font-size: 0.78rem;
  color: var(--ink-on-dark-muted);
  opacity: 0.88;
}

@media (max-width: 1120px) {
  .site-footer {
    padding-bottom: calc(108px + env(safe-area-inset-bottom, 0px));
  }
}

@media (max-width: 1024px) {
  .footer-grid {
    grid-template-columns: 1fr;
    gap: 36px;
  }
  .footer-map-frame {
    height: 196px;
  }
}

@media (max-width: 640px) {
  .footer-cols {
    grid-template-columns: 1fr;
    gap: 28px;
  }
  .footer-map-frame {
    height: 185px;
  }
}
</style>
