<template>
  <div v-if="!authReady" class="admin-auth-loading">
    <span>Đang kiểm tra phiên quản trị PH47 DESIGN...</span>
  </div>
  <AdminLoginView v-else-if="!currentUser" :notice="authWarning" @authenticated="onLoginSuccess" />
  <div v-else class="admin-layout" :class="{ 'is-sidebar-collapsed': sidebarCollapsed }">
    <!-- Mobile Sidebar Backdrop -->
    <transition name="sb-backdrop">
      <div v-if="sidebarOpen" class="sidebar-backdrop" @click="sidebarOpen = false"></div>
    </transition>

    <!-- Fixed Left Sidebar -->
    <aside class="admin-sidebar" :class="{ 'is-open': sidebarOpen }">
      <div class="sidebar-brand">
        <RouterLink to="/" class="admin-logo">
          <BrandLogo :light="true" :height="36" />
        </RouterLink>
        <span class="admin-badge">CMS QUẢN TRỊ</span>
        <button
          type="button"
          class="sidebar-collapse-desktop"
          title="Thu gọn thanh bên"
          aria-label="Thu gọn thanh bên"
          @click="toggleDesktopSidebar"
        >
          <PanelLeftClose :size="16" />
        </button>
        <button type="button" class="sidebar-close-btn" aria-label="Đóng menu" @click="sidebarOpen = false">
          <X :size="18" />
        </button>
      </div>

      <nav class="sidebar-nav" aria-label="Danh mục quản trị">
        <span class="sidebar-group-lbl">NỘI DUNG WEBSITE</span>
        <button
          v-for="tab in contentTabs"
          :key="tab.id"
          type="button"
          class="sidebar-item"
          :class="{ 'is-active': activeTab === tab.id }"
          @click="switchTab(tab.id)"
        >
          <component :is="tab.icon" :size="17" />
          <span class="sidebar-item__label">{{ tab.label }}</span>
          <span v-if="tab.count !== undefined" class="sidebar-count">{{ tab.count }}</span>
        </button>

        <span class="sidebar-group-lbl" style="margin-top: 18px">KHÁCH HÀNG &amp; CẤU HÌNH</span>
        <button
          v-for="tab in configTabs"
          :key="tab.id"
          type="button"
          class="sidebar-item"
          :class="{ 'is-active': activeTab === tab.id }"
          @click="switchTab(tab.id)"
        >
          <component :is="tab.icon" :size="17" />
          <span class="sidebar-item__label">{{ tab.label }}</span>
          <span v-if="tab.count !== undefined" class="sidebar-count">{{ tab.count }}</span>
        </button>
      </nav>

      <div class="sidebar-footer">
        <button
          v-if="store.usingSeedFallback"
          type="button"
          class="btn btn--bronze btn--sm"
          style="width: 100%"
          :disabled="seeding"
          @click="handleSeed"
        >
          <Database :size="14" /> {{ seeding ? 'Đang nạp...' : 'Nạp dữ liệu mẫu' }}
        </button>
        <RouterLink to="/" class="btn btn--outline-light btn--sm" style="width: 100%" target="_blank">
          <ExternalLink :size="14" /> Xem Website
        </RouterLink>
        <button type="button" class="sidebar-logout" @click="handleLogout">
          <LogOut :size="15" /> Đăng xuất Admin
        </button>
      </div>
    </aside>

    <!-- Main Workspace -->
    <div class="admin-main">
      <!-- Compact Workspace Header -->
      <header class="admin-workspace-bar">
        <div class="workspace-bar__left">
          <button
            type="button"
            class="sidebar-toggle-btn sidebar-toggle-btn--desktop"
            :title="sidebarCollapsed ? 'Mở thanh bên' : 'Thu gọn thanh bên'"
            :aria-label="sidebarCollapsed ? 'Mở thanh bên' : 'Thu gọn thanh bên'"
            :aria-expanded="!sidebarCollapsed"
            @click="toggleDesktopSidebar"
          >
            <PanelLeftOpen v-if="sidebarCollapsed" :size="19" />
            <PanelLeftClose v-else :size="19" />
          </button>
          <button
            type="button"
            class="sidebar-toggle-btn sidebar-toggle-btn--mobile"
            aria-label="Mở menu quản trị"
            :aria-expanded="sidebarOpen"
            @click="sidebarOpen = !sidebarOpen"
          >
            <Menu :size="20" />
          </button>
          <span class="workspace-crumb">{{ activeTabLabel }}</span>
        </div>
        <div class="workspace-bar__right">
          <span class="workspace-user">{{ currentUser?.email }}</span>
          <RouterLink to="/" target="_blank" class="btn btn--outline btn--sm">
            <ExternalLink :size="14" /> Xem trang chủ
          </RouterLink>
        </div>
      </header>

      <!-- Toast Notification -->
      <div v-if="toast.text" class="admin-toast" :class="`is-${toast.type}`">
        {{ toast.text }}
      </div>

      <div class="admin-body">
      <!-- Seed Notice -->
      <div v-if="store.usingSeedFallback" class="seed-alert">
        <div>
          <strong>Database Firebase hiện chưa có dữ liệu!</strong>
          <span>
            Website đang hiển thị bộ dữ liệu mẫu mặc định (12 Dự án, 6 Sản phẩm, 3 Bài Blog SEO 100/100). Bấm nút bên cạnh để lưu toàn bộ vào Firebase RTDB rồi tùy chỉnh thoải mái.
          </span>
        </div>
        <button type="button" class="btn btn--primary btn--sm" :disabled="seeding" @click="handleSeed">
          {{ seeding ? 'Đang khởi tạo...' : 'Khởi tạo vào Firebase ngay' }}
        </button>
      </div>

      <!-- ================= TAB 0: PAGE CONTENT CMS (6 LANGUAGES + PRICING) ================= -->
      <section v-if="activeTab === 'pages'">
        <AdminPagesPanel
          :settings="settingsForm"
          :saving="saving"
          :has-changes="isSettingsDirty"
          @save="submitSettings"
        />
      </section>

      <!-- ================= TAB 1: PRODUCTS ================= -->
      <section v-if="activeTab === 'products'">
        <div v-if="!editingProduct">
          <div class="panel-head">
            <div>
              <h1>Quản lý Sản phẩm Nội thất &amp; Vật liệu</h1>
              <p>Upload nhiều ảnh tự động nén WebP, chỉnh thông số kỹ thuật, giá và SEO.</p>
            </div>
            <button type="button" class="btn btn--primary" @click="openNewProduct">
              <Plus :size="16" /> Thêm sản phẩm mới
            </button>
          </div>

          <div class="admin-table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Sản phẩm</th>
                  <th>Danh mục</th>
                  <th>Giá hiển thị</th>
                  <th>Trạng thái</th>
                  <th style="text-align: right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="prd in store.products" :key="prd.id">
                  <td>
                    <div class="row-item">
                      <img :src="prd.coverImage" :alt="prd.name" class="row-thumb" />
                      <div>
                        <strong>{{ prd.name }}</strong>
                        <small>/san-pham/{{ prd.slug }} · {{ (prd.images || []).length || 1 }} ảnh</small>
                      </div>
                    </div>
                  </td>
                  <td>{{ prd.categoryName }}</td>
                  <td><strong style="color: var(--taupe)">{{ formatPriceVnd(prd.price, prd.priceText) }}</strong></td>
                  <td>
                    <span class="badge" :class="prd.status === 'published' ? 'badge--ok' : 'badge--muted'">
                      {{ prd.status === 'published' ? 'Hiển thị' : 'Bản nháp' }}
                    </span>
                  </td>
                  <td style="text-align: right">
                    <div class="row-actions">
                      <button type="button" class="btn btn--outline btn--sm" @click="editProduct(prd)">Sửa</button>
                      <button type="button" class="btn btn--danger btn--sm" @click="removeProduct(prd)">Xóa</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Product Categories Manager -->
          <div class="cat-manager">
            <h3>Danh mục Sản phẩm</h3>
            <div class="cat-add-form">
              <input v-model="newProdCat.name" placeholder="Tên danh mục mới..." />
              <input v-model="newProdCat.description" placeholder="Mô tả SEO danh mục..." />
              <button type="button" class="btn btn--outline btn--sm" @click="addProductCat">Thêm danh mục</button>
            </div>
            <div class="cat-chips">
              <div v-for="cat in store.productCategories" :key="cat.id" class="cat-chip">
                <span>{{ cat.name }} <small>(/{{ cat.slug }})</small></span>
                <button type="button" title="Xóa" @click="removeCat('product_categories', cat.id)">×</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Product Editor -->
        <div v-else class="editor-card">
          <div class="editor-head">
            <h2>{{ editingProduct.id ? 'Chỉnh sửa Sản phẩm' : 'Thêm Sản phẩm mới' }}</h2>
            <div class="row-actions">
              <button type="button" class="btn btn--outline btn--sm" @click="editingProduct = null">Hủy</button>
              <button
                v-if="isProductDirty || saving"
                type="button"
                class="btn btn--primary btn--sm"
                :disabled="saving"
                @click="submitProduct"
              >
                <Save :size="14" /> {{ saving ? 'Đang lưu...' : 'Lưu sản phẩm' }}
              </button>
            </div>
          </div>

          <MultiImageUploader
            v-model="editingProduct.images"
            aspect-hint="square"
            label="Album ảnh sản phẩm (Ảnh đầu tiên là ảnh bìa)"
            folder="products"
            :default-alt-prefix="editingProduct.name"
          />

          <div class="form-grid-2">
            <div class="field">
              <label>Tên sản phẩm *</label>
              <input
                v-model="editingProduct.name"
                required
                placeholder="VD: Bàn Giám Đốc Monolith Xám Đá"
                @input="autoSlugProduct"
              />
            </div>
            <div class="field">
              <label>Đường dẫn URL (Slug)</label>
              <input v-model="editingProduct.slug" placeholder="ban-giam-doc-monolith-xam-da" />
            </div>
          </div>

          <div class="form-grid-3">
            <div class="field">
              <label>Danh mục</label>
              <select v-model="editingProduct.categoryId" @change="syncProductCat">
                <option v-for="cat in store.productCategories" :key="cat.id" :value="cat.id">
                  {{ cat.name }}
                </option>
              </select>
            </div>
            <div class="field">
              <label>Mã SKU</label>
              <input v-model="editingProduct.sku" placeholder="PH47-DESK-01" />
            </div>
            <div class="field">
              <label>Trạng thái</label>
              <select v-model="editingProduct.status">
                <option value="published">Hiển thị công khai</option>
                <option value="draft">Bản nháp (Ẩn)</option>
              </select>
            </div>
          </div>

          <div class="form-grid-3">
            <div class="field">
              <label>Giá số (VNĐ — để 0 nếu báo giá)</label>
              <input v-model.number="editingProduct.price" type="number" min="0" />
            </div>
            <div class="field">
              <label>Nhãn giá hiển thị (Tùy chọn)</label>
              <input v-model="editingProduct.priceText" placeholder="VD: Từ 4.800.000 ₫ / m² hoặc Liên hệ" />
            </div>
            <div class="field">
              <label>Thứ tự ưu tiên &amp; Nổi bật</label>
              <div style="display: flex; gap: 12px; align-items: center; height: 42px">
                <input v-model.number="editingProduct.sortOrder" type="number" style="width: 84px" />
                <label style="display: inline-flex; gap: 6px; align-items: center; font-weight: 500">
                  <input v-model="editingProduct.featured" type="checkbox" style="width: auto" /> Hiện trang chủ
                </label>
              </div>
            </div>
          </div>

          <div class="form-grid-2">
            <div class="field">
              <label>Kích thước</label>
              <input v-model="editingProduct.dimensions" placeholder="D2400 × R950 × C750 mm" />
            </div>
            <div class="field">
              <label>Tông màu</label>
              <input v-model="editingProduct.colorTone" placeholder="Xám Đá / Nâu Đà / Kem" />
            </div>
          </div>

          <div class="form-grid-2">
            <div class="field">
              <label>Chất liệu &amp; Hoàn thiện</label>
              <input v-model="editingProduct.material" placeholder="MDF lõi xanh chống ẩm, đá nung kết..." />
            </div>
            <div class="field">
              <label>Bảo hành</label>
              <input v-model="editingProduct.warranty" placeholder="Bảo hành kết cấu 36 tháng" />
            </div>
          </div>

          <div class="field">
            <label>Tóm tắt ngắn (hiển thị trên Card)</label>
            <textarea v-model="editingProduct.summary" rows="2"></textarea>
          </div>

          <div class="field">
            <label>Mô tả chi tiết (hỗ trợ định dạng trực quan &amp; HTML)</label>
            <AdminHtmlEditor
              v-model="editingProduct.descriptionHtml"
              folder="products"
              :default-alt="editingProduct.name || 'Sản phẩm nội thất PH47 DESIGN'"
              placeholder="Mô tả chất liệu, quy trình chế tác, ưu điểm nổi bật của sản phẩm..."
              :min-height="170"
              :code-rows="8"
            />
          </div>

          <div class="seo-box-inline">
            <h4>Tối ưu SEO trang Sản phẩm</h4>
            <div class="form-grid-2">
              <div class="field">
                <label>SEO Title (30–60 ký tự)</label>
                <input v-model="editingProduct.seoTitle" />
                <small>{{ (editingProduct.seoTitle || '').length }} ký tự</small>
              </div>
              <div class="field">
                <label>SEO Meta Description (110–160 ký tự)</label>
                <input v-model="editingProduct.seoDescription" />
                <small>{{ (editingProduct.seoDescription || '').length }} ký tự</small>
              </div>
            </div>
          </div>

          <AdminTranslationsBox :entity="editingProduct" :fields="PRODUCT_TR_FIELDS" />
        </div>
      </section>

      <!-- ================= TAB 2: PROJECTS ================= -->
      <section v-if="activeTab === 'projects'">
        <div v-if="!editingProject">
          <div class="panel-head">
            <div>
              <h1>Quản lý Dự án Kiến trúc &amp; Nội thất</h1>
              <p>Đăng tải album công trình thực tế với ảnh WebP tối ưu tốc độ tải trang.</p>
            </div>
            <button type="button" class="btn btn--primary" @click="openNewProject">
              <Plus :size="16" /> Thêm dự án mới
            </button>
          </div>

          <div class="admin-table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Công trình</th>
                  <th>Danh mục</th>
                  <th>Diện tích / Địa điểm</th>
                  <th>Trạng thái</th>
                  <th style="text-align: right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="prj in store.projects" :key="prj.id">
                  <td>
                    <div class="row-item">
                      <img :src="prj.coverImage" :alt="prj.title" class="row-thumb" />
                      <div>
                        <strong>{{ prj.title }}</strong>
                        <small>/du-an/{{ prj.slug }} · {{ (prj.images || []).length || 1 }} ảnh</small>
                      </div>
                    </div>
                  </td>
                  <td>{{ prj.categoryName }}</td>
                  <td>{{ prj.area }} {{ prj.location ? `· ${prj.location}` : '' }}</td>
                  <td>
                    <span class="badge" :class="prj.status === 'published' ? 'badge--ok' : 'badge--muted'">
                      {{ prj.status === 'published' ? 'Hiển thị' : 'Bản nháp' }}
                    </span>
                  </td>
                  <td style="text-align: right">
                    <div class="row-actions">
                      <button type="button" class="btn btn--outline btn--sm" @click="editProject(prj)">Sửa</button>
                      <button type="button" class="btn btn--danger btn--sm" @click="removeProject(prj)">Xóa</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="cat-manager">
            <h3>Danh mục Dự án</h3>
            <div class="cat-add-form">
              <input v-model="newProjCat.name" placeholder="Tên danh mục mới..." />
              <input v-model="newProjCat.description" placeholder="Mô tả SEO danh mục..." />
              <button type="button" class="btn btn--outline btn--sm" @click="addProjectCat">Thêm danh mục</button>
            </div>
            <div class="cat-chips">
              <div v-for="cat in store.projectCategories" :key="cat.id" class="cat-chip">
                <span>{{ cat.name }} <small>(/{{ cat.slug }})</small></span>
                <button type="button" title="Xóa" @click="removeCat('project_categories', cat.id)">×</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Project Editor -->
        <div v-else class="editor-card">
          <div class="editor-head">
            <h2>{{ editingProject.id ? 'Chỉnh sửa Dự án' : 'Thêm Dự án mới' }}</h2>
            <div class="row-actions">
              <button type="button" class="btn btn--outline btn--sm" @click="editingProject = null">Hủy</button>
              <button
                v-if="isProjectDirty || saving"
                type="button"
                class="btn btn--primary btn--sm"
                :disabled="saving"
                @click="submitProject"
              >
                <Save :size="14" /> {{ saving ? 'Đang lưu...' : 'Lưu dự án' }}
              </button>
            </div>
          </div>

          <MultiImageUploader
            v-model="editingProject.images"
            aspect-hint="landscape"
            label="Album ảnh công trình (Ảnh đầu tiên làm ảnh bìa)"
            folder="projects"
            :default-alt-prefix="editingProject.title"
          />

          <div class="form-grid-2">
            <div class="field">
              <label>Tên dự án *</label>
              <input
                v-model="editingProject.title"
                required
                placeholder="VD: Biệt Thự Tân Cổ Điển 3 Tầng..."
                @input="autoSlugProject"
              />
            </div>
            <div class="field">
              <label>Đường dẫn URL (Slug)</label>
              <input v-model="editingProject.slug" />
            </div>
          </div>

          <div class="form-grid-3">
            <div class="field">
              <label>Danh mục</label>
              <select v-model="editingProject.categoryId" @change="syncProjectCat">
                <option v-for="cat in store.projectCategories" :key="cat.id" :value="cat.id">
                  {{ cat.name }}
                </option>
              </select>
            </div>
            <div class="field">
              <label>Phong cách</label>
              <input v-model="editingProject.style" placeholder="Modern Warm Minimalism" />
            </div>
            <div class="field">
              <label>Trạng thái</label>
              <select v-model="editingProject.status">
                <option value="published">Hiển thị công khai</option>
                <option value="draft">Bản nháp (Ẩn)</option>
              </select>
            </div>
          </div>

          <div class="form-grid-3">
            <div class="field">
              <label>Diện tích</label>
              <input v-model="editingProject.area" placeholder="240 m² (3 tầng)" />
            </div>
            <div class="field">
              <label>Địa điểm cụ thể (tới phường/xã)</label>
              <input v-model="editingProject.location" placeholder="VD: Phường 9, Tuy Hòa, Đắk Lắk" />
            </div>
            <div class="field">
              <label>Năm thực hiện</label>
              <input v-model="editingProject.year" placeholder="2025" />
            </div>
          </div>

          <div class="form-grid-3">
            <div class="field">
              <label>Phân loại thực tế (Tạo niềm tin)</label>
              <select v-model="editingProject.deliveryStatus">
                <option value="concept">Mẫu thiết kế (Phối cảnh 3D)</option>
                <option value="built">Công trình đã bàn giao (Thi công thật)</option>
              </select>
            </div>
            <div class="field">
              <label>Ngân sách tham khảo (tùy chọn)</label>
              <input v-model="editingProject.budget" placeholder="VD: 2,4 – 2,8 tỷ ₫" />
            </div>
            <div class="field">
              <label>Thời gian thiết kế &amp; thi công</label>
              <input v-model="editingProject.duration" placeholder="VD: Thiết kế 25 ngày · Thi công 5 tháng" />
            </div>
          </div>

          <div class="field">
            <label>Quy mô hạng mục</label>
            <input v-model="editingProject.scale" placeholder="Thiết kế Kiến trúc & Thi công Nội thất trọn gói" />
          </div>

          <div class="field">
            <label>Bài toán ban đầu của chủ nhà (Case study — tùy chọn)</label>
            <textarea
              v-model="editingProject.clientBrief"
              rows="2"
              placeholder="VD: Gia đình 4 người trên lô đất 5×20m hướng Tây, cần giải pháp chống nắng chiều, có phòng ngủ ông bà tầng trệt và giữ tổng mức đầu tư dưới 2,6 tỷ..."
            ></textarea>
          </div>

          <!-- 3D Render vs Real Handover Photo Comparison (Before/After Slider) -->
          <div class="sub-card" style="margin-bottom: 18px">
            <h4 style="margin: 0 0 6px">So sánh Phối cảnh 3D vs Ảnh Thực tế thi công (Thanh kéo trượt)</h4>
            <p style="margin: 0 0 12px; font-size: 0.82rem; color: var(--ink-muted)">
              Upload đủ 2 ảnh (3D &amp; Thực tế cùng góc chụp) để tự động bật thanh kéo so sánh trên trang Dự án.
            </p>
            <div class="form-grid-2">
              <MultiImageUploader
                :model-value="editingProject.compare3dUrl ? [{ url: editingProject.compare3dUrl, alt: `${editingProject.title} — 3D`, focal: editingProject.compare3dFocal || null }] : []"
                :multiple="false"
                aspect-hint="landscape"
                label="Ảnh Phối cảnh 3D (Bên trái — hỗ trợ Căn khung & Zoom)"
                folder="projects"
                :default-alt-prefix="`${editingProject.title} — Phối cảnh 3D`"
                @update:model-value="onCompare3dUpdate($event)"
              />
              <MultiImageUploader
                :model-value="editingProject.compareRealUrl ? [{ url: editingProject.compareRealUrl, alt: `${editingProject.title} — Thực tế`, focal: editingProject.compareRealFocal || null }] : []"
                :multiple="false"
                aspect-hint="landscape"
                label="Ảnh Chụp thực tế thi công (Bên phải — hỗ trợ Căn khung & Zoom)"
                folder="projects"
                :default-alt-prefix="`${editingProject.title} — Thực tế bàn giao`"
                @update:model-value="onCompareRealUpdate($event)"
              />
            </div>
            <div class="form-grid-2" style="margin-top: 8px">
              <div class="field" style="margin-bottom: 0">
                <label>Chế độ hiển thị mặc định ngoài web</label>
                <select v-model="editingProject.compareDefaultMode">
                  <option value="slider">Kéo trượt so sánh (Mặc định)</option>
                  <option value="side">Đặt cạnh nhau (2 cột 3D – Thực tế)</option>
                </select>
              </div>
              <div class="field" style="margin-bottom: 0">
                <label>Chú thích so sánh 3D vs Thực tế (tùy chọn)</label>
                <input
                  v-model="editingProject.compareCaption"
                  placeholder="VD: Tỷ lệ mặt tiền, màu sơn và chi tiết lam gỗ ngoài thực tế bám sát bản vẽ 3D ban đầu."
                />
              </div>
            </div>
            <BeforeAfterSlider
              v-if="editingProject.compare3dUrl && editingProject.compareRealUrl"
              :render-url="editingProject.compare3dUrl"
              :real-url="editingProject.compareRealUrl"
              :render-focal="editingProject.compare3dFocal || null"
              :real-focal="editingProject.compareRealFocal || null"
              :default-mode="editingProject.compareDefaultMode || 'slider'"
              :caption="editingProject.compareCaption || ''"
              :alt-base="editingProject.title || 'PH47 DESIGN'"
              :compact="true"
            />
          </div>

          <!-- Per-Project Deliverables Override (Level 2) -->
          <div class="sub-box-admin">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 10px">
              <strong style="font-size: 0.86rem; color: var(--navy)">
                Bộ bản vẽ nhận được (Trang chi tiết dự án này)
              </strong>
              <select
                v-model="editingProject.deliverablesMode"
                style="width: auto; min-width: 260px"
                @change="onProjectDeliverablesModeChange"
              >
                <option value="global">Dùng mặc định chung (Nội dung Trang → Trang Dự án)</option>
                <option value="custom">Tùy chỉnh riêng cho dự án này</option>
                <option value="hidden">Ẩn khối này ở dự án này</option>
              </select>
            </div>

            <template v-if="editingProject.deliverablesMode === 'custom'">
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-bottom: 10px">
                <small style="color: var(--ink-muted)">
                  Nhập các hạng mục bản vẽ đặc thù cho dự án này (vd: chỉ thiết kế Nội thất, Cảnh quan F&amp;B...).
                </small>
                <div style="display: flex; gap: 8px; flex-wrap: wrap">
                  <button type="button" class="btn btn--outline btn--sm" @click="copyGlobalDeliverablesToProject">
                    Chép từ bộ mặc định
                  </button>
                  <button type="button" class="btn btn--outline btn--sm" @click="addProjectDeliverable">
                    + Thêm hạng mục
                  </button>
                </div>
              </div>

              <div class="form-grid-2">
                <div class="field">
                  <label>Nhãn phụ Eyebrow (để trống lấy mặc định)</label>
                  <input
                    v-model="editingProject.deliverablesEyebrow"
                    placeholder="VD: HỒ SƠ BÀN GIAO TIÊU CHUẨN"
                  />
                </div>
                <div class="field">
                  <label>Tiêu đề H3 (để trống lấy mặc định)</label>
                  <input
                    v-model="editingProject.deliverablesTitle"
                    placeholder="VD: Bộ bản vẽ bạn nhận được khi triển khai mẫu này"
                  />
                </div>
              </div>

              <div
                v-for="(dItem, dIdx) in editingProject.deliverablesItems || []"
                :key="dIdx"
                style="padding: 12px; border: 1px solid var(--border); border-radius: 8px; background: var(--bg-cream); margin-bottom: 10px"
              >
                <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 8px">
                  <strong style="font-size: 0.8rem; color: var(--navy)">
                    Hạng mục {{ String(dIdx + 1).padStart(2, '0') }}
                  </strong>
                  <div style="display: flex; gap: 6px; margin-left: auto">
                    <button
                      type="button"
                      class="mini-ctrl"
                      :disabled="dIdx === 0"
                      @click="moveProjectDeliverable(dIdx, -1)"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      class="mini-ctrl"
                      :disabled="dIdx === (editingProject.deliverablesItems || []).length - 1"
                      @click="moveProjectDeliverable(dIdx, 1)"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      class="mini-ctrl mini-ctrl--danger"
                      @click="removeProjectDeliverable(dIdx)"
                    >
                      Xóa
                    </button>
                  </div>
                </div>
                <div class="field" style="margin-bottom: 6px">
                  <input v-model="dItem.title" placeholder="Tên hạng mục bản vẽ..." />
                </div>
                <div class="field" style="margin-bottom: 0">
                  <textarea v-model="dItem.desc" rows="2" placeholder="Mô tả chi tiết..."></textarea>
                </div>
              </div>
            </template>
          </div>

          <div class="field">
            <label>Link Video công trường thực tế (TikTok / YouTube Shorts / Reels — tùy chọn)</label>
            <input
              v-model="editingProject.reelVideoUrl"
              placeholder="https://www.tiktok.com/@.../video/... hoặc https://youtube.com/shorts/..."
            />
          </div>

          <VideoUploader
            v-model="editingProject.videoUrl"
            label="Video phối cảnh công trình (Tùy chọn — upload trực tiếp lên Cloudinary)"
            folder="videos"
          />

          <div class="field">
            <label>Tóm tắt dự án</label>
            <textarea v-model="editingProject.summary" rows="2"></textarea>
          </div>

          <div class="field">
            <label>Thuyết minh chi tiết (hỗ trợ định dạng trực quan &amp; HTML)</label>
            <AdminHtmlEditor
              v-model="editingProject.descriptionHtml"
              folder="projects"
              :default-alt="editingProject.title || 'Công trình kiến trúc PH47 DESIGN'"
              placeholder="Thuyết minh ý tưởng kiến trúc, giải pháp công năng, vật liệu hoàn thiện..."
              :min-height="170"
              :code-rows="8"
            />
          </div>

          <div class="seo-box-inline">
            <h4>Tối ưu SEO trang Dự án</h4>
            <div class="form-grid-2">
              <div class="field">
                <label>SEO Title (30–60 ký tự)</label>
                <input v-model="editingProject.seoTitle" />
                <small>{{ (editingProject.seoTitle || '').length }} ký tự</small>
              </div>
              <div class="field">
                <label>SEO Meta Description (110–160 ký tự)</label>
                <input v-model="editingProject.seoDescription" />
                <small>{{ (editingProject.seoDescription || '').length }} ký tự</small>
              </div>
            </div>
          </div>

          <AdminTranslationsBox :entity="editingProject" :fields="PROJECT_TR_FIELDS" />
        </div>
      </section>

      <!-- ================= TAB 3: BLOG SEO 100/100 ================= -->
      <section v-if="activeTab === 'blog'">
        <div v-if="!editingPost">
          <div class="panel-head">
            <div>
              <h1>Quản lý Blog chuẩn SEO &amp; GEO (100/100)</h1>
              <p>Hỗ trợ Auto-TOC, Schema 3-node (BlogPosting + BreadcrumbList + FAQPage), Author E-E-A-T &amp; chấm điểm SEO trực tiếp.</p>
            </div>
            <button type="button" class="btn btn--primary" @click="openNewPost">
              <Plus :size="16" /> Viết bài SEO mới
            </button>
          </div>

          <div class="admin-table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Tiêu đề &amp; Từ khóa chính</th>
                  <th>Chuyên mục</th>
                  <th>Tác giả</th>
                  <th>Điểm SEO</th>
                  <th>Trạng thái</th>
                  <th style="text-align: right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="post in store.blogPosts" :key="post.ID">
                  <td>
                    <div class="row-item">
                      <img :src="post.Featured_Image" :alt="post.Featured_Alt || post.Title" class="row-thumb" />
                      <div>
                        <strong>{{ post.Pinned ? '★ ' : '' }}{{ post.Title }}</strong>
                        <small>KW: "{{ post.Focus_Keyword }}" · /blog/{{ post.Slug }}</small>
                      </div>
                    </div>
                  </td>
                  <td>{{ post.Category_Name }}</td>
                  <td>
                    <span class="author-cell-name">{{ resolvePostAuthor(post, store.settings).name }}</span>
                  </td>
                  <td>
                    <span
                      class="badge"
                      :class="postScore(post) >= 100 ? 'badge--ok' : 'badge--warn'"
                    >
                      {{ postScore(post) }}/100
                    </span>
                  </td>
                  <td>
                    <span class="badge" :class="post.Status === 'published' ? 'badge--ok' : 'badge--muted'">
                      {{ post.Status === 'published' ? 'Đã đăng' : 'Nháp' }}
                    </span>
                  </td>
                  <td style="text-align: right">
                    <div class="row-actions">
                      <RouterLink :to="`/blog/${post.Slug}`" target="_blank" class="btn btn--outline btn--sm">Xem</RouterLink>
                      <button type="button" class="btn btn--outline btn--sm" @click="editPost(post)">Sửa</button>
                      <button type="button" class="btn btn--danger btn--sm" @click="removePost(post)">Xóa</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="cat-manager">
            <h3>Chuyên mục Blog (Silo)</h3>
            <div class="cat-add-form">
              <input v-model="newBlogCat.Name" placeholder="Tên chuyên mục mới..." />
              <input v-model="newBlogCat.Description" placeholder="Mô tả SEO chuyên mục..." />
              <button type="button" class="btn btn--outline btn--sm" @click="addBlogCat">Thêm chuyên mục</button>
            </div>
            <div class="cat-chips">
              <div v-for="cat in store.blogCategories" :key="cat.ID" class="cat-chip">
                <span>{{ cat.Name }} <small>(/blog/danh-muc/{{ cat.Slug }})</small></span>
                <button type="button" title="Xóa" @click="removeCat('blog_categories', cat.ID)">×</button>
              </div>
            </div>
          </div>

          <AdminBlogAuthorsBox @notify="notify" />
          <AdminBlogSidebarBox mode="global" @notify="notify" />
        </div>

        <!-- Blog SEO Editor with Live 100/100 Sidebar -->
        <div v-else class="blog-editor-layout">
          <div class="editor-card">
            <div class="editor-head">
              <h2>{{ editingPost.ID ? 'Chỉnh sửa Bài viết SEO' : 'Soạn bài Blog SEO mới' }}</h2>
              <div class="row-actions">
                <button type="button" class="btn btn--outline btn--sm" @click="editingPost = null">Hủy</button>
                <button
                  v-if="isPostDirty || saving"
                  type="button"
                  class="btn btn--primary btn--sm"
                  :disabled="saving"
                  @click="submitPost"
                >
                  <Save :size="14" /> {{ saving ? 'Đang lưu...' : 'Xuất bản / Lưu' }}
                </button>
              </div>
            </div>

            <div class="field">
              <label>Tiêu đề H1 bài viết *</label>
              <input v-model="editingPost.Title" required @input="autoSlugPost" />
            </div>

            <div class="form-grid-3">
              <div class="field">
                <label>Từ khóa chính (Focus Keyword) *</label>
                <input v-model="editingPost.Focus_Keyword" placeholder="thiết kế nội thất tông xám kem" />
              </div>
              <div class="field">
                <label>Slug Evergreen (không gắn năm)</label>
                <input v-model="editingPost.Slug" />
              </div>
              <div class="field">
                <label>Chuyên mục Silo</label>
                <select v-model="editingPost.Category_ID" @change="syncBlogCat">
                  <option v-for="cat in store.blogCategories" :key="cat.ID" :value="cat.ID">
                    {{ cat.Name }}
                  </option>
                </select>
              </div>
            </div>

            <div class="form-grid-2">
              <div class="field">
                <label>SEO Title (30–60 ký tự) — hiện: {{ (editingPost.SEO_Title || '').length }}</label>
                <input v-model="editingPost.SEO_Title" />
              </div>
              <div class="field">
                <label>Trạng thái &amp; Ghim đầu</label>
                <div style="display: flex; gap: 12px; align-items: center">
                  <select v-model="editingPost.Status" style="flex: 1">
                    <option value="published">Đã đăng (Published)</option>
                    <option value="draft">Bản nháp (Draft)</option>
                  </select>
                  <label style="display: inline-flex; gap: 6px; align-items: center; white-space: nowrap">
                    <input v-model="editingPost.Pinned" type="checkbox" style="width: auto" /> Ghim bài
                  </label>
                </div>
              </div>
            </div>

            <div class="field">
              <label>SEO Meta Description (110–160 ký tự) — hiện: {{ (editingPost.SEO_Description || '').length }}</label>
              <textarea v-model="editingPost.SEO_Description" rows="2"></textarea>
            </div>

            <div class="field">
              <label>Tóm tắt Excerpt (Card &amp; /llms.txt)</label>
              <textarea v-model="editingPost.Excerpt" rows="2"></textarea>
            </div>

            <MultiImageUploader
              :model-value="postCoverArr"
              :multiple="false"
              aspect-hint="landscape"
              label="Ảnh đại diện bài viết (16:9 WebP)"
              folder="blog"
              :default-alt-prefix="editingPost.Focus_Keyword || editingPost.Title"
              @update:model-value="onPostCoverUpdate"
            />

            <!-- Rich Visual + HTML Toolkit Editor -->
            <div class="field">
              <label>Nội dung bài viết (HTML chuẩn SEO — không đặt &lt;h1&gt;, mỗi đoạn ≤ 100 từ)</label>
              <AdminHtmlEditor
                v-model="editingPost.Content_HTML"
                folder="blog"
                :default-alt="editingPost.Focus_Keyword || editingPost.Title || 'PH47 DESIGN'"
                placeholder="Bắt đầu viết bài SEO chuẩn E-E-A-T với thanh công cụ định dạng phía trên..."
                :min-height="340"
                :code-rows="16"
              />
            </div>

            <!-- Blog Table of Contents Customizer (Title + Depth + Row Labels + Live Preview) -->
            <AdminBlogTocBox :post="editingPost" />

            <!-- Per-post Right Sidebar Featured Posts Override -->
            <AdminBlogSidebarBox mode="post" :post="editingPost" />

            <!-- FAQ Repeater -->
            <div class="sub-card">
              <div class="sub-card__head">
                <h4>Câu hỏi thường gặp (FAQ Accordion + JSON-LD FAQPage)</h4>
                <button type="button" class="btn btn--outline btn--sm" @click="addFaqRow">+ Thêm FAQ</button>
              </div>
              <div v-for="(faq, idx) in editingPost.FAQ_Items" :key="idx" class="faq-edit-row">
                <input v-model="faq.q" placeholder="Câu hỏi thực tế khách hay hỏi..." />
                <textarea v-model="faq.a" rows="2" placeholder="Câu trả lời ngắn gọn, trực diện..."></textarea>
                <button type="button" class="mini-remove" @click="editingPost.FAQ_Items.splice(idx, 1)">Xóa câu này</button>
              </div>
            </div>

            <!-- References & E-E-A-T Author Picker -->
            <div class="field">
              <label>Nguồn tham khảo (mỗi dòng: Tên nguồn | https://...)</label>
              <textarea v-model="editingPost.References" rows="3"></textarea>
            </div>

            <div class="sub-card">
              <div class="sub-card__head">
                <div>
                  <h4>Tác giả đăng bài (E-E-A-T)</h4>
                  <small style="color: var(--ink-subtle)">
                    Chọn tác giả có sẵn, tạo tác giả mới hoặc chỉnh sửa hồ sơ tác giả trực tiếp.
                  </small>
                </div>
                <div style="display: flex; gap: 8px; flex-wrap: wrap">
                  <button
                    v-if="selectedPostAuthorObj"
                    type="button"
                    class="btn btn--outline btn--sm"
                    @click="postAuthorModalRef?.openEdit(selectedPostAuthorObj)"
                  >
                    Sửa tác giả này
                  </button>
                  <button
                    type="button"
                    class="btn btn--primary btn--sm"
                    @click="postAuthorModalRef?.openCreate()"
                  >
                    <Plus :size="14" /> Tạo tác giả mới
                  </button>
                </div>
              </div>

              <div class="field" style="margin-bottom: 12px">
                <label>Chọn tác giả đăng bài</label>
                <select :value="selectedPostAuthorKey" @change="onSelectPostAuthor($event.target.value)">
                  <option v-for="a in blogAuthors" :key="a.id" :value="a.id">
                    {{ a.name }}{{ a.role ? ` — ${a.role}` : '' }}{{ a.isDefault ? ' (Mặc định)' : '' }}
                  </option>
                  <option value="__custom__">+ Tự nhập tác giả riêng cho bài viết này</option>
                </select>
              </div>

              <!-- Managed Author Preview Card -->
              <div v-if="selectedPostAuthorObj" class="author-pick-preview">
                <div class="author-pick-av">
                  <img
                    v-if="selectedPostAuthorObj.avatar"
                    :src="selectedPostAuthorObj.avatar"
                    :alt="selectedPostAuthorObj.avatarAlt || selectedPostAuthorObj.name"
                  />
                  <span v-else>{{ (selectedPostAuthorObj.name || 'P').slice(0, 2).toUpperCase() }}</span>
                </div>
                <div class="author-pick-meta">
                  <strong>{{ selectedPostAuthorObj.name }}</strong>
                  <small v-if="selectedPostAuthorObj.role">{{ selectedPostAuthorObj.role }}</small>
                  <p v-if="selectedPostAuthorObj.bio">{{ selectedPostAuthorObj.bio }}</p>
                </div>
              </div>

              <!-- Custom One-Off Author Override -->
              <template v-else>
                <div class="form-grid-2">
                  <div class="field">
                    <label>Tên tác giả riêng *</label>
                    <input v-model="editingPost.Author" />
                  </div>
                  <div class="field">
                    <label>Chức danh chuyên môn</label>
                    <input v-model="editingPost.Author_Role" />
                  </div>
                </div>
                <div class="field">
                  <label>Tiểu sử kinh nghiệm tác giả (Author Bio)</label>
                  <textarea v-model="editingPost.Author_Bio" rows="2"></textarea>
                </div>
                <MultiImageUploader
                  :model-value="postAuthorAvatarArr"
                  :multiple="false"
                  label="Ảnh đại diện Tác giả riêng (WebP · Điền Alt SEO)"
                  folder="authors"
                  :default-alt-prefix="editingPost.Author || 'Kiến trúc sư PH47 DESIGN'"
                  replace-label="Thay ảnh tác giả"
                  @update:model-value="onPostAuthorAvatarUpdate"
                />
              </template>
            </div>

            <AdminBlogAuthorsBox
              ref="postAuthorModalRef"
              :modal-only="true"
              @saved="onAuthorSavedFromEditor"
              @notify="notify"
            />

            <div class="form-grid-2">
              <div class="field">
                <label>Tags (phân cách bằng dấu phẩy)</label>
                <input v-model="editingPost.Tags" />
              </div>
              <div class="field">
                <label>Robots &amp; Canonical URL (để trống = tự động)</label>
                <div style="display: flex; gap: 8px">
                  <select v-model="editingPost.Robots" style="width: 150px">
                    <option value="index, follow">index, follow</option>
                    <option value="noindex, follow">noindex, follow</option>
                  </select>
                  <input v-model="editingPost.Canonical_URL" placeholder="Tự động theo domain" />
                </div>
              </div>
            </div>

            <AdminTranslationsBox :entity="editingPost" :fields="BLOG_TR_FIELDS" />
          </div>

          <BlogSeoSidebar :post="editingPost" :origin="effectiveOrigin" />
        </div>
      </section>

      <!-- ================= TAB 4: LEADS ================= -->
      <section v-if="activeTab === 'leads'">
        <div class="panel-head">
          <div>
            <h1>Yêu cầu Tư vấn từ Khách hàng</h1>
            <p>Khách đăng ký từ nút Nhận tư vấn, trang chi tiết Dự án/Sản phẩm hoặc trang Liên hệ.</p>
          </div>
          <button type="button" class="btn btn--outline btn--sm" @click="refreshLeads">Làm mới</button>
        </div>

        <div v-if="store.leads.length" class="admin-table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Khách hàng</th>
                <th>Hạng mục / Diện tích</th>
                <th>Nội dung &amp; Nguồn</th>
                <th>Trạng thái</th>
                <th style="text-align: right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="lead in store.leads" :key="lead.id">
                <td>
                  <strong>{{ lead.name }}</strong>
                  <div style="font-size: 0.84rem; color: var(--taupe)">
                    <a :href="`tel:${lead.phone}`">{{ lead.phone }}</a>
                  </div>
                  <small style="color: var(--ink-subtle)">{{ formatDateVi(lead.createdAt) }}</small>
                </td>
                <td>
                  <div>{{ lead.service }}</div>
                  <small style="color: var(--ink-subtle)">{{ lead.area }}</small>
                </td>
                <td style="max-width: 300px">
                  <div style="font-size: 0.86rem">{{ lead.message || '—' }}</div>
                  <small style="color: var(--ink-subtle)">Trang: {{ lead.sourceUrl || '/' }}</small>
                </td>
                <td>
                  <select
                    :value="lead.status || 'new'"
                    class="status-select"
                    @change="changeLeadStatus(lead.id, $event.target.value)"
                  >
                    <option value="new">Mới</option>
                    <option value="contacted">Đã liên hệ</option>
                    <option value="closed">Đã chốt</option>
                  </select>
                </td>
                <td style="text-align: right">
                  <div style="display: inline-flex; gap: 6px; flex-wrap: wrap; justify-content: flex-end">
                    <button
                      type="button"
                      class="btn btn--outline btn--sm"
                      :disabled="pushingLeadId === lead.id"
                      title="Gửi thông tin khách này qua Bot Zalo"
                      @click="pushLeadToZalo(lead)"
                    >
                      <Send :size="13" /> {{ pushingLeadId === lead.id ? 'Đang gửi...' : 'Gửi Zalo' }}
                    </button>
                    <button type="button" class="btn btn--danger btn--sm" @click="removeLead(lead.id)">Xóa</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="empty-admin">Chưa có yêu cầu tư vấn nào gửi lên hệ thống.</div>
      </section>

      <!-- ================= TAB 5: CONTACT, MAP & MULTI-PLATFORM LINKS ================= -->
      <section v-if="activeTab === 'contact'">
        <div class="editor-card">
          <div class="editor-head">
            <div>
              <h2>Liên hệ, Bản đồ Google Maps &amp; Các nền tảng</h2>
              <p style="margin: 4px 0 0; font-size: 0.86rem; color: var(--ink-muted)">
                Tự động đồng bộ lên trang /lien-he, nút liên hệ góc phải màn hình, Footer, Schema LocalBusiness và /llms.txt.
              </p>
            </div>
            <button
              v-if="isSettingsDirty || saving"
              type="button"
              class="btn btn--primary"
              :disabled="saving"
              @click="submitSettings"
            >
              <Save :size="15" /> {{ saving ? 'Đang lưu...' : 'Lưu thông tin liên hệ' }}
            </button>
          </div>

          <div class="form-grid-3">
            <div class="field">
              <label>Hotline hiển thị</label>
              <input v-model="settingsForm.hotline" placeholder="0702 777 857" />
            </div>
            <div class="field">
              <label>Hotline số liền (cho tel:)</label>
              <input v-model="settingsForm.hotlineRaw" placeholder="0702777857" />
            </div>
            <div class="field">
              <label>Email liên hệ</label>
              <input v-model="settingsForm.email" placeholder="contact@ph47design.vn" />
            </div>
          </div>

          <div class="form-grid-2">
            <div class="field">
              <label>Địa chỉ Studio</label>
              <input v-model="settingsForm.address" />
            </div>
            <div class="field">
              <label>Khu vực phục vụ (Local SEO)</label>
              <input v-model="settingsForm.serviceArea" />
            </div>
          </div>

          <div class="field">
            <label>Giờ làm việc</label>
            <input v-model="settingsForm.workingHours" placeholder="VD: 24/24 (Tất cả các ngày trong tuần)" />
          </div>

          <!-- Legal Entity, Tax ID & Practicing License -->
          <div class="sub-card" style="margin-top: 22px">
            <h4 style="margin: 0 0 6px">Thông tin Pháp nhân, Mã số thuế &amp; Chứng chỉ hành nghề</h4>
            <p style="margin: 0 0 14px; font-size: 0.83rem; color: var(--ink-muted)">
              Hiển thị minh bạch ở Footer, trang Giới thiệu và Schema Organization/LocalBusiness (để trống mục nào sẽ tự ẩn mục đó).
            </p>
            <div class="form-grid-2">
              <div class="field">
                <label>Tên pháp nhân / Công ty / Hộ kinh doanh</label>
                <input v-model="settingsForm.legalEntityName" placeholder="VD: Công ty TNHH Thiết kế & Xây dựng PH47" />
              </div>
              <div class="field">
                <label>Mã số thuế (MST)</label>
                <input v-model="settingsForm.taxId" placeholder="VD: 4401xxxxxx" />
              </div>
            </div>
            <div class="form-grid-2">
              <div class="field" style="margin-bottom: 0">
                <label>Người đại diện / KTS chủ trì</label>
                <input v-model="settingsForm.legalRepresentative" placeholder="VD: KTS. Nguyễn Võ Đình Phương" />
              </div>
              <div class="field" style="margin-bottom: 0">
                <label>Chứng chỉ hành nghề kiến trúc (tùy chọn)</label>
                <input v-model="settingsForm.practiceLicense" placeholder="VD: Số CCHN-xxxx — Sở Xây dựng cấp" />
              </div>
            </div>
          </div>

          <!-- Conversion Analytics (GA4 + Meta Pixel) -->
          <div class="sub-card" style="margin-top: 22px">
            <h4 style="margin: 0 0 6px">Đo lường Chuyển đổi (Google Analytics 4 &amp; Facebook/Meta Pixel)</h4>
            <p style="margin: 0 0 12px; font-size: 0.83rem; color: var(--ink-muted)">
              GA4 đã tự động bắn sự kiện <code>generate_lead</code>, <code>click_zalo</code>, <code>click_call</code>, <code>estimate_cost</code> trên toàn bộ nút gọi, Zalo và form. Điền thêm Meta Pixel ID bên dưới nếu bạn chạy quảng cáo Facebook/Instagram.
            </p>
            <div class="form-grid-2">
              <div class="field" style="margin-bottom: 0">
                <label>Facebook / Meta Pixel ID (chỉ nhập dãy số)</label>
                <input v-model="settingsForm.metaPixelId" placeholder="VD: 123456789012345" />
              </div>
              <div class="field" style="margin-bottom: 0">
                <label>Link trang Đánh giá Google Maps (Google Reviews)</label>
                <input v-model="settingsForm.googleReviewsUrl" placeholder="Để trống sẽ tự dùng Link Google Maps bên dưới" />
              </div>
            </div>
          </div>

          <!-- Google Maps Section -->
          <div class="sub-card" style="margin-top: 22px">
            <div class="sub-card__head">
              <h4>Bản đồ Google Maps (Trang Liên hệ, Footer &amp; Nút Chỉ đường)</h4>
              <label class="toggle-inline">
                <input v-model="settingsForm.showFooterMap" type="checkbox" style="width: auto" />
                Hiển thị bản đồ Mini ở Footer
              </label>
            </div>
            <div class="form-grid-2">
              <div class="field">
                <label>Link Google Maps (khi khách bấm mở chỉ đường)</label>
                <input
                  v-model="settingsForm.mapLink"
                  placeholder="https://maps.google.com/?q=... hoặc link chia sẻ Google Maps"
                />
                <small>VD: Dán link copy từ Google Maps (hỗ trợ cả link chứa tọa độ @lat,lng).</small>
              </div>
              <div class="field">
                <label>Link nhúng Google Maps Embed (Tùy chọn — dán link hoặc thẻ &lt;iframe&gt;)</label>
                <input
                  v-model="settingsForm.mapEmbedUrl"
                  placeholder="https://www.google.com/maps/embed?pb=... hoặc dán nguyên mã iframe"
                />
                <small>Để trống sẽ tự động tạo bản đồ từ Link Google Maps hoặc Địa chỉ Studio.</small>
              </div>
            </div>

            <div v-if="previewMapEmbedUrl" class="admin-map-preview">
              <iframe
                :src="previewMapEmbedUrl"
                title="Xem trước bản đồ Google Maps"
                loading="lazy"
              ></iframe>
            </div>
          </div>

          <!-- Multi-platform Links Manager -->
          <div class="sub-card" style="margin-top: 22px">
            <div class="sub-card__head">
              <div>
                <h4>
                  Danh sách nhiều Link &amp; Nền tảng liên hệ
                  <span class="badge badge--ok" style="margin-left: 8px; vertical-align: middle">
                    Đang hiển thị {{ activeSocialCount }} / {{ settingsForm.socialLinks?.length || 0 }}
                  </span>
                </h4>
                <small style="color: var(--ink-subtle)">
                  Ngoài web chỉ hiển thị đúng các kênh có URL và đang tick <strong>Hiển thị</strong> (đúng SVG gốc từng nền tảng).
                </small>
              </div>
              <button type="button" class="btn btn--primary btn--sm" @click="addSocialLink">
                <Plus :size="14" /> Thêm nền tảng
              </button>
            </div>

            <div v-if="settingsForm.socialLinks?.length" class="social-edit-list">
              <div
                v-for="(item, idx) in settingsForm.socialLinks"
                :key="item.id || idx"
                class="social-edit-row"
                :class="{ 'is-disabled': !item.enabled || !String(item.url || '').trim() }"
              >
                <div class="social-row-grid">
                  <div class="field" style="margin-bottom: 0">
                    <label>Nền tảng</label>
                    <div class="platform-select-wrap">
                      <span
                        class="platform-icon-preview"
                        :style="{
                          background: getSocialPlatformMeta(item.platform).bg,
                          color: getSocialPlatformMeta(item.platform).iconColor,
                        }"
                        :title="getSocialPlatformMeta(item.platform).label"
                      >
                        <SocialPlatformIcon :platform="item.platform" :size="18" />
                      </span>
                      <select v-model="item.platform" @change="onPlatformChange(item)">
                        <option v-for="opt in SOCIAL_PLATFORM_OPTIONS" :key="opt.value" :value="opt.value">
                          {{ opt.label }}
                        </option>
                      </select>
                    </div>
                  </div>
                  <div class="field" style="margin-bottom: 0">
                    <label>Tên hiển thị</label>
                    <input v-model="item.label" placeholder="VD: Zalo Tư vấn nhanh" />
                  </div>
                  <div class="field" style="margin-bottom: 0">
                    <label>Tên tài khoản / Mô tả phụ</label>
                    <input v-model="item.handle" placeholder="VD: @ph47design / 0702 777 857" />
                  </div>
                  <div class="field" style="margin-bottom: 0">
                    <label>Đường dẫn URL *</label>
                    <input
                      v-model="item.url"
                      :placeholder="getSocialPlatformMeta(item.platform).placeholder || 'https://...'"
                    />
                  </div>
                </div>

                <div class="social-row-controls">
                  <span
                    class="badge"
                    :class="item.enabled && String(item.url || '').trim() ? 'badge--ok' : 'badge--muted'"
                    style="margin-right: auto"
                  >
                    {{
                      !item.enabled
                        ? 'Đang ẩn'
                        : !String(item.url || '').trim()
                          ? 'Thiếu URL (chưa hiện)'
                          : 'Đang hiển thị'
                    }}
                  </span>
                  <label class="toggle-inline">
                    <input v-model="item.enabled" type="checkbox" style="width: auto" /> Hiển thị
                  </label>
                  <button
                    v-if="idx > 0"
                    type="button"
                    class="mini-ctrl"
                    title="Lên trên"
                    @click="moveSocialLink(idx, -1)"
                  >
                    ↑
                  </button>
                  <button
                    v-if="idx < settingsForm.socialLinks.length - 1"
                    type="button"
                    class="mini-ctrl"
                    title="Xuống dưới"
                    @click="moveSocialLink(idx, 1)"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    class="mini-ctrl mini-ctrl--danger"
                    @click="settingsForm.socialLinks.splice(idx, 1)"
                  >
                    Xóa
                  </button>
                </div>
              </div>
            </div>
            <p v-else style="font-size: 0.85rem; color: var(--ink-subtle); margin: 8px 0 0">
              Chưa có nền tảng nào — bấm "+ Thêm nền tảng" để thêm Zalo, Facebook, TikTok, Instagram, Behance...
            </p>
          </div>
        </div>
      </section>

      <!-- ================= TAB 5B: ZALO BOT CUSTOMIZER ================= -->
      <section v-if="activeTab === 'zaloBot'">
        <AdminZaloBotPanel
          :settings="settingsForm"
          :saving="saving"
          :has-changes="isSettingsDirty"
          @save="submitSettings"
          @notify="notify"
        />
      </section>

      <!-- ================= TAB 7: IMAGE / PDF COMPRESSOR & PRIVATE PRESETS ================= -->
      <section v-if="activeTab === 'nen-hinh'">
        <ImageForgeWorkspace
          mode="admin"
          :admin-presets="store.imagePresets"
          :presets-loading="store.imagePresetsLoading"
          :presets-error="store.imagePresetsError"
          :preset-saving="presetSaving"
          @save-preset="handleSaveImagePreset"
          @delete-preset="handleDeleteImagePreset"
          @set-default-preset="handleSetDefaultImagePreset"
          @refresh-presets="refreshImagePresets"
        />
      </section>

      <!-- ================= TAB 6: SETTINGS & BRAND ================= -->
      <section v-if="activeTab === 'settings'">
        <div class="editor-card">
          <div class="editor-head">
            <div>
              <h2>Cài đặt Thương hiệu, SEO Trang chủ &amp; Hero</h2>
              <p style="margin: 4px 0 0; font-size: 0.86rem; color: var(--ink-muted)">
                Cấu hình tên thương hiệu, domain chính thức, SEO trang chủ và ảnh nền Hero — xem trước trực tiếp ngay bên phải.
              </p>
            </div>
            <div class="row-actions">
              <button
                type="button"
                class="btn btn--outline btn--sm"
                @click="showBrandPreview = !showBrandPreview"
              >
                <Eye v-if="showBrandPreview" :size="14" />
                <EyeOff v-else :size="14" />
                {{ showBrandPreview ? 'Ẩn Preview' : 'Hiện Preview' }}
              </button>
              <button
                v-if="isSettingsDirty || saving"
                type="button"
                class="btn btn--primary"
                :disabled="saving"
                @click="submitSettings"
              >
                <Save :size="15" /> {{ saving ? 'Đang lưu...' : 'Lưu cài đặt' }}
              </button>
            </div>
          </div>

          <div class="brand-settings-split" :class="{ 'has-preview': showBrandPreview }">
            <div
              ref="brandFormColRef"
              class="brand-settings-form-col"
              @focusin="onBrandFieldInteract"
              @click="onBrandFieldInteract"
            >
              <div class="form-grid-2">
                <div
                  class="field brand-field-box"
                  :class="{ 'is-jump-hl': brandJumpHighlight === 'brand' }"
                  data-brand-focus="brand"
                >
                  <label>Tên thương hiệu (Brand Name)</label>
                  <input v-model="settingsForm.brandName" />
                </div>
                <div
                  class="field brand-field-box"
                  :class="{ 'is-jump-hl': brandJumpHighlight === 'origin' }"
                  data-brand-focus="origin"
                >
                  <label>Domain chính thức (để trống khi chạy *.workers.dev)</label>
                  <input v-model="settingsForm.siteOrigin" placeholder="https://ph47design.vn" />
                </div>
              </div>

              <div
                class="field brand-field-box"
                :class="{ 'is-jump-hl': brandJumpHighlight === 'pricing' }"
                data-brand-focus="pricing"
              >
                <label>Khung đơn giá thiết kế hiển thị</label>
                <input v-model="settingsForm.designPricingRange" placeholder="100.000 – 200.000 ₫ / m²" />
              </div>

              <!-- Brand Logo & Favicon (Google SERP + Browser Tab + Light/Dark Header/Footer) -->
              <AdminBrandIdentityBox
                :settings="settingsForm"
                :jump-highlight="brandJumpHighlight"
                @focus-field="brandPreviewFocus = $event"
                @notify="notify"
              />

              <!-- Quick Shortcut to Page Content & Pricing CMS -->
              <div class="sub-card" style="margin-bottom: 22px">
                <div class="sub-card__head" style="margin-bottom: 0">
                  <div>
                    <h4>Quản lý Nội dung từng Trang, Bảng giá &amp; Khái toán (6 Ngôn ngữ + Live Preview)</h4>
                    <small style="color: var(--ink-subtle)">
                      Chỉnh sửa trực quan mọi khối trên website kèm xem trước PC/Mobile ngay trong mục Nội dung Trang.
                    </small>
                  </div>
                  <button type="button" class="btn btn--primary btn--sm" @click="switchTab('pages')">
                    Mở Nội dung Trang
                  </button>
                </div>
              </div>

              <div
                class="field brand-field-box"
                :class="{ 'is-jump-hl': brandJumpHighlight === 'seoTitle' }"
                data-brand-focus="seoTitle"
              >
                <div class="field-label-row">
                  <label>SEO Title Trang chủ</label>
                  <span
                    class="char-pill"
                    :class="brandSeoTitleLen > 62 ? 'is-warn' : brandSeoTitleLen >= 30 ? 'is-ok' : 'is-muted'"
                  >
                    {{ brandSeoTitleLen }} / 60 ký tự
                  </span>
                </div>
                <input v-model="settingsForm.seoTitle" />
              </div>
              <div
                class="field brand-field-box"
                :class="{ 'is-jump-hl': brandJumpHighlight === 'seoDescription' }"
                data-brand-focus="seoDescription"
              >
                <div class="field-label-row">
                  <label>SEO Meta Description Trang chủ</label>
                  <span
                    class="char-pill"
                    :class="brandSeoDescLen > 160 ? 'is-warn' : brandSeoDescLen >= 90 ? 'is-ok' : 'is-muted'"
                  >
                    {{ brandSeoDescLen }} / 160 ký tự
                  </span>
                </div>
                <textarea v-model="settingsForm.seoDescription" rows="2"></textarea>
              </div>
              <div
                class="field brand-field-box"
                :class="{ 'is-jump-hl': brandJumpHighlight === 'heroTitle' }"
                data-brand-focus="heroTitle"
              >
                <label>Tiêu đề lớn Hero Trang chủ (H1 — Tiếng Việt)</label>
                <input v-model="settingsForm.pageContent.vi.home.heroTitle" />
              </div>
              <div
                class="field brand-field-box"
                :class="{ 'is-jump-hl': brandJumpHighlight === 'heroSubtitle' }"
                data-brand-focus="heroSubtitle"
              >
                <label>Mô tả phụ Hero Trang chủ (Tiếng Việt)</label>
                <textarea v-model="settingsForm.pageContent.vi.home.heroSubtitle" rows="2"></textarea>
              </div>

              <div
                class="brand-field-box brand-upload-field"
                :class="{ 'is-jump-hl': brandJumpHighlight === 'heroImage' }"
                data-brand-focus="heroImage"
              >
                <MultiImageUploader
                  :model-value="settingsHeroArr"
                  :multiple="false"
                  aspect-hint="hero"
                  label="Ảnh nền Hero Trang chủ (WebP)"
                  folder="hero"
                  default-alt-prefix="PH47 DESIGN Kiến trúc & Nội thất"
                  :default-image="DEFAULT_SITE_SETTINGS.heroImage"
                  replace-label="Thay thế ảnh nền Hero"
                  @update:model-value="onHeroImgUpdate"
                />
              </div>

              <div
                class="brand-field-box brand-upload-field"
                :class="{ 'is-jump-hl': brandJumpHighlight === 'shareImage' }"
                data-brand-focus="shareImage"
              >
                <MultiImageUploader
                  :model-value="settingsShareArr"
                  :multiple="false"
                  :allow-framing="false"
                  label="Ảnh chia sẻ MXH mặc định (OG Image / Zalo / Facebook · 1200×630)"
                  folder="og"
                  default-alt-prefix="PH47 DESIGN Tư vấn Thiết kế Kiến trúc, Nội thất & Nhà ở"
                  :default-image="DEFAULT_SITE_SETTINGS.defaultShareImage"
                  replace-label="Thay ảnh chia sẻ MXH"
                  @update:model-value="onShareImgUpdate"
                />
              </div>

              <div class="seed-footer">
                <div>
                  <strong>Khởi tạo / Khôi phục dữ liệu mẫu PH47 DESIGN</strong>
                  <p>Ghi bộ 4 dự án, 6 sản phẩm và 3 bài blog SEO 100/100 chuẩn vào Firebase Realtime Database.</p>
                </div>
                <button type="button" class="btn btn--outline btn--sm" :disabled="seeding" @click="handleSeed">
                  <Database :size="14" /> {{ seeding ? 'Đang nạp...' : 'Nạp lại dữ liệu mẫu' }}
                </button>
              </div>
            </div>

            <!-- Live Brand, Hero, Google SERP & Social OG Preview -->
            <AdminBrandPreview
              v-if="showBrandPreview"
              :settings="settingsForm"
              :active-field="brandPreviewFocus"
              @select-field="jumpToBrandField"
            />
          </div>
        </div>
      </section>
      </div>

      <!-- Floating Unsaved Changes Bar (only visible when current tab has unsaved edits) -->
      <transition name="fade">
        <div v-if="showFloatingSaveBar" class="unsaved-float-bar">
          <span>Có thay đổi chưa lưu</span>
          <button
            v-if="isSettingsTab"
            type="button"
            class="btn btn--outline-light btn--sm"
            :disabled="saving"
            @click="discardSettingsChanges"
          >
            Hủy thay đổi
          </button>
          <button
            type="button"
            class="btn btn--bronze btn--sm"
            :disabled="saving"
            @click="triggerCurrentSave"
          >
            <Save :size="14" /> {{ saving ? 'Đang lưu...' : 'Lưu thay đổi' }}
          </button>
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, watch, nextTick, defineAsyncComponent } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import {
  LayoutDashboard,
  Package,
  Building2,
  FileText,
  ImageDown,
  Inbox,
  Bot,
  Send,
  MapPin,
  Settings,
  Plus,
  Save,
  LogOut,
  ExternalLink,
  Database,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Eye,
  EyeOff,
} from 'lucide-vue-next'
import { auth } from '../firebase.js'
import AdminLoginView from './AdminLoginView.vue'
import BrandLogo from '../components/BrandLogo.vue'
import SocialPlatformIcon from '../components/SocialPlatformIcon.vue'
import MultiImageUploader from '../components/MultiImageUploader.vue'
import VideoUploader from '../components/VideoUploader.vue'
import { normalizeZaloBotConfig } from '../../shared/zaloBot.js'
import { sendZaloBotTest } from '../services/zaloBotService.js'
import {
  DEFAULT_PAGE_CONTENT_BY_LANG,
  getResolvedPricingConfig,
  normalizeHomeSectionOrder,
} from '../../shared/i18n.js'

