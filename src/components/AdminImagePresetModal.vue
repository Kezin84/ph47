<template>
  <Teleport to="body">
    <transition name="pst-fade">
      <div
        v-if="open"
        class="pst-backdrop"
        role="dialog"
        aria-modal="true"
        :aria-label="isEditing ? 'Chỉnh sửa Preset' : 'Tạo Preset mới'"
        @click.self="$emit('close')"
      >
        <div class="pst-dialog">
          <!-- Header -->
          <div class="pst-head">
            <div>
              <span class="pst-eyebrow">THƯ VIỆN PRESET QUẢN TRỊ · FIREBASE</span>
              <h3>{{ isEditing ? `Chỉnh sửa Preset: ${form.name || ''}` : 'Tạo Preset Nén ảnh & Metadata mới' }}</h3>
            </div>
            <button type="button" class="pst-close" aria-label="Đóng" @click="$emit('close')">
              <X :size="18" />
            </button>
          </div>

          <!-- Body -->
          <div class="pst-body">
            <!-- Core Identity -->
            <div class="pst-id-card">
              <div class="pst-g2">
                <div class="field" style="margin-bottom: 0">
                  <label>Tên Preset *</label>
                  <input
                    v-model="form.name"
                    type="text"
                    placeholder="VD: Ảnh Dự án WebP 1600px · PH47"
                  />
                </div>
                <div class="field" style="margin-bottom: 0">
                  <label>Ghi chú ngắn (tùy chọn)</label>
                  <input
                    v-model="form.note"
                    type="text"
                    placeholder="VD: Dùng cho ảnh công trình đăng website & Blog"
                  />
                </div>
              </div>

              <label class="pst-default-check">
                <input v-model="form.isDefault" type="checkbox" />
                <span class="pst-lbl-inline">
                  <strong>Đặt làm Preset mặc định</strong> — tự động áp dụng ngay khi thả ảnh / PDF mới vào trang Nén hình trong Admin.
                  <HelpTip v-bind="FORGE_HELP.presetDefault" />
                </span>
              </label>
            </div>

            <!-- Modal Sub-Tabs -->
            <div class="pst-tabs" role="tablist">
              <button
                type="button"
                class="pst-tab"
                :class="{ 'is-on': modalTab === 'compress' }"
                @click="modalTab = 'compress'"
              >
                <SlidersHorizontal :size="14" />
                <span>Nén, Resize &amp; SEO</span>
              </button>
              <button
                type="button"
                class="pst-tab"
                :class="{ 'is-on': modalTab === 'watermark' }"
                @click="modalTab = 'watermark'"
              >
                <Stamp :size="14" />
                <span>Logo / Watermark</span>
              </button>
              <button
                type="button"
                class="pst-tab"
                :class="{ 'is-on': modalTab === 'meta' }"
                @click="modalTab = 'meta'"
              >
                <Tag :size="14" />
                <span>Metadata XMP</span>
              </button>
              <button
                type="button"
                class="pst-tab"
                :class="{ 'is-on': modalTab === 'gps' }"
                @click="modalTab = 'gps'"
              >
                <MapPin :size="14" />
                <span>GPS</span>
              </button>
            </div>

            <!-- TAB 1: COMPRESS + RESIZE + PDF + SEO RENAME -->
            <div v-show="modalTab === 'compress'" class="pst-pane">
              <label class="pst-section-toggle">
                <input v-model="form.applyCompress" type="checkbox" />
                <span class="pst-lbl">
                  <strong>Áp dụng cấu hình Nén &amp; Resize</strong> khi chọn Preset này
                  <HelpTip v-bind="FORGE_HELP.presetApplyCompress" />
                </span>
              </label>

              <div class="pst-subbox" :class="{ 'is-muted': !form.applyCompress }">
                <div class="pst-subhd">Cấu hình cho Ảnh</div>
                <div class="pst-g2">
                  <div class="field">
                    <label class="pst-lbl">
                      <span>Định dạng xuất</span>
                      <HelpTip v-bind="FORGE_HELP.imageFormat" />
                    </label>
                    <ArchSelect
                      v-model="form.format"
                      :options="IMAGE_FORMAT_OPTIONS"
                      :disabled="!form.applyCompress"
                      aria-label="Định dạng xuất"
                    />
                  </div>
                  <div class="field">
                    <label class="pst-lbl">
                      <span>Chất lượng ({{ form.format === 'png' ? 'PNG Lossless' : `${form.quality}%` }})</span>
                      <HelpTip v-bind="FORGE_HELP.imageQuality" />
                    </label>
                    <div class="pst-slrow">
                      <input
                        v-model.number="form.quality"
                        type="range"
                        min="1"
                        max="100"
                        :disabled="!form.applyCompress || form.format === 'png'"
                      />
                      <span class="pst-slval">{{ form.format === 'png' ? '100%' : `${form.quality}%` }}</span>
                    </div>
                  </div>
                </div>

                <div class="pst-g2">
                  <div class="field">
                    <label class="pst-lbl">
                      <span>Chế độ Resize</span>
                      <HelpTip v-bind="FORGE_HELP.resizeMode" />
                    </label>
                    <ArchSelect
                      v-model="form.resizeMode"
                      :options="RESIZE_MODE_OPTIONS"
                      :disabled="!form.applyCompress"
                      aria-label="Chế độ resize"
                    />
                  </div>

                  <div v-if="form.resizeMode === 'maxw'" class="field">
                    <label>Chiều rộng tối đa (px)</label>
                    <input v-model.number="form.maxW" type="number" min="1" :disabled="!form.applyCompress" />
                  </div>
                  <div v-else-if="form.resizeMode === 'maxh'" class="field">
                    <label>Chiều cao tối đa (px)</label>
                    <input v-model.number="form.maxH" type="number" min="1" :disabled="!form.applyCompress" />
                  </div>
                  <div v-else-if="form.resizeMode === 'percent'" class="field">
                    <label>Thu phóng còn ({{ form.pct }}%)</label>
                    <div class="pst-slrow">
                      <input
                        v-model.number="form.pct"
                        type="range"
                        min="5"
                        max="200"
                        :disabled="!form.applyCompress"
                      />
                      <span class="pst-slval">{{ form.pct }}%</span>
                    </div>
                  </div>
                  <div v-else-if="form.resizeMode === 'custom'" class="field">
                    <label>Kích thước W × H (px)</label>
                    <div class="pst-wh-row">
                      <input v-model.number="form.rW" type="number" min="1" placeholder="1920" :disabled="!form.applyCompress" />
                      <span>×</span>
                      <input v-model.number="form.rH" type="number" min="1" placeholder="1080" :disabled="!form.applyCompress" />
                      <button
                        type="button"
                        class="pst-swap-btn"
                        title="Đảo ngang ↔ dọc"
                        :disabled="!form.applyCompress"
                        @click="swapModalDims"
                      >
                        ⇄
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Quick Ratio & Dimension Presets inside Admin Preset Modal -->
                <div
                  v-if="form.resizeMode === 'none' || form.resizeMode === 'custom'"
                  class="pst-ratio-box"
                >
                  <div class="pst-ratio-hd pst-lbl">
                    <span>Chọn nhanh tỉ lệ &amp; kích thước mẫu</span>
                    <HelpTip v-bind="FORGE_HELP.resizePresets" />
                  </div>
                  <div class="pst-ratio-chips">
                    <button
                      v-for="rp in RESIZE_RATIO_PRESETS"
                      :key="rp.id"
                      type="button"
                      class="pst-ratio-chip"
                      :class="{ 'is-on': form.resizeMode === 'custom' && form.rW === rp.w && form.rH === rp.h }"
                      :disabled="!form.applyCompress"
                      :title="rp.label"
                      @click="applyModalRatio(rp)"
                    >
                      <strong>{{ rp.ratio }}</strong>
                      <span>{{ rp.w }}×{{ rp.h }}</span>
                    </button>
                  </div>
                </div>

                <div v-if="form.resizeMode === 'custom'" class="field" style="margin-top: 10px">
                  <label class="pst-lbl">
                    <span>Kiểu khớp khung khi đổi tỉ lệ</span>
                    <HelpTip v-bind="FORGE_HELP.fitMode" />
                  </label>
                  <ArchSelect
                    v-model="form.fitMode"
                    :options="FIT_MODE_OPTIONS"
                    :disabled="!form.applyCompress"
                    aria-label="Kiểu khớp khung"
                  />
                </div>

                <div class="pst-subhd" style="margin-top: 8px">Cấu hình cho PDF</div>
                <div class="pst-g2">
                  <div class="field" style="margin-bottom: 0">
                    <label class="pst-lbl">
                      <span>Độ phân giải PDF (DPI)</span>
                      <HelpTip v-bind="FORGE_HELP.pdfDpi" />
                    </label>
                    <ArchSelect
                      v-model="form.pdfDpi"
                      :options="PDF_DPI_OPTIONS"
                      :disabled="!form.applyCompress"
                      aria-label="PDF DPI"
                    />
                  </div>
                  <div class="field" style="margin-bottom: 0">
                    <label class="pst-lbl">
                      <span>Chất lượng JPEG mỗi trang ({{ form.pdfQ }}%)</span>
                      <HelpTip v-bind="FORGE_HELP.pdfQuality" />
                    </label>
                    <div class="pst-slrow">
                      <input
                        v-model.number="form.pdfQ"
                        type="range"
                        min="10"
                        max="100"
                        :disabled="!form.applyCompress"
                      />
                      <span class="pst-slval">{{ form.pdfQ }}%</span>
                    </div>
                  </div>
                </div>

                <label class="pst-inline-chk" style="margin-top: 12px">
                  <input v-model="form.stripMetadata" type="checkbox" :disabled="!form.applyCompress" />
                  <span>Bật chế độ Ảnh/PDF sạch (xóa toàn bộ EXIF · XMP · C2PA · GPS khi xuất)</span>
                  <HelpTip v-bind="FORGE_HELP.stripMetadata" />
                </label>
              </div>

              <!-- SEO Rename Config -->
              <label class="pst-section-toggle" style="margin-top: 16px">
                <input v-model="form.applySeo" type="checkbox" />
                <span class="pst-lbl">
                  <strong>Áp dụng cấu hình Đổi tên file SEO</strong> khi chọn Preset này
                  <HelpTip v-bind="FORGE_HELP.presetApplySeo" />
                </span>
              </label>

              <div class="pst-subbox" :class="{ 'is-muted': !form.applySeo }">
                <label class="pst-inline-chk" style="margin-bottom: 10px">
                  <input v-model="form.seoEnabled" type="checkbox" :disabled="!form.applySeo" />
                  <span>Tự động bật chuẩn hóa tên file SEO (không dấu, nối gạch ngang)</span>
                  <HelpTip v-bind="FORGE_HELP.seoRename" />
                </label>
                <div class="pst-g2">
                  <div class="field" style="margin-bottom: 0">
                    <label class="pst-lbl">
                      <span>Tiền tố SEO (Prefix)</span>
                      <HelpTip v-bind="FORGE_HELP.seoPrefix" />
                    </label>
                    <input
                      v-model="form.seoPrefix"
                      type="text"
                      placeholder="VD: ph47-biet-thu"
                      :disabled="!form.applySeo"
                    />
                  </div>
                  <div class="field" style="margin-bottom: 0">
                    <label class="pst-lbl">
                      <span>Hậu tố SEO (Suffix)</span>
                      <HelpTip v-bind="FORGE_HELP.seoSuffix" />
                    </label>
                    <input
                      v-model="form.seoSuffix"
                      type="text"
                      placeholder="VD: ph47design"
                      :disabled="!form.applySeo"
                    />
                  </div>
                </div>
                <label class="pst-inline-chk" style="margin-top: 10px">
                  <input v-model="form.seoKeepOriginal" type="checkbox" :disabled="!form.applySeo" />
                  <span>Giữ tên file gốc sau tiền tố thay vì đánh số 01, 02</span>
                  <HelpTip v-bind="FORGE_HELP.seoKeepOriginal" />
                </label>
              </div>
            </div>

            <!-- TAB 1B: BRAND LOGO / TEXT WATERMARK -->
            <div v-show="modalTab === 'watermark'" class="pst-pane">
              <label class="pst-section-toggle">
                <input v-model="form.applyWatermark" type="checkbox" />
                <span class="pst-lbl">
                  <strong>Áp dụng Đóng dấu Logo / Watermark</strong> khi chọn Preset này
                  <HelpTip v-bind="FORGE_HELP.presetApplyWatermark" />
                </span>
              </label>

              <div class="pst-subbox" :class="{ 'is-muted': !form.applyWatermark }">
                <div class="field">
                  <label class="pst-lbl">
                    <span>Chế độ Đóng dấu</span>
                    <HelpTip v-bind="FORGE_HELP.wmMode" />
                  </label>
                  <ArchSelect
                    v-model="form.wmMode"
                    :options="WM_MODE_OPTIONS"
                    :disabled="!form.applyWatermark"
                    aria-label="Chế độ Watermark"
                  />
                </div>

                <template v-if="form.wmMode !== 'none'">
                  <div v-if="form.wmMode === 'logo' || form.wmMode === 'tile'" class="field">
                    <label class="pst-lbl">
                      <span>File Logo thương hiệu (PNG / WebP / SVG trong suốt)</span>
                      <HelpTip v-bind="FORGE_HELP.wmLogo" />
                    </label>
                    <div class="pst-wm-logo-row">
                      <input
                        ref="modalLogoInputRef"
                        type="file"
                        style="display: none"
                        accept="image/png,image/webp,image/svg+xml,image/*"
                        @change="onModalLogoPick"
                      />
                      <div v-if="form.wmLogoDataUrl" class="pst-wm-preview">
                        <img
                          :src="form.wmLogoDataUrl"
                          alt="Logo"
                          :style="{ borderRadius: (form.wmRadius || 0) >= 50 ? '999px' : `${form.wmRadius || 0}%` }"
                        />
                      </div>
                      <button
                        type="button"
                        class="btn btn--outline btn--sm"
                        :disabled="!form.applyWatermark"
                        @click="modalLogoInputRef?.click()"
                      >
                        <UploadCloud :size="14" /> {{ form.wmLogoDataUrl ? 'Đổi Logo' : 'Tải lên Logo PNG / SVG' }}
                      </button>
                      <button
                        v-if="form.wmLogoDataUrl"
                        type="button"
                        class="btn btn--outline btn--sm"
                        :disabled="!form.applyWatermark"
                        @click="form.wmLogoDataUrl = ''"
                      >
                        Xóa logo
                      </button>
                    </div>
                  </div>

                  <div v-if="form.wmMode === 'text' || form.wmMode === 'tile'" class="pst-g2">
                    <div class="field">
                      <label class="pst-lbl">
                        <span>Nội dung chữ bản quyền</span>
                        <HelpTip v-bind="FORGE_HELP.wmText" />
                      </label>
                      <input
                        v-model="form.wmText"
                        type="text"
                        placeholder="© PH47 DESIGN · ph47design.com"
                        :disabled="!form.applyWatermark"
                      />
                    </div>
                    <div class="field">
                      <label>Màu chữ</label>
                      <ArchSelect
                        v-model="form.wmTextColor"
                        :options="WM_COLOR_OPTIONS"
                        :disabled="!form.applyWatermark"
                        aria-label="Màu chữ Watermark"
                      />
                    </div>
                  </div>

                  <div class="field" style="margin-bottom: 12px">
                    <label class="pst-lbl">
                      <span>Kéo thả trực tiếp Logo / Chữ vào vị trí mặc định</span>
                      <HelpTip v-bind="FORGE_HELP.wmPosition" />
                    </label>
                    <WatermarkDragStage :settings="form" :disabled="!form.applyWatermark" />
                  </div>

                  <div class="pst-g2">
                    <div class="field" style="margin-bottom: 0">
                      <label class="pst-lbl">
                        <span>Kích thước ({{ form.wmScale }}%)</span>
                        <HelpTip v-bind="FORGE_HELP.wmScale" />
                      </label>
                      <div class="pst-slrow">
                        <input v-model.number="form.wmScale" type="range" min="5" max="50" :disabled="!form.applyWatermark" />
                        <span class="pst-slval">{{ form.wmScale }}%</span>
                      </div>
                    </div>
                    <div class="field" style="margin-bottom: 0">
                      <label class="pst-lbl">
                        <span>Độ rõ / Opacity ({{ form.wmOpacity }}%)</span>
                        <HelpTip v-bind="FORGE_HELP.wmOpacity" />
                      </label>
                      <div class="pst-slrow">
                        <input v-model.number="form.wmOpacity" type="range" min="10" max="100" :disabled="!form.applyWatermark" />
                        <span class="pst-slval">{{ form.wmOpacity }}%</span>
                      </div>
                    </div>
                  </div>

                  <div
                    v-if="(form.wmMode === 'logo' || form.wmMode === 'tile') && form.wmLogoDataUrl"
                    class="field"
                    style="margin: 12px 0 0; padding-top: 12px; border-top: 1px solid var(--border)"
                  >
                    <div class="pst-wm-rad-head">
                      <label class="pst-lbl" style="margin: 0">
                        <span>Bo tròn ảnh Logo ({{ form.wmRadius || 0 }}%)</span>
                        <HelpTip v-bind="FORGE_HELP.wmRadius" />
                      </label>
                      <div class="pst-ratio-chips">
                        <button
                          v-for="rp in WM_RADIUS_PRESETS"
                          :key="rp.val"
                          type="button"
                          class="pst-ratio-chip"
                          :class="{ 'is-on': (form.wmRadius || 0) === rp.val }"
                          :disabled="!form.applyWatermark"
                          @click="form.wmRadius = rp.val"
                        >
                          {{ rp.label }}
                        </button>
                      </div>
                    </div>
                    <div class="pst-slrow">
                      <input v-model.number="form.wmRadius" type="range" min="0" max="50" :disabled="!form.applyWatermark" />
                      <span class="pst-slval">{{ form.wmRadius || 0 }}%</span>
                    </div>
                  </div>
                </template>
              </div>
            </div>

            <!-- TAB 2: METADATA XMP 16 FIELDS -->
            <div v-show="modalTab === 'meta'" class="pst-pane">
              <label class="pst-section-toggle">
                <input v-model="form.applyMetadata" type="checkbox" />
                <span class="pst-lbl">
                  <strong>Áp dụng Metadata XMP &amp; GPS</strong> khi chọn Preset này
                  <HelpTip v-bind="FORGE_HELP.presetApplyMetadata" />
                </span>
              </label>

              <div class="pst-subbox" :class="{ 'is-muted': !form.applyMetadata }">
                <div class="pst-subhd">Thông tin cơ bản</div>
                <div class="pst-g2">
                  <div class="field pst-s2">
                    <label class="pst-lbl">
                      <span>Tiêu đề tài liệu (Document Title — để trống nếu giữ riêng từng ảnh)</span>
                      <HelpTip v-bind="FORGE_HELP.mTitle" />
                    </label>
                    <input v-model="form.mTitle" type="text" placeholder="VD: Biệt thự Quiet Luxury PH47" />
                  </div>
                  <div class="field">
                    <label class="pst-lbl">
                      <span>Tác giả (Author / Creator)</span>
                      <HelpTip v-bind="FORGE_HELP.mAuthor" />
                    </label>
                    <input v-model="form.mAuthor" type="text" placeholder="PH47 DESIGN" />
                  </div>
                  <div class="field">
                    <label class="pst-lbl">
                      <span>Chức danh tác giả (Author Title)</span>
                      <HelpTip v-bind="FORGE_HELP.mAuthorTitle" />
                    </label>
                    <input v-model="form.mAuthorTitle" type="text" placeholder="Architecture & Interior Studio" />
                  </div>
                  <div class="field pst-s2">
                    <label class="pst-lbl">
                      <span>Mô tả (Description / Caption)</span>
                      <HelpTip v-bind="FORGE_HELP.mDesc" />
                    </label>
                    <textarea v-model="form.mDesc" rows="2" placeholder="Mô tả nội dung..."></textarea>
                  </div>
                  <div class="field">
                    <label class="pst-lbl">
                      <span>Đánh giá (Rating)</span>
                      <HelpTip v-bind="FORGE_HELP.rating" />
                    </label>
                    <div class="pst-stars">
                      <button
                        v-for="v in 5"
                        :key="v"
                        type="button"
                        class="pst-star"
                        :class="{ 'is-on': v <= form.rating }"
                        @click="form.rating = form.rating === v ? 0 : v"
                      >
                        ★
                      </button>
                      <span class="pst-star-txt">{{ form.rating ? `${form.rating}/5 sao` : 'Không đặt' }}</span>
                    </div>
                  </div>
                  <div class="field">
                    <label class="pst-lbl">
                      <span>Người viết mô tả (Description Writer)</span>
                      <HelpTip v-bind="FORGE_HELP.mDescWriter" />
                    </label>
                    <input v-model="form.mDescWriter" type="text" placeholder="Ban biên tập PH47" />
                  </div>
                  <div class="field pst-s2">
                    <label class="pst-lbl">
                      <span>Từ khóa (Keywords — phân cách bằng dấu ; hoặc ,)</span>
                      <HelpTip v-bind="FORGE_HELP.mKeywords" />
                    </label>
                    <textarea v-model="form.mKeywords" rows="2" placeholder="tư vấn thiết kế kiến trúc; thiết kế nhà ở Phú Yên Đắk Lắk; nội thất ph47 design"></textarea>
                  </div>
                </div>

                <div class="pst-subhd" style="margin-top: 8px">Bản quyền</div>
                <div class="pst-g2">
                  <div class="field">
                    <label class="pst-lbl">
                      <span>Trạng thái bản quyền</span>
                      <HelpTip v-bind="FORGE_HELP.mCopyrightStatus" />
                    </label>
                    <ArchSelect v-model="form.mCopyrightStatus" :options="COPYRIGHT_OPTIONS" aria-label="Bản quyền" />
                  </div>
                  <div class="field">
                    <label class="pst-lbl">
                      <span>Ngày tạo (để trống = tự lấy ngày hôm nay)</span>
                      <HelpTip v-bind="FORGE_HELP.mDate" />
                    </label>
                    <input v-model="form.mDate" type="date" />
                  </div>
                  <div class="field pst-s2">
                    <label class="pst-lbl">
                      <span>Thông báo bản quyền (Copyright Notice)</span>
                      <HelpTip v-bind="FORGE_HELP.mCopyright" />
                    </label>
                    <textarea v-model="form.mCopyright" rows="2" placeholder="© 2026 PH47 DESIGN. All rights reserved."></textarea>
                  </div>
                  <div class="field pst-s2">
                    <label class="pst-lbl">
                      <span>URL thông tin bản quyền (Copyright Info URL)</span>
                      <HelpTip v-bind="FORGE_HELP.mCopyrightURL" />
                    </label>
                    <input v-model="form.mCopyrightURL" type="url" placeholder="https://ph47design.com" />
                  </div>
                </div>

                <div class="pst-subhd" style="margin-top: 8px">Thông tin khác</div>
                <div class="pst-g2">
                  <div class="field">
                    <label class="pst-lbl">
                      <span>Nguồn cấp (Credit)</span>
                      <HelpTip v-bind="FORGE_HELP.mCredit" />
                    </label>
                    <input v-model="form.mCredit" type="text" placeholder="PH47 DESIGN" />
                  </div>
                  <div class="field">
                    <label class="pst-lbl">
                      <span>Nguồn ảnh (Source)</span>
                      <HelpTip v-bind="FORGE_HELP.mSource" />
                    </label>
                    <input v-model="form.mSource" type="text" placeholder="PH47 Studio" />
                  </div>
                  <div class="field">
                    <label class="pst-lbl">
                      <span>Thành phố (City)</span>
                      <HelpTip v-bind="FORGE_HELP.mCity" />
                    </label>
                    <input v-model="form.mCity" type="text" placeholder="Hồ Chí Minh" />
                  </div>
                  <div class="field">
                    <label class="pst-lbl">
                      <span>Quốc gia (Country)</span>
                      <HelpTip v-bind="FORGE_HELP.mCountry" />
                    </label>
                    <input v-model="form.mCountry" type="text" placeholder="Việt Nam" />
                  </div>
                  <div class="field pst-s2" style="margin-bottom: 0">
                    <label class="pst-lbl">
                      <span>Mã công việc (Job Identifier)</span>
                      <HelpTip v-bind="FORGE_HELP.mJob" />
                    </label>
                    <input v-model="form.mJob" type="text" placeholder="Mã dự án / chiến dịch..." />
                  </div>
                </div>
              </div>
            </div>

            <!-- TAB 3: GPS GEOTAG -->
            <div v-show="modalTab === 'gps'" class="pst-pane">
              <div class="pst-subbox">
                <div class="pst-gps-top">
                  <div class="pst-subhd pst-lbl" style="margin: 0; border: none; padding: 0">
                    <span>Tọa độ GPS cố định cho Preset</span>
                    <HelpTip v-bind="FORGE_HELP.gpsSection" />
                  </div>
                  <div style="display: flex; gap: 8px">
                    <button type="button" class="btn btn--outline btn--sm" :disabled="locating" @click="pickCurrentLocation">
                      <MapPin :size="13" /> {{ locating ? 'Đang lấy…' : 'Vị trí hiện tại' }}
                    </button>
                    <button
                      v-if="form.gpsLat || form.gpsLng"
                      type="button"
                      class="btn btn--outline btn--sm"
                      @click="form.gpsLat = ''; form.gpsLng = ''; gpsPaste = ''"
                    >
                      Xóa GPS
                    </button>
                  </div>
                </div>

                <div class="field" style="margin-top: 12px">
                  <label class="pst-lbl">
                    <span>Dán nhanh từ Google Maps</span>
                    <HelpTip v-bind="FORGE_HELP.gpsPaste" />
                  </label>
                  <input
                    v-model="gpsPaste"
                    type="text"
                    placeholder="VD: 10.776889, 106.700806"
                    @input="onGpsPaste"
                  />
                </div>

                <div class="pst-g2">
                  <div class="field" style="margin-bottom: 0">
                    <label class="pst-lbl">
                      <span>Vĩ độ (Latitude)</span>
                      <HelpTip v-bind="FORGE_HELP.gpsLat" />
                    </label>
                    <input v-model="form.gpsLat" type="text" inputmode="decimal" placeholder="10.776889" />
                  </div>
                  <div class="field" style="margin-bottom: 0">
                    <label class="pst-lbl">
                      <span>Kinh độ (Longitude)</span>
                      <HelpTip v-bind="FORGE_HELP.gpsLng" />
                    </label>
                    <input v-model="form.gpsLng" type="text" inputmode="decimal" placeholder="106.700806" />
                  </div>
                </div>
              </div>
            </div>

            <p v-if="errText" class="pst-err">{{ errText }}</p>
          </div>

          <!-- Footer -->
          <div class="pst-foot">
            <button type="button" class="btn btn--outline btn--sm" :disabled="saving" @click="$emit('close')">
              Hủy
            </button>
            <button type="button" class="btn btn--primary btn--sm" :disabled="saving" @click="onSubmit">
              <Save :size="14" />
              <span>{{ saving ? 'Đang lưu lên Firebase…' : isEditing ? 'Cập nhật Preset' : 'Lưu Preset mới' }}</span>
            </button>
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { MapPin, Save, SlidersHorizontal, Stamp, Tag, UploadCloud, X } from 'lucide-vue-next'
import ArchSelect from './ArchSelect.vue'
import HelpTip from './HelpTip.vue'
import WatermarkDragStage from './WatermarkDragStage.vue'
import { FORGE_HELP } from '../utils/imageForgeHelp.js'
import { createEmptyImagePreset, normalizeImagePreset } from '../services/cmsService.js'
import {
  RESIZE_RATIO_PRESETS,
  compressLogoToDataUrl,
  parseGpsCoordinatePair,
} from '../utils/imageForgeEngine.js'

