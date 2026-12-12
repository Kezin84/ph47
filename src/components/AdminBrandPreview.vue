<template>
  <aside class="brand-preview-shell" :class="{ 'is-live-mode': previewTab === 'live' }">
    <!-- Top Header + Mode Tabs -->
    <div class="bp-header">
      <div class="bp-header__top">
        <div class="bp-title-group">
          <span class="bp-live-dot" aria-hidden="true"></span>
          <strong>Xem trước Thương hiệu</strong>
          <span class="bp-sync-tag">Cập nhật trực tiếp</span>
        </div>
        <span class="bp-theme-pill" :title="`Template giao diện đang dùng: ${themeConfig.name}`">
          <Palette :size="12" />
          {{ themeConfig.name }}
        </span>
      </div>

      <div class="bp-tabs" role="tablist" aria-label="Chế độ xem trước thương hiệu">
        <button
          v-for="tab in PREVIEW_TABS"
          :key="tab.id"
          type="button"
          role="tab"
          :aria-selected="previewTab === tab.id"
          class="bp-tab"
          :class="{
            'is-active': previewTab === tab.id,
            'has-focus-hint': previewTab !== tab.id && tabMatchesFocus(tab.id),
          }"
          @click="previewTab = tab.id"
        >
          <component :is="tab.icon" :size="13" />
          <span>{{ tab.label }}</span>
        </button>
      </div>

      <p class="bp-click-guide">
        <MousePointerClick :size="12" />
        <span>Bấm vào bất kỳ thành phần nào bên dưới để nhảy tới ô chỉnh sửa bên trái.</span>
      </p>
    </div>

    <!-- Real Website Live Iframe Mode (lazy mounted only when selected) -->
    <div v-if="previewTab === 'live'" class="bp-live-wrap">
      <AdminPageLivePreview
        ref="livePreviewRef"
        :settings="settings"
        edit-lang="vi"
        active-page="home"
        @element-click="onLiveElementClick"
      />
    </div>

    <!-- Instant Visual Preview Cards -->
    <div v-else ref="scrollBodyRef" class="bp-body">
      <!-- 1. HERO & BROWSER TAB PREVIEW -->
      <section
        v-if="previewTab === 'all' || previewTab === 'hero'"
        ref="secHeroRef"
        class="bp-card"
        :class="{ 'is-focused': isCardFocused('hero') }"
      >
        <div class="bp-card__head">
          <div class="bp-card__title">
            <LayoutTemplate :size="14" />
            <span>Trang chủ Hero &amp; Thanh trình duyệt</span>
          </div>
          <div class="bp-seg">
            <button
              type="button"
              :class="{ 'is-active': heroViewport === 'desktop' }"
              @click="heroViewport = 'desktop'"
            >
              <Monitor :size="12" /> PC
            </button>
            <button
              type="button"
              :class="{ 'is-active': heroViewport === 'mobile' }"
              @click="heroViewport = 'mobile'"
            >
              <Smartphone :size="12" /> Mobile
            </button>
          </div>
        </div>

        <!-- Browser Chrome Mockup -->
        <div
          class="bp-browser"
          :class="{ 'is-mobile': heroViewport === 'mobile' }"
        >
          <div class="bp-browser__tabs">
            <span class="bp-win-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <div
              class="bp-browser__tab bp-click"
              :class="{ 'is-field-hl': activeField === 'seoTitle' || activeField === 'brand' || activeField === 'favicon' }"
              title="Bấm để đi tới: Favicon / SEO Title Trang chủ"
              @click.stop="selectField('seoTitle')"
            >
              <img
                :src="resolvedFaviconSmall"
                alt=""
                class="bp-favicon"
                title="Bấm để đi tới: Favicon Google SERP"
                @click.stop="selectField('favicon')"
                @error="onImgError($event, '/favicon-48x48.png')"
              />
              <span>{{ resolvedSeoTitle }}</span>
            </div>
          </div>

          <div
            class="bp-browser__addr bp-click"
            :class="{ 'is-field-hl': activeField === 'origin' }"
            title="Bấm để đi tới: Domain chính thức"
            @click.stop="selectField('origin')"
          >
            <Lock :size="11" class="bp-lock-ic" />
            <span class="bp-addr-text">{{ displayOrigin }}</span>
            <span v-if="!hasCustomOrigin" class="bp-addr-hint">Tự động theo domain chạy</span>
          </div>

          <!-- Theme-Scoped Hero Canvas -->
          <div
            class="bp-hero-stage bp-click-bg"
            :style="themeConfig.vars"
            title="Bấm vào nền để đi tới: Ảnh nền Hero Trang chủ"
            @click="selectField('heroImage')"
          >
            <!-- Background Photo + Theme Scrim -->
            <div class="bp-hero-bg" :class="{ 'is-field-hl-ring': activeField === 'heroImage' }">
              <img
                :key="resolvedHeroImage"
                :src="resolvedHeroImage"
                :alt="resolvedHeroAlt"
                class="bp-hero-img"
                @error="onImgError($event, DEFAULT_HERO_IMG)"
              />
              <div class="bp-hero-scrim"></div>
            </div>

            <!-- Mini Transparent Header -->
            <div class="bp-mini-header">
              <span
                class="bp-mini-logo bp-click-dark"
                :class="{ 'is-field-hl-dark': activeField === 'logoLightUrl' }"
                title="Bấm để đi tới: Logo nền tối (Hero / Footer)"
                @click.stop="selectField('logoLightUrl')"
              >
                <BrandLogo
                  :light="true"
                  :src="resolvedLogoLightUrl"
                  :height="heroViewport === 'mobile' ? 20 : 24"
                  :alt="resolvedBrandName"
                />
              </span>
              <div v-if="heroViewport === 'desktop'" class="bp-mini-nav" aria-hidden="true">
                <span class="is-curr">Trang chủ</span>
                <span>Dự án</span>
                <span>Sản phẩm</span>
                <span>Blog</span>
                <span>Liên hệ</span>
              </div>
              <span class="bp-mini-cta">{{ heroViewport === 'mobile' ? 'Tư vấn' : 'Nhận tư vấn' }}</span>
            </div>

            <!-- Hero Copy -->
            <div class="bp-hero-content">
              <span class="bp-hero-eyebrow">{{ resolvedHeroEyebrow }}</span>
              <h3
                class="bp-hero-title bp-click-dark"
                :class="{ 'is-field-hl-dark': activeField === 'heroTitle' }"
                title="Bấm để đi tới: Tiêu đề lớn Hero Trang chủ (H1)"
                @click.stop="selectField('heroTitle')"
              >
                {{ resolvedHeroTitle }}
              </h3>
              <p
                class="bp-hero-sub bp-click-dark"
                :class="{ 'is-field-hl-dark': activeField === 'heroSubtitle' }"
                title="Bấm để đi tới: Mô tả phụ Hero Trang chủ"
                @click.stop="selectField('heroSubtitle')"
              >
                {{ resolvedHeroSubtitle }}
              </p>
              <div class="bp-hero-actions">
                <span class="bp-hero-btn bp-hero-btn--primary">{{ resolvedPrimaryBtn }} →</span>
                <span v-if="resolvedSecondaryBtn" class="bp-hero-btn bp-hero-btn--ghost">
                  {{ resolvedSecondaryBtn }}
                </span>
              </div>
            </div>

            <!-- Hero Image Meta Strip -->
            <div
              class="bp-hero-foot-meta bp-click-dark"
              title="Bấm để đi tới: Ảnh nền Hero Trang chủ"
              @click.stop="selectField('heroImage')"
            >
              <span class="bp-meta-chip" :class="{ 'is-default': isDefaultHeroImg }">
                <ImageIcon :size="11" />
                {{ isDefaultHeroImg ? 'Ảnh Hero mặc định' : 'Ảnh Hero tùy chỉnh' }}
              </span>
              <span v-if="resolvedHeroAlt" class="bp-meta-alt" :title="`Alt: ${resolvedHeroAlt}`">
                ALT: {{ resolvedHeroAlt }}
              </span>
            </div>
          </div>
        </div>
      </section>

      <!-- 2. GOOGLE SEARCH (SERP) PREVIEW -->
      <section
        v-if="previewTab === 'all' || previewTab === 'seo'"
        ref="secSeoRef"
        class="bp-card"
        :class="{ 'is-focused': isCardFocused('seo') }"
      >
        <div class="bp-card__head">
          <div class="bp-card__title">
            <Search :size="14" />
            <span>Kết quả Tìm kiếm Google (SERP)</span>
          </div>
          <div class="bp-serp-controls">
            <div class="bp-seg">
              <button
                type="button"
                :class="{ 'is-active': serpTheme === 'light' }"
                title="Xem Google SERP nền sáng"
                @click="serpTheme = 'light'"
              >
                <Sun :size="12" /> Sáng
              </button>
              <button
                type="button"
                :class="{ 'is-active': serpTheme === 'dark' }"
                title="Xem Google SERP nền tối (Dark Mode)"
                @click="serpTheme = 'dark'"
              >
                <Moon :size="12" /> Tối
              </button>
            </div>
            <div class="bp-seg">
              <button
                type="button"
                :class="{ 'is-active': serpViewport === 'desktop' }"
                @click="serpViewport = 'desktop'"
              >
                <Monitor :size="12" /> Desktop
              </button>
              <button
                type="button"
                :class="{ 'is-active': serpViewport === 'mobile' }"
                @click="serpViewport = 'mobile'"
              >
                <Smartphone :size="12" /> Mobile
              </button>
            </div>
          </div>
        </div>

        <div class="bp-serp-box" :class="[`is-${serpViewport}`, `is-theme-${serpTheme}`]">
          <div class="bp-serp-site">
            <span
              class="bp-serp-ico bp-click"
              :class="{ 'is-field-hl': activeField === 'favicon' }"
              title="Bấm để đi tới: Favicon Google SERP"
              @click.stop="selectField('favicon')"
            >
              <img :src="resolvedFaviconUrl" alt="" @error="onImgError($event, '/favicon-48x48.png')" />
            </span>
            <div class="bp-serp-site-meta">
              <strong
                class="bp-click"
                :class="{ 'is-field-hl': activeField === 'brand' }"
                title="Bấm để đi tới: Tên thương hiệu"
                @click.stop="selectField('brand')"
              >
                {{ resolvedBrandName }}
              </strong>
              <span
                class="bp-click"
                :class="{ 'is-field-hl': activeField === 'origin' }"
                title="Bấm để đi tới: Domain chính thức"
                @click.stop="selectField('origin')"
              >
                {{ displayOrigin }}
              </span>
            </div>
          </div>

          <div
            class="bp-serp-title bp-click"
            :class="{ 'is-field-hl': activeField === 'seoTitle' }"
            title="Bấm để đi tới: SEO Title Trang chủ"
            @click.stop="selectField('seoTitle')"
          >
            {{ truncatedSerpTitle }}
          </div>
          <div
            class="bp-serp-desc bp-click"
            :class="{ 'is-field-hl': activeField === 'seoDescription' }"
            title="Bấm để đi tới: SEO Meta Description Trang chủ"
            @click.stop="selectField('seoDescription')"
          >
            {{ truncatedSerpDesc }}
          </div>
        </div>

        <!-- SEO Character Meters -->
        <div class="bp-seo-meters">
          <div
            class="bp-meter bp-click"
            title="Bấm để đi tới: SEO Title Trang chủ"
            @click.stop="selectField('seoTitle')"
          >
            <div class="bp-meter__top">
              <span>SEO Title</span>
              <strong :class="`tone-${titleMeter.tone}`">
                {{ seoTitleLen }} ký tự · {{ titleMeter.label }}
              </strong>
            </div>
            <div class="bp-meter__bar">
              <i :class="`tone-${titleMeter.tone}`" :style="{ width: titleMeter.pct + '%' }"></i>
            </div>
          </div>

          <div
            class="bp-meter bp-click"
            title="Bấm để đi tới: SEO Meta Description Trang chủ"
            @click.stop="selectField('seoDescription')"
          >
            <div class="bp-meter__top">
              <span>Meta Description</span>
              <strong :class="`tone-${descMeter.tone}`">
                {{ seoDescLen }} ký tự · {{ descMeter.label }}
              </strong>
            </div>
            <div class="bp-meter__bar">
              <i :class="`tone-${descMeter.tone}`" :style="{ width: descMeter.pct + '%' }"></i>
            </div>
          </div>
        </div>
      </section>

      <!-- 3. SOCIAL SHARE (OG IMAGE · FACEBOOK / ZALO / X) PREVIEW -->
      <section
        v-if="previewTab === 'all' || previewTab === 'social'"
        ref="secSocialRef"
        class="bp-card"
        :class="{ 'is-focused': isCardFocused('social') }"
      >
        <div class="bp-card__head">
          <div class="bp-card__title">
            <Share2 :size="14" />
            <span>Thẻ chia sẻ MXH (OG · 1200×630)</span>
          </div>
          <div class="bp-seg">
            <button
              type="button"
              :class="{ 'is-active': socialPlatform === 'facebook' }"
              @click="socialPlatform = 'facebook'"
            >
              Facebook
            </button>
            <button
              type="button"
              :class="{ 'is-active': socialPlatform === 'zalo' }"
              @click="socialPlatform = 'zalo'"
            >
              Zalo
            </button>
            <button
              type="button"
              :class="{ 'is-active': socialPlatform === 'x' }"
              @click="socialPlatform = 'x'"
            >
              X
            </button>
          </div>
        </div>

        <!-- Facebook Feed Card -->
        <div v-if="socialPlatform === 'facebook'" class="bp-fb-card">
          <div
            class="bp-og-media bp-click-media"
            :class="{ 'is-field-hl-ring': activeField === 'shareImage' }"
            title="Bấm để đi tới: Ảnh chia sẻ MXH mặc định (OG Image)"
            @click.stop="selectField('shareImage')"
          >
            <img
              :key="resolvedShareImage"
              :src="resolvedShareImage"
              :alt="resolvedShareAlt"
              @error="onImgError($event, DEFAULT_SHARE_IMG)"
            />
            <span class="bp-og-ratio">1.91:1 · OG Image</span>
          </div>
          <div class="bp-fb-body">
            <span
              class="bp-fb-domain bp-click"
              :class="{ 'is-field-hl': activeField === 'origin' }"
              title="Bấm để đi tới: Domain chính thức"
              @click.stop="selectField('origin')"
            >
              {{ displayHostname.toUpperCase() }}
            </span>
            <strong
              class="bp-fb-title bp-click"
              :class="{ 'is-field-hl': activeField === 'seoTitle' }"
              title="Bấm để đi tới: SEO Title Trang chủ"
              @click.stop="selectField('seoTitle')"
            >
              {{ resolvedSeoTitle }}
            </strong>
            <p
              class="bp-fb-desc bp-click"
              :class="{ 'is-field-hl': activeField === 'seoDescription' }"
              title="Bấm để đi tới: SEO Meta Description Trang chủ"
              @click.stop="selectField('seoDescription')"
            >
              {{ resolvedSeoDesc }}
            </p>
          </div>
        </div>

        <!-- Zalo Chat Link Bubble -->
        <div v-else-if="socialPlatform === 'zalo'" class="bp-zalo-stage">
          <div class="bp-zalo-bubble">
            <div
              class="bp-zalo-link-text bp-click"
              :class="{ 'is-field-hl': activeField === 'origin' }"
              title="Bấm để đi tới: Domain chính thức"
              @click.stop="selectField('origin')"
            >
              {{ displayOrigin }}
            </div>
            <div class="bp-zalo-card">
              <div
                class="bp-og-media bp-click-media"
                :class="{ 'is-field-hl-ring': activeField === 'shareImage' }"
                title="Bấm để đi tới: Ảnh chia sẻ MXH mặc định (OG Image)"
                @click.stop="selectField('shareImage')"
              >
                <img
                  :key="resolvedShareImage"
                  :src="resolvedShareImage"
                  :alt="resolvedShareAlt"
                  @error="onImgError($event, DEFAULT_SHARE_IMG)"
                />
              </div>
              <div class="bp-zalo-card__body">
                <strong
                  class="bp-click"
                  :class="{ 'is-field-hl': activeField === 'seoTitle' }"
                  title="Bấm để đi tới: SEO Title Trang chủ"
                  @click.stop="selectField('seoTitle')"
                >
                  {{ resolvedSeoTitle }}
                </strong>
                <p
                  class="bp-click"
                  :class="{ 'is-field-hl': activeField === 'seoDescription' }"
                  title="Bấm để đi tới: SEO Meta Description Trang chủ"
                  @click.stop="selectField('seoDescription')"
                >
                  {{ resolvedSeoDesc }}
                </p>
                <span
                  class="bp-click"
                  title="Bấm để đi tới: Domain chính thức"
                  @click.stop="selectField('origin')"
                >
                  {{ displayHostname }}
                </span>
              </div>
            </div>
            <span class="bp-zalo-time">Vừa gửi · Đã xem</span>
          </div>
        </div>

        <!-- X / Twitter Summary Large Image Card -->
        <div v-else class="bp-x-card">
          <div
            class="bp-og-media bp-og-media--x bp-click-media"
            :class="{ 'is-field-hl-ring': activeField === 'shareImage' }"
            title="Bấm để đi tới: Ảnh chia sẻ MXH mặc định (OG Image)"
            @click.stop="selectField('shareImage')"
          >
            <img
              :key="resolvedShareImage"
              :src="resolvedShareImage"
              :alt="resolvedShareAlt"
              @error="onImgError($event, DEFAULT_SHARE_IMG)"
            />
            <span
              class="bp-x-badge bp-click-dark"
              title="Bấm để đi tới: SEO Title Trang chủ"
              @click.stop="selectField('seoTitle')"
            >
              {{ resolvedSeoTitle }}
            </span>
          </div>
          <span
            class="bp-x-domain bp-click"
            title="Bấm để đi tới: Domain chính thức"
            @click.stop="selectField('origin')"
          >
            Từ {{ displayHostname }}
          </span>
        </div>

        <div
          class="bp-social-foot bp-click"
          title="Bấm để đi tới: Ảnh chia sẻ MXH mặc định (OG Image)"
          @click.stop="selectField('shareImage')"
        >
          <span class="bp-meta-chip" :class="{ 'is-default': isDefaultShareImg }">
            <ImageIcon :size="11" />
            {{ isDefaultShareImg ? 'Đang dùng ảnh OG mặc định' : 'Ảnh chia sẻ tùy chỉnh' }}
          </span>
          <span v-if="resolvedShareAlt" class="bp-meta-alt" :title="`Alt: ${resolvedShareAlt}`">
            ALT: {{ resolvedShareAlt }}
          </span>
        </div>
      </section>

      <!-- 4. BRAND IDENTITY, PRICING PILL & FOOTER TOUCHPOINTS -->
      <section
        v-if="previewTab === 'all' || previewTab === 'hero'"
        ref="secBrandRef"
        class="bp-card"
        :class="{ 'is-focused': isCardFocused('brand') }"
      >
        <div class="bp-card__head">
          <div class="bp-card__title">
            <Award :size="14" />
            <span>Nhận diện Thương hiệu, Đơn giá &amp; Footer</span>
          </div>
        </div>

        <div class="bp-touchpoints" :style="themeConfig.vars">
          <!-- Pricing Reference Pill (shown on Project Detail sidebar) -->
          <div
            class="bp-pricing-preview bp-click"
            :class="{ 'is-field-hl': activeField === 'pricing' }"
            title="Bấm để đi tới: Khung đơn giá thiết kế hiển thị"
            @click.stop="selectField('pricing')"
          >
            <div class="bp-pricing-preview__meta">
              <span class="bp-mini-kicker">HIỂN THỊ Ở TRANG CHI TIẾT DỰ ÁN</span>
              <span class="bp-pricing-label">Đơn giá thiết kế tham khảo</span>
            </div>
            <strong class="bp-pricing-value">
              {{ resolvedPricingRange || 'Chưa nhập khung đơn giá' }}
            </strong>
          </div>

          <!-- Consultation Modal Eyebrow + Logo Surfaces -->
          <div class="bp-logo-pair">
            <div
              class="bp-logo-swatch bp-logo-swatch--dark bp-click-dark"
              :class="{ 'is-field-hl-dark': activeField === 'logoLightUrl' }"
              title="Bấm để đi tới: Logo nền tối (Hero / Footer)"
              @click.stop="selectField('logoLightUrl')"
            >
              <BrandLogo :light="true" :src="resolvedLogoLightUrl" :height="26" :alt="resolvedBrandName" />
              <span :class="{ 'is-field-hl-dark': activeField === 'brand' }">{{ resolvedBrandName }}</span>
              <small>Logo trên nền tối (Hero / Footer)</small>
            </div>
            <div
              class="bp-logo-swatch bp-logo-swatch--light bp-click"
              :class="{ 'is-field-hl': activeField === 'logoUrl' }"
              title="Bấm để đi tới: Logo nền sáng (Header)"
              @click.stop="selectField('logoUrl')"
            >
              <BrandLogo :light="false" :src="resolvedLogoUrl" :height="26" :alt="resolvedBrandName" />
              <span :class="{ 'is-field-hl': activeField === 'brand' }">{{ resolvedBrandName }}</span>
              <small>Logo trên nền sáng (Header)</small>
            </div>
          </div>

          <!-- Footer Brand Strip -->
          <div class="bp-footer-strip">
            <div class="bp-footer-strip__top">
              <span
                class="bp-mini-logo bp-click-dark"
                title="Bấm để đi tới: Logo nền tối (Hero / Footer)"
                @click.stop="selectField('logoLightUrl')"
              >
                <BrandLogo :light="true" :src="resolvedLogoLightUrl" :height="24" :alt="resolvedBrandName" />
              </span>
              <p
                class="bp-click-dark"
                :class="{ 'is-field-hl-dark': activeField === 'heroSubtitle' }"
                title="Bấm để đi tới: Mô tả phụ Hero Trang chủ"
                @click.stop="selectField('heroSubtitle')"
              >
                {{ resolvedHeroSubtitle }}
              </p>
            </div>
            <div
              class="bp-footer-strip__copy bp-click-dark"
              :class="{ 'is-field-hl-dark': activeField === 'brand' }"
              title="Bấm để đi tới: Tên thương hiệu (Brand Name)"
              @click.stop="selectField('brand')"
            >
              © {{ currentYear }} {{ resolvedBrandName }}. Bảo lưu mọi quyền.
            </div>
          </div>
        </div>
      </section>
    </div>
  </aside>
