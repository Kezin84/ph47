<template>
  <!-- GLOBAL BLOG SIDEBAR SETTINGS (Blog Tab) -->
  <div v-if="mode === 'global'" class="sidebar-admin-box">
    <div class="sb-admin-head">
      <div>
        <h3>Cấu hình Cột phải (Sidebar) trang đọc bài Blog</h3>
        <p>
          Thiết lập mặc định cho toàn bộ bài viết trên <code>/blog/:slug</code> (mỗi bài vẫn có thể tùy chỉnh hoặc ẩn từng khối riêng khi soạn bài).
        </p>
      </div>
      <label class="toggle-inline">
        <input v-model="draft.enabled" type="checkbox" style="width: auto" />
        <span>{{ draft.enabled ? 'Đang bật Sidebar' : 'Đang tắt Sidebar' }}</span>
      </label>
    </div>

    <div v-if="draft.enabled" class="sb-admin-grid">
      <div class="sb-admin-form">
        <!-- 1. FEATURED POSTS -->
        <div class="sb-sec">
          <div class="sb-sec__head">
            <h4>1. Khối Bài viết nổi bật</h4>
            <label class="toggle-inline">
              <input v-model="draft.showFeatured" type="checkbox" style="width: auto" />
              <span>{{ draft.showFeatured ? 'Hiện' : 'Ẩn' }}</span>
            </label>
          </div>
          <div v-if="draft.showFeatured" class="sb-sec__body">
            <div class="form-grid-2">
              <div class="field">
                <label>Tiêu đề Header (tùy biến)</label>
                <input v-model="draft.featuredTitle" placeholder="Bài viết nổi bật" />
              </div>
              <div class="field">
                <label>Nguồn lấy bài viết</label>
                <select v-model="draft.featuredMode">
                  <option value="auto">Tự động lấy bài đã Ghim (bù bài mới nhất)</option>
                  <option value="manual">Tự chọn danh sách bài viết thủ công</option>
                </select>
              </div>
            </div>

            <div v-if="draft.featuredMode === 'auto'" class="field" style="max-width: 240px">
              <label>Số bài viết tối đa</label>
              <select v-model.number="draft.featuredMaxCount">
                <option :value="3">3 bài viết</option>
                <option :value="4">4 bài viết</option>
                <option :value="5">5 bài viết (Khuyên dùng)</option>
                <option :value="6">6 bài viết</option>
                <option :value="8">8 bài viết</option>
              </select>
            </div>

            <div v-else class="sb-picker">
              <div class="sb-picker__title">
                Danh sách đã chọn ({{ globalSelectedPosts.length }} bài)
              </div>
              <div v-if="globalSelectedPosts.length" class="sb-picked-list">
                <div
                  v-for="(p, idx) in globalSelectedPosts"
                  :key="'gfp-' + p.ID"
                  class="sb-picked-item"
                >
                  <span class="sb-picked-idx">{{ idx + 1 }}</span>
                  <div class="sb-opt-thumb">
                    <img
                      v-if="p.Featured_Image"
                      :src="toCardThumbUrl(p.Featured_Image, 140)"
                      :alt="p.Title"
                      loading="lazy"
                      decoding="async"
                    />
                    <ImageIcon v-else :size="14" />
                  </div>
                  <div class="sb-opt-meta">
                    <span class="sb-picked-name">{{ p.Title }}</span>
                    <small v-if="p.Category_Name">{{ p.Category_Name }}</small>
                  </div>
                  <div class="sb-picked-btns">
                    <button
                      type="button"
                      class="mini-icon-btn"
                      :disabled="idx === 0"
                      title="Đưa lên"
                      @click="moveGlobalPicked(idx, -1)"
                    >
                      <ArrowUp :size="13" />
                    </button>
                    <button
                      type="button"
                      class="mini-icon-btn"
                      :disabled="idx === globalSelectedPosts.length - 1"
                      title="Đưa xuống"
                      @click="moveGlobalPicked(idx, 1)"
                    >
                      <ArrowDown :size="13" />
                    </button>
                    <button
                      type="button"
                      class="mini-icon-btn is-danger"
                      title="Gỡ"
                      @click="removeGlobalPicked(p.ID)"
                    >
                      <X :size="13" />
                    </button>
                  </div>
                </div>
              </div>
              <p v-else class="sb-muted">Chưa chọn bài nào (nếu để trống sẽ tự lấy bài đã ghim).</p>

              <input
                v-model="searchQuery"
                class="sb-search-input"
                placeholder="Tìm bài viết đã xuất bản để thêm..."
              />
              <div v-if="globalCandidates.length" class="sb-cand-list">
                <button
                  v-for="cand in globalCandidates"
                  :key="'gfc-' + cand.ID"
                  type="button"
                  class="sb-cand-btn"
                  @click="addGlobalPicked(cand.ID)"
                >
                  <Plus :size="14" class="sb-cand-plus" />
                  <div class="sb-opt-thumb">
                    <img
                      v-if="cand.Featured_Image"
                      :src="toCardThumbUrl(cand.Featured_Image, 140)"
                      :alt="cand.Title"
                      loading="lazy"
                      decoding="async"
                    />
                    <ImageIcon v-else :size="14" />
                  </div>
                  <div class="sb-opt-meta">
                    <span class="sb-cand-title">{{ cand.Title }}</span>
                    <small v-if="cand.Category_Name">{{ cand.Category_Name }}</small>
                  </div>
                  <em v-if="cand.Pinned" class="sb-pin-tag">Ghim</em>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 2. SHOWCASE PROJECTS + CTA -->
        <div class="sb-sec">
          <div class="sb-sec__head">
            <h4>2. Khối Dịch vụ &amp; Dự án nổi bật + Nút Tư vấn</h4>
            <label class="toggle-inline">
              <input v-model="draft.showShowcase" type="checkbox" style="width: auto" />
              <span>{{ draft.showShowcase ? 'Hiện' : 'Ẩn' }}</span>
            </label>
          </div>
          <div v-if="draft.showShowcase" class="sb-sec__body">
            <div class="form-grid-2">
              <div class="field">
                <label>Tiêu đề khối</label>
                <input v-model="draft.showcaseTitle" placeholder="Dịch vụ & Dự án nổi bật" />
              </div>
              <div class="field">
                <label>Số mục hiển thị</label>
                <select v-model.number="draft.showcaseMaxCount">
                  <option :value="4">4 mục</option>
                  <option :value="5">5 mục (Khuyên dùng)</option>
                  <option :value="6">6 mục</option>
                  <option :value="8">8 mục</option>
                </select>
              </div>
              <div class="field">
                <label>Chữ trên nút CTA</label>
                <input v-model="draft.showcaseCtaText" placeholder="Nhận tư vấn thiết kế" />
              </div>
              <div class="field">
                <label>Dòng nhấn phụ dưới nút CTA</label>
                <input
                  v-model="draft.showcaseCtaSub"
                  placeholder="Khái toán chi phí & phương án sơ bộ miễn phí"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- 3. CATEGORIES (SILO) -->
        <div class="sb-sec">
          <div class="sb-sec__head">
            <h4>3. Chuyên mục Blog (SILO)</h4>
            <label class="toggle-inline">
              <input v-model="draft.showCategories" type="checkbox" style="width: auto" />
              <span>{{ draft.showCategories ? 'Hiện' : 'Ẩn' }}</span>
            </label>
          </div>
          <div v-if="draft.showCategories" class="sb-sec__body">
            <div class="field">
              <label>Tiêu đề hộp chuyên mục</label>
              <input v-model="draft.categoriesTitle" placeholder="Chuyên mục Blog" />
            </div>

            <div class="sb-cat-editor">
              <div class="sb-cat-editor__head">
                <span>
                  Chuyên mục hiển thị ({{ globalCategoryEditorRows.filter((r) => r.visible).length }}/{{ globalCategoryEditorRows.length }})
                </span>
                <button
                  v-if="hasGlobalCategoryCustomizations"
                  type="button"
                  class="sb-text-btn"
                  @click="resetGlobalCategories"
                >
                  Đặt lại mặc định
                </button>
              </div>
              <div v-if="globalCategoryEditorRows.length" class="sb-cat-rows">
                <div
                  v-for="(cat, idx) in globalCategoryEditorRows"
                  :key="'gcat-row-' + cat.Slug"
                  class="sb-cat-row"
                  :class="{ 'is-off': !cat.visible }"
                >
                  <button
                    type="button"
                    class="mini-icon-btn"
                    :class="{ 'is-eye-on': cat.visible }"
                    :title="cat.visible ? 'Ẩn chuyên mục này trên Sidebar' : 'Hiện chuyên mục này trên Sidebar'"
                    @click="toggleGlobalCategory(cat.Slug)"
                  >
                    <Eye v-if="cat.visible" :size="13" />
                    <EyeOff v-else :size="13" />
                  </button>
                  <input
                    class="sb-cat-label-input"
                    :value="cat.customLabel"
                    :placeholder="cat.originalName"
                    :disabled="!cat.visible"
                    title="Đổi tên hiển thị riêng trên Sidebar (để trống = dùng tên gốc)"
                    @input="setGlobalCategoryLabel(cat.Slug, $event.target.value)"
                  />
                  <span class="sb-cat-count-pill">{{ cat.count }} bài</span>
                  <div class="sb-picked-btns">
                    <button
                      type="button"
                      class="mini-icon-btn"
                      :disabled="!cat.visible || idx === 0"
                      title="Đưa lên"
                      @click="moveGlobalCategory(cat.Slug, -1)"
                    >
                      <ArrowUp :size="13" />
                    </button>
                    <button
                      type="button"
                      class="mini-icon-btn"
                      :disabled="!cat.visible || idx >= globalVisibleCategoryCount - 1"
                      title="Đưa xuống"
                      @click="moveGlobalCategory(cat.Slug, 1)"
                    >
                      <ArrowDown :size="13" />
                    </button>
                  </div>
                </div>
              </div>
              <p v-else class="sb-muted" style="margin: 0">Chưa có chuyên mục Blog nào.</p>
            </div>
          </div>
        </div>

        <!-- 4. STICKY MINI TOC -->
        <div class="sb-sec">
          <div class="sb-sec__head">
            <h4>4. Mục lục mini bám cuộn</h4>
            <label class="toggle-inline">
              <input v-model="draft.showMiniToc" type="checkbox" style="width: auto" />
              <span>{{ draft.showMiniToc ? 'Hiện' : 'Ẩn' }}</span>
            </label>
          </div>
          <div v-if="draft.showMiniToc" class="sb-sec__body">
            <div class="field" style="margin-bottom: 0; max-width: 360px">
              <label>Tiêu đề mục lục mini</label>
              <input v-model="draft.miniTocTitle" placeholder="Trong bài viết này" />
            </div>
          </div>
        </div>

        <!-- 5. STICKY CONVERSION CTA CARD -->
        <div class="sb-sec">
          <div class="sb-sec__head">
            <h4>5. Thẻ CTA chuyển đổi bám cuộn (dưới Mục lục mini)</h4>
            <label class="toggle-inline">
              <input v-model="draft.showStickyCta" type="checkbox" style="width: auto" />
              <span>{{ draft.showStickyCta ? 'Hiện' : 'Ẩn' }}</span>
            </label>
          </div>
          <div v-if="draft.showStickyCta" class="sb-sec__body">
            <div class="form-grid-2">
              <div class="field">
                <label>Tiêu đề thẻ CTA</label>
                <input v-model="draft.stickyCtaTitle" placeholder="Cần tư vấn & báo giá thiết kế?" />
              </div>
              <div class="field">
                <label>Mô tả ngắn / Ưu đãi</label>
                <input v-model="draft.stickyCtaDesc" placeholder="Khái toán chi phí & phương án sơ bộ miễn phí" />
              </div>
              <div class="field">
                <label>Chữ trên nút CTA chính</label>
                <input v-model="draft.stickyCtaBtnText" placeholder="Nhận tư vấn thiết kế" />
              </div>
              <div class="field">
                <label>Link nút CTA chính (trống = mở Form Tư vấn)</label>
                <input v-model="draft.stickyCtaBtnUrl" placeholder="/bang-gia hoặc https://zalo.me/..." />
              </div>
              <div class="field" style="margin-bottom: 0">
                <label>Chữ nút phụ (tùy chọn, trống = ẩn)</label>
                <input v-model="draft.stickyCtaSecondaryText" placeholder="Xem bảng giá tham khảo" />
              </div>
              <div class="field" style="margin-bottom: 0">
                <label>Link nút phụ</label>
                <input v-model="draft.stickyCtaSecondaryUrl" placeholder="/bang-gia hoặc /du-an" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- LIVE MINI PREVIEW (GLOBAL) -->
      <aside class="sb-preview">
        <div class="sb-preview__head">
          <span class="sb-preview__kicker">Xem trước cột phải trên PC</span>
          <span class="sb-live-dot">Live</span>
        </div>
        <div v-if="draft.showFeatured" class="sb-pv-card">
          <div class="sb-pv-title">{{ draft.featuredTitle || 'Bài viết nổi bật' }}</div>
          <ul v-if="globalPreview.items.length" class="sb-pv-list">
            <li v-for="(it, i) in globalPreview.items" :key="'gpv-' + it.ID">
              <div class="sb-pv-thumb">
                <img
                  v-if="it.Featured_Image"
                  :src="toCardThumbUrl(it.Featured_Image, 120)"
                  :alt="it.Title"
                  loading="lazy"
                  decoding="async"
                />
                <span v-else>{{ String(i + 1).padStart(2, '0') }}</span>
              </div>
              <strong>{{ it.Title }}</strong>
            </li>
          </ul>
          <p v-else class="sb-muted">Chưa có bài đã xuất bản.</p>
        </div>
        <div v-if="draft.showShowcase" class="sb-pv-card">
          <div class="sb-pv-title">{{ draft.showcaseTitle || 'Dịch vụ & Dự án nổi bật' }}</div>
          <ul v-if="globalPreviewShowcase.length" class="sb-pv-links">
            <li v-for="sh in globalPreviewShowcase" :key="'gsh-' + sh.key">
              <div class="sb-pv-link-left">
                <img
                  v-if="sh.thumb"
                  :src="toCardThumbUrl(sh.thumb, 90)"
                  :alt="sh.label"
                  class="sb-pv-mini-thumb"
                  loading="lazy"
                  decoding="async"
                />
                <span>{{ sh.label }}</span>
              </div>
              <ArrowRight :size="12" />
            </li>
          </ul>
          <div class="sb-pv-cta">{{ draft.showcaseCtaText || 'Nhận tư vấn thiết kế' }} →</div>
          <div v-if="draft.showcaseCtaSub" class="sb-pv-sub">{{ draft.showcaseCtaSub }}</div>
        </div>
        <div v-if="draft.showCategories && globalPreviewCategories.length" class="sb-pv-card">
          <div class="sb-pv-title">{{ draft.categoriesTitle || 'Chuyên mục Blog' }}</div>
          <ul class="sb-pv-cats">
            <li v-for="cat in globalPreviewCategories" :key="'gcat-' + cat.Slug">
              <span>{{ cat.Name }}</span>
              <em>{{ cat.count }}</em>
            </li>
          </ul>
        </div>
        <div v-if="draft.showMiniToc" class="sb-pv-card is-accent">
          <div class="sb-pv-mtoc-head">
            <span class="sb-pv-title is-inline">{{ draft.miniTocTitle || 'Trong bài viết này' }}</span>
            <span class="sb-pv-pct">28%</span>
          </div>
          <div class="sb-pv-bar"><i style="width: 28%"></i></div>
          <div class="sb-pv-toc">1. Tổng quan thiết kế · 2. Bảng giá · 3. Lưu ý thi công</div>
        </div>
        <div v-if="draft.showStickyCta" class="sb-pv-card is-sticky-cta">
          <div class="sb-pv-scta-title">{{ draft.stickyCtaTitle || 'Cần tư vấn & báo giá thiết kế?' }}</div>
          <div v-if="draft.stickyCtaDesc" class="sb-pv-scta-desc">{{ draft.stickyCtaDesc }}</div>
          <div class="sb-pv-cta is-bronze">{{ draft.stickyCtaBtnText || 'Nhận tư vấn thiết kế' }} →</div>
          <div v-if="draft.stickyCtaSecondaryText" class="sb-pv-cta-sec">{{ draft.stickyCtaSecondaryText }}</div>
        </div>
      </aside>
    </div>

    <div class="sb-admin-foot">
      <button type="button" class="btn btn--primary btn--sm" :disabled="saving" @click="handleSaveGlobal">
        <Save :size="14" /> {{ saving ? 'Đang lưu...' : 'Lưu cấu hình Sidebar' }}
      </button>
      <button type="button" class="btn btn--outline btn--sm" @click="resetGlobalDefaults">
        <RotateCcw :size="14" /> Khôi phục mặc định
      </button>
    </div>
  </div>

  <!-- PER-POST 4-BLOCK SIDEBAR OVERRIDE + LIVE PREVIEW (Inside Blog Post Editor) -->
  <div v-else-if="post" class="sub-card sb-post-card">
    <div class="sb-post-head">
      <div>
        <div class="sb-post-title-row">
          <h4>Sidebar phải của bài viết này</h4>
          <span
            class="sb-status-pill"
            :class="{ 'is-custom': effectivePostSidebar.overriddenCount > 0 }"
          >
            {{
              effectivePostSidebar.overriddenCount > 0
                ? `Tùy chỉnh ${effectivePostSidebar.overriddenCount} mục`
                : 'Đang theo cấu hình chung'
            }}
          </span>
        </div>
        <small style="color: var(--ink-subtle)">
          Từng khối mặc định kế thừa cấu hình chung của Blog. Bấm <strong>Tùy chỉnh</strong> hoặc <strong>Ẩn</strong> ở bất kỳ khối nào để cấu hình riêng cho bài này.
        </small>
      </div>

      <div class="sb-post-master">
        <select
          class="sb-master-select"
          :value="postOv.layout"
          aria-label="Hiển thị Sidebar bài này"
          @change="setMasterLayout($event.target.value)"
        >
          <option value="global">
            Theo chung ({{ globalConfig.enabled ? 'Đang bật' : 'Đang tắt' }})
          </option>
          <option value="show">Luôn hiện Sidebar bài này</option>
          <option value="hide">Ẩn toàn bộ Sidebar bài này</option>
        </select>
        <button
          v-if="effectivePostSidebar.overriddenCount > 0"
          type="button"
          class="btn btn--outline btn--sm"
          title="Đưa toàn bộ 4 khối về Theo cấu hình chung"
          @click="resetPostSidebarToGlobal"
        >
          <RotateCcw :size="13" /> Theo chung
        </button>
      </div>
    </div>

    <div class="sb-post-grid">
      <!-- LEFT: 4 COMPACT INDEPENDENT BLOCK ROWS -->
      <div class="sb-blocks-col">
        <div v-if="postOv.layout === 'hide'" class="sb-notice-box">
          <strong>Đã ẩn toàn bộ cột phải riêng cho bài này.</strong>
          <span>Nội dung bài viết sẽ hiển thị 1 cột rộng rãi, tập trung hoàn toàn vào bài đọc.</span>
        </div>

        <template v-else>
          <div v-if="!effectivePostSidebar.enabled" class="sb-notice-box is-warn">
            <strong>Cấu hình chung của Blog hiện đang tắt Sidebar.</strong>
            <span>Chọn <em>"Luôn hiện Sidebar bài này"</em> ở góc trên phải nếu muốn bật riêng cho bài này.</span>
          </div>

          <!-- BLOCK 1: FEATURED POSTS -->
          <div class="sb-row-card" :class="`is-${postOv.featured.mode}`">
            <div class="sb-row-head">
              <div class="sb-row-info">
                <span class="sb-row-name">1. Bài viết nổi bật</span>
                <span class="sb-row-summary">{{ featuredRowSummary }}</span>
              </div>
              <div class="sb-seg" role="group" aria-label="Chế độ Bài viết nổi bật">
                <button
                  type="button"
                  :class="{ active: postOv.featured.mode === 'global' }"
                  @click="setBlockMode('featured', 'global')"
                >
                  Theo chung
                </button>
                <button
                  type="button"
                  :class="{ active: postOv.featured.mode === 'custom' }"
                  @click="setBlockMode('featured', 'custom')"
                >
                  Tùy chỉnh
                </button>
                <button
                  type="button"
                  :class="{ active: postOv.featured.mode === 'hidden', 'is-hide': postOv.featured.mode === 'hidden' }"
                  @click="setBlockMode('featured', 'hidden')"
                >
                  Ẩn
                </button>
              </div>
            </div>

            <div v-if="postOv.featured.mode === 'custom'" class="sb-row-body">
              <div class="form-grid-2">
                <div class="field">
                  <label>Tiêu đề Header riêng (trống = lấy chung)</label>
                  <input
                    :value="postOv.featured.title"
                    :placeholder="globalConfig.featuredTitle || 'Bài viết nổi bật'"
                    @input="updateBlock('featured', { title: $event.target.value })"
                  />
                </div>
                <div class="field">
                  <label>Nguồn lấy bài</label>
                  <select
                    :value="postOv.featured.source"
                    @change="updateBlock('featured', { source: $event.target.value })"
                  >
                    <option value="auto">Tự động bài ghim (bù bài mới nhất)</option>
                    <option value="manual">Tự chọn danh sách bài riêng</option>
                  </select>
                </div>
              </div>

              <div
                v-if="postOv.featured.source === 'auto'"
                class="field"
                style="max-width: 250px; margin-bottom: 0"
              >
                <label>Số bài viết tối đa</label>
                <select
                  :value="postOv.featured.maxCount"
                  @change="updateBlock('featured', { maxCount: Number($event.target.value) || 0 })"
                >
                  <option :value="0">Theo chung ({{ globalConfig.featuredMaxCount }} bài)</option>
                  <option :value="3">3 bài viết</option>
                  <option :value="4">4 bài viết</option>
                  <option :value="5">5 bài viết</option>
                  <option :value="6">6 bài viết</option>
                  <option :value="8">8 bài viết</option>
                </select>
              </div>

              <div v-else class="sb-picker">
                <div class="sb-picker__title">
                  Bài đã chọn riêng ({{ postSelectedPosts.length }} bài)
                </div>
                <div v-if="postSelectedPosts.length" class="sb-picked-list">
                  <div
                    v-for="(p, idx) in postSelectedPosts"
                    :key="'pfp-' + p.ID"
                    class="sb-picked-item"
                  >
                    <span class="sb-picked-idx">{{ idx + 1 }}</span>
                    <div class="sb-opt-thumb">
                      <img
                        v-if="p.Featured_Image"
                        :src="toCardThumbUrl(p.Featured_Image, 140)"
                        :alt="p.Title"
                        loading="lazy"
                        decoding="async"
                      />
                      <ImageIcon v-else :size="14" />
                    </div>
                    <div class="sb-opt-meta">
                      <span class="sb-picked-name">{{ p.Title }}</span>
                      <small v-if="p.Category_Name">{{ p.Category_Name }}</small>
                    </div>
                    <div class="sb-picked-btns">
                      <button
                        type="button"
                        class="mini-icon-btn"
                        :disabled="idx === 0"
                        title="Đưa lên"
                        @click="movePostPicked(idx, -1)"
                      >
                        <ArrowUp :size="13" />
                      </button>
                      <button
                        type="button"
                        class="mini-icon-btn"
                        :disabled="idx === postSelectedPosts.length - 1"
                        title="Đưa xuống"
                        @click="movePostPicked(idx, 1)"
                      >
                        <ArrowDown :size="13" />
                      </button>
                      <button
                        type="button"
                        class="mini-icon-btn is-danger"
                        title="Gỡ"
                        @click="removePostPicked(p.ID)"
                      >
                        <X :size="13" />
                      </button>
                    </div>
                  </div>
                </div>
                <p v-else class="sb-muted">Chưa chọn bài nào (nếu để trống sẽ tự lấy bài ghim).</p>

                <input
                  v-model="postSearchQuery"
                  class="sb-search-input"
                  placeholder="Tìm bài viết đã xuất bản để thêm..."
                />
                <div v-if="postCandidates.length" class="sb-cand-list">
                  <button
                    v-for="cand in postCandidates"
                    :key="'pfc-' + cand.ID"
                    type="button"
                    class="sb-cand-btn"
                    @click="addPostPicked(cand.ID)"
                  >
                    <Plus :size="14" class="sb-cand-plus" />
                    <div class="sb-opt-thumb">
                      <img
                        v-if="cand.Featured_Image"
                        :src="toCardThumbUrl(cand.Featured_Image, 140)"
                        :alt="cand.Title"
                        loading="lazy"
                        decoding="async"
                      />
                      <ImageIcon v-else :size="14" />
                    </div>
                    <div class="sb-opt-meta">
                      <span class="sb-cand-title">{{ cand.Title }}</span>
                      <small v-if="cand.Category_Name">{{ cand.Category_Name }}</small>
                    </div>
                    <em v-if="cand.Pinned" class="sb-pin-tag">Ghim</em>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- BLOCK 2: SHOWCASE PROJECTS/SERVICES + CTA -->
          <div class="sb-row-card" :class="`is-${postOv.showcase.mode}`">
            <div class="sb-row-head">
              <div class="sb-row-info">
                <span class="sb-row-name">2. Dịch vụ &amp; Dự án nổi bật + CTA</span>
                <span class="sb-row-summary">{{ showcaseRowSummary }}</span>
              </div>
              <div class="sb-seg" role="group" aria-label="Chế độ Dịch vụ & Dự án nổi bật">
                <button
                  type="button"
                  :class="{ active: postOv.showcase.mode === 'global' }"
                  @click="setBlockMode('showcase', 'global')"
                >
                  Theo chung
                </button>
                <button
                  type="button"
                  :class="{ active: postOv.showcase.mode === 'custom' }"
                  @click="setBlockMode('showcase', 'custom')"
                >
                  Tùy chỉnh
                </button>
                <button
                  type="button"
                  :class="{ active: postOv.showcase.mode === 'hidden', 'is-hide': postOv.showcase.mode === 'hidden' }"
                  @click="setBlockMode('showcase', 'hidden')"
                >
                  Ẩn
                </button>
              </div>
            </div>

            <div v-if="postOv.showcase.mode === 'custom'" class="sb-row-body">
              <div class="form-grid-2">
                <div class="field">
                  <label>Tiêu đề khối riêng (trống = lấy chung)</label>
                  <input
                    :value="postOv.showcase.title"
                    :placeholder="globalConfig.showcaseTitle || 'Dịch vụ & Dự án nổi bật'"
                    @input="updateBlock('showcase', { title: $event.target.value })"
                  />
                </div>
                <div class="field">
                  <label>Nguồn mục đề xuất</label>
                  <select
                    :value="postOv.showcase.source"
                    @change="updateBlock('showcase', { source: $event.target.value })"
                  >
                    <option value="auto">Tự động Danh mục &amp; Dự án</option>
                    <option value="manual">Tự chọn Danh mục / Dự án phù hợp bài này</option>
                  </select>
                </div>
                <div class="field">
                  <label>Chữ trên nút CTA riêng (trống = lấy chung)</label>
                  <input
                    :value="postOv.showcase.ctaText"
                    :placeholder="globalConfig.showcaseCtaText || 'Nhận tư vấn thiết kế'"
                    @input="updateBlock('showcase', { ctaText: $event.target.value })"
                  />
                </div>
                <div class="field">
                  <label>Dòng nhấn phụ CTA riêng (trống = lấy chung)</label>
                  <input
                    :value="postOv.showcase.ctaSub"
                    :placeholder="globalConfig.showcaseCtaSub"
                    @input="updateBlock('showcase', { ctaSub: $event.target.value })"
                  />
                </div>
              </div>

              <div
                v-if="postOv.showcase.source === 'auto'"
                class="field"
                style="max-width: 250px; margin-bottom: 0"
              >
                <label>Số mục hiển thị</label>
                <select
                  :value="postOv.showcase.maxCount"
                  @change="updateBlock('showcase', { maxCount: Number($event.target.value) || 0 })"
                >
                  <option :value="0">Theo chung ({{ globalConfig.showcaseMaxCount }} mục)</option>
                  <option :value="4">4 mục</option>
                  <option :value="5">5 mục</option>
                  <option :value="6">6 mục</option>
                  <option :value="8">8 mục</option>
                </select>
              </div>

              <div v-else class="sb-picker">
                <div class="sb-picker__title">
                  Mục Dịch vụ / Dự án đã chọn ({{ postSelectedShowcase.length }} mục)
                </div>
                <div v-if="postSelectedShowcase.length" class="sb-picked-list">
                  <div
                    v-for="(sh, idx) in postSelectedShowcase"
                    :key="'psh-' + sh.key"
                    class="sb-picked-item"
                  >
                    <span class="sb-picked-idx">{{ idx + 1 }}</span>
                    <div class="sb-opt-thumb">
                      <img
                        v-if="sh.thumb"
                        :src="toCardThumbUrl(sh.thumb, 140)"
                        :alt="sh.label"
                        loading="lazy"
                        decoding="async"
                      />
                      <ImageIcon v-else :size="14" />
                    </div>
                    <div class="sb-opt-meta">
                      <span class="sb-picked-name">{{ sh.label }}</span>
                      <small>{{ sh.kind === 'cat' ? 'Danh mục dự án' : 'Dự án tiêu biểu' }}</small>
                    </div>
                    <em class="sb-type-tag" :class="sh.kind === 'cat' ? 'is-cat' : 'is-prj'">
                      {{ sh.kind === 'cat' ? 'Danh mục' : 'Dự án' }}
                    </em>
                    <div class="sb-picked-btns">
                      <button
                        type="button"
                        class="mini-icon-btn"
                        :disabled="idx === 0"
                        title="Đưa lên"
                        @click="moveShowcasePicked(idx, -1)"
                      >
                        <ArrowUp :size="13" />
                      </button>
                      <button
                        type="button"
                        class="mini-icon-btn"
                        :disabled="idx === postSelectedShowcase.length - 1"
                        title="Đưa xuống"
                        @click="moveShowcasePicked(idx, 1)"
                      >
                        <ArrowDown :size="13" />
                      </button>
                      <button
                        type="button"
                        class="mini-icon-btn is-danger"
                        title="Gỡ"
                        @click="removeShowcasePicked(sh.key)"
                      >
                        <X :size="13" />
                      </button>
                    </div>
                  </div>
                </div>
                <p v-else class="sb-muted">Chưa chọn mục nào (để trống sẽ tự lấy theo mặc định).</p>

                <input
                  v-model="showcaseSearchQuery"
                  class="sb-search-input"
                  placeholder="Tìm danh mục dự án hoặc dự án tiêu biểu..."
                />
                <div v-if="showcaseCandidates.length" class="sb-cand-list">
                  <button
                    v-for="cand in showcaseCandidates"
                    :key="'shc-' + cand.key"
                    type="button"
                    class="sb-cand-btn"
                    @click="addShowcasePicked(cand.key)"
                  >
                    <Plus :size="14" class="sb-cand-plus" />
                    <div class="sb-opt-thumb">
                      <img
                        v-if="cand.thumb"
                        :src="toCardThumbUrl(cand.thumb, 140)"
                        :alt="cand.label"
                        loading="lazy"
                        decoding="async"
                      />
                      <ImageIcon v-else :size="14" />
                    </div>
                    <div class="sb-opt-meta">
                      <span class="sb-cand-title">{{ cand.label }}</span>
                      <small>{{ cand.kind === 'cat' ? 'Danh mục dự án' : 'Dự án tiêu biểu' }}</small>
                    </div>
                    <em class="sb-type-tag" :class="cand.kind === 'cat' ? 'is-cat' : 'is-prj'">
                      {{ cand.kind === 'cat' ? 'Danh mục' : 'Dự án' }}
                    </em>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- BLOCK 3: BLOG CATEGORIES (SILO) -->
          <div class="sb-row-card" :class="`is-${postOv.categories.mode}`">
            <div class="sb-row-head">
              <div class="sb-row-info">
                <span class="sb-row-name">3. Chuyên mục Blog (SILO)</span>
                <span class="sb-row-summary">{{ categoriesRowSummary }}</span>
              </div>
              <div class="sb-seg" role="group" aria-label="Chế độ Chuyên mục Blog">
                <button
                  type="button"
                  :class="{ active: postOv.categories.mode === 'global' }"
                  @click="setBlockMode('categories', 'global')"
                >
                  Theo chung
                </button>
                <button
                  type="button"
                  :class="{ active: postOv.categories.mode === 'custom' }"
                  @click="setBlockMode('categories', 'custom')"
                >
                  Tùy chỉnh
                </button>
                <button
                  type="button"
                  :class="{ active: postOv.categories.mode === 'hidden', 'is-hide': postOv.categories.mode === 'hidden' }"
                  @click="setBlockMode('categories', 'hidden')"
                >
                  Ẩn
                </button>
              </div>
            </div>

            <div v-if="postOv.categories.mode === 'custom'" class="sb-row-body">
              <div class="field">
                <label>Tiêu đề hộp chuyên mục riêng (trống = lấy chung)</label>
                <input
                  :value="postOv.categories.title"
                  :placeholder="globalConfig.categoriesTitle || 'Chuyên mục Blog'"
                  @input="updateBlock('categories', { title: $event.target.value })"
                />
              </div>

              <div class="sb-cat-editor">
                <div class="sb-cat-editor__head">
                  <span>
                    Chọn, đổi tên &amp; sắp xếp chuyên mục ({{ postVisibleCategoryCount }}/{{ postCategoryEditorRows.length }} đang hiện)
                  </span>
                  <button
                    v-if="hasPostCategoryCustomizations"
                    type="button"
                    class="sb-text-btn"
                    @click="resetPostCategoriesSelection"
                  >
                    Mặc định tất cả
                  </button>
                </div>
                <div v-if="postCategoryEditorRows.length" class="sb-cat-rows">
                  <div
                    v-for="(cat, idx) in postCategoryEditorRows"
                    :key="'pcat-row-' + cat.Slug"
                    class="sb-cat-row"
                    :class="{ 'is-off': !cat.visible }"
                  >
                    <button
                      type="button"
                      class="mini-icon-btn"
                      :class="{ 'is-eye-on': cat.visible }"
                      :title="cat.visible ? 'Ẩn chuyên mục này ở bài này' : 'Hiện chuyên mục này ở bài này'"
                      @click="togglePostCategory(cat.Slug)"
                    >
                      <Eye v-if="cat.visible" :size="13" />
                      <EyeOff v-else :size="13" />
                    </button>
                    <input
                      class="sb-cat-label-input"
                      :value="cat.customLabel"
                      :placeholder="cat.originalName"
                      :disabled="!cat.visible"
                      title="Đổi tên hiển thị riêng trên Sidebar bài này (để trống = dùng tên gốc)"
                      @input="setPostCategoryLabel(cat.Slug, $event.target.value)"
                    />
                    <em v-if="post.Category_Slug === cat.Slug" class="sb-pin-tag">Bài này</em>
                    <span class="sb-cat-count-pill">{{ cat.count }} bài</span>
                    <div class="sb-picked-btns">
                      <button
                        type="button"
                        class="mini-icon-btn"
                        :disabled="!cat.visible || idx === 0"
                        title="Đưa lên"
                        @click="movePostCategory(cat.Slug, -1)"
                      >
                        <ArrowUp :size="13" />
                      </button>
                      <button
                        type="button"
                        class="mini-icon-btn"
                        :disabled="!cat.visible || idx >= postVisibleCategoryCount - 1"
                        title="Đưa xuống"
                        @click="movePostCategory(cat.Slug, 1)"
                      >
                        <ArrowDown :size="13" />
                      </button>
                    </div>
                  </div>
                </div>
                <p v-else class="sb-muted" style="margin: 0">Chưa có chuyên mục Blog nào.</p>
                <p
                  v-if="postOv.categories.source === 'manual' && !postOv.categories.categorySlugs.length"
                  class="sb-muted"
                  style="margin: 6px 0 0"
                >
                  * Chưa bật chuyên mục nào — tạm hiển thị tự động tất cả chuyên mục có bài (hoặc bấm nút <strong>Ẩn</strong> ở trên để tắt hẳn khối).
                </p>
              </div>
            </div>
          </div>

          <!-- BLOCK 4: STICKY MINI TOC -->
          <div class="sb-row-card" :class="`is-${postOv.miniToc.mode}`">
            <div class="sb-row-head">
              <div class="sb-row-info">
                <span class="sb-row-name">4. Mục lục mini bám cuộn</span>
                <span class="sb-row-summary">{{ miniTocRowSummary }}</span>
              </div>
              <div class="sb-seg" role="group" aria-label="Chế độ Mục lục mini">
                <button
                  type="button"
                  :class="{ active: postOv.miniToc.mode === 'global' }"
                  @click="setBlockMode('miniToc', 'global')"
                >
                  Theo chung
                </button>
                <button
                  type="button"
                  :class="{ active: postOv.miniToc.mode === 'custom' }"
                  @click="setBlockMode('miniToc', 'custom')"
                >
                  Tùy chỉnh
                </button>
                <button
                  type="button"
                  :class="{ active: postOv.miniToc.mode === 'hidden', 'is-hide': postOv.miniToc.mode === 'hidden' }"
                  @click="setBlockMode('miniToc', 'hidden')"
                >
                  Ẩn
                </button>
              </div>
            </div>

            <div v-if="postOv.miniToc.mode === 'custom'" class="sb-row-body">
              <div class="field" style="margin-bottom: 0">
                <label>Tiêu đề mục lục mini riêng (trống = lấy chung)</label>
                <input
                  :value="postOv.miniToc.title"
                  :placeholder="globalConfig.miniTocTitle || 'Trong bài viết này'"
                  @input="updateBlock('miniToc', { title: $event.target.value })"
                />
              </div>
              <p v-if="post.TOC_Enabled === false" class="sb-muted" style="margin: 8px 0 0">
                Lưu ý: Hộp Mục lục phía trên đang tắt nên Mục lục mini bám cuộn sẽ không hiện.
              </p>
            </div>
          </div>

          <!-- BLOCK 5: STICKY CONVERSION CTA CARD -->
          <div class="sb-row-card" :class="`is-${postOv.stickyCta.mode}`">
            <div class="sb-row-head">
              <div class="sb-row-info">
                <span class="sb-row-name">5. Thẻ CTA chuyển đổi bám cuộn</span>
                <span class="sb-row-summary">{{ stickyCtaRowSummary }}</span>
              </div>
              <div class="sb-seg" role="group" aria-label="Chế độ Thẻ CTA bám cuộn">
                <button
                  type="button"
                  :class="{ active: postOv.stickyCta.mode === 'global' }"
                  @click="setBlockMode('stickyCta', 'global')"
                >
                  Theo chung
                </button>
                <button
                  type="button"
                  :class="{ active: postOv.stickyCta.mode === 'custom' }"
                  @click="setBlockMode('stickyCta', 'custom')"
                >
                  Tùy chỉnh
                </button>
                <button
                  type="button"
                  :class="{ active: postOv.stickyCta.mode === 'hidden', 'is-hide': postOv.stickyCta.mode === 'hidden' }"
                  @click="setBlockMode('stickyCta', 'hidden')"
                >
                  Ẩn
                </button>
              </div>
            </div>

            <div v-if="postOv.stickyCta.mode === 'custom'" class="sb-row-body">
              <div class="form-grid-2">
                <div class="field">
                  <label>Tiêu đề thẻ CTA riêng (trống = lấy chung)</label>
                  <input
                    :value="postOv.stickyCta.title"
                    :placeholder="globalConfig.stickyCtaTitle"
                    @input="updateBlock('stickyCta', { title: $event.target.value })"
                  />
                </div>
                <div class="field">
                  <label>Mô tả ngắn / Ưu đãi riêng (trống = lấy chung)</label>
                  <input
                    :value="postOv.stickyCta.desc"
                    :placeholder="globalConfig.stickyCtaDesc"
                    @input="updateBlock('stickyCta', { desc: $event.target.value })"
                  />
                </div>
                <div class="field">
                  <label>Chữ nút CTA chính (trống = lấy chung)</label>
                  <input
                    :value="postOv.stickyCta.btnText"
                    :placeholder="globalConfig.stickyCtaBtnText"
                    @input="updateBlock('stickyCta', { btnText: $event.target.value })"
                  />
                </div>
                <div class="field">
                  <label>Link nút CTA chính (trống = mở Form Tư vấn)</label>
                  <input
                    :value="postOv.stickyCta.btnUrl"
                    :placeholder="globalConfig.stickyCtaBtnUrl || 'Mặc định: Mở Form Tư vấn'"
                    @input="updateBlock('stickyCta', { btnUrl: $event.target.value })"
                  />
                </div>
                <div class="field" style="margin-bottom: 0">
                  <label>Chữ nút phụ riêng (trống = lấy chung)</label>
                  <input
                    :value="postOv.stickyCta.secondaryText"
                    :placeholder="globalConfig.stickyCtaSecondaryText || 'VD: Xem bảng giá'"
                    @input="updateBlock('stickyCta', { secondaryText: $event.target.value })"
                  />
                </div>
                <div class="field" style="margin-bottom: 0">
                  <label>Link nút phụ riêng</label>
                  <input
                    :value="postOv.stickyCta.secondaryUrl"
                    :placeholder="globalConfig.stickyCtaSecondaryUrl || '/bang-gia'"
                    @input="updateBlock('stickyCta', { secondaryUrl: $event.target.value })"
                  />
                </div>
              </div>
            </div>
          </div>
        </template>
      </div>

      <!-- RIGHT: LIVE VISUAL PREVIEW FOR THIS POST -->
      <aside class="sb-preview" aria-label="Xem trước cột phải của bài viết này">
        <div class="sb-preview__head">
          <span class="sb-preview__kicker">Xem trước Sidebar bài này</span>
          <span class="sb-live-dot" :class="{ 'is-off': !postPreviewHasAnyWidget }">
            {{ postPreviewHasAnyWidget ? 'Live' : 'Đang ẩn' }}
          </span>
        </div>

        <div v-if="!effectivePostSidebar.enabled" class="sb-pv-empty">
          Sidebar đang tắt ở bài viết này — giao diện đọc sẽ hiển thị 1 cột căn giữa.
        </div>

        <div v-else-if="!postPreviewHasAnyWidget" class="sb-pv-empty">
          Tất cả 4 khối đang ẩn hoặc chưa có dữ liệu — cột phải sẽ tự ẩn ngoài giao diện.
        </div>

        <div v-else class="sb-pv-cards-wrap">
          <!-- 1. Preview Featured Posts -->
          <div v-if="effectivePostSidebar.featured.visible" class="sb-pv-card">
            <div class="sb-pv-title">{{ effectivePostSidebar.featured.title }}</div>
            <ul class="sb-pv-list">
              <li
                v-for="(it, i) in effectivePostSidebar.featured.items"
                :key="'ppv-f-' + (it.ID || it.Slug)"
              >
                <div class="sb-pv-thumb">
                  <img
                    v-if="it.Featured_Image"
                    :src="toCardThumbUrl(it.Featured_Image, 120)"
                    :alt="it.Title"
                    loading="lazy"
                    decoding="async"
                  />
                  <span v-else>{{ String(i + 1).padStart(2, '0') }}</span>
                </div>
                <strong>{{ it.Title }}</strong>
              </li>
            </ul>
            <p v-if="effectivePostSidebar.featured.usedFallback" class="sb-pv-note">
              (Chưa chọn bài riêng — đang tự bù bài ghim)
            </p>
          </div>

          <!-- 2. Preview Showcase + CTA -->
          <div v-if="effectivePostSidebar.showcase.visible" class="sb-pv-card">
            <div class="sb-pv-title">{{ effectivePostSidebar.showcase.title }}</div>
            <ul v-if="postPreviewShowcaseItems.length" class="sb-pv-links">
              <li v-for="sh in postPreviewShowcaseItems" :key="'ppv-sh-' + sh.key">
                <div class="sb-pv-link-left">
                  <img
                    v-if="sh.thumb"
                    :src="toCardThumbUrl(sh.thumb, 90)"
                    :alt="sh.label"
                    class="sb-pv-mini-thumb"
                    loading="lazy"
                    decoding="async"
                  />
                  <span>{{ sh.label }}</span>
                </div>
                <ArrowRight :size="12" />
              </li>
            </ul>
            <div class="sb-pv-cta">{{ effectivePostSidebar.showcase.ctaText }} →</div>
            <div v-if="effectivePostSidebar.showcase.ctaSub" class="sb-pv-sub">
              {{ effectivePostSidebar.showcase.ctaSub }}
            </div>
          </div>

          <!-- 3. Preview Blog Categories -->
          <div
            v-if="effectivePostSidebar.categories.visible && postPreviewBlogCategories.length"
            class="sb-pv-card"
          >
            <div class="sb-pv-title">{{ effectivePostSidebar.categories.title }}</div>
            <ul class="sb-pv-cats">
              <li
                v-for="cat in postPreviewBlogCategories"
                :key="'ppv-c-' + cat.Slug"
                :class="{ active: post.Category_Slug === cat.Slug }"
              >
                <span>{{ cat.Name }}</span>
                <em>{{ cat.count }}</em>
              </li>
            </ul>
          </div>

          <!-- 4. Preview Mini TOC -->
          <div v-if="postPreviewShowMiniToc" class="sb-pv-card is-accent">
            <div class="sb-pv-mtoc-head">
              <span class="sb-pv-title is-inline">{{ effectivePostSidebar.miniToc.title }}</span>
              <span class="sb-pv-pct">25%</span>
            </div>
            <div class="sb-pv-bar"><i style="width: 25%"></i></div>
            <ol class="sb-pv-toc-list">
              <li
                v-for="(item, idx) in postPreviewTocItems.slice(0, 6)"
                :key="'ppv-t-' + item.id"
                :class="[`lvl-${item.level}`, { active: idx === 0 }]"
              >
                <span>{{ item.number }}.</span>
                <em>{{ item.text }}</em>
              </li>
            </ol>
            <p v-if="postPreviewTocItems.length > 6" class="sb-pv-note">
              + {{ postPreviewTocItems.length - 6 }} mục lục nữa (cuộn gọn trong hộp)
            </p>
          </div>

          <!-- 5. Preview Sticky CTA Card -->
          <div v-if="effectivePostSidebar.stickyCta.visible" class="sb-pv-card is-sticky-cta">
            <div class="sb-pv-scta-title">{{ effectivePostSidebar.stickyCta.title }}</div>
            <div v-if="effectivePostSidebar.stickyCta.desc" class="sb-pv-scta-desc">
              {{ effectivePostSidebar.stickyCta.desc }}
            </div>
            <div class="sb-pv-cta is-bronze">{{ effectivePostSidebar.stickyCta.btnText }} →</div>
            <div v-if="effectivePostSidebar.stickyCta.secondaryText" class="sb-pv-cta-sec">
              {{ effectivePostSidebar.stickyCta.secondaryText }}
            </div>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { Save, RotateCcw, Plus, X, ArrowUp, ArrowDown, ArrowRight, Eye, EyeOff, Image as ImageIcon } from 'lucide-vue-next'
