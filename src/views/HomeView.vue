<template>
  <div class="home-page">
    <!-- Continuous Scroll-Driven Three.js Architectural Layer behind all Cream sections -->
    <ThreeArchCanvas variant="ambient-light" />

    <template v-for="secId in orderedSections" :key="secId">
      <!-- 1. Editorial Dark Architectural Hero + Three.js 3D Spatial Wireframe -->
      <section v-if="secId === 'hero' && home.visible.hero !== false" data-section-id="hero" class="hero">
        <div class="hero__bg">
          <img
            :src="store.settings.heroImage || '/images/mau-nha-dep-villa-bien-hoa-01.webp'"
            :alt="store.settings.heroImageAlt || 'PH47 DESIGN'"
            :style="heroImgFrameStyle"
            loading="eager"
            fetchpriority="high"
          />
          <div class="hero__scrim"></div>
        </div>

        <ThreeArchCanvas v-if="home.hero3dEnabled !== false" variant="hero" />

        <div class="container hero__content">
          <span class="hero__eyebrow" data-cms-field="home.heroEyebrow" v-reveal="40">{{ home.heroEyebrow }}</span>
          <h1 class="hero__title" data-cms-field="home.heroTitle" v-reveal="120">{{ home.heroTitle }}</h1>
          <p class="hero__sub" data-cms-field="home.heroSubtitle" v-reveal="200">{{ home.heroSubtitle }}</p>

          <div class="hero__actions" v-reveal="280">
            <RouterLink :to="lp(home.heroPrimaryLink || '/du-an')" class="btn btn--bronze" data-cms-field="home.heroPrimaryBtn">
              {{ home.heroPrimaryBtn || t('ctaExploreProjects') }} <ArrowRight :size="16" />
            </RouterLink>
            <RouterLink
              v-if="home.heroSecondaryBtn"
              :to="lp(home.heroSecondaryLink || '/san-pham')"
              class="btn btn--outline-light"
              data-cms-field="home.heroSecondaryBtn"
            >
              {{ home.heroSecondaryBtn }}
            </RouterLink>
          </div>
        </div>

        <div class="hero__scroll-cue" aria-hidden="true">
          <span>{{ t('scrollExplore') }}</span>
          <i class="hero__scroll-line"></i>
        </div>
      </section>

      <!-- 2. Architectural Credibility Ledger Bar -->
      <section v-else-if="secId === 'metrics' && home.visible.metrics !== false && homeStats.length" data-section-id="metrics" class="metrics-bar">
        <div class="container metrics-grid" data-cms-field="home.stats">
          <div
            v-for="(item, idx) in homeStats"
            :key="idx"
            class="metric-item"
            :data-cms-field="`home.stats.${idx}`"
            v-reveal="idx * 80"
          >
            <strong class="metric-val">
              <CountUpValue :value="item.value" :delay="idx * 100" />
            </strong>
            <span class="metric-lbl">{{ item.label }}</span>
          </div>
        </div>
      </section>

      <!-- 2.15 Inline 3-Field Quick Lead Form (Direct on Home, no popup friction) -->
      <section v-else-if="secId === 'quickLead' && home.visible.quickLead !== false" data-section-id="quickLead" class="quick-lead-band">
        <div class="container" v-reveal="60">
          <InlineLeadForm
            variant="home"
            heading-tag="h2"
            :eyebrow="home.quickLeadEyebrow"
            :title="home.quickLeadTitle"
            :desc="home.quickLeadDesc"
            :button-text="home.quickLeadBtn || t('ctaConsult')"
            :project-types="homeQuickLeadTypes"
            source-type="inline_home"
          />
        </div>
      </section>

      <!-- 2.25 Dual Opposite Architectural Lookbook Showcase Reel -->
      <ArchitecturalReel
        v-else-if="secId === 'showcase' && home.visible.showcase !== false"
        :projects="publishedProjects"
        :products="publishedProducts"
        :eyebrow="home.showcaseEyebrow"
        :title="home.showcaseTitle"
        :projects-link-label="t('navProjects')"
        :products-link-label="t('navProducts')"
        :projects-badge="t('navProjects')"
        :products-badge="t('navProducts')"
      />

      <!-- 2.5 Quiet Luxury Editorial Atelier Manifesto + Subtle Dark 3D Wireframe -->
      <section v-else-if="secId === 'manifesto' && home.visible.manifesto !== false" data-section-id="manifesto" class="manifesto-band">
        <ThreeArchCanvas v-if="home.process3dEnabled !== false" variant="dark" />
        <div class="container manifesto-inner" v-reveal>
          <span class="manifesto-mark" data-cms-field="home.manifestoMark">{{ home.manifestoMark }}</span>
          <blockquote class="manifesto-quote" data-cms-field="home.manifestoQuote">
            <TypewriterText :text="home.manifestoQuote" :speed="18" />
          </blockquote>
          <span class="manifesto-rule" aria-hidden="true"></span>
        </div>
      </section>

      <!-- 3. Featured Architectural Projects -->
      <section v-else-if="secId === 'projects' && home.visible.projects !== false" data-section-id="projects" class="section home-sec-cream">
        <div class="container">
          <div class="section-head" v-reveal>
            <div>
              <span class="eyebrow" data-cms-field="home.projectsEyebrow">{{ home.projectsEyebrow }}</span>
              <h2 class="section-title" data-cms-field="home.projectsTitle">{{ home.projectsTitle }}</h2>
              <p class="section-desc" data-cms-field="home.projectsDesc">{{ home.projectsDesc }}</p>
            </div>
            <RouterLink :to="lp('/du-an')" class="btn btn--outline home-head-cta-desktop">
              {{ t('ctaAllProjects') }} <ArrowUpRight :size="16" />
            </RouterLink>
          </div>

          <CategoryFilterBar
            :items="homeProjectCatItems"
            :active-key="activeProjectCat"
            :searchable="false"
            v-reveal="60"
            @select="activeProjectCat = $event"
          />

          <div class="grid-2">
            <article
              v-for="(prj, idx) in displayedProjects"
              :key="prj.id"
              class="arch-card"
              v-reveal="(idx % 2) * 110"
            >
              <RouterLink
                :to="lp(`/du-an/${prj.slug}`)"
                target="_blank"
                rel="noopener noreferrer"
                class="arch-card__media"
              >
                <img
                  :src="toCardThumbUrl(prj.coverImage, 840)"
                  :alt="prj.coverAlt || field(prj, 'title')"
                  :style="buildImageFrameStyle(prj.coverFocal)"
                  loading="lazy"
                  decoding="async"
                />
                <span class="arch-card__badge">{{ prj.categoryName }}</span>
                <span
                  v-if="prj.deliveryStatus === 'built' || prj.deliveryStatus === 'concept'"
                  class="arch-card__status"
                  :class="prj.deliveryStatus === 'built' ? 'is-built' : 'is-concept'"
                >
                  {{ prj.deliveryStatus === 'built' ? 'Đã bàn giao' : 'Mẫu thiết kế' }}
                </span>
              </RouterLink>
              <div class="arch-card__body">
                <div class="arch-card__meta">
                  <span v-if="prj.style">{{ prj.style }}</span>
                  <span v-if="prj.area">· {{ prj.area }}</span>
                  <span v-if="prj.location">· {{ prj.location }}</span>
                </div>
                <h3 class="arch-card__title">
                  <RouterLink :to="lp(`/du-an/${prj.slug}`)" target="_blank" rel="noopener noreferrer">
                    {{ field(prj, 'title') }}
                  </RouterLink>
                </h3>
                <p class="arch-card__desc">{{ field(prj, 'summary') }}</p>
                <div class="arch-card__foot">
                  <span style="color: var(--ink-subtle)">{{ prj.scale || '' }}</span>
                  <RouterLink
                    :to="lp(`/du-an/${prj.slug}`)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn btn--ghost"
                  >
                    {{ t('ctaViewProject') }} <ArrowRight :size="14" />
                  </RouterLink>
                </div>
              </div>
            </article>
          </div>

          <div v-if="isMobileViewport && filteredProjects.length" class="home-mobile-actions">
            <button
              v-if="hiddenMobileProjectsCount > 0"
              type="button"
              class="btn btn--outline"
              @click="mobileProjectsExpanded = true"
            >
              {{ mobileMoreLabel }} (+{{ hiddenMobileProjectsCount }})
            </button>
            <RouterLink
              :to="activeProjectCat === 'all' ? lp('/du-an') : lp(`/du-an/danh-muc/${activeProjectCat}`)"
              class="btn btn--primary"
            >
              {{ t('ctaAllProjects') }} <ArrowUpRight :size="16" />
            </RouterLink>
          </div>
        </div>
      </section>

      <!-- 3.5 Client Testimonials, Verified Google Maps & Construction Field Reels -->
      <HomeTestimonialsSection
        v-else-if="secId === 'testimonials' && home.visible.testimonials !== false"
        :eyebrow="home.testimonialsEyebrow"
        :title="home.testimonialsTitle"
        :desc="home.testimonialsDesc"
        :google-badge-label="home.testimonialsGoogleBadge"
      />

      <!-- 4. Featured Bespoke Interior Products (Crisp Ivory Mist Surface — contrasts with Sandstone above & Dark Process below) -->
      <section v-else-if="secId === 'products' && home.visible.products !== false" data-section-id="products" class="section home-sec-mist">
        <div class="container">
          <div class="section-head" v-reveal>
            <div>
              <span class="eyebrow" data-cms-field="home.productsEyebrow">{{ home.productsEyebrow }}</span>
              <h2 class="section-title" data-cms-field="home.productsTitle">{{ home.productsTitle }}</h2>
              <p class="section-desc" data-cms-field="home.productsDesc">{{ home.productsDesc }}</p>
            </div>
            <RouterLink :to="lp('/san-pham')" class="btn btn--outline home-head-cta-desktop">
              {{ t('ctaAllProducts') }} <ArrowUpRight :size="16" />
            </RouterLink>
          </div>

          <div class="grid-3">
            <article
              v-for="(prd, idx) in displayedProducts"
              :key="prd.id"
              class="arch-card"
              v-reveal="(idx % 3) * 90"
            >
              <RouterLink
                :to="lp(`/san-pham/${prd.slug}`)"
                target="_blank"
                rel="noopener noreferrer"
                class="arch-card__media arch-card__media--square"
              >
                <img
                  :src="toCardThumbUrl(prd.coverImage, 720)"
                  :alt="prd.coverAlt || field(prd, 'name')"
                  :style="buildImageFrameStyle(prd.coverFocal)"
                  loading="lazy"
                  decoding="async"
                />
                <span class="arch-card__badge">{{ prd.categoryName }}</span>
              </RouterLink>
              <div class="arch-card__body">
                <div class="arch-card__meta">
                  <span v-if="prd.colorTone">{{ prd.colorTone }}</span>
                </div>
                <h3 class="arch-card__title">
                  <RouterLink :to="lp(`/san-pham/${prd.slug}`)" target="_blank" rel="noopener noreferrer">
                    {{ field(prd, 'name') }}
                  </RouterLink>
                </h3>
                <p class="arch-card__desc">{{ field(prd, 'summary') }}</p>
                <div class="arch-card__foot">
                  <span class="price-tag">{{ formatPriceVnd(prd.price, prd.priceText, lang) }}</span>
                  <RouterLink
                    :to="lp(`/san-pham/${prd.slug}`)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn btn--ghost"
                  >
                    {{ t('ctaDetail') }} <ArrowRight :size="14" />
                  </RouterLink>
                </div>
              </div>
            </article>
          </div>

          <div v-if="isMobileViewport && featuredProducts.length" class="home-mobile-actions">
            <button
              v-if="hiddenMobileProductsCount > 0"
              type="button"
              class="btn btn--outline"
              @click="mobileProductsExpanded = true"
            >
              {{ mobileMoreLabel }} (+{{ hiddenMobileProductsCount }})
            </button>
            <RouterLink :to="lp('/san-pham')" class="btn btn--primary">
              {{ t('ctaAllProducts') }} <ArrowUpRight :size="16" />
            </RouterLink>
          </div>
        </div>
      </section>

      <!-- 5. Dark Luxury Contrast Block: Architectural Process -->
      <section v-else-if="secId === 'process' && home.visible.process !== false" data-section-id="process" class="section section--dark process-section">
        <ThreeArchCanvas v-if="home.process3dEnabled !== false" variant="dark" />
        <div class="container process-inner">
          <div class="section-head" v-reveal>
            <div>
              <span class="eyebrow" data-cms-field="home.processEyebrow">{{ home.processEyebrow }}</span>
              <h2 class="section-title" data-cms-field="home.processTitle">{{ home.processTitle }}</h2>
              <p class="section-desc" data-cms-field="home.processDesc">{{ home.processDesc }}</p>
            </div>
            <button
              type="button"
              class="btn btn--bronze"
              data-cms-field="home.processCta"
              @click="openConsultation(home.processCta || t('ctaConsult'))"
            >
              {{ home.processCta || t('ctaConsult') }} <ArrowRight :size="16" />
            </button>
          </div>

          <div class="grid-4 process-grid">
            <div
              v-for="(step, idx) in homeProcessSteps"
              :key="step.num || idx"
              class="process-card card-trace card-trace--dark"
              :data-cms-field="`home.processSteps.${idx}`"
              v-reveal="idx * 90"
            >
              <span class="process-num">{{ step.num }}</span>
              <h3>{{ step.title }}</h3>
              <p>{{ step.desc }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- 5.25 Architect Team & Studio Personnel Profile (Cream — contrasts cleanly between Dark Process & Warm Mist Partners) -->
      <HomeTeamSection
        v-else-if="secId === 'team' && home.visible.team !== false"
        :eyebrow="home.teamEyebrow"
        :title="home.teamTitle"
        :desc="home.teamDesc"
      />

      <!-- 5.35 Material & Brand Partners Ecosystem (Dark Navy — contrasts cleanly between Cream Team & Sandstone Pricing) -->
      <PartnersSection
        v-else-if="secId === 'partners' && home.visible.partners !== false"
        :eyebrow="home.partnersEyebrow"
        :title="home.partnersTitle"
        :desc="home.partnersDesc"
        surface="dark"
        cms-prefix="home"
      />

      <!-- 5.5 Fully Admin-Customizable Design Fee Schedule & Quick Estimator -->
      <section
        v-else-if="secId === 'pricing' && home.visible.pricing !== false && pricingConfig.enabled !== false && localizedPackages.length"
        data-section-id="pricing"
        class="section home-sec-greige pricing-section"
      >
        <div class="container">
          <div class="section-head" v-reveal>
            <div>
              <span class="eyebrow" data-cms-field="home.pricingEyebrow">{{ home.pricingEyebrow }}</span>
              <h2 class="section-title" data-cms-field="home.pricingTitle">{{ home.pricingTitle }}</h2>
              <p class="section-desc" data-cms-field="home.pricingDesc">{{ home.pricingDesc }}</p>
            </div>
            <button
              type="button"
              class="btn btn--outline"
              @click="openConsultation(home.pricingTitle || t('ctaQuote'))"
            >
              {{ t('ctaQuote') }} <ArrowUpRight :size="16" />
            </button>
          </div>

          <!-- Specific Time-Limited Offer Banner (100% Admin-configurable) -->
          <div
            v-if="pricingConfig.promoEnabled !== false && pricingConfig.promoTitle"
            class="promo-offer-banner"
            data-cms-field="home.pricingPromo"
            v-reveal="60"
          >
            <div class="promo-offer-copy">
              <span v-if="pricingConfig.promoBadge" class="promo-offer-pill">
                <Sparkles :size="13" /> {{ pricingConfig.promoBadge }}
              </span>
              <strong>{{ pricingConfig.promoTitle }}</strong>
              <p v-if="pricingConfig.promoSub">{{ pricingConfig.promoSub }}</p>
            </div>
            <button
              type="button"
              class="btn btn--bronze"
              @click="openPromoConsult"
            >
              {{ pricingConfig.promoCta || 'Giữ suất ưu đãi' }} <ArrowRight :size="15" />
            </button>
          </div>

          <div :class="[pricingGridClass, 'pricing-grid']" data-cms-field="home.pricingPackages">
            <div
              v-for="(pkg, idx) in localizedPackages"
              :key="pkg.id"
              class="pricing-card card-trace"
              :class="{ 'is-featured card-trace--dark': pkg.recommended }"
              :data-cms-field="`home.pricingPkg.${idx}`"
              v-reveal="idx * 90"
            >
              <div class="pricing-card__top">
                <span class="pricing-code">{{ pkg.code }}</span>
                <span v-if="pkg.recommended" class="pricing-pill">{{ t('popularBadge') }}</span>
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
                {{ t('ctaQuote') }}
              </button>
            </div>
          </div>

          <!-- Interactive Dual-Tab Estimator: Design Fee + Turnkey Construction Cost -->
          <div v-if="pricingConfig.estimatorEnabled !== false" class="estimator-card" data-cms-field="home.pricingSlider" v-reveal="140">
            <div class="estimator-left">
              <div class="est-mode-tabs" role="tablist" aria-label="Chọn loại khái toán">
                <button
                  type="button"
                  role="tab"
                  class="est-mode-tab"
                  :class="{ 'is-active': estTab === 'construction' }"
                  :aria-selected="estTab === 'construction'"
                  v-if="pricingConfig.constructionEnabled !== false"
                  @click="estTab = 'construction'"
                >
                  <span class="est-tab-full">Chi phí xây dựng trọn gói</span>
                  <span class="est-tab-short">Xây dựng trọn gói</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  class="est-mode-tab"
                  :class="{ 'is-active': estTab === 'design' }"
                  :aria-selected="estTab === 'design'"
                  @click="estTab = 'design'"
                >
                  <span class="est-tab-full">Phí thiết kế kiến trúc / nội thất</span>
                  <span class="est-tab-short">Phí thiết kế</span>
                </button>
              </div>

              <template v-if="estTab === 'construction' && pricingConfig.constructionEnabled !== false">
                <span class="eyebrow">DỰ TOÁN TỔNG MỨC ĐẦU TƯ XÂY NHÀ</span>
                <h3>Ước tính chi phí xây nhà trọn gói + nội thất</h3>

                <div class="estimator-controls">
                  <div class="est-group">
                    <div class="est-area-head">
                      <label for="ph47-floor-area">Diện tích 1 sàn (m²)</label>
                      <div class="est-area-input-wrap">
                        <input
                          v-model.number="buildForm.floorArea"
                          type="number"
                          min="30"
                          max="600"
                          step="5"
                          aria-label="Diện tích 1 sàn"
                        />
                        <span>m²</span>
                      </div>
                    </div>
                    <input
                      id="ph47-floor-area"
                      v-model.number="buildForm.floorArea"
                      type="range"
                      min="40"
                      max="300"
                      step="5"
                      class="est-slider"
                    />
                    <div class="est-scale">
                      <span>40 m²</span>
                      <span>100 m²</span>
                      <span>200 m²</span>
                      <span>300 m²</span>
                    </div>
                  </div>

                  <div class="est-build-grid">
                    <div class="est-group">
                      <label>Số tầng</label>
                      <div class="est-pkg-pills est-pkg-pills--floors">
                        <button
                          v-for="fl in [1, 2, 3, 4]"
                          :key="fl"
                          type="button"
                          class="est-pill"
                          :class="{ 'is-active': buildForm.floors === fl }"
                          @click="buildForm.floors = fl"
                        >
                          {{ fl }} tầng
                        </button>
                      </div>
                    </div>

                    <div class="est-group">
                      <label>Loại móng</label>
                      <div class="est-pkg-pills est-pkg-pills--trio">
                        <button
                          v-for="f in FOUNDATION_OPTIONS"
                          :key="f.key"
                          type="button"
                          class="est-pill est-pill--dual"
                          :class="{ 'is-active': buildForm.foundation === f.key }"
                          @click="buildForm.foundation = f.key"
                        >
                          <span class="est-pill-main">{{ f.short }}</span>
                          <span class="est-pill-sub">{{ f.pct }}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div class="est-group">
                    <label>Kết cấu mái</label>
                    <div class="est-pkg-pills est-pkg-pills--trio">
                      <button
                        v-for="r in ROOF_OPTIONS"
                        :key="r.key"
                        type="button"
                        class="est-pill est-pill--dual"
                        :class="{ 'is-active': buildForm.roof === r.key }"
                        @click="buildForm.roof = r.key"
                      >
                        <span class="est-pill-main">{{ r.short }}</span>
                        <span class="est-pill-sub">{{ r.pct }}</span>
                      </button>
                    </div>
                  </div>

                  <div class="est-group">
                    <label>Gói vật tư hoàn thiện</label>
                    <div class="est-pkg-pills est-pkg-pills--tiers">
                      <button
                        v-for="tier in constructionTiers"
                        :key="tier.id"
                        type="button"
                        class="est-pill"
                        :class="{ 'is-active': selectedBuildTier?.id === tier.id }"
                        @click="buildForm.tierId = tier.id"
                      >
                        {{ tier.name }}
                      </button>
                    </div>
                    <p v-if="selectedBuildTier?.desc" class="est-tier-desc">{{ selectedBuildTier.desc }}</p>
                  </div>

                  <div class="est-group">
                    <button
                      type="button"
                      class="est-addon-btn"
                      :class="{ 'is-checked': buildForm.includeInterior }"
                      @click="buildForm.includeInterior = !buildForm.includeInterior"
                    >
                      <span class="est-addon-check">
                        <Check v-if="buildForm.includeInterior" :size="12" />
                      </span>
                      <span>Cộng thêm gói hoàn thiện Nội thất trọn gói (tủ bếp, giường, tủ áo, phòng khách)</span>
                    </button>
                  </div>
                </div>
              </template>

              <template v-else>
                <span class="eyebrow" data-cms-field="home.estimatorEyebrow">{{ home.estimatorEyebrow }}</span>
                <h3 data-cms-field="home.estimatorTitle">{{ home.estimatorTitle }}</h3>

                <div class="estimator-controls">
                  <div class="est-group">
                    <label>{{ t('estChoosePkg') }}</label>
                    <div class="est-pkg-pills">
                      <button
                        v-for="pkg in localizedPackages"
                        :key="pkg.id"
                        type="button"
                        class="est-pill"
                        :class="{ 'is-active': selectedPackage?.id === pkg.id }"
                        @click="selectedPkgId = pkg.id"
                      >
                        {{ pkg.name }}
                      </button>
                    </div>
                  </div>

                  <!-- Optional Add-ons (Admin-configured) -->
                  <div v-if="activeAddons.length" class="est-group" data-cms-field="home.pricingAddons">
                    <label>{{ t('estAddons') }}</label>
                    <div class="est-addons">
                      <button
                        v-for="addon in activeAddons"
                        :key="addon.id"
                        type="button"
                        class="est-addon-btn"
                        :class="{ 'is-checked': selectedAddonIds.includes(addon.id) }"
                        @click="toggleAddon(addon.id)"
                      >
                        <span class="est-addon-check">
                          <Check v-if="selectedAddonIds.includes(addon.id)" :size="12" />
                        </span>
                        <span>{{ addon.label }}</span>
                        <small>+{{ formatMoney(addon.rateAdd) }}/{{ pricingConfig.unit }}</small>
                      </button>
                    </div>
                  </div>

                  <div class="est-group">
                    <div class="est-area-head">
                      <label for="ph47-area-range">{{ t('estAreaLabel') }}</label>
                      <div class="est-area-input-wrap">
                        <input
                          v-model.number="estimatedArea"
                          type="number"
                          :min="Math.max(10, Math.round(pricingConfig.minArea / 2))"
                          :max="Math.max(5000, pricingConfig.maxArea * 3)"
                          :step="pricingConfig.step"
                          :aria-label="t('estAreaLabel')"
                        />
                        <span>{{ pricingConfig.unit }}</span>
                      </div>
                    </div>
                    <input
                      id="ph47-area-range"
                      v-model.number="estimatedArea"
                      type="range"
                      :min="pricingConfig.minArea"
                      :max="pricingConfig.maxArea"
                      :step="pricingConfig.step"
                      class="est-slider"
                    />
                    <div class="est-scale">
                      <span v-for="(tick, tIdx) in scaleTicks" :key="tIdx">{{ tick }} {{ pricingConfig.unit }}</span>
                    </div>
                  </div>
                </div>
              </template>
            </div>

            <!-- Right Result Panel + Direct Zalo Estimate Capture -->
            <div class="estimator-result">
              <template v-if="estTab === 'construction' && pricingConfig.constructionEnabled !== false">
                <span class="est-res-kicker">
                  TỔNG DIỆN TÍCH QUY ĐỔI: {{ constructionResult.totalScaledArea }} m² ({{ buildForm.floors }} tầng)
                </span>
                <div class="est-res-price">{{ constructionResult.totalRangeText }}</div>
                <div class="est-breakdown">
                  <div>
                    <span>Xây thô + Hoàn thiện ({{ selectedBuildTier?.name }})</span>
                    <strong>{{ constructionResult.buildRangeText }}</strong>
                  </div>
                  <div v-if="buildForm.includeInterior">
                    <span>Hoàn thiện Nội thất dự kiến</span>
                    <strong>{{ constructionResult.interiorRangeText }}</strong>
                  </div>
                </div>
                <p class="est-res-note">
                  Mức giá sơ bộ theo đơn giá thị trường miền Trung &amp; Tây Nguyên. Điền SĐT/Zalo để nhận bảng bóc tách chi tiết từng hạng mục.
                </p>

                <form v-if="!estLeadSent" class="est-zalo-form" @submit.prevent="submitEstimatorZaloLead">
                  <input v-model="estLead.name" type="text" required placeholder="Tên của bạn *" />
                  <input v-model="estLead.phone" type="tel" required placeholder="Số điện thoại / Zalo *" />
                  <p v-if="estLeadErr" class="est-lead-err">{{ estLeadErr }}</p>
                  <button type="submit" class="btn btn--bronze" style="width: 100%" :disabled="estLeadSending">
                    {{ estLeadSending ? 'Đang gửi...' : 'Nhận bảng dự toán chi tiết qua Zalo' }}
                    <ArrowRight :size="15" />
                  </button>
                </form>
                <div v-else class="est-zalo-ok">
                  <strong>Đã nhận yêu cầu dự toán!</strong>
                  <p>KTS sẽ gửi bảng bóc tách chi tiết qua Zalo <strong>{{ estLead.phone }}</strong> trong 30 phút.</p>
                  <a
                    :href="primaryZaloUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn btn--sm est-zalo-direct"
                    @click="trackEvent('click_zalo', { source: 'estimator_after_submit' })"
                  >
                    <SocialPlatformIcon platform="zalo" :size="15" /> Mở Zalo chat ngay
                  </a>
                </div>
              </template>

              <template v-else>
                <span class="est-res-kicker">{{ t('estResultKicker') }} ({{ safeArea }} {{ pricingConfig.unit }})</span>
                <div class="est-res-price">{{ estimatedRangeText }}</div>
                <p class="est-res-note" data-cms-field="home.estimatorNote">
                  {{ t('estAppliedRate') }}: <strong>{{ selectedPackage?.priceLabel }}</strong>
                  <template v-if="addonsRateTotal > 0">
                    (+{{ formatMoney(addonsRateTotal) }}/{{ pricingConfig.unit }})
                  </template>.
                  {{ home.estimatorNote }}
                </p>
                <button
                  type="button"
                  class="btn btn--bronze"
                  style="width: 100%"
                  @click="openEstimatorConsult"
                >
                  {{ t('estBtnPrefix') }} {{ safeArea }} {{ pricingConfig.unit }} <ArrowRight :size="15" />
                </button>
              </template>
            </div>
          </div>
        </div>
      </section>

      <!-- 5.75 Homeowner FAQ Accordion + FAQPage Schema -->
      <HomeFaqSection
        v-else-if="secId === 'faq' && home.visible.faq !== false"
        :eyebrow="home.faqEyebrow"
        :title="home.faqTitle"
        :desc="home.faqDesc"
        :faqs="home.faqs"
      />

      <!-- 6. Latest Blog Articles -->
      <section v-else-if="secId === 'blog' && home.visible.blog !== false" data-section-id="blog" class="section home-sec-cream">
        <div class="container">
          <div class="section-head" v-reveal>
            <div>
              <span class="eyebrow" data-cms-field="home.blogEyebrow">{{ home.blogEyebrow }}</span>
              <h2 class="section-title" data-cms-field="home.blogTitle">{{ home.blogTitle }}</h2>
              <p class="section-desc" data-cms-field="home.blogDesc">{{ home.blogDesc }}</p>
            </div>
            <RouterLink :to="lp('/blog')" class="btn btn--outline home-head-cta-desktop">
              {{ t('ctaAllPosts') }} <ArrowUpRight :size="16" />
            </RouterLink>
          </div>

          <div class="grid-3">
            <article
              v-for="(post, idx) in displayedLatestPosts"
              :key="post.ID"
              class="arch-card"
              v-reveal="idx * 95"
            >
              <RouterLink
                :to="lp(`/blog/${post.Slug}`)"
                target="_blank"
                rel="noopener noreferrer"
                class="arch-card__media"
              >
                <img
                  :src="toCardThumbUrl(post.Featured_Image, 720)"
                  :alt="post.Featured_Alt || field(post, 'Title')"
                  :style="buildImageFrameStyle(post.Featured_Focal)"
                  loading="lazy"
                  decoding="async"
                />
                <span class="arch-card__badge">{{ post.Category_Name }}</span>
              </RouterLink>
              <div class="arch-card__body">
                <div class="arch-card__meta">
                  <span>{{ resolvePostAuthor(post, store.settings).name }}</span>
                  <span>· {{ formatDateVi(post.Published_at || post.Updated_at) }}</span>
                  <span>· ~{{ post._readingMinutes || estimateReadingMinutes(field(post, 'Content_HTML')) }} {{ t('readMin') }}</span>
                </div>
                <h3 class="arch-card__title">
                  <RouterLink :to="lp(`/blog/${post.Slug}`)" target="_blank" rel="noopener noreferrer">
                    {{ field(post, 'Title') }}
                  </RouterLink>
                </h3>
                <p class="arch-card__desc">{{ field(post, 'Excerpt') }}</p>
                <div class="arch-card__foot">
                  <RouterLink
                    :to="lp(`/blog/danh-muc/${post.Category_Slug}`)"
                    class="arch-card__cat-link"
                    style="color: var(--ink-subtle)"
                  >
                    {{ post.Category_Name }}
                  </RouterLink>
                  <RouterLink
                    :to="lp(`/blog/${post.Slug}`)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn btn--ghost"
                  >
                    {{ t('ctaReadMore') }} <ArrowRight :size="14" />
                  </RouterLink>
                </div>
              </div>
            </article>
          </div>

          <div v-if="isMobileViewport && latestPosts.length" class="home-mobile-actions">
            <button
              v-if="hiddenMobilePostsCount > 0"
              type="button"
              class="btn btn--outline"
              @click="mobilePostsExpanded = true"
            >
              {{ mobileMoreLabel }} (+{{ hiddenMobilePostsCount }})
            </button>
            <button
              v-else-if="mobilePostsExpanded && latestPosts.length > 1"
              type="button"
              class="btn btn--outline"
              @click="mobilePostsExpanded = false"
            >
              Thu gọn
            </button>
            <RouterLink :to="lp('/blog')" class="btn btn--primary">
              {{ t('ctaAllPosts') }} <ArrowUpRight :size="16" />
            </RouterLink>
          </div>
        </div>
      </section>

      <!-- 7. Closing Architectural CTA Band -->
      <section v-else-if="secId === 'cta' && home.visible.cta !== false" data-section-id="cta" class="cta-band">
        <div class="container cta-band__inner" v-reveal>
          <div>
            <span class="eyebrow" data-cms-field="home.ctaEyebrow">{{ home.ctaEyebrow }}</span>
            <h2 data-cms-field="home.ctaTitle">{{ home.ctaTitle }}</h2>
            <p data-cms-field="home.ctaDesc">{{ home.ctaDesc }}</p>
          </div>
          <div class="cta-band__actions">
            <button
              type="button"
              class="btn btn--primary"
              data-cms-field="home.ctaBtn"
              @click="openConsultation(home.ctaBtn || t('ctaConsult'))"
            >
              {{ home.ctaBtn || t('ctaConsult') }} <ArrowRight :size="16" />
            </button>
            <a
              :href="`tel:${store.settings.hotlineRaw || '0702777857'}`"
              class="btn btn--outline"
              @click="trackEvent('click_call', { source: 'home_cta_band' })"
            >
              <Phone :size="16" /> {{ store.settings.hotline }}
            </a>
            <a
              :href="primaryZaloUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn--outline cta-zalo-btn"
              @click="trackEvent('click_zalo', { source: 'home_cta_band' })"
            >
              <SocialPlatformIcon platform="zalo" :size="16" /> Chat Zalo
            </a>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, watchEffect, onMounted, onUnmounted } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowRight, ArrowUpRight, Phone, Check, Sparkles } from 'lucide-vue-next'