</template>

<script setup>
import { ref, computed, watch, nextTick, defineAsyncComponent } from 'vue'
import {
  LayoutGrid,
  LayoutTemplate,
  Search,
  Share2,
  Globe,
  Monitor,
  Smartphone,
  Lock,
  Palette,
  Award,
  Image as ImageIcon,
  MousePointerClick,
  Sun,
  Moon,
} from 'lucide-vue-next'
import BrandLogo from './BrandLogo.vue'
import {
  DEFAULT_SITE_SETTINGS,
  resolveBrandLogoUrl,
  resolveFaviconPreviewUrl,
} from '../../shared/siteDefaults.js'
import { DEFAULT_PAGE_CONTENT_BY_LANG } from '../../shared/i18n.js'
import { resolveThemeConfig } from '../../shared/themes.js'
import { getEffectiveOrigin } from '../composables/useHead.js'

const AdminPageLivePreview = defineAsyncComponent(() => import('./AdminPageLivePreview.vue'))

const props = defineProps({
  settings: { type: Object, required: true },
  activeField: { type: String, default: '' },
})

const emit = defineEmits(['select-field'])

let suppressNextScroll = false
function selectField(fieldKey) {
  if (!fieldKey) return
  suppressNextScroll = true
  emit('select-field', fieldKey)
  setTimeout(() => {
    suppressNextScroll = false
  }, 160)
}

