import { createRouter, createWebHistory } from 'vue-router'
// Eager-load all public views (main tabs + detail views) so opening any tab or card
// renders immediately on Frame 0 with zero blank-screen chunk waterfall
import HomeView from '../views/HomeView.vue'
import ProjectsView from '../views/ProjectsView.vue'
import ProductsView from '../views/ProductsView.vue'
import BlogListView from '../views/BlogListView.vue'
import AboutView from '../views/AboutView.vue'
import ContactView from '../views/ContactView.vue'
import FengShuiView from '../views/FengShuiView.vue'
import ImageCompressView from '../views/ImageCompressView.vue'
import ProjectDetailView from '../views/ProjectDetailView.vue'
import ProductDetailView from '../views/ProductDetailView.vue'
import BlogDetailView from '../views/BlogDetailView.vue'

// Keep Admin lazy-loaded (heavy Firebase SDK & CMS editors)
const AdminView = () => import('../views/AdminView.vue')

const LANG_PREFIX = '/:lang(en|zh|ko|ja|de)'

function buildPublicRoutes(prefix = '', suffix = '') {
  const p = (path) => {
    if (!prefix) return path
    return path === '/' ? prefix : `${prefix}${path}`
  }
  const n = (name) => (suffix ? `${name}-${suffix}` : name)

  return [
    { path: p('/'), name: n('home'), component: HomeView, meta: { isHome: true, hasDarkHero: true } },

    // Projects Silo
    { path: p('/du-an'), name: n('projects'), component: ProjectsView, meta: { hasDarkHero: true } },
    { path: p('/du-an/danh-muc/:categorySlug'), name: n('projects-category'), component: ProjectsView, meta: { hasDarkHero: true } },
    { path: p('/du-an/:slug'), name: n('project-detail'), component: ProjectDetailView, meta: { hasDarkHero: true } },

    // Products Silo
    { path: p('/san-pham'), name: n('products'), component: ProductsView, meta: { hasDarkHero: true } },
    { path: p('/san-pham/danh-muc/:categorySlug'), name: n('products-category'), component: ProductsView, meta: { hasDarkHero: true } },
    { path: p('/san-pham/:slug'), name: n('product-detail'), component: ProductDetailView },

    // Blog Silo (Exact 3 routes per seo-geo-master)
    { path: p('/blog'), name: n('blog'), component: BlogListView, meta: { hasDarkHero: true } },
    { path: p('/blog/danh-muc/:categorySlug'), name: n('blog-category'), component: BlogListView, meta: { hasDarkHero: true } },
    { path: p('/blog/:slug'), name: n('blog-detail'), component: BlogDetailView, meta: { hasDarkHero: true } },

    // Entity / Feng Shui Silo (Hub + 3 SEO Purpose Spokes) / Contact pages
    { path: p('/gioi-thieu'), name: n('about'), component: AboutView, meta: { hasDarkHero: true } },
    { path: p('/phong-thuy'), name: n('feng-shui'), component: FengShuiView, meta: { hasDarkHero: true, fengShuiGroup: true } },
    {
      path: p('/phong-thuy/:purposeSlug(xay-nha-moi|sua-nha-cai-tao|noi-that-phong-thuy)'),
      name: n('feng-shui-purpose'),
      component: FengShuiView,
      meta: { hasDarkHero: true, fengShuiGroup: true },
    },
    { path: p('/nen-hinh'), name: n('image-compress'), component: ImageCompressView, meta: { hasDarkHero: true } },
    { path: p('/lien-he'), name: n('contact'), component: ContactView, meta: { hasDarkHero: true } },
  ]
}

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, behavior: 'smooth', top: 96 }
    if (to.meta?.hideChrome || (typeof window !== 'undefined' && window.__PH47_PREVIEW_MODE__)) {
      return { top: 0, left: 0 }
    }
    // Switching between Feng Shui purpose slugs keeps current scroll position & entered inputs seamlessly
    if (from?.meta?.fengShuiGroup && to?.meta?.fengShuiGroup) {
      return false
    }
    // Sync scroll reset with the 140ms page-veil fade-out so the leaving view never jumps
    if (from?.name && from.name !== to.name) {
      return new Promise((resolve) => {
        setTimeout(() => resolve({ top: 0, left: 0 }), 145)
      })
    }
    return { top: 0, left: 0 }
  },
  routes: [
    // Default Vietnamese routes (no prefix)
    ...buildPublicRoutes('', ''),

    // Localized routes: /en, /zh, /ko, /ja, /de
    ...buildPublicRoutes(LANG_PREFIX, 'lang'),

    // Chỉ đúng đường dẫn /admin mới vào khu vực Quản trị
    {
      path: '/admin',
      name: 'admin',
      component: AdminView,
      meta: { hideChrome: true },
    },
    {
      path: '/admin/:tab',
      name: 'admin-tab',
      component: AdminView,
      meta: { hideChrome: true },
    },

    // Mọi đường dẫn thường / không khớp đều về Trang chủ
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

import { trackMetaPageView } from '../utils/tracking.js'

// Single centralized GA4 + Meta Pixel SPA page_view tracking (skips /admin & /login)
router.afterEach((to) => {
  if (typeof window === 'undefined') return
  const p = String(to.path || '')
  if (p === '/admin' || p.startsWith('/admin/') || p === '/login' || to.meta?.hideChrome) return
  window.requestAnimationFrame(() => {
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'page_view', {
        page_title: document.title || 'PH47 DESIGN',
        page_location: window.location.href,
        page_path: to.fullPath || p,
      })
    }
    trackMetaPageView()
  })
})

export default router