// Lazy-load heavy tab/editor subcomponents so /admin login screen boots & renders immediately
const BlogSeoSidebar = defineAsyncComponent(() => import('../components/BlogSeoSidebar.vue'))
const AdminPagesPanel = defineAsyncComponent(() => import('../components/AdminPagesPanel.vue'))
const AdminBrandPreview = defineAsyncComponent(() => import('../components/AdminBrandPreview.vue'))
const AdminBrandIdentityBox = defineAsyncComponent(() => import('../components/AdminBrandIdentityBox.vue'))
const AdminZaloBotPanel = defineAsyncComponent(() => import('../components/AdminZaloBotPanel.vue'))
const AdminBlogAuthorsBox = defineAsyncComponent(() => import('../components/AdminBlogAuthorsBox.vue'))
const AdminBlogTocBox = defineAsyncComponent(() => import('../components/AdminBlogTocBox.vue'))
const AdminBlogSidebarBox = defineAsyncComponent(() => import('../components/AdminBlogSidebarBox.vue'))
const AdminTranslationsBox = defineAsyncComponent(() => import('../components/AdminTranslationsBox.vue'))
const AdminHtmlEditor = defineAsyncComponent(() => import('../components/AdminHtmlEditor.vue'))
const ImageForgeWorkspace = defineAsyncComponent(() => import('../components/ImageForgeWorkspace.vue'))
const BeforeAfterSlider = defineAsyncComponent(() => import('../components/BeforeAfterSlider.vue'))
import { DEFAULT_THEME_ID, DEFAULT_FONT_PRESET_ID } from '../../shared/themes.js'
import {
  useSiteStore,
  loadCmsData,
  seedInitialDatabase,
  saveProduct,
  deleteProduct,
  saveProject,
  deleteProject,
  saveBlogPost,
  deleteBlogPost,
  saveCategory,
  deleteCategory,
  saveSettings,
  loadLeads,
  updateLeadStatus,
  deleteLead,
  loadImagePresets,
  saveImagePreset,
  setDefaultImagePreset,
  deleteImagePreset,
} from '../services/cmsService.js'
import { applyPageHead, getEffectiveOrigin } from '../composables/useHead.js'
import {
  slugifyVi,
  formatPriceVnd,
  formatDateVi,
  auditSeoPost,
  sanitizeBlogHtml,
  extractTocAndInjectHeadingIds,
  normalizePostSidebarOverride,
  compactPostSidebarOverride,
} from '../../shared/blogSeo.js'
import {
  DEFAULT_SITE_SETTINGS,
  SOCIAL_PLATFORM_OPTIONS,
  getSocialPlatformMeta,
  getActiveSocialLinks,
  normalizeSocialLinks,
  normalizeBlogAuthors,
  normalizeTestimonials,
  normalizeTeamMembers,
  normalizePartners,
  normalizePageBanners,
  normalizeProjectDeliverables,
  resolvePostAuthor,
  resolveGoogleMapEmbedUrl,
  extractEmbedSrc,
} from '../../shared/siteDefaults.js'

