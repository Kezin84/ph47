<template>
  <div class="editor-card pages-panel">
    <div class="editor-head">
      <div>
        <h2>Nội dung từng Trang &amp; Bố cục (6 Ngôn ngữ)</h2>
        <p class="panel-sub">
          Tùy chỉnh tiêu đề, đoạn mô tả, ảnh, ẩn/hiện và sắp xếp thứ tự các khối của mọi trang trên website.
        </p>
      </div>
      <div class="row-actions">
        <button type="button" class="btn btn--outline btn--sm" @click="showPreview = !showPreview">
          <Eye v-if="showPreview" :size="14" />
          <EyeOff v-else :size="14" />
          {{ showPreview ? 'Ẩn Preview' : 'Hiện Preview' }}
        </button>
        <button type="button" class="btn btn--outline btn--sm" @click="resetCurrentPageDefaults">
          <RotateCcw :size="14" /> Khôi phục mặc định mục này
        </button>
        <button
          v-if="hasChanges || saving"
          type="button"
          class="btn btn--primary"
          :disabled="saving"
          @click="$emit('save')"
        >
          <Save :size="15" /> {{ saving ? 'Đang lưu...' : 'Lưu Nội dung Trang' }}
        </button>
      </div>
    </div>

    <!-- Language Bar -->
    <div class="cms-lang-bar">
      <span class="bar-label">Ngôn ngữ đang sửa:</span>
      <div class="lang-pills">
        <button
          v-for="item in LANG_LIST"
          :key="item.code"
          type="button"
          class="lang-pill"
          :class="{ 'is-active': editLang === item.code }"
          @click="editLang = item.code"
        >
          <strong>{{ item.short }}</strong>
          <span>{{ item.label }}</span>
        </button>
      </div>
    </div>

    <!-- Page Sub-Tabs -->
    <div class="page-subtabs">
      <button
        v-for="tab in PAGE_TABS"
        :key="tab.key"
        type="button"
        class="subtab-btn"
        :class="{ 'is-active': activePage === tab.key }"
        @click="activePage = tab.key"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- Split Workspace: Form Editor (Left) + Live Preview (Right) -->
    <div class="pages-split" :class="{ 'has-preview': showPreview }">
      <div ref="editorColRef" class="pages-editor-col" @focusin="onEditorInteract" @click="onEditorInteract">
    <!-- ================= THEME & TYPOGRAPHY ================= -->
    <AdminThemePanel v-if="activePage === 'theme'" :settings="settings" />

    <!-- ================= HOME PAGE ================= -->
    <div v-else-if="activePage === 'home'" class="page-form-stack">
      <!-- Layout Order & Visibility (global across languages, edited on VI or anytime) -->
      <div class="sub-card">
        <div class="sub-card__head">
          <div>
            <h4>Bố cục Trang Chủ — Ẩn/Hiện &amp; Đổi thứ tự các khối</h4>
            <small class="hint-txt">
              Áp dụng chung cho cả 6 ngôn ngữ. Kéo thả từng dòng (hoặc bấm ↑ ↓) để đổi thứ tự; bấm vào từng dòng để xem sáng khối tương ứng bên phải.
            </small>
          </div>
        </div>

        <TransitionGroup name="layout-flip" tag="div" class="layout-order-list">
          <div
            v-for="(secId, idx) in viHome.sectionOrder"
            :key="secId"
            class="layout-row"
            :class="{
              'is-hidden': viHome.visible[secId] === false,
              'is-dragging': draggingSecId === secId,
            }"
            draggable="true"
            :data-drag-sec="secId"
            :data-hl="secId"
            :data-hl-sec="secId"
            :data-hl-label="HOME_SECTION_LABELS[secId] || secId"
            @dragstart="onSectionDragStart(secId, $event)"
            @dragover.prevent="onSectionDragOver(idx, secId, $event)"
            @dragenter.prevent
            @drop.prevent="onSectionDragEnd"
            @dragend="onSectionDragEnd"
          >
            <span
              class="layout-drag-handle"
              title="Kéo thả để đổi thứ tự khối"
              aria-label="Kéo thả để đổi thứ tự khối"
              @touchstart.prevent="onSectionTouchStart(secId)"
              @touchmove.prevent="onSectionTouchMove($event)"
              @touchend="onSectionDragEnd"
              @touchcancel="onSectionDragEnd"
            >
              <GripVertical :size="16" />
            </span>
            <span class="layout-idx">{{ idx + 1 }}</span>
            <strong class="layout-name">{{ HOME_SECTION_LABELS[secId] || secId }}</strong>
            <label class="toggle-inline" draggable="false" @mousedown.stop @click.stop>
              <input v-model="viHome.visible[secId]" type="checkbox" style="width: auto" />
              {{ viHome.visible[secId] !== false ? 'Đang hiển thị' : 'Đang ẩn' }}
            </label>
            <button
              type="button"
              class="mini-ctrl mini-ctrl--edit"
              draggable="false"
              :title="`Cuộn xuống chỉnh sửa khối ${HOME_SECTION_LABELS[secId] || secId}`"
              @mousedown.stop
              @click.stop="jumpToSectionEditor(secId)"
            >
              <Pencil :size="13" />
              <span>Sửa</span>
            </button>
            <div class="layout-arrows" draggable="false" @mousedown.stop>
              <button type="button" class="mini-ctrl" :disabled="idx === 0" @click.stop="moveSection(idx, -1)">↑</button>
              <button
                type="button"
                class="mini-ctrl"
                :disabled="idx === viHome.sectionOrder.length - 1"
                @click.stop="moveSection(idx, 1)"
              >
                ↓
              </button>
            </div>
          </div>
        </TransitionGroup>

        <div class="form-grid-4" style="margin-top: 16px">
          <label class="check-card" data-hl="hero" data-hl-sec="hero" data-hl-label="Khối Hero & 3D">
            <input v-model="viHome.hero3dEnabled" type="checkbox" style="width: auto" />
            <span>Hiệu ứng 3D khung nhà ở Hero</span>
          </label>
          <label class="check-card" data-hl="process" data-hl-sec="process" data-hl-label="Khối Quy trình & 3D">
            <input v-model="viHome.process3dEnabled" type="checkbox" style="width: auto" />
            <span>Hiệu ứng 3D ở Quy trình</span>
          </label>
          <div class="field" style="margin-bottom: 0" data-hl="projects" data-hl-sec="projects" data-hl-label="Số Dự án Trang Chủ">
            <label>Số Dự án hiện ở Trang Chủ</label>
            <input v-model.number="viHome.projectsLimit" type="number" min="2" max="12" />
          </div>
          <div class="field" style="margin-bottom: 0" data-hl="products" data-hl-sec="products" data-hl-label="Số Sản phẩm Trang Chủ">
            <label>Số Sản phẩm hiện ở Trang Chủ</label>
            <input v-model.number="viHome.productsLimit" type="number" min="3" max="12" />
          </div>
        </div>
      </div>

      <!-- 1. Hero Block -->
      <div id="cms-sec-hero" class="sub-card" data-hl="hero" data-hl-sec="hero" data-hl-label="Khối Hero">
        <h4>1. Khối Hero (Đầu trang) — [{{ editLang.toUpperCase() }}]</h4>
        <div class="field" data-hl="home.heroEyebrow" data-hl-sec="hero" data-hl-label="Nhãn phụ Hero">
          <label>Nhãn phụ trên tiêu đề (Eyebrow)</label>
          <input v-model="curHome.heroEyebrow" />
        </div>
        <div class="field" data-hl="home.heroTitle" data-hl-sec="hero" data-hl-label="Tiêu đề lớn Hero (H1)">
          <label>Tiêu đề lớn Hero (H1)</label>
          <input v-model="curHome.heroTitle" />
        </div>
        <div class="field" data-hl="home.heroSubtitle" data-hl-sec="hero" data-hl-label="Mô tả Hero">
          <label>Đoạn mô tả Hero</label>
          <textarea v-model="curHome.heroSubtitle" rows="2"></textarea>
        </div>
        <div class="form-grid-2">
          <div class="field" data-hl="home.heroPrimaryBtn" data-hl-sec="hero" data-hl-label="Nút chính Hero">
            <label>Chữ nút chính</label>
            <input v-model="curHome.heroPrimaryBtn" />
          </div>
          <div class="field" data-hl="home.heroSecondaryBtn" data-hl-sec="hero" data-hl-label="Nút phụ Hero">
            <label>Chữ nút phụ</label>
            <input v-model="curHome.heroSecondaryBtn" />
          </div>
        </div>
        <div v-if="editLang === 'vi'" class="form-grid-2">
          <div class="field" data-hl="home.heroPrimaryBtn" data-hl-sec="hero" data-hl-label="Link nút chính Hero">
            <label>Đường dẫn nút chính</label>
            <input v-model="viHome.heroPrimaryLink" placeholder="/du-an" />
          </div>
          <div class="field" data-hl="home.heroSecondaryBtn" data-hl-sec="hero" data-hl-label="Link nút phụ Hero">
            <label>Đường dẫn nút phụ</label>
            <input v-model="viHome.heroSecondaryLink" placeholder="/san-pham" />
          </div>
        </div>
        <div data-hl="hero" data-hl-sec="hero" data-hl-label="Ảnh nền Hero">
          <MultiImageUploader
            :model-value="heroImgArr"
            :multiple="false"
            label="Ảnh nền Hero Trang Chủ (Dùng chung 6 ngôn ngữ · tự nén WebP)"
            folder="hero"
            default-alt-prefix="PH47 DESIGN Kiến trúc & Nội thất"
            :default-image="DEFAULT_HERO_IMAGE"
            replace-label="Thay thế ảnh nền Hero"
            @update:model-value="onHeroImgUpdate"
          />
        </div>
      </div>

      <!-- 2. Metrics Ledger -->
      <div id="cms-sec-metrics" class="sub-card" data-hl="home.stats" data-hl-sec="metrics" data-hl-label="Thanh Chỉ số Uy tín">
        <div class="sub-card__head">
          <h4>2. Thanh Chỉ số Uy tín (Metrics) — [{{ editLang.toUpperCase() }}]</h4>
          <button type="button" class="btn btn--outline btn--sm" @click="addStatRow">+ Thêm chỉ số</button>
        </div>
        <div
          v-for="(st, idx) in curHome.stats"
          :key="idx"
          class="inline-repeater"
          :data-hl="`home.stats.${idx}`"
          data-hl-sec="metrics"
          :data-hl-label="`Chỉ số #${idx + 1}`"
        >
          <input v-model="st.value" placeholder="120+" style="max-width: 130px; font-weight: 700" />
          <input v-model="st.label" placeholder="Mô tả chỉ số..." />
          <button type="button" class="mini-ctrl mini-ctrl--danger" @click="curHome.stats.splice(idx, 1)">Xóa</button>
        </div>
      </div>

      <!-- 2.5 Showcase Reel -->
      <div id="cms-sec-showcase" class="sub-card" data-hl="showcase" data-hl-sec="showcase" data-hl-label="Dải Showcase Chuyển động">
        <h4>2.5. Dải Showcase Dự án &amp; Sản phẩm chuyển động — [{{ editLang.toUpperCase() }}]</h4>
        <div class="form-grid-2">
          <div class="field" style="margin-bottom: 0" data-hl="home.showcaseEyebrow" data-hl-sec="showcase" data-hl-label="Eyebrow Showcase">
            <label>Eyebrow</label>
            <input v-model="curHome.showcaseEyebrow" />
          </div>
          <div class="field" style="margin-bottom: 0" data-hl="home.showcaseTitle" data-hl-sec="showcase" data-hl-label="Tiêu đề Showcase">
            <label>Tiêu đề dải Showcase</label>
            <input v-model="curHome.showcaseTitle" />
          </div>
        </div>
      </div>

      <!-- 3. Manifesto -->
      <div id="cms-sec-manifesto" class="sub-card" data-hl="manifesto" data-hl-sec="manifesto" data-hl-label="Triết lý Không gian">
        <h4>3. Khối Triết lý Không gian (Manifesto) — [{{ editLang.toUpperCase() }}]</h4>
        <div class="field" data-hl="home.manifestoMark" data-hl-sec="manifesto" data-hl-label="Nhãn Triết lý">
          <label>Nhãn trên trích dẫn</label>
          <input v-model="curHome.manifestoMark" />
        </div>
        <div class="field" style="margin-bottom: 0" data-hl="home.manifestoQuote" data-hl-sec="manifesto" data-hl-label="Trích dẫn Triết lý">
          <label>Câu trích dẫn triết lý</label>
          <textarea v-model="curHome.manifestoQuote" rows="2"></textarea>
        </div>
      </div>

      <!-- 4. Projects & Products Headings -->
      <div class="form-grid-2">
        <div id="cms-sec-projects" class="sub-card" data-hl="projects" data-hl-sec="projects" data-hl-label="Khối Dự án">
          <h4>4. Tiêu đề khối Dự án — [{{ editLang.toUpperCase() }}]</h4>
          <div class="field" data-hl="home.projectsEyebrow" data-hl-sec="projects" data-hl-label="Eyebrow Dự án">
            <label>Eyebrow</label>
            <input v-model="curHome.projectsEyebrow" />
          </div>
          <div class="field" data-hl="home.projectsTitle" data-hl-sec="projects" data-hl-label="Tiêu đề khối Dự án">
            <label>Tiêu đề H2</label>
            <input v-model="curHome.projectsTitle" />
          </div>
          <div class="field" style="margin-bottom: 0" data-hl="home.projectsDesc" data-hl-sec="projects" data-hl-label="Mô tả khối Dự án">
            <label>Mô tả ngắn</label>
            <textarea v-model="curHome.projectsDesc" rows="2"></textarea>
          </div>
        </div>

        <div id="cms-sec-products" class="sub-card" data-hl="products" data-hl-sec="products" data-hl-label="Khối Sản phẩm">
          <h4>5. Tiêu đề khối Sản phẩm — [{{ editLang.toUpperCase() }}]</h4>
          <div class="field" data-hl="home.productsEyebrow" data-hl-sec="products" data-hl-label="Eyebrow Sản phẩm">
            <label>Eyebrow</label>
            <input v-model="curHome.productsEyebrow" />
          </div>
          <div class="field" data-hl="home.productsTitle" data-hl-sec="products" data-hl-label="Tiêu đề khối Sản phẩm">
            <label>Tiêu đề H2</label>
            <input v-model="curHome.productsTitle" />
          </div>
          <div class="field" style="margin-bottom: 0" data-hl="home.productsDesc" data-hl-sec="products" data-hl-label="Mô tả khối Sản phẩm">
            <label>Mô tả ngắn</label>
            <textarea v-model="curHome.productsDesc" rows="2"></textarea>
          </div>
        </div>
      </div>

      <!-- 6. Process Block -->
      <div id="cms-sec-process" class="sub-card" data-hl="process" data-hl-sec="process" data-hl-label="Khối Quy trình">
        <div class="sub-card__head">
          <h4>6. Khối Quy trình Thiết kế &amp; Thi công — [{{ editLang.toUpperCase() }}]</h4>
          <button type="button" class="btn btn--outline btn--sm" @click="addProcessStep">+ Thêm bước</button>
        </div>
        <div class="form-grid-2">
          <div class="field" data-hl="home.processEyebrow" data-hl-sec="process" data-hl-label="Eyebrow Quy trình">
            <label>Eyebrow</label>
            <input v-model="curHome.processEyebrow" />
          </div>
          <div class="field" data-hl="home.processCta" data-hl-sec="process" data-hl-label="Nút CTA Quy trình">
            <label>Chữ nút CTA</label>
            <input v-model="curHome.processCta" />
          </div>
        </div>
        <div class="form-grid-2">
          <div class="field" data-hl="home.processTitle" data-hl-sec="process" data-hl-label="Tiêu đề Quy trình">
            <label>Tiêu đề H2</label>
            <input v-model="curHome.processTitle" />
          </div>
          <div class="field" data-hl="home.processDesc" data-hl-sec="process" data-hl-label="Mô tả Quy trình">
            <label>Mô tả</label>
            <input v-model="curHome.processDesc" />
          </div>
        </div>
        <div
          v-for="(step, idx) in curHome.processSteps"
          :key="idx"
          class="step-repeater-card"
          :data-hl="`home.processSteps.${idx}`"
          data-hl-sec="process"
          :data-hl-label="`Bước quy trình ${step.num || idx + 1}`"
        >
          <div class="inline-repeater" style="margin-bottom: 8px">
            <input v-model="step.num" placeholder="01" style="max-width: 72px; font-weight: 700" />
            <input v-model="step.title" placeholder="Tên bước quy trình..." />
            <button type="button" class="mini-ctrl mini-ctrl--danger" @click="curHome.processSteps.splice(idx, 1)">Xóa</button>
          </div>
          <textarea v-model="step.desc" rows="2" placeholder="Mô tả chi tiết bước này..."></textarea>
        </div>
      </div>

      <!-- 7. Pricing & Estimator (Headings + Full Packages / Slider / Add-ons Config) -->
      <div id="cms-sec-pricing" class="sub-card" data-hl="pricing" data-hl-sec="pricing" data-hl-label="Khối Bảng giá">
        <h4>7. Khối Bảng giá Thiết kế &amp; Khái toán m² — [{{ editLang.toUpperCase() }}]</h4>
        <div class="form-grid-2">
          <div class="field" data-hl="home.pricingEyebrow" data-hl-sec="pricing" data-hl-label="Eyebrow Bảng giá">
            <label>Eyebrow Bảng giá</label>
            <input v-model="curHome.pricingEyebrow" />
          </div>
          <div class="field" data-hl="home.pricingTitle" data-hl-sec="pricing" data-hl-label="Tiêu đề Bảng giá">
            <label>Tiêu đề Bảng giá</label>
            <input v-model="curHome.pricingTitle" />
          </div>
        </div>
        <div class="field" data-hl="home.pricingDesc" data-hl-sec="pricing" data-hl-label="Mô tả Bảng giá">
          <label>Mô tả khối Bảng giá</label>
          <textarea v-model="curHome.pricingDesc" rows="2"></textarea>
        </div>
        <div class="form-grid-2">
          <div class="field" data-hl="home.estimatorEyebrow" data-hl-sec="pricing" data-hl-label="Eyebrow Khái toán">
            <label>Eyebrow Khái toán</label>
            <input v-model="curHome.estimatorEyebrow" />
          </div>
          <div class="field" data-hl="home.estimatorTitle" data-hl-sec="pricing" data-hl-label="Tiêu đề Khái toán">
            <label>Tiêu đề Khái toán</label>
            <input v-model="curHome.estimatorTitle" />
          </div>
        </div>
        <div class="field" style="margin-bottom: 0" data-hl="home.estimatorNote" data-hl-sec="pricing" data-hl-label="Ghi chú ưu đãi Khái toán">
          <label>Ghi chú ưu đãi trong hộp Khái toán</label>
          <input v-model="curHome.estimatorNote" />
        </div>

        <AdminPricingPanel :settings="settings" :embedded="true" :external-lang="editLang" />
      </div>

      <!-- 8. Blog & Closing CTA -->
      <div class="form-grid-2">
        <div id="cms-sec-blog" class="sub-card" data-hl="blog" data-hl-sec="blog" data-hl-label="Khối Blog">
          <h4>8. Tiêu đề khối Blog — [{{ editLang.toUpperCase() }}]</h4>
          <div class="field" data-hl="home.blogEyebrow" data-hl-sec="blog" data-hl-label="Eyebrow Blog">
            <label>Eyebrow</label>
            <input v-model="curHome.blogEyebrow" />
          </div>
          <div class="field" data-hl="home.blogTitle" data-hl-sec="blog" data-hl-label="Tiêu đề Blog">
            <label>Tiêu đề H2</label>
            <input v-model="curHome.blogTitle" />
          </div>
          <div class="field" style="margin-bottom: 0" data-hl="home.blogDesc" data-hl-sec="blog" data-hl-label="Mô tả Blog">
            <label>Mô tả ngắn</label>
            <textarea v-model="curHome.blogDesc" rows="2"></textarea>
          </div>
        </div>

        <div id="cms-sec-cta" class="sub-card" data-hl="cta" data-hl-sec="cta" data-hl-label="Khối CTA cuối trang">
          <h4>9. Khối CTA cuối Trang Chủ — [{{ editLang.toUpperCase() }}]</h4>
          <div class="field" data-hl="home.ctaEyebrow" data-hl-sec="cta" data-hl-label="Eyebrow CTA">
            <label>Eyebrow</label>
            <input v-model="curHome.ctaEyebrow" />
          </div>
          <div class="field" data-hl="home.ctaTitle" data-hl-sec="cta" data-hl-label="Tiêu đề CTA">
            <label>Tiêu đề CTA</label>
            <input v-model="curHome.ctaTitle" />
          </div>
          <div class="field" data-hl="home.ctaDesc" data-hl-sec="cta" data-hl-label="Mô tả CTA">
            <label>Mô tả CTA</label>
            <textarea v-model="curHome.ctaDesc" rows="2"></textarea>
          </div>
          <div class="field" style="margin-bottom: 0" data-hl="home.ctaBtn" data-hl-sec="cta" data-hl-label="Nút bấm CTA">
            <label>Chữ nút bấm</label>
            <input v-model="curHome.ctaBtn" />
          </div>
        </div>
      </div>
    </div>

    <!-- ================= ABOUT PAGE ================= -->
    <div v-else-if="activePage === 'about'" class="page-form-stack">
      <div class="sub-card">
        <h4>Banner Trang Giới thiệu — [{{ editLang.toUpperCase() }}]</h4>
        <div class="form-grid-2">
          <div class="field" data-hl="about.eyebrow" data-hl-label="Eyebrow Giới thiệu">
            <label>Eyebrow</label>
            <input v-model="curAbout.eyebrow" />
          </div>
          <div class="field" data-hl="about.title" data-hl-label="Tiêu đề H1 Giới thiệu">
            <label>Tiêu đề H1</label>
            <input v-model="curAbout.title" />
          </div>
        </div>
        <div class="field" style="margin-bottom: 0" data-hl="about.subtitle" data-hl-label="Mô tả Banner Giới thiệu">
          <label>Mô tả phụ Banner</label>
          <textarea v-model="curAbout.subtitle" rows="2"></textarea>
        </div>
      </div>

      <div class="sub-card">
        <h4>Triết lý &amp; Câu chuyện Studio — [{{ editLang.toUpperCase() }}]</h4>
        <div data-hl="about.image" data-hl-label="Ảnh đại diện Studio">
          <MultiImageUploader
            :model-value="aboutImgArr"
            :multiple="false"
            label="Ảnh đại diện Studio (Dùng chung 6 ngôn ngữ · tự nén WebP)"
            folder="about"
            default-alt-prefix="PH47 DESIGN Studio"
            replace-label="Thay thế ảnh Studio"
            @update:model-value="onAboutImgUpdate"
          />
        </div>
        <div class="form-grid-2">
          <div class="field" data-hl="about.storyEyebrow" data-hl-label="Nhãn câu chuyện Studio">
            <label>Nhãn phụ phần câu chuyện</label>
            <input v-model="curAbout.storyEyebrow" />
          </div>
          <div class="field" data-hl="about.storyTitle" data-hl-label="Tiêu đề câu chuyện Studio">
            <label>Tiêu đề câu chuyện</label>
            <input v-model="curAbout.storyTitle" />
          </div>
        </div>
        <div class="field" data-hl="about.storyHtml" data-hl-label="Nội dung Giới thiệu">
          <label>Nội dung giới thiệu (hỗ trợ định dạng trực quan &amp; HTML)</label>
          <AdminHtmlEditor
            :key="`about-story-${editLang}`"
            v-model="curAbout.storyHtml"
            folder="about"
            :default-alt="curAbout.storyTitle || 'PH47 DESIGN Studio'"
            placeholder="Nhập câu chuyện thương hiệu và triết lý thiết kế..."
            :min-height="160"
            :code-rows="6"
          />
        </div>
        <div class="field" data-hl="about.values" data-hl-label="Giá trị cốt lõi">
          <label>Các giá trị cốt lõi (Mỗi dòng 1 ý)</label>
          <textarea
            :value="(curAbout.values || []).join('\n')"
            rows="4"
            @input="curAbout.values = $event.target.value.split(/\r?\n/).filter(Boolean)"
          ></textarea>
        </div>
        <label v-if="editLang === 'vi'" class="toggle-inline" data-hl="about.entity" data-hl-label="Khối Thông tin Trụ sở">
          <input v-model="viAbout.showEntitySection" type="checkbox" style="width: auto" />
          Hiển thị khối Thông tin Trụ sở &amp; Liên hệ chính thức cuối trang Giới thiệu
        </label>
      </div>
    </div>

    <!-- ================= LISTING / CONTACT PAGES ================= -->
    <div v-else class="page-form-stack">
      <div class="sub-card">
        <h4>{{ activePageLabel }} — [{{ editLang.toUpperCase() }}]</h4>
        <div class="form-grid-2">
          <div class="field" :data-hl="`${activePage}.eyebrow`" :data-hl-label="`Eyebrow ${activePageLabel}`">
            <label>Eyebrow Banner</label>
            <input v-model="curSimplePage.eyebrow" />
          </div>
          <div class="field" :data-hl="`${activePage}.title`" :data-hl-label="`Tiêu đề ${activePageLabel}`">
            <label>Tiêu đề H1</label>
            <input v-model="curSimplePage.title" />
          </div>
        </div>
        <div class="field" :data-hl="`${activePage}.subtitle`" :data-hl-label="`Mô tả ${activePageLabel}`">
          <label>Đoạn mô tả dưới tiêu đề</label>
          <textarea v-model="curSimplePage.subtitle" rows="2"></textarea>
        </div>
        <div class="form-grid-2">
          <div class="field" :data-hl="`${activePage}.title`" :data-hl-label="`SEO Title ${activePageLabel}`">
            <label>SEO Title (Google Search)</label>
            <input v-model="curSimplePage.seoTitle" />
          </div>
          <div class="field" :data-hl="`${activePage}.subtitle`" :data-hl-label="`SEO Desc ${activePageLabel}`">
            <label>SEO Meta Description</label>
            <input v-model="curSimplePage.seoDescription" />
          </div>
        </div>
        <div
          v-if="activePage === 'contactPage'"
          class="field"
          style="margin-bottom: 0"
          data-hl="contactPage.serviceOptions"
          data-hl-label="Danh sách Hạng mục Tư vấn"
        >
          <label>Danh sách Hạng mục tư vấn trong Form Liên hệ (Mỗi dòng 1 lựa chọn)</label>
          <textarea
            :value="(curSimplePage.serviceOptions || []).join('\n')"
            rows="5"
            @input="curSimplePage.serviceOptions = $event.target.value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean)"
          ></textarea>
        </div>

        <template v-if="activePage === 'fengShuiPage'">
          <div class="form-grid-2" style="margin-top: 14px">
            <div class="field" data-hl="fengShuiPage.ctaEyebrow" data-hl-label="Nhãn CTA Phong thủy">
              <label>Nhãn phụ khối CTA cuối trang</label>
              <input v-model="curSimplePage.ctaEyebrow" />
            </div>
            <div class="field" data-hl="fengShuiPage.ctaBtn" data-hl-label="Nút CTA Phong thủy">
              <label>Chữ trên nút CTA tư vấn</label>
              <input v-model="curSimplePage.ctaBtn" />
            </div>
          </div>
          <div class="field" data-hl="fengShuiPage.ctaTitle" data-hl-label="Tiêu đề CTA Phong thủy">
            <label>Tiêu đề khối CTA cuối trang</label>
            <input v-model="curSimplePage.ctaTitle" />
          </div>
          <div class="field" data-hl="fengShuiPage.ctaDesc" data-hl-label="Mô tả CTA Phong thủy">
            <label>Mô tả khối CTA cuối trang</label>
            <textarea v-model="curSimplePage.ctaDesc" rows="2"></textarea>
          </div>

          <div class="sub-card" style="margin-top: 14px; margin-bottom: 0" data-hl="fengShuiPage.faqs" data-hl-label="FAQ Phong thủy">
            <div class="sub-card__head">
              <h4>Câu hỏi thường gặp FAQ (Schema FAQPage SEO)</h4>
              <button
                type="button"
                class="btn btn--outline btn--sm"
                @click="(curSimplePage.faqs = Array.isArray(curSimplePage.faqs) ? curSimplePage.faqs : []).push({ q: '', a: '' })"
              >
                + Thêm câu hỏi
              </button>
            </div>
            <div
              v-for="(fq, idx) in curSimplePage.faqs || []"
              :key="idx"
              style="display: grid; gap: 6px; padding: 10px; background: #fff; border: 1px solid var(--border); border-radius: 6px; margin-bottom: 8px"
            >
              <input v-model="fq.q" placeholder="Câu hỏi phong thủy khách hay hỏi..." />
              <textarea v-model="fq.a" rows="2" placeholder="Câu trả lời ngắn gọn chuẩn kiến trúc..."></textarea>
              <button
                type="button"
                class="mini-ctrl mini-ctrl--danger"
                style="justify-self: end"
                @click="curSimplePage.faqs.splice(idx, 1)"
              >
                Xóa câu này
              </button>
            </div>
          </div>
        </template>
      </div>
    </div>
      </div>

      <!-- Sticky Real-Website Live Preview Column -->
      <AdminPageLivePreview
        v-if="showPreview"
        ref="previewRef"
        :settings="settings"
        :edit-lang="editLang"
        :active-page="activePage"
        @element-click="onPreviewElementClick"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onUnmounted, defineAsyncComponent } from 'vue'
