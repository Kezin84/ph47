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
            aspect-hint="hero"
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

      <!-- 2.25 Quick Lead Inline Form -->
      <div id="cms-sec-quickLead" class="sub-card" data-hl="quickLead" data-hl-sec="quickLead" data-hl-label="Form thu lead nhanh 3 ô">
        <h4>2.2. Form thu SĐT/Zalo nhanh (ngay đầu Trang Chủ) — [{{ editLang.toUpperCase() }}]</h4>
        <div class="form-grid-2">
          <div class="field">
            <label>Eyebrow</label>
            <input v-model="curHome.quickLeadEyebrow" />
          </div>
          <div class="field">
            <label>Chữ nút bấm</label>
            <input v-model="curHome.quickLeadBtn" />
          </div>
        </div>
        <div class="field">
          <label>Tiêu đề Form</label>
          <input v-model="curHome.quickLeadTitle" />
        </div>
        <div class="field">
          <label>Mô tả ngắn</label>
          <textarea v-model="curHome.quickLeadDesc" rows="2"></textarea>
        </div>
        <div class="field" style="margin-bottom: 0">
          <label>Các lựa chọn “Loại công trình” (mỗi dòng 1 mục)</label>
          <textarea
            :value="(curHome.quickLeadTypes || []).join('\n')"
            rows="4"
            @input="curHome.quickLeadTypes = $event.target.value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean)"
          ></textarea>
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

      <!-- 6.5 Team / Personnel Profile on Homepage (Shared seamlessly with About Page) -->
      <div id="cms-sec-team" class="sub-card" data-hl="team" data-hl-sec="team" data-hl-label="Hồ sơ Nhân sự & Đội ngũ KTS">
        <div class="sub-card__head">
          <div>
            <h4>6.5. Khối Hồ sơ Nhân sự &amp; Đội ngũ KTS ({{ (settings.teamMembers || []).length }})</h4>
            <small class="hint-txt">Đồng bộ chung cả Trang Chủ và Trang Giới thiệu — sửa 1 nơi cập nhật cả 2 trang.</small>
          </div>
          <div style="display: flex; gap: 6px; flex-wrap: wrap">
            <button
              v-if="!(settings.teamMembers || []).length"
              type="button"
              class="btn btn--outline btn--sm"
              @click="seedSampleTeam"
            >
              Nạp 3 hồ sơ mẫu
            </button>
            <button type="button" class="btn btn--primary btn--sm" @click="addTeamMember">+ Thêm nhân sự</button>
          </div>
        </div>
        <div class="form-grid-2">
          <div class="field">
            <label>Eyebrow Hồ sơ Nhân sự [{{ editLang.toUpperCase() }}]</label>
            <input v-model="curHome.teamEyebrow" />
          </div>
          <div class="field">
            <label>Tiêu đề H2 Hồ sơ Nhân sự [{{ editLang.toUpperCase() }}]</label>
            <input v-model="curHome.teamTitle" />
          </div>
        </div>
        <div class="field">
          <label>Mô tả ngắn [{{ editLang.toUpperCase() }}]</label>
          <input v-model="curHome.teamDesc" />
        </div>

        <div
          v-for="(m, idx) in settings.teamMembers || []"
          :key="m.id || idx"
          class="step-repeater-card"
        >
          <div class="sub-card__head" style="margin-bottom: 10px">
            <strong style="font-size: 0.86rem; color: var(--navy)">
              {{ idx === 0 ? '★ #1 Hồ sơ Nổi bật (KTS Chủ trì — 2 cột):' : `#${idx + 1} Hồ sơ Cộng sự (Dạng ngang):` }}
              {{ m.name || 'Chưa nhập họ tên' }}
            </strong>
            <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap">
              <label class="toggle-inline">
                <input v-model="m.enabled" type="checkbox" style="width: auto" @change="markTeamManaged" /> Hiển thị
              </label>
              <button type="button" class="mini-ctrl" :disabled="idx === 0" @click="moveTeamMember(idx, -1)">↑</button>
              <button
                type="button"
                class="mini-ctrl"
                :disabled="idx === (settings.teamMembers || []).length - 1"
                @click="moveTeamMember(idx, 1)"
              >
                ↓
              </button>
              <button type="button" class="mini-ctrl mini-ctrl--danger" @click="removeTeamMember(idx)">Xóa</button>
            </div>
          </div>

          <div class="form-grid-3">
            <div class="field">
              <label>Họ tên / Chức danh nhóm *</label>
              <input v-model="m.name" placeholder="VD: KTS. Nguyễn Võ Đình Phương" @input="markTeamManaged" />
            </div>
            <div class="field">
              <label>Vai trò / Chức vụ</label>
              <input v-model="m.role" placeholder="VD: Founder & KTS Chủ trì" @input="markTeamManaged" />
            </div>
            <div class="field">
              <label>Số năm kinh nghiệm / Dấu ấn</label>
              <input v-model="m.experience" placeholder="VD: 8+ năm kinh nghiệm" @input="markTeamManaged" />
            </div>
          </div>
          <div class="form-grid-3">
            <div class="field">
              <label>Chứng chỉ hành nghề / Chuyên môn</label>
              <input v-model="m.license" placeholder="VD: Chủ trì Kiến trúc & Quy hoạch mặt bằng" @input="markTeamManaged" />
            </div>
            <div class="field">
              <label>Đào tạo / Trường / Bằng cấp (tùy chọn)</label>
              <input v-model="m.education" placeholder="VD: ĐH Kiến trúc TP.HCM" @input="markTeamManaged" />
            </div>
            <div class="field">
              <label>Dấu ấn / Số công trình (tùy chọn)</label>
              <input v-model="m.projectsCount" placeholder="VD: 120+ công trình nhà ở & nội thất" @input="markTeamManaged" />
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field">
              <label>Quan điểm nghề nghiệp / Trích dẫn ngắn (hiển thị đẹp nhất ở #1)</label>
              <input v-model="m.quote" placeholder="VD: Mỗi bản vẽ phải sống tốt với nắng gió trước khi đẹp trên 3D..." @input="markTeamManaged" />
            </div>
            <div class="field">
              <label>Link hồ sơ / Facebook / LinkedIn (tùy chọn)</label>
              <input v-model="m.profileUrl" placeholder="https://..." @input="markTeamManaged" />
            </div>
          </div>
          <div class="field">
            <label>Giới thiệu ngắn</label>
            <textarea v-model="m.bio" rows="2" placeholder="Kinh nghiệm, thế mạnh và cam kết với chủ nhà..." @input="markTeamManaged"></textarea>
          </div>
          <MultiImageUploader
            :model-value="m.avatar ? [{ url: m.avatar, alt: m.name, focal: m.avatarFocal || null }] : []"
            :multiple="false"
            aspect-hint="portrait"
            label="Ảnh chân dung nhân sự (WebP · bấm Căn khung ảnh để tránh cắt trán/mặt)"
            folder="team"
            :default-alt-prefix="m.name || 'KTS PH47 DESIGN'"
            @update:model-value="onTeamAvatarUpdate(m, $event)"
          />
        </div>
      </div>

      <!-- 6.8 Material & Brand Partners Ecosystem (Shared seamlessly with About Page) -->
      <div id="cms-sec-partners" class="sub-card" data-hl="partners" data-hl-sec="partners" data-hl-label="Đối tác & Thương hiệu vật liệu">
        <div class="sub-card__head">
          <div>
            <h4>6.8. Khối Đối tác &amp; Thương hiệu Đồng hành ({{ (settings.partners || []).length }})</h4>
            <small class="hint-txt">Đồng bộ chung cả Trang Chủ và Trang Giới thiệu — để trống logo sẽ tự hiển thị tên thương hiệu dạng tạp chí kiến trúc.</small>
          </div>
          <div style="display: flex; gap: 6px; flex-wrap: wrap">
            <button
              v-if="!(settings.partners || []).length"
              type="button"
              class="btn btn--outline btn--sm"
              @click="seedSamplePartners"
            >
              Nạp 8 đối tác mẫu
            </button>
            <button type="button" class="btn btn--primary btn--sm" @click="addPartner">+ Thêm đối tác</button>
          </div>
        </div>
        <div class="form-grid-2">
          <div class="field" data-hl="home.partnersEyebrow" data-hl-sec="partners" data-hl-label="Eyebrow Đối tác">
            <label>Eyebrow Đối tác [{{ editLang.toUpperCase() }}]</label>
            <input v-model="curHome.partnersEyebrow" />
          </div>
          <div class="field" data-hl="home.partnersTitle" data-hl-sec="partners" data-hl-label="Tiêu đề Đối tác">
            <label>Tiêu đề H2 Đối tác [{{ editLang.toUpperCase() }}]</label>
            <input v-model="curHome.partnersTitle" />
          </div>
        </div>
        <div class="field" data-hl="home.partnersDesc" data-hl-sec="partners" data-hl-label="Mô tả Đối tác">
          <label>Mô tả ngắn [{{ editLang.toUpperCase() }}]</label>
          <input v-model="curHome.partnersDesc" />
        </div>

        <div
          v-for="(p, pIdx) in settings.partners || []"
          :key="p.id || pIdx"
          class="step-repeater-card"
        >
          <div class="sub-card__head" style="margin-bottom: 10px">
            <strong style="font-size: 0.86rem; color: var(--navy)">
              #{{ String(pIdx + 1).padStart(2, '0') }} {{ p.name || 'Chưa nhập tên đối tác' }}
            </strong>
            <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap">
              <label class="toggle-inline">
                <input v-model="p.enabled" type="checkbox" style="width: auto" @change="markPartnersManaged" /> Hiển thị
              </label>
              <button type="button" class="mini-ctrl" :disabled="pIdx === 0" @click="movePartner(pIdx, -1)">↑</button>
              <button
                type="button"
                class="mini-ctrl"
                :disabled="pIdx === (settings.partners || []).length - 1"
                @click="movePartner(pIdx, 1)"
              >
                ↓
              </button>
              <button type="button" class="mini-ctrl mini-ctrl--danger" @click="removePartner(pIdx)">Xóa</button>
            </div>
          </div>

          <div class="form-grid-3">
            <div class="field">
              <label>Tên đối tác / Thương hiệu *</label>
              <input v-model="p.name" placeholder="VD: An Cường, Vicostone, Jotun..." @input="markPartnersManaged" />
            </div>
            <div class="field">
              <label>Lĩnh vực / Nhóm vật liệu</label>
              <input v-model="p.category" placeholder="VD: Vật liệu gỗ & Nội thất" @input="markPartnersManaged" />
            </div>
            <div class="field">
              <label>Website đối tác (tùy chọn)</label>
              <input v-model="p.url" placeholder="https://..." @input="markPartnersManaged" />
            </div>
          </div>
          <div class="field">
            <label>Mô tả ngắn vai trò hợp tác (tùy chọn)</label>
            <input v-model="p.note" placeholder="VD: Ván MDF lõi xanh chống ẩm, Laminate chuẩn châu Âu..." @input="markPartnersManaged" />
          </div>
          <MultiImageUploader
            :model-value="p.logo ? [{ url: p.logo, alt: p.name || 'Logo đối tác', focal: p.logoFocal || null }] : []"
            :multiple="false"
            aspect-hint="landscape"
            label="Logo đối tác (PNG/SVG/WebP nền trong suốt hoặc sáng — tùy chọn)"
            folder="partners"
            :default-alt-prefix="p.name || 'Đối tác PH47 DESIGN'"
            @update:model-value="onPartnerLogoUpdate(p, $event)"
          />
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

      <!-- 7.5 Testimonials & Construction Site Videos (Trust Proof CMS) -->
      <div id="cms-sec-testimonials" class="sub-card" data-hl="testimonials" data-hl-sec="testimonials" data-hl-label="Khối Đánh giá & Video công trường">
        <h4>7.5. Khách hàng nói gì &amp; Video Công trình thực tế</h4>
        <div class="form-grid-2">
          <div class="field">
            <label>Eyebrow [{{ editLang.toUpperCase() }}]</label>
            <input v-model="curHome.testimonialsEyebrow" />
          </div>
          <div class="field">
            <label>Tiêu đề H2 [{{ editLang.toUpperCase() }}]</label>
            <input v-model="curHome.testimonialsTitle" />
          </div>
        </div>
        <div class="form-grid-2">
          <div class="field">
            <label>Mô tả [{{ editLang.toUpperCase() }}]</label>
            <input v-model="curHome.testimonialsDesc" />
          </div>
          <div class="field">
            <label>Link trang Đánh giá Google Maps (để trống sẽ lấy Link Google Maps)</label>
            <input v-model="settings.googleReviewsUrl" placeholder="https://g.page/r/... hoặc link Google Maps" />
          </div>
        </div>

        <div class="sub-card__head" style="margin-top: 12px">
          <div>
            <strong>Danh sách Đánh giá từ Chủ nhà ({{ (settings.testimonials || []).length }})</strong>
            <small class="hint-txt" style="display: block">
              Chỉnh sửa lời nhận xét, gắn liên hệ (Facebook/Zalo/SĐT/Google Review) và gắn link công trình trên web cho từng card.
            </small>
          </div>
          <div style="display: flex; gap: 6px; flex-wrap: wrap">
            <button
              v-if="!(settings.testimonials || []).length"
              type="button"
              class="btn btn--outline btn--sm"
              @click="seedSampleTestimonials"
            >
              Nạp 3 card mẫu
            </button>
            <button type="button" class="btn btn--primary btn--sm" @click="addTestimonial">+ Thêm đánh giá mới</button>
          </div>
        </div>

        <label class="toggle-inline" style="margin-bottom: 12px; display: inline-flex">
          <input v-model="settings.showTestimonialProofStrip" type="checkbox" style="width: auto" />
          Hiển thị thêm dải 3 ô bảo chứng (Văn phòng · Hồ sơ · Google Maps) bên dưới các card đánh giá
        </label>

        <div
          v-for="(item, idx) in settings.testimonials || []"
          :key="item.id || idx"
          class="step-repeater-card"
        >
          <div class="sub-card__head" style="margin-bottom: 10px">
            <strong style="font-size: 0.86rem; color: var(--navy)">
              Card #{{ idx + 1 }}: {{ item.clientName || 'Chưa đặt tên chủ nhà' }}
            </strong>
            <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap">
              <label class="toggle-inline">
                <input v-model="item.enabled" type="checkbox" style="width: auto" @change="markTestimonialsManaged" /> Hiển thị
              </label>
              <button
                type="button"
                class="mini-ctrl"
                :disabled="idx === 0"
                title="Lên trên"
                @click="moveTestimonial(idx, -1)"
              >
                ↑
              </button>
              <button
                type="button"
                class="mini-ctrl"
                :disabled="idx === (settings.testimonials || []).length - 1"
                title="Xuống dưới"
                @click="moveTestimonial(idx, 1)"
              >
                ↓
              </button>
              <button
                type="button"
                class="mini-ctrl mini-ctrl--danger"
                @click="removeTestimonial(idx)"
              >
                Xóa
              </button>
            </div>
          </div>

          <div class="form-grid-3">
            <div class="field">
              <label>Tên chủ nhà *</label>
              <input v-model="item.clientName" placeholder="VD: Anh Minh Tuấn" @input="markTestimonialsManaged" />
            </div>
            <div class="field">
              <label>Khu vực / Phường</label>
              <input v-model="item.location" placeholder="VD: Phường 7, Tuy Hòa" @input="markTestimonialsManaged" />
            </div>
            <div class="field">
              <label>Loại công trình / Diện tích</label>
              <input v-model="item.projectType" placeholder="VD: Nhà phố 3 tầng · 275 m²" @input="markTestimonialsManaged" />
            </div>
          </div>

          <div class="form-grid-3">
            <div class="field">
              <label>Nhãn xác thực nguồn</label>
              <input v-model="item.sourceLabel" placeholder="VD: Đã bàn giao · Google Maps" @input="markTestimonialsManaged" />
            </div>
            <div class="field">
              <label>Số sao (1–5)</label>
              <input v-model.number="item.rating" type="number" min="1" max="5" @input="markTestimonialsManaged" />
            </div>
            <div class="field">
              <label>Liên kết Dự án trên web (tùy chọn)</label>
              <select v-model="item.projectSlug" @change="markTestimonialsManaged">
                <option value="">— Không gắn dự án —</option>
                <option v-for="prj in adminProjects" :key="prj.id || prj.slug" :value="prj.slug">
                  {{ prj.title }}
                </option>
              </select>
            </div>
          </div>

          <div class="field">
            <label>Lời nhận xét của chủ nhà *</label>
            <textarea
              v-model="item.quote"
              rows="3"
              placeholder="Nhập hoặc chỉnh sửa lời nhận xét thực tế của chủ nhà..."
              @input="markTestimonialsManaged"
            ></textarea>
          </div>

          <!-- Attached Contact / Verification Link for this Client Card -->
          <div
            style="padding: 10px 12px; border-radius: 8px; background: var(--bg-cream); border: 1px solid var(--border); margin-bottom: 12px"
          >
            <div style="font-size: 0.78rem; font-weight: 700; color: var(--navy); margin-bottom: 8px">
              Gắn thông tin liên hệ / nguồn xác thực cho card này (bỏ trống nếu không dùng)
            </div>
            <div class="form-grid-3">
              <div class="field" style="margin-bottom: 0">
                <label>Loại liên hệ / nguồn</label>
                <select v-model="item.contactType" @change="markTestimonialsManaged">
                  <option v-for="ct in TESTIMONIAL_CONTACT_TYPES" :key="ct.value" :value="ct.value">
                    {{ ct.label }}
                  </option>
                </select>
              </div>
              <div class="field" style="margin-bottom: 0">
                <label>Tên nút hiển thị</label>
                <input
                  v-model="item.contactLabel"
                  placeholder="VD: Xem Facebook chủ nhà / Ghé quán"
                  @input="markTestimonialsManaged"
                />
              </div>
              <div class="field" style="margin-bottom: 0">
                <label>Đường dẫn URL hoặc SĐT</label>
                <input
                  v-model="item.contactValue"
                  :placeholder="getTestimonialContactPlaceholder(item.contactType)"
                  @input="markTestimonialsManaged"
                />
              </div>
            </div>
          </div>

          <div class="form-grid-2">
            <div class="field">
              <label>Link Video ngắn thực tế (TikTok / YouTube / MP4 — tùy chọn)</label>
              <input
                v-model="item.videoUrl"
                placeholder="https://www.tiktok.com/... hoặc YouTube Shorts"
                @input="markTestimonialsManaged"
              />
            </div>
            <div class="field">
              <label>Nút chuyển đổi nhanh trên card</label>
              <label class="toggle-inline" style="padding-top: 8px">
                <input
                  v-model="item.showConsultCta"
                  type="checkbox"
                  style="width: auto"
                  @change="markTestimonialsManaged"
                />
                Hiện nút “Hỏi giá mẫu giống nhà này”
              </label>
            </div>
          </div>

          <div class="form-grid-2">
            <MultiImageUploader
              :model-value="item.photoUrl ? [{ url: item.photoUrl, alt: item.photoAlt || item.clientName, focal: item.photoFocal || null }] : []"
              :multiple="false"
              aspect-hint="landscape"
              label="Ảnh công trình của chủ nhà (tùy chọn)"
              folder="testimonials"
              :default-alt-prefix="item.clientName || 'Công trình PH47 DESIGN'"
              @update:model-value="onTestimonialPhotoUpdate(item, $event)"
            />
            <MultiImageUploader
              :model-value="item.avatarUrl ? [{ url: item.avatarUrl, alt: item.clientName, focal: item.avatarFocal || null }] : []"
              :multiple="false"
              aspect-hint="avatar"
              label="Avatar chân dung chủ nhà (tùy chọn)"
              folder="testimonials"
              :default-alt-prefix="item.clientName || 'Chủ nhà PH47 DESIGN'"
              @update:model-value="onTestimonialAvatarUpdate(item, $event)"
            />
          </div>
        </div>

        <div class="sub-card__head" style="margin-top: 18px; padding-top: 14px; border-top: 1px dashed var(--border)">
          <div>
            <strong>Video Công trường thực tế (TikTok / YouTube Shorts / MP4 — {{ (settings.fieldVideos || []).length }})</strong>
            <small class="hint-txt" style="display: block">Nhúng 2–3 video quay công trình đang thi công hoặc bàn giao để tăng độ tin cậy.</small>
          </div>
          <button type="button" class="btn btn--outline btn--sm" @click="addFieldVideo">+ Thêm video công trường</button>
        </div>

        <div
          v-for="(vid, vIdx) in settings.fieldVideos || []"
          :key="vid.id || vIdx"
          class="step-repeater-card"
        >
          <div class="form-grid-3">
            <div class="field">
              <label>Tiêu đề video *</label>
              <input v-model="vid.title" placeholder="VD: Bàn giao nhà phố 3 tầng Phường 9 Tuy Hòa" />
            </div>
            <div class="field">
              <label>Khu vực</label>
              <input v-model="vid.location" placeholder="VD: Tuy Hòa, Đắk Lắk" />
            </div>
            <div class="field">
              <label>Nền tảng</label>
              <select v-model="vid.platform">
                <option value="TikTok">TikTok</option>
                <option value="YouTube Shorts">YouTube Shorts</option>
                <option value="Reels">Facebook Reels</option>
                <option value="Video">Video MP4</option>
              </select>
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field" style="margin-bottom: 0">
              <label>Link Video (TikTok / YouTube / Cloudinary MP4) *</label>
              <input v-model="vid.url" placeholder="https://www.tiktok.com/@.../video/... hoặc https://youtube.com/shorts/..." />
            </div>
            <div class="field" style="margin-bottom: 0">
              <label>Hiển thị</label>
              <div style="display: flex; align-items: center; gap: 10px; padding-top: 6px">
                <label class="toggle-inline">
                  <input v-model="vid.enabled" type="checkbox" style="width: auto" /> Bật video này
                </label>
                <button
                  type="button"
                  class="mini-ctrl mini-ctrl--danger"
                  style="margin-left: auto"
                  @click="settings.fieldVideos.splice(vIdx, 1)"
                >
                  Xóa
                </button>
              </div>
            </div>
          </div>
          <div style="margin-top: 8px">
            <MultiImageUploader
              :model-value="vid.posterUrl ? [{ url: vid.posterUrl, alt: vid.title }] : []"
              :multiple="false"
              label="Ảnh bìa Thumbnail (tùy chọn — YouTube tự lấy sẵn nếu để trống)"
              folder="videos"
              :default-alt-prefix="vid.title || 'Video công trình PH47'"
              @update:model-value="vid.posterUrl = $event?.[0]?.url || ''"
            />
          </div>
        </div>
      </div>

      <!-- 7.8 Home FAQ Accordion + FAQPage Schema -->
      <div id="cms-sec-faq" class="sub-card" data-hl="faq" data-hl-sec="faq" data-hl-label="Câu hỏi thường gặp FAQ">
        <div class="sub-card__head">
          <div>
            <h4>7.8. Khối Hỏi đáp (FAQ &amp; Schema FAQPage) — [{{ editLang.toUpperCase() }}]</h4>
            <small class="hint-txt">Tự động sinh JSON-LD Schema FAQPage đồng bộ cả Frontend lẫn Edge SSR.</small>
          </div>
          <button type="button" class="btn btn--outline btn--sm" @click="addHomeFaq">+ Thêm câu hỏi</button>
        </div>
        <div class="form-grid-2">
          <div class="field">
            <label>Eyebrow FAQ</label>
            <input v-model="curHome.faqEyebrow" />
          </div>
          <div class="field">
            <label>Tiêu đề H2 FAQ</label>
            <input v-model="curHome.faqTitle" />
          </div>
        </div>
        <div class="field">
          <label>Mô tả ngắn</label>
          <input v-model="curHome.faqDesc" />
        </div>
        <div
          v-for="(fq, fIdx) in curHome.faqs || []"
          :key="fIdx"
          class="step-repeater-card"
        >
          <div class="inline-repeater" style="margin-bottom: 6px">
            <input v-model="fq.q" placeholder="Câu hỏi chủ nhà thường hỏi..." />
            <button type="button" class="mini-ctrl mini-ctrl--danger" @click="curHome.faqs.splice(fIdx, 1)">Xóa</button>
          </div>
          <textarea v-model="fq.a" rows="2" placeholder="Câu trả lời minh bạch, rõ ràng..."></textarea>
        </div>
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
        <div class="field" data-hl="about.subtitle" data-hl-label="Mô tả Banner Giới thiệu">
          <label>Mô tả phụ Banner</label>
          <textarea v-model="curAbout.subtitle" rows="2"></textarea>
        </div>
        <div class="page-banner-upload-box">
          <MultiImageUploader
            :model-value="getPageBannerArr('about')"
            :multiple="false"
            aspect-hint="hero"
            :allow-brightness="true"
            label="Ảnh nền Banner trang Giới thiệu (tùy chọn — bỏ trống tự lấy ảnh Studio/Hero)"
            folder="banners"
            default-alt-prefix="Banner Trang Giới thiệu PH47 DESIGN"
            @update:model-value="onPageBannerUpdate('about', $event)"
          />
        </div>
      </div>

      <div class="sub-card">
        <h4>Triết lý &amp; Câu chuyện Studio — [{{ editLang.toUpperCase() }}]</h4>
        <div data-hl="about.image" data-hl-label="Ảnh đại diện Studio">
          <MultiImageUploader
            :model-value="aboutImgArr"
            :multiple="false"
            aspect-hint="landscape"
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

      <!-- About: Architect Team Members CMS -->
      <div class="sub-card">
        <div class="sub-card__head">
          <div>
            <h4>Đội ngũ Kiến trúc sư &amp; Nhân sự chủ chốt ({{ (settings.teamMembers || []).length }})</h4>
            <small class="hint-txt">Nếu để trống, trang Giới thiệu sẽ tự hiển thị hồ sơ KTS từ mục Tác giả Blog.</small>
          </div>
          <button type="button" class="btn btn--outline btn--sm" @click="addTeamMember">+ Thêm thành viên</button>
        </div>
        <div class="form-grid-2">
          <div class="field">
            <label>Eyebrow Đội ngũ [{{ editLang.toUpperCase() }}]</label>
            <input v-model="curAbout.teamEyebrow" />
          </div>
          <div class="field">
            <label>Tiêu đề H2 Đội ngũ [{{ editLang.toUpperCase() }}]</label>
            <input v-model="curAbout.teamTitle" />
          </div>
        </div>
        <div class="field">
          <label>Mô tả ngắn Đội ngũ [{{ editLang.toUpperCase() }}]</label>
          <input v-model="curAbout.teamDesc" />
        </div>

        <div
          v-for="(m, idx) in settings.teamMembers || []"
          :key="m.id || idx"
          class="step-repeater-card"
        >
          <div class="form-grid-3">
            <div class="field">
              <label>Họ và tên đầy đủ *</label>
              <input v-model="m.name" placeholder="VD: KTS. Nguyễn Võ Đình Phương" @input="markTeamManaged" />
            </div>
            <div class="field">
              <label>Chức danh</label>
              <input v-model="m.role" placeholder="VD: Founder & KTS Chủ trì" @input="markTeamManaged" />
            </div>
            <div class="field">
              <label>Kinh nghiệm</label>
              <input v-model="m.experience" placeholder="VD: 10+ năm kinh nghiệm" @input="markTeamManaged" />
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field">
              <label>Chứng chỉ hành nghề / Chuyên môn (tùy chọn)</label>
              <input v-model="m.license" placeholder="VD: CCHN Thiết kế Kiến trúc Hạng II" @input="markTeamManaged" />
            </div>
            <div class="field">
              <label>Trạng thái</label>
              <div style="display: flex; align-items: center; gap: 10px; padding-top: 6px">
                <label class="toggle-inline">
                  <input v-model="m.enabled" type="checkbox" style="width: auto" @change="markTeamManaged" /> Hiển thị
                </label>
                <button
                  type="button"
                  class="mini-ctrl mini-ctrl--danger"
                  style="margin-left: auto"
                  @click="removeTeamMember(idx)"
                >
                  Xóa
                </button>
              </div>
            </div>
          </div>
          <div class="field">
            <label>Giới thiệu ngắn</label>
            <textarea v-model="m.bio" rows="2" placeholder="Triết lý thiết kế và kinh nghiệm thực tế..." @input="markTeamManaged"></textarea>
          </div>
          <MultiImageUploader
            :model-value="m.avatar ? [{ url: m.avatar, alt: m.name, focal: m.avatarFocal || null }] : []"
            :multiple="false"
            aspect-hint="portrait"
            label="Ảnh chân dung KTS (WebP)"
            folder="team"
            :default-alt-prefix="m.name || 'KTS PH47 DESIGN'"
            @update:model-value="onTeamAvatarUpdate(m, $event)"
          />
        </div>
      </div>

      <!-- About: Studio 163 Nguyen Hue & CNC Workshop Photo Gallery -->
      <div class="sub-card">
        <div class="sub-card__head">
          <div>
            <h4>Thư viện ảnh Studio 163 Nguyễn Huệ &amp; Xưởng CNC ({{ (settings.studioGallery || []).length }})</h4>
            <small class="hint-txt">Upload ảnh thật văn phòng làm việc, đội ngũ và xưởng sản xuất CNC để tạo niềm tin cho khách hàng.</small>
          </div>
          <button type="button" class="btn btn--outline btn--sm" @click="addStudioPhoto">+ Thêm ảnh Studio/Xưởng</button>
        </div>
        <div class="form-grid-2">
          <div class="field">
            <label>Eyebrow Gallery [{{ editLang.toUpperCase() }}]</label>
            <input v-model="curAbout.studioGalleryEyebrow" />
          </div>
          <div class="field">
            <label>Tiêu đề H2 Gallery [{{ editLang.toUpperCase() }}]</label>
            <input v-model="curAbout.studioGalleryTitle" />
          </div>
        </div>
        <div
          v-for="(g, gIdx) in settings.studioGallery || []"
          :key="g.id || gIdx"
          class="step-repeater-card"
        >
          <div class="form-grid-3">
            <div class="field">
              <label>Nhãn phân loại</label>
              <select v-model="g.tag">
                <option value="Studio 163 Nguyễn Huệ">Studio 163 Nguyễn Huệ</option>
                <option value="Xưởng CNC Nội thất">Xưởng CNC Nội thất</option>
                <option value="Đội ngũ làm việc">Đội ngũ làm việc</option>
                <option value="Giám sát công trường">Giám sát công trường</option>
              </select>
            </div>
            <div class="field" style="grid-column: span 2">
              <label>Chú thích ảnh</label>
              <div style="display: flex; gap: 8px">
                <input v-model="g.caption" placeholder="VD: Không gian tiếp khách & trưng bày mẫu vật liệu tại 163 Nguyễn Huệ" />
                <button type="button" class="mini-ctrl mini-ctrl--danger" @click="settings.studioGallery.splice(gIdx, 1)">Xóa</button>
              </div>
            </div>
          </div>
          <MultiImageUploader
            :model-value="g.url ? [{ url: g.url, alt: g.alt || g.caption, focal: g.focal || null }] : []"
            :multiple="false"
            aspect-hint="landscape"
            label="Ảnh chụp thực tế"
            folder="studio"
            :default-alt-prefix="g.caption || g.tag || 'PH47 DESIGN Studio'"
            @update:model-value="onStudioPhotoUpdate(g, $event)"
          />
        </div>
      </div>

      <!-- Partners Section on About Page (Synced seamlessly with Homepage Partners) -->
      <div class="sub-card" data-hl="partners" data-hl-sec="partners" data-hl-label="Khối Đối tác Trang Giới thiệu">
        <div class="sub-card__head">
          <div>
            <h4>Đối tác &amp; Thương hiệu Đồng hành — Trang Giới thiệu ({{ (settings.partners || []).length }})</h4>
            <small class="hint-txt">Danh sách đối tác dùng chung với Trang Chủ; tiêu đề &amp; nút bật/tắt tùy chỉnh riêng cho Trang Giới thiệu.</small>
          </div>
          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap">
            <label class="toggle-inline">
              <input v-model="viAbout.showPartnersSection" type="checkbox" style="width: auto" />
              Hiển thị trên Trang Giới thiệu
            </label>
            <button
              v-if="!(settings.partners || []).length"
              type="button"
              class="btn btn--outline btn--sm"
              @click="seedSamplePartners"
            >
              Nạp 8 đối tác mẫu
            </button>
            <button type="button" class="btn btn--primary btn--sm" @click="addPartner">+ Thêm đối tác</button>
          </div>
        </div>
        <div class="form-grid-2">
          <div class="field" data-hl="about.partnersEyebrow" data-hl-label="Eyebrow Đối tác">
            <label>Eyebrow Đối tác [{{ editLang.toUpperCase() }}]</label>
            <input v-model="curAbout.partnersEyebrow" />
          </div>
          <div class="field" data-hl="about.partnersTitle" data-hl-label="Tiêu đề Đối tác">
            <label>Tiêu đề H2 Đối tác [{{ editLang.toUpperCase() }}]</label>
            <input v-model="curAbout.partnersTitle" />
          </div>
        </div>
        <div class="field" data-hl="about.partnersDesc" data-hl-label="Mô tả Đối tác">
          <label>Mô tả ngắn [{{ editLang.toUpperCase() }}]</label>
          <input v-model="curAbout.partnersDesc" />
        </div>

        <div
          v-for="(p, pIdx) in settings.partners || []"
          :key="`about-${p.id || pIdx}`"
          class="step-repeater-card"
        >
          <div class="sub-card__head" style="margin-bottom: 10px">
            <strong style="font-size: 0.86rem; color: var(--navy)">
              #{{ String(pIdx + 1).padStart(2, '0') }} {{ p.name || 'Chưa nhập tên đối tác' }}
            </strong>
            <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap">
              <label class="toggle-inline">
                <input v-model="p.enabled" type="checkbox" style="width: auto" @change="markPartnersManaged" /> Hiển thị
              </label>
              <button type="button" class="mini-ctrl" :disabled="pIdx === 0" @click="movePartner(pIdx, -1)">↑</button>
              <button
                type="button"
                class="mini-ctrl"
                :disabled="pIdx === (settings.partners || []).length - 1"
                @click="movePartner(pIdx, 1)"
              >
                ↓
              </button>
              <button type="button" class="mini-ctrl mini-ctrl--danger" @click="removePartner(pIdx)">Xóa</button>
            </div>
          </div>

          <div class="form-grid-3">
            <div class="field">
              <label>Tên đối tác / Thương hiệu *</label>
              <input v-model="p.name" placeholder="VD: An Cường, Vicostone, Jotun..." @input="markPartnersManaged" />
            </div>
            <div class="field">
              <label>Lĩnh vực / Nhóm vật liệu</label>
              <input v-model="p.category" placeholder="VD: Vật liệu gỗ & Nội thất" @input="markPartnersManaged" />
            </div>
            <div class="field">
              <label>Website đối tác (tùy chọn)</label>
              <input v-model="p.url" placeholder="https://..." @input="markPartnersManaged" />
            </div>
          </div>
          <div class="field">
            <label>Mô tả ngắn vai trò hợp tác (tùy chọn)</label>
            <input v-model="p.note" placeholder="VD: Ván MDF lõi xanh chống ẩm, Laminate chuẩn châu Âu..." @input="markPartnersManaged" />
          </div>
          <MultiImageUploader
            :model-value="p.logo ? [{ url: p.logo, alt: p.name || 'Logo đối tác', focal: p.logoFocal || null }] : []"
            :multiple="false"
            aspect-hint="landscape"
            label="Logo đối tác (PNG/SVG/WebP nền trong suốt hoặc sáng — tùy chọn)"
            folder="partners"
            :default-alt-prefix="p.name || 'Đối tác PH47 DESIGN'"
            @update:model-value="onPartnerLogoUpdate(p, $event)"
          />
        </div>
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
        <div v-if="activeSimpleBannerKey" class="page-banner-upload-box">
          <MultiImageUploader
            :model-value="getPageBannerArr(activeSimpleBannerKey)"
            :multiple="false"
            aspect-hint="hero"
            :allow-brightness="true"
            :label="`Ảnh nền Banner ${activePageLabel} (tùy chọn)`"
            folder="banners"
            :default-alt-prefix="`Banner ${activePageLabel} PH47 DESIGN`"
            @update:model-value="onPageBannerUpdate(activeSimpleBannerKey, $event)"
          />
          <small class="hint-txt">{{ activeSimpleBannerHint }}</small>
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
        <div v-if="activePage === 'projectsPage'" class="sub-card" style="margin-top: 16px; margin-bottom: 0">
          <div class="sub-card__head">
            <div>
              <h4>Bộ bản vẽ bàn giao mặc định — Trang Chi tiết Dự án ({{ (curProjectDeliverables.items || []).length }} mục)</h4>
              <small class="hint-txt">
                Áp dụng chung cho mọi trang Chi tiết Dự án. Từng dự án cụ thể vẫn có thể ghi đè riêng trong tab Quản lý Dự án.
              </small>
            </div>
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap">
              <label class="toggle-inline">
                <input
                  v-model="curProjectDeliverables.enabled"
                  type="checkbox"
                  style="width: auto"
                  @change="markDeliverablesManaged"
                />
                Hiển thị khối này
              </label>
              <button type="button" class="btn btn--outline btn--sm" @click="resetDefaultDeliverables">
                Khôi phục 4 mục mẫu
              </button>
              <button type="button" class="btn btn--outline btn--sm" @click="addGlobalDeliverable">
                + Thêm hạng mục
              </button>
            </div>
          </div>

          <div class="form-grid-2">
            <div class="field">
              <label>Nhãn phụ (Eyebrow)</label>
              <input
                v-model="curProjectDeliverables.eyebrow"
                placeholder="VD: HỒ SƠ BÀN GIAO TIÊU CHUẨN"
                @input="markDeliverablesManaged"
              />
            </div>
            <div class="field">
              <label>Tiêu đề khối (H3)</label>
              <input
                v-model="curProjectDeliverables.title"
                placeholder="VD: Bộ bản vẽ bạn nhận được khi triển khai mẫu này"
                @input="markDeliverablesManaged"
              />
            </div>
          </div>

          <div
            v-for="(item, dIdx) in curProjectDeliverables.items || []"
            :key="dIdx"
            class="step-repeater-card"
          >
            <div class="step-repeater-head">
              <strong style="font-size: 0.82rem; color: var(--navy)">
                Hạng mục {{ String(dIdx + 1).padStart(2, '0') }}
              </strong>
              <div style="display: flex; align-items: center; gap: 6px; margin-left: auto">
                <button
                  type="button"
                  class="mini-ctrl"
                  :disabled="dIdx === 0"
                  title="Đưa lên"
                  @click="moveGlobalDeliverable(dIdx, -1)"
                >
                  ↑
                </button>
                <button
                  type="button"
                  class="mini-ctrl"
                  :disabled="dIdx === (curProjectDeliverables.items || []).length - 1"
                  title="Đưa xuống"
                  @click="moveGlobalDeliverable(dIdx, 1)"
                >
                  ↓
                </button>
                <button
                  type="button"
                  class="mini-ctrl mini-ctrl--danger"
                  @click="removeGlobalDeliverable(dIdx)"
                >
                  Xóa
                </button>
              </div>
            </div>
            <div class="field" style="margin-bottom: 8px">
              <label>Tên hạng mục bản vẽ *</label>
              <input
                v-model="item.title"
                placeholder="VD: Mặt bằng & 3D Ngoại thất"
                @input="markDeliverablesManaged"
              />
            </div>
            <div class="field" style="margin-bottom: 0">
              <label>Mô tả ngắn gọn</label>
              <textarea
                v-model="item.desc"
                rows="2"
                placeholder="Mô tả những gì chủ nhà nhận được ở hạng mục này..."
                @input="markDeliverablesManaged"
              ></textarea>
            </div>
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
import {
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TESTIMONIALS,
  DEFAULT_TEAM_MEMBERS,
  DEFAULT_PARTNERS,
  DEFAULT_PROJECT_DELIVERABLES,
  TESTIMONIAL_CONTACT_TYPES,
  normalizePageBanners,
  normalizeProjectDeliverables,
} from '../../shared/siteDefaults.js'
import { useSiteStore } from '../services/cmsService.js'

const siteStore = useSiteStore()
const adminProjects = computed(() =>
  (Array.isArray(siteStore.projects) ? siteStore.projects : []).filter((p) => p && p.slug),
)

const DEFAULT_HERO_IMAGE = DEFAULT_SITE_SETTINGS.heroImage || '/images/mau-nha-dep-villa-bien-hoa-01.webp'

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
  quickLead: 'Form thu SĐT/Zalo nhanh (3 ô)',
  showcase: 'Dải Showcase Chuyển động',
  manifesto: 'Triết lý Không gian',
  projects: 'Công trình Tiêu biểu',
  testimonials: 'Khách hàng nói gì & Video công trường',
  products: 'Sản phẩm Nội thất',
  process: 'Quy trình Thiết kế (Nền tối)',
  team: 'Hồ sơ Nhân sự & Đội ngũ KTS',
  partners: 'Đối tác & Thương hiệu vật liệu',
  pricing: 'Bảng giá, Ưu đãi & Khái toán xây nhà',
  faq: 'Hỏi đáp FAQ (+ Schema FAQPage)',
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
    } else {
      for (const secKey of DEFAULT_HOME_SECTION_ORDER) {
        if (target.visible[secKey] === undefined) target.visible[secKey] = true
      }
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

const SIMPLE_TAB_TO_BANNER_KEY = {
  projectsPage: 'projects',
  productsPage: 'products',
  blogPage: 'blog',
  contactPage: 'contact',
  fengShuiPage: 'fengshui',
}

const BANNER_HINTS = {
  projects:
    'Bỏ trống sẽ tự lấy ảnh bìa dự án đầu tiên. Khi khách bấm lọc danh mục hoặc click vào 1 dự án, banner sẽ tự động đổi sang ảnh bìa của mục đó.',
  products:
    'Bỏ trống sẽ tự lấy ảnh bìa sản phẩm đầu tiên. Khi khách bấm lọc danh mục sản phẩm, banner sẽ tự đổi theo ảnh bìa sản phẩm đầu tiên của danh mục.',
  blog:
    'Bỏ trống sẽ tự lấy ảnh bìa bài viết ghim/mới nhất. Khi khách bấm lọc chuyên mục Blog, banner sẽ tự đổi theo ảnh bìa bài viết đầu tiên của chuyên mục.',
  contact: 'Bỏ trống sẽ tự dùng ảnh Studio (nếu có) hoặc ảnh Hero mặc định.',
  fengshui: 'Bỏ trống sẽ tự dùng ảnh Hero làm nền không khí dịu nhẹ phía sau thanh chọn mục đích.',
}

const activeSimpleBannerKey = computed(() => SIMPLE_TAB_TO_BANNER_KEY[activePage.value] || '')
const activeSimpleBannerHint = computed(() => BANNER_HINTS[activeSimpleBannerKey.value] || '')

function getPageBannerArr(bannerKey) {
  const entry = props.settings.pageBanners?.[bannerKey]
  if (!entry?.image) return []
  return [{ url: entry.image, alt: `Banner ${bannerKey}`, focal: entry.focal || null }]
}

function onPageBannerUpdate(bannerKey, arr) {
  if (!props.settings.pageBanners || typeof props.settings.pageBanners !== 'object') {
    props.settings.pageBanners = normalizePageBanners()
  }
  const first = Array.isArray(arr) ? arr[0] : null
  props.settings.pageBanners[bannerKey] = {
    image: first?.url || '',
    focal: first?.focal || null,
  }
}

const curProjectDeliverables = computed(() => {
  if (!props.settings.projectDeliverables || typeof props.settings.projectDeliverables !== 'object') {
    props.settings.projectDeliverables = normalizeProjectDeliverables(
      null,
      Boolean(props.settings.projectDeliverablesManaged),
    )
  }
  if (!Array.isArray(props.settings.projectDeliverables.items)) {
    props.settings.projectDeliverables.items = []
  }
  return props.settings.projectDeliverables
})

function markDeliverablesManaged() {
  props.settings.projectDeliverablesManaged = true
}

function resetDefaultDeliverables() {
  props.settings.projectDeliverables = {
    enabled: DEFAULT_PROJECT_DELIVERABLES.enabled,
    eyebrow: DEFAULT_PROJECT_DELIVERABLES.eyebrow,
    title: DEFAULT_PROJECT_DELIVERABLES.title,
    items: deepClone(DEFAULT_PROJECT_DELIVERABLES.items),
  }
  props.settings.projectDeliverablesManaged = true
}

function addGlobalDeliverable() {
  curProjectDeliverables.value.items.push({ title: '', desc: '' })
  props.settings.projectDeliverablesManaged = true
}

function moveGlobalDeliverable(idx, delta) {
  const arr = curProjectDeliverables.value.items
  const target = idx + delta
  if (target < 0 || target >= arr.length) return
  const [row] = arr.splice(idx, 1)
  arr.splice(target, 0, row)
  props.settings.projectDeliverablesManaged = true
}

function removeGlobalDeliverable(idx) {
  curProjectDeliverables.value.items.splice(idx, 1)
  props.settings.projectDeliverablesManaged = true
}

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

function addHomeFaq() {
  if (!Array.isArray(curHome.value.faqs)) curHome.value.faqs = []
  curHome.value.faqs.push({ q: '', a: '' })
}

function markTestimonialsManaged() {
  props.settings.testimonialsManaged = true
}

function getTestimonialContactPlaceholder(type) {
  return TESTIMONIAL_CONTACT_TYPES.find((x) => x.value === type)?.placeholder || 'https://...'
}

function seedSampleTestimonials() {
  props.settings.testimonials = deepClone(DEFAULT_TESTIMONIALS)
  props.settings.testimonialsManaged = true
}

function addTestimonial() {
  if (!Array.isArray(props.settings.testimonials)) props.settings.testimonials = []
  props.settings.testimonialsManaged = true
  props.settings.testimonials.push({
    id: `testi-${Date.now().toString(36)}`,
    clientName: '',
    location: '',
    projectType: '',
    sourceLabel: 'Chủ nhà đã bàn giao',
    quote: '',
    rating: 5,
    avatarUrl: '',
    photoUrl: '',
    photoAlt: '',
    videoUrl: '',
    projectSlug: '',
    contactType: '',
    contactLabel: '',
    contactValue: '',
    showConsultCta: true,
    enabled: true,
  })
}

function moveTestimonial(idx, delta) {
  const arr = props.settings.testimonials
  if (!Array.isArray(arr)) return
  const target = idx + delta
  if (target < 0 || target >= arr.length) return
  props.settings.testimonialsManaged = true
  const [row] = arr.splice(idx, 1)
  arr.splice(target, 0, row)
}

function removeTestimonial(idx) {
  if (!Array.isArray(props.settings.testimonials)) return
  props.settings.testimonialsManaged = true
  props.settings.testimonials.splice(idx, 1)
}

function onTestimonialPhotoUpdate(item, arr) {
  props.settings.testimonialsManaged = true
  item.photoUrl = arr?.[0]?.url || ''
  item.photoAlt = arr?.[0]?.alt || ''
  item.photoFocal = arr?.[0]?.focal || null
}

function onTestimonialAvatarUpdate(item, arr) {
  props.settings.testimonialsManaged = true
  item.avatarUrl = arr?.[0]?.url || ''
  item.avatarFocal = arr?.[0]?.focal || null
}

function onTeamAvatarUpdate(member, arr) {
  props.settings.teamMembersManaged = true
  member.avatar = arr?.[0]?.url || ''
  member.avatarFocal = arr?.[0]?.focal || null
}

function addFieldVideo() {
  if (!Array.isArray(props.settings.fieldVideos)) props.settings.fieldVideos = []
  props.settings.fieldVideos.push({
    id: `vid-${Date.now().toString(36)}`,
    title: '',
    location: '',
    platform: 'TikTok',
    url: '',
    posterUrl: '',
    enabled: true,
  })
}

function markTeamManaged() {
  props.settings.teamMembersManaged = true
}

function seedSampleTeam() {
  props.settings.teamMembers = deepClone(DEFAULT_TEAM_MEMBERS)
  props.settings.teamMembersManaged = true
}

function addTeamMember() {
  if (!Array.isArray(props.settings.teamMembers)) props.settings.teamMembers = []
  props.settings.teamMembersManaged = true
  props.settings.teamMembers.push({
    id: `team-${Date.now().toString(36)}`,
    name: '',
    role: 'Kiến trúc sư Chủ trì',
    experience: '',
    license: '',
    education: '',
    projectsCount: '',
    quote: '',
    bio: '',
    avatar: '',
    avatarFocal: null,
    profileUrl: '',
    enabled: true,
  })
}

function moveTeamMember(idx, delta) {
  const arr = props.settings.teamMembers
  if (!Array.isArray(arr)) return
  const target = idx + delta
  if (target < 0 || target >= arr.length) return
  props.settings.teamMembersManaged = true
  const [row] = arr.splice(idx, 1)
  arr.splice(target, 0, row)
}

function removeTeamMember(idx) {
  if (!Array.isArray(props.settings.teamMembers)) return
  props.settings.teamMembersManaged = true
  props.settings.teamMembers.splice(idx, 1)
}

function markPartnersManaged() {
  props.settings.partnersManaged = true
}

function seedSamplePartners() {
  props.settings.partners = deepClone(DEFAULT_PARTNERS)
  props.settings.partnersManaged = true
}

function addPartner() {
  if (!Array.isArray(props.settings.partners)) props.settings.partners = []
  props.settings.partnersManaged = true
  props.settings.partners.push({
    id: `partner-${Date.now().toString(36)}`,
    name: '',
    category: '',
    note: '',
    logo: '',
    logoFocal: null,
    url: '',
    enabled: true,
  })
}

function movePartner(idx, delta) {
  const arr = props.settings.partners
  if (!Array.isArray(arr)) return
  const target = idx + delta
  if (target < 0 || target >= arr.length) return
  props.settings.partnersManaged = true
  const [row] = arr.splice(idx, 1)
  arr.splice(target, 0, row)
}

function removePartner(idx) {
  if (!Array.isArray(props.settings.partners)) return
  props.settings.partnersManaged = true
  props.settings.partners.splice(idx, 1)
}

function onPartnerLogoUpdate(partner, arr) {
  props.settings.partnersManaged = true
  partner.logo = arr?.[0]?.url || ''
  partner.logoFocal = arr?.[0]?.focal || null
}

function addStudioPhoto() {
  if (!Array.isArray(props.settings.studioGallery)) props.settings.studioGallery = []
  props.settings.studioGallery.push({
    id: `studio-${Date.now().toString(36)}`,
    tag: 'Studio 163 Nguyễn Huệ',
    caption: '',
    url: '',
    alt: '',
  })
}

function onStudioPhotoUpdate(item, arr) {
  item.url = arr?.[0]?.url || ''
  item.alt = arr?.[0]?.alt || ''
  item.focal = arr?.[0]?.focal || null
}

const heroImgArr = computed(() =>
  props.settings.heroImage
    ? [
        {
          url: props.settings.heroImage,
          alt: props.settings.heroImageAlt || '',
          focal: props.settings.heroImageFocal || null,
        },
      ]
    : [],
)

function onHeroImgUpdate(arr) {
  props.settings.heroImage = arr[0]?.url || ''
  props.settings.heroImageAlt = arr[0]?.alt || ''
  props.settings.heroImageFocal = arr[0]?.focal || null
}

const aboutImgArr = computed(() =>
  viAbout.value.image
    ? [
        {
          url: viAbout.value.image,
          alt: curAbout.value.imageAlt || viAbout.value.imageAlt || '',
          focal: viAbout.value.imageFocal || null,
        },
      ]
    : [],
)

function onAboutImgUpdate(arr) {
  viAbout.value.image = arr[0]?.url || ''
  curAbout.value.imageAlt = arr[0]?.alt || ''
  viAbout.value.imageFocal = arr[0]?.focal || null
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

.page-banner-upload-box {
  margin: 12px 0 14px;
  padding: 12px 14px;
  border-radius: 8px;
  background: var(--bg-cream);
  border: 1px dashed var(--border-bronze);
}

.page-banner-upload-box .hint-txt {
  display: block;
  margin-top: 8px;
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