function onLiveElementClick(payload = {}) {
  const { fieldKey = '', sectionId = '', area = '' } = payload
  if (fieldKey === 'home.heroTitle') return selectField('heroTitle')
  if (fieldKey === 'home.heroSubtitle' || area === 'footer-tagline') return selectField('heroSubtitle')
  if (area === 'brand') return selectField('brand')
  if (sectionId === 'hero') return selectField('heroImage')
  if (sectionId === 'pricing') return selectField('pricing')
}

const DEFAULT_HERO_IMG = DEFAULT_SITE_SETTINGS.heroImage || '/images/project-modern-kitchen-living.webp'
const DEFAULT_SHARE_IMG = DEFAULT_SITE_SETTINGS.defaultShareImage || '/images/og-default.webp'
const DEFAULT_VI_HOME = DEFAULT_PAGE_CONTENT_BY_LANG.vi.home

const PREVIEW_TABS = [
  { id: 'all', label: 'Tất cả', icon: LayoutGrid },
  { id: 'hero', label: 'Hero & Brand', icon: LayoutTemplate },
  { id: 'seo', label: 'Google SEO', icon: Search },
  { id: 'social', label: 'Zalo / FB', icon: Share2 },
  { id: 'live', label: 'Web thật', icon: Globe },
]

const previewTab = ref('all')
const heroViewport = ref('desktop')
const serpViewport = ref('desktop')
const serpTheme = ref('light')
const socialPlatform = ref('facebook')