import { Save, RotateCcw, Eye, EyeOff, GripVertical, Pencil } from 'lucide-vue-next'
import MultiImageUploader from './MultiImageUploader.vue'
import AdminHtmlEditor from './AdminHtmlEditor.vue'

const AdminPageLivePreview = defineAsyncComponent(() => import('./AdminPageLivePreview.vue'))
const AdminPricingPanel = defineAsyncComponent(() => import('./AdminPricingPanel.vue'))
const AdminThemePanel = defineAsyncComponent(() => import('./AdminThemePanel.vue'))
import {
  LANG_LIST,
  DEFAULT_HOME_SECTION_ORDER,
  normalizeHomeSectionOrder,
  DEFAULT_PAGE_CONTENT_BY_LANG,
} from '../../shared/i18n.js'
import { DEFAULT_THEME_ID, DEFAULT_FONT_PRESET_ID } from '../../shared/themes.js'
import { DEFAULT_SITE_SETTINGS } from '../../shared/siteDefaults.js'

const DEFAULT_HERO_IMAGE = DEFAULT_SITE_SETTINGS.heroImage || '/images/project-modern-kitchen-living.webp'

const props = defineProps({
  settings: { type: Object, required: true },
  saving: { type: Boolean, default: false },
  hasChanges: { type: Boolean, default: false },
})