const route = useRoute()
const router = useRouter()
const store = useSiteStore()

const SIDEBAR_STORAGE_KEY = 'ph47_admin_sidebar_collapsed'
const authReady = ref(Boolean(auth.currentUser))
const authWarning = ref('')
const currentUser = ref(auth.currentUser)
const sidebarOpen = ref(false)
const sidebarCollapsed = ref(
  typeof window !== 'undefined' && window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1',
)

function toggleDesktopSidebar() {
  sidebarCollapsed.value = !sidebarCollapsed.value
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, sidebarCollapsed.value ? '1' : '0')
    } catch {
      // ignore storage errors
    }
  }
}

function onAdminKeydown(ev) {
  if (ev.key === 'Escape' && sidebarOpen.value) {
    sidebarOpen.value = false
  }
}
const initialTab = String(route.params.tab || 'pages')
const activeTab = ref(initialTab === 'pricing' ? 'pages' : initialTab)
const saving = ref(false)
const seeding = ref(false)
const presetSaving = ref(false)
const toast = reactive({ text: '', type: 'ok' })

const editingProduct = ref(null)
const editingProject = ref(null)
const editingPost = ref(null)

const settingsBaseline = ref('')
const productBaseline = ref('')
const projectBaseline = ref('')
const postBaseline = ref('')