const IMAGE_FORMAT_OPTIONS = [
  { value: 'jpeg', label: 'JPEG (.jpg) — XMP + EXIF GPS' },
  { value: 'webp', label: 'WebP (.webp) — Nhẹ nhất · XMP VP8X' },
  { value: 'png', label: 'PNG (.png) — Lossless · XMP iTXt' },
]

const RESIZE_MODE_OPTIONS = [
  { value: 'none', label: 'Giữ nguyên kích thước gốc' },
  { value: 'custom', label: 'Nhập kích thước tùy chỉnh (px)' },
  { value: 'percent', label: 'Thu phóng theo phần trăm (%)' },
  { value: 'maxw', label: 'Giới hạn chiều rộng tối đa (px)' },
  { value: 'maxh', label: 'Giới hạn chiều cao tối đa (px)' },
]

const FIT_MODE_OPTIONS = [
  { value: 'cover', label: 'Cắt giữa không méo (Cover — khuyên dùng)' },
  { value: 'contain', label: 'Giữ đủ toàn bộ ảnh (Contain — thêm viền)' },
  { value: 'stretch', label: 'Kéo giãn đúng W×H (Stretch)' },
]

const PDF_DPI_OPTIONS = [
  { value: 72, label: '72 DPI — nhỏ nhất' },
  { value: 100, label: '100 DPI — xem màn hình tốt' },
  { value: 120, label: '120 DPI — cân bằng (khuyên dùng)' },
  { value: 150, label: '150 DPI — khá nét, in văn phòng' },
  { value: 200, label: '200 DPI — nét cao' },
  { value: 300, label: '300 DPI — chất lượng in ấn' },
]

