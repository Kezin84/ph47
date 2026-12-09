<template>
  <div>
    <section class="page-banner">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <RouterLink to="/">Trang chủ</RouterLink>
          <span class="sep">›</span>
          <span>Giới thiệu</span>
        </nav>
        <span class="eyebrow">VỀ STUDIO KIẾN TRÚC</span>
        <h1>{{ store.settings.brandName }} — Kiến trúc Tĩnh tại &amp; Chuẩn mực</h1>
        <p>
          Chúng tôi tin rằng một không gian sống đẹp phải cân bằng được ba yếu tố: công năng khoa học, tỷ lệ hình khối bền vững và cảm xúc vật liệu chân thật.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="about-grid">
          <div class="about-media" v-reveal>
            <img
              src="/images/project-neoclassical-villa.webp"
              alt="Công trình biệt thự kiến trúc thiết kế bởi PH_47 DESIGN"
            />
          </div>
          <div class="prose" v-reveal="120">
            <span class="eyebrow">TRIẾT LÝ THIẾT KẾ</span>
            <h2>Tôn trọng ánh sáng, vật liệu thật và trải nghiệm người ở</h2>
            <p>
              <strong>{{ store.settings.brandName }}</strong> hoạt động chuyên sâu trong lĩnh vực thiết kế kiến trúc biệt thự, nhà phố, thi công nội thất trọn gói và chế tác sản phẩm nội thất may đo theo bản vẽ riêng.
            </p>
            <p>
              Ngôn ngữ đặc trưng của studio xoay quanh bảng màu trung tính ấm <strong>xám – đà – kem</strong> kết hợp điểm nhấn kim loại và gỗ tự nhiên, giúp công trình giữ trọn vẻ sang trọng vượt thời gian mà không chạy theo xu hướng ngắn hạn.
            </p>
            <ul>
              <li><strong>Độc bản theo từng khu đất:</strong> Không sao chép bản vẽ rập khuôn, tối ưu thông gió chéo và ánh sáng tự nhiên.</li>
              <li><strong>Minh bạch vật liệu &amp; dự toán:</strong> Chốt bảng mẫu vật liệu thực tế và báo giá chi tiết trước khi khởi công.</li>
              <li><strong>Giám sát tác giả xuyên suốt:</strong> Kiến trúc sư đồng hành cùng thợ xưởng để công trình bàn giao sát 3D nhất.</li>
            </ul>
            <div style="display: flex; gap: 12px; flex-wrap: wrap; margin-top: 24px">
              <RouterLink to="/du-an" class="btn btn--primary">Xem dự án thực hiện</RouterLink>
              <RouterLink to="/lien-he" class="btn btn--outline">Liên hệ trao đổi</RouterLink>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--alt">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">THÔNG TIN CHÍNH THỨC (ENTITY)</span>
            <h2 class="section-title">Hồ sơ liên hệ {{ store.settings.brandName }}</h2>
          </div>
        </div>

        <div class="grid-3">
          <div class="info-box">
            <h3>Trụ sở &amp; Khu vực phục vụ</h3>
            <p>{{ store.settings.address }}</p>
            <p style="color: var(--taupe); margin-top: 6px">{{ store.settings.serviceArea }}</p>
          </div>
          <div class="info-box">
            <h3>Hotline &amp; Email</h3>
            <p>
              <strong>Hotline / Zalo:</strong>
              <a :href="`tel:${store.settings.hotlineRaw || '0702777857'}`">{{ store.settings.hotline }}</a>
            </p>
            <p>
              <strong>Email:</strong>
              <a :href="`mailto:${store.settings.email}`">{{ store.settings.email }}</a>
            </p>
          </div>
          <div class="info-box">
            <h3>Giờ làm việc</h3>
            <p>{{ store.settings.workingHours }}</p>
            <p style="margin-top: 6px">Nhận lịch hẹn khảo sát cuối tuần theo yêu cầu.</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { watchEffect } from 'vue'
import { RouterLink } from 'vue-router'
import { useSiteStore } from '../services/cmsService.js'
import { applyPageHead, getEffectiveOrigin } from '../composables/useHead.js'
import { buildHomeJsonLd } from '../../shared/blogSeo.js'

const store = useSiteStore()

watchEffect(() => {
  const origin = getEffectiveOrigin(store.settings)
  applyPageHead({
    title: `Giới thiệu ${store.settings.brandName} — Studio Kiến trúc & Nội thất`,
    description: `Tìm hiểu triết lý thiết kế, năng lực thi công kiến trúc – nội thất may đo và thông tin liên hệ chính thức của ${store.settings.brandName}.`,
    canonicalPath: '/gioi-thieu',
    image: '/images/project-neoclassical-villa.webp',
    settings: store.settings,
    jsonLd: buildHomeJsonLd(store.settings, origin),
  })
})
</script>

<style scoped>
.about-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
  gap: 48px;
  align-items: center;
}

.about-media img {
  width: 100%;
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-md);
}

.info-box {
  padding: 26px 24px;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
}

.info-box h3 {
  font-size: 1.35rem;
  margin-bottom: 10px;
}

.info-box p {
  margin: 0;
  color: var(--ink-muted);
  font-size: 0.92rem;
}

@media (max-width: 900px) {
  .about-grid {
    grid-template-columns: 1fr;
  }
}
</style>