function safeSnapshot(obj) {
  try {
    return JSON.stringify(obj ?? null)
  } catch {
    return ''
  }
}
function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj))
}

function clonePackages(list) {
  const src =
    Array.isArray(list) && list.length ? list : DEFAULT_SITE_SETTINGS.designPackages
  return src.map((p) => ({
    ...deepClone(p),
    features: Array.isArray(p.features) ? [...p.features] : [],
  }))
}

function buildPricingClone(val) {
  const resolved = getResolvedPricingConfig(val || {})
  return deepClone(resolved)
}

function buildPageContentClone(val) {
  const base = deepClone(DEFAULT_PAGE_CONTENT_BY_LANG)
  const saved = val?.pageContent
  if (saved && typeof saved === 'object') {
    for (const [langCode, pages] of Object.entries(saved)) {
      if (!base[langCode]) base[langCode] = {}
      if (pages && typeof pages === 'object') {
        for (const [pKey, pVal] of Object.entries(pages)) {
          base[langCode][pKey] = { ...(base[langCode][pKey] || {}), ...deepClone(pVal) }
        }
      }
    }
  }
  if (base.vi?.home) {
    base.vi.home.sectionOrder = normalizeHomeSectionOrder(base.vi.home.sectionOrder)
    base.vi.home.visible = {
      ...DEFAULT_PAGE_CONTENT_BY_LANG.vi.home.visible,
      ...(base.vi.home.visible || {}),
    }
  }
  return base
}