const scrollBodyRef = ref(null)
const secHeroRef = ref(null)
const secSeoRef = ref(null)
const secSocialRef = ref(null)
const secBrandRef = ref(null)
const livePreviewRef = ref(null)

const currentYear = new Date().getFullYear()

const themeConfig = computed(() => resolveThemeConfig(props.settings))

const viHome = computed(() => props.settings?.pageContent?.vi?.home || {})

const resolvedBrandName = computed(
  () => String(props.settings?.brandName || '').trim() || DEFAULT_SITE_SETTINGS.brandName,
)

const resolvedFaviconUrl = computed(() => resolveFaviconPreviewUrl(props.settings, 96))
const resolvedFaviconSmall = computed(() => resolveFaviconPreviewUrl(props.settings, 48))
const resolvedLogoUrl = computed(() => resolveBrandLogoUrl(props.settings, false))
const resolvedLogoLightUrl = computed(() => resolveBrandLogoUrl(props.settings, true))

const hasCustomOrigin = computed(() => Boolean(String(props.settings?.siteOrigin || '').trim()))

const displayOrigin = computed(() => {
  const origin = getEffectiveOrigin(props.settings)
  return origin || 'https://ph47design.vn'
})

const displayHostname = computed(() => {
  try {
    return new URL(displayOrigin.value).hostname
  } catch {
    return displayOrigin.value.replace(/^https?:\/\//i, '').replace(/\/.*$/, '') || 'ph47design.vn'
  }
})

const resolvedSeoTitle = computed(
  () => String(props.settings?.seoTitle || '').trim() || DEFAULT_SITE_SETTINGS.seoTitle,
)

const resolvedSeoDesc = computed(
  () => String(props.settings?.seoDescription || '').trim() || DEFAULT_SITE_SETTINGS.seoDescription,
)

const resolvedHeroEyebrow = computed(
  () =>
    String(viHome.value?.heroEyebrow || props.settings?.heroEyebrow || '').trim() ||
    DEFAULT_VI_HOME.heroEyebrow,
)

const resolvedHeroTitle = computed(
  () =>
    String(viHome.value?.heroTitle || props.settings?.heroTitle || '').trim() ||
    DEFAULT_VI_HOME.heroTitle,
)

const resolvedHeroSubtitle = computed(
  () =>
    String(viHome.value?.heroSubtitle || props.settings?.heroSubtitle || '').trim() ||
    DEFAULT_VI_HOME.heroSubtitle,
)

const resolvedPrimaryBtn = computed(
  () => String(viHome.value?.heroPrimaryBtn || '').trim() || DEFAULT_VI_HOME.heroPrimaryBtn,
)

const resolvedSecondaryBtn = computed(
  () => String(viHome.value?.heroSecondaryBtn ?? DEFAULT_VI_HOME.heroSecondaryBtn).trim(),
)

const resolvedHeroImage = computed(
  () => String(props.settings?.heroImage || '').trim() || DEFAULT_HERO_IMG,
)

const isDefaultHeroImg = computed(() => {
  const cur = String(props.settings?.heroImage || '').trim()
  return !cur || cur === DEFAULT_HERO_IMG
})

const resolvedHeroAlt = computed(
  () => String(props.settings?.heroImageAlt || '').trim() || DEFAULT_SITE_SETTINGS.heroImageAlt,
)

const resolvedShareImage = computed(
  () => String(props.settings?.defaultShareImage || '').trim() || DEFAULT_SHARE_IMG,
)

const isDefaultShareImg = computed(() => {
  const cur = String(props.settings?.defaultShareImage || '').trim()
  return !cur || cur === DEFAULT_SHARE_IMG
})

const resolvedShareAlt = computed(
  () =>
    String(props.settings?.defaultShareImageAlt || '').trim() ||
    DEFAULT_SITE_SETTINGS.defaultShareImageAlt,
)

const resolvedPricingRange = computed(() => String(props.settings?.designPricingRange || '').trim())

// SERP truncation & length meters
const seoTitleLen = computed(() => String(props.settings?.seoTitle || '').trim().length)
const seoDescLen = computed(() => String(props.settings?.seoDescription || '').trim().length)

function truncateAtWord(text, maxChars) {
  const clean = String(text || '').trim()
  if (clean.length <= maxChars) return clean
  const slice = clean.slice(0, maxChars - 1)
  const lastSpace = slice.lastIndexOf(' ')
  return `${(lastSpace > maxChars * 0.6 ? slice.slice(0, lastSpace) : slice).trim()}…`
}

const truncatedSerpTitle = computed(() => {
  const limit = serpViewport.value === 'mobile' ? 56 : 62
  return truncateAtWord(resolvedSeoTitle.value, limit)
})

const truncatedSerpDesc = computed(() => {
  const limit = serpViewport.value === 'mobile' ? 124 : 158
  return truncateAtWord(resolvedSeoDesc.value, limit)
})

const titleMeter = computed(() => {
  const len = seoTitleLen.value
  const pct = Math.min(100, Math.round((len / 65) * 100))
  if (len === 0) return { tone: 'bad', label: 'Chưa nhập', pct: 0 }
  if (len < 30) return { tone: 'warn', label: 'Hơi ngắn (nên 45–60)', pct }
  if (len <= 62) return { tone: 'ok', label: 'Độ dài tối ưu', pct }
  return { tone: 'warn', label: 'Dài (Google có thể cắt)', pct: 100 }
})

const descMeter = computed(() => {
  const len = seoDescLen.value
  const pct = Math.min(100, Math.round((len / 165) * 100))
  if (len === 0) return { tone: 'bad', label: 'Chưa nhập', pct: 0 }
  if (len < 90) return { tone: 'warn', label: 'Hơi ngắn (nên 120–160)', pct }
  if (len <= 160) return { tone: 'ok', label: 'Độ dài tối ưu', pct }
  return { tone: 'warn', label: 'Dài (Google có thể cắt)', pct: 100 }
})

const FIELD_TO_CARDS = {
  brand: ['brand', 'seo'],
  favicon: ['seo', 'hero'],
  logoUrl: ['brand'],
  logoLightUrl: ['brand', 'hero'],
  origin: ['seo', 'social', 'hero'],
  pricing: ['brand'],
  seoTitle: ['seo', 'social', 'hero'],
  seoDescription: ['seo', 'social'],
  heroTitle: ['hero'],
  heroSubtitle: ['hero', 'brand'],
  heroImage: ['hero'],
  shareImage: ['social'],
}

const FIELD_TO_LIVE_HL = {
  heroTitle: { fieldKey: 'home.heroTitle', sectionId: 'hero', label: 'Tiêu đề Hero (H1)' },
  heroSubtitle: { fieldKey: 'home.heroSubtitle', sectionId: 'hero', label: 'Mô tả phụ Hero' },
  heroImage: { fieldKey: 'hero', sectionId: 'hero', label: 'Ảnh nền Hero' },
}

function isCardFocused(cardKey) {
  if (!props.activeField) return false
  return (FIELD_TO_CARDS[props.activeField] || []).includes(cardKey)
}

function tabMatchesFocus(tabId) {
  if (!props.activeField || tabId === 'all' || tabId === 'live') return false
  const cards = FIELD_TO_CARDS[props.activeField] || []
  if (tabId === 'hero') return cards.includes('hero') || cards.includes('brand')
  if (tabId === 'seo') return cards.includes('seo')
  if (tabId === 'social') return cards.includes('social')
  return false
}

function onImgError(e, fallbackUrl) {
  const img = e?.target
  if (!img || img.dataset.fbApplied) return
  img.dataset.fbApplied = '1'
  img.src = fallbackUrl
}

function scrollCardIntoView(field) {
  if (!field || previewTab.value !== 'all') return
  const primaryCard = (FIELD_TO_CARDS[field] || [])[0]
  const refMap = {
    hero: secHeroRef,
    seo: secSeoRef,
    social: secSocialRef,
    brand: secBrandRef,
  }
  const el = refMap[primaryCard]?.value
  const container = scrollBodyRef.value
  if (!el || !container) return
  const elTop = el.offsetTop - container.offsetTop
  const viewTop = container.scrollTop
  const viewBottom = viewTop + container.clientHeight
  if (elTop < viewTop + 8 || elTop + el.offsetHeight > viewBottom - 8) {
    container.scrollTo({ top: Math.max(0, elTop - 12), behavior: 'smooth' })
  }
}

watch(
  () => props.activeField,
  (field) => {
    if (!field || suppressNextScroll) return
    if (previewTab.value === 'live') {
      const hl = FIELD_TO_LIVE_HL[field]
      if (hl) livePreviewRef.value?.highlightField(hl)
      else livePreviewRef.value?.clearHighlight()
      return
    }
    nextTick(() => scrollCardIntoView(field))
  },
)
</script>

<style scoped>
.brand-preview-shell {
  position: sticky;
  top: 76px;
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - 96px);
  background: var(--bg-cream);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-md);
}

