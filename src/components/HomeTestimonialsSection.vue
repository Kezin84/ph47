<template>
  <section data-section-id="testimonials" class="section home-sec-greige testimonials-sec">
    <div class="container">
      <div class="section-head" v-reveal>
        <div>
          <span class="eyebrow" data-cms-field="home.testimonialsEyebrow">{{ eyebrow }}</span>
          <h2 class="section-title" data-cms-field="home.testimonialsTitle">{{ title }}</h2>
          <p class="section-desc" data-cms-field="home.testimonialsDesc">{{ desc }}</p>
        </div>

        <a
          v-if="googleReviewLink"
          :href="googleReviewLink"
          target="_blank"
          rel="noopener noreferrer"
          class="gmaps-trust-pill"
        >
          <span class="gmaps-pin"><MapPin :size="15" /></span>
          <span>{{ googleBadgeLabel || 'Xem đánh giá trên Google Maps' }}</span>
          <ExternalLink :size="14" />
        </a>
      </div>

      <!-- Client Testimonials Cards Grid -->
      <div v-if="testimonials.length" class="testi-grid">
        <article
          v-for="(item, idx) in displayedTestimonials"
          :key="item.id || idx"
          class="testi-card card-trace card-trace--sm"
          v-reveal="(idx % 3) * 80"
        >
          <div v-if="item.photoUrl" class="testi-media">
            <img
              :src="toCardThumbUrl(item.photoUrl, 720)"
              :alt="item.photoAlt || `${item.projectType || 'Công trình'} — ${item.clientName}`"
              :style="buildImageFrameStyle(item.photoFocal)"
              loading="lazy"
              decoding="async"
            />
            <span v-if="item.projectType" class="testi-media__tag">{{ item.projectType }}</span>
            <button
              v-if="item.videoUrl"
              type="button"
              class="testi-play-btn"
              :aria-label="`Xem video thực tế — ${item.clientName}`"
              @click="openVideo(item.videoUrl, item.clientName)"
            >
              <Play :size="14" />
              <span>Xem clip</span>
            </button>
          </div>

          <div class="testi-body">
            <div class="testi-top-row">
              <div class="testi-stars" aria-hidden="true">
                <Star
                  v-for="s in 5"
                  :key="s"
                  :size="14"
                  :fill="s <= (Number(item.rating) || 5) ? 'currentColor' : 'none'"
                />
              </div>
              <span v-if="item.sourceLabel" class="testi-verified">
                <BadgeCheck :size="13" /> {{ item.sourceLabel }}
              </span>
            </div>

            <blockquote class="testi-quote">“{{ item.quote }}”</blockquote>

            <!-- Author + Attached Contact / Source Pill -->
            <div class="testi-author">
              <div class="testi-avatar">
                <img
                  v-if="item.avatarUrl"
                  :src="toCardThumbUrl(item.avatarUrl, 160)"
                  :alt="item.clientName"
                  :style="buildImageFrameStyle(item.avatarFocal, { fallbackPos: '50% 22%' })"
                  loading="lazy"
                />
                <span v-else>{{ getInitials(item.clientName) }}</span>
              </div>
              <div class="testi-author-info">
                <strong>{{ item.clientName }}</strong>
                <span v-if="item.location">
                  <MapPin :size="12" /> {{ item.location }}
                </span>
                <span v-else-if="!item.photoUrl && item.projectType">{{ item.projectType }}</span>
              </div>
              <button
                v-if="!item.photoUrl && item.videoUrl"
                type="button"
                class="btn btn--ghost btn--sm"
                @click="openVideo(item.videoUrl, item.clientName)"
              >
                <Play :size="13" /> Video
              </button>
            </div>

            <!-- Optional Attached Contact / Proof Link for this Client Card -->
            <div v-if="resolveContactHref(item)" class="testi-contact-row">
              <a
                :href="resolveContactHref(item)"
                :target="item.contactType === 'phone' ? undefined : '_blank'"
                :rel="item.contactType === 'phone' ? undefined : 'noopener noreferrer'"
                class="testi-contact-pill"
                :class="`is-${item.contactType || 'link'}`"
                @click="onCardContactClick(item)"
              >
                <span class="testi-contact-icon">
                  <Phone v-if="item.contactType === 'phone'" :size="12" />
                  <MapPin v-else-if="item.contactType === 'google'" :size="12" />
                  <SocialPlatformIcon
                    v-else-if="['facebook', 'zalo', 'tiktok', 'website'].includes(item.contactType)"
                    :platform="item.contactType"
                    :size="12"
                  />
                  <ExternalLink v-else :size="12" />
                </span>
                <span>{{ resolveContactLabel(item) }}</span>
                <ArrowUpRight :size="13" />
              </a>
            </div>

            <!-- Footer Actions: Linked Project + Consult Similar Style CTA -->
            <div v-if="item.projectSlug || item.showConsultCta !== false" class="testi-foot">
              <RouterLink
                v-if="item.projectSlug"
                :to="lp(`/du-an/${item.projectSlug}`)"
                target="_blank"
                rel="noopener noreferrer"
                class="testi-foot-link"
              >
                <span>Xem công trình</span>
                <ArrowUpRight :size="14" />
              </RouterLink>
              <button
                v-if="item.showConsultCta !== false"
                type="button"
                class="testi-foot-cta"
                @click="onAskSimilar(item)"
              >
                Hỏi giá mẫu giống nhà này
              </button>
            </div>
          </div>
        </article>
      </div>

      <div v-if="isMobile && testimonials.length > mobileLimit" class="testi-mobile-more">
        <button
          type="button"
          class="btn btn--outline testi-more-btn"
          @click="mobileExpanded = !mobileExpanded"
        >
          <span>
            {{
              mobileExpanded
                ? 'Thu gọn đánh giá'
                : `Xem tiếp ${hiddenTestimonialsCount} đánh giá khác`
            }}
          </span>
          <ChevronDown :size="15" :class="{ 'is-rotated': mobileExpanded }" />
        </button>
      </div>

      <!-- Verifiable Studio Proof Strip (Office · Real Material Specs · Official Google Business) -->
      <div
        v-if="showProofStrip || !testimonials.length"
        class="trust-proof-strip"
        :class="{ 'is-below-cards': testimonials.length > 0 }"
        v-reveal="100"
      >
        <div class="trust-proof-card">
          <span class="trust-proof-icon"><ShieldCheck :size="19" /></span>
          <div>
            <h3>Văn phòng &amp; Khảo sát trực tiếp</h3>
            <p>{{ store.settings.address }}</p>
          </div>
        </div>
        <div class="trust-proof-card">
          <span class="trust-proof-icon"><FileCheck2 :size="19" /></span>
          <div>
            <h3>Hồ sơ kỹ thuật &amp; Mẫu vật liệu thật</h3>
            <p>Chốt bảng mẫu đá, gỗ, kim loại thật cùng dự toán chi tiết trước khi triển khai thi công.</p>
          </div>
        </div>
        <div class="trust-proof-card">
          <span class="trust-proof-icon"><MapPin :size="19" /></span>
          <div>
            <h3>Hồ sơ Google Business chính thức</h3>
            <p>Kiểm tra vị trí studio, ảnh công trình và phản hồi thực tế từ khách hàng trên Google Maps.</p>
            <a
              v-if="googleReviewLink"
              :href="googleReviewLink"
              target="_blank"
              rel="noopener noreferrer"
              class="trust-proof-link"
            >
              Mở Google Maps PH47 DESIGN <ExternalLink :size="13" />
            </a>
          </div>
        </div>
      </div>

      <!-- Real Construction Site Reels / Videos Strip (TikTok, YouTube Shorts, MP4) -->
      <div v-if="fieldVideos.length" class="reels-block" v-reveal="120">
        <div class="reels-head">
          <div>
            <span class="eyebrow">NHẬT KÝ CÔNG TRƯỜNG THỰC TẾ</span>
            <h3>Video quay trực tiếp tại công trình &amp; xưởng sản xuất</h3>
          </div>
        </div>

        <div class="reels-grid">
          <article
            v-for="(vid, vIdx) in fieldVideos"
            :key="vid.id || vIdx"
            class="reel-video-card"
            @click="openVideo(vid.url, vid.title)"
          >
            <div class="reel-video-thumb">
              <img
                v-if="resolveThumb(vid)"
                :src="resolveThumb(vid)"
                :alt="vid.title || 'Video công trình thực tế PH47 DESIGN'"
                loading="lazy"
                decoding="async"
              />
              <div v-else class="reel-video-fallback">
                <Film :size="28" />
                <span>{{ vid.platform || 'VIDEO THỰC TẾ' }}</span>
              </div>
              <span class="reel-video-play" aria-hidden="true">
                <Play :size="20" />
              </span>
              <span v-if="vid.platform" class="reel-video-badge">{{ vid.platform }}</span>
            </div>
            <div class="reel-video-meta">
              <h4>{{ vid.title }}</h4>
              <span v-if="vid.location"><MapPin :size="12" /> {{ vid.location }}</span>
            </div>
          </article>
        </div>
      </div>
    </div>

    <!-- Lazy Video Player Lightbox Modal (Zero third-party JS loaded until user clicks play!) -->
    <Teleport to="body">
      <div v-if="activeVideo" class="vid-modal-backdrop" @click.self="activeVideo = null">
        <div class="vid-modal-card" role="dialog" aria-modal="true" :aria-label="activeVideo.title">
          <div class="vid-modal-head">
            <strong>{{ activeVideo.title || 'Video công trình thực tế' }}</strong>
            <button type="button" class="vid-modal-close" aria-label="Đóng video" @click="activeVideo = null">
              <X :size="18" />
            </button>
          </div>
          <div class="vid-modal-body" :class="{ 'is-vertical': activeVideo.parsed.type === 'tiktok' }">
            <video
              v-if="activeVideo.parsed.type === 'video'"
              :src="activeVideo.parsed.embedUrl"
              controls
              autoplay
              playsinline
              class="vid-native"
            ></video>
            <iframe
              v-else-if="activeVideo.parsed.embedUrl"
              :src="activeVideo.parsed.embedUrl"
              :title="activeVideo.title || 'Video PH47 DESIGN'"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen
              class="vid-iframe"
            ></iframe>
            <div v-else class="vid-external-box">
              <p>Video này mở tốt nhất trực tiếp trên ứng dụng gốc.</p>
              <a
                :href="activeVideo.parsed.url"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn--bronze"
              >
                Mở video trên nền tảng gốc <ExternalLink :size="15" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import {
  MapPin,
  ExternalLink,
  ArrowUpRight,
  Star,
  Play,
  Phone,
  BadgeCheck,
  ShieldCheck,
  FileCheck2,
  Film,
  X,
  ChevronDown,
} from 'lucide-vue-next'
import SocialPlatformIcon from './SocialPlatformIcon.vue'
import { useSiteStore, openConsultation } from '../services/cmsService.js'
import { useI18n } from '../composables/useI18n.js'
import { useMobileViewport } from '../composables/useMobileViewport.js'
import { normalizeTestimonials } from '../../shared/siteDefaults.js'
import { toCardThumbUrl } from '../../shared/perfHelpers.js'
import { buildImageFrameStyle } from '../../shared/imageFraming.js'
import { parseVideoEmbed, trackEvent } from '../utils/tracking.js'