defineEmits(['save'])

const editLang = ref('vi')
const activePage = ref('home')
// Default off so /admin opens instantly without booting a second full Vue + Three.js app in an iframe
const showPreview = ref(false)
const previewRef = ref(null)
const editorColRef = ref(null)
let suppressNextPreviewHl = false

function onEditorInteract(e) {
  if (suppressNextPreviewHl) return
  const node = e.target?.closest?.('[data-hl]')
  if (!node) return
  const fieldKey = node.getAttribute('data-hl') || ''
  const sectionId = node.getAttribute('data-hl-sec') || ''
  const label = node.getAttribute('data-hl-label') || ''
  previewRef.value?.highlightField({ fieldKey, sectionId, label })
}

const PAGE_TABS = [
  { key: 'theme', label: 'Giao diện & Màu sắc' },
  { key: 'home', label: 'Trang Chủ' },
  { key: 'about', label: 'Giới thiệu' },
  { key: 'projectsPage', label: 'Trang Dự án' },
  { key: 'productsPage', label: 'Trang Sản phẩm' },
  { key: 'blogPage', label: 'Trang Blog' },
  { key: 'fengShuiPage', label: 'Phong thủy' },
  { key: 'contactPage', label: 'Trang Liên hệ' },
]

const HOME_SECTION_LABELS = {
  hero: 'Hero Banner + 3D',
  metrics: 'Thanh Chỉ số Uy tín',
  showcase: 'Dải Showcase Chuyển động',
  manifesto: 'Triết lý Không gian (Typewriter)',
  projects: 'Công trình Tiêu biểu',
  products: 'Sản phẩm Nội thất',
  process: 'Quy trình Thiết kế (Nền tối)',
  pricing: 'Bảng giá & Khái toán m²',
  blog: 'Bài viết Blog mới nhất',
  cta: 'Khối CTA cuối trang',
}