const PRODUCT_TR_FIELDS = [
  { key: 'name', label: 'Tên sản phẩm', type: 'input' },
  { key: 'material', label: 'Chất liệu & Hoàn thiện', type: 'input' },
  { key: 'summary', label: 'Tóm tắt ngắn (Card)', type: 'textarea', rows: 2 },
  { key: 'descriptionHtml', label: 'Mô tả chi tiết (HTML)', type: 'html', rows: 5 },
  { key: 'seoTitle', label: 'SEO Title', type: 'input' },
  { key: 'seoDescription', label: 'SEO Meta Description', type: 'textarea', rows: 2 },
]

const PROJECT_TR_FIELDS = [
  { key: 'title', label: 'Tên dự án', type: 'input' },
  { key: 'summary', label: 'Tóm tắt dự án', type: 'textarea', rows: 2 },
  { key: 'descriptionHtml', label: 'Thuyết minh chi tiết (HTML)', type: 'html', rows: 5 },
  { key: 'seoTitle', label: 'SEO Title', type: 'input' },
  { key: 'seoDescription', label: 'SEO Meta Description', type: 'textarea', rows: 2 },
]

const BLOG_TR_FIELDS = [
  { key: 'Title', label: 'Tiêu đề H1 bài viết', type: 'input' },
  { key: 'TOC_Title', label: 'Tên bảng mục lục (TOC)', type: 'input' },
  { key: 'Excerpt', label: 'Tóm tắt Excerpt', type: 'textarea', rows: 2 },
  { key: 'Content_HTML', label: 'Nội dung bài viết (HTML)', type: 'html', rows: 7 },
  { key: 'SEO_Title', label: 'SEO Title', type: 'input' },
  { key: 'SEO_Description', label: 'SEO Meta Description', type: 'textarea', rows: 2 },
]

const settingsForm = reactive({
  ...store.settings,
  heroImage: store.settings.heroImage || DEFAULT_SITE_SETTINGS.heroImage,
  heroImageFocal: store.settings.heroImageFocal ? deepClone(store.settings.heroImageFocal) : deepClone(DEFAULT_SITE_SETTINGS.heroImageFocal),
  logoUrl: store.settings.logoUrl || DEFAULT_SITE_SETTINGS.logoUrl,
  logoLightUrl: store.settings.logoLightUrl || DEFAULT_SITE_SETTINGS.logoLightUrl,
  logoAlt: store.settings.logoAlt || DEFAULT_SITE_SETTINGS.logoAlt,
  faviconUrl: store.settings.faviconUrl || '',
  themeId: store.settings.themeId || DEFAULT_THEME_ID,
  fontPreset: store.settings.fontPreset || DEFAULT_FONT_PRESET_ID,
  customAccent: store.settings.customAccent || '',
  showFooterMap: store.settings.showFooterMap !== false,
  socialLinksManaged: true,
  socialLinks: (
    store.settings.socialLinksManaged || Array.isArray(store.settings.socialLinks)
      ? normalizeSocialLinks(store.settings.socialLinks)
      : getActiveSocialLinks(store.settings)
  ).map((x) => ({ ...x, enabled: x.enabled !== false })),
  designPackages: clonePackages(store.settings.designPackages),
  pricingConfig: buildPricingClone(store.settings),
  legalEntityName: store.settings.legalEntityName || '',
  taxId: store.settings.taxId || '',
  legalRepresentative: store.settings.legalRepresentative || '',
  practiceLicense: store.settings.practiceLicense || '',
  googleReviewsUrl: store.settings.googleReviewsUrl || '',
  metaPixelId: store.settings.metaPixelId || '',
  testimonialsManaged: Boolean(store.settings.testimonialsManaged),
  showTestimonialProofStrip: store.settings.showTestimonialProofStrip !== false,
  testimonials: deepClone(
    normalizeTestimonials(store.settings.testimonials, Boolean(store.settings.testimonialsManaged)),
  ),
  fieldVideos: deepClone(Array.isArray(store.settings.fieldVideos) ? store.settings.fieldVideos : []),
  teamMembersManaged: Boolean(store.settings.teamMembersManaged),
  teamMembers: deepClone(
    normalizeTeamMembers(store.settings.teamMembers, Boolean(store.settings.teamMembersManaged)),
  ),
  partnersManaged: Boolean(store.settings.partnersManaged),
  partners: deepClone(
    normalizePartners(store.settings.partners, Boolean(store.settings.partnersManaged)),
  ),
  studioGallery: deepClone(Array.isArray(store.settings.studioGallery) ? store.settings.studioGallery : []),
  pageBanners: deepClone(normalizePageBanners(store.settings.pageBanners)),
  projectDeliverablesManaged: Boolean(store.settings.projectDeliverablesManaged),
  projectDeliverables: deepClone(
    normalizeProjectDeliverables(
      store.settings.projectDeliverables,
      Boolean(store.settings.projectDeliverablesManaged),
    ),
  ),
  pageContent: buildPageContentClone(store.settings),
  zaloBot: deepClone(normalizeZaloBotConfig(store.settings.zaloBot)),
})

function createDebouncedDirtyTracker(sourceGetter, baselineRef, delay = 280) {
  const dirty = ref(false)
  let timer = null
  let suppressed = false

  function resetBaseline(val) {
    suppressed = true
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
    baselineRef.value = safeSnapshot(val)
    dirty.value = false
    nextTick(() => {
      suppressed = false
    })
  }

  function cleanup() {
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
  }

  watch(
    sourceGetter,
    (val) => {
      if (suppressed) return
      if (!val) {
        cleanup()
        dirty.value = false
        return
      }
      dirty.value = true
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => {
        timer = null
        const cur = typeof sourceGetter === 'function' ? sourceGetter() : sourceGetter
        dirty.value = cur ? safeSnapshot(cur) !== baselineRef.value : false
      }, delay)
    },
    { deep: true, flush: 'post' },
  )

  return { dirty, resetBaseline, cleanup }
}

const settingsDirtyCtrl = createDebouncedDirtyTracker(settingsForm, settingsBaseline, 320)
const productDirtyCtrl = createDebouncedDirtyTracker(() => editingProduct.value, productBaseline, 260)
const projectDirtyCtrl = createDebouncedDirtyTracker(() => editingProject.value, projectBaseline, 260)
const postDirtyCtrl = createDebouncedDirtyTracker(() => editingPost.value, postBaseline, 260)

settingsDirtyCtrl.resetBaseline(settingsForm)

const isSettingsDirty = settingsDirtyCtrl.dirty
const isProductDirty = productDirtyCtrl.dirty
const isProjectDirty = projectDirtyCtrl.dirty
const isPostDirty = postDirtyCtrl.dirty
const isSettingsTab = computed(() => ['pages', 'contact', 'settings', 'zaloBot'].includes(activeTab.value))
const showFloatingSaveBar = computed(() => {
  if (isSettingsTab.value) return isSettingsDirty.value
  if (activeTab.value === 'products') return isProductDirty.value
  if (activeTab.value === 'projects') return isProjectDirty.value
  if (activeTab.value === 'blog') return isPostDirty.value
  return false
})

function discardSettingsChanges() {
  syncSettingsForm(store.settings)
}

function triggerCurrentSave() {
  if (isSettingsTab.value) return submitSettings()
  if (activeTab.value === 'products' && editingProduct.value) return submitProduct()
  if (activeTab.value === 'projects' && editingProject.value) return submitProject()
  if (activeTab.value === 'blog' && editingPost.value) return submitPost()
}

const newProdCat = reactive({ name: '', description: '' })
const newProjCat = reactive({ name: '', description: '' })
const newBlogCat = reactive({ Name: '', Description: '' })

const contentTabs = computed(() => [
  { id: 'pages', label: 'Nội dung Trang', icon: LayoutDashboard },
  { id: 'products', label: 'Sản phẩm', icon: Package, count: store.products.length },
  { id: 'projects', label: 'Dự án', icon: Building2, count: store.projects.length },
  { id: 'blog', label: 'Blog SEO', icon: FileText, count: store.blogPosts.length },
  {
    id: 'nen-hinh',
    label: 'Nén ảnh & PDF',
    icon: ImageDown,
    count: store.imagePresets.length || undefined,
  },
])

const configTabs = computed(() => [
  { id: 'leads', label: 'Khách tư vấn', icon: Inbox, count: store.leads.length },
  {
    id: 'zaloBot',
    label: 'Bot Zalo',
    icon: Bot,
    count: settingsForm.zaloBot?.enabled ? 'ON' : 'OFF',
  },
  { id: 'contact', label: 'Liên hệ & Bản đồ', icon: MapPin },
  { id: 'settings', label: 'Cài đặt Thương hiệu', icon: Settings },
])

const activeTabLabel = computed(() => {
  const all = [...contentTabs.value, ...configTabs.value]
  return all.find((t) => t.id === activeTab.value)?.label || 'Quản trị'
})

function syncSettingsForm(val) {
  const hasExplicitList =
    Boolean(val?.socialLinksManaged) ||
    Array.isArray(val?.socialLinks) ||
    (val?.socialLinks && typeof val.socialLinks === 'object')
  const socialList = (
    hasExplicitList ? normalizeSocialLinks(val?.socialLinks) : getActiveSocialLinks(val || {})
  ).map((x) => ({ ...x, enabled: x.enabled !== false }))
  Object.assign(settingsForm, val || {}, {
    heroImage: val?.heroImage || DEFAULT_SITE_SETTINGS.heroImage,
    heroImageFocal: val?.heroImageFocal ? deepClone(val.heroImageFocal) : deepClone(DEFAULT_SITE_SETTINGS.heroImageFocal),
    logoUrl: val?.logoUrl || DEFAULT_SITE_SETTINGS.logoUrl,
    logoLightUrl: val?.logoLightUrl || DEFAULT_SITE_SETTINGS.logoLightUrl,
    logoAlt: val?.logoAlt || DEFAULT_SITE_SETTINGS.logoAlt,
    faviconUrl: val?.faviconUrl || '',
    themeId: val?.themeId || DEFAULT_THEME_ID,
    fontPreset: val?.fontPreset || DEFAULT_FONT_PRESET_ID,
    customAccent: val?.customAccent || '',
    showFooterMap: val?.showFooterMap !== false,
    socialLinksManaged: true,
    socialLinks: socialList,
    designPackages: clonePackages(val?.pricingConfig?.packages || val?.designPackages),
    pricingConfig: buildPricingClone(val),
    pageContent: buildPageContentClone(val),
    zaloBot: deepClone(normalizeZaloBotConfig(val?.zaloBot)),
    legalEntityName: val?.legalEntityName || '',
    taxId: val?.taxId || '',
    legalRepresentative: val?.legalRepresentative || '',
    practiceLicense: val?.practiceLicense || '',
    googleReviewsUrl: val?.googleReviewsUrl || '',
    metaPixelId: val?.metaPixelId || '',
    testimonialsManaged: Boolean(val?.testimonialsManaged),
    showTestimonialProofStrip: val?.showTestimonialProofStrip !== false,
    testimonials: deepClone(
      normalizeTestimonials(val?.testimonials, Boolean(val?.testimonialsManaged)),
    ),
    fieldVideos: deepClone(Array.isArray(val?.fieldVideos) ? val.fieldVideos : []),
    teamMembersManaged: Boolean(val?.teamMembersManaged),
    teamMembers: deepClone(
      normalizeTeamMembers(val?.teamMembers, Boolean(val?.teamMembersManaged)),
    ),
    partnersManaged: Boolean(val?.partnersManaged),
    partners: deepClone(
      normalizePartners(val?.partners, Boolean(val?.partnersManaged)),
    ),
    studioGallery: deepClone(Array.isArray(val?.studioGallery) ? val.studioGallery : []),
    pageBanners: deepClone(normalizePageBanners(val?.pageBanners)),
    projectDeliverablesManaged: Boolean(val?.projectDeliverablesManaged),
    projectDeliverables: deepClone(
      normalizeProjectDeliverables(val?.projectDeliverables, Boolean(val?.projectDeliverablesManaged)),
    ),
  })
  settingsDirtyCtrl.resetBaseline(settingsForm)
}

const effectiveOrigin = computed(() => getEffectiveOrigin(store.settings))

function notify(text, type = 'ok') {
  toast.text = text
  toast.type = type
  setTimeout(() => {
    if (toast.text === text) toast.text = ''
  }, 3600)
}

function switchTab(id) {
  activeTab.value = id
  sidebarOpen.value = false
  editingProduct.value = null
  editingProject.value = null
  editingPost.value = null
  router.replace(`/admin/${id}`)
  if (id === 'leads') refreshLeads()
  if (id === 'nen-hinh') refreshImagePresets()
}

// store.settings is always replaced by reference on load/save, so shallow watch suffices
watch(
  () => store.settings,
  (val) => syncSettingsForm(val),
)

let unsubAuth = null
let deferredInitTimer = null
let authFallbackTimer = null

const AUTH_INIT_TIMEOUT_MS = 6000

function onLoginSuccess() {
  authWarning.value = ''
  authReady.value = true
  if (auth.currentUser && !currentUser.value) {
    currentUser.value = auth.currentUser
  }
}

onMounted(() => {
  applyPageHead({
    title: 'Quản trị CMS — PH47 DESIGN',
    description: 'Trang quản trị nội dung nội bộ.',
    robots: 'noindex, nofollow',
    canonicalPath: '/admin',
  })

  if (!authReady.value) {
    authFallbackTimer = setTimeout(() => {
      if (!authReady.value) {
        authReady.value = true
        authWarning.value =
          'Không thể xác minh phiên đăng nhập tự động (mạng chậm hoặc trình duyệt chặn lưu trữ). Vui lòng đăng nhập lại.'
      }
    }, AUTH_INIT_TIMEOUT_MS)
  }

  unsubAuth = onAuthStateChanged(
    auth,
    async (user) => {
      if (authFallbackTimer) {
        clearTimeout(authFallbackTimer)
        authFallbackTimer = null
      }
      authWarning.value = ''
      currentUser.value = user
      authReady.value = true
      if (user) {
        // Let the dashboard shell paint first, then load/refresh CMS data without duplicate syncs
        await nextTick()
        const prevSettingsRef = store.settings
        await loadCmsData(!store.loaded)
        if (store.settings === prevSettingsRef) {
          syncSettingsForm(store.settings)
        }
        if (deferredInitTimer) clearTimeout(deferredInitTimer)
        deferredInitTimer = setTimeout(() => {
          refreshLeads()
          refreshImagePresets()
        }, 120)
      }
    },
    (err) => {
      if (authFallbackTimer) {
        clearTimeout(authFallbackTimer)
        authFallbackTimer = null
      }
      authReady.value = true
      authWarning.value =
        'Lỗi kiểm tra phiên quản trị: ' + (err?.message || 'Vui lòng thử đăng nhập lại.')
    },
  )
  window.addEventListener('keydown', onAdminKeydown)
})