const props = defineProps({
  eyebrow: { type: String, default: '' },
  title: { type: String, default: '' },
  desc: { type: String, default: '' },
  googleBadgeLabel: { type: String, default: '' },
  mobileLimit: { type: Number, default: 1 },
})

const store = useSiteStore()
const { lp } = useI18n()
const activeVideo = ref(null)
const isMobile = useMobileViewport('(max-width: 720px)')
const mobileExpanded = ref(false)

const testimonials = computed(() =>
  normalizeTestimonials(
    store.settings.testimonials,
    Boolean(store.settings.testimonialsManaged),
  ).filter((x) => x.enabled !== false && x.quote && x.clientName),
)

const displayedTestimonials = computed(() =>
  isMobile.value && !mobileExpanded.value
    ? testimonials.value.slice(0, props.mobileLimit)
    : testimonials.value,
)

const hiddenTestimonialsCount = computed(() =>
  Math.max(0, testimonials.value.length - displayedTestimonials.value.length),
)

const showProofStrip = computed(() => store.settings.showTestimonialProofStrip !== false)

const fieldVideos = computed(() =>
  (Array.isArray(store.settings.fieldVideos) ? store.settings.fieldVideos : []).filter(
    (x) => x && x.enabled !== false && String(x.url || '').trim(),
  ),
)

