<template>
  <div class="home-page">
    <!-- Continuous Scroll-Driven Three.js Architectural Layer behind all Cream sections -->
    <ThreeArchCanvas variant="ambient-light" />

    <!-- 1. Editorial Dark Architectural Hero + Three.js 3D Spatial Wireframe -->
    <section class="hero">
      <div class="hero__bg">
        <img
          :src="store.settings.heroImage || '/images/project-modern-kitchen-living.webp'"
          :alt="store.settings.heroImageAlt || 'PH_47 DESIGN Kiến trúc & Nội thất'"
          loading="eager"
          fetchpriority="high"
        />
        <div class="hero__scrim"></div>
      </div>

      <ThreeArchCanvas variant="hero" />

      <div class="container hero__content">
        <span class="hero__eyebrow" v-reveal="40">{{ store.settings.heroEyebrow }}</span>
        <h1 class="hero__title" v-reveal="120">{{ store.settings.heroTitle }}</h1>
        <p class="hero__sub" v-reveal="200">{{ store.settings.heroSubtitle }}</p>

        <div class="hero__actions" v-reveal="280">
          <RouterLink to="/du-an" class="btn btn--bronze">
            Khám phá Dự án <ArrowRight :size="16" />
          </RouterLink>
          <RouterLink to="/san-pham" class="btn btn--outline-light">
            Sản phẩm Nội thất May đo
          </RouterLink>
        </div>
      </div>

      <!-- Luxury Architectural Scroll Indicator -->
      <div class="hero__scroll-cue" aria-hidden="true">
        <span>Khám phá</span>
        <i class="hero__scroll-line"></i>
      </div>
    </section>

    <!-- 2. Architectural Credibility Ledger Bar -->
    <section class="metrics-bar">
      <div class="container metrics-grid">
        <div
          v-for="(item, idx) in store.settings.stats"
          :key="idx"
          class="metric-item"
          v-reveal="idx * 80"
        >
          <strong class="metric-val">{{ item.value }}</strong>
          <span class="metric-lbl">{{ item.label }}</span>
        </div>
      </div>
    </section>

    <!-- 2.5 Quiet Luxury Editorial Atelier Manifesto -->
    <section class="manifesto-band">
      <div class="container manifesto-inner" v-reveal>
        <span class="manifesto-mark">PH_47 ATELIER · TRIẾT LÝ KHÔNG GIAN</span>
        <blockquote class="manifesto-quote">
          “Kiến trúc đích thực không phô trương bằng sự cầu kỳ — mà chinh phục bằng <em>tỷ lệ ánh sáng</em>, <em>chất liệu thật</em> và sự tĩnh tại bền bỉ qua từng thập kỷ.”
        </blockquote>
        <span class="manifesto-rule" aria-hidden="true"></span>
      </div>
    </section>

    <!-- 3. Featured Architectural Projects (Light Cream Surface with Ambient 3D Blueprint) -->
    <section class="section home-sec-cream">
      <div class="container">
        <div class="section-head" v-reveal>
          <div>
            <span class="eyebrow">CÔNG TRÌNH TIÊU BIỂU</span>
            <h2 class="section-title">Dự án Kiến trúc &amp; Nội thất</h2>
            <p class="section-desc">
              Từ biệt thự tân cổ điển đăng đối, nhà phố thông tầng đến phòng giám đốc và phòng ngủ Master đậm chất tĩnh tại.
            </p>
          </div>
          <RouterLink to="/du-an" class="btn btn--outline">
            Xem tất cả dự án <ArrowUpRight :size="16" />
          </RouterLink>
        </div>

        <div class="pill-group" style="margin-bottom: 30px" v-reveal="60">
          <button
            type="button"
            class="pill"
            :class="{ 'is-active': activeProjectCat === 'all' }"
            @click="activeProjectCat = 'all'"
          >
            Tất cả
          </button>
          <button
            v-for="cat in store.projectCategories"
            :key="cat.id"
            type="button"
            class="pill"
            :class="{ 'is-active': activeProjectCat === cat.slug }"
            @click="activeProjectCat = cat.slug"
          >
            {{ cat.name }}
          </button>
        </div>

        <div class="grid-2">
          <article
            v-for="(prj, idx) in filteredProjects"
            :key="prj.id"
            class="arch-card"
            v-reveal="(idx % 2) * 110"
          >
            <RouterLink :to="`/du-an/${prj.slug}`" class="arch-card__media">
              <img :src="prj.coverImage" :alt="prj.coverAlt || prj.title" loading="lazy" />
              <span class="arch-card__badge">{{ prj.categoryName }}</span>
            </RouterLink>
            <div class="arch-card__body">
              <div class="arch-card__meta">
                <span v-if="prj.style">{{ prj.style }}</span>
                <span v-if="prj.area">· {{ prj.area }}</span>
                <span v-if="prj.location">· {{ prj.location }}</span>
              </div>
              <h3 class="arch-card__title">
                <RouterLink :to="`/du-an/${prj.slug}`">{{ prj.title }}</RouterLink>
              </h3>
              <p class="arch-card__desc">{{ prj.summary }}</p>
              <div class="arch-card__foot">
                <span style="color: var(--ink-subtle)">{{ prj.scale || 'Thiết kế & Thi công' }}</span>
                <RouterLink :to="`/du-an/${prj.slug}`" class="btn btn--ghost">
                  Xem công trình <ArrowRight :size="14" />
                </RouterLink>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- 4. Featured Bespoke Interior Products (Soft Warm Greige-Cream Surface with Ambient 3D) -->
    <section class="section home-sec-greige">
      <div class="container">
        <div class="section-head" v-reveal>
          <div>
            <span class="eyebrow">SẢN PHẨM MAY ĐO</span>
            <h2 class="section-title">Nội thất &amp; Hạng mục Kiến trúc</h2>
            <p class="section-desc">
              Gia công trực tiếp theo tỷ lệ công trình thực tế với vật liệu đá nung kết, gỗ chống ẩm và phụ kiện hoàn thiện sắc nét.
            </p>
          </div>
          <RouterLink to="/san-pham" class="btn btn--outline">
            Xem toàn bộ sản phẩm <ArrowUpRight :size="16" />
          </RouterLink>
        </div>

        <div class="grid-3">
          <article
            v-for="(prd, idx) in featuredProducts"
            :key="prd.id"
            class="arch-card"
            v-reveal="(idx % 3) * 90"
          >
            <RouterLink :to="`/san-pham/${prd.slug}`" class="arch-card__media arch-card__media--square">
              <img :src="prd.coverImage" :alt="prd.coverAlt || prjFallbackAlt(prd)" loading="lazy" />
              <span class="arch-card__badge">{{ prd.categoryName }}</span>
            </RouterLink>
            <div class="arch-card__body">
              <div class="arch-card__meta">
                <span v-if="prd.colorTone">{{ prd.colorTone }}</span>
              </div>
              <h3 class="arch-card__title">
                <RouterLink :to="`/san-pham/${prd.slug}`">{{ prd.name }}</RouterLink>
              </h3>
              <p class="arch-card__desc">{{ prd.summary }}</p>
              <div class="arch-card__foot">
                <span class="price-tag">{{ formatPriceVnd(prd.price, prd.priceText) }}</span>
                <RouterLink :to="`/san-pham/${prd.slug}`" class="btn btn--ghost">
                  Chi tiết <ArrowRight :size="14" />
                </RouterLink>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- 5. Dark Luxury Contrast Block: Architectural Process + Subtle Three.js Spatial Backdrop -->
    <section class="section section--dark process-section">
      <ThreeArchCanvas variant="dark" />
      <div class="container process-inner">
        <div class="section-head" v-reveal>
          <div>
            <span class="eyebrow">QUY TRÌNH CHUẨN MỰC</span>
            <h2 class="section-title">Từ ý niệm kiến trúc đến công trình thực tế</h2>
            <p class="section-desc">
              Kiểm soát chặt chẽ tỷ lệ, bảng vật liệu mẫu thực tế và tiến độ thi công để mỗi không gian bàn giao đều trọn vẹn cảm xúc.
            </p>
          </div>
          <button
            type="button"
            class="btn btn--bronze"
            @click="openConsultation('Đặt lịch khảo sát & tư vấn kiến trúc')"
          >
            Đặt lịch khảo sát miễn phí <ArrowRight :size="16" />
          </button>
        </div>

        <div class="grid-4 process-grid">
          <div
            v-for="(step, idx) in processSteps"
            :key="step.num"
            class="process-card"
            v-reveal="idx * 90"
          >
            <span class="process-num">{{ step.num }}</span>
            <h3>{{ step.title }}</h3>
            <p>{{ step.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 6. Latest Blog Articles (Internal Link Bridge from Home -> Blog Silo) -->
    <section class="section home-sec-cream">
      <div class="container">
        <div class="section-head" v-reveal>
          <div>
            <span class="eyebrow">CẨM NANG &amp; GÓC NHÌN KIẾN TRÚC</span>
            <h2 class="section-title">Bài viết chuyên sâu mới nhất</h2>
            <p class="section-desc">
              Chia sẻ kinh nghiệm phối màu xám – đà – kem, chuẩn mực thiết kế biệt thự, phòng giám đốc và kiểm soát dự toán thực tế.
            </p>
          </div>
          <RouterLink to="/blog" class="btn btn--outline">
            Đọc tất cả bài viết <ArrowUpRight :size="16" />
          </RouterLink>
        </div>

        <div class="grid-3">
          <article
            v-for="(post, idx) in latestPosts"
            :key="post.ID"
            class="arch-card"
            v-reveal="idx * 95"
          >
            <RouterLink :to="`/blog/${post.Slug}`" class="arch-card__media">
              <img :src="post.Featured_Image" :alt="post.Featured_Alt || post.Title" loading="lazy" />
              <span class="arch-card__badge">{{ post.Category_Name }}</span>
            </RouterLink>
            <div class="arch-card__body">
              <div class="arch-card__meta">
                <span>{{ post.Author }}</span>
                <span>· {{ formatDateVi(post.Published_at || post.Updated_at) }}</span>
                <span>· ~{{ estimateReadingMinutes(post.Content_HTML) }} phút đọc</span>
              </div>
              <h3 class="arch-card__title">
                <RouterLink :to="`/blog/${post.Slug}`">{{ post.Title }}</RouterLink>
              </h3>
              <p class="arch-card__desc">{{ post.Excerpt }}</p>
              <div class="arch-card__foot">
                <RouterLink :to="`/blog/danh-muc/${post.Category_Slug}`" style="color: var(--ink-subtle)">
                  {{ post.Category_Name }}
                </RouterLink>
                <RouterLink :to="`/blog/${post.Slug}`" class="btn btn--ghost">
                  Đọc tiếp <ArrowRight :size="14" />
                </RouterLink>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- 7. Closing Architectural CTA Band -->
    <section class="cta-band">
      <div class="container cta-band__inner" v-reveal>
        <div>
          <span class="eyebrow">BẮT ĐẦU CÔNG TRÌNH CỦA BẠN</span>
          <h2>Bạn đang lên kế hoạch thiết kế kiến trúc hoặc nội thất?</h2>
          <p>
            Gửi yêu cầu diện tích và nhu cầu sử dụng — đội ngũ kiến trúc sư {{ store.settings.brandName }} sẽ tư vấn bố trí mặt bằng và khái toán sát thực tế.
          </p>
        </div>
        <div class="cta-band__actions">
          <button
            type="button"
            class="btn btn--primary"
            @click="openConsultation('Nhận khái toán Thiết kế & Thi công')"
          >
            Nhận tư vấn &amp; Khái toán <ArrowRight :size="16" />
          </button>
          <a :href="`tel:${store.settings.hotlineRaw || '0702777857'}`" class="btn btn--outline">
            <Phone :size="16" /> {{ store.settings.hotline }}
          </a>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, watchEffect } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowRight, ArrowUpRight, Phone } from 'lucide-vue-next'