import ThreeArchCanvas from '../components/ThreeArchCanvas.vue'
import CountUpValue from '../components/CountUpValue.vue'
import CategoryFilterBar from '../components/CategoryFilterBar.vue'
import TypewriterText from '../components/TypewriterText.vue'
import ArchitecturalReel from '../components/ArchitecturalReel.vue'
import InlineLeadForm from '../components/InlineLeadForm.vue'
import HomeTestimonialsSection from '../components/HomeTestimonialsSection.vue'
import HomeTeamSection from '../components/HomeTeamSection.vue'
import PartnersSection from '../components/PartnersSection.vue'
import HomeFaqSection from '../components/HomeFaqSection.vue'
import SocialPlatformIcon from '../components/SocialPlatformIcon.vue'
import { useSiteStore, openConsultation, submitLead } from '../services/cmsService.js'
import { trackEvent, getPrimaryZaloUrl } from '../utils/tracking.js'
import { applyPageHead, getEffectiveOrigin } from '../composables/useHead.js'
import { useI18n } from '../composables/useI18n.js'
import {
  buildHomeJsonLd,
  formatPriceVnd,
  formatDateVi,
  estimateReadingMinutes,
} from '../../shared/blogSeo.js'
import { normalizeHomeSectionOrder } from '../../shared/i18n.js'
import { resolvePostAuthor } from '../../shared/siteDefaults.js'
import { toCardThumbUrl } from '../../shared/perfHelpers.js'
import { buildImageFrameStyle } from '../../shared/imageFraming.js'

