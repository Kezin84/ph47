import { createRouter, createWebHistory } from 'vue-router'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../firebase.js'

const HomeView = () => import('../views/HomeView.vue')
const ProjectsView = () => import('../views/ProjectsView.vue')
const ProjectDetailView = () => import('../views/ProjectDetailView.vue')
const ProductsView = () => import('../views/ProductsView.vue')
const ProductDetailView = () => import('../views/ProductDetailView.vue')
const BlogListView = () => import('../views/BlogListView.vue')
const BlogDetailView = () => import('../views/BlogDetailView.vue')
const AboutView = () => import('../views/AboutView.vue')
const ContactView = () => import('../views/ContactView.vue')
const AdminLoginView = () => import('../views/AdminLoginView.vue')
const AdminView = () => import('../views/AdminView.vue')

let authReadyPromise = null
function waitForAuth() {
  if (!authReadyPromise) {
    authReadyPromise = new Promise((resolve) => {
      const unsub = onAuthStateChanged(auth, (user) => {
        unsub()
        resolve(user)
      })
    })
  }
  return authReadyPromise
}

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, behavior: 'smooth', top: 96 }
    return { top: 0 }
  },
  routes: [
    { path: '/', name: 'home', component: HomeView },

    // Projects Silo
    { path: '/du-an', name: 'projects', component: ProjectsView },
    { path: '/du-an/danh-muc/:categorySlug', name: 'projects-category', component: ProjectsView },
    { path: '/du-an/:slug', name: 'project-detail', component: ProjectDetailView },

    // Products Silo
    { path: '/san-pham', name: 'products', component: ProductsView },
    { path: '/san-pham/danh-muc/:categorySlug', name: 'products-category', component: ProductsView },
    { path: '/san-pham/:slug', name: 'product-detail', component: ProductDetailView },

    // Blog Silo (Exact 3 routes per seo-geo-master)
    { path: '/blog', name: 'blog', component: BlogListView },
    { path: '/blog/danh-muc/:categorySlug', name: 'blog-category', component: BlogListView },
    { path: '/blog/:slug', name: 'blog-detail', component: BlogDetailView },

    // Entity / Contact pages
    { path: '/gioi-thieu', name: 'about', component: AboutView },
    { path: '/lien-he', name: 'contact', component: ContactView },

    // Admin (noindex, robots blocked)
    { path: '/login', name: 'login', component: AdminLoginView, meta: { hideChrome: true } },
    {
      path: '/admin',
      name: 'admin',
      component: AdminView,
      meta: { requiresAuth: true, hideChrome: true },
    },
    {
      path: '/admin/:tab',
      name: 'admin-tab',
      component: AdminView,
      meta: { requiresAuth: true, hideChrome: true },
    },

    // Clean fallback
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach(async (to) => {
  if (to.meta.requiresAuth) {
    const user = auth.currentUser || (await waitForAuth())
    if (!user) {
      return { name: 'login', query: { redirect: to.fullPath } }
    }
  }
  return true
})

export default router