onUnmounted(() => {
  if (unsubAuth) unsubAuth()
  if (authFallbackTimer) clearTimeout(authFallbackTimer)
  if (deferredInitTimer) clearTimeout(deferredInitTimer)
  if (brandJumpTimer) clearTimeout(brandJumpTimer)
  settingsDirtyCtrl.cleanup()
  productDirtyCtrl.cleanup()
  projectDirtyCtrl.cleanup()
  postDirtyCtrl.cleanup()
  window.removeEventListener('keydown', onAdminKeydown)
})

async function handleSeed() {
  if (!confirm('Khởi tạo / ghi đè dữ liệu mẫu PH47 DESIGN vào Firebase Realtime Database?')) return
  seeding.value = true
  try {
    await seedInitialDatabase()
    syncSettingsForm(store.settings)
    notify('Đã nạp dữ liệu mẫu thành công vào Firebase!')
  } catch (err) {
    notify('Lỗi nạp dữ liệu: ' + (err?.message || 'Kiểm tra Firebase Rules'), 'err')
  } finally {
    seeding.value = false
  }
}

async function handleLogout() {
  await signOut(auth)
  router.replace('/admin')
}

// ---------- PRIVATE ADMIN IMAGE PRESETS (Firebase /image_presets) ----------
async function refreshImagePresets() {
  try {
    await loadImagePresets()
  } catch {
    // store.imagePresetsError handles UI notice gracefully
  }
}

async function handleSaveImagePreset(payload, onDone) {
  presetSaving.value = true
  try {
    const saved = await saveImagePreset(payload)
    notify(`Đã lưu Preset "${saved.name}" vào Firebase!`)
    if (typeof onDone === 'function') onDone(saved)
  } catch (err) {
    notify('Không thể lưu Preset: ' + (err?.message || 'Kiểm tra quyền Firebase Rules'), 'err')
  } finally {
    presetSaving.value = false
  }
}

async function handleSetDefaultImagePreset(targetId) {
  try {
    await setDefaultImagePreset(targetId)
    notify(targetId ? 'Đã đặt Preset mặc định mới.' : 'Đã bỏ chế độ Preset mặc định.')
  } catch (err) {
    notify('Không thể cập nhật mặc định: ' + (err?.message || 'Lỗi Firebase'), 'err')
  }
}

async function handleDeleteImagePreset(id) {
  try {
    await deleteImagePreset(id)
    notify('Đã xóa Preset khỏi Firebase.')
  } catch (err) {
    notify('Không thể xóa Preset: ' + (err?.message || 'Lỗi Firebase'), 'err')
  }
}

// ---------- PRODUCTS ----------
function openNewProduct() {
  const firstCat = store.productCategories[0] || { id: '', name: '', slug: '' }
  editingProduct.value = {
    id: '',
    sku: `PH47-${Math.floor(100 + Math.random() * 900)}`,
    name: '',
    slug: '',
    categoryId: firstCat.id,
    categoryName: firstCat.name,
    categorySlug: firstCat.slug,
    price: 0,
    priceText: 'Liên hệ báo giá',
    dimensions: '',
    material: '',
    colorTone: 'Xám – Đà – Kem',
    warranty: 'Bảo hành 36 tháng',
    inStock: true,
    featured: true,
    status: 'published',
    sortOrder: store.products.length + 1,
    coverImage: '',
    coverAlt: '',
    images: [],
    summary: '',
    descriptionHtml: '',
    seoTitle: '',
    seoDescription: '',
    translations: {},
  }
  productDirtyCtrl.resetBaseline(editingProduct.value)
}

function editProduct(prd) {
  const imgs = Array.isArray(prd.images) && prd.images.length
    ? prd.images.map((x) => (typeof x === 'string' ? { url: x, alt: prd.coverAlt || prd.name } : { ...x }))
    : prd.coverImage
      ? [{ url: prd.coverImage, alt: prd.coverAlt || prd.name }]
      : []
  editingProduct.value = {
    ...prd,
    images: imgs,
    translations: prd.translations ? deepClone(prd.translations) : {},
  }
  productDirtyCtrl.resetBaseline(editingProduct.value)
}

function autoSlugProduct() {
  if (!editingProduct.value.id) {
    editingProduct.value.slug = slugifyVi(editingProduct.value.name)
  }
}

function syncProductCat() {
  const cat = store.productCategories.find((c) => c.id === editingProduct.value.categoryId)
  if (cat) {
    editingProduct.value.categoryName = cat.name
    editingProduct.value.categorySlug = cat.slug
  }
}

async function submitProduct() {
  const p = editingProduct.value
  if (!p.name.trim()) return notify('Vui lòng nhập tên sản phẩm', 'err')
  saving.value = true
  try {
    syncProductCat()
    p.slug = slugifyVi(p.slug || p.name)
    p.coverImage = p.images[0]?.url || p.coverImage || '/images/project-modern-kitchen-living.webp'
    p.coverAlt = p.images[0]?.alt || p.coverAlt || p.name
    p.coverFocal = p.images[0]?.focal || null
    p.seoTitle = p.seoTitle || `${p.name} | ${store.settings.brandName}`
    p.seoDescription = p.seoDescription || p.summary
    await saveProduct(p)
    editingProduct.value = null
    notify('Đã lưu sản phẩm lên Firebase!')
  } catch (err) {
    notify('Lỗi lưu sản phẩm: ' + err?.message, 'err')
  } finally {
    saving.value = false
  }
}

async function removeProduct(prd) {
  if (!confirm(`Xóa sản phẩm "${prd.name}"?`)) return
  await deleteProduct(prd.id)
  notify('Đã xóa sản phẩm.')
}

async function addProductCat() {
  if (!newProdCat.name.trim()) return
  await saveCategory('product_categories', {
    name: newProdCat.name.trim(),
    slug: slugifyVi(newProdCat.name),
    description: newProdCat.description.trim(),
    order: store.productCategories.length + 1,
  })
  newProdCat.name = ''
  newProdCat.description = ''
  notify('Đã thêm danh mục sản phẩm.')
}

// ---------- PROJECTS ----------
function openNewProject() {
  const firstCat = store.projectCategories[0] || { id: '', name: '', slug: '' }
  editingProject.value = {
    id: '',
    title: '',
    slug: '',
    categoryId: firstCat.id,
    categoryName: firstCat.name,
    categorySlug: firstCat.slug,
    style: 'Modern Warm Minimalism',
    area: '',
    location: '',
    year: String(new Date().getFullYear()),
    scale: 'Thiết kế & Thi công trọn gói',
    deliveryStatus: 'concept',
    budget: '',
    duration: '',
    clientBrief: '',
    compare3dUrl: '',
    compare3dFocal: null,
    compareRealUrl: '',
    compareRealFocal: null,
    compareDefaultMode: 'slider',
    compareCaption: '',
    deliverablesMode: 'global',
    deliverablesEyebrow: '',
    deliverablesTitle: '',
    deliverablesItems: [],
    reelVideoUrl: '',
    featured: true,
    status: 'published',
    sortOrder: store.projects.length + 1,
    coverImage: '',
    coverAlt: '',
    images: [],
    summary: '',
    descriptionHtml: '',
    seoTitle: '',
    seoDescription: '',
    translations: {},
  }
  projectDirtyCtrl.resetBaseline(editingProject.value)
}

function editProject(prj) {
  const imgs = Array.isArray(prj.images) && prj.images.length
    ? prj.images.map((x) => (typeof x === 'string' ? { url: x, alt: prj.coverAlt || prj.title } : { ...x }))
    : prj.coverImage
      ? [{ url: prj.coverImage, alt: prj.coverAlt || prj.title }]
      : []
  editingProject.value = {
    deliveryStatus: 'concept',
    budget: '',
    duration: '',
    clientBrief: '',
    compare3dUrl: '',
    compare3dFocal: null,
    compareRealUrl: '',
    compareRealFocal: null,
    compareDefaultMode: 'slider',
    compareCaption: '',
    deliverablesMode: 'global',
    deliverablesEyebrow: '',
    deliverablesTitle: '',
    deliverablesItems: [],
    reelVideoUrl: '',
    ...prj,
    images: imgs,
    deliverablesItems: Array.isArray(prj.deliverablesItems)
      ? deepClone(prj.deliverablesItems)
      : prj.deliverablesItems && typeof prj.deliverablesItems === 'object'
        ? deepClone(Object.values(prj.deliverablesItems))
        : [],
    translations: prj.translations ? deepClone(prj.translations) : {},
  }
  projectDirtyCtrl.resetBaseline(editingProject.value)
}

function onCompare3dUpdate(arr) {
  if (!editingProject.value) return
  editingProject.value.compare3dUrl = arr?.[0]?.url || ''
  editingProject.value.compare3dFocal = arr?.[0]?.focal || null
}

function onCompareRealUpdate(arr) {
  if (!editingProject.value) return
  editingProject.value.compareRealUrl = arr?.[0]?.url || ''
  editingProject.value.compareRealFocal = arr?.[0]?.focal || null
}

function copyGlobalDeliverablesToProject() {
  if (!editingProject.value) return
  const base = normalizeProjectDeliverables(
    settingsForm.projectDeliverables,
    Boolean(settingsForm.projectDeliverablesManaged),
  )
  editingProject.value.deliverablesEyebrow = base.eyebrow
  editingProject.value.deliverablesTitle = base.title
  editingProject.value.deliverablesItems = deepClone(base.items)
}

function onProjectDeliverablesModeChange() {
  if (!editingProject.value) return
  if (
    editingProject.value.deliverablesMode === 'custom' &&
    (!Array.isArray(editingProject.value.deliverablesItems) || !editingProject.value.deliverablesItems.length)
  ) {
    copyGlobalDeliverablesToProject()
  }
}

function addProjectDeliverable() {
  if (!editingProject.value) return
  if (!Array.isArray(editingProject.value.deliverablesItems)) {
    editingProject.value.deliverablesItems = []
  }
  editingProject.value.deliverablesItems.push({ title: '', desc: '' })
}

function moveProjectDeliverable(idx, delta) {
  const arr = editingProject.value?.deliverablesItems
  if (!Array.isArray(arr)) return
  const target = idx + delta
  if (target < 0 || target >= arr.length) return
  const [row] = arr.splice(idx, 1)
  arr.splice(target, 0, row)
}

function removeProjectDeliverable(idx) {
  const arr = editingProject.value?.deliverablesItems
  if (!Array.isArray(arr)) return
  arr.splice(idx, 1)
}

function autoSlugProject() {
  if (!editingProject.value.id) {
    editingProject.value.slug = slugifyVi(editingProject.value.title)
  }
}

function syncProjectCat() {
  const cat = store.projectCategories.find((c) => c.id === editingProject.value.categoryId)
  if (cat) {
    editingProject.value.categoryName = cat.name
    editingProject.value.categorySlug = cat.slug
  }
}

async function submitProject() {
  const p = editingProject.value
  if (!p.title.trim()) return notify('Vui lòng nhập tên dự án', 'err')
  saving.value = true
  try {
    syncProjectCat()
    p.slug = slugifyVi(p.slug || p.title)
    p.coverImage = p.images[0]?.url || p.coverImage || '/images/project-neoclassical-villa.webp'
    p.coverAlt = p.images[0]?.alt || p.coverAlt || p.title
    p.coverFocal = p.images[0]?.focal || null
    p.seoTitle = p.seoTitle || `${p.title} | ${store.settings.brandName}`
    p.seoDescription = p.seoDescription || p.summary
    await saveProject(p)
    editingProject.value = null
    notify('Đã lưu dự án lên Firebase!')
  } catch (err) {
    notify('Lỗi lưu dự án: ' + err?.message, 'err')
  } finally {
    saving.value = false
  }
}

async function removeProject(prj) {
  if (!confirm(`Xóa dự án "${prj.title}"?`)) return
  await deleteProject(prj.id)
  notify('Đã xóa dự án.')
}

async function addProjectCat() {
  if (!newProjCat.name.trim()) return
  await saveCategory('project_categories', {
    name: newProjCat.name.trim(),
    slug: slugifyVi(newProjCat.name),
    description: newProjCat.description.trim(),
    order: store.projectCategories.length + 1,
  })
  newProjCat.name = ''
  newProjCat.description = ''
  notify('Đã thêm danh mục dự án.')
}

// ---------- BLOG SEO & AUTHORS ----------
const postAuthorModalRef = ref(null)
const customPostAuthorMode = ref(false)

const blogAuthors = computed(() =>
  normalizeBlogAuthors(store.settings.blogAuthors, Boolean(store.settings.blogAuthorsManaged)),
)

const selectedPostAuthorObj = computed(() => {
  if (!editingPost.value || customPostAuthorMode.value) return null
  if (editingPost.value.Author_ID) {
    return blogAuthors.value.find((a) => a.id === editingPost.value.Author_ID) || null
  }
  const byName = editingPost.value.Author
    ? blogAuthors.value.find(
        (a) => a.name.toLowerCase() === String(editingPost.value.Author).trim().toLowerCase(),
      )
    : null
  return byName || null
})

const selectedPostAuthorKey = computed(() =>
  selectedPostAuthorObj.value ? selectedPostAuthorObj.value.id : '__custom__',
)

function applyAuthorToEditingPost(author) {
  if (!editingPost.value || !author) return
  editingPost.value.Author_ID = author.id
  editingPost.value.Author = author.name
  editingPost.value.Author_Role = author.role || ''
  editingPost.value.Author_Bio = author.bio || ''
  editingPost.value.Author_Avatar = author.avatar || ''
  editingPost.value.Author_Avatar_Alt = author.avatarAlt || author.name
  editingPost.value.Author_Url = author.profileUrl || ''
}

function onSelectPostAuthor(val) {
  if (!editingPost.value) return
  if (val === '__custom__') {
    customPostAuthorMode.value = true
    editingPost.value.Author_ID = ''
    return
  }
  customPostAuthorMode.value = false
  const found = blogAuthors.value.find((a) => a.id === val)
  if (found) applyAuthorToEditingPost(found)
}

function onAuthorSavedFromEditor(savedAuthor) {
  if (!editingPost.value || !savedAuthor) return
  customPostAuthorMode.value = false
  applyAuthorToEditingPost(savedAuthor)
}

function postScore(post) {
  return auditSeoPost(post).score
}

function openNewPost() {
  const firstCat = store.blogCategories[0] || { ID: '', Name: '', Slug: '' }
  const defAuthor = blogAuthors.value.find((a) => a.isDefault) || blogAuthors.value[0] || null
  customPostAuthorMode.value = !defAuthor
  editingPost.value = {
    ID: '',
    Sort_order: store.blogPosts.length + 1,
    Title: '',
    Slug: '',
    Category_ID: firstCat.ID,
    Category_Name: firstCat.Name,
    Category_Slug: firstCat.Slug,
    Tags: '',
    Excerpt: '',
    Content_HTML: '<p><strong>Từ khóa chính</strong> là ...</p>\n<h2>Từ khóa chính: Tổng quan chi tiết</h2>\n<p>Nội dung ngắn gọn dưới 90 từ kèm <a href="/du-an" class="blog-link">dự án PH47 DESIGN</a>.</p>',
    Featured_Image: '',
    Featured_Alt: '',
    Status: 'draft',
    Author_ID: defAuthor?.id || '',
    Author: defAuthor?.name || 'KTS. Đ. Phương',
    Author_Role: defAuthor?.role || 'Kiến trúc sư Chủ trì — PH47 DESIGN',
    Author_Bio:
      defAuthor?.bio ||
      'Hơn 8 năm kinh nghiệm tư vấn thiết kế và chủ trì thi công nhà ở, biệt thự, nhà phố và nội thất tại Tuy Hòa, Phú Yên, Đắk Lắk và toàn quốc.',
    Author_Avatar: defAuthor?.avatar || '',
    Author_Avatar_Alt: defAuthor?.avatarAlt || '',
    Author_Url: defAuthor?.profileUrl || '',
    FAQ_Items: [{ q: '', a: '' }],
    References: 'Bộ Xây dựng Việt Nam | https://moc.gov.vn',
    Focus_Keyword: '',
    SEO_Title: '',
    SEO_Description: '',
    Canonical_URL: '',
    Robots: 'index, follow',
    TOC_Enabled: true,
    TOC_Max_Level: 3,
    TOC_Default_Open: true,
    TOC_Title: 'Mục lục bài viết',
    TOC_Count_Label: 'mục',
    TOC_Show_Count: true,
    TOC_Custom_Labels: {},
    TOC_Hidden_Ids: [],
    Sidebar_Featured_Mode: 'global',
    Sidebar_Featured_Title: '',
    Sidebar_Featured_Ids: [],
    Sidebar_Override: normalizePostSidebarOverride({}),
    Pinned: false,
    SEO_Score: 0,
    translations: {},
  }
  postDirtyCtrl.resetBaseline(editingPost.value)
}