const googleReviewLink = computed(
  () => String(store.settings.googleReviewsUrl || store.settings.mapLink || '').trim(),
)

function getInitials(name = '') {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (!parts.length) return 'KH'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function resolveContactHref(item) {
  const type = String(item?.contactType || '').trim()
  const raw = String(item?.contactValue || '').trim()
  if (!type || !raw) return ''
  if (type === 'phone') {
    const digits = raw.replace(/[^0-9+]/g, '')
    return digits ? `tel:${digits}` : ''
  }
  if (type === 'zalo' && !/^https?:\/\//i.test(raw)) {
    const digits = raw.replace(/[^0-9]/g, '')
    return digits ? `https://zalo.me/${digits}` : ''
  }
  if (/^https?:\/\//i.test(raw)) return raw
  return `https://${raw}`
}

function resolveContactLabel(item) {
  if (String(item?.contactLabel || '').trim()) return item.contactLabel.trim()
  switch (item?.contactType) {
    case 'facebook':
      return 'Xem Facebook chủ nhà'
    case 'zalo':
      return 'Liên hệ Zalo'
    case 'phone':
      return `Gọi ${item.contactValue}`
    case 'google':
      return 'Xem đánh giá Google Maps'
    case 'tiktok':
      return 'Xem kênh TikTok'
    case 'website':
      return 'Ghé Fanpage / Website'
    default:
      return 'Xem liên kết xác thực'
  }
}

function onCardContactClick(item) {
  if (item?.contactType === 'zalo') {
    trackEvent('click_zalo', { source: 'testimonial_card', client: item.clientName })
  } else if (item?.contactType === 'phone') {
    trackEvent('click_call', { source: 'testimonial_card', client: item.clientName })
  }
}

function onAskSimilar(item) {
  trackEvent('open_consult_modal', { source: 'testimonial_similar', client: item.clientName })
  openConsultation(
    `Hỏi báo giá mẫu tương tự công trình ${item.projectType || item.clientName} (${item.location || 'PH47 DESIGN'})`,
  )
}

function resolveThumb(vid) {
  if (vid?.posterUrl) return toCardThumbUrl(vid.posterUrl, 640)
  const parsed = parseVideoEmbed(vid?.url)
  return parsed.thumbUrl || ''
}

function openVideo(url, title = '') {
  const parsed = parseVideoEmbed(url)
  if (parsed.type === 'external' && parsed.url) {
    window.open(parsed.url, '_blank', 'noopener,noreferrer')
    return
  }
  activeVideo.value = { title, parsed }
}
</script>

<style scoped>
.testimonials-sec {
  position: relative;
  z-index: 1;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--bg-greige) 82%, var(--bronze) 6%) 0%,
    color-mix(in srgb, var(--bg-greige) 74%, transparent) 100%
  );
  border-top: 1px solid var(--border-bronze);
  border-bottom: 1px solid var(--border);
}