import { useSiteStore, saveBlogSidebarConfig } from '../services/cmsService.js'
import { toCardThumbUrl } from '../../shared/perfHelpers.js'
import {
  DEFAULT_BLOG_SIDEBAR_CONFIG,
  normalizeBlogSidebarConfig,
  normalizePostSidebarOverride,
  resolveSidebarFeaturedPosts,
  resolveEffectiveBlogSidebar,
  resolveSidebarBlogCategories,
  sanitizeBlogHtml,
  extractTocAndInjectHeadingIds,
  normalizeIdList,
} from '../../shared/blogSeo.js'

const props = defineProps({
  mode: { type: String, default: 'global' }, // 'global' | 'post'
  post: { type: Object, default: null },
})

const emit = defineEmits(['notify'])
const store = useSiteStore()
const saving = ref(false)
const searchQuery = ref('')
const postSearchQuery = ref('')
const showcaseSearchQuery = ref('')

const globalConfig = computed(() => normalizeBlogSidebarConfig(store.settings?.blogSidebarConfig))
const draft = ref(normalizeBlogSidebarConfig(store.settings?.blogSidebarConfig))

watch(
  () => store.settings?.blogSidebarConfig,
  (val) => {
    draft.value = normalizeBlogSidebarConfig(val)
  },
  { deep: true },
)