function editPost(post) {
  const matched =
    (post.Author_ID && blogAuthors.value.find((a) => a.id === post.Author_ID)) ||
    (post.Author &&
      blogAuthors.value.find(
        (a) => a.name.toLowerCase() === String(post.Author).trim().toLowerCase(),
      )) ||
    null
  customPostAuthorMode.value = !matched
  editingPost.value = {
    ...post,
    Author_ID: matched?.id || post.Author_ID || '',
    TOC_Enabled: post.TOC_Enabled !== false,
    TOC_Max_Level: Number(post.TOC_Max_Level) || 3,
    TOC_Default_Open: post.TOC_Default_Open !== false,
    TOC_Title: post.TOC_Title ?? 'Mục lục bài viết',
    TOC_Count_Label: post.TOC_Count_Label ?? 'mục',
    TOC_Show_Count: post.TOC_Show_Count !== false,
    TOC_Custom_Labels:
      post.TOC_Custom_Labels && typeof post.TOC_Custom_Labels === 'object'
        ? deepClone(post.TOC_Custom_Labels)
        : {},
    TOC_Hidden_Ids: Array.isArray(post.TOC_Hidden_Ids) ? [...post.TOC_Hidden_Ids] : [],
    Sidebar_Featured_Mode: post.Sidebar_Featured_Mode || 'global',
    Sidebar_Featured_Title: post.Sidebar_Featured_Title || '',
    Sidebar_Featured_Ids: Array.isArray(post.Sidebar_Featured_Ids)
      ? [...post.Sidebar_Featured_Ids]
      : [],
    Sidebar_Override: normalizePostSidebarOverride(post),
    FAQ_Items: Array.isArray(post.FAQ_Items) ? post.FAQ_Items.map((x) => ({ ...x })) : [],
    translations: post.translations ? deepClone(post.translations) : {},
  }
  postDirtyCtrl.resetBaseline(editingPost.value)
}

function autoSlugPost() {
  if (!editingPost.value.ID) {
    editingPost.value.Slug = slugifyVi(editingPost.value.Title)
  }
}

function syncBlogCat() {
  const cat = store.blogCategories.find((c) => c.ID === editingPost.value.Category_ID)
  if (cat) {
    editingPost.value.Category_Name = cat.Name
    editingPost.value.Category_Slug = cat.Slug
  }
}

const postCoverArr = computed(() =>
  editingPost.value?.Featured_Image
    ? [
        {
          url: editingPost.value.Featured_Image,
          alt: editingPost.value.Featured_Alt || '',
          focal: editingPost.value.Featured_Focal || null,
        },
      ]
    : [],
)

function onPostCoverUpdate(arr) {
  if (!editingPost.value) return
  editingPost.value.Featured_Image = arr[0]?.url || ''
  editingPost.value.Featured_Alt = arr[0]?.alt || ''
  editingPost.value.Featured_Focal = arr[0]?.focal || null
}

const postAuthorAvatarArr = computed(() =>
  editingPost.value?.Author_Avatar
    ? [{ url: editingPost.value.Author_Avatar, alt: editingPost.value.Author_Avatar_Alt || '' }]
    : [],
)

function onPostAuthorAvatarUpdate(arr) {
  if (!editingPost.value) return
  editingPost.value.Author_Avatar = arr[0]?.url || ''
  editingPost.value.Author_Avatar_Alt = arr[0]?.alt || ''
}

function addFaqRow() {
  if (!Array.isArray(editingPost.value.FAQ_Items)) editingPost.value.FAQ_Items = []
  editingPost.value.FAQ_Items.push({ q: '', a: '' })
}

async function submitPost() {
  const p = editingPost.value
  if (!p.Title.trim()) return notify('Vui lòng nhập tiêu đề bài viết', 'err')
  saving.value = true
  try {
    syncBlogCat()
    p.Slug = slugifyVi(p.Slug || p.Title)
    p.FAQ_Items = (p.FAQ_Items || []).filter((f) => f.q?.trim() && f.a?.trim())
    p.TOC_Enabled = p.TOC_Enabled !== false
    p.TOC_Max_Level = Number(p.TOC_Max_Level) || 3
    p.TOC_Default_Open = p.TOC_Default_Open !== false
    p.TOC_Title = String(p.TOC_Title || '').trim()
    p.TOC_Count_Label = String(p.TOC_Count_Label || '').trim() || 'mục'
    p.TOC_Show_Count = p.TOC_Show_Count !== false
    // Keep only non-empty custom TOC labels & hidden IDs matching current headings in Content_HTML
    const { allTocItems: currentToc } = extractTocAndInjectHeadingIds(
      sanitizeBlogHtml(p.Content_HTML || ''),
      { maxLevel: 4 },
    )
    const validIds = new Set(currentToc.map((x) => x.id))
    const cleanedTocLabels = {}
    if (p.TOC_Custom_Labels && typeof p.TOC_Custom_Labels === 'object') {
      for (const [k, v] of Object.entries(p.TOC_Custom_Labels)) {
        const cleanVal = String(v || '').trim()
        if (cleanVal && validIds.has(k)) cleanedTocLabels[k] = cleanVal
      }
    }
    p.TOC_Custom_Labels = cleanedTocLabels
    p.TOC_Hidden_Ids = Array.isArray(p.TOC_Hidden_Ids)
      ? p.TOC_Hidden_Ids.filter((id) => validIds.has(id))
      : []
    const compactOv = compactPostSidebarOverride(p.Sidebar_Override)
    p.Sidebar_Override = compactOv
    if (compactOv.featured?.mode === 'hidden') {
      p.Sidebar_Featured_Mode = 'hidden'
      p.Sidebar_Featured_Title = ''
      p.Sidebar_Featured_Ids = []
    } else if (compactOv.featured?.mode === 'custom') {
      p.Sidebar_Featured_Mode = compactOv.featured.source === 'manual' ? 'manual' : 'auto'
      p.Sidebar_Featured_Title = compactOv.featured.title || ''
      p.Sidebar_Featured_Ids =
        compactOv.featured.source === 'manual' && Array.isArray(compactOv.featured.postIds)
          ? [...compactOv.featured.postIds]
          : []
    } else {
      p.Sidebar_Featured_Mode = 'global'
      p.Sidebar_Featured_Title = ''
      p.Sidebar_Featured_Ids = []
    }
    p.SEO_Score = auditSeoPost(p).score
    await saveBlogPost(p)
    editingPost.value = null
    notify(`Đã lưu bài viết (Điểm SEO: ${p.SEO_Score}/100)!`)
  } catch (err) {
    notify('Lỗi lưu bài viết: ' + err?.message, 'err')
  } finally {
    saving.value = false
  }
}

async function removePost(post) {
  if (!confirm(`Xóa bài viết "${post.Title}"?`)) return
  await deleteBlogPost(post.ID)
  notify('Đã xóa bài viết.')
}

async function addBlogCat() {
  if (!newBlogCat.Name.trim()) return
  await saveCategory(
    'blog_categories',
    {
      Name: newBlogCat.Name.trim(),
      Slug: slugifyVi(newBlogCat.Name),
      Description: newBlogCat.Description.trim(),
      Order: store.blogCategories.length + 1,
    },
    'ID',
  )
  newBlogCat.Name = ''
  newBlogCat.Description = ''
  notify('Đã thêm chuyên mục blog.')
}

async function removeCat(nodeName, id) {
  if (!confirm('Xóa danh mục này?')) return
  await deleteCategory(nodeName, id)
  notify('Đã xóa danh mục.')
}

// ---------- LEADS ----------
async function refreshLeads() {
  try {
    await loadLeads()
  } catch {
    // ignore if rules block
  }
}

async function changeLeadStatus(id, status) {
  await updateLeadStatus(id, status)
  notify('Đã cập nhật trạng thái khách hàng.')
}

const pushingLeadId = ref('')

async function pushLeadToZalo(lead) {
  const cfg = normalizeZaloBotConfig(settingsForm.zaloBot || store.settings.zaloBot)
  const activeCount = cfg.recipients.filter((r) => r.enabled !== false && r.chatId).length
  if (!activeCount) {
    notify('Chưa có Chat ID người nhận Zalo — hãy cấu hình ở mục Bot Zalo trước nhé!', 'err')
    return
  }
  pushingLeadId.value = lead.id
  try {
    const res = await sendZaloBotTest({ config: cfg, lead })
    if (res.ok) {
      notify(`Đã đẩy yêu cầu của "${lead.name}" tới ${res.sentCount} người/nhóm Zalo!`)
    } else {
      notify(res.error || res.results?.[0]?.error || 'Không gửi được tin nhắn Zalo.', 'err')
    }
  } catch (err) {
    notify(err?.message || 'Lỗi gửi Bot Zalo.', 'err')
  } finally {
    pushingLeadId.value = ''
  }
}

async function removeLead(id) {
  if (!confirm('Xóa yêu cầu tư vấn này?')) return
  await deleteLead(id)
  notify('Đã xóa yêu cầu.')
}

// ---------- SETTINGS & CONTACT LINKS ----------
const showBrandPreview = ref(true)
const brandPreviewFocus = ref('')
const brandJumpHighlight = ref('')
const brandFormColRef = ref(null)
let brandJumpTimer = null
const brandSeoTitleLen = computed(() => String(settingsForm.seoTitle || '').trim().length)
const brandSeoDescLen = computed(() => String(settingsForm.seoDescription || '').trim().length)

function onBrandFieldInteract(e) {
  const node = e.target?.closest?.('[data-brand-focus]')
  if (!node) return
  brandPreviewFocus.value = node.getAttribute('data-brand-focus') || ''
}

function jumpToBrandField(fieldKey) {
  if (!fieldKey) return
  brandPreviewFocus.value = fieldKey
  brandJumpHighlight.value = ''
  if (brandJumpTimer) clearTimeout(brandJumpTimer)
  nextTick(() => {
    brandJumpHighlight.value = fieldKey
    const target = brandFormColRef.value?.querySelector(`[data-brand-focus="${CSS.escape(fieldKey)}"]`)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' })
      const focusEl = target.querySelector('input:not([type="file"]):not([type="hidden"]), textarea')
      if (focusEl && typeof focusEl.focus === 'function') {
        focusEl.focus({ preventScroll: true })
      }
    }
    brandJumpTimer = setTimeout(() => {
      if (brandJumpHighlight.value === fieldKey) brandJumpHighlight.value = ''
    }, 2400)
  })
}

const previewMapEmbedUrl = computed(() => resolveGoogleMapEmbedUrl(settingsForm))
const activeSocialCount = computed(
  () =>
    (settingsForm.socialLinks || []).filter(
      (x) => x && x.enabled === true && String(x.url || '').trim() !== '',
    ).length,
)

const settingsHeroArr = computed(() =>
  settingsForm.heroImage
    ? [
        {
          url: settingsForm.heroImage,
          alt: settingsForm.heroImageAlt || '',
          focal: settingsForm.heroImageFocal || null,
        },
      ]
    : [],
)

function onHeroImgUpdate(arr) {
  settingsForm.heroImage = arr[0]?.url || ''
  settingsForm.heroImageAlt = arr[0]?.alt || ''
  settingsForm.heroImageFocal = arr[0]?.focal || null
}

const settingsShareArr = computed(() =>
  settingsForm.defaultShareImage
    ? [{ url: settingsForm.defaultShareImage, alt: settingsForm.defaultShareImageAlt || '' }]
    : [],
)

function onShareImgUpdate(arr) {
  settingsForm.defaultShareImage = arr[0]?.url || ''
  settingsForm.defaultShareImageAlt = arr[0]?.alt || ''
}

function addSocialLink() {
  if (!Array.isArray(settingsForm.socialLinks)) settingsForm.socialLinks = []
  settingsForm.socialLinks.push({
    id: `soc-${Date.now().toString(36)}`,
    platform: 'facebook',
    label: 'Facebook',
    handle: '',
    url: '',
    enabled: true,
  })
}

function onPlatformChange(item) {
  const opt = SOCIAL_PLATFORM_OPTIONS.find((o) => o.value === item.platform)
  if (opt && (!item.label || SOCIAL_PLATFORM_OPTIONS.some((o) => o.label === item.label))) {
    item.label = opt.label
  }
}

function moveSocialLink(idx, delta) {
  const target = idx + delta
  if (target < 0 || target >= settingsForm.socialLinks.length) return
  const [row] = settingsForm.socialLinks.splice(idx, 1)
  settingsForm.socialLinks.splice(target, 0, row)
}