const activePageLabel = computed(
  () => PAGE_TABS.find((t) => t.key === activePage.value)?.label || '',
)

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj))
}

function arraysEqual(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false
  }
  return true
}

function ensurePageObj(langCode, pageKey) {
  if (!props.settings.pageContent || typeof props.settings.pageContent !== 'object') {
    props.settings.pageContent = {}
  }
  if (!props.settings.pageContent[langCode] || typeof props.settings.pageContent[langCode] !== 'object') {
    props.settings.pageContent[langCode] = {}
  }
  const def = DEFAULT_PAGE_CONTENT_BY_LANG[langCode]?.[pageKey] || DEFAULT_PAGE_CONTENT_BY_LANG.vi[pageKey]
  if (!props.settings.pageContent[langCode][pageKey]) {
    props.settings.pageContent[langCode][pageKey] = deepClone(def)
  } else {
    const target = props.settings.pageContent[langCode][pageKey]
    for (const [k, v] of Object.entries(def)) {
      if (target[k] === undefined) target[k] = deepClone(v)
    }
  }
  const target = props.settings.pageContent[langCode][pageKey]
  if (pageKey === 'home' && langCode === 'vi') {
    const normalizedOrder = normalizeHomeSectionOrder(target.sectionOrder)
    if (!arraysEqual(target.sectionOrder, normalizedOrder)) {
      target.sectionOrder = normalizedOrder
    }
    if (!target.visible || typeof target.visible !== 'object') {
      target.visible = deepClone(DEFAULT_PAGE_CONTENT_BY_LANG.vi.home.visible)
    } else if (target.visible.showcase === undefined) {
      target.visible.showcase = true
    }
  }
  return target
}