const publishedPosts = computed(() =>
  (store.blogPosts || []).filter((p) => p && p.Status === 'published' && p.Slug),
)

// All showcase pool items: project categories (pc-*) + published projects (p-*)
const allShowcasePool = computed(() => {
  const pubProjects = (store.projects || []).filter(
    (prj) => prj?.slug && prj.status !== 'draft' && prj.status !== 'hidden',
  )
  const catThumbBySlug = new Map()
  for (const prj of pubProjects) {
    const img = prj.coverImage || (Array.isArray(prj.images) ? prj.images[0]?.url || prj.images[0] : '') || ''
    if (prj.categorySlug && img && !catThumbBySlug.has(prj.categorySlug)) {
      catThumbBySlug.set(prj.categorySlug, img)
    }
  }
  const list = []
  for (const cat of store.projectCategories || []) {
    if (!cat?.slug) continue
    list.push({
      key: `pc-${cat.slug}`,
      kind: 'cat',
      label: cat.name || cat.slug,
      path: `/du-an/danh-muc/${cat.slug}`,
      thumb: cat.coverImage || cat.image || catThumbBySlug.get(cat.slug) || '',
    })
  }
  for (const prj of pubProjects) {
    list.push({
      key: `p-${prj.slug}`,
      kind: 'prj',
      label: prj.title || prj.slug,
      path: `/du-an/${prj.slug}`,
      thumb: prj.coverImage || (Array.isArray(prj.images) ? prj.images[0]?.url || prj.images[0] : '') || '',
    })
  }
  return list
})

