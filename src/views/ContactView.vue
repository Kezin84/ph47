<template>
  <div>
    <section class="page-banner">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <RouterLink to="/">Trang chủ</RouterLink>
          <span class="sep">›</span>
          <span>Liên hệ</span>
        </nav>
        <span class="eyebrow">KẾT NỐI CÙNG KIẾN TRÚC SƯ</span>
        <h1>Liên hệ &amp; Đặt lịch Tư vấn</h1>
        <p>
          Chia sẻ mặt bằng, ý tưởng hoặc sản phẩm bạn quan tâm — đội ngũ {{ store.settings.brandName }} sẽ phản hồi nhanh cùng phương án và khái toán chi tiết.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="contact-grid">
          <div class="contact-info" v-reveal>
            <span class="eyebrow">THÔNG TIN TRỰC TIẾP</span>
            <h2>Trao đổi ngay với {{ store.settings.brandName }}</h2>
            <ul class="contact-list">
              <li>
                <Phone :size="18" />
                <div>
                  <strong>Hotline / Zalo</strong>
                  <a :href="`tel:${store.settings.hotlineRaw || '0702777857'}`">{{ store.settings.hotline }}</a>
                </div>
              </li>
              <li>
                <Mail :size="18" />
                <div>
                  <strong>Email</strong>
                  <a :href="`mailto:${store.settings.email}`">{{ store.settings.email }}</a>
                </div>
              </li>
              <li>
                <MapPin :size="18" />
                <div>
                  <strong>Địa chỉ &amp; Khu vực</strong>
                  <span>{{ store.settings.address }}</span>
                  <small>{{ store.settings.serviceArea }}</small>
                  <a
                    v-if="store.settings.mapLink"
                    :href="store.settings.mapLink"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="map-inline-link"
                  >
                    Mở chỉ đường Google Maps <ExternalLink :size="13" />
                  </a>
                </div>
              </li>
              <li>
                <Clock :size="18" />
                <div>
                  <strong>Giờ làm việc</strong>
                  <span>{{ store.settings.workingHours }}</span>
                </div>
              </li>
            </ul>

            <!-- Multi-platform Channels -->
            <div v-if="socialLinks.length" class="channels-block">
              <span class="channels-title">Kênh kết nối &amp; Nền tảng chính thức</span>
              <div class="channels-grid">
                <a
                  v-for="(item, idx) in socialLinks"
                  :key="item.id || idx"
                  :href="item.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="channel-card"
                >
                  <span class="channel-badge" :style="{ background: platformMeta(item.platform).color }">
                    {{ platformMeta(item.platform).short }}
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
              <h3>Gửi thông tin dự án / sản phẩm</h3>
              <form @submit.prevent="handleSubmit">
                <div class="field">
                  <label>Họ và tên *</label>
                  <input v-model="form.name" required placeholder="Nhập họ tên của bạn" />
                </div>
                <div class="two-col">
                  <div class="field">
                    <label>Số điện thoại / Zalo *</label>
                    <input v-model="form.phone" required type="tel" placeholder="09xx xxx xxx" />
                  </div>
                  <div class="field">
                    <label>Email</label>
                    <input v-model="form.email" type="email" placeholder="email@domain.com" />
                  </div>
                </div>
                <div class="two-col">
                  <div class="field">
                    <label>Hạng mục quan tâm</label>
                    <select v-model="form.service">
                      <option>Thiết kế &amp; Thi công Biệt thự</option>
                      <option>Thiết kế &amp; Thi công Nhà phố</option>
                      <option>Nội thất Căn hộ / Phòng ngủ Master</option>
                      <option>Nội thất Văn phòng Giám đốc</option>
                      <option>Đặt đóng Sản phẩm Nội thất May đo</option>
                    </select>
                  </div>
                  <div class="field">
                    <label>Diện tích / Ngân sách dự kiến</label>
                    <input v-model="form.area" placeholder="VD: 150m² — 1.2 tỷ" />
                  </div>
                </div>
                <div class="field">
                  <label>Mô tả yêu cầu</label>
                  <textarea
                    v-model="form.message"
                    rows="4"
                    placeholder="Phong cách yêu thích, địa điểm công trình, thời gian dự kiến triển khai..."
                  ></textarea>
                </div>
                <p v-if="errorMsg" style="color: #9f2d2d; font-size: 0.85rem; margin: 0 0 12px">
                  {{ errorMsg }}
                </p>
                <button type="submit" class="btn btn--primary" :disabled="sending" style="width: 100%">
                  {{ sending ? 'Đang gửi...' : 'Gửi yêu cầu tư vấn' }}
                </button>
              </form>
            </template>

            <div v-else class="sent-box">
              <CheckCircle2 :size="48" style="color: #1f7a4a; margin: 0 auto 12px" />
              <h3>Đã gửi thành công!</h3>
              <p>
                Cảm ơn <strong>{{ form.name }}</strong>. Kiến trúc sư {{ store.settings.brandName }} sẽ liên hệ qua số <strong>{{ form.phone }}</strong> trong thời gian sớm nhất.
              </p>
              <button type="button" class="btn btn--outline" @click="sent = false">Gửi thêm yêu cầu khác</button>
            </div>
          </div>
        </div>

        <!-- Google Map Section -->
        <div v-if="mapEmbedSrc || store.settings.mapLink" class="map-section" v-reveal="160">
          <div class="map-section__head">
            <div>
              <span class="eyebrow">BẢN ĐỒ CHỈ ĐƯỜNG</span>
              <h2>Vị trí Studio {{ store.settings.brandName }}</h2>
            </div>
            <a
              v-if="store.settings.mapLink"
              :href="store.settings.mapLink"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn--outline btn--sm"
            >
              <MapPin :size="15" /> Mở trên Google Maps
            </a>
          </div>

          <div v-if="mapEmbedSrc" class="map-frame-wrap">
            <iframe
              :src="mapEmbedSrc"
              title="Bản đồ vị trí PH_47 DESIGN"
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
import { reactive, ref, computed, watchEffect } from 'vue'
import { RouterLink } from 'vue-router'
import { Phone, Mail, MapPin, Clock, CheckCircle2, ExternalLink, ArrowUpRight } from 'lucide-vue-next'
import { useSiteStore, submitLead } from '../services/cmsService.js'
import { applyPageHead, getEffectiveOrigin } from '../composables/useHead.js'
import { buildHomeJsonLd } from '../../shared/blogSeo.js'
import {
  SOCIAL_PLATFORM_OPTIONS,
  getActiveSocialLinks,
  resolveGoogleMapEmbedUrl,
} from '../../shared/siteDefaults.js'