import ThreeArchCanvas from '../components/ThreeArchCanvas.vue'
import { useSiteStore, openConsultation } from '../services/cmsService.js'
import { applyPageHead, getEffectiveOrigin } from '../composables/useHead.js'
import {
  buildHomeJsonLd,
  formatPriceVnd,
  formatDateVi,
  estimateReadingMinutes,
} from '../../shared/blogSeo.js'

const store = useSiteStore()
const activeProjectCat = ref('all')

const publishedProjects = computed(() =>
  store.projects.filter((p) => p.status !== 'draft' && p.status !== 'hidden'),
)

const filteredProjects = computed(() => {
  const list =
    activeProjectCat.value === 'all'
      ? publishedProjects.value
      : publishedProjects.value.filter((p) => p.categorySlug === activeProjectCat.value)
  return list.slice(0, 4)
})

const featuredProducts = computed(() => {
  const list = store.products.filter((p) => p.status !== 'draft' && p.status !== 'hidden')
  const feat = list.filter((p) => p.featured)
  return (feat.length >= 3 ? feat : list).slice(0, 6)
})

const latestPosts = computed(() =>
  store.blogPosts.filter((p) => p.Status === 'published').slice(0, 3),
)

const processSteps = [
  {
    num: '01',
    title: 'Khảo sát & Tư duy Mặt bằng',
    desc: 'Đo đạc hiện trạng, phân tích hướng nắng gió, thói quen sinh hoạt và bài toán ngân sách của từng gia chủ.',
  },
  {
    num: '02',
    title: 'Concept 3D & Material Board',
    desc: 'Thiết kế phối cảnh sắc nét kết hợp trình mẫu đá, gỗ, vải và kim loại thực tế dưới ánh sáng công trình.',
  },
  {
    num: '03',
    title: 'Hồ sơ Kỹ thuật & Xưởng CNC',
    desc: 'Triển khai đầy đủ bản vẽ kiến trúc, kết cấu, điện nước MEP và gia công đồ gỗ may đo chuẩn milimet.',
  },
  {
    num: '04',
    title: 'Thi công & Giám sát Tác giả',
    desc: 'Kiến trúc sư đồng hành kiểm soát từng chi tiết hoàn thiện đến ngày bàn giao chìa khóa trao tay.',
  },
]