const COPYRIGHT_OPTIONS = [
  { value: 'Unknown', label: 'Unknown (Chưa xác định)' },
  { value: 'Copyrighted', label: 'Copyrighted (Có bản quyền)' },
  { value: 'Public Domain', label: 'Public Domain (Phạm vi công cộng)' },
]

const WM_MODE_OPTIONS = [
  { value: 'none', label: 'Tắt — Không đóng dấu' },
  { value: 'logo', label: 'Logo ảnh (PNG / WebP / SVG trong suốt)' },
  { value: 'text', label: 'Chữ bản quyền (Text có bóng đổ nhẹ)' },
  { value: 'tile', label: 'Lặp chéo toàn ảnh (Tile — chống sao chép)' },
]

const WM_COLOR_OPTIONS = [
  { value: '#ffffff', label: 'Trắng (#FFFFFF)' },
  { value: '#e5c99f', label: 'Vàng đồng Champagne (#E5C99F)' },
  { value: '#111827', label: 'Đen (#111827)' },
]

const WM_RADIUS_PRESETS = [
  { val: 0, label: 'Vuông 0%' },
  { val: 15, label: 'Bo nhẹ 15%' },
  { val: 28, label: 'Bo góc 28%' },
  { val: 50, label: 'Tròn 50%' },
]