const store = useSiteStore()
const sending = ref(false)
const sent = ref(false)
const errorMsg = ref('')

const form = reactive({
  name: '',
  phone: '',
  email: '',
  service: 'Thiết kế & Thi công Biệt thự',
  area: '',
  message: '',
})

const socialLinks = computed(() => getActiveSocialLinks(store.settings))
const mapEmbedSrc = computed(() => resolveGoogleMapEmbedUrl(store.settings))

function platformMeta(key) {
  return (
    SOCIAL_PLATFORM_OPTIONS.find((p) => p.value === key) || {
      label: 'Liên kết',
      color: '#6E5846',
      short: 'LK',
    }
  )
}

async function handleSubmit() {
  sending.value = true
  errorMsg.value = ''
  try {
    await submitLead({ ...form, sourceUrl: '/lien-he' })
    sent.value = true
  } catch {
    errorMsg.value = `Không gửi được qua hệ thống lúc này. Vui lòng gọi trực tiếp ${store.settings.hotline}.`
  } finally {
    sending.value = false
  }
}

watchEffect(() => {
  const origin = getEffectiveOrigin(store.settings)
  applyPageHead({
    title: `Liên hệ Tư vấn Kiến trúc & Nội thất — ${store.settings.brandName}`,
    description: `Liên hệ ${store.settings.brandName} qua hotline ${store.settings.hotline} hoặc các nền tảng chính thức để đặt lịch tư vấn thiết kế kiến trúc, thi công nội thất may đo.`,
    canonicalPath: '/lien-he',
    settings: store.settings,
    jsonLd: buildHomeJsonLd(store.settings, origin),
  })
})
</script>

<style scoped>
.contact-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.96fr) minmax(0, 1.04fr);
  gap: 48px;
  align-items: start;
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
  transition: all var(--transition);
}

.channel-card:hover {
  border-color: var(--bronze);
  transform: translateY(-2px);
  box-shadow: var(--shadow-sm);
}

.channel-badge {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  color: #fff;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  display: grid;
  place-items: center;
  flex-shrink: 0;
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

/* Google Map Block */
.map-section {
  margin-top: 64px;
  padding-top: 48px;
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
