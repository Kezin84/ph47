<template>
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <RouterLink to="/">
            <BrandLogo :light="true" :height="46" />
          </RouterLink>
          <p class="footer-tagline">
            {{ store.settings.tagline }} — Kiến tạo không gian sống chuẩn mực tỷ lệ, sắc độ xám – đà – kem tinh tế và nội thất may đo bền vững.
          </p>
          <ul class="footer-nap">
            <li><MapPin :size="15" /> <span>{{ store.settings.address }}</span></li>
            <li>
              <Phone :size="15" />
              <a :href="`tel:${store.settings.hotlineRaw || '0702777857'}`">{{ store.settings.hotline }}</a>
            </li>
            <li>
              <Mail :size="15" />
              <a :href="`mailto:${store.settings.email}`">{{ store.settings.email }}</a>
            </li>
            <li><Clock :size="15" /> <span>{{ store.settings.workingHours }}</span></li>
            <li v-if="store.settings.mapLink">
              <ExternalLink :size="15" />
              <a :href="store.settings.mapLink" target="_blank" rel="noopener noreferrer">Xem bản đồ Google Maps</a>
            </li>
          </ul>
          <div v-if="socialLinks.length" class="footer-socials">
            <a
              v-for="(item, idx) in socialLinks"
              :key="item.id || idx"
              :href="item.url"
              target="_blank"
              rel="noopener noreferrer"
              class="footer-social-pill"
              :title="item.label"
            >
              {{ item.label }}
            </a>
          </div>
        </div>

        <div>
          <h3 class="footer-heading">Dự án &amp; Dịch vụ</h3>
          <ul class="footer-links">
            <li><RouterLink to="/du-an">Tất cả dự án</RouterLink></li>
            <li v-for="cat in store.projectCategories" :key="cat.id">
              <RouterLink :to="`/du-an/danh-muc/${cat.slug}`">{{ cat.name }}</RouterLink>
            </li>
          </ul>
        </div>

        <div>
          <h3 class="footer-heading">Sản phẩm May đo</h3>
          <ul class="footer-links">
            <li><RouterLink to="/san-pham">Danh mục sản phẩm</RouterLink></li>
            <li v-for="cat in store.productCategories" :key="cat.id">
              <RouterLink :to="`/san-pham/danh-muc/${cat.slug}`">{{ cat.name }}</RouterLink>
            </li>
          </ul>
        </div>

        <div>
          <h3 class="footer-heading">Cẩm nang &amp; Thông tin</h3>
          <ul class="footer-links">
            <li><RouterLink to="/blog">Blog Kiến trúc &amp; Nội thất</RouterLink></li>
            <li v-for="cat in store.blogCategories" :key="cat.ID">
              <RouterLink :to="`/blog/danh-muc/${cat.Slug}`">{{ cat.Name }}</RouterLink>
            </li>
            <li><RouterLink to="/gioi-thieu">Về PH_47 DESIGN</RouterLink></li>
            <li><RouterLink to="/lien-he">Liên hệ &amp; Đặt lịch tư vấn</RouterLink></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <p>© {{ year }} {{ store.settings.brandName }}. Thiết kế &amp; Thi công Kiến trúc – Nội thất.</p>
        <div class="footer-meta-links">
          <a href="/sitemap_index.xml" target="_blank" rel="noopener">Sitemap</a>
          <span>·</span>
          <a href="/llms.txt" target="_blank" rel="noopener">LLMs.txt</a>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { MapPin, Phone, Mail, Clock, ExternalLink } from 'lucide-vue-next'
import BrandLogo from './BrandLogo.vue'
import { useSiteStore } from '../services/cmsService.js'
import { getActiveSocialLinks } from '../../shared/siteDefaults.js'

const store = useSiteStore()
const socialLinks = computed(() => getActiveSocialLinks(store.settings))
const year = new Date().getFullYear()
</script>

<style scoped>
.site-footer {
  position: relative;
  z-index: 2;
  background: radial-gradient(circle at 12% 0%, rgba(184, 142, 92, 0.12) 0%, transparent 42%),
    linear-gradient(180deg, var(--navy) 0%, var(--navy-deep) 100%);
  color: var(--ink-on-dark-muted);
  padding: 84px 0 36px;
  border-top: 1px solid rgba(212, 176, 130, 0.45);
}

.footer-grid {
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr 1fr;
  gap: 40px;
  padding-bottom: 48px;
  border-bottom: 1px solid var(--border-dark);
}

.footer-tagline {
  margin: 18px 0 22px;
  font-size: 0.9rem;
  line-height: 1.7;
  max-width: 340px;
}

.footer-nap {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 10px;
  font-size: 0.86rem;
}

.footer-nap li {
  display: flex;
  align-items: flex-start;
  gap: 9px;
}

.footer-nap svg {
  flex-shrink: 0;
  margin-top: 3px;
  color: var(--bronze-light);
}

.footer-socials {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 18px;
}

.footer-social-pill {
  padding: 5px 11px;
  font-size: 0.76rem;
  border: 1px solid rgba(245, 242, 236, 0.22);
  border-radius: 999px;
  color: var(--ink-on-dark);
  transition: all 0.2s;
}

.footer-social-pill:hover {
  border-color: var(--bronze-light);
  color: var(--bronze-light);
}

.footer-heading {
  font-family: var(--font-sans);
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--bronze-light);
  margin: 0 0 18px;
}

.footer-links {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 10px;
  font-size: 0.88rem;
}

.footer-links a {
  transition: color 0.2s;
}

.footer-links a:hover {
  color: var(--ink-on-dark);
}

.footer-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding-top: 26px;
  font-size: 0.82rem;
}

.footer-bottom p {
  margin: 0;
}

.footer-meta-links {
  display: flex;
  align-items: center;
  gap: 10px;
}

.footer-meta-links a:hover {
  color: var(--bronze-light);
}

@media (max-width: 960px) {
  .footer-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .footer-grid {
    grid-template-columns: 1fr;
    gap: 28px;
  }
}
</style>