const store = useSiteStore()
const { lang, pageContent, pricingConfig, t, lp, field } = useI18n()

const activeProjectCat = ref('all')
const home = computed(() => pageContent.value.home)
const heroImgFrameStyle = computed(() =>
  buildImageFrameStyle(store.settings.heroImageFocal, { includeHeroFilter: true }),
)

// Keep mobile homepage compact: show 2 cards for Projects & Products + Show more / View all buttons
const isMobileViewport = ref(
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(max-width: 720px)').matches
    : false,
)
const mobileProjectsExpanded = ref(false)
const mobileProductsExpanded = ref(false)
const mobilePostsExpanded = ref(false)
let mobileMql = null

function syncMobileViewport(e) {
  isMobileViewport.value = Boolean(e?.matches)
}

onMounted(() => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
  mobileMql = window.matchMedia('(max-width: 720px)')
  isMobileViewport.value = mobileMql.matches
  if (typeof mobileMql.addEventListener === 'function') {
    mobileMql.addEventListener('change', syncMobileViewport)
  } else if (typeof mobileMql.addListener === 'function') {
    mobileMql.addListener(syncMobileViewport)
  }
})

onUnmounted(() => {
  if (!mobileMql) return
  if (typeof mobileMql.removeEventListener === 'function') {
    mobileMql.removeEventListener('change', syncMobileViewport)
  } else if (typeof mobileMql.removeListener === 'function') {
    mobileMql.removeListener(syncMobileViewport)
  }
  mobileMql = null
})