function getPageObjReadonly(langCode, pageKey) {
  return (
    props.settings.pageContent?.[langCode]?.[pageKey] ||
    DEFAULT_PAGE_CONTENT_BY_LANG[langCode]?.[pageKey] ||
    DEFAULT_PAGE_CONTENT_BY_LANG.vi[pageKey]
  )
}

watch(
  () => [props.settings.pageContent, editLang.value, activePage.value],
  () => {
    ensurePageObj('vi', 'home')
    ensurePageObj('vi', 'about')
    ensurePageObj(editLang.value, 'home')
    ensurePageObj(editLang.value, 'about')
    if (['projectsPage', 'productsPage', 'blogPage', 'contactPage', 'fengShuiPage'].includes(activePage.value)) {
      ensurePageObj(editLang.value, activePage.value)
    }
  },
  { immediate: true },
)

const viHome = computed(() => getPageObjReadonly('vi', 'home'))
const curHome = computed(() => getPageObjReadonly(editLang.value, 'home'))
const viAbout = computed(() => getPageObjReadonly('vi', 'about'))
const curAbout = computed(() => getPageObjReadonly(editLang.value, 'about'))
const curSimplePage = computed(() => {
  const key = ['projectsPage', 'productsPage', 'blogPage', 'contactPage', 'fengShuiPage'].includes(activePage.value)
    ? activePage.value
    : 'projectsPage'
  return getPageObjReadonly(editLang.value, key)
})

