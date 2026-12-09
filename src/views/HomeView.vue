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
    </section>

    <!-- 2. Architectural Credibility Metrics Bar -->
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
  min-height: min(90vh, 820px);
  display: flex;
  align-items: flex-end;
  padding: calc(var(--header-h) + 56px) 0 76px;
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
  transform: scale(1.02);
}

.hero__scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    105deg,
    rgba(17, 27, 42, 0.88) 0%,
    rgba(24, 37, 56, 0.72) 48%,
    rgba(24, 37, 56, 0.36) 100%
  );
}

.hero__content {
  position: relative;
  z-index: 2;
  max-width: 1240px;
}

.hero__eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  font-size: 0.76rem;
  font-weight: 600;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: var(--bronze-light);
  margin-bottom: 18px;
}

.hero__eyebrow::before {
  content: '';
  width: 36px;
  height: 1px;
  background: var(--bronze-light);
}

.hero__title {
  color: var(--ink-on-dark);
  font-size: clamp(2.4rem, 5vw, 4.1rem);
  font-weight: 600;
  max-width: 780px;
  line-height: 1.12;
  margin-bottom: 20px;
}

.hero__sub {
  max-width: 600px;
  font-size: 1rem;
  color: rgba(245, 242, 236, 0.86);
  margin: 0 0 34px;
  line-height: 1.75;
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}

/* Metrics */
.metrics-bar {
  position: relative;
  z-index: 1;
  background: rgba(251, 249, 245, 0.86);
  backdrop-filter: blur(6px);
  border-bottom: 1px solid var(--border);
  padding: 34px 0;
}

.home-sec-cream {
  position: relative;
  z-index: 1;
  background: rgba(245, 242, 236, 0.56);
}

.home-sec-greige {
  position: relative;
  z-index: 1;
  background: rgba(236, 231, 223, 0.64);
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
}

.home-sec-cream :deep(.arch-card),
.home-sec-greige :deep(.arch-card) {
  background: rgba(251, 249, 245, 0.92);
  backdrop-filter: blur(8px);
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 24px;
}

.metric-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-left: 18px;
  border-left: 2px solid var(--bronze);
}

.metric-val {
  font-family: var(--font-display);
  font-size: 2.3rem;
  font-weight: 600;
  color: var(--navy);
  line-height: 1.05;
}

.metric-lbl {
  font-size: 0.84rem;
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
  padding: 28px 24px;
  background: rgba(17, 27, 42, 0.56);
  backdrop-filter: blur(8px);
  border: 1px solid var(--border-dark);
  border-radius: var(--radius-md);
  transition: border-color 0.25s, transform 0.25s;
}

.process-card:hover {
  border-color: var(--bronze-light);
  transform: translateY(-4px);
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