watch(activeProjectCat, () => {
  mobileProjectsExpanded.value = false
})

const MOBILE_MORE_LABELS = {
  vi: 'Xem thêm',
  en: 'Show more',
  zh: '查看更多',
  ko: '더 보기',
  ja: 'もっと見る',
  de: 'Mehr anzeigen',
}
const mobileMoreLabel = computed(() => MOBILE_MORE_LABELS[lang.value] || MOBILE_MORE_LABELS.en)

const orderedSections = computed(() => normalizeHomeSectionOrder(home.value?.sectionOrder))

const homeStats = computed(() => (Array.isArray(home.value?.stats) ? home.value.stats : []))
const homeProcessSteps = computed(() =>
  Array.isArray(home.value?.processSteps) ? home.value.processSteps : [],
)
const homeQuickLeadTypes = computed(() =>
  Array.isArray(home.value?.quickLeadTypes) && home.value.quickLeadTypes.length
    ? home.value.quickLeadTypes
    : ['Nhà phố 2–3 tầng', 'Biệt thự / Nhà vườn', 'Nhà cấp 4 mái ngói', 'Cải tạo / Nội thất trọn gói', 'Quán Café / Thương mại'],
)
const primaryZaloUrl = computed(() => getPrimaryZaloUrl(store.settings))