const draggingSecId = ref('')

function moveSection(idx, delta) {
  const arr = viHome.value.sectionOrder
  const target = idx + delta
  if (target < 0 || target >= arr.length) return
  const [item] = arr.splice(idx, 1)
  arr.splice(target, 0, item)
}

function reorderSectionById(fromId, targetIdx) {
  const arr = viHome.value.sectionOrder
  const fromIdx = arr.indexOf(fromId)
  if (fromIdx === -1 || targetIdx < 0 || targetIdx >= arr.length || fromIdx === targetIdx) return
  const [item] = arr.splice(fromIdx, 1)
  arr.splice(targetIdx, 0, item)
}

function onSectionDragStart(secId, e) {
  if (e.target?.closest?.('input, button, label')) {
    e.preventDefault()
    return
  }
  draggingSecId.value = secId
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', secId)
  }
}

function onSectionDragOver(targetIdx, targetSecId, e) {
  if (!draggingSecId.value || draggingSecId.value === targetSecId) return
  const arr = viHome.value.sectionOrder
  const fromIdx = arr.indexOf(draggingSecId.value)
  if (fromIdx === -1 || fromIdx === targetIdx) return
  const rect = e.currentTarget?.getBoundingClientRect?.()
  if (rect) {
    const midY = rect.top + rect.height / 2
    if (fromIdx < targetIdx && e.clientY < midY) return
    if (fromIdx > targetIdx && e.clientY > midY) return
  }
  reorderSectionById(draggingSecId.value, targetIdx)
}