const allBlogCategoriesPool = computed(() => {
  const countMap = new Map()
  for (const p of publishedPosts.value) {
    if (!p.Category_Slug) continue
    countMap.set(p.Category_Slug, (countMap.get(p.Category_Slug) || 0) + 1)
  }
  return (store.blogCategories || [])
    .filter((c) => c?.Slug)
    .map((c) => ({
      Slug: String(c.Slug).trim(),
      Name: String(c.Name || c.Slug).trim(),
      count: countMap.get(c.Slug) || 0,
    }))
})

function buildCategoryEditorRows(source, pickedSlugs, customLabels) {
  const pool = allBlogCategoriesPool.value
  const labelMap = customLabels && typeof customLabels === 'object' ? customLabels : {}
  const bySlug = new Map(pool.map((c) => [c.Slug, c]))

  if (source === 'manual') {
    const cleanSlugs = normalizeIdList(pickedSlugs).filter((s) => bySlug.has(s))
    const pickedSet = new Set(cleanSlugs)
    const visibleRows = cleanSlugs.map((slug) => {
      const cat = bySlug.get(slug)
      return {
        Slug: cat.Slug,
        originalName: cat.Name,
        customLabel: String(labelMap[cat.Slug] || ''),
        count: cat.count,
        visible: true,
      }
    })
    const hiddenRows = pool
      .filter((c) => !pickedSet.has(c.Slug))
      .map((cat) => ({
        Slug: cat.Slug,
        originalName: cat.Name,
        customLabel: String(labelMap[cat.Slug] || ''),
        count: cat.count,
        visible: false,
      }))
    return [...visibleRows, ...hiddenRows]
  }

  // auto mode: active (count > 0) visible first, 0-post dimmed below
  const activeRows = pool
    .filter((c) => c.count > 0)
    .map((cat) => ({
      Slug: cat.Slug,
      originalName: cat.Name,
      customLabel: String(labelMap[cat.Slug] || ''),
      count: cat.count,
      visible: true,
    }))
  const zeroRows = pool
    .filter((c) => c.count <= 0)
    .map((cat) => ({
      Slug: cat.Slug,
      originalName: cat.Name,
      customLabel: String(labelMap[cat.Slug] || ''),
      count: cat.count,
      visible: false,
    }))
  return [...activeRows, ...zeroRows]
}