.brand-preview-shell.is-live-mode {
  height: calc(100vh - 96px);
  min-height: 620px;
}

.bp-header {
  background: var(--navy-deep);
  color: var(--ink-on-dark);
  padding: 11px 13px 10px;
  border-bottom: 1px solid rgba(212, 176, 130, 0.28);
  flex-shrink: 0;
  display: grid;
  gap: 9px;
}

.bp-header__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.bp-title-group {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 0.84rem;
}

.bp-live-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #22c55e;
  box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.24);
  flex-shrink: 0;
}

.bp-sync-tag {
  font-size: 0.67rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--bronze-bright);
  background: rgba(184, 142, 92, 0.18);
  border: 1px solid rgba(212, 176, 130, 0.32);
  padding: 2px 7px;
  border-radius: 999px;
}

.bp-theme-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.69rem;
  color: rgba(244, 240, 232, 0.8);
  background: rgba(255, 255, 255, 0.07);
  padding: 3px 8px;
  border-radius: 999px;
}

.bp-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.bp-tab {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 9px;
  border-radius: 6px;
  border: 1px solid rgba(244, 240, 232, 0.15);
  background: rgba(255, 255, 255, 0.05);
  color: rgba(244, 240, 232, 0.78);
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.18s, border-color 0.18s, color 0.18s;
}