function prjFallbackAlt(prd) {
  return `${prd.name} — Sản phẩm nội thất may đo PH_47 DESIGN`
}

watchEffect(() => {
  const origin = getEffectiveOrigin(store.settings)
  applyPageHead({
    title: store.settings.seoTitle,
    description: store.settings.seoDescription,
    canonicalPath: '/',
    image: store.settings.heroImage || store.settings.defaultShareImage,
    settings: store.settings,
    jsonLd: buildHomeJsonLd(store.settings, origin),
  })
})
</script>

<style scoped>
.home-page {
  position: relative;
  background: var(--bg-cream);
}

.hero {
  position: relative;
  z-index: 2;
  min-height: min(94vh, 880px);
  display: flex;
  align-items: flex-end;
  padding: calc(var(--header-h) + 64px) 0 96px;
  background: var(--navy-deep);
  color: var(--ink-on-dark);
  overflow: hidden;
}

.hero__bg {
  position: absolute;
  inset: 0;
  z-index: 0;
}

.hero__bg img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1.03);
  filter: saturate(0.84) contrast(1.05);
}

.hero__scrim {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 76% 48%, rgba(184, 142, 92, 0.14) 0%, transparent 46%),
    linear-gradient(
      106deg,
      rgba(11, 19, 30, 0.93) 0%,
      rgba(16, 26, 40, 0.8) 48%,
      rgba(16, 26, 40, 0.5) 100%
    );
}