function onSectionTouchStart(secId) {
  draggingSecId.value = secId
}

function onSectionTouchMove(e) {
  if (!draggingSecId.value) return
  const touch = e.touches?.[0]
  if (!touch) return
  const el = document.elementFromPoint(touch.clientX, touch.clientY)?.closest?.('[data-drag-sec]')
  const targetSecId = el?.getAttribute?.('data-drag-sec')
  if (!targetSecId || targetSecId === draggingSecId.value) return
  const targetIdx = viHome.value.sectionOrder.indexOf(targetSecId)
  if (targetIdx !== -1) {
    reorderSectionById(draggingSecId.value, targetIdx)
  }
}

let highlightEl = null
let highlightTimer = null

function scrollAndHighlightLeftTarget(target, { block = 'start', syncPreview = true, fieldKey = '', sectionId = '', label = '' } = {}) {
  if (!target) return

  if (highlightEl && highlightEl !== target) {
    highlightEl.classList.remove('is-highlighted')
  }
  if (highlightTimer) clearTimeout(highlightTimer)

  target.classList.remove('is-highlighted')
  // Force reflow so re-clicking the same element replays the highlight pulse cleanly
  void target.offsetWidth
  target.classList.add('is-highlighted')
  highlightEl = target

  const rect = target.getBoundingClientRect()
  const absTop = rect.top + window.scrollY
  const topOffset =
    block === 'center'
      ? Math.max(0, absTop - Math.max(88, (window.innerHeight - rect.height) / 2))
      : Math.max(0, absTop - 86)
  window.scrollTo({ top: topOffset, behavior: 'smooth' })

  const focusInput = target.querySelector('input:not([type="checkbox"]):not([type="file"]):not([type="hidden"]), textarea')
  if (focusInput && typeof focusInput.focus === 'function') {
    suppressNextPreviewHl = true
    focusInput.focus({ preventScroll: true })
    setTimeout(() => {
      suppressNextPreviewHl = false
    }, 180)
  }

  if (syncPreview && (fieldKey || sectionId)) {
    previewRef.value?.highlightField({
      fieldKey: fieldKey || sectionId,
      sectionId: sectionId || fieldKey,
      label: label || HOME_SECTION_LABELS[sectionId] || sectionId,
    })
  }

  highlightTimer = setTimeout(() => {
    target.classList.remove('is-highlighted')
    if (highlightEl === target) highlightEl = null
  }, 2200)
}

function jumpToSectionEditor(secId) {
  if (!secId) return
  const target = document.getElementById(`cms-sec-${secId}`)
  if (!target) return
  scrollAndHighlightLeftTarget(target, {
    block: 'start',
    syncPreview: true,
    fieldKey: secId,
    sectionId: secId,
    label: HOME_SECTION_LABELS[secId] || secId,
  })
}

function onPreviewElementClick({ fieldKey = '', sectionId = '' } = {}) {
  const root = editorColRef.value || document
  let target = null
  let isSectionCard = false

  if (fieldKey) {
    target = root.querySelector(`[data-hl="${CSS.escape(fieldKey)}"]:not(.layout-row)`)
  }
  if (!target && sectionId) {
    target =
      document.getElementById(`cms-sec-${sectionId}`) ||
      root.querySelector(`[data-hl-sec="${CSS.escape(sectionId)}"]:not(.layout-row)`)
    isSectionCard = true
  }
  if (!target) return

  scrollAndHighlightLeftTarget(target, {
    block: isSectionCard || target.classList.contains('sub-card') ? 'start' : 'center',
    syncPreview: false,
  })
}

onUnmounted(() => {
  if (highlightTimer) clearTimeout(highlightTimer)
  if (highlightEl) highlightEl.classList.remove('is-highlighted')
})

function onSectionDragEnd() {
  const movedId = draggingSecId.value
  draggingSecId.value = ''
  if (movedId) {
    previewRef.value?.highlightField({
      fieldKey: movedId,
      sectionId: movedId,
      label: HOME_SECTION_LABELS[movedId] || movedId,
    })
  }
}

function addStatRow() {
  if (!Array.isArray(curHome.value.stats)) curHome.value.stats = []
  curHome.value.stats.push({ value: '10+', label: '' })
}

function addProcessStep() {
  if (!Array.isArray(curHome.value.processSteps)) curHome.value.processSteps = []
  const nextNum = String(curHome.value.processSteps.length + 1).padStart(2, '0')
  curHome.value.processSteps.push({ num: nextNum, title: '', desc: '' })
}

const heroImgArr = computed(() =>
  props.settings.heroImage
    ? [{ url: props.settings.heroImage, alt: props.settings.heroImageAlt || '' }]
    : [],
)

function onHeroImgUpdate(arr) {
  props.settings.heroImage = arr[0]?.url || ''
  props.settings.heroImageAlt = arr[0]?.alt || ''
}

const aboutImgArr = computed(() =>
  viAbout.value.image
    ? [{ url: viAbout.value.image, alt: curAbout.value.imageAlt || viAbout.value.imageAlt || '' }]
    : [],
)

