import { createRouter, createWebHistory } from 'vue-router'
// Eager-load the 6 main header tab views (~12KB gzip combined) so switching tabs is instant with 0ms stutter
import HomeView from '../views/HomeView.vue'
import ProjectsView from '../views/ProjectsView.vue'
import ProductsView from '../views/ProductsView.vue'
import BlogListView from '../views/BlogListView.vue'
import AboutView from '../views/AboutView.vue'
import ContactView from '../views/ContactView.vue'

// Keep detail views & Admin lazy-loaded
const ProjectDetailView = () => import('../views/ProjectDetailView.vue')
const ProductDetailView = () => import('../views/ProductDetailView.vue')
const BlogDetailView = () => import('../views/BlogDetailView.vue')
const AdminView = () => import('../views/AdminView.vue')

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, behavior: 'smooth', top: 96 }
    return { top: 0, left: 0 }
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

export default router