.hero__content {
  position: relative;
  z-index: 2;
  max-width: 1260px;
}

.hero__eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: var(--bronze-bright);
  margin-bottom: 22px;
}

.hero__eyebrow::before {
  content: '';
  width: 44px;
  height: 1px;
  background: var(--bronze-grad);
}

.hero__title {
  color: var(--ink-on-dark);
  font-size: clamp(2.55rem, 5vw, 4.2rem);
  font-weight: 500;
  max-width: 680px;
  line-height: 1.12;
  margin-bottom: 24px;
  text-shadow: 0 12px 40px rgba(8, 14, 22, 0.42);
}

.hero__sub {
  max-width: 540px;
  font-size: 1rem;
  font-weight: 300;
  color: rgba(244, 240, 232, 0.84);
  margin: 0 0 38px;
  line-height: 1.8;
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}

.hero__scroll-cue {
  position: absolute;
  left: 50%;
  bottom: 22px;
  transform: translateX(-50%);
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  font-size: 0.64rem;
  font-weight: 600;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: rgba(229, 201, 159, 0.76);
}

.hero__scroll-line {
  display: block;
  width: 1px;
  height: 34px;
  background: linear-gradient(180deg, var(--bronze-light) 0%, transparent 100%);
  animation: scrollDrop 2.4s ease-in-out infinite;
}

