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

    <!-- 5.5 Design Fee Schedule (100k - 200k / m2) & Interactive Quick Estimator -->
    <section class="section home-sec-greige pricing-section">
      <div class="container">
        <div class="section-head" v-reveal>
          <div>
            <span class="eyebrow">ĐƠN GIÁ THIẾT KẾ MINH BẠCH</span>
            <h2 class="section-title">Gói Thiết kế Kiến trúc &amp; Nội thất</h2>
            <p class="section-desc">
              Mức đầu tư hợp lý trong khung <strong>{{ store.settings.designPricingRange || '100.000 – 200.000 ₫ / m²' }}</strong> — minh bạch hạng mục hồ sơ, cam kết không phát sinh và ưu đãi giảm phí thiết kế khi thi công trọn gói.
            </p>
          </div>
          <button
            type="button"
            class="btn btn--outline"
            @click="openConsultation('Nhận bảng báo giá thiết kế 100k - 200k/m²')"
          >
            Nhận bảng báo giá <ArrowUpRight :size="16" />
          </button>
        </div>

        <div class="grid-3 pricing-grid">
          <div
            v-for="(pkg, idx) in designPackages"
            :key="pkg.id"
            class="pricing-card"
            :class="{ 'is-featured': pkg.recommended }"
            v-reveal="idx * 90"
          >
            <div class="pricing-card__top">
              <span class="pricing-code">{{ pkg.code }}</span>
              <span v-if="pkg.recommended" class="pricing-pill">Phổ biến nhất</span>
            </div>
            <h3>{{ pkg.name }}</h3>
            <div class="pricing-rate">{{ pkg.priceLabel }}</div>
            <p class="pricing-suit">{{ pkg.suitableFor }}</p>

            <ul class="pricing-features">
              <li v-for="(feat, fIdx) in pkg.features" :key="fIdx">
                <Check :size="15" />
                <span>{{ feat }}</span>
              </li>
            </ul>

            <button
              type="button"
              class="btn"
              :class="pkg.recommended ? 'btn--bronze' : 'btn--outline'"
              style="width: 100%; margin-top: auto"
              @click="selectPackageAndConsult(pkg)"
            >
              Nhận báo giá
            </button>
          </div>
        </div>

        <!-- Interactive Architectural Fee Estimator -->
        <div class="estimator-card" v-reveal="140">
          <div class="estimator-left">
            <span class="eyebrow">KHÁI TOÁN NHANH THEO DIỆN TÍCH</span>
            <h3>Ước tính phí thiết kế cho công trình của bạn</h3>

            <div class="estimator-controls">
              <div class="est-group">
                <label>Chọn gói thiết kế</label>
                <div class="est-pkg-pills">
                  <button
                    v-for="pkg in designPackages"
                    :key="pkg.id"
                    type="button"
                    class="est-pill"
                    :class="{ 'is-active': selectedPkgId === pkg.id }"
                    @click="selectedPkgId = pkg.id"
                  >
                    {{ pkg.name }}
                  </button>
                </div>
              </div>

              <div class="est-group">
                <div class="est-area-head">
                  <label for="ph47-area-range">Tổng diện tích sàn dự kiến</label>
                  <div class="est-area-input-wrap">
                    <input
                      v-model.number="estimatedArea"
                      type="number"
                      min="40"
                      max="2000"
                      step="10"
                      aria-label="Nhập diện tích sàn"
                    />
                    <span>m²</span>
                  </div>
                </div>
                <input
                  id="ph47-area-range"
                  v-model.number="estimatedArea"
                  type="range"
                  min="50"
                  max="600"
                  step="10"
                  class="est-slider"
                />
                <div class="est-scale">
                  <span>50 m²</span>
                  <span>200 m²</span>
                  <span>400 m²</span>
                  <span>600 m²</span>
                </div>
              </div>
            </div>
          </div>

          <div class="estimator-result">
            <span class="est-res-kicker">PHÍ THIẾT KẾ DỰ KIẾN ({{ safeArea }} m²)</span>
            <div class="est-res-price">{{ estimatedRangeText }}</div>
            <p class="est-res-note">
              Đơn giá áp dụng: <strong>{{ selectedPackage.priceLabel }}</strong>. Tặng ưu đãi chiết khấu trực tiếp khi ký hợp đồng thi công trọn gói.
            </p>
            <button
              type="button"
              class="btn btn--bronze"
              style="width: 100%"
              @click="openEstimatorConsult"
            >
              Nhận báo giá cho {{ safeArea }} m² <ArrowRight :size="15" />
            </button>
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
import { ArrowRight, ArrowUpRight, Phone, Check } from 'lucide-vue-next'
import ThreeArchCanvas from '../components/ThreeArchCanvas.vue'
import { useSiteStore, openConsultation } from '../services/cmsService.js'
import { applyPageHead, getEffectiveOrigin } from '../composables/useHead.js'
import {
  buildHomeJsonLd,
  formatPriceVnd,
  formatDateVi,
  estimateReadingMinutes,
} from '../../shared/blogSeo.js'
import { DEFAULT_SITE_SETTINGS } from '../../shared/siteDefaults.js'