const globalCategoryEditorRows = computed(() =>
  buildCategoryEditorRows(
    draft.value.categoriesMode,
    draft.value.categorySlugs,
    draft.value.categoryLabels,
  ),
)

const globalVisibleCategoryCount = computed(
  () => globalCategoryEditorRows.value.filter((r) => r.visible).length,
)

const hasGlobalCategoryCustomizations = computed(
  () =>
    draft.value.categoriesMode === 'manual' ||
    Object.keys(draft.value.categoryLabels || {}).length > 0,
)

const globalPreviewCategories = computed(() =>
  resolveSidebarBlogCategories(
    {
      visible: Boolean(draft.value.enabled && draft.value.showCategories),
      source: draft.value.categoriesMode,
      categorySlugs: draft.value.categorySlugs,
      customLabels: draft.value.categoryLabels,
    },
    store.blogCategories || [],
    store.blogPosts || [],
  ),
)

function toggleGlobalCategory(slug) {
  const visibleSlugs = globalCategoryEditorRows.value.filter((r) => r.visible).map((r) => r.Slug)
  const idx = visibleSlugs.indexOf(slug)
  if (idx >= 0) visibleSlugs.splice(idx, 1)
  else visibleSlugs.push(slug)
  draft.value.categoriesMode = 'manual'
  draft.value.categorySlugs = visibleSlugs
}