const props = defineProps({
  open: { type: Boolean, default: false },
  preset: { type: Object, default: null },
  saving: { type: Boolean, default: false },
})

const emit = defineEmits(['close', 'save'])

const form = reactive(createEmptyImagePreset())
const modalLogoInputRef = ref(null)
const modalTab = ref('compress')
const gpsPaste = ref('')
const errText = ref('')
const locating = ref(false)

const isEditing = computed(() => Boolean(form.id))

watch(
  () => [props.open, props.preset],
  ([isOpen]) => {
    if (!isOpen) return
    const next = props.preset ? normalizeImagePreset(props.preset) : createEmptyImagePreset()
    Object.assign(form, next)
    modalTab.value = 'compress'
    gpsPaste.value = form.gpsLat && form.gpsLng ? `${form.gpsLat}, ${form.gpsLng}` : ''
    errText.value = ''
  },
  { immediate: true },
)

function onGpsPaste() {
  const parsed = parseGpsCoordinatePair(gpsPaste.value)
  if (!parsed) return
  form.gpsLat = String(parsed.lat)
  form.gpsLng = String(parsed.lng)
}

function applyModalRatio(rp) {
  form.resizeMode = 'custom'
  form.rW = rp.w
  form.rH = rp.h
  form.lockAspect = false
  if (!form.fitMode) form.fitMode = 'cover'
}

