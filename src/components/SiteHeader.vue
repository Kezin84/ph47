<template>
  <header class="site-header" :class="{ 'is-transparent': isHeroTransparent, 'is-scrolled': isScrolled }">
    <div class="container header-inner">
      <RouterLink to="/" class="header-logo" aria-label="PH_47 DESIGN Trang chủ" @click="menuOpen = false">
        <BrandLogo :light="isHeroTransparent" :height="42" />
      </RouterLink>

      <nav class="header-nav" aria-label="Điều hướng chính">
        <RouterLink to="/" exact-active-class="is-active">Trang chủ</RouterLink>
        <RouterLink to="/du-an" active-class="is-active">Dự án</RouterLink>
        <RouterLink to="/san-pham" active-class="is-active">Sản phẩm</RouterLink>
        <RouterLink to="/blog" active-class="is-active">Blog</RouterLink>
        <RouterLink to="/gioi-thieu" active-class="is-active">Giới thiệu</RouterLink>
        <RouterLink to="/lien-he" active-class="is-active">Liên hệ</RouterLink>
      </nav>

      <div class="header-actions">
        <a :href="`tel:${store.settings.hotlineRaw || '0702777857'}`" class="header-phone">
          <Phone :size="15" />
          <span>{{ store.settings.hotline }}</span>
        </a>
        <button
          type="button"
          class="btn btn--sm"
          :class="isHeroTransparent ? 'btn--bronze' : 'btn--primary'"
          @click="openConsultation('Tư vấn Thiết kế & Thi công Kiến trúc')"
        >
          Nhận tư vấn
        </button>
        <button
          type="button"
          class="header-burger"
          :aria-label="menuOpen ? 'Đóng menu' : 'Mở menu'"
          @click="menuOpen = !menuOpen"
        >
          <X v-if="menuOpen" :size="22" />
          <Menu v-else :size="22" />
        </button>
      </div>
    </div>

    <transition name="fade">
      <div v-if="menuOpen" class="mobile-drawer">
        <div class="container mobile-drawer__inner">
          <RouterLink to="/" @click="menuOpen = false">Trang chủ</RouterLink>
          <RouterLink to="/du-an" @click="menuOpen = false">Dự án kiến trúc</RouterLink>
          <RouterLink to="/san-pham" @click="menuOpen = false">Sản phẩm nội thất</RouterLink>
          <RouterLink to="/blog" @click="menuOpen = false">Blog &amp; Cẩm nang</RouterLink>
          <RouterLink to="/gioi-thieu" @click="menuOpen = false">Giới thiệu</RouterLink>
          <RouterLink to="/lien-he" @click="menuOpen = false">Liên hệ</RouterLink>
          <div class="mobile-drawer__cta">
            <a :href="`tel:${store.settings.hotlineRaw || '0702777857'}`" class="btn btn--outline" style="width: 100%">
              <Phone :size="16" /> Gọi {{ store.settings.hotline }}
            </a>
            <button
              type="button"
              class="btn btn--primary"
              style="width: 100%"
              @click="menuOpen = false; openConsultation('Tư vấn Kiến trúc & Nội thất')"
            >
              Đăng ký tư vấn ngay
            </button>
          </div>
        </div>
      </div>
    </transition>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { Phone, Menu, X } from 'lucide-vue-next'
import BrandLogo from './BrandLogo.vue'
import { useSiteStore, openConsultation } from '../services/cmsService.js'

const route = useRoute()
const store = useSiteStore()
const menuOpen = ref(false)
const scrollY = ref(0)

const isScrolled = computed(() => scrollY.value > 36)
const isHeroTransparent = computed(() => route.name === 'home' && !isScrolled.value && !menuOpen.value)

function onScroll() {
  scrollY.value = window.scrollY || 0
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})
onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
})
</script>

<style scoped>
.site-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 60;
  height: var(--header-h);
  background: rgba(244, 240, 232, 0.9);
  backdrop-filter: blur(18px) saturate(135%);
  border-bottom: 1px solid rgba(184, 142, 92, 0.24);
  transition: background 0.36s ease, border-color 0.36s ease, box-shadow 0.36s ease;
}

.site-header.is-transparent {
  background: linear-gradient(180deg, rgba(13, 22, 34, 0.72) 0%, rgba(13, 22, 34, 0) 100%);
  backdrop-filter: none;
  border-bottom-color: rgba(212, 176, 130, 0.14);
}

.site-header.is-scrolled {
  box-shadow: 0 12px 36px rgba(13, 22, 34, 0.08);
}

.header-inner {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.header-nav {
  display: flex;
  align-items: center;
  gap: 30px;
}

.header-nav a {
  position: relative;
  font-size: 0.76rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--navy);
  padding: 6px 0;
  transition: color 0.25s;
}

.site-header.is-transparent .header-nav a {
  color: var(--ink-on-dark);
}

.header-nav a::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 1.5px;
  background: var(--bronze);
  transform: scaleX(0);
  transform-origin: right;
  transition: transform 0.25s ease;
}

.header-nav a:hover::after,
.header-nav a.is-active::after {
  transform: scaleX(1);
  transform-origin: left;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 14px;
}

.header-phone {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--taupe);
}

.site-header.is-transparent .header-phone {
  color: var(--ink-on-dark);
}

.header-burger {
  display: none;
  background: transparent;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 7px;
  cursor: pointer;
  color: var(--navy);
}

.site-header.is-transparent .header-burger {
  color: var(--ink-on-dark);
  border-color: rgba(245, 242, 236, 0.3);
}

.mobile-drawer {
  position: fixed;
  top: var(--header-h);
  left: 0;
  right: 0;
  background: var(--bg-cream);
  border-bottom: 1px solid var(--border-strong);
  box-shadow: var(--shadow-lg);
  padding: 20px 0 28px;
}

.mobile-drawer__inner {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.mobile-drawer__inner > a {
  padding: 12px 4px;
  font-size: 1rem;
  font-weight: 500;
  color: var(--navy);
  border-bottom: 1px solid var(--border);
}

.mobile-drawer__cta {
  display: grid;
  gap: 10px;
  margin-top: 18px;
}

@media (max-width: 1024px) {
  .header-nav,
  .header-phone {
    display: none;
  }
  .header-burger {
    display: inline-flex;
  }
}
</style>