// Dual-tab Estimator: 'construction' (turnkey building cost) | 'design' (design fee)
const estTab = ref(pricingConfig.value.constructionEnabled !== false ? 'construction' : 'design')

const FOUNDATION_OPTIONS = [
  { key: 'single', short: 'Móng đơn', pct: '+35%', label: 'Móng đơn (+35%)', coeff: 0.35 },
  { key: 'strip', short: 'Móng băng', pct: '+50%', label: 'Móng băng (+50%)', coeff: 0.5 },
  { key: 'pile', short: 'Móng cọc', pct: '+55%', label: 'Móng cọc (+55%)', coeff: 0.55 },
]

const ROOF_OPTIONS = [
  { key: 'metal', short: 'Mái tôn', pct: '+30%', label: 'Mái tôn (+30%)', coeff: 0.3 },
  { key: 'concrete', short: 'Mái BTCT', pct: '+50%', label: 'Mái bằng BTCT (+50%)', coeff: 0.5 },
  { key: 'tile', short: 'Mái ngói', pct: '+70%', label: 'Mái ngói kèo thép (+70%)', coeff: 0.7 },
]

const constructionTiers = computed(() =>
  Array.isArray(pricingConfig.value.constructionTiers) && pricingConfig.value.constructionTiers.length
    ? pricingConfig.value.constructionTiers
    : [],
)

const buildForm = reactive({
  floorArea: 100,
  floors: 2,
  foundation: 'strip',
  roof: 'concrete',
  tierId: '',
  includeInterior: true,
})

watch(
  constructionTiers,
  (list) => {
    if (!list.length) return
    if (!list.some((x) => x.id === buildForm.tierId)) {
      const rec = list.find((x) => x.recommended) || list[0]
      buildForm.tierId = rec.id
    }
  },
  { immediate: true },
)

const selectedBuildTier = computed(
  () => constructionTiers.value.find((x) => x.id === buildForm.tierId) || constructionTiers.value[0] || null,
)

function formatBillionVnd(amount) {
  const num = Number(amount) || 0
  if (num >= 1_000_000_000) {
    const ty = (num / 1_000_000_000).toFixed(2).replace('.', ',').replace(/,00$/, '').replace(/0$/, '')
    return `${ty} tỷ ₫`
  }
  const tr = Math.round(num / 1_000_000)
  return `${tr.toLocaleString('vi-VN')} triệu ₫`
}

const constructionResult = computed(() => {
  const floorA = Math.max(30, Math.min(800, Number(buildForm.floorArea) || 100))
  const floors = Math.max(1, Math.min(6, Number(buildForm.floors) || 2))
  const fOpt = FOUNDATION_OPTIONS.find((x) => x.key === buildForm.foundation) || FOUNDATION_OPTIONS[1]
  const rOpt = ROOF_OPTIONS.find((x) => x.key === buildForm.roof) || ROOF_OPTIONS[1]
  const totalScaledArea = Math.round(floorA * (floors + fOpt.coeff + rOpt.coeff))
  const interiorArea = Math.round(floorA * floors)

  const tier = selectedBuildTier.value || {
    minRate: 6500000,
    maxRate: 7500000,
    interiorMinRate: 2600000,
    interiorMaxRate: 3500000,
  }
  const buildMin = totalScaledArea * (Number(tier.minRate) || 6500000)
  const buildMax = totalScaledArea * (Number(tier.maxRate) || 7500000)
  const intMin = buildForm.includeInterior ? interiorArea * (Number(tier.interiorMinRate) || 2600000) : 0
  const intMax = buildForm.includeInterior ? interiorArea * (Number(tier.interiorMaxRate) || 3500000) : 0
  const totalMin = buildMin + intMin
  const totalMax = buildMax + intMax

  return {
    totalScaledArea,
    fLabel: fOpt.label,
    rLabel: rOpt.label,
    buildRangeText: `${formatBillionVnd(buildMin)} – ${formatBillionVnd(buildMax)}`,
    interiorRangeText: `${formatBillionVnd(intMin)} – ${formatBillionVnd(intMax)}`,
    totalRangeText: `${formatBillionVnd(totalMin)} – ${formatBillionVnd(totalMax)}`,
  }
})

const estLead = reactive({ name: '', phone: '' })
const estLeadSending = ref(false)
const estLeadSent = ref(false)
const estLeadErr = ref('')

async function submitEstimatorZaloLead() {
  if (!estLead.name.trim() || !estLead.phone.trim()) {
    estLeadErr.value = 'Vui lòng nhập đầy đủ Tên và SĐT/Zalo.'
    return
  }
  estLeadErr.value = ''
  estLeadSending.value = true
  try {
    const res = constructionResult.value
    const tierName = selectedBuildTier.value?.name || 'Khá'
    trackEvent('estimate_cost', {
      mode: 'construction',
      floors: buildForm.floors,
      scaled_area: res.totalScaledArea,
      tier: tierName,
    })
    await submitLead({
      name: estLead.name.trim(),
      phone: estLead.phone.trim(),
      service: `Khái toán xây dựng trọn gói (${tierName}${buildForm.includeInterior ? ' + Nội thất' : ''})`,
      area: `${buildForm.floorArea}m² × ${buildForm.floors} tầng (quy đổi ${res.totalScaledArea}m²)`,
      budget: res.totalRangeText,
      message: `Cấu hình khái toán: Sàn ${buildForm.floorArea}m², ${buildForm.floors} tầng, ${res.fLabel}, ${res.rLabel}, Vật tư ${tierName}${buildForm.includeInterior ? ', kèm Nội thất' : ''}. Ước tính: ${res.totalRangeText}.`,
      sourceUrl: typeof window !== 'undefined' ? window.location.pathname : '/',
      sourceType: 'estimator',
    })
    estLeadSent.value = true
  } catch {
    estLeadErr.value = `Lỗi gửi yêu cầu. Gọi nhanh ${store.settings.hotline || '0702 777 857'}.`
  } finally {
    estLeadSending.value = false
  }
}

function openPromoConsult() {
  trackEvent('open_consult_modal', { source: 'pricing_promo_banner' })
  openConsultation(`Ưu đãi: ${pricingConfig.value.promoTitle || t('ctaQuote')}`)
}