.bp-tab:hover {
  background: rgba(212, 176, 130, 0.15);
  color: #fff;
}

.bp-tab.is-active {
  background: var(--bronze);
  border-color: var(--bronze-light);
  color: #fff;
}

.bp-tab.has-focus-hint::after {
  content: '';
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--bronze-bright);
  margin-left: 2px;
}

.bp-click-guide {
  margin: 0;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.69rem;
  color: rgba(244, 240, 232, 0.68);
}

.bp-click-guide svg {
  color: var(--bronze-bright);
  flex-shrink: 0;
}

/* Interactive Click-to-Jump Cues */
.bp-click,
.bp-click-dark,
.bp-click-media,
.bp-click-bg {
  cursor: pointer;
  transition: outline-color 0.16s ease, background-color 0.16s ease, box-shadow 0.16s ease;
}

.bp-click:hover {
  outline: 1.5px dashed rgba(184, 142, 92, 0.85);
  outline-offset: 2px;
  background-color: rgba(184, 142, 92, 0.1);
  border-radius: 4px;
}

.bp-click-dark:hover {
  outline: 1.5px dashed rgba(229, 201, 159, 0.88);
  outline-offset: 2px;
  background-color: rgba(212, 176, 130, 0.16);
  border-radius: 5px;
}

.bp-click-media:hover {
  box-shadow: inset 0 0 0 3px rgba(229, 201, 159, 0.9);
}

.bp-click-bg:hover {
  box-shadow: inset 0 0 0 2px rgba(229, 201, 159, 0.55);
}

.bp-mini-logo {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  padding: 2px 4px;
  margin-left: -4px;
  border-radius: 5px;
}

.bp-live-wrap {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.bp-live-wrap :deep(.preview-shell:not(.is-fullscreen)) {
  position: static;
  height: 100%;
  min-height: 520px;
  border: 0;
  border-radius: 0;
  box-shadow: none;
}

.bp-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 14px;
  display: grid;
  gap: 14px;
  align-content: start;
}

/* Preview Card Shell */
.bp-card {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 13px;
  transition: border-color 0.22s ease, box-shadow 0.22s ease;
}

.bp-card.is-focused {
  border-color: var(--bronze);
  box-shadow: 0 0 0 2px rgba(184, 142, 92, 0.22);
}

.bp-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 11px;
}

.bp-card__title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--navy);
}

.bp-card__title svg {
  color: var(--bronze);
}

.bp-seg {
  display: inline-flex;
  background: var(--bg-cream-alt);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 2px;
  gap: 2px;
}

.bp-seg button {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: 0;
  background: transparent;
  color: var(--ink-muted);
  font-size: 0.69rem;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 4px;
  cursor: pointer;
}

.bp-seg button.is-active {
  background: var(--navy);
  color: #fff;
}

/* Focus Highlight Helpers */
.is-field-hl {
  background: rgba(184, 142, 92, 0.16);
  border-radius: 4px;
  box-shadow: 0 0 0 2px rgba(184, 142, 92, 0.34);
  transition: box-shadow 0.2s, background 0.2s;
}

.is-field-hl-dark {
  background: rgba(212, 176, 130, 0.18);
  border-radius: 5px;
  box-shadow: 0 0 0 2px rgba(212, 176, 130, 0.55);
  transition: box-shadow 0.2s, background 0.2s;
}

.is-field-hl-ring {
  box-shadow: inset 0 0 0 3px var(--bronze-bright);
}

/* 1. Browser + Hero Mockup */
.bp-browser {
  border: 1px solid var(--border-strong);
  border-radius: 10px;
  overflow: hidden;
  background: #fff;
  margin: 0 auto;
  width: 100%;
  transition: max-width 0.24s ease;
}

.bp-browser.is-mobile {
  max-width: 312px;
  border-width: 4px;
  border-color: #142030;
  border-radius: 20px;
}

.bp-browser__tabs {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  padding: 6px 8px 0;
  background: #e3e6eb;
}

.bp-win-dots {
  display: inline-flex;
  gap: 4px;
  padding-bottom: 7px;
  flex-shrink: 0;
}

.bp-win-dots i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #b8bec8;
}

.bp-win-dots i:first-child {
  background: #ef6c5d;
}

.bp-win-dots i:nth-child(2) {
  background: #f5bf4f;
}

.bp-win-dots i:nth-child(3) {
  background: #61c554;
}

.bp-browser__tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  max-width: 82%;
  padding: 5px 10px;
  background: #fff;
  border-radius: 7px 7px 0 0;
  font-size: 0.69rem;
  font-weight: 600;
  color: #1e242c;
}