async function submitSettings() {
  saving.value = true
  try {
    const cleanedLinks = (settingsForm.socialLinks || [])
      .map((x) => ({
        id: x.id || `soc-${Math.random().toString(36).slice(2, 7)}`,
        platform: x.platform || 'other',
        label: String(x.label || '').trim() || getSocialPlatformMeta(x.platform).label,
        handle: String(x.handle || '').trim(),
        url: String(x.url || '').trim(),
        enabled: x.enabled === true,
      }))
      .filter((x) => x.url || x.handle || x.label)

    const rawPricing = settingsForm.pricingConfig || buildPricingClone(settingsForm)
    const cleanedPackages = (rawPricing.packages || []).map((p, i) => ({
      id: p.id || `pkg-${i + 1}`,
      code: p.code || String(i + 1).padStart(2, '0'),
      name: String(p.name || '').trim(),
      priceLabel: String(p.priceLabel || '').trim(),
      minRate: Number(p.minRate) || 0,
      maxRate: Number(p.maxRate) || Number(p.minRate) || 0,
      recommended: Boolean(p.recommended),
      suitableFor: String(p.suitableFor || '').trim(),
      features: Array.isArray(p.features)
        ? p.features.map((f) => String(f || '').trim()).filter(Boolean)
        : [],
      translations: p.translations ? deepClone(p.translations) : {},
    }))

    const cleanedAddons = (rawPricing.addons || []).map((a, i) => ({
      id: a.id || `addon-${i + 1}`,
      enabled: a.enabled !== false,
      rateAdd: Number(a.rateAdd) || 0,
      label: String(a.label || '').trim(),
      translations: a.translations ? deepClone(a.translations) : {},
    }))

    const cleanedPricingConfig = {
      enabled: settingsForm.pageContent?.vi?.home?.visible?.pricing !== false,
      estimatorEnabled: rawPricing.estimatorEnabled !== false,
      minArea: Number(rawPricing.minArea) > 0 ? Number(rawPricing.minArea) : 50,
      maxArea: Number(rawPricing.maxArea) > 0 ? Number(rawPricing.maxArea) : 600,
      step: Number(rawPricing.step) > 0 ? Number(rawPricing.step) : 10,
      defaultArea: Number(rawPricing.defaultArea) > 0 ? Number(rawPricing.defaultArea) : 200,
      unit: String(rawPricing.unit || 'm²').trim() || 'm²',
      currencySuffix: String(rawPricing.currencySuffix || '₫').trim() || '₫',
      packages: cleanedPackages,
      addons: cleanedAddons,
    }

    const cleanedPageContent = settingsForm.pageContent ? deepClone(settingsForm.pageContent) : {}
    const viHome = cleanedPageContent?.vi?.home

    const activeEnabledLinks = cleanedLinks.filter((x) => x.enabled && x.url)
    const zaloEntry = activeEnabledLinks.find((x) => x.platform === 'zalo')
    const fbEntry = activeEnabledLinks.find((x) => x.platform === 'facebook')
    const igEntry = activeEnabledLinks.find((x) => x.platform === 'instagram')
    const ytEntry = activeEnabledLinks.find((x) => x.platform === 'youtube')
    const payload = {
      ...settingsForm,
      faviconUrl: String(settingsForm.faviconUrl || '').trim(),
      logoUrl: String(settingsForm.logoUrl || '').trim() || DEFAULT_SITE_SETTINGS.logoUrl,
      logoLightUrl: String(settingsForm.logoLightUrl || '').trim() || DEFAULT_SITE_SETTINGS.logoLightUrl,
      logoAlt: String(settingsForm.logoAlt || '').trim() || DEFAULT_SITE_SETTINGS.logoAlt,
      themeId: settingsForm.themeId || DEFAULT_THEME_ID,
      fontPreset: settingsForm.fontPreset || DEFAULT_FONT_PRESET_ID,
      customAccent: String(settingsForm.customAccent || '').trim(),
      showFooterMap: settingsForm.showFooterMap !== false,
      heroEyebrow: viHome?.heroEyebrow || settingsForm.heroEyebrow,
      heroTitle: viHome?.heroTitle || settingsForm.heroTitle,
      heroSubtitle: viHome?.heroSubtitle || settingsForm.heroSubtitle,
      stats: Array.isArray(viHome?.stats) && viHome.stats.length ? viHome.stats : settingsForm.stats,
      mapEmbedUrl: extractEmbedSrc(settingsForm.mapEmbedUrl || ''),
      zaloUrl: zaloEntry?.url || '',
      facebookUrl: fbEntry?.url || '',
      instagramUrl: igEntry?.url || '',
      youtubeUrl: ytEntry?.url || '',
      socialLinksManaged: true,
      socialLinks: cleanedLinks,
      designPackages: cleanedPackages,
      pricingConfig: cleanedPricingConfig,
      pageContent: cleanedPageContent,
      partnersManaged: Boolean(settingsForm.partnersManaged),
      partners: normalizePartners(settingsForm.partners, Boolean(settingsForm.partnersManaged)),
      pageBanners: normalizePageBanners(settingsForm.pageBanners),
      projectDeliverablesManaged: Boolean(settingsForm.projectDeliverablesManaged),
      projectDeliverables: normalizeProjectDeliverables(
        settingsForm.projectDeliverables,
        Boolean(settingsForm.projectDeliverablesManaged),
      ),
      zaloBot: normalizeZaloBotConfig(settingsForm.zaloBot),
      blogAuthors: normalizeBlogAuthors(store.settings.blogAuthors, Boolean(store.settings.blogAuthorsManaged)),
      blogAuthorsManaged: Boolean(store.settings.blogAuthorsManaged),
    }
    await saveSettings(payload)
    syncSettingsForm(store.settings)
    notify('Đã lưu cấu hình website thành công!')
  } catch (err) {
    notify('Lỗi lưu cài đặt: ' + err?.message, 'err')
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.admin-auth-loading {
  min-height: 100vh;
  background: var(--navy-deep);
  color: var(--ink-on-dark-muted);
  display: grid;
  place-items: center;
  font-size: 0.92rem;
}

.admin-layout {
  min-height: 100vh;
  background: var(--bg-cream);
  display: flex;
  overflow-x: clip;
}

.admin-sidebar {
  width: 262px;
  flex-shrink: 0;
  background: var(--navy-deep);
  color: var(--ink-on-dark);
  border-right: 1px solid rgba(200, 157, 110, 0.22);
  display: flex;
  flex-direction: column;
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  z-index: 50;
  transform: translate3d(0, 0, 0);
  transition:
    transform 0.32s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.32s ease;
  will-change: transform;
}

.admin-layout.is-sidebar-collapsed .admin-sidebar {
  transform: translate3d(-100%, 0, 0);
  pointer-events: none;
  box-shadow: none;
}

.sidebar-brand {
  padding: 22px 20px 18px;
  border-bottom: 1px solid var(--border-dark);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  position: relative;
}

.sidebar-collapse-desktop,
.sidebar-close-btn {
  position: absolute;
  top: 16px;
  right: 14px;
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--border-dark);
  color: var(--ink-on-dark-muted);
  border-radius: 6px;
  padding: 0;
  cursor: pointer;
  transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease;
}

.sidebar-collapse-desktop:hover,
.sidebar-close-btn:hover {
  background: rgba(212, 176, 130, 0.16);
  border-color: var(--border-bronze);
  color: var(--ink-on-dark);
}

.sidebar-close-btn {
  display: none;
}

.admin-badge {
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(180, 136, 91, 0.24);
  color: var(--bronze-light);
}

.sidebar-nav {
  flex: 1;
  overflow-y: auto;
  padding: 18px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sidebar-group-lbl {
  display: block;
  padding: 0 12px 6px;
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  color: rgba(201, 194, 184, 0.58);
}

.sidebar-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 11px 13px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 7px;
  color: var(--ink-on-dark-muted);
  font-size: 0.88rem;
  font-weight: 500;
  cursor: pointer;
  text-align: left;
  transition: all 0.2s;
}

.sidebar-item:hover {
  background: rgba(245, 242, 236, 0.06);
  color: var(--ink-on-dark);
}

.sidebar-item.is-active {
  background: rgba(180, 136, 91, 0.18);
  border-color: rgba(200, 157, 110, 0.42);
  color: #fff;
  font-weight: 600;
}

.sidebar-item.is-active svg {
  color: var(--bronze-light);
}

.sidebar-item__label {
  flex: 1;
}

.sidebar-count {
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(245, 242, 236, 0.12);
  font-size: 0.72rem;
  color: var(--bronze-light);
}

.sidebar-footer {
  padding: 16px 14px 18px;
  border-top: 1px solid var(--border-dark);
  display: grid;
  gap: 8px;
}

.sidebar-logout {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 9px 12px;
  border-radius: 4px;
  border: 1px solid rgba(255, 132, 132, 0.28);
  background: transparent;
  color: #f4b7b7;
  font-size: 0.82rem;
  cursor: pointer;
  transition: background 0.2s;
}

.sidebar-logout:hover {
  background: rgba(185, 48, 48, 0.28);
  color: #fff;
}

.admin-main {
  flex: 1;
  min-width: 0;
  margin-left: 262px;
  display: flex;
  flex-direction: column;
  transition: margin-left 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

.admin-layout.is-sidebar-collapsed .admin-main {
  margin-left: 0;
}

.admin-workspace-bar {
  position: sticky;
  top: 0;
  z-index: 30;
  height: 62px;
  padding: 0 28px;
  background: rgba(251, 249, 245, 0.94);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.workspace-bar__left,
.workspace-bar__right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.sidebar-toggle-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  background: var(--bg-cream-alt);
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  color: var(--navy);
  cursor: pointer;
  transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease, transform 0.18s ease;
}

.sidebar-toggle-btn:hover {
  border-color: var(--bronze);
  color: var(--taupe);
  background: color-mix(in srgb, var(--bronze) 12%, var(--bg-surface));
}

.sidebar-toggle-btn:active {
  transform: scale(0.95);
}

.sidebar-toggle-btn--mobile {
  display: none;
}

.workspace-crumb {
  font-family: var(--font-display);
  font-size: 1.3rem;
  font-weight: 600;
  color: var(--navy);
}

.workspace-user {
  font-size: 0.8rem;
  color: var(--ink-subtle);
}

.sidebar-backdrop {
  display: none;
}

.sb-backdrop-enter-active,
.sb-backdrop-leave-active {
  transition: opacity 0.28s ease;
}

.sb-backdrop-enter-from,
.sb-backdrop-leave-to {
  opacity: 0;
}

.admin-body {
  padding: 28px 34px 64px;
  max-width: 100%;
  width: 100%;
}

.pkg-edit-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.pkg-edit-card {
  padding: 16px;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 6px;
}

.pkg-edit-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--border);
  color: var(--navy);
}

.admin-map-preview {
  width: 100%;
  height: 260px;
  border-radius: var(--radius-sm);
  overflow: hidden;
  border: 1px solid var(--border-strong);
  margin-top: 10px;
}

.admin-map-preview iframe {
  width: 100%;
  height: 100%;
  border: 0;
}

.social-edit-list {
  display: grid;
  gap: 12px;
}

.social-edit-row {
  padding: 14px;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 6px;
  display: grid;
  gap: 10px;
}

.social-row-grid {
  display: grid;
  grid-template-columns: 185px 1fr 1fr 1.3fr;
  gap: 10px;
}

.social-edit-row.is-disabled {
  opacity: 0.62;
  background: var(--bg-cream-alt);
}

.platform-select-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.platform-select-wrap select {
  flex: 1;
  min-width: 0;
}

.platform-icon-preview {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  box-shadow: 0 3px 10px rgba(17, 27, 42, 0.14);
}

.social-row-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: flex-end;
  padding-top: 8px;
  border-top: 1px solid var(--border);
}

.toggle-inline {
  margin-right: auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--navy);
}

.mini-ctrl {
  padding: 4px 10px;
  font-size: 0.76rem;
  border: 1px solid var(--border-strong);
  background: var(--bg-cream);
  border-radius: 4px;
  cursor: pointer;
}

.mini-ctrl--danger {
  color: #9f2d2d;
  border-color: rgba(159, 45, 45, 0.3);
}

@media (max-width: 960px) {
  .admin-sidebar,
  .admin-layout.is-sidebar-collapsed .admin-sidebar {
    transform: translate3d(-100%, 0, 0);
    pointer-events: none;
  }
  .admin-sidebar.is-open,
  .admin-layout.is-sidebar-collapsed .admin-sidebar.is-open {
    transform: translate3d(0, 0, 0);
    pointer-events: auto;
    box-shadow: 12px 0 40px rgba(8, 13, 21, 0.42);
  }
  .sidebar-collapse-desktop,
  .sidebar-toggle-btn--desktop {
    display: none;
  }
  .sidebar-close-btn,
  .sidebar-toggle-btn--mobile {
    display: inline-flex;
  }
  .sidebar-backdrop {
    display: block;
    position: fixed;
    inset: 0;
    z-index: 45;
    background: rgba(13, 22, 34, 0.52);
    backdrop-filter: blur(3px);
    -webkit-backdrop-filter: blur(3px);
  }
  .admin-main,
  .admin-layout.is-sidebar-collapsed .admin-main {
    margin-left: 0;
  }
  .admin-workspace-bar {
    padding: 0 16px;
  }
  .admin-body {
    padding: 20px 16px 56px;
  }
  .workspace-user {
    display: none;
  }
  .social-row-grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 580px) {
  .social-row-grid {
    grid-template-columns: 1fr;
  }
}

.admin-toast {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 90;
  padding: 13px 20px;
  border-radius: var(--radius-md);
  color: #fff;
  font-size: 0.88rem;
  box-shadow: var(--shadow-lg);
}

.admin-toast.is-ok {
  background: #1c6239;
}

.admin-toast.is-err {
  background: #9f2d2d;
}

.seed-alert {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding: 16px 20px;
  margin-bottom: 24px;
  background: #fdf6ea;
  border: 1px solid #e4c595;
  border-radius: var(--radius-md);
  font-size: 0.88rem;
}

.seed-alert strong {
  display: block;
  color: var(--navy);
}

.panel-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 22px;
}

.panel-head h1 {
  font-size: 2rem;
}

.panel-head p {
  margin: 4px 0 0;
  font-size: 0.88rem;
  color: var(--ink-muted);
}

.admin-table-wrap {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  overflow-x: auto;
}

.admin-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 680px;
  font-size: 0.88rem;
}

.admin-table th,
.admin-table td {
  padding: 14px 16px;
  text-align: left;
  border-bottom: 1px solid var(--border);
  vertical-align: middle;
}

.admin-table th {
  font-size: 0.76rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--ink-subtle);
  background: var(--bg-cream-alt);
}

.row-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.row-thumb {
  width: 64px;
  height: 46px;
  object-fit: cover;
  border-radius: 4px;
  background: var(--bg-greige);
  flex-shrink: 0;
}

.row-item strong {
  display: block;
  color: var(--navy);
}

.row-item small {
  color: var(--ink-subtle);
  font-size: 0.76rem;
}

.row-actions {
  display: inline-flex;
  gap: 8px;
}

.editor-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-md);
  padding: 26px;
}

.editor-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding-bottom: 18px;
  margin-bottom: 22px;
  border-bottom: 1px solid var(--border);
}

.editor-head h2 {
  font-size: 1.7rem;
}

.form-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.form-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.seo-box-inline {
  margin-top: 20px;
  padding: 18px;
  background: var(--bg-cream);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
}

.seo-box-inline h4 {
  font-family: var(--font-sans);
  font-size: 0.84rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--taupe);
  margin-bottom: 14px;
}

.cat-manager {
  margin-top: 28px;
  padding: 20px;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
}

.cat-manager h3 {
  font-size: 1.25rem;
  margin-bottom: 12px;
}

.cat-add-form {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}

.cat-add-form input {
  flex: 1 1 200px;
  padding: 9px 12px;
  border: 1px solid var(--border-strong);
  border-radius: 4px;
  background: var(--bg-cream);
  font-size: 0.86rem;
}

.cat-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.cat-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  background: var(--bg-cream-alt);
  border: 1px solid var(--border);
  border-radius: 999px;
  font-size: 0.82rem;
}

.cat-chip button {
  border: none;
  background: transparent;
  color: #9f2d2d;
  cursor: pointer;
  font-size: 1rem;
  line-height: 1;
}

.blog-editor-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 390px;
  gap: 26px;
  align-items: start;
}

.blog-editor-layout > * {
  min-width: 0;
  max-width: 100%;
}

.brand-settings-split {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
  align-items: start;
}

.brand-settings-split.has-preview {
  grid-template-columns: minmax(0, 1.02fr) minmax(420px, 0.98fr);
}

.brand-settings-form-col {
  min-width: 0;
}

.brand-field-box {
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  scroll-margin-top: 86px;
  transition: box-shadow 0.25s ease, background-color 0.25s ease;
}

.field.brand-field-box {
  margin-bottom: 10px;
}

.brand-upload-field {
  border-radius: var(--radius-md);
  margin-bottom: 12px;
}

@keyframes brandFieldJumpPulse {
  0% {
    box-shadow: 0 0 0 0 rgba(184, 142, 92, 0.55);
  }
  55% {
    box-shadow: 0 0 0 8px rgba(184, 142, 92, 0.2);
  }
  100% {
    box-shadow: 0 0 0 2px var(--bronze), 0 8px 22px rgba(184, 142, 92, 0.18);
  }
}

.brand-field-box.is-jump-hl {
  background: rgba(184, 142, 92, 0.11);
  box-shadow: 0 0 0 2px var(--bronze), 0 8px 22px rgba(184, 142, 92, 0.18);
  animation: brandFieldJumpPulse 0.65s ease-out;
}

.brand-field-box.is-jump-hl :deep(input),
.brand-field-box.is-jump-hl :deep(textarea) {
  border-color: var(--bronze);
}

.field-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}

.field-label-row label {
  margin-bottom: 0;
}

.char-pill {
  font-size: 0.72rem;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  white-space: nowrap;
}

.char-pill.is-ok {
  background: rgba(28, 98, 57, 0.12);
  color: #1c6239;
}

.char-pill.is-warn {
  background: rgba(200, 135, 37, 0.16);
  color: #9e6514;
}

.char-pill.is-muted {
  background: var(--bg-cream-alt);
  color: var(--ink-subtle);
}

@media (max-width: 1279px) {
  .brand-settings-split.has-preview {
    grid-template-columns: 1fr;
  }
}

.code-textarea {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.84rem !important;
  line-height: 1.6;
}

.sub-card {
  padding: 16px;
  background: var(--bg-cream);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  margin-bottom: 18px;
}

.sub-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.sub-card__head h4 {
  font-family: var(--font-sans);
  font-size: 0.84rem;
  color: var(--navy);
}

.faq-edit-row {
  display: grid;
  gap: 6px;
  padding: 12px;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 4px;
  margin-bottom: 10px;
}

.faq-edit-row input,
.faq-edit-row textarea {
  padding: 8px 10px;
  border: 1px solid var(--border);
  border-radius: 4px;
  font-size: 0.84rem;
}

.mini-remove {
  justify-self: end;
  border: none;
  background: transparent;
  color: #9f2d2d;
  font-size: 0.76rem;
  cursor: pointer;
}

.status-select {
  padding: 6px 10px;
  border: 1px solid var(--border-strong);
  border-radius: 4px;
  background: var(--bg-cream);
  font-size: 0.82rem;
}

.empty-admin {
  text-align: center;
  padding: 48px 20px;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  color: var(--ink-muted);
}

.seed-footer {
  margin-top: 28px;
  padding: 18px;
  background: var(--bg-cream-alt);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.seed-footer p {
  margin: 4px 0 0;
  font-size: 0.84rem;
  color: var(--ink-muted);
}

.unsaved-float-bar {
  position: fixed;
  right: 26px;
  bottom: 24px;
  z-index: 80;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px 10px 16px;
  background: var(--navy-deep);
  color: var(--ink-on-dark);
  border: 1px solid rgba(212, 176, 130, 0.5);
  border-radius: 999px;
  box-shadow: 0 14px 36px rgba(13, 22, 34, 0.34);
  font-size: 0.82rem;
  font-weight: 600;
}

.unsaved-float-bar span::before {
  content: '';
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--bronze-bright);
  margin-right: 8px;
  vertical-align: middle;
}

@media (max-width: 1180px) {
  .pkg-edit-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 1080px) {
  .blog-editor-layout {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .form-grid-2,
  .form-grid-3 {
    grid-template-columns: 1fr;
    gap: 0;
  }
  .editor-card {
    padding: 18px;
  }
}

.author-cell-name {
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--navy);
}

.author-pick-preview {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background: var(--bg-cream);
  border: 1px solid var(--border);
}

.author-pick-av {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--navy);
  color: var(--bronze-bright);
  display: grid;
  place-items: center;
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 700;
  flex-shrink: 0;
  border: 1.5px solid var(--border-bronze);
}

.author-pick-av img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.author-pick-meta strong {
  display: block;
  font-size: 0.92rem;
  color: var(--navy);
}

.author-pick-meta small {
  display: block;
  font-size: 0.78rem;
  color: var(--taupe);
  margin-top: 2px;
}

.author-pick-meta p {
  margin: 5px 0 0;
  font-size: 0.8rem;
  color: var(--ink-muted);
  line-height: 1.48;
}
</style>