function moveGlobalCategory(slug, delta) {
  const visibleSlugs = globalCategoryEditorRows.value.filter((r) => r.visible).map((r) => r.Slug)
  const idx = visibleSlugs.indexOf(slug)
  const target = idx + delta
  if (idx < 0 || target < 0 || target >= visibleSlugs.length) return
  const [moved] = visibleSlugs.splice(idx, 1)
  visibleSlugs.splice(target, 0, moved)
  draft.value.categoriesMode = 'manual'
  draft.value.categorySlugs = visibleSlugs
}

function setGlobalCategoryLabel(slug, val) {
  const next = { ...draft.value.categoryLabels }
  if (String(val || '').trim()) next[slug] = String(val)
  else delete next[slug]
  draft.value.categoryLabels = next
}

function resetGlobalCategories() {
  draft.value.categoriesMode = 'auto'
  draft.value.categorySlugs = []
  draft.value.categoryLabels = {}
}

// --- GLOBAL MODE HELPERS ---
const globalSelectedPosts = computed(() => {
  const byId = new Map((store.blogPosts || []).map((p) => [p.ID, p]))
  return normalizeIdList(draft.value.featuredPostIds).map((id) => byId.get(id)).filter(Boolean)
})

const globalCandidates = computed(() => {
  const picked = new Set(normalizeIdList(draft.value.featuredPostIds))
  const q = searchQuery.value.trim().toLowerCase()
  return publishedPosts.value
    .filter((p) => !picked.has(p.ID))
    .filter((p) => !q || `${p.Title} ${p.Category_Name} ${p.Slug}`.toLowerCase().includes(q))
    .slice(0, 10)
})

const globalPreview = computed(() =>
  resolveSidebarFeaturedPosts(null, store.blogPosts || [], draft.value),
)

const globalPreviewShowcase = computed(() =>
  allShowcasePool.value.slice(0, Number(draft.value.showcaseMaxCount) || 5),
)

function addGlobalPicked(id) {
  const list = normalizeIdList(draft.value.featuredPostIds)
  if (!list.includes(id)) list.push(id)
  draft.value.featuredPostIds = list
}

function removeGlobalPicked(id) {
  draft.value.featuredPostIds = normalizeIdList(draft.value.featuredPostIds).filter((x) => x !== id)
}

function moveGlobalPicked(idx, delta) {
  const list = [...normalizeIdList(draft.value.featuredPostIds)]
  const target = idx + delta
  if (target < 0 || target >= list.length) return
  const [item] = list.splice(idx, 1)
  list.splice(target, 0, item)
  draft.value.featuredPostIds = list
}

async function handleSaveGlobal() {
  saving.value = true
  try {
    const saved = await saveBlogSidebarConfig(draft.value)
    draft.value = normalizeBlogSidebarConfig(saved)
    emit('notify', 'Đã lưu cấu hình Sidebar cho trang Blog!')
  } catch (err) {
    emit('notify', 'Lỗi lưu cấu hình Sidebar: ' + (err?.message || ''), 'err')
  } finally {
    saving.value = false
  }
}

function resetGlobalDefaults() {
  draft.value = normalizeBlogSidebarConfig(DEFAULT_BLOG_SIDEBAR_CONFIG)
  emit('notify', 'Đã đặt lại mặc định — bấm Lưu cấu hình Sidebar để áp dụng.')
}

// --- PER-POST 4-BLOCK OVERRIDE HELPERS ---
const postOv = computed(() => normalizePostSidebarOverride(props.post || {}))

const effectivePostSidebar = computed(() =>
  resolveEffectiveBlogSidebar(props.post || {}, store.blogPosts || [], globalConfig.value),
)

function cloneNormalizedOverride() {
  const cur = normalizePostSidebarOverride(props.post || {})
  return {
    layout: cur.layout,
    featured: { ...cur.featured, postIds: [...cur.featured.postIds] },
    showcase: { ...cur.showcase, itemKeys: [...cur.showcase.itemKeys] },
    categories: {
      ...cur.categories,
      categorySlugs: [...cur.categories.categorySlugs],
      customLabels: { ...cur.categories.customLabels },
    },
    miniToc: { ...cur.miniToc },
    stickyCta: { ...cur.stickyCta },
  }
}

function syncLegacyFeaturedFields(ov) {
  if (!props.post) return
  if (ov.featured.mode === 'hidden') {
    props.post.Sidebar_Featured_Mode = 'hidden'
    props.post.Sidebar_Featured_Title = ''
    props.post.Sidebar_Featured_Ids = []
  } else if (ov.featured.mode === 'custom') {
    props.post.Sidebar_Featured_Mode = ov.featured.source === 'manual' ? 'manual' : 'auto'
    props.post.Sidebar_Featured_Title = ov.featured.title || ''
    props.post.Sidebar_Featured_Ids = ov.featured.source === 'manual' ? [...ov.featured.postIds] : []
  } else {
    props.post.Sidebar_Featured_Mode = 'global'
    props.post.Sidebar_Featured_Title = ''
    props.post.Sidebar_Featured_Ids = []
  }
}

function commitPostOverride(nextOv) {
  if (!props.post) return
  props.post.Sidebar_Override = nextOv
  syncLegacyFeaturedFields(nextOv)
}

function setMasterLayout(val) {
  const next = cloneNormalizedOverride()
  next.layout = val === 'show' || val === 'hide' ? val : 'global'
  commitPostOverride(next)
}

function setBlockMode(blockKey, modeVal) {
  const next = cloneNormalizedOverride()
  if (!next[blockKey]) return
  next[blockKey].mode = modeVal === 'custom' || modeVal === 'hidden' ? modeVal : 'global'
  commitPostOverride(next)
}

function updateBlock(blockKey, patch) {
  const next = cloneNormalizedOverride()
  if (!next[blockKey]) return
  next[blockKey] = { ...next[blockKey], ...patch }
  commitPostOverride(next)
}

function resetPostSidebarToGlobal() {
  commitPostOverride(normalizePostSidebarOverride({}))
}

// Row status summaries
const featuredRowSummary = computed(() => {
  const f = postOv.value.featured
  if (f.mode === 'hidden') return 'Đang ẩn riêng ở bài này'
  if (f.mode === 'custom') {
    const title = f.title || globalConfig.value.featuredTitle
    return f.source === 'manual'
      ? `Tùy chỉnh: "${title}" · Tự chọn (${f.postIds.length} bài)`
      : `Tùy chỉnh: "${title}" · Tự động (${f.maxCount || globalConfig.value.featuredMaxCount} bài)`
  }
  if (!globalConfig.value.showFeatured) return 'Theo chung: Đang ẩn'
  return `Theo chung: "${globalConfig.value.featuredTitle}" · ${
    globalConfig.value.featuredMode === 'manual'
      ? `Tự chọn (${globalConfig.value.featuredPostIds.length} bài)`
      : `Tự động (${globalConfig.value.featuredMaxCount} bài)`
  }`
})

const showcaseRowSummary = computed(() => {
  const s = postOv.value.showcase
  if (s.mode === 'hidden') return 'Đang ẩn riêng ở bài này'
  if (s.mode === 'custom') {
    const title = s.title || globalConfig.value.showcaseTitle
    return s.source === 'manual'
      ? `Tùy chỉnh: "${title}" · Tự chọn (${s.itemKeys.length} mục)`
      : `Tùy chỉnh: "${title}" · Tự động (${s.maxCount || globalConfig.value.showcaseMaxCount} mục)`
  }
  if (!globalConfig.value.showShowcase) return 'Theo chung: Đang ẩn'
  return `Theo chung: "${globalConfig.value.showcaseTitle}" (${globalConfig.value.showcaseMaxCount} mục)`
})

const categoriesRowSummary = computed(() => {
  const c = postOv.value.categories
  if (c.mode === 'hidden') return 'Đang ẩn riêng ở bài này'
  if (c.mode === 'custom') {
    const title = c.title || globalConfig.value.categoriesTitle
    if (c.source === 'manual') {
      return `Tùy chỉnh: "${title}" · ${c.categorySlugs.length}/${allBlogCategoriesPool.value.length} chuyên mục`
    }
    const renamed = Object.keys(c.customLabels || {}).length
    return renamed > 0
      ? `Tùy chỉnh: "${title}" · Đổi tên ${renamed} mục`
      : `Tùy chỉnh: "${title}" · Tự động`
  }
  return globalConfig.value.showCategories
    ? `Theo chung: "${globalConfig.value.categoriesTitle}"${
        globalConfig.value.categoriesMode === 'manual'
          ? ` (${globalConfig.value.categorySlugs.length} mục)`
          : ''
      }`
    : 'Theo chung: Đang ẩn'
})

// Per-post Blog Categories editor helpers
const postCategoryEditorRows = computed(() =>
  buildCategoryEditorRows(
    postOv.value.categories.source,
    postOv.value.categories.categorySlugs,
    postOv.value.categories.customLabels,
  ),
)

const postVisibleCategoryCount = computed(
  () => postCategoryEditorRows.value.filter((r) => r.visible).length,
)

const hasPostCategoryCustomizations = computed(
  () =>
    postOv.value.categories.source === 'manual' ||
    Object.keys(postOv.value.categories.customLabels || {}).length > 0,
)