.gmaps-trust-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 999px;
  border: 1px solid var(--border-bronze);
  background: var(--card-bg);
  color: var(--navy);
  font-size: 0.82rem;
  font-weight: 700;
  text-decoration: none;
  box-shadow: var(--shadow-sm);
  transition: transform 0.2s, border-color 0.2s, background 0.2s, color 0.2s;
}

.gmaps-trust-pill:hover {
  transform: translateY(-2px);
  background: var(--band-dark);
  color: var(--ink-on-dark);
  border-color: var(--bronze);
}

.gmaps-pin {
  color: var(--bronze);
  display: grid;
  place-items: center;
}

.testi-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
}

.testi-card {
  display: flex;
  flex-direction: column;
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}

.testi-media {
  position: relative;
  aspect-ratio: 16 / 10;
  background: var(--bg-greige);
  overflow: hidden;
}

.testi-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}

.testi-card:hover .testi-media img {
  transform: scale(1.04);
}

.testi-media__tag {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(13, 22, 34, 0.84);
  color: var(--bronze-bright);
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  border: 1px solid rgba(212, 176, 130, 0.35);
}

.testi-play-btn {
  position: absolute;
  right: 10px;
  bottom: 10px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.35);
  background: rgba(13, 22, 34, 0.86);
  color: #fff;
  font-size: 0.74rem;
  font-weight: 700;
  cursor: pointer;
}

.testi-body {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1;
}

.testi-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.testi-stars {
  display: inline-flex;
  gap: 3px;
  color: #d97706;
}

.testi-verified {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.72rem;
  font-weight: 700;
  color: #166534;
  background: rgba(22, 101, 52, 0.09);
  padding: 3px 9px;
  border-radius: 999px;
}

.testi-quote {
  margin: 0;
  font-size: 0.91rem;
  line-height: 1.68;
  color: var(--navy);
  flex: 1;
}

.testi-author {
  display: flex;
  align-items: center;
  gap: 11px;
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

.testi-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  background: var(--band-dark);
  color: var(--bronze-bright);
  border: 1.5px solid var(--border-bronze);
  display: grid;
  place-items: center;
  font-family: var(--font-display);
  font-size: 0.86rem;
  font-weight: 600;
}

.testi-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.testi-author-info {
  flex: 1;
  min-width: 0;
}

.testi-author-info strong {
  display: block;
  font-size: 0.92rem;
  color: var(--navy);
}

.testi-author-info span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.77rem;
  color: var(--ink-subtle);
  margin-top: 2px;
}

.testi-contact-row {
  display: flex;
  flex-wrap: wrap;
}

.testi-contact-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 11px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-cream);
  color: var(--navy);
  font-size: 0.76rem;
  font-weight: 600;
  text-decoration: none;
  transition: border-color 0.2s, background 0.2s, color 0.2s;
}