.bp-browser__tab span {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bp-favicon {
  width: 13px;
  height: 13px;
  flex-shrink: 0;
  object-fit: contain;
}

.bp-browser__addr {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  background: #f6f7f9;
  border-bottom: 1px solid #e2e5ea;
  font-size: 0.69rem;
  color: #4b5563;
}

.bp-lock-ic {
  color: #16a34a;
  flex-shrink: 0;
}

.bp-addr-text {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #1f2937;
}

.bp-addr-hint {
  margin-left: auto;
  font-size: 0.63rem;
  color: #6b7280;
  background: #e5e7eb;
  padding: 1px 6px;
  border-radius: 999px;
  white-space: nowrap;
}

.bp-hero-stage {
  position: relative;
  min-height: 248px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: var(--band-deep, #0d1622);
  color: var(--ink-on-dark, #f4f0e8);
  font-family: var(--font-sans);
  overflow: hidden;
}

.bp-browser.is-mobile .bp-hero-stage {
  min-height: 288px;
}

.bp-hero-bg {
  position: absolute;
  inset: 0;
  z-index: 0;
}

.bp-hero-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.bp-hero-scrim {
  position: absolute;
  inset: 0;
  background: var(
    --hero-scrim,
    linear-gradient(104deg, rgba(10, 17, 27, 0.94) 0%, rgba(14, 23, 36, 0.84) 50%, rgba(16, 26, 40, 0.54) 100%)
  );
}

.bp-mini-header {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  background: var(--header-top-grad, linear-gradient(180deg, rgba(13, 22, 34, 0.7) 0%, transparent 100%));
  border-bottom: 1px solid rgba(212, 176, 130, 0.14);
}

.bp-mini-nav {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 0.61rem;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  font-weight: 600;
  color: rgba(244, 240, 232, 0.78);
}

.bp-mini-nav .is-curr {
  color: var(--bronze-bright, #e5c99f);
}

.bp-mini-cta {
  padding: 4px 9px;
  border-radius: 5px;
  background: var(--bronze-grad, linear-gradient(135deg, #d8b588 0%, #b48857 100%));
  color: #fff;
  font-size: 0.62rem;
  font-weight: 700;
  white-space: nowrap;
}

.bp-hero-content {
  position: relative;
  z-index: 2;
  padding: 18px 16px 14px;
  max-width: 92%;
}

.bp-hero-eyebrow {
  display: block;
  font-size: 0.56rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--bronze-bright, #e5c99f);
  margin-bottom: 6px;
}

.bp-hero-title {
  margin: 0 0 8px;
  font-family: var(--font-display);
  font-size: 1.18rem;
  font-weight: 500;
  line-height: 1.22;
  color: var(--ink-on-dark, #f4f0e8);
  padding: 2px 4px;
  margin-left: -4px;
}

.bp-browser.is-mobile .bp-hero-title {
  font-size: 1.02rem;
}

.bp-hero-sub {
  margin: 0 0 12px;
  font-size: 0.72rem;
  line-height: 1.55;
  color: var(--ink-on-dark-muted, #c8c0b4);
  padding: 2px 4px;
  margin-left: -4px;
}

.bp-hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.bp-hero-btn {
  display: inline-flex;
  align-items: center;
  padding: 6px 11px;
  border-radius: 6px;
  font-size: 0.67rem;
  font-weight: 600;
}

.bp-hero-btn--primary {
  background: var(--bronze-grad, linear-gradient(135deg, #d8b588 0%, #b48857 100%));
  color: #fff;
}

.bp-hero-btn--ghost {
  border: 1px solid rgba(244, 240, 232, 0.34);
  color: var(--ink-on-dark, #f4f0e8);
  background: rgba(13, 22, 34, 0.25);
}

.bp-hero-foot-meta {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  background: rgba(10, 16, 25, 0.76);
  border-top: 1px solid rgba(212, 176, 130, 0.16);
  font-size: 0.66rem;
}

.bp-meta-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 0.65rem;
  font-weight: 600;
  background: rgba(34, 197, 94, 0.16);
  color: #86efac;
  white-space: nowrap;
}

.bp-meta-chip.is-default {
  background: rgba(212, 176, 130, 0.18);
  color: #f3d7ad;
}

.bp-meta-alt {
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: rgba(244, 240, 232, 0.66);
}

/* 2. Google SERP Preview */
.bp-serp-controls {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.bp-serp-box {
  background: #fff;
  border: 1px solid #dfe1e5;
  border-radius: 8px;
  padding: 13px 14px;
  font-family: Arial, -apple-system, BlinkMacSystemFont, sans-serif;
  transition: max-width 0.22s ease, background 0.2s ease, border-color 0.2s ease;
}

.bp-serp-box.is-theme-dark {
  background: #202124;
  border-color: #3c4043;
}

.bp-serp-box.is-theme-dark .bp-serp-ico {
  background: #ffffff;
  border-color: rgba(255, 255, 255, 0.25);
}

.bp-serp-box.is-theme-dark .bp-serp-site-meta strong {
  color: #dadce0;
}

.bp-serp-box.is-theme-dark .bp-serp-site-meta span {
  color: #bdc1c6;
}

.bp-serp-box.is-theme-dark .bp-serp-title {
  color: #c58af9;
}

.bp-serp-box.is-theme-dark .bp-serp-desc {
  color: #bdc1c6;
}

.bp-serp-box.is-mobile {
  max-width: 344px;
  margin: 0 auto;
}

.bp-serp-site {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 6px;
}

.bp-serp-ico {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #f1f3f4;
  border: 1px solid #e2e5e9;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  overflow: hidden;
}

.bp-serp-ico img {
  width: 16px;
  height: 16px;
  object-fit: contain;
}

.bp-serp-site-meta {
  min-width: 0;
  display: grid;
  gap: 1px;
}

.bp-serp-site-meta strong {
  font-size: 0.78rem;
  font-weight: 500;
  color: #202124;
  line-height: 1.25;
}

.bp-serp-site-meta span {
  font-size: 0.7rem;
  color: #4d5156;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bp-serp-title {
  font-size: 1.02rem;
  color: #1a0dab;
  line-height: 1.32;
  margin-bottom: 4px;
  font-weight: 400;
}

.bp-serp-box.is-mobile .bp-serp-title {
  font-size: 0.96rem;
}

.bp-serp-desc {
  font-size: 0.79rem;
  color: #4d5156;
  line-height: 1.48;
}

.bp-seo-meters {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 10px;
}

.bp-meter {
  padding: 8px 10px;
  background: var(--bg-cream);
  border: 1px solid var(--border);
  border-radius: 6px;
}

.bp-meter__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-size: 0.7rem;
  margin-bottom: 5px;
  color: var(--ink-muted);
}

.bp-meter__top strong.tone-ok {
  color: #1c6239;
}

.bp-meter__top strong.tone-warn {
  color: #9e6514;
}

.bp-meter__top strong.tone-bad {
  color: #9f2d2d;
}

.bp-meter__bar {
  height: 5px;
  border-radius: 999px;
  background: var(--bg-greige-soft);
  overflow: hidden;
}

.bp-meter__bar i {
  display: block;
  height: 100%;
  border-radius: 999px;
  transition: width 0.2s ease;
}

.bp-meter__bar i.tone-ok {
  background: #1c6239;
}

.bp-meter__bar i.tone-warn {
  background: #d08b24;
}

.bp-meter__bar i.tone-bad {
  background: #b53838;
}

/* 3. Social OG Cards */
.bp-og-media {
  position: relative;
  width: 100%;
  aspect-ratio: 1200 / 630;
  background: #0d1622;
  overflow: hidden;
}

.bp-og-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.bp-og-ratio {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(13, 22, 34, 0.78);
  color: #f4f0e8;
  font-size: 0.63rem;
  font-weight: 600;
  border: 1px solid rgba(255, 255, 255, 0.16);
}

/* Facebook Card */
.bp-fb-card {
  border: 1px solid #dadde1;
  border-radius: 8px;
  overflow: hidden;
  background: #f2f3f5;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
}

.bp-fb-body {
  padding: 10px 12px 11px;
  display: grid;
  gap: 3px;
}

.bp-fb-domain {
  font-size: 0.67rem;
  color: #65676b;
  letter-spacing: 0.03em;
}

.bp-fb-title {
  font-size: 0.88rem;
  font-weight: 600;
  color: #050505;
  line-height: 1.32;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.bp-fb-desc {
  margin: 0;
  font-size: 0.76rem;
  color: #65676b;
  line-height: 1.38;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Zalo Bubble */
.bp-zalo-stage {
  background: linear-gradient(180deg, #dbe9f8 0%, #eaf2fb 100%);
  border: 1px solid #c9dcf1;
  border-radius: 10px;
  padding: 14px;
  display: flex;
  justify-content: flex-end;
}

.bp-zalo-bubble {
  width: 100%;
  max-width: 318px;
  background: #e5f2ff;
  border: 1px solid #bfdafa;
  border-radius: 12px 12px 4px 12px;
  padding: 9px 10px 7px;
  box-shadow: 0 3px 10px rgba(0, 62, 138, 0.08);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.bp-zalo-link-text {
  font-size: 0.76rem;
  color: #0068ff;
  text-decoration: underline;
  word-break: break-all;
  margin-bottom: 7px;
}

.bp-zalo-card {
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid rgba(0, 104, 255, 0.12);
}

.bp-zalo-card__body {
  padding: 8px 10px;
  display: grid;
  gap: 3px;
}

.bp-zalo-card__body strong {
  font-size: 0.79rem;
  color: #111827;
  line-height: 1.32;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.bp-zalo-card__body p {
  margin: 0;
  font-size: 0.71rem;
  color: #5b6472;
  line-height: 1.36;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.bp-zalo-card__body span {
  font-size: 0.66rem;
  color: #0068ff;
  font-weight: 600;
}

.bp-zalo-time {
  display: block;
  text-align: right;
  font-size: 0.63rem;
  color: #6b7d93;
  margin-top: 5px;
}

/* X / Twitter Card */
.bp-x-card {
  display: grid;
  gap: 5px;
}

.bp-og-media--x {
  border-radius: 12px;
  border: 1px solid #cfd9de;
}

.bp-x-badge {
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 10px;
  padding: 4px 8px;
  border-radius: 5px;
  background: rgba(15, 20, 25, 0.8);
  color: #fff;
  font-size: 0.74rem;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bp-x-domain {
  font-size: 0.72rem;
  color: #536471;
  padding-left: 2px;
}

.bp-social-foot {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 9px;
  padding: 6px 9px;
  background: var(--bg-cream);
  border: 1px solid var(--border);
  border-radius: 6px;
  font-size: 0.68rem;
}

.bp-social-foot .bp-meta-chip {
  background: rgba(28, 98, 57, 0.12);
  color: #1c6239;
}

.bp-social-foot .bp-meta-chip.is-default {
  background: rgba(184, 142, 92, 0.16);
  color: var(--taupe-dark);
}

.bp-social-foot .bp-meta-alt {
  color: var(--ink-subtle);
}

/* 4. Brand Touchpoints & Pricing Pill */
.bp-touchpoints {
  display: grid;
  gap: 10px;
  font-family: var(--font-sans);
}

.bp-pricing-preview {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 11px 13px;
  background: var(--bg-cream, #f4f0e8);
  border: 1px solid var(--border-bronze, rgba(184, 142, 92, 0.38));
  border-radius: 8px;
}

.bp-pricing-preview__meta {
  display: grid;
  gap: 2px;
}

.bp-mini-kicker {
  font-size: 0.59rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--taupe, #73573d);
}

.bp-pricing-label {
  font-size: 0.76rem;
  color: var(--ink-muted, #5a544c);
}

.bp-pricing-value {
  font-family: var(--font-display);
  font-size: 1.02rem;
  color: var(--navy, #142030);
}

.bp-logo-pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.bp-logo-swatch {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 12px 10px;
  border-radius: 8px;
  border: 1px solid var(--border);
  text-align: center;
}

.bp-logo-swatch span {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  padding: 1px 5px;
}

.bp-logo-swatch small {
  font-size: 0.63rem;
  opacity: 0.72;
}

.bp-logo-swatch--dark {
  background: var(--band-deep, #0d1622);
  color: var(--bronze-bright, #e5c99f);
}

.bp-logo-swatch--light {
  background: #f4f0e8;
  color: #142030;
}

.bp-footer-strip {
  background: linear-gradient(180deg, var(--band-dark, #142030) 0%, var(--band-deep, #0d1622) 100%);
  color: var(--ink-on-dark-muted, #c8c0b4);
  border-radius: 8px;
  padding: 12px 13px;
  border: 1px solid var(--border-bronze, rgba(184, 142, 92, 0.35));
}

.bp-footer-strip__top {
  display: grid;
  gap: 7px;
  padding-bottom: 9px;
  border-bottom: 1px solid rgba(212, 176, 130, 0.18);
}

.bp-footer-strip__top p {
  margin: 0;
  font-size: 0.72rem;
  line-height: 1.5;
  padding: 2px 4px;
  margin-left: -4px;
}

.bp-footer-strip__copy {
  padding-top: 8px;
  font-size: 0.7rem;
  color: rgba(244, 240, 232, 0.76);
}

@media (max-width: 1279px) {
  .brand-preview-shell {
    position: static;
    max-height: none;
  }
  .brand-preview-shell.is-live-mode {
    height: 640px;
  }
}

@media (max-width: 560px) {
  .bp-seo-meters,
  .bp-logo-pair {
    grid-template-columns: 1fr;
  }
}
</style>