const store = useSiteStore()
const activeProjectCat = ref('all')

const designPackages = computed(() =>
  Array.isArray(store.settings.designPackages) && store.settings.designPackages.length
    ? store.settings.designPackages
    : DEFAULT_SITE_SETTINGS.designPackages,
)

const selectedPkgId = ref('pkg-standard')
const estimatedArea = ref(200)

const selectedPackage = computed(
  () => designPackages.value.find((p) => p.id === selectedPkgId.value) || designPackages.value[0],
)

const safeArea = computed(() => {
  const n = Number(estimatedArea.value)
  if (!n || Number.isNaN(n) || n < 20) return 100
  return Math.min(5000, Math.round(n))
})

function formatShortVnd(amount) {
  return `${Math.round(amount).toLocaleString('vi-VN')} ₫`
}

const estimatedRangeText = computed(() => {
  const pkg = selectedPackage.value
  if (!pkg) return '100.000 – 200.000 ₫ / m²'
  const minVal = safeArea.value * (Number(pkg.minRate) || 100000)
  const maxVal = safeArea.value * (Number(pkg.maxRate) || 200000)
  return `${formatShortVnd(minVal)} – ${formatShortVnd(maxVal)}`
})

function selectPackageAndConsult(pkg) {
  openConsultation(`Nhận báo giá gói ${pkg.name} (${pkg.priceLabel})`)
}

function openEstimatorConsult() {
  const pkg = selectedPackage.value
  openConsultation(
    `Khái toán gói ${pkg?.name || 'Thiết kế'} — Diện tích ${safeArea.value}m² (${estimatedRangeText.value})`,
  )
}

const publishedProjects = computed(() =>
  store.projects.filter((p) => p.status !== 'draft' && p.status !== 'hidden'),
)

const filteredProjects = computed(() => {
  const list =
    activeProjectCat.value === 'all'
      ? publishedProjects.value
      : publishedProjects.value.filter((p) => p.categorySlug === activeProjectCat.value)
  return list.slice(0, 6)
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
  padding: calc(var(--header-h) + 72px) 0 116px;
  background: var(--navy-deep);
  color: var(--ink-on-dark);
  overflow: hidden;
}

/* Keep the left Hero typography 100% crisp with zero 3D wireframe crossing behind text */
.hero :deep(.three-arch-canvas.is-hero) {
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, transparent 40%, rgba(0, 0, 0, 0.35) 54%, #000 72%);
  mask-image: linear-gradient(90deg, transparent 0%, transparent 40%, rgba(0, 0, 0, 0.35) 54%, #000 72%);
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
      104deg,
      rgba(10, 17, 27, 0.96) 0%,
      rgba(14, 23, 36, 0.88) 46%,
      rgba(16, 26, 40, 0.56) 100%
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
  background: rgba(250, 247, 242, 0.92);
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
  background: rgba(250, 247, 242, 0.96);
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
  font-family: var(--font-sans);
  font-variant-numeric: lining-nums tabular-nums;
  font-size: 2.25rem;
  font-weight: 700;
  color: var(--navy);
  line-height: 1.05;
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
  background: rgba(13, 22, 34, 0.78);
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
  font-family: var(--font-sans);
  font-variant-numeric: lining-nums tabular-nums;
  font-size: 1.75rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--bronze-light);
  margin-bottom: 14px;
}

/* Pricing & Quick Area Estimator */
.pricing-card {
  padding: 32px 26px;
  background: rgba(250, 247, 242, 0.96);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-sm);
  transition: transform 0.35s ease, border-color 0.3s ease, box-shadow 0.35s ease;
}

.pricing-card:hover {
  transform: translateY(-4px);
  border-color: var(--border-bronze);
  box-shadow: var(--shadow-md);
}

.pricing-card.is-featured {
  background: var(--navy);
  color: var(--ink-on-dark);
  border-color: rgba(212, 176, 130, 0.55);
  border-top: 3px solid var(--bronze-light);
  box-shadow: var(--shadow-lg);
}

.pricing-card.is-featured h3 {
  color: var(--ink-on-dark);
}

.pricing-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.pricing-code {
  font-family: var(--font-sans);
  font-variant-numeric: lining-nums tabular-nums;
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: var(--bronze);
}

.pricing-card.is-featured .pricing-code {
  color: var(--bronze-bright);
}