.testi-contact-pill:hover {
  border-color: var(--bronze);
  background: var(--band-dark);
  color: var(--ink-on-dark);
}

.testi-contact-icon {
  display: grid;
  place-items: center;
  color: var(--bronze);
}

.testi-contact-pill.is-zalo .testi-contact-icon {
  color: #0068ff;
}

.testi-contact-pill.is-facebook .testi-contact-icon {
  color: #1877f2;
}

.testi-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding-top: 10px;
  border-top: 1px dashed var(--border);
}

.testi-foot-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--navy);
  text-decoration: none;
}

.testi-foot-link:hover {
  color: var(--taupe);
}

.testi-foot-cta {
  margin-left: auto;
  padding: 5px 11px;
  border-radius: 6px;
  border: 1px solid var(--border-bronze);
  background: transparent;
  color: var(--taupe);
  font-family: inherit;
  font-size: 0.74rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s, color 0.2s, border-color 0.2s;
}

.testi-foot-cta:hover {
  background: var(--bronze);
  border-color: var(--bronze);
  color: #fff;
}

.trust-proof-strip {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.trust-proof-strip.is-below-cards {
  margin-top: 24px;
}

.trust-proof-card {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 20px 18px;
  border-radius: var(--radius-md);
  background: var(--card-bg);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-sm);
}

.trust-proof-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: var(--band-dark);
  color: var(--bronze-bright);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.trust-proof-card h3 {
  margin: 0 0 5px;
  font-size: 1rem;
  font-weight: 600;
}

.trust-proof-card p {
  margin: 0;
  font-size: 0.84rem;
  line-height: 1.58;
  color: var(--ink-muted);
}

.trust-proof-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-top: 8px;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--taupe);
}

.reels-block {
  margin-top: 34px;
  padding-top: 28px;
  border-top: 1px solid var(--border);
}

.reels-head h3 {
  margin: 4px 0 18px;
  font-size: clamp(1.3rem, 2.2vw, 1.7rem);
  font-weight: 500;
}

.reels-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.reel-video-card {
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.24s ease, border-color 0.24s ease;
}

.reel-video-card:hover {
  transform: translateY(-3px);
  border-color: var(--bronze);
}

.reel-video-thumb {
  position: relative;
  aspect-ratio: 16 / 10;
  background: var(--band-dark);
  overflow: hidden;
}

.reel-video-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.reel-video-fallback {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: var(--bronze-bright);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
}

.reel-video-play {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: rgba(13, 22, 34, 0.82);
  border: 2px solid var(--bronze-bright);
  color: #fff;
  display: grid;
  place-items: center;
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.35);
}

.reel-video-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(13, 22, 34, 0.82);
  color: #fff;
  font-size: 0.66rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.reel-video-meta {
  padding: 13px 15px;
}

.reel-video-meta h4 {
  margin: 0 0 4px;
  font-family: var(--font-display);
  font-size: 1.02rem;
  font-weight: 500;
  color: var(--navy);
}

.reel-video-meta span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.78rem;
  color: var(--ink-subtle);
}

.vid-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 120;
  background: rgba(10, 16, 26, 0.78);
  backdrop-filter: blur(6px);
  display: grid;
  place-items: center;
  padding: 16px;
}

.vid-modal-card {
  width: min(100%, 780px);
  background: var(--band-deep);
  color: var(--ink-on-dark);
  border: 1px solid var(--border-bronze);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.5);
}

.vid-modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 18px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.vid-modal-close {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: transparent;
  color: #fff;
  display: grid;
  place-items: center;
  cursor: pointer;
}

.vid-modal-body {
  position: relative;
  aspect-ratio: 16 / 9;
  background: #000;
}

.vid-modal-body.is-vertical {
  aspect-ratio: auto;
  height: min(74vh, 620px);
}

.vid-iframe,
.vid-native {
  width: 100%;
  height: 100%;
  border: 0;
  display: block;
}

.vid-external-box {
  padding: 40px 24px;
  text-align: center;
}

.testi-mobile-more {
  margin-top: 16px;
}

.testi-more-btn {
  width: 100%;
  justify-content: center;
}

.testi-more-btn svg {
  transition: transform 0.24s ease;
}

.testi-more-btn svg.is-rotated {
  transform: rotate(180deg);
}

@media (max-width: 960px) {
  .testi-grid,
  .trust-proof-strip,
  .reels-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .testi-grid,
  .trust-proof-strip,
  .reels-grid {
    grid-template-columns: 1fr;
  }
}
</style>