// Localized Packages & Add-ons driven 100% by Admin Pricing Config
const localizedPackages = computed(() => {
  const list = Array.isArray(pricingConfig.value.packages) ? pricingConfig.value.packages : []
  return list.map((pkg, idx) => {
    const tr = lang.value !== 'vi' ? pkg.translations?.[lang.value] : null
    const trFeats = Array.isArray(tr?.features) && tr.features.filter(Boolean).length ? tr.features : null
    return {
      ...pkg,
      code: pkg.code || String(idx + 1).padStart(2, '0'),
      name: (tr?.name && String(tr.name).trim()) || pkg.name || '',
      priceLabel: (tr?.priceLabel && String(tr.priceLabel).trim()) || pkg.priceLabel || '',
      suitableFor: (tr?.suitableFor && String(tr.suitableFor).trim()) || pkg.suitableFor || '',
      features: trFeats || (Array.isArray(pkg.features) ? pkg.features : []),
    }
  })
})

const pricingGridClass = computed(() => {
  const n = localizedPackages.value.length
  if (n === 1) return 'grid-1-center'
  if (n === 2) return 'grid-2'
  if (n === 4) return 'grid-4'
  return 'grid-3'
})

const activeAddons = computed(() => {
  const list = Array.isArray(pricingConfig.value.addons) ? pricingConfig.value.addons : []
  return list
    .filter((a) => a && a.enabled !== false)
    .map((a) => {
      const tr = lang.value !== 'vi' ? a.translations?.[lang.value] : null
      return {
        ...a,
        label: (tr?.label && String(tr.label).trim()) || a.label || '',
        rateAdd: Number(a.rateAdd) || 0,
      }
    })
})

const selectedPkgId = ref('')
const selectedAddonIds = ref([])
const estimatedArea = ref(pricingConfig.value.defaultArea || 200)

watch(
  () => pricingConfig.value.defaultArea,
  (val) => {
    if (Number(val) > 0) estimatedArea.value = Number(val)
  },
)

watch(
  localizedPackages,
  (list) => {
    if (!list.length) return
    if (!list.some((p) => p.id === selectedPkgId.value)) {
      const rec = list.find((p) => p.recommended) || list[0]
      selectedPkgId.value = rec.id
    }
  },
  { immediate: true },
)

const selectedPackage = computed(
  () => localizedPackages.value.find((p) => p.id === selectedPkgId.value) || localizedPackages.value[0] || null,
)

function toggleAddon(id) {
  const idx = selectedAddonIds.value.indexOf(id)
  if (idx >= 0) selectedAddonIds.value.splice(idx, 1)
  else selectedAddonIds.value.push(id)
}

const addonsRateTotal = computed(() =>
  activeAddons.value
    .filter((a) => selectedAddonIds.value.includes(a.id))
    .reduce((sum, a) => sum + (Number(a.rateAdd) || 0), 0),
)

const safeArea = computed(() => {
  const minVal = Math.max(10, Math.round((pricingConfig.value.minArea || 50) / 2))
  const maxVal = Math.max(5000, (pricingConfig.value.maxArea || 600) * 3)
  const n = Number(estimatedArea.value)
  if (!n || Number.isNaN(n) || n < minVal) return pricingConfig.value.defaultArea || 100
  return Math.min(maxVal, Math.round(n))
})

const scaleTicks = computed(() => {
  const min = Number(pricingConfig.value.minArea) || 50
  const max = Number(pricingConfig.value.maxArea) || 600
  const step = Number(pricingConfig.value.step) || 10
  if (max <= min) return [min]
  const t1 = Math.round((min + (max - min) / 3) / step) * step
  const t2 = Math.round((min + ((max - min) * 2) / 3) / step) * step
  return [min, t1, t2, max]
})

function formatMoney(amount) {
  const suffix = pricingConfig.value.currencySuffix || '₫'
  return `${Math.round(Number(amount) || 0).toLocaleString('vi-VN')} ${suffix}`
}

const estimatedRangeText = computed(() => {
  const pkg = selectedPackage.value
  if (!pkg) return ''
  const baseMin = Number(pkg.minRate) || 0
  const baseMax = Number(pkg.maxRate) || baseMin
  const minVal = safeArea.value * (baseMin + addonsRateTotal.value)
  const maxVal = safeArea.value * (baseMax + addonsRateTotal.value)
  if (minVal === maxVal) return formatMoney(minVal)
  return `${formatMoney(minVal)} – ${formatMoney(maxVal)}`
})

function selectPackageAndConsult(pkg) {
  openConsultation(`${t('ctaQuote')}: ${pkg.name} (${pkg.priceLabel})`)
}

function openEstimatorConsult() {
  const pkg = selectedPackage.value
  const checkedNames = activeAddons.value
    .filter((a) => selectedAddonIds.value.includes(a.id))
    .map((a) => a.label)
  const addonPart = checkedNames.length ? ` + ${checkedNames.join(', ')}` : ''
  trackEvent('estimate_cost', {
    mode: 'design',
    area: safeArea.value,
    package: pkg?.name || '',
  })
  openConsultation(
    `${pkg?.name || t('ctaQuote')}${addonPart} — ${safeArea.value} ${pricingConfig.value.unit} (${estimatedRangeText.value})`,
  )
}

const publishedProjects = computed(() =>
  store.projects.filter((p) => p.status !== 'draft' && p.status !== 'hidden'),
)

const publishedProducts = computed(() =>
  store.products.filter((p) => p.status !== 'draft' && p.status !== 'hidden'),
)

const homeProjectCatItems = computed(() => [
  {
    key: 'all',
    label: t('allLabel'),
    count: publishedProjects.value.length,
  },
  ...store.projectCategories.map((cat) => ({
    key: cat.slug,
    label: field(cat, 'name'),
    count: publishedProjects.value.filter((p) => p.categorySlug === cat.slug).length,
  })),
])

const filteredProjects = computed(() => {
  const limit = Number(home.value?.projectsLimit) > 0 ? Number(home.value.projectsLimit) : 6
  const list =
    activeProjectCat.value === 'all'
      ? publishedProjects.value
      : publishedProjects.value.filter((p) => p.categorySlug === activeProjectCat.value)
  return list.slice(0, limit)
})

const displayedProjects = computed(() =>
  isMobileViewport.value && !mobileProjectsExpanded.value
    ? filteredProjects.value.slice(0, 2)
    : filteredProjects.value,
)

const hiddenMobileProjectsCount = computed(() =>
  Math.max(0, filteredProjects.value.length - displayedProjects.value.length),
)

const featuredProducts = computed(() => {
  const limit = Number(home.value?.productsLimit) > 0 ? Number(home.value.productsLimit) : 6
  const list = publishedProducts.value
  const feat = list.filter((p) => p.featured)
  return (feat.length >= 3 ? feat : list).slice(0, limit)
})

const displayedProducts = computed(() =>
  isMobileViewport.value && !mobileProductsExpanded.value
    ? featuredProducts.value.slice(0, 2)
    : featuredProducts.value,
)

const hiddenMobileProductsCount = computed(() =>
  Math.max(0, featuredProducts.value.length - displayedProducts.value.length),
)

const latestPosts = computed(() =>
  store.blogPosts.filter((p) => p.Status === 'published').slice(0, 3),
)

const displayedLatestPosts = computed(() =>
  isMobileViewport.value && !mobilePostsExpanded.value
    ? latestPosts.value.slice(0, 1)
    : latestPosts.value,
)

const hiddenMobilePostsCount = computed(() =>
  Math.max(0, latestPosts.value.length - displayedLatestPosts.value.length),
)