function onAboutImgUpdate(arr) {
  viAbout.value.image = arr[0]?.url || ''
  curAbout.value.imageAlt = arr[0]?.alt || ''
  if (editLang.value === 'vi' || !viAbout.value.imageAlt) {
    viAbout.value.imageAlt = arr[0]?.alt || ''
  }
}

function resetCurrentPageDefaults() {
  if (activePage.value === 'theme') {
    if (!confirm('Khôi phục Giao diện & Màu sắc về mặc định (Limestone Atelier)?')) return
    props.settings.themeId = DEFAULT_THEME_ID
    props.settings.fontPreset = DEFAULT_FONT_PRESET_ID
    props.settings.customAccent = ''
    return
  }
  if (!confirm(`Khôi phục nội dung mặc định cho "${activePageLabel.value}" (${editLang.value.toUpperCase()})?`)) return
  const def =
    DEFAULT_PAGE_CONTENT_BY_LANG[editLang.value]?.[activePage.value] ||
    DEFAULT_PAGE_CONTENT_BY_LANG.vi[activePage.value]
  props.settings.pageContent[editLang.value][activePage.value] = deepClone(def)
}
</script>

<style scoped>
.panel-sub {
  margin: 4px 0 0;
  font-size: 0.86rem;
  color: var(--ink-muted);
}

.cms-lang-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 12px 14px;
  background: var(--bg-cream);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  margin-bottom: 16px;
}

.bar-label {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--ink-muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.lang-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.lang-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 11px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: #fff;
  color: var(--navy);
  font-size: 0.8rem;
  cursor: pointer;
}

.lang-pill strong {
  font-size: 0.72rem;
  color: var(--bronze);
}

.lang-pill.is-active {
  background: var(--navy);
  border-color: var(--navy);
  color: var(--ink-on-dark);
}

.lang-pill.is-active strong {
  color: var(--bronze-light);
}

.page-subtabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--border);
  padding-bottom: 12px;
}

.subtab-btn {
  padding: 8px 14px;
  border: 1px solid var(--border);
  background: var(--bg-cream-alt);
  color: var(--navy);
  font-size: 0.84rem;
  font-weight: 600;
  border-radius: var(--radius-sm);
  cursor: pointer;
}

.subtab-btn.is-active {
  background: var(--bronze);
  border-color: var(--bronze);
  color: #fff;
}

.page-form-stack {
  display: grid;
  gap: 18px;
}

.pages-split {
  display: grid;
  grid-template-columns: 1fr;
  gap: 22px;
  align-items: start;
}

.pages-split.has-preview {
  grid-template-columns: minmax(0, 0.92fr) minmax(440px, 1.08fr);
}

.pages-editor-col {
  min-width: 0;
}

[id^='cms-sec-'],
.pages-editor-col [data-hl] {
  scroll-margin-top: 86px;
}

.is-highlighted {
  border-color: var(--bronze) !important;
  box-shadow: 0 0 0 3px rgba(184, 142, 92, 0.28);
  border-radius: var(--radius-sm);
  transition: box-shadow 0.25s ease, border-color 0.25s ease;
}

@media (max-width: 1279px) {
  .pages-split.has-preview {
    grid-template-columns: 1fr;
  }
}

.hint-txt {
  color: var(--ink-subtle);
  font-size: 0.8rem;
}

.layout-order-list {
  display: grid;
  gap: 8px;
}

.layout-flip-move {
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}

.layout-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  background: #fff;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  cursor: grab;
  user-select: none;
  transition: border-color 0.16s ease, box-shadow 0.16s ease, background-color 0.16s ease;
}

.layout-row:hover {
  border-color: var(--border-bronze);
  box-shadow: 0 3px 10px rgba(20, 32, 48, 0.06);
}

.layout-row:active {
  cursor: grabbing;
}

.layout-row.is-dragging {
  background: rgba(184, 142, 92, 0.12);
  border: 1.5px dashed var(--bronze);
  box-shadow: 0 10px 24px rgba(20, 32, 48, 0.14);
  opacity: 0.92;
  cursor: grabbing;
}

.layout-row.is-hidden {
  opacity: 0.58;
  background: var(--bg-cream);
}

.layout-drag-handle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--ink-subtle);
  padding: 4px 2px;
  border-radius: 4px;
  cursor: grab;
  touch-action: none;
  flex-shrink: 0;
  transition: color 0.16s ease, background-color 0.16s ease;
}

.layout-row:hover .layout-drag-handle,
.layout-row.is-dragging .layout-drag-handle {
  color: var(--bronze);
  background: rgba(184, 142, 92, 0.12);
}

.layout-idx {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--navy);
  color: #fff;
  font-size: 0.75rem;
  font-weight: 700;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.layout-name {
  flex: 1;
  font-size: 0.88rem;
  color: var(--navy);
}

.layout-arrows {
  display: inline-flex;
  gap: 4px;
}

.form-grid-4 {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  align-items: end;
}

.check-card {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: #fff;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  font-size: 0.82rem;
  font-weight: 500;
  cursor: pointer;
}

.inline-repeater {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 8px;
}

.step-repeater-card {
  padding: 12px;
  background: #fff;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  margin-bottom: 10px;
}

.toggle-inline {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.82rem;
  font-weight: 500;
  color: var(--navy);
  cursor: pointer;
}

.mini-ctrl {
  padding: 5px 9px;
  font-size: 0.76rem;
  border: 1px solid var(--border-strong);
  background: #fff;
  border-radius: 4px;
  cursor: pointer;
}

.mini-ctrl:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.mini-ctrl--edit {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--navy);
  background: var(--bg-cream);
  border-color: var(--border-bronze);
  font-weight: 600;
  transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease;
}

.mini-ctrl--edit:hover {
  background: var(--bronze);
  border-color: var(--bronze);
  color: #fff;
}

.mini-ctrl--danger {
  color: #9f2d2d;
  border-color: rgba(159, 45, 45, 0.35);
}

@media (max-width: 900px) {
  .form-grid-4 {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 600px) {
  .form-grid-4 {
    grid-template-columns: 1fr;
  }
}
</style>