function swapModalDims() {
  const prevW = form.rW || 1920
  const prevH = form.rH || 1080
  form.rW = prevH
  form.rH = prevW
  form.lockAspect = false
}

async function onModalLogoPick(ev) {
  const file = ev.target?.files?.[0]
  if (ev.target) ev.target.value = ''
  if (!file) return
  try {
    form.wmLogoDataUrl = await compressLogoToDataUrl(file, 600)
    form.applyWatermark = true
    if (form.wmMode === 'none') form.wmMode = 'logo'
    errText.value = ''
  } catch (err) {
    errText.value = err?.message || 'Không thể đọc file logo.'
  }
}

function pickCurrentLocation() {
  if (!navigator?.geolocation) {
    errText.value = 'Trình duyệt không hỗ trợ lấy tọa độ tự động.'
    return
  }
  locating.value = true
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      locating.value = false
      form.gpsLat = String(Number(pos.coords.latitude.toFixed(6)))
      form.gpsLng = String(Number(pos.coords.longitude.toFixed(6)))
      gpsPaste.value = `${form.gpsLat}, ${form.gpsLng}`
      errText.value = ''
    },
    () => {
      locating.value = false
      errText.value = 'Không thể lấy vị trí (vui lòng cấp quyền định vị cho trình duyệt).'
    },
    { enableHighAccuracy: true, timeout: 8000 },
  )
}