watchEffect(() => {
  const origin = getEffectiveOrigin(store.settings)
  const title =
    lang.value === 'vi'
      ? store.settings.seoTitle
      : `${store.settings.brandName} — ${home.value.heroTitle}`
  const description =
    lang.value === 'vi' ? store.settings.seoDescription : home.value.heroSubtitle
  applyPageHead({
    title,
    description,
    basePath: '/',
    lang: lang.value,
    image: store.settings.heroImage || store.settings.defaultShareImage,
    settings: store.settings,
    jsonLd: buildHomeJsonLd(store.settings, origin, lang.value, {
      faqs: home.value.visible?.faq !== false ? home.value.faqs : [],
    }),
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
  min-height: min(96vh, 940px);
  display: flex;
  align-items: center;
  padding: calc(var(--header-h) + 56px) 0 82px;
  background: var(--band-deep);
  color: var(--ink-on-dark);
  overflow: hidden;
}

/* Keep the left Hero typography crisp while both full-bleed villa & golden 3D model shine in harmony */
.hero :deep(.three-arch-canvas.is-hero) {
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, transparent 38%, rgba(0, 0, 0, 0.4) 52%, #000 70%);
  mask-image: linear-gradient(90deg, transparent 0%, transparent 38%, rgba(0, 0, 0, 0.4) 52%, #000 70%);
}

.hero__bg {
  position: absolute;
  inset: 0;
  z-index: 0;
  background: var(--band-deep);
  overflow: hidden;
}

.hero__bg img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 66%;
  display: block;
  filter: brightness(0.78) saturate(0.88) contrast(1.06);
}

.hero__scrim {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 74% 48%, rgba(184, 142, 92, 0.14) 0%, transparent 48%),
    linear-gradient(
      102deg,
      rgba(10, 17, 27, 0.88) 0%,
      rgba(13, 22, 34, 0.72) 42%,
      rgba(14, 24, 38, 0.44) 70%,
      rgba(14, 24, 38, 0.36) 100%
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
  font-size: clamp(2rem, 4.3vw, 3.65rem);
  font-weight: 500;
  max-width: 560px;
  line-height: 1.15;
  margin-bottom: 22px;
  text-shadow: 0 12px 40px rgba(8, 14, 22, 0.55);
}

.hero__sub {
  max-width: 470px;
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

.metrics-bar {
  position: relative;
  z-index: 1;
  background: var(--metrics-bg);
  border-top: 1px solid var(--border-bronze);
  border-bottom: 1px solid var(--border);
  padding: 28px 0;
}

.manifesto-band {
  position: relative;
  z-index: 2;
  overflow: hidden;
  padding: 52px 0;
  background:
    radial-gradient(ellipse 68% 92% at 50% 0%, rgba(184, 142, 92, 0.22) 0%, transparent 66%),
    radial-gradient(ellipse 54% 82% at 50% 100%, rgba(212, 176, 130, 0.1) 0%, transparent 62%),
    linear-gradient(112deg, var(--band-deep) 0%, var(--band-dark) 50%, var(--band-deep) 100%);
  color: var(--ink-on-dark);
  border-top: 1px solid var(--border-bronze);
  border-bottom: 1.5px solid var(--border-bronze);
}

.manifesto-band::before {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(to right, rgba(212, 176, 130, 0.09) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(212, 176, 130, 0.09) 1px, transparent 1px);
  background-size: 46px 46px;
  -webkit-mask-image: radial-gradient(ellipse 72% 100% at 50% 50%, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.25) 58%, transparent 88%);
  mask-image: radial-gradient(ellipse 72% 100% at 50% 50%, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.25) 58%, transparent 88%);
}

.manifesto-band::after {
  content: '';
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: min(320px, 60%);
  height: 1px;
  background: linear-gradient(90deg, transparent 0%, var(--bronze-bright) 50%, transparent 100%);
  opacity: 0.85;
  pointer-events: none;
}

.manifesto-band :deep(.three-arch-canvas.is-dark.is-ready) {
  opacity: 0.68;
}

.manifesto-band :deep(.three-arch-canvas.is-dark) {
  -webkit-mask-image: radial-gradient(ellipse 92% 96% at 50% 50%, rgba(0, 0, 0, 0.34) 0%, rgba(0, 0, 0, 0.72) 55%, rgba(0, 0, 0, 0.96) 100%);
  mask-image: radial-gradient(ellipse 92% 96% at 50% 50%, rgba(0, 0, 0, 0.34) 0%, rgba(0, 0, 0, 0.72) 55%, rgba(0, 0, 0, 0.96) 100%);
}

.manifesto-inner {
  position: relative;
  z-index: 2;
  max-width: 860px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.manifesto-mark {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.26em;
  text-transform: uppercase;
  color: var(--bronze-bright);
}

.manifesto-mark::before,
.manifesto-mark::after {
  content: '';
  width: 28px;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--bronze-light));
  opacity: 0.75;
}

.manifesto-mark::after {
  background: linear-gradient(90deg, var(--bronze-light), transparent);
}

.manifesto-quote {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.45rem, 2.55vw, 2.1rem);
  font-weight: 500;
  line-height: 1.48;
  color: var(--ink-on-dark);
  text-shadow: 0 8px 28px rgba(8, 14, 22, 0.36);
}

.manifesto-rule {
  width: 84px;
  height: 2px;
  border-radius: 2px;
  background: var(--bronze-grad);
  margin-top: 4px;
  opacity: 0.92;
}

.home-sec-cream {
  position: relative;
  z-index: 1;
  background: var(--sec-cream-bg);
}

.home-sec-greige {
  position: relative;
  z-index: 1;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--bg-greige) 82%, var(--bronze) 6%) 0%,
    color-mix(in srgb, var(--bg-greige) 74%, transparent) 100%
  );
  border-top: 1px solid var(--border-bronze);
  border-bottom: 1px solid var(--border);
}

.home-sec-mist {
  position: relative;
  z-index: 1;
  background: color-mix(in srgb, var(--bg-surface) 84%, transparent);
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
}

.home-sec-cream :deep(.arch-card),
.home-sec-greige :deep(.arch-card),
.home-sec-mist :deep(.arch-card) {
  background: var(--card-bg);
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
  padding: 24px 22px;
  background: var(--process-card-bg);
  border: 1px solid var(--border-dark);
  border-top: 2px solid var(--border-bronze);
  border-radius: var(--radius-md);
}

.process-card:hover {
  background: var(--band-dark);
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

.grid-1-center {
  display: grid;
  grid-template-columns: minmax(0, 520px);
  justify-content: center;
  gap: 24px;
}

.pricing-card {
  padding: 24px 22px;
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-sm);
}

.pricing-card.is-featured {
  background: var(--band-dark);
  color: var(--ink-on-dark);
  border-color: var(--border-bronze);
  border-top: 3px solid var(--bronze-light);
  box-shadow: var(--shadow-lg);
}

@media (any-hover: hover) {
  .pricing-card.is-featured:hover {
    box-shadow: var(--card-shadow-hover-dark);
  }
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

.estimator-card {
  margin-top: 24px;
  padding: 26px 26px;
  background: var(--bg-surface);
  border: 1px solid var(--border-bronze);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(290px, 0.85fr);
  gap: 28px;
  align-items: center;
}

.estimator-left {
  min-width: 0;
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

.est-pkg-pills,
.est-addons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.est-pill {
  max-width: 100%;
  padding: 9px 14px;
  font-size: 0.82rem;
  font-weight: 600;
  text-align: left;
  white-space: normal;
  border: 1px solid var(--border-strong);
  background: var(--bg-cream);
  color: var(--navy);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all 0.2s;
}

.est-pill.is-active {
  background: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
  border-color: var(--btn-primary-bg);
}

.est-addon-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: 100%;
  padding: 8px 12px;
  font-size: 0.8rem;
  font-weight: 500;
  text-align: left;
  white-space: normal;
  border: 1px solid var(--border-strong);
  background: var(--bg-cream);
  color: var(--navy);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all 0.2s;
}

.est-addon-btn small {
  font-family: var(--font-sans);
  font-variant-numeric: lining-nums tabular-nums;
  font-weight: 700;
  color: var(--taupe);
}

.est-addon-check {
  width: 17px;
  height: 17px;
  border-radius: 3px;
  border: 1px solid var(--border-strong);
  background: #fff;
  display: grid;
  place-items: center;
  color: #fff;
}

.est-addon-btn.is-checked {
  border-color: var(--bronze);
  background: rgba(184, 142, 92, 0.12);
}

.est-addon-btn.is-checked .est-addon-check {
  background: var(--bronze);
  border-color: var(--bronze);
}

.est-area-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px 12px;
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
  min-width: 0;
  padding: 28px 24px;
  background: var(--band-dark);
  color: var(--ink-on-dark);
  border-radius: var(--radius-md);
  border-top: 2px solid var(--bronze-light);
  overflow: hidden;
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

.cta-band {
  position: relative;
  z-index: 1;
  background: linear-gradient(
    135deg,
    color-mix(in srgb, var(--bg-greige) 88%, var(--bronze) 10%) 0%,
    color-mix(in srgb, var(--bg-cream-alt) 84%, transparent) 100%
  );
  border-top: 1.5px solid var(--border-bronze);
  padding: 52px 0;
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

.cta-zalo-btn {
  border-color: rgba(0, 104, 255, 0.35);
  color: #0057d9;
}

.quick-lead-band {
  position: relative;
  z-index: 1;
  padding: 30px 0;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--bg-greige) 78%, var(--bronze) 5%) 0%,
    color-mix(in srgb, var(--bg-greige) 70%, transparent) 100%
  );
  border-bottom: 1px solid var(--border);
}

.arch-card__status {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 2;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  backdrop-filter: blur(6px);
}

.arch-card__status.is-built {
  background: rgba(20, 108, 67, 0.92);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.arch-card__status.is-concept {
  background: rgba(13, 22, 34, 0.8);
  color: var(--bronze-bright);
  border: 1px solid rgba(212, 176, 130, 0.4);
}

.promo-offer-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  flex-wrap: wrap;
  padding: 18px 22px;
  margin-bottom: 24px;
  border-radius: var(--radius-md);
  background: linear-gradient(120deg, var(--band-dark) 0%, var(--band-deep) 100%);
  color: var(--ink-on-dark);
  border: 1px solid rgba(212, 176, 130, 0.42);
  box-shadow: var(--shadow-sm);
}