.pricing-pill {
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(212, 176, 130, 0.2);
  border: 1px solid rgba(212, 176, 130, 0.45);
  color: var(--bronze-bright);
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.pricing-card h3 {
  font-size: 1.55rem;
  margin-bottom: 10px;
}

.pricing-rate {
  font-family: var(--font-sans);
  font-variant-numeric: lining-nums tabular-nums;
  font-size: 1.24rem;
  font-weight: 700;
  color: var(--taupe);
  padding-bottom: 14px;
  margin-bottom: 14px;
  border-bottom: 1px solid var(--border);
}

.pricing-card.is-featured .pricing-rate {
  color: var(--bronze-bright);
  border-bottom-color: var(--border-dark);
}

.pricing-suit {
  font-size: 0.85rem;
  color: var(--ink-muted);
  margin: 0 0 18px;
}

.pricing-card.is-featured .pricing-suit {
  color: var(--ink-on-dark-muted);
}

.pricing-features {
  list-style: none;
  padding: 0;
  margin: 0 0 26px;
  display: grid;
  gap: 10px;
  font-size: 0.87rem;
}

.pricing-features li {
  display: flex;
  align-items: flex-start;
  gap: 9px;
}

.pricing-features svg {
  flex-shrink: 0;
  margin-top: 3px;
  color: var(--bronze);
}

.pricing-card.is-featured .pricing-features svg {
  color: var(--bronze-bright);
}

/* Interactive Estimator Ledger */
.estimator-card {
  margin-top: 34px;
  padding: 34px 32px;
  background: var(--bg-surface);
  border: 1px solid var(--border-bronze);
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow-sm);
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(290px, 0.85fr);
  gap: 36px;
  align-items: center;
}

.estimator-left h3 {
  font-size: 1.75rem;
  margin-bottom: 20px;
}

.estimator-controls {
  display: grid;
  gap: 20px;
}

.est-group label {
  display: block;
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-muted);
  margin-bottom: 10px;
}

.est-pkg-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.est-pill {
  padding: 9px 14px;
  font-size: 0.82rem;
  font-weight: 600;
  border: 1px solid var(--border-strong);
  background: var(--bg-cream);
  color: var(--navy);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all 0.2s;
}

.est-pill.is-active {
  background: var(--navy);
  color: var(--ink-on-dark);
  border-color: var(--navy);
}

.est-area-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.est-area-head label {
  margin-bottom: 0;
}

.est-area-input-wrap {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: var(--bg-cream);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
}

.est-area-input-wrap input {
  width: 72px;
  border: none;
  background: transparent;
  font-family: var(--font-sans);
  font-variant-numeric: lining-nums tabular-nums;
  font-size: 1rem;
  font-weight: 700;
  color: var(--navy);
  text-align: right;
  outline: none;
}

.est-area-input-wrap span {
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--taupe);
}

.est-slider {
  width: 100%;
  accent-color: var(--bronze);
  cursor: pointer;
}

.est-scale {
  display: flex;
  justify-content: space-between;
  font-size: 0.74rem;
  font-variant-numeric: lining-nums tabular-nums;
  color: var(--ink-subtle);
  margin-top: 4px;
}

.estimator-result {
  padding: 28px 24px;
  background: var(--navy);
  color: var(--ink-on-dark);
  border-radius: var(--radius-sm);
  border-top: 2px solid var(--bronze-light);
}

.est-res-kicker {
  display: block;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: var(--bronze-light);
  margin-bottom: 10px;
}

.est-res-price {
  font-family: var(--font-sans);
  font-variant-numeric: lining-nums tabular-nums;
  font-size: clamp(1.3rem, 2.2vw, 1.65rem);
  font-weight: 700;
  color: #fff;
  line-height: 1.3;
  margin-bottom: 12px;
}

.est-res-note {
  font-size: 0.82rem;
  color: var(--ink-on-dark-muted);
  margin: 0 0 20px;
  line-height: 1.65;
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
  background: rgba(234, 228, 218, 0.84);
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

@media (max-width: 960px) {
  .hero {
    min-height: 86vh;
    padding: calc(var(--header-h) + 180px) 0 64px;
  }
  .hero :deep(.three-arch-canvas.is-hero) {
    -webkit-mask-image: linear-gradient(180deg, #000 0%, rgba(0, 0, 0, 0.75) 32%, transparent 56%);
    mask-image: linear-gradient(180deg, #000 0%, rgba(0, 0, 0, 0.75) 32%, transparent 56%);
  }
  .hero__scroll-cue {
    display: none;
  }
  .estimator-card {
    grid-template-columns: 1fr;
    padding: 24px 20px;
  }
}

@media (max-width: 900px) {
  .metrics-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-height: 760px) {
  .hero__scroll-cue {
    display: none;
  }
}
</style>