function togglePostCategory(slug) {
  const visibleSlugs = postCategoryEditorRows.value.filter((r) => r.visible).map((r) => r.Slug)
  const idx = visibleSlugs.indexOf(slug)
  if (idx >= 0) visibleSlugs.splice(idx, 1)
  else visibleSlugs.push(slug)
  updateBlock('categories', { source: 'manual', categorySlugs: visibleSlugs })
}

function movePostCategory(slug, delta) {
  const visibleSlugs = postCategoryEditorRows.value.filter((r) => r.visible).map((r) => r.Slug)
  const idx = visibleSlugs.indexOf(slug)
  const target = idx + delta
  if (idx < 0 || target < 0 || target >= visibleSlugs.length) return
  const [moved] = visibleSlugs.splice(idx, 1)
  visibleSlugs.splice(target, 0, moved)
  updateBlock('categories', { source: 'manual', categorySlugs: visibleSlugs })
}

function setPostCategoryLabel(slug, val) {
  const next = { ...postOv.value.categories.customLabels }
  if (String(val || '').trim()) next[slug] = String(val)
  else delete next[slug]
  updateBlock('categories', { customLabels: next })
}

function resetPostCategoriesSelection() {
  updateBlock('categories', { source: 'auto', categorySlugs: [], customLabels: {} })
}

const miniTocRowSummary = computed(() => {
  const t = postOv.value.miniToc
  if (t.mode === 'hidden') return 'Đang ẩn riêng ở bài này'
  if (t.mode === 'custom') {
    return `Tùy chỉnh: "${t.title || globalConfig.value.miniTocTitle}"`
  }
  return globalConfig.value.showMiniToc
    ? `Theo chung: "${globalConfig.value.miniTocTitle}"`
    : 'Theo chung: Đang ẩn'
})

const stickyCtaRowSummary = computed(() => {
  const c = postOv.value.stickyCta
  if (c.mode === 'hidden') return 'Đang ẩn riêng ở bài này'
  if (c.mode === 'custom') {
    const btn = c.btnText || globalConfig.value.stickyCtaBtnText
    return `Tùy chỉnh: "${btn}"${c.btnUrl ? ` → ${c.btnUrl}` : ''}`
  }
  return globalConfig.value.showStickyCta
    ? `Theo chung: "${globalConfig.value.stickyCtaBtnText}"`
    : 'Theo chung: Đang ẩn'
})

// Per-post Featured manual picker
const postSelectedPosts = computed(() => {
  if (!props.post) return []
  const byId = new Map((store.blogPosts || []).map((p) => [p.ID, p]))
  return postOv.value.featured.postIds
    .filter((id) => !props.post.ID || id !== props.post.ID)
    .map((id) => byId.get(id))
    .filter(Boolean)
})

const postCandidates = computed(() => {
  if (!props.post) return []
  const picked = new Set(postOv.value.featured.postIds)
  const q = postSearchQuery.value.trim().toLowerCase()
  return publishedPosts.value
    .filter((p) => p.ID !== props.post.ID && !picked.has(p.ID))
    .filter((p) => !q || `${p.Title} ${p.Category_Name} ${p.Slug}`.toLowerCase().includes(q))
    .slice(0, 8)
})

function addPostPicked(id) {
  if (!props.post || id === props.post.ID) return
  const list = [...postOv.value.featured.postIds]
  if (!list.includes(id)) list.push(id)
  updateBlock('featured', { postIds: list })
}

function removePostPicked(id) {
  updateBlock('featured', {
    postIds: postOv.value.featured.postIds.filter((x) => x !== id),
  })
}

function movePostPicked(idx, delta) {
  const list = [...postOv.value.featured.postIds]
  const target = idx + delta
  if (target < 0 || target >= list.length) return
  const [item] = list.splice(idx, 1)
  list.splice(target, 0, item)
  updateBlock('featured', { postIds: list })
}

// Per-post Showcase manual picker
const postSelectedShowcase = computed(() => {
  const byKey = new Map(allShowcasePool.value.map((x) => [x.key, x]))
  return postOv.value.showcase.itemKeys.map((k) => byKey.get(k)).filter(Boolean)
})

const showcaseCandidates = computed(() => {
  const picked = new Set(postOv.value.showcase.itemKeys)
  const q = showcaseSearchQuery.value.trim().toLowerCase()
  return allShowcasePool.value
    .filter((item) => !picked.has(item.key))
    .filter((item) => !q || `${item.label} ${item.key}`.toLowerCase().includes(q))
    .slice(0, 8)
})

function addShowcasePicked(key) {
  const list = [...postOv.value.showcase.itemKeys]
  if (!list.includes(key)) list.push(key)
  updateBlock('showcase', { itemKeys: list })
}

function removeShowcasePicked(key) {
  updateBlock('showcase', {
    itemKeys: postOv.value.showcase.itemKeys.filter((k) => k !== key),
  })
}

function moveShowcasePicked(idx, delta) {
  const list = [...postOv.value.showcase.itemKeys]
  const target = idx + delta
  if (target < 0 || target >= list.length) return
  const [item] = list.splice(idx, 1)
  list.splice(target, 0, item)
  updateBlock('showcase', { itemKeys: list })
}

// --- LIVE VISUAL PREVIEW COMPUTEDS (PER-POST) ---
const postPreviewShowcaseItems = computed(() => {
  const sh = effectivePostSidebar.value.showcase
  if (!sh.visible) return []
  if (sh.source === 'manual' && sh.itemKeys.length) {
    const byKey = new Map(allShowcasePool.value.map((x) => [x.key, x]))
    const picked = sh.itemKeys.map((k) => byKey.get(k)).filter(Boolean)
    if (picked.length) return picked
  }
  return allShowcasePool.value.slice(0, sh.maxCount)
})

const postPreviewTocItems = computed(() => {
  if (!props.post) return []
  const clean = sanitizeBlogHtml(props.post.Content_HTML || '')
  const { tocItems } = extractTocAndInjectHeadingIds(clean, {
    maxLevel: Number(props.post.TOC_Max_Level) || 3,
    customLabels: props.post.TOC_Custom_Labels || {},
    hiddenIds: props.post.TOC_Hidden_Ids || [],
  })
  return tocItems
})

const postPreviewShowMiniToc = computed(() =>
  Boolean(
    effectivePostSidebar.value.enabled &&
      effectivePostSidebar.value.miniToc.visible &&
      props.post?.TOC_Enabled !== false &&
      postPreviewTocItems.value.length > 0,
  ),
)

const postPreviewBlogCategories = computed(() =>
  resolveSidebarBlogCategories(
    effectivePostSidebar.value.categories,
    store.blogCategories || [],
    store.blogPosts || [],
  ),
)

const postPreviewHasAnyWidget = computed(() =>
  Boolean(
    effectivePostSidebar.value.enabled &&
      (effectivePostSidebar.value.featured.visible ||
        effectivePostSidebar.value.showcase.visible ||
        (effectivePostSidebar.value.categories.visible && postPreviewBlogCategories.value.length > 0) ||
        postPreviewShowMiniToc.value ||
        effectivePostSidebar.value.stickyCta.visible),
  ),
)
</script>

<style scoped>
.sidebar-admin-box {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 20px 22px;
  margin-top: 20px;
}

.sb-admin-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.sb-admin-head h3 {
  margin: 0 0 4px;
  font-size: 1.2rem;
}

.sb-admin-head p {
  margin: 0;
  font-size: 0.84rem;
  color: var(--ink-muted);
}

.sb-admin-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 285px;
  gap: 18px;
  align-items: start;
}

.sb-post-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  align-items: start;
  min-width: 0;
}

.sb-admin-form,
.sb-blocks-col {
  display: grid;
  gap: 12px;
  min-width: 0;
}

.sb-sec {
  background: var(--bg-cream);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 14px 16px;
}

.sb-sec__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.sb-sec__head h4 {
  margin: 0;
  font-size: 0.9rem;
  color: var(--navy);
}

.sb-sec__body {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed var(--border-strong);
}

/* Per-post header & 4-block compact rows */
.sb-post-card {
  margin-top: 18px;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
  container-type: inline-size;
}

.sb-post-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}

.sb-post-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 3px;
}

.sb-post-title-row h4 {
  margin: 0;
}

.sb-status-pill {
  font-size: 0.7rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--bg-surface);
  border: 1px solid var(--border-strong);
  color: var(--ink-muted);
}

.sb-status-pill.is-custom {
  background: rgba(180, 136, 91, 0.16);
  border-color: rgba(180, 136, 91, 0.45);
  color: #7a5228;
}

.sb-post-master {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.sb-master-select {
  width: auto;
  min-width: 215px;
  font-size: 0.8rem;
  padding: 6px 10px;
}

.sb-notice-box {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background: var(--bg-surface);
  border: 1px dashed var(--border-strong);
  font-size: 0.82rem;
  color: var(--navy);
}

.sb-notice-box.is-warn {
  background: rgba(180, 136, 91, 0.1);
  border-color: rgba(180, 136, 91, 0.45);
}

.sb-notice-box span {
  font-size: 0.78rem;
  color: var(--ink-muted);
}

.sb-row-card {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 11px 13px;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
  transition: border-color 0.16s ease, opacity 0.16s ease;
}

.sb-row-card.is-custom {
  border-color: var(--bronze);
}

.sb-row-card.is-hidden {
  background: var(--bg-cream);
  opacity: 0.82;
}

.sb-row-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.sb-row-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1;
}

.sb-row-name {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--navy);
}