function onSubmit() {
  errText.value = ''
  if (!String(form.name || '').trim()) {
    errText.value = 'Vui lòng nhập tên Preset trước khi lưu.'
    return
  }
  emit('save', normalizeImagePreset({ ...form }))
}

function onKeydown(e) {
  if (props.open && e.key === 'Escape' && !props.saving) emit('close')
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<style scoped>
.pst-backdrop {
  position: fixed;
  inset: 0;
  z-index: 150;
  background: rgba(10, 16, 26, 0.72);
  backdrop-filter: blur(8px);
  display: grid;
  place-items: center;
  padding: 20px;
}

.pst-dialog {
  width: min(820px, 100%);
  max-height: calc(100vh - 40px);
  display: flex;
  flex-direction: column;
  background: var(--bg-surface, #faf7f2);
  color: var(--ink, #1b2027);
  border: 1px solid var(--border-bronze);
  border-radius: var(--radius-lg, 18px);
  box-shadow: 0 28px 80px rgba(0, 0, 0, 0.38);
  overflow: hidden;
}

.pst-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 24px;
  background: var(--band-deep, #0d1622);
  color: var(--ink-on-dark, #f4f0e8);
  border-bottom: 1px solid var(--border-bronze);
}

.pst-eyebrow {
  display: block;
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  color: var(--bronze-light);
  margin-bottom: 3px;
}

.pst-head h3 {
  margin: 0;
  font-size: 1.15rem;
  color: var(--ink-on-dark);
}

.pst-close {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid rgba(212, 176, 130, 0.35);
  background: rgba(255, 255, 255, 0.06);
  color: var(--ink-on-dark);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.pst-close:hover {
  background: rgba(212, 176, 130, 0.2);
}

.pst-body {
  padding: 20px 24px;
  overflow-y: auto;
  flex: 1 1 auto;
}

.pst-id-card {
  padding: 16px;
  border-radius: var(--radius-md);
  background: var(--bg-cream, #f4f0e8);
  border: 1px solid var(--border);
  margin-bottom: 18px;
}

.pst-default-check {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  margin-top: 12px;
  font-size: 0.82rem;
  color: var(--ink-muted);
  cursor: pointer;
}

.pst-default-check input {
  width: auto;
  margin-top: 3px;
  accent-color: var(--bronze);
}

.pst-tabs {
  display: flex;
  gap: 6px;
  border-bottom: 1.5px solid var(--border);
  margin-bottom: 16px;
  overflow-x: auto;
}

.pst-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 15px;
  border: none;
  border-bottom: 2.5px solid transparent;
  margin-bottom: -1.5px;
  background: transparent;
  color: var(--ink-subtle);
  font-size: 0.82rem;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
}

.pst-tab.is-on {
  color: var(--taupe);
  border-bottom-color: var(--bronze);
}

.pst-section-toggle {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 10px;
  font-size: 0.84rem;
  color: var(--navy);
  cursor: pointer;
}

.pst-section-toggle input {
  width: auto;
  accent-color: var(--bronze);
}

.pst-subbox {
  padding: 16px;
  border-radius: var(--radius-sm);
  background: var(--bg-cream, #f4f0e8);
  border: 1px solid var(--border);
  transition: opacity 0.2s;
}

.pst-subbox.is-muted {
  opacity: 0.55;
}

.pst-subhd {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--taupe);
  padding-bottom: 6px;
  margin-bottom: 12px;
  border-bottom: 1px solid var(--border);
}

.pst-g2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.pst-s2 {
  grid-column: 1 / -1;
}

.pst-slrow {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
}

.pst-slrow input[type='range'] {
  flex: 1;
  accent-color: var(--bronze);
}

.pst-slval {
  min-width: 44px;
  text-align: right;
  font-size: 0.86rem;
  font-weight: 700;
  color: var(--taupe);
}

.pst-wh-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pst-wh-row input {
  flex: 1;
}

.pst-swap-btn {
  height: 44px;
  padding: 0 11px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  color: var(--navy);
  font-weight: 700;
  cursor: pointer;
}

.pst-swap-btn:hover:not(:disabled) {
  border-color: var(--bronze);
  color: var(--taupe);
}

.pst-ratio-box {
  margin-bottom: 12px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  background: var(--bg-surface);
  border: 1px solid var(--border);
}

.pst-ratio-hd {
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--navy);
  margin-bottom: 8px;
}

.pst-ratio-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.pst-ratio-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 9px;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  background: var(--bg-cream);
  color: var(--navy);
  font-size: 0.74rem;
  cursor: pointer;
  transition: all 0.15s;
}

.pst-ratio-chip strong {
  color: var(--bronze);
}

.pst-ratio-chip:hover:not(:disabled) {
  border-color: var(--bronze);
}

.pst-ratio-chip.is-on {
  background: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
  border-color: var(--btn-primary-bg);
}

.pst-ratio-chip.is-on strong {
  color: var(--bronze-bright);
}

.pst-wm-logo-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.pst-wm-preview {
  width: 72px;
  height: 72px;
  flex-shrink: 0;
  padding: 6px;
  border-radius: 10px;
  border: 1px solid var(--border-strong);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #d8d4cc;
  background-image:
    linear-gradient(45deg, rgba(255, 255, 255, 0.55) 25%, transparent 25%),
    linear-gradient(-45deg, rgba(255, 255, 255, 0.55) 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, rgba(255, 255, 255, 0.55) 75%),
    linear-gradient(-45deg, transparent 75%, rgba(255, 255, 255, 0.55) 75%);
  background-size: 12px 12px;
  background-position: 0 0, 0 6px, 6px -6px, -6px 0;
}

.pst-wm-preview img {
  display: block;
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.pst-wm-rad-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.pst-inline-chk {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.8rem;
  color: var(--ink-muted);
  cursor: pointer;
}

.pst-lbl {
  display: inline-flex !important;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.pst-lbl-inline {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.pst-inline-chk input {
  width: auto;
  accent-color: var(--bronze);
}

.pst-stars {
  display: flex;
  align-items: center;
  gap: 4px;
  min-height: 44px;
}

.pst-star {
  background: none;
  border: none;
  font-size: 1.45rem;
  line-height: 1;
  color: var(--border-strong);
  cursor: pointer;
  padding: 2px;
}

.pst-star.is-on {
  color: var(--bronze);
}

.pst-star-txt {
  margin-left: 8px;
  font-size: 0.76rem;
  color: var(--ink-subtle);
}

.pst-gps-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.pst-err {
  margin: 14px 0 0;
  padding: 10px 14px;
  border-radius: 8px;
  background: rgba(185, 28, 28, 0.1);
  border: 1px solid rgba(185, 28, 28, 0.3);
  color: #991b1b;
  font-size: 0.82rem;
  font-weight: 600;
}

.pst-foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  padding: 14px 24px;
  border-top: 1px solid var(--border);
  background: var(--bg-cream-alt, #eae4da);
}

.pst-fade-enter-active,
.pst-fade-leave-active {
  transition: opacity 0.2s ease;
}

.pst-fade-enter-from,
.pst-fade-leave-to {
  opacity: 0;
}

@media (max-width: 640px) {
  .pst-backdrop {
    padding: 10px;
  }
  .pst-head,
  .pst-body,
  .pst-foot {
    padding-left: 14px;
    padding-right: 14px;
  }
  .pst-g2 {
    grid-template-columns: 1fr;
  }
}
</style>