.promo-offer-copy {
  flex: 1;
  min-width: 240px;
}

.promo-offer-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(212, 176, 130, 0.2);
  color: var(--bronze-bright);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin-bottom: 6px;
}

.promo-offer-copy strong {
  display: block;
  font-family: var(--font-display);
  font-size: clamp(1.1rem, 1.9vw, 1.42rem);
  font-weight: 500;
  color: #fff;
}

.promo-offer-copy p {
  margin: 4px 0 0;
  font-size: 0.84rem;
  color: var(--ink-on-dark-muted);
}

.est-mode-tabs {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 4px;
  margin-bottom: 18px;
  border-radius: 10px;
  background: var(--bg-cream);
  border: 1px solid var(--border-strong);
}

.est-mode-tab {
  padding: 8px 14px;
  border-radius: 7px;
  border: none;
  background: transparent;
  color: var(--ink-muted);
  font-family: inherit;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}

.est-mode-tab.is-active {
  background: var(--band-dark);
  color: var(--ink-on-dark);
}

.est-tab-short {
  display: none;
}

.est-pill--dual {
  display: inline-flex;
  align-items: baseline;
  justify-content: center;
  gap: 4px;
}

.est-pill-sub {
  font-size: 0.75rem;
  font-weight: 600;
  opacity: 0.76;
  font-variant-numeric: lining-nums tabular-nums;
}

.est-pill--dual.is-active .est-pill-sub {
  color: var(--bronze-bright);
  opacity: 0.96;
}

.est-build-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.est-tier-desc {
  margin: 8px 0 0;
  font-size: 0.8rem;
  color: var(--ink-muted);
}

.est-breakdown {
  display: grid;
  gap: 8px;
  padding: 12px 14px;
  margin-bottom: 14px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(212, 176, 130, 0.22);
  font-size: 0.8rem;
}

.est-breakdown > div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.est-breakdown span {
  color: var(--ink-on-dark-muted);
}

.est-breakdown strong {
  color: var(--bronze-bright);
  font-variant-numeric: lining-nums tabular-nums;
}

.est-zalo-form {
  display: grid;
  gap: 9px;
}

.est-zalo-form input {
  width: 100%;
  height: 42px;
  padding: 0 13px;
  border-radius: var(--radius-sm);
  border: 1px solid rgba(212, 176, 130, 0.36);
  background: rgba(255, 255, 255, 0.96);
  color: var(--navy);
  font-family: inherit;
  font-size: 0.88rem;
}

.est-lead-err {
  margin: 0;
  color: #fca5a5;
  font-size: 0.8rem;
}

.est-zalo-ok {
  padding: 14px;
  border-radius: 10px;
  background: rgba(31, 122, 74, 0.22);
  border: 1px solid rgba(52, 211, 153, 0.45);
  font-size: 0.84rem;
}

.est-zalo-ok p {
  margin: 6px 0 12px;
  color: var(--ink-on-dark-muted);
}

.est-zalo-direct {
  background: #0068ff;
  color: #fff;
  border-color: #0068ff;
  width: 100%;
  justify-content: center;
}

@media (max-width: 720px) {
  .est-build-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 960px) {
  .hero {
    min-height: 84vh;
    align-items: center;
    padding: calc(var(--header-h) + 46px) 0 104px;
  }
  .hero__bg img {
    object-position: 56% 36%;
    filter: brightness(0.72) saturate(0.86) contrast(1.06);
  }
  .hero__scrim {
    background: linear-gradient(
      180deg,
      rgba(10, 17, 27, 0.72) 0%,
      rgba(12, 21, 33, 0.56) 44%,
      rgba(10, 17, 27, 0.84) 100%
    );
  }
  .hero :deep(.three-arch-canvas.is-hero) {
    opacity: 0.56;
    -webkit-mask-image: radial-gradient(circle at 65% 48%, rgba(0, 0, 0, 0.9) 0%, rgba(0, 0, 0, 0.4) 55%, transparent 90%);
    mask-image: radial-gradient(circle at 65% 48%, rgba(0, 0, 0, 0.9) 0%, rgba(0, 0, 0, 0.4) 55%, transparent 90%);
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

.home-mobile-actions {
  display: none;
}

@media (max-width: 720px) {
  .home-head-cta-desktop {
    display: none;
  }
  .home-mobile-actions {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 22px;
  }
  .home-mobile-actions .btn {
    width: 100%;
    justify-content: center;
  }
  .home-page {
    overflow-x: clip;
    max-width: 100%;
  }
  .hero__eyebrow {
    gap: 10px;
    font-size: 0.68rem;
    letter-spacing: 0.14em;
    margin-bottom: 16px;
  }
  .hero__eyebrow::before {
    width: 22px;
    flex-shrink: 0;
  }
  .hero__actions {
    flex-direction: column;
    align-items: stretch;
  }
  .hero__actions .btn {
    width: 100%;
  }
  .metrics-grid {
    gap: 18px;
  }
  .metric-item {
    min-width: 0;
    padding-left: 14px;
  }
  .metric-val {
    font-size: 1.75rem;
  }
  .manifesto-band {
    padding: 38px 0;
  }
  .manifesto-mark {
    gap: 10px;
    font-size: 0.66rem;
    letter-spacing: 0.18em;
  }
  .manifesto-mark::before,
  .manifesto-mark::after {
    width: 18px;
  }
  .pricing-card {
    padding: 24px 18px;
    min-width: 0;
  }
  .estimator-card {
    padding: 16px 14px;
    gap: 18px;
  }
  .est-mode-tabs {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    width: 100%;
    gap: 4px;
    padding: 3px;
    margin-bottom: 14px;
    border-radius: 9px;
  }
  .est-mode-tab {
    padding: 8px 6px;
    font-size: 0.75rem;
    line-height: 1.25;
    text-align: center;
    border-radius: 7px;
  }
  .est-tab-full {
    display: none;
  }
  .est-tab-short {
    display: inline;
  }
  .estimator-left .eyebrow {
    font-size: 0.62rem;
    letter-spacing: 0.14em;
    margin-bottom: 6px;
  }
  .estimator-left h3 {
    font-size: 1.24rem;
    line-height: 1.26;
    margin-bottom: 14px;
  }
  .estimator-controls {
    gap: 13px;
  }
  .est-build-grid {
    gap: 13px;
  }
  .est-group label {
    font-size: 0.69rem;
    letter-spacing: 0.08em;
    margin-bottom: 6px;
  }
  .est-area-head {
    flex-wrap: nowrap;
    margin-bottom: 6px;
  }
  .est-area-input-wrap {
    padding: 4px 10px;
  }
  .est-area-input-wrap input {
    width: 52px;
    font-size: 0.92rem;
  }
  .est-area-input-wrap span {
    font-size: 0.78rem;
  }
  .est-scale {
    font-size: 0.68rem;
  }
  .est-pkg-pills--floors {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 6px;
  }
  .est-pkg-pills--trio,
  .est-pkg-pills--tiers {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px;
  }
  .est-pill {
    padding: 8px 6px;
    font-size: 0.74rem;
    text-align: center;
    line-height: 1.25;
  }
  .est-pill--dual {
    flex-direction: column;
    align-items: center;
    gap: 2px;
    padding: 7px 5px;
  }
  .est-pill-sub {
    font-size: 0.65rem;
  }
  .est-tier-desc {
    font-size: 0.74rem;
    line-height: 1.48;
    margin-top: 6px;
  }
  .est-addon-btn {
    width: 100%;
    padding: 9px 10px;
    font-size: 0.75rem;
    line-height: 1.42;
  }
  .est-addon-check {
    flex-shrink: 0;
  }
  .estimator-result {
    padding: 18px 15px;
  }
  .est-res-kicker {
    font-size: 0.64rem;
    letter-spacing: 0.12em;
    margin-bottom: 6px;
  }
  .est-res-price {
    font-size: 1.32rem;
    margin-bottom: 10px;
  }
  .est-breakdown {
    padding: 10px 11px;
    font-size: 0.75rem;
    margin-bottom: 10px;
  }
  .est-res-note {
    font-size: 0.76rem;
    margin-bottom: 12px;
    line-height: 1.55;
  }
  .est-zalo-form {
    gap: 8px;
  }
  .est-zalo-form input {
    height: 39px;
    font-size: 0.84rem;
  }
  .cta-band {
    padding: 36px 0;
  }
  .cta-band__actions {
    width: 100%;
  }
  .cta-band__actions .btn {
    flex: 1 1 auto;
  }
}

@media (max-height: 760px) {
  .hero__scroll-cue {
    display: none;
  }
}
</style>