.sb-row-summary {
  font-size: 0.75rem;
  color: var(--ink-subtle);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sb-seg {
  display: inline-flex;
  border: 1px solid var(--border-strong);
  border-radius: 7px;
  overflow: hidden;
  background: var(--bg-cream);
  flex-shrink: 0;
}

.sb-seg button {
  border: none;
  background: transparent;
  padding: 5px 10px;
  font-size: 0.74rem;
  font-weight: 600;
  color: var(--ink-muted);
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.sb-seg button + button {
  border-left: 1px solid var(--border);
}

.sb-seg button:hover {
  color: var(--navy);
}

.sb-seg button.active {
  background: var(--navy);
  color: var(--ink-on-dark);
}

.sb-seg button.active.is-hide {
  background: #8f3b3b;
  color: #fff;
}

.sb-row-body {
  margin-top: 11px;
  padding-top: 11px;
  border-top: 1px dashed var(--border-strong);
}

/* Picker */
.sb-picker {
  background: var(--bg-cream);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 11px 12px;
  margin-top: 8px;
}

.sb-picker__title {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--navy);
  margin-bottom: 8px;
}

.sb-picked-list {
  display: grid;
  gap: 6px;
  margin-bottom: 10px;
}

.sb-picked-item {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  box-sizing: border-box;
  padding: 6px 8px;
  border-radius: 6px;
  background: var(--bg-surface);
  border: 1px solid var(--border-bronze);
  font-size: 0.8rem;
}

.sb-picked-idx {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--navy);
  color: var(--ink-on-dark);
  font-size: 0.7rem;
  font-weight: 700;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.sb-opt-thumb {
  width: 48px;
  height: 34px;
  border-radius: 5px;
  overflow: hidden;
  background: var(--bg-cream);
  border: 1px solid var(--border);
  display: grid;
  place-items: center;
  flex-shrink: 0;
  color: var(--ink-subtle);
}

.sb-opt-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.sb-opt-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.sb-opt-meta small {
  font-size: 0.69rem;
  color: var(--ink-subtle);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sb-picked-name,
.sb-cand-title {
  font-weight: 600;
  color: var(--navy);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sb-cand-plus {
  flex-shrink: 0;
  color: var(--bronze);
}

.sb-picked-btns {
  display: inline-flex;
  gap: 3px;
  flex-shrink: 0;
}

.mini-icon-btn {
  width: 25px;
  height: 25px;
  border-radius: 5px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  color: var(--navy);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.mini-icon-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.mini-icon-btn.is-danger:hover {
  border-color: #b53838;
  color: #b53838;
}

.sb-search-input {
  width: 100%;
  margin-bottom: 8px;
  font-size: 0.82rem;
}

.sb-cand-list {
  display: grid;
  gap: 5px;
  max-height: 175px;
  overflow-y: auto;
  padding-right: 4px;
}

@supports not selector(::-webkit-scrollbar) {
  .sb-cand-list {
    scrollbar-width: thin;
    scrollbar-color: rgba(115, 87, 61, 0.35) transparent;
  }
}

.sb-cand-list::-webkit-scrollbar {
  width: 4px;
}

.sb-cand-list::-webkit-scrollbar-track {
  background: transparent;
}

.sb-cand-list::-webkit-scrollbar-thumb {
  background: rgba(115, 87, 61, 0.3);
  border-radius: 999px;
}

.sb-cand-list::-webkit-scrollbar-button {
  display: none;
}

.sb-cand-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  text-align: left;
  padding: 6px 9px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--bg-surface);
  color: var(--navy);
  font-size: 0.79rem;
  cursor: pointer;
}

.sb-cand-btn:hover {
  border-color: var(--bronze);
}

.sb-pin-tag,
.sb-type-tag {
  font-style: normal;
  font-size: 0.65rem;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 999px;
  flex-shrink: 0;
}

.sb-pin-tag,
.sb-type-tag.is-cat {
  background: rgba(180, 136, 91, 0.18);
  color: #7a5228;
}

.sb-type-tag.is-prj {
  background: rgba(29, 43, 68, 0.1);
  color: var(--navy);
}

.sb-muted {
  margin: 0 0 8px;
  font-size: 0.77rem;
  color: var(--ink-subtle);
}

/* Interactive Blog Categories checklist editor */
.sb-cat-editor {
  background: var(--bg-cream);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 10px 12px;
}

.sb-cat-editor__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
  font-size: 0.77rem;
  font-weight: 700;
  color: var(--navy);
}

.sb-text-btn {
  border: none;
  background: transparent;
  color: var(--bronze);
  font-size: 0.74rem;
  font-weight: 700;
  cursor: pointer;
  padding: 0;
  text-decoration: underline;
}

.sb-cat-rows {
  display: grid;
  gap: 6px;
}

.sb-cat-row {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 5px 7px;
  border-radius: 6px;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  transition: opacity 0.15s ease, border-color 0.15s ease;
}

.sb-cat-row.is-off {
  opacity: 0.56;
  background: transparent;
  border-style: dashed;
}

.mini-icon-btn.is-eye-on {
  border-color: var(--bronze);
  color: var(--bronze);
}

.sb-cat-label-input {
  flex: 1;
  min-width: 0;
  padding: 4px 8px;
  font-size: 0.8rem;
  border-radius: 5px;
  border: 1px solid var(--border);
  background: var(--bg-cream);
  color: var(--navy);
}

.sb-cat-label-input:focus {
  border-color: var(--bronze);
  background: var(--bg-surface);
  outline: none;
}

.sb-cat-label-input:disabled {
  background: transparent;
  border-color: transparent;
  cursor: not-allowed;
}

.sb-cat-count-pill {
  font-size: 0.69rem;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 999px;
  background: var(--bg-cream);
  color: var(--ink-subtle);
  flex-shrink: 0;
}

/* Live Preview column */
.sb-preview {
  display: grid;
  gap: 10px;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
  overflow: hidden;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 12px;
}

.sb-admin-grid .sb-preview {
  position: sticky;
  top: 16px;
}

.sb-pv-cards-wrap {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 10px;
  align-items: start;
  min-width: 0;
}

.sb-preview__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.sb-preview__kicker {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--taupe);
}

.sb-live-dot {
  font-size: 0.66rem;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(29, 122, 74, 0.12);
  color: #1d7a4a;
}

.sb-live-dot.is-off {
  background: rgba(143, 59, 59, 0.12);
  color: #8f3b3b;
}

.sb-pv-empty {
  padding: 14px 10px;
  border-radius: 6px;
  background: var(--bg-cream);
  border: 1px dashed var(--border-strong);
  font-size: 0.76rem;
  line-height: 1.5;
  color: var(--ink-subtle);
  text-align: center;
}

.sb-pv-card {
  background: var(--bg-cream);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 11px 12px;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
  overflow: hidden;
}

.sb-pv-card.is-accent {
  border-left: 3px solid var(--bronze);
}

.sb-pv-card.is-sticky-cta {
  background: var(--navy);
  border-color: var(--navy);
  color: var(--ink-on-dark);
}

.sb-pv-scta-title {
  font-size: 0.78rem;
  font-weight: 700;
  color: #fff;
  margin-bottom: 4px;
}

.sb-pv-scta-desc {
  font-size: 0.7rem;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.76);
  margin-bottom: 8px;
}

.sb-pv-cta.is-bronze {
  background: var(--bronze);
  color: #fff;
}

.sb-pv-cta-sec {
  margin-top: 6px;
  text-align: center;
  padding: 5px 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.35);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 600;
}

.sb-pv-title {
  font-size: 0.73rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--navy);
  padding-bottom: 6px;
  margin-bottom: 8px;
  border-bottom: 1px solid var(--border);
}

.sb-pv-title.is-inline {
  padding-bottom: 0;
  margin-bottom: 0;
  border-bottom: none;
}

.sb-pv-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 6px;
}

.sb-pv-list li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  min-width: 0;
  font-size: 0.75rem;
  line-height: 1.38;
  color: var(--navy);
}

.sb-pv-thumb {
  width: 44px;
  height: 32px;
  border-radius: 5px;
  overflow: hidden;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.sb-pv-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.sb-pv-thumb span {
  color: var(--bronze);
  font-weight: 700;
  font-size: 0.72rem;
}

.sb-pv-list li strong {
  flex: 1;
  min-width: 0;
  font-weight: 600;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.sb-pv-links {
  list-style: none;
  margin: 0 0 9px;
  padding: 0;
  display: grid;
  gap: 4px;
}

.sb-pv-links li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  min-width: 0;
  padding: 4px 0;
  border-bottom: 1px solid var(--border);
  font-size: 0.75rem;
  color: var(--navy);
}

.sb-pv-link-left {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  flex: 1;
}

.sb-pv-mini-thumb {
  width: 28px;
  height: 22px;
  border-radius: 4px;
  object-fit: cover;
  flex-shrink: 0;
  border: 1px solid var(--border);
}

.sb-pv-links li span {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sb-pv-links li:last-child {
  border-bottom: none;
}

.sb-pv-cats {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 4px;
}

.sb-pv-cats li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 4px 7px;
  border-radius: 5px;
  font-size: 0.74rem;
  color: var(--navy);
}

.sb-pv-cats li.active {
  background: rgba(180, 136, 91, 0.18);
  font-weight: 700;
}

.sb-pv-cats li em {
  font-style: normal;
  font-size: 0.68rem;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--bg-surface);
  color: var(--ink-subtle);
}

.sb-pv-cta {
  text-align: center;
  padding: 7px 10px;
  border-radius: 999px;
  background: var(--navy);
  color: var(--ink-on-dark);
  font-size: 0.74rem;
  font-weight: 700;
}

.sb-pv-sub {
  margin-top: 5px;
  text-align: center;
  font-size: 0.7rem;
  color: var(--ink-subtle);
}

.sb-pv-mtoc-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-bottom: 6px;
}

.sb-pv-pct {
  font-size: 0.66rem;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(180, 136, 91, 0.18);
  color: #7a5228;
}

.sb-pv-bar {
  height: 3px;
  border-radius: 999px;
  background: var(--border);
  overflow: hidden;
  margin-bottom: 8px;
}

.sb-pv-bar i {
  display: block;
  height: 100%;
  background: var(--bronze);
}

.sb-pv-toc {
  font-size: 0.74rem;
  color: var(--ink-muted);
}

.sb-pv-toc-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 4px;
}

.sb-pv-toc-list li {
  display: flex;
  gap: 5px;
  min-width: 0;
  font-size: 0.73rem;
  color: var(--ink-muted);
  padding: 2px 5px;
  border-radius: 4px;
}

.sb-pv-toc-list li.lvl-3 {
  padding-left: 14px;
  font-size: 0.71rem;
}

.sb-pv-toc-list li.lvl-4 {
  padding-left: 22px;
  font-size: 0.7rem;
}

.sb-pv-toc-list li.active {
  background: rgba(180, 136, 91, 0.16);
  color: var(--navy);
  font-weight: 700;
}

.sb-pv-toc-list li span {
  color: var(--bronze);
  font-weight: 700;
  flex-shrink: 0;
}

.sb-pv-toc-list li em {
  flex: 1;
  min-width: 0;
  font-style: normal;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sb-pv-note {
  margin: 6px 0 0;
  font-size: 0.7rem;
  color: var(--ink-subtle);
  font-style: italic;
}

.sb-admin-foot {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--border);
}

@container (min-width: 900px) {
  .sb-post-grid {
    grid-template-columns: minmax(0, 1fr) 270px;
  }

  .sb-post-grid .sb-preview {
    position: sticky;
    top: 16px;
  }

  .sb-post-grid .sb-pv-cards-wrap {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 1020px) {
  .sb-admin-grid {
    grid-template-columns: 1fr;
  }

  .sb-admin-grid .sb-preview {
    position: static;
  }
}
</style>