@keyframes scrollDrop {
  0%,
  100% {
    transform: scaleY(0.55);
    transform-origin: top;
    opacity: 0.45;
  }
  50% {
    transform: scaleY(1);
    transform-origin: top;
    opacity: 1;
  }
}

/* Metrics Architectural Ledger */
.metrics-bar {
  position: relative;
  z-index: 1;
  background: rgba(250, 247, 242, 0.88);
  backdrop-filter: blur(10px);
  border-top: 1px solid rgba(184, 142, 92, 0.35);
  border-bottom: 1px solid var(--border);
  padding: 42px 0;
}

/* Editorial Atelier Manifesto */
.manifesto-band {
  position: relative;
  z-index: 1;
  padding: 82px 0 36px;
  background: rgba(244, 240, 232, 0.62);
}

.manifesto-inner {
  max-width: 860px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
}

.manifesto-mark {
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: var(--taupe);
}

.manifesto-quote {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.55rem, 2.7vw, 2.2rem);
  font-weight: 500;
  line-height: 1.45;
  color: var(--navy);
}

.manifesto-quote em {
  color: var(--taupe);
  font-style: italic;
}

.manifesto-rule {
  width: 68px;
  height: 1px;
  background: var(--bronze-grad);
  margin-top: 8px;
}

.home-sec-cream {
  position: relative;
  z-index: 1;
  background: rgba(244, 240, 232, 0.6);
}

.home-sec-greige {
  position: relative;
  z-index: 1;
  background: rgba(234, 228, 218, 0.66);
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
}

.home-sec-cream :deep(.arch-card),
.home-sec-greige :deep(.arch-card) {
  background: rgba(250, 247, 242, 0.93);
  backdrop-filter: blur(8px);
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 28px;
}

.metric-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-left: 22px;
  border-left: 1px solid var(--border-bronze);
}

.metric-val {
  font-family: var(--font-display);
  font-size: 2.65rem;
  font-weight: 500;
  color: var(--navy);
  line-height: 1;
  letter-spacing: -0.02em;
}

.metric-lbl {
  font-size: 0.78rem;
  letter-spacing: 0.04em;
  color: var(--ink-muted);
}

/* Process dark section with Three.js backdrop */
.process-section {
  position: relative;
  z-index: 2;
  overflow: hidden;
}

.process-inner {
  position: relative;
  z-index: 2;
}

.process-card {
  padding: 34px 26px;
  background: rgba(13, 22, 34, 0.64);
  backdrop-filter: blur(12px);
  border: 1px solid var(--border-dark);
  border-top: 2px solid rgba(212, 176, 130, 0.55);
  border-radius: var(--radius-sm);
  transition: border-color 0.35s, transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), background 0.35s;
}

.process-card:hover {
  border-color: var(--bronze-bright);
  background: rgba(20, 32, 48, 0.8);
  transform: translateY(-6px);
}

.process-num {
  display: inline-block;
  font-family: var(--font-display);
  font-size: 2.15rem;
  font-weight: 600;
  color: var(--bronze-light);
  margin-bottom: 14px;
}

.process-card h3 {
  font-size: 1.3rem;
  margin-bottom: 10px;
}

.process-card p {
  margin: 0;
  font-size: 0.88rem;
  color: var(--ink-on-dark-muted);
  line-height: 1.7;
}

/* Closing CTA */
.cta-band {
  position: relative;
  z-index: 1;
  background: rgba(236, 231, 223, 0.72);
  backdrop-filter: blur(6px);
  border-top: 1px solid var(--border);
  padding: 68px 0;
}

.cta-band__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
  flex-wrap: wrap;
}

.cta-band h2 {
  font-size: clamp(1.85rem, 3vw, 2.45rem);
  max-width: 620px;
  margin-bottom: 10px;
}

.cta-band p {
  margin: 0;
  max-width: 580px;
  color: var(--ink-muted);
}

.cta-band__actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

@media (max-width: 900px) {
  .metrics-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .hero {
    min-height: 82vh;
    padding-bottom: 52px;
  }
}
</style>
