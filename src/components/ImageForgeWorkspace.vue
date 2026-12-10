<template>
  <div class="ic-workspace" :class="{ 'is-admin': isAdmin }">
    <!-- Hidden File Input -->
    <input
      ref="fileInputRef"
      type="file"
      class="ic-hidden-input"
      accept="image/*,application/pdf,.pdf"
      multiple
      @change="onFileInputChange"
    />

    <!-- ================= ADMIN PRIVATE PRESET MANAGER PANEL ================= -->
    <div v-if="isAdmin" class="ic-admin-presets">
      <div class="ic-ap-head">
        <div>
          <div class="ic-ap-title-row">
            <h3>Thư viện Preset nội bộ (Firebase)</h3>
            <HelpTip v-bind="FORGE_HELP.adminLibrary" />
            <span class="ic-ap-count">{{ adminPresets.length }} mẫu</span>
            <span v-if="defaultAdminPreset" class="ic-ap-def-pill">
              <Star :size="11" /> Mặc định: {{ defaultAdminPreset.name }}
            </span>
          </div>
          <p class="ic-ap-sub">
            Lưu trọn bộ cấu hình Nén · Resize · Đổi tên SEO · 16 trường XMP &amp; GPS (riêng tư chỉ Admin thấy).
          </p>
        </div>

        <div class="ic-ap-head-actions">
          <button
            v-if="activeEntry"
            type="button"
            class="btn btn--outline btn--sm"
            @click="openSaveFromActiveFile"
          >
            <BookmarkPlus :size="14" />
            <span>Lưu từ file đang chọn</span>
          </button>
          <button type="button" class="btn btn--primary btn--sm" @click="openCreatePreset">
            <Plus :size="14" />
            <span>Tạo Preset mới</span>
          </button>
        </div>
      </div>

      <!-- Firebase Permission Notice if user hasn't published updated database.rules.json yet -->
      <div v-if="presetsError === 'PERMISSION_DENIED'" class="ic-callout ic-callout--warn" style="margin: 12px 0 0">
        <AlertTriangle :size="16" class="ic-callout-ico" />
        <div class="ic-callout-flex">
          <span>
            Firebase chưa cấp quyền cho node <code>image_presets</code>. Hãy mở
            <strong>Firebase Console → Realtime Database → Rules</strong>, dán nội dung file
            <code>database.rules.json</code> mới rồi bấm <strong>Publish</strong>.
          </span>
          <div style="display: flex; gap: 8px; flex-wrap: wrap">
            <button type="button" class="ic-inline-action" @click="copyRulesSnippet">
              <Copy :size="13" /> Copy Rules mới
            </button>
            <button type="button" class="ic-inline-action" @click="$emit('refresh-presets')">
              <RefreshCw :size="13" /> Thử lại
            </button>
          </div>
        </div>
      </div>
      <div v-else-if="presetsError" class="ic-callout ic-callout--warn" style="margin: 12px 0 0">
        <AlertTriangle :size="16" class="ic-callout-ico" />
        <div class="ic-callout-flex">
          <span>{{ presetsError }}</span>
          <button type="button" class="ic-inline-action" @click="$emit('refresh-presets')">
            <RefreshCw :size="13" /> Tải lại
          </button>
        </div>
      </div>

      <!-- Preset Cards Grid -->
      <div v-if="presetsLoading && !adminPresets.length" class="ic-ap-empty">
        Đang tải danh sách Preset từ Firebase…
      </div>
      <div v-else-if="!adminPresets.length && !presetsError" class="ic-ap-empty">
        Chưa có Preset nào trên Firebase. Bấm <strong>+ Tạo Preset mới</strong> để lưu mẫu Nén ảnh, Đổi tên SEO, XMP &amp; GPS dùng chung cho cả team.
      </div>
      <div v-else-if="adminPresets.length" class="ic-ap-grid">
        <div
          v-for="pst in adminPresets"
          :key="pst.id"
          class="ic-ap-card"
          :class="{ 'is-default': pst.isDefault }"
        >
          <div class="ic-ap-card-top">
            <div class="ic-ap-card-info">
              <div class="ic-ap-card-name">
                <strong>{{ pst.name }}</strong>
                <span v-if="pst.isDefault" class="ic-mini-tag ic-mini-tag--def">Mặc định</span>
              </div>
              <p v-if="pst.note" class="ic-ap-card-note">{{ pst.note }}</p>
            </div>
            <div class="ic-ap-card-manage">
              <button
                type="button"
                class="ic-ap-ico"
                :class="{ 'is-star-on': pst.isDefault }"
                :title="pst.isDefault ? 'Bỏ đặt mặc định' : 'Đặt làm Preset mặc định'"
                @click="$emit('set-default-preset', pst.isDefault ? '' : pst.id)"
              >
                <Star :size="13" />
              </button>
              <button type="button" class="ic-ap-ico" title="Sửa Preset" @click="openEditPreset(pst)">
                <Pencil :size="13" />
              </button>
              <button type="button" class="ic-ap-ico" title="Nhân bản Preset" @click="openDuplicatePreset(pst)">
                <Copy :size="13" />
              </button>
              <button
                type="button"
                class="ic-ap-ico ic-ap-ico--rm"
                title="Xóa Preset"
                @click="confirmDeletePreset(pst)"
              >
                <Trash2 :size="13" />
              </button>
            </div>
          </div>

          <div class="ic-ap-tags">
            <span v-if="pst.applyCompress" class="ic-fmt" :class="`ic-fmt--${pst.format}`">
              {{ pst.format.toUpperCase() }} {{ pst.format === 'png' ? '' : `${pst.quality}%` }}
            </span>
            <span v-if="pst.applyCompress && pst.resizeMode !== 'none'" class="ic-mini-tag ic-mini-tag--clean">
              {{ describeResize(pst) }}
            </span>
            <span v-if="pst.applySeo && pst.seoEnabled" class="ic-mini-tag ic-mini-tag--gps">
              SEO{{ pst.seoPrefix ? `: ${pst.seoPrefix}` : '' }}
            </span>
            <span v-if="pst.applyMetadata && hasPresetMeta(pst)" class="ic-mini-tag ic-mini-tag--xmp">XMP</span>
            <span v-if="pst.applyMetadata && pst.gpsLat && pst.gpsLng" class="ic-mini-tag ic-mini-tag--gps">GPS</span>
            <span v-if="pst.applyWatermark && pst.wmMode !== 'none'" class="ic-mini-tag ic-mini-tag--wm">Logo/WM</span>
          </div>

          <div v-if="files.length" class="ic-ap-apply-row">
            <button type="button" class="ic-ap-apply-btn" @click="applyFullPresetToEntry(pst, activeIdx)">
              Áp cho file này
            </button>
            <button
              v-if="files.length > 1"
              type="button"
              class="ic-ap-apply-btn ic-ap-apply-btn--all"
              @click="applyFullPresetToAll(pst)"
            >
              Áp tất cả ({{ files.length }})
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ================= EMPTY STATE: DROP ZONE ================= -->
    <div v-if="!files.length" class="ic-empty-wrap">
      <div
        class="ic-dropzone"
        :class="{ 'card-trace': !isAdmin, 'is-over': isDragOver }"
        role="button"
        tabindex="0"
        @click="triggerFilePicker"
        @keydown.enter.prevent="triggerFilePicker"
        @keydown.space.prevent="triggerFilePicker"
        @dragover.prevent="isDragOver = true"
        @dragleave.prevent="isDragOver = false"
        @drop.prevent="onDropFiles"
      >
        <div class="ic-dz-icon">
          <UploadCloud :size="34" :stroke-width="1.6" />
        </div>
        <h2 class="ic-dz-title">Kéo thả ảnh hoặc PDF vào đây, hoặc nhấn để chọn file</h2>
        <p class="ic-dz-sub">
          Tối đa <strong>{{ MAX_FILES }} file</strong> · JPEG · PNG · WebP · BMP · <strong>PDF</strong>
        </p>
        <p v-if="isAdmin && defaultAdminPreset" class="ic-dz-default-hint">
          <Star :size="13" /> File mới thêm sẽ tự động áp dụng Preset mặc định: <strong>{{ defaultAdminPreset.name }}</strong>
        </p>
        <p v-else class="ic-dz-note">
          Xử lý 100% trên trình duyệt · Xuất JPEG / WebP (VP8X) / PNG (iTXt) kèm XMP Photoshop &amp; GPS · Nén PDF từng trang
        </p>
        <span class="btn btn--sm ic-dz-cta" :class="isAdmin ? 'btn--primary' : 'btn--bronze'">
          <FolderPlus :size="15" />
          <span>Chọn ảnh hoặc PDF từ thiết bị</span>
        </span>
      </div>

      <!-- Feature Pillars (Public only) -->
      <div v-if="!isAdmin" class="ic-pillars grid-3">
        <article class="ic-pillar-card card-trace card-trace--sm">
          <div class="ic-pillar-icon"><SlidersHorizontal :size="20" /></div>
          <h3>Nén &amp; Resize chuẩn nét</h3>
          <p>
            5 chế độ đổi kích thước, khóa tỉ lệ tự động, tự tô nền trắng khi chuyển PNG sang JPEG và so sánh trực quan Trước / Sau kèm zoom 2×.
          </p>
        </article>
        <article class="ic-pillar-card card-trace card-trace--sm">
          <div class="ic-pillar-icon"><Tag :size="20" /></div>
          <h3>XMP Photoshop &amp; GPS SEO</h3>
          <p>
            Tự đọc metadata cũ, ghi chuẩn Adobe XMP cho cả JPEG, WebP (VP8X) lẫn PNG (iTXt), gắn EXIF/XMP GPS, lưu Preset trên máy và áp dụng hàng loạt.
          </p>
        </article>
        <article class="ic-pillar-card card-trace card-trace--sm">
          <div class="ic-pillar-icon"><FileArchive :size="20" /></div>
          <h3>Nén PDF &amp; Xuất ZIP 1 chạm</h3>
          <p>
            Tối ưu PDF scan/phối cảnh theo DPI (72–300) và chất lượng JPEG, giữ dấu tiếng Việt trong thuộc tính PDF, chuẩn hóa tên file SEO và gom tải 1 file ZIP.
          </p>
        </article>
      </div>
    </div>

    <!-- ================= ACTIVE 3-COLUMN STUDIO WORKSPACE ================= -->
    <div
      v-else
      class="ic-layout"
      @dragover.prevent="isDragOver = true"
      @dragleave.self="isDragOver = false"
      @drop.prevent="onDropFiles"
    >
      <!-- COL 1 (LEFT): FILE QUEUE -->
      <aside class="ic-left" :class="{ 'is-over': isDragOver }">
        <div class="ic-panel-head">
          <span class="ic-section-label">Danh sách file ({{ files.length }}/{{ MAX_FILES }})</span>
        </div>

        <!-- File List -->
        <div class="ic-list">
          <div
            v-for="(entry, idx) in files"
            :key="entry.id"
            class="ic-item"
            :class="{ 'is-active': idx === activeIdx }"
            @click="selectFile(idx)"
          >
            <div class="ic-item__bar" aria-hidden="true"></div>
            <div class="ic-item__thumb-wrap">
              <img :src="entry.url" :alt="entry.file.name" class="ic-item__thumb" />
              <span v-if="entry.isPdf && entry.pages" class="ic-item__pages">{{ entry.pages }}tr</span>
            </div>

            <div class="ic-item__body">
              <div class="ic-item__name" :title="entry.file.name">{{ entry.file.name }}</div>
              <div class="ic-item__sizes">
                <span class="ic-orig">{{ formatBytes(entry.file.size) }}</span>
                <span class="ic-arr">→</span>
                <span
                  class="ic-est"
                  :class="{
                    'is-loading': entry.estSize === null,
                    'is-bigger': entry.estSize !== null && entry.estSize > entry.file.size,
                  }"
                >
                  {{ entry.estSize === null ? '…' : (entry.isPdf ? '~' : '') + formatBytes(entry.estSize) }}
                </span>
              </div>
              <div class="ic-item__badges">
                <span class="ic-fmt" :class="`ic-fmt--${entry.isPdf ? 'pdf' : entry.settings.format}`">
                  {{ (entry.isPdf ? 'pdf' : entry.settings.format).toUpperCase() }}
                </span>
                <span v-if="entry.settings.stripMetadata" class="ic-mini-tag ic-mini-tag--clean">Sạch</span>
                <template v-else>
                  <span v-if="entryHasMetadata(entry.settings)" class="ic-mini-tag ic-mini-tag--xmp">XMP</span>
                  <span v-if="entry.settings.gpsLat && entry.settings.gpsLng" class="ic-mini-tag ic-mini-tag--gps">GPS</span>
                </template>
                <span v-if="!entry.isPdf && hasActiveTransform(entry.settings)" class="ic-mini-tag ic-mini-tag--crop">Cắt</span>
                <span v-if="!entry.isPdf && hasActiveWatermark(entry.settings)" class="ic-mini-tag ic-mini-tag--wm">WM</span>
                <span v-if="downloadedIds.includes(entry.id)" class="ic-mini-tag ic-mini-tag--done">Đã tải</span>
              </div>
            </div>

            <div class="ic-item__actions" @click.stop>
              <button
                v-if="!entry.isPdf && entry.w"
                type="button"
                class="ic-icon-btn"
                title="So sánh Trước / Sau"
                @click="openCompareFor(idx)"
              >
                <Eye :size="14" />
              </button>
              <button
                type="button"
                class="ic-icon-btn ic-icon-btn--dl"
                title="Tải file này"
                :disabled="busyGlobal"
                @click="downloadSingle(idx)"
              >
                <Download :size="14" />
              </button>
              <button
                type="button"
                class="ic-icon-btn ic-icon-btn--rm"
                title="Xóa file này"
                :disabled="busyGlobal"
                @click="removeFile(idx)"
              >
                <X :size="13" />
              </button>
            </div>
          </div>
        </div>

        <!-- Add More Slot -->
        <button
          v-if="files.length < MAX_FILES"
          type="button"
          class="ic-add-slot"
          @click="triggerFilePicker"
        >
          <Plus :size="15" />
          <span>Thêm ảnh hoặc PDF ({{ files.length }}/{{ MAX_FILES }})</span>
        </button>
      </aside>

      <!-- COL 2 (CENTER): EDITOR CARD -->
      <div class="ic-editor-card">
        <div v-if="!activeEntry" class="ic-editor-empty">
          <ImageIcon :size="40" :stroke-width="1.4" />
          <p>Chọn một file bên trái để chỉnh kích thước, chất lượng nén và Metadata Photoshop.</p>
        </div>

        <template v-else>
          <!-- Editor Header -->
          <div class="ic-ed-head">
            <button
              type="button"
              class="ic-ed-thumb-btn"
              :disabled="activeEntry.isPdf || !activeEntry.w"
              :title="activeEntry.isPdf ? '' : 'Nhấn để so sánh Trước / Sau'"
              @click="!activeEntry.isPdf && openCompareFor(activeIdx)"
            >
              <img :src="activeEntry.url" :alt="activeEntry.file.name" class="ic-ed-thumb" />
              <span v-if="!activeEntry.isPdf && activeEntry.w" class="ic-ed-thumb-zoom">
                <ZoomIn :size="13" />
              </span>
            </button>

            <div class="ic-ed-info">
              <div class="ic-ed-fname">{{ activeEntry.file.name }}</div>
              <div class="ic-ed-dim">
                <template v-if="activeEntry.isPdf">
                  {{ activeEntry.pages || '…' }} trang · {{ activeEntry.w }} × {{ activeEntry.h }} pt · {{ formatBytes(activeEntry.file.size) }}
                </template>
                <template v-else>
                  Gốc: {{ activeEntry.w }} × {{ activeEntry.h }} px · {{ formatBytes(activeEntry.file.size) }}
                  <template v-if="activeOutDims.w && (activeOutDims.w !== activeEntry.w || activeOutDims.h !== activeEntry.h)">
                    → <strong>{{ activeOutDims.w }} × {{ activeOutDims.h }} px</strong>
                  </template>
                </template>
              </div>
              <div v-if="renameOpts.enabled" class="ic-ed-outname">
                Tên xuất: <code>{{ previewOutputName(activeEntry, activeIdx) }}</code>
              </div>
            </div>

            <div class="ic-ed-head-btns">
              <button
                v-if="!activeEntry.isPdf && activeEntry.w"
                type="button"
                class="btn btn--outline btn--sm"
                @click="openCropFor(activeIdx)"
              >
                <Crop :size="14" />
                <span>Cắt / Xoay</span>
              </button>
              <button
                v-if="!activeEntry.isPdf && activeEntry.w"
                type="button"
                class="btn btn--outline btn--sm"
                @click="openCompareFor(activeIdx)"
              >
                <Columns2 :size="14" />
                <span>So sánh</span>
              </button>
              <button
                type="button"
                class="btn btn--bronze btn--sm"
                :disabled="busyOne || busyGlobal"
                @click="downloadSingle(activeIdx)"
              >
                <Download :size="14" />
                <span>{{ busyOneLabel || 'Tải file này' }}</span>
              </button>
            </div>
          </div>

          <!-- Editor Body -->
          <div class="ic-ed-body">
            <!-- Live Estimate Strip -->
            <div class="ic-est-strip">
              <span class="ic-est-lbl ic-lbl">
                <span>Ước tính</span>
                <HelpTip v-bind="FORGE_HELP.estimateStrip" />
              </span>
              <div class="ic-est-track">
                <div
                  class="ic-est-fill"
                  :class="{ 'is-bigger': activeEstBigger }"
                  :style="{ width: `${activeEstBarWidth}%` }"
                ></div>
              </div>
              <div class="ic-est-vals">
                <span class="ic-orig">{{ formatBytes(activeEntry.file.size) }}</span>
                <span class="ic-arr">→</span>
                <span v-if="activeEntry.estSize === null" class="ic-est is-loading">Đang tính…</span>
                <template v-else>
                  <span class="ic-est-new" :class="{ 'is-bigger': activeEstBigger }">
                    {{ (activeEntry.isPdf ? '~' : '') + formatBytes(activeEntry.estSize) }}
                  </span>
                  <span class="ic-est-pct" :class="{ 'is-bigger': activeEstBigger }">
                    {{ activeEstPctText }}
                  </span>
                </template>
              </div>
            </div>

            <!-- Tabs -->
            <div class="ic-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                class="ic-tab-btn"
                :class="{ 'is-on': activeTab === 'compress' }"
                :aria-selected="activeTab === 'compress'"
                @click="activeTab = 'compress'"
              >
                <SlidersHorizontal :size="15" />
                <span>Nén &amp; Resize</span>
              </button>
              <button
                v-if="!activeEntry.isPdf"
                type="button"
                role="tab"
                class="ic-tab-btn"
                :class="{ 'is-on': activeTab === 'watermark' }"
                :aria-selected="activeTab === 'watermark'"
                @click="activeTab = 'watermark'"
              >
                <Stamp :size="15" />
                <span>Đóng dấu Logo</span>
                <span v-if="hasActiveWatermark(activeEntry.settings)" class="ic-tab-dot"></span>
              </button>
              <button
                type="button"
                role="tab"
                class="ic-tab-btn"
                :class="{ 'is-on': activeTab === 'meta' }"
                :aria-selected="activeTab === 'meta'"
                @click="activeTab = 'meta'"
              >
                <Tag :size="15" />
                <span>Metadata (XMP &amp; GPS)</span>
                <span v-if="entryHasMetadata(activeEntry.settings)" class="ic-tab-dot"></span>
              </button>
            </div>

            <!-- ================= TAB 1: COMPRESS & RESIZE ================= -->
            <div v-show="activeTab === 'compress'" class="ic-tab-pane">
              <!-- PDF OPTIONS -->
              <template v-if="activeEntry.isPdf">
                <div class="ic-form-hd">
                  <span>Tối ưu tài liệu PDF</span>
                  <button
                    v-if="pdfCount > 1"
                    type="button"
                    class="ic-inline-action"
                    @click="applyCompressToAllPdfs"
                  >
                    <CopyCheck :size="14" />
                    <span>Áp dụng cho tất cả PDF ({{ pdfCount }})</span>
                  </button>
                </div>

                <div class="ic-g2">
                  <div class="field">
                    <label class="ic-lbl">
                      <span>Độ phân giải render (DPI)</span>
                      <HelpTip v-bind="FORGE_HELP.pdfDpi" />
                    </label>
                    <ArchSelect
                      v-model="activeEntry.settings.pdfDpi"
                      :options="PDF_DPI_OPTIONS"
                      aria-label="Độ phân giải PDF DPI"
                      @change="scheduleEstimate(activeIdx)"
                    />
                  </div>

                  <div class="field">
                    <label class="ic-lbl">
                      <span>Chất lượng ảnh JPEG mỗi trang</span>
                      <HelpTip v-bind="FORGE_HELP.pdfQuality" />
                    </label>
                    <div class="ic-slider-row">
                      <input
                        v-model.number="activeEntry.settings.pdfQ"
                        type="range"
                        min="10"
                        max="100"
                        class="ic-range"
                        @input="scheduleEstimate(activeIdx)"
                      />
                      <span class="ic-slval">{{ activeEntry.settings.pdfQ }}%</span>
                    </div>
                  </div>
                </div>

                <div class="ic-callout ic-callout--warn">
                  <AlertTriangle :size="16" class="ic-callout-ico" />
                  <div>
                    Cơ chế này chuyển từng trang PDF thành ảnh JPEG rồi ghép lại thành PDF mới. Dung lượng giảm rất mạnh với PDF scan / nhiều ảnh, nhưng <strong>văn bản không còn bôi đen/tìm kiếm</strong> và link/form bị phẳng hóa. Nếu PDF toàn chữ vector, file mới có thể lớn hơn bản gốc (thanh ước tính báo màu cam).
                  </div>
                </div>
              </template>

              <!-- IMAGE OPTIONS -->
              <template v-else>
                <div class="ic-form-hd">
                  <span>Định dạng &amp; Chất lượng</span>
                  <button
                    v-if="imageCount > 1"
                    type="button"
                    class="ic-inline-action"
                    @click="applyCompressToAllImages"
                  >
                    <CopyCheck :size="14" />
                    <span>Áp dụng nén &amp; resize cho tất cả ảnh ({{ imageCount }})</span>
                  </button>
                </div>

                <div class="ic-g2">
                  <div class="field">
                    <label class="ic-lbl">
                      <span>Định dạng xuất</span>
                      <HelpTip v-bind="FORGE_HELP.imageFormat" />
                    </label>
                    <ArchSelect
                      v-model="activeEntry.settings.format"
                      :options="IMAGE_FORMAT_OPTIONS"
                      aria-label="Định dạng xuất ảnh"
                      @change="scheduleEstimate(activeIdx)"
                    />
                  </div>

                  <div class="field">
                    <label class="ic-lbl">
                      <span>{{ activeEntry.settings.format === 'png' ? 'Chất lượng (PNG nén lossless)' : 'Chất lượng (JPEG / WebP)' }}</span>
                      <HelpTip v-bind="FORGE_HELP.imageQuality" />
                    </label>
                    <div class="ic-slider-row">
                      <input
                        v-model.number="activeEntry.settings.quality"
                        type="range"
                        min="1"
                        max="100"
                        class="ic-range"
                        :disabled="activeEntry.settings.format === 'png'"
                        @input="scheduleEstimate(activeIdx)"
                      />
                      <span
                        class="ic-slval"
                        :class="{ 'is-dim': activeEntry.settings.format === 'png' }"
                      >
                        {{ activeEntry.settings.format === 'png' ? '100%' : `${activeEntry.settings.quality}%` }}
                      </span>
                    </div>
                  </div>
                </div>

                <div v-if="activeEntry.settings.format === 'png'" class="ic-callout ic-callout--info">
                  <Info :size="16" class="ic-callout-ico" />
                  <div>
                    PNG nén không mất dữ liệu (lossless) nên thanh chất lượng không áp dụng. File PNG xuất ra <strong>vẫn nhúng chuẩn XMP vào chunk iTXt (XML:com.adobe.xmp)</strong> đọc được trực tiếp trong Photoshop &amp; ExifTool.
                  </div>
                </div>

                <div v-else-if="activeEntry.settings.format === 'webp'" class="ic-callout ic-callout--ok">
                  <CheckCircle2 :size="16" class="ic-callout-ico" />
                  <div>
                    WebP được đóng gói đúng chuẩn <strong>Extended WebP (VP8X + XMP)</strong>, giữ nguyên độ trong suốt (alpha) và tương thích hoàn toàn với Adobe Photoshop &amp; ExifTool.
                  </div>
                </div>

                <div class="ic-divider"></div>
                <div class="ic-form-hd">
                  <span class="ic-lbl">
                    <span>Cắt khung (Crop) &amp; Thay đổi kích thước</span>
                    <HelpTip v-bind="FORGE_HELP.cropTool" />
                  </span>
                  <div class="ic-crop-hd-actions">
                    <button
                      v-if="hasActiveTransform(activeEntry.settings)"
                      type="button"
                      class="ic-inline-action ic-inline-action--muted"
                      @click="clearActiveTransform"
                    >
                      Bỏ cắt / xoay
                    </button>
                    <button type="button" class="ic-inline-action" @click="openCropFor(activeIdx)">
                      <Crop :size="13" />
                      <span>{{ hasActiveTransform(activeEntry.settings) ? 'Chỉnh lại khung cắt' : 'Mở khung cắt & xoay' }}</span>
                    </button>
                  </div>
                </div>

                <div v-if="hasActiveTransform(activeEntry.settings)" class="ic-callout ic-callout--info" style="margin-top: 0">
                  <Crop :size="15" class="ic-callout-ico" />
                  <div>
                    Đang áp dụng:
                    <strong v-if="activeEntry.settings.crop">
                      Cắt vùng {{ transformedBaseDims.w }}×{{ transformedBaseDims.h }} px
                    </strong>
                    <strong v-if="activeEntry.settings.rotate"> · Xoay {{ activeEntry.settings.rotate }}°</strong>
                    <strong v-if="activeEntry.settings.flipH"> · Lật ngang</strong>
                    <strong v-if="activeEntry.settings.flipV"> · Lật dọc</strong>
                  </div>
                </div>

                <div class="field">
                  <label class="ic-lbl">
                    <span>Chế độ resize</span>
                    <HelpTip v-bind="FORGE_HELP.resizeMode" />
                  </label>
                  <ArchSelect
                    v-model="activeEntry.settings.resizeMode"
                    :options="RESIZE_MODE_OPTIONS"
                    aria-label="Chế độ thay đổi kích thước"
                    @change="scheduleEstimate(activeIdx)"
                  />
                </div>

                <!-- Quick Ratio & Dimension Presets (1-click in None or Custom mode) -->
                <div
                  v-if="activeEntry.settings.resizeMode === 'none' || activeEntry.settings.resizeMode === 'custom'"
                  class="ic-ratio-box"
                >
                  <div class="ic-ratio-hd">
                    <span class="ic-lbl">
                      <span>Kích thước &amp; tỉ lệ mẫu nhanh</span>
                      <HelpTip v-bind="FORGE_HELP.resizePresets" />
                    </span>
                    <button
                      v-if="activeEntry.settings.resizeMode === 'custom'"
                      type="button"
                      class="ic-ratio-reset"
                      @click="resetToOriginalDims"
                    >
                      ↺ Kích thước gốc ({{ activeEntry.w }}×{{ activeEntry.h }})
                    </button>
                  </div>
                  <div class="ic-ratio-grid">
                    <button
                      v-for="rp in RESIZE_RATIO_PRESETS"
                      :key="rp.id"
                      type="button"
                      class="ic-ratio-chip"
                      :class="{
                        'is-on':
                          activeEntry.settings.resizeMode === 'custom' &&
                          activeEntry.settings.rW === rp.w &&
                          activeEntry.settings.rH === rp.h,
                      }"
                      :title="`${rp.ratio} · ${rp.w}×${rp.h}px — ${rp.label}`"
                      @click="applyResizeRatioPreset(rp)"
                    >
                      <span class="ic-ratio-tag">{{ rp.ratio }}</span>
                      <span class="ic-ratio-dim">{{ rp.w }}×{{ rp.h }}</span>
                      <span class="ic-ratio-use">{{ rp.label }}</span>
                    </button>
                  </div>
                </div>

                <!-- Custom W x H -->
                <div v-if="activeEntry.settings.resizeMode === 'custom'" class="ic-rx-box">
                  <div class="ic-dim-row">
                    <div class="field" style="flex: 1; margin-bottom: 0">
                      <label>Chiều rộng (px)</label>
                      <input
                        :value="activeEntry.settings.rW"
                        type="number"
                        min="1"
                        placeholder="1920"
                        @input="onCustomWidthInput($event.target.value)"
                      />
                    </div>
                    <div class="ic-lock-wrap">
                      <HelpTip v-bind="FORGE_HELP.aspectLock" />
                      <button
                        type="button"
                        class="ic-lock-btn"
                        :class="{ 'is-locked': activeEntry.settings.lockAspect }"
                        :title="activeEntry.settings.lockAspect ? 'Đang khóa tỉ lệ khung hình' : 'Đang mở khóa tỉ lệ'"
                        @click="activeEntry.settings.lockAspect = !activeEntry.settings.lockAspect"
                      >
                        <Lock v-if="activeEntry.settings.lockAspect" :size="16" />
                        <Unlock v-else :size="16" />
                      </button>
                    </div>
                    <div class="field" style="flex: 1; margin-bottom: 0">
                      <label>Chiều cao (px)</label>
                      <input
                        :value="activeEntry.settings.rH"
                        type="number"
                        min="1"
                        placeholder="1080"
                        @input="onCustomHeightInput($event.target.value)"
                      />
                    </div>
                    <button
                      type="button"
                      class="ic-lock-btn"
                      title="Đảo chiều ngang ↔ dọc"
                      @click="swapCustomDims"
                    >
                      <ArrowLeftRight :size="15" />
                    </button>
                  </div>

                  <!-- Fit Mode Selector (when changing aspect ratio) -->
                  <div class="ic-fit-row">
                    <span class="ic-fit-lbl ic-lbl">
                      <span>Kiểu khớp khung</span>
                      <HelpTip v-bind="FORGE_HELP.fitMode" />
                    </span>
                    <div class="ic-fit-pills">
                      <button
                        v-for="fm in FIT_MODE_OPTIONS"
                        :key="fm.value"
                        type="button"
                        class="ic-chip"
                        :class="{ 'is-on': (activeEntry.settings.fitMode || 'cover') === fm.value }"
                        @click="activeEntry.settings.fitMode = fm.value; scheduleEstimate(activeIdx, 140)"
                      >
                        {{ fm.label }}
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Percent -->
                <div v-if="activeEntry.settings.resizeMode === 'percent'" class="ic-rx-box">
                  <div class="field" style="margin-bottom: 0">
                    <label>Thu phóng còn (%)</label>
                    <div class="ic-slider-row">
                      <input
                        v-model.number="activeEntry.settings.pct"
                        type="range"
                        min="5"
                        max="200"
                        class="ic-range"
                        @input="scheduleEstimate(activeIdx)"
                      />
                      <span class="ic-slval">{{ activeEntry.settings.pct }}%</span>
                    </div>
                  </div>
                </div>

                <!-- Max Width -->
                <div v-if="activeEntry.settings.resizeMode === 'maxw'" class="ic-rx-box">
                  <div class="field" style="margin-bottom: 10px">
                    <label>Chiều rộng tối đa (px)</label>
                    <input
                      v-model.number="activeEntry.settings.maxW"
                      type="number"
                      min="1"
                      @input="scheduleEstimate(activeIdx, 420)"
                    />
                  </div>
                  <div class="ic-quick-chips">
                    <button
                      v-for="wVal in [2560, 1920, 1600, 1200, 800]"
                      :key="wVal"
                      type="button"
                      class="ic-chip"
                      :class="{ 'is-on': activeEntry.settings.maxW === wVal }"
                      @click="setQuickMax('maxW', wVal)"
                    >
                      {{ wVal }}px
                    </button>
                  </div>
                </div>

                <!-- Max Height -->
                <div v-if="activeEntry.settings.resizeMode === 'maxh'" class="ic-rx-box">
                  <div class="field" style="margin-bottom: 10px">
                    <label>Chiều cao tối đa (px)</label>
                    <input
                      v-model.number="activeEntry.settings.maxH"
                      type="number"
                      min="1"
                      @input="scheduleEstimate(activeIdx, 420)"
                    />
                  </div>
                  <div class="ic-quick-chips">
                    <button
                      v-for="hVal in [1440, 1080, 900, 720]"
                      :key="hVal"
                      type="button"
                      class="ic-chip"
                      :class="{ 'is-on': activeEntry.settings.maxH === hVal }"
                      @click="setQuickMax('maxH', hVal)"
                    >
                      {{ hVal }}px
                    </button>
                  </div>
                </div>
              </template>

              <!-- Privacy / Strip Metadata Toggle -->
              <div class="ic-divider"></div>
              <div class="ic-privacy-row">
                <label class="ic-switch-row">
                  <input
                    v-model="activeEntry.settings.stripMetadata"
                    type="checkbox"
                    @change="scheduleEstimate(activeIdx, 180)"
                  />
                  <span class="ic-switch-ui"></span>
                  <span class="ic-switch-lbl">
                    <span class="ic-lbl">
                      <strong>Ảnh/PDF sạch — Xóa toàn bộ EXIF · XMP · C2PA (AI) · GPS khi xuất</strong>
                      <HelpTip v-bind="FORGE_HELP.stripMetadata" />
                    </span>
                    <small>Mã hóa lại file hoàn toàn mới, xóa trắng thông tin máy ảnh, vị trí thật và chữ ký metadata ẩn C2PA.</small>
                  </span>
                </label>
              </div>
            </div>

            <!-- ================= TAB 1B: BRAND LOGO / TEXT WATERMARK ================= -->
            <div v-show="activeTab === 'watermark' && !activeEntry.isPdf" class="ic-tab-pane">
              <div class="ic-form-hd">
                <span class="ic-lbl">
                  <span>Đóng dấu Logo / Chữ bản quyền</span>
                  <HelpTip v-bind="FORGE_HELP.watermarkSection" />
                </span>
                <div style="display: flex; gap: 6px; flex-wrap: wrap">
                  <button
                    v-if="hasActiveWatermark(activeEntry.settings)"
                    type="button"
                    class="ic-inline-action ic-inline-action--muted"
                    @click="openCompareFor(activeIdx)"
                  >
                    <Eye :size="13" />
                    <span>Xem trước đóng dấu</span>
                  </button>
                  <button
                    v-if="imageCount > 1"
                    type="button"
                    class="ic-inline-action"
                    @click="applyWatermarkToAllImages"
                  >
                    <CopyCheck :size="14" />
                    <span>Áp dụng cho tất cả ảnh ({{ imageCount }})</span>
                  </button>
                </div>
              </div>

              <div class="field">
                <label class="ic-lbl">
                  <span>Chế độ đóng dấu</span>
                  <HelpTip v-bind="FORGE_HELP.wmMode" />
                </label>
                <ArchSelect
                  v-model="activeEntry.settings.wmMode"
                  :options="WM_MODE_OPTIONS"
                  aria-label="Chế độ đóng dấu Watermark"
                  @change="scheduleEstimate(activeIdx, 180)"
                />
              </div>

              <template v-if="activeEntry.settings.wmMode !== 'none'">
                <!-- Logo Uploader (for 'logo' or 'tile') -->
                <div
                  v-if="activeEntry.settings.wmMode === 'logo' || activeEntry.settings.wmMode === 'tile'"
                  class="field"
                >
                  <label class="ic-lbl">
                    <span>
                      {{ activeEntry.settings.wmMode === 'tile' ? 'Logo lặp chéo (PNG/WebP/SVG — bỏ trống để dùng chữ bên dưới)' : 'File Logo thương hiệu (PNG / WebP / SVG nền trong suốt)' }}
                    </span>
                    <HelpTip v-bind="FORGE_HELP.wmLogo" />
                  </label>
                  <div class="ic-wm-logo-box">
                    <input
                      ref="wmLogoInputRef"
                      type="file"
                      class="ic-hidden-input"
                      accept="image/png,image/webp,image/svg+xml,image/*"
                      @change="onWmLogoFileChange"
                    />
                    <div v-if="activeEntry.settings.wmLogoDataUrl" class="ic-wm-logo-preview">
                      <img
                        :src="activeEntry.settings.wmLogoDataUrl"
                        alt="Logo Watermark"
                        :style="{ borderRadius: (activeEntry.settings.wmRadius || 0) >= 50 ? '999px' : `${activeEntry.settings.wmRadius || 0}%` }"
                      />
                    </div>
                    <div class="ic-wm-logo-actions">
                      <button type="button" class="btn btn--outline btn--sm" @click="wmLogoInputRef?.click()">
                        <UploadCloud :size="14" />
                        <span>{{ activeEntry.settings.wmLogoDataUrl ? 'Đổi file Logo' : 'Chọn file Logo PNG / SVG' }}</span>
                      </button>
                      <button
                        v-if="activeEntry.settings.wmLogoDataUrl"
                        type="button"
                        class="ic-tool-btn ic-tool-btn--danger"
                        @click="activeEntry.settings.wmLogoDataUrl = ''; scheduleEstimate(activeIdx, 160)"
                      >
                        <Trash2 :size="13" /> Xóa logo
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Text Watermark Input (for 'text' or 'tile') -->
                <div
                  v-if="activeEntry.settings.wmMode === 'text' || activeEntry.settings.wmMode === 'tile'"
                  class="ic-g2"
                >
                  <div class="field">
                    <label class="ic-lbl">
                      <span>Nội dung chữ bản quyền</span>
                      <HelpTip v-bind="FORGE_HELP.wmText" />
                    </label>
                    <input
                      v-model="activeEntry.settings.wmText"
                      type="text"
                      :placeholder="isAdmin ? '© PH47 DESIGN · ph47design.com' : '© Tên thương hiệu / Website'"
                      @input="scheduleEstimate(activeIdx, 320)"
                    />
                  </div>
                  <div class="field">
                    <label>Màu chữ</label>
                    <div class="ic-wm-colors">
                      <button
                        v-for="c in WM_TEXT_COLORS"
                        :key="c.value"
                        type="button"
                        class="ic-color-chip"
                        :class="{ 'is-on': (activeEntry.settings.wmTextColor || '#ffffff') === c.value }"
                        @click="activeEntry.settings.wmTextColor = c.value; scheduleEstimate(activeIdx, 160)"
                      >
                        <span class="ic-color-dot" :style="{ background: c.value }"></span>
                        <span>{{ c.label }}</span>
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Interactive Drag & Drop Watermark Stage -->
                <div class="field" style="margin-bottom: 12px">
                  <label class="ic-lbl">
                    <span>Kéo thả trực tiếp để đặt vị trí &amp; chỉnh cỡ trên ảnh</span>
                    <HelpTip v-bind="FORGE_HELP.wmPosition" />
                  </label>
                  <WatermarkDragStage
                    :entry="activeEntry"
                    :settings="activeEntry.settings"
                    @change="scheduleEstimate(activeIdx, 180)"
                  />
                </div>

                <!-- Scale, Opacity & Logo Rounding grouped cleanly together -->
                <div class="ic-wm-sliders-box">
                  <div class="ic-g2">
                    <div class="field" style="margin-bottom: 0">
                      <label class="ic-lbl">
                        <span>Kích thước ({{ activeEntry.settings.wmScale }}% chiều rộng)</span>
                        <HelpTip v-bind="FORGE_HELP.wmScale" />
                      </label>
                      <div class="ic-slider-row">
                        <input
                          v-model.number="activeEntry.settings.wmScale"
                          type="range"
                          min="5"
                          max="50"
                          class="ic-range"
                          @input="scheduleEstimate(activeIdx, 220)"
                        />
                        <span class="ic-slval">{{ activeEntry.settings.wmScale }}%</span>
                      </div>
                    </div>

                    <div class="field" style="margin-bottom: 0">
                      <label class="ic-lbl">
                        <span>Độ rõ / Opacity ({{ activeEntry.settings.wmOpacity }}%)</span>
                        <HelpTip v-bind="FORGE_HELP.wmOpacity" />
                      </label>
                      <div class="ic-slider-row">
                        <input
                          v-model.number="activeEntry.settings.wmOpacity"
                          type="range"
                          min="10"
                          max="100"
                          class="ic-range"
                          @input="scheduleEstimate(activeIdx, 220)"
                        />
                        <span class="ic-slval">{{ activeEntry.settings.wmOpacity }}%</span>
                      </div>
                    </div>
                  </div>

                  <div
                    v-if="(activeEntry.settings.wmMode === 'logo' || activeEntry.settings.wmMode === 'tile') && activeEntry.settings.wmLogoDataUrl"
                    class="ic-wm-radius-row"
                  >
                    <div class="ic-wm-radius-top">
                      <label class="ic-lbl">
                        <span>Bo tròn ảnh Logo ({{ activeEntry.settings.wmRadius || 0 }}%)</span>
                        <HelpTip v-bind="FORGE_HELP.wmRadius" />
                      </label>
                      <div class="ic-quick-chips">
                        <button
                          v-for="rp in WM_RADIUS_PRESETS"
                          :key="rp.val"
                          type="button"
                          class="ic-chip"
                          :class="{ 'is-on': (activeEntry.settings.wmRadius || 0) === rp.val }"
                          @click="activeEntry.settings.wmRadius = rp.val; scheduleEstimate(activeIdx, 140)"
                        >
                          {{ rp.label }}
                        </button>
                      </div>
                    </div>
                    <div class="ic-slider-row">
                      <input
                        v-model.number="activeEntry.settings.wmRadius"
                        type="range"
                        min="0"
                        max="50"
                        class="ic-range"
                        @input="scheduleEstimate(activeIdx, 200)"
                      />
                      <span class="ic-slval">{{ activeEntry.settings.wmRadius || 0 }}%</span>
                    </div>
                  </div>
                </div>
              </template>
            </div>

            <!-- ================= TAB 2: METADATA (PHOTOSHOP XMP + GPS) ================= -->
            <div v-show="activeTab === 'meta'" class="ic-tab-pane">
              <!-- Preset & Batch Toolbar (Neutral localStorage for Public | Quick actions for Admin) -->
              <div class="ic-meta-toolbar">
                <div v-if="!isAdmin" class="ic-preset-select-wrap ic-preset-with-tip">
                  <HelpTip v-bind="FORGE_HELP.presetBar" />
                  <ArchSelect
                    v-model="selectedLocalPresetId"
                    :options="localPresetSelectOptions"
                    placeholder="Mẫu của bạn (lưu trên trình duyệt)..."
                    variant="mini"
                    aria-label="Chọn preset cá nhân"
                    @change="applySelectedLocalPreset"
                  />
                </div>
                <div v-else class="ic-preset-select-wrap ic-preset-with-tip">
                  <HelpTip v-bind="FORGE_HELP.presetBar" />
                  <ArchSelect
                    v-model="selectedAdminPresetId"
                    :options="adminPresetSelectOptions"
                    placeholder="Áp nhanh Preset từ Firebase..."
                    variant="mini"
                    aria-label="Chọn preset quản trị"
                    @change="applySelectedAdminPreset"
                  />
                </div>

                <div class="ic-meta-toolbar-btns">
                  <button
                    v-if="!isAdmin"
                    type="button"
                    class="ic-tool-btn"
                    @click="showSaveLocalBox = !showSaveLocalBox"
                  >
                    <BookmarkPlus :size="14" />
                    <span>Lưu mẫu</span>
                  </button>
                  <button
                    v-if="!isAdmin && selectedLocalPresetId"
                    type="button"
                    class="ic-tool-btn ic-tool-btn--danger"
                    title="Xóa mẫu đang chọn"
                    @click="deleteSelectedLocalPreset"
                  >
                    <Trash2 :size="14" />
                  </button>

                  <button
                    v-if="isAdmin"
                    type="button"
                    class="ic-tool-btn"
                    @click="openSaveFromActiveFile"
                  >
                    <BookmarkPlus :size="14" />
                    <span>Lưu thành Preset</span>
                  </button>

                  <button
                    v-if="files.length > 1"
                    type="button"
                    class="ic-tool-btn ic-tool-btn--accent"
                    @click="applyMetadataToAllFiles"
                  >
                    <CopyCheck :size="14" />
                    <span>Áp dụng cho tất cả ({{ files.length }})</span>
                  </button>
                  <button
                    type="button"
                    class="ic-tool-btn"
                    title="Xóa trắng toàn bộ trường metadata của file này"
                    @click="clearActiveMetadata"
                  >
                    <Eraser :size="14" />
                    <span>Xóa trắng</span>
                  </button>
                </div>
              </div>

              <!-- Public-only Inline Save Local Preset Drawer -->
              <div v-if="!isAdmin && showSaveLocalBox" class="ic-save-preset-bar">
                <input
                  v-model="newLocalPresetName"
                  type="text"
                  placeholder="Đặt tên mẫu của bạn (lưu trên trình duyệt này)..."
                  @keydown.enter.prevent="saveCurrentAsLocalPreset"
                />
                <button type="button" class="btn btn--bronze btn--sm" @click="saveCurrentAsLocalPreset">
                  Lưu mẫu
                </button>
                <button type="button" class="btn btn--outline btn--sm" @click="showSaveLocalBox = false">
                  Hủy
                </button>
              </div>

              <!-- Contextual Notices -->
              <div v-if="activeEntry.importedMetaCount > 0" class="ic-callout ic-callout--ok">
                <CheckCircle2 :size="16" class="ic-callout-ico" />
                <div>
                  Đã tự động đọc <strong>{{ activeEntry.importedMetaCount }} trường metadata có sẵn</strong> từ file gốc để bạn chỉnh sửa nhanh.
                </div>
              </div>

              <div v-if="activeEntry.settings.stripMetadata" class="ic-callout ic-callout--warn">
                <AlertTriangle :size="16" class="ic-callout-ico" />
                <div class="ic-callout-flex">
                  <span>Chế độ <strong>Xóa sạch metadata</strong> đang bật — các trường bên dưới sẽ không được ghi vào file xuất.</span>
                  <button
                    type="button"
                    class="ic-inline-action"
                    @click="activeEntry.settings.stripMetadata = false; scheduleEstimate(activeIdx, 180)"
                  >
                    Tắt chế độ xóa sạch
                  </button>
                </div>
              </div>

              <div v-if="activeEntry.isPdf" class="ic-callout ic-callout--info">
                <Info :size="16" class="ic-callout-ico" />
                <div>
                  PDF lưu được 4 trường chuẩn: <strong>Tiêu đề, Tác giả, Mô tả (→ Subject) và Từ khóa</strong> (mã hóa UTF-16BE giữ nguyên dấu tiếng Việt). Các trường XMP nâng cao &amp; GPS áp dụng cho ảnh JPEG / WebP / PNG.
                </div>
              </div>

              <!-- Group 1: Thông tin cơ bản -->
              <div class="ic-form-hd"><span>Thông tin cơ bản</span></div>
              <div class="ic-g2">
                <div class="field ic-s2">
                  <label class="ic-lbl">
                    <span>Tiêu đề tài liệu (Document Title)</span>
                    <HelpTip v-bind="FORGE_HELP.mTitle" />
                  </label>
                  <input
                    v-model="activeEntry.settings.mTitle"
                    type="text"
                    placeholder="Nhập tiêu đề ảnh hoặc tài liệu"
                  />
                </div>
                <div class="field">
                  <label class="ic-lbl">
                    <span>Tác giả (Author / Creator)</span>
                    <HelpTip v-bind="FORGE_HELP.mAuthor" />
                  </label>
                  <input
                    v-model="activeEntry.settings.mAuthor"
                    type="text"
                    :placeholder="isAdmin ? 'PH47 DESIGN' : 'Nguyễn Văn A'"
                  />
                </div>
                <div class="field">
                  <label class="ic-lbl">
                    <span>Chức danh tác giả (Author Title)</span>
                    <HelpTip v-bind="FORGE_HELP.mAuthorTitle" />
                  </label>
                  <input
                    v-model="activeEntry.settings.mAuthorTitle"
                    type="text"
                    :placeholder="isAdmin ? 'Kiến trúc sư / Studio' : 'Nhiếp ảnh gia'"
                  />
                </div>
                <div class="field ic-s2">
                  <label class="ic-lbl">
                    <span>Mô tả (Description / Caption)</span>
                    <HelpTip v-bind="FORGE_HELP.mDesc" />
                  </label>
                  <textarea
                    v-model="activeEntry.settings.mDesc"
                    rows="3"
                    placeholder="Mô tả nội dung ảnh..."
                  ></textarea>
                </div>
                <div class="field">
                  <label class="ic-lbl">
                    <span>Đánh giá (Rating)</span>
                    <HelpTip v-bind="FORGE_HELP.rating" />
                  </label>
                  <div class="ic-stars-row">
                    <div class="ic-stars" @mouseleave="hoverStar = 0">
                      <button
                        v-for="v in 5"
                        :key="v"
                        type="button"
                        class="ic-star"
                        :class="{ 'is-on': v <= (hoverStar || activeEntry.settings.rating) }"
                        :aria-label="`${v} sao`"
                        @mouseenter="hoverStar = v"
                        @click="activeEntry.settings.rating = v"
                      >
                        ★
                      </button>
                    </div>
                    <button
                      v-if="activeEntry.settings.rating > 0"
                      type="button"
                      class="ic-star-clear"
                      @click="activeEntry.settings.rating = 0"
                    >
                      Đặt lại
                    </button>
                  </div>
                </div>
                <div class="field">
                  <label class="ic-lbl">
                    <span>Người viết mô tả (Description Writer)</span>
                    <HelpTip v-bind="FORGE_HELP.mDescWriter" />
                  </label>
                  <input
                    v-model="activeEntry.settings.mDescWriter"
                    type="text"
                    placeholder="Người viết mô tả"
                  />
                </div>
                <div class="field ic-s2">
                  <label class="ic-lbl">
                    <span>Từ khóa (Keywords) — phân cách bằng dấu ; hoặc ,</span>
                    <HelpTip v-bind="FORGE_HELP.mKeywords" />
                  </label>
                  <textarea
                    v-model="activeEntry.settings.mKeywords"
                    rows="2"
                    :placeholder="isAdmin ? 'thiết kế kiến trúc; nội thất nhà ở; Phú Yên Đắk Lắk' : 'du lịch; việt nam; phong cảnh; sản phẩm'"
                  ></textarea>
                </div>
              </div>

              <!-- Group 2: Bản quyền -->
              <div class="ic-divider"></div>
              <div class="ic-form-hd"><span>Bản quyền</span></div>
              <div class="ic-g2">
                <div class="field">
                  <label class="ic-lbl">
                    <span>Trạng thái bản quyền (Copyright Status)</span>
                    <HelpTip v-bind="FORGE_HELP.mCopyrightStatus" />
                  </label>
                  <ArchSelect
                    v-model="activeEntry.settings.mCopyrightStatus"
                    :options="COPYRIGHT_OPTIONS"
                    aria-label="Trạng thái bản quyền"
                  />
                </div>
                <div class="field">
                  <label class="ic-lbl">
                    <span>Ngày tạo (Date Created)</span>
                    <HelpTip v-bind="FORGE_HELP.mDate" />
                  </label>
                  <input v-model="activeEntry.settings.mDate" type="date" />
                </div>
                <div class="field ic-s2">
                  <label class="ic-lbl">
                    <span>Thông báo bản quyền (Copyright Notice)</span>
                    <HelpTip v-bind="FORGE_HELP.mCopyright" />
                  </label>
                  <textarea
                    v-model="activeEntry.settings.mCopyright"
                    rows="2"
                    :placeholder="isAdmin ? '© 2026 PH47 DESIGN. All rights reserved.' : '© 2026 Công ty / Cá nhân. All rights reserved.'"
                  ></textarea>
                </div>
                <div class="field ic-s2">
                  <label class="ic-lbl">
                    <span>URL thông tin bản quyền (Copyright Info URL)</span>
                    <HelpTip v-bind="FORGE_HELP.mCopyrightURL" />
                  </label>
                  <input
                    v-model="activeEntry.settings.mCopyrightURL"
                    type="url"
                    :placeholder="isAdmin ? 'https://ph47design.com' : 'https://example.com/copyright'"
                  />
                </div>
              </div>

              <!-- Group 3: Thông tin khác -->
              <div class="ic-divider"></div>
              <div class="ic-form-hd"><span>Thông tin khác</span></div>
              <div class="ic-g2">
                <div class="field">
                  <label class="ic-lbl">
                    <span>Nguồn cấp (Credit)</span>
                    <HelpTip v-bind="FORGE_HELP.mCredit" />
                  </label>
                  <input
                    v-model="activeEntry.settings.mCredit"
                    type="text"
                    :placeholder="isAdmin ? 'PH47 DESIGN' : 'Tên đơn vị / nguồn cấp'"
                  />
                </div>
                <div class="field">
                  <label class="ic-lbl">
                    <span>Nguồn ảnh (Source)</span>
                    <HelpTip v-bind="FORGE_HELP.mSource" />
                  </label>
                  <input
                    v-model="activeEntry.settings.mSource"
                    type="text"
                    placeholder="Nguồn ảnh"
                  />
                </div>
                <div class="field">
                  <label class="ic-lbl">
                    <span>Thành phố (City)</span>
                    <HelpTip v-bind="FORGE_HELP.mCity" />
                  </label>
                  <input v-model="activeEntry.settings.mCity" type="text" placeholder="Hồ Chí Minh" />
                </div>
                <div class="field">
                  <label class="ic-lbl">
                    <span>Quốc gia (Country)</span>
                    <HelpTip v-bind="FORGE_HELP.mCountry" />
                  </label>
                  <input v-model="activeEntry.settings.mCountry" type="text" placeholder="Việt Nam" />
                </div>
                <div class="field ic-s2">
                  <label class="ic-lbl">
                    <span>Mã công việc (Job Identifier)</span>
                    <HelpTip v-bind="FORGE_HELP.mJob" />
                  </label>
                  <input
                    v-model="activeEntry.settings.mJob"
                    type="text"
                    placeholder="Chiến dịch, sự kiện, mã job..."
                  />
                </div>
              </div>

              <!-- Group 4: GPS Geotag (Images only) -->
              <template v-if="!activeEntry.isPdf">
                <div class="ic-divider"></div>
                <div class="ic-form-hd">
                  <span class="ic-lbl">
                    <span>Tọa độ GPS (Geotag SEO · EXIF &amp; XMP)</span>
                    <HelpTip v-bind="FORGE_HELP.gpsSection" />
                  </span>
                  <div class="ic-gps-hd-btns">
                    <button
                      type="button"
                      class="ic-inline-action"
                      :disabled="locatingGps"
                      @click="fillCurrentLocation"
                    >
                      <MapPin :size="13" />
                      <span>{{ locatingGps ? 'Đang lấy tọa độ…' : 'Lấy vị trí hiện tại' }}</span>
                    </button>
                    <button
                      v-if="activeEntry.settings.gpsLat || activeEntry.settings.gpsLng"
                      type="button"
                      class="ic-inline-action ic-inline-action--muted"
                      @click="activeEntry.settings.gpsLat = ''; activeEntry.settings.gpsLng = ''; gpsQuickPaste = ''"
                    >
                      Xóa GPS
                    </button>
                  </div>
                </div>

                <div class="ic-g2">
                  <div class="field ic-s2">
                    <label class="ic-lbl">
                      <span>Dán nhanh tọa độ từ Google Maps</span>
                      <HelpTip v-bind="FORGE_HELP.gpsPaste" />
                    </label>
                    <input
                      v-model="gpsQuickPaste"
                      type="text"
                      placeholder="VD: 10.776889, 106.700806"
                      @input="onGpsQuickPaste"
                    />
                  </div>
                  <div class="field">
                    <label class="ic-lbl">
                      <span>Vĩ độ (Latitude, -90 đến 90)</span>
                      <HelpTip v-bind="FORGE_HELP.gpsLat" />
                    </label>
                    <input
                      v-model="activeEntry.settings.gpsLat"
                      type="text"
                      inputmode="decimal"
                      placeholder="10.776889"
                    />
                  </div>
                  <div class="field">
                    <label class="ic-lbl">
                      <span>Kinh độ (Longitude, -180 đến 180)</span>
                      <HelpTip v-bind="FORGE_HELP.gpsLng" />
                    </label>
                    <input
                      v-model="activeEntry.settings.gpsLng"
                      type="text"
                      inputmode="decimal"
                      placeholder="106.700806"
                    />
                  </div>
                </div>
              </template>
            </div>
          </div>
        </template>
      </div>

      <!-- COL 3 (RIGHT): SEO RENAME & BATCH EXPORT DOCK -->
      <aside class="ic-right">
        <!-- Batch Summary & Export Card -->
        <div class="ic-export-card">
          <div class="ic-panel-head">
            <span class="ic-section-label ic-lbl">
              <span>Xuất hàng loạt</span>
              <HelpTip v-bind="FORGE_HELP.batchExport" />
            </span>
            <span v-if="totalSummary.hasEstimate" class="ic-total-pill" :class="{ 'is-bigger': totalSummary.bigger }">
              {{ totalSummary.deltaText }}
            </span>
          </div>

          <div v-if="totalSummary.hasEstimate" class="ic-summary-bar">
            <span class="ic-mono-muted">{{ formatBytes(totalSummary.orig) }}</span>
            <ArrowRight :size="12" class="ic-arr" />
            <strong class="ic-mono-new" :class="{ 'is-bigger': totalSummary.bigger }">
              {{ formatBytes(totalSummary.est) }}
            </strong>
          </div>

          <div class="ic-export-meta">
            <span>Tổng cộng <strong>{{ files.length }}</strong> file</span>
            <span v-if="imageCount && pdfCount">({{ imageCount }} ảnh · {{ pdfCount }} PDF)</span>
            <span v-else-if="imageCount">({{ imageCount }} ảnh)</span>
            <span v-else>({{ pdfCount }} PDF)</span>
            <span v-if="downloadedIds.length" class="ic-export-done-pill">
              Đã tải {{ downloadedIds.length }}/{{ files.length }}
            </span>
          </div>

          <div class="ic-list-actions">
            <button
              v-if="files.length > 1"
              type="button"
              class="btn btn--bronze btn--sm ic-full-btn"
              :disabled="busyGlobal"
              @click="downloadAllZip"
            >
              <FileArchive :size="15" />
              <span>Tải tất cả dạng ZIP ({{ files.length }})</span>
            </button>

            <button
              type="button"
              class="btn btn--sm ic-full-btn"
              :class="files.length > 1 ? 'btn--primary' : 'btn--bronze'"
              :disabled="busyGlobal"
              @click="files.length === 1 ? downloadSingle(0) : (selectiveDownloadOpen = true)"
            >
              <CheckSquare v-if="files.length > 1" :size="15" />
              <Download v-else :size="15" />
              <span>{{ files.length === 1 ? 'Tải file đã nén' : 'Chọn file muốn tải' }}</span>
            </button>

            <button
              type="button"
              class="btn btn--outline btn--sm ic-full-btn"
              :disabled="busyGlobal"
              @click="resetAll"
            >
              <RotateCcw :size="14" />
              <span>Xóa tất cả &amp; chọn lại</span>
            </button>

            <div v-if="progress.visible" class="ic-prog-wrap">
              <div class="ic-prog-track">
                <div class="ic-prog-fill" :style="{ width: `${progress.pct}%` }"></div>
              </div>
              <div class="ic-prog-lbl">{{ progress.label }}</div>
            </div>
          </div>
        </div>

        <!-- SEO Batch Rename Box -->
        <div class="ic-seo-box">
          <label class="ic-switch-row">
            <input v-model="renameOpts.enabled" type="checkbox" />
            <span class="ic-switch-ui"></span>
            <span class="ic-switch-lbl ic-lbl-inline">
              <span>Chuẩn hóa tên file SEO</span>
              <HelpTip v-bind="FORGE_HELP.seoRename" />
            </span>
          </label>

          <div v-if="renameOpts.enabled" class="ic-seo-fields">
            <div class="ic-mini-field">
              <label class="ic-lbl">
                <span>Tiền tố SEO (bỏ trống để giữ tên gốc không dấu)</span>
                <HelpTip v-bind="FORGE_HELP.seoPrefix" />
              </label>
              <input
                v-model="renameOpts.prefix"
                type="text"
                :placeholder="isAdmin ? 'VD: ph47-biet-thu' : 'VD: san-pham-moi'"
              />
            </div>
            <div class="ic-mini-field">
              <label class="ic-lbl">
                <span>Hậu tố (tùy chọn)</span>
                <HelpTip v-bind="FORGE_HELP.seoSuffix" />
              </label>
              <input v-model="renameOpts.suffix" type="text" placeholder="VD: web, 2026" />
            </div>
            <label v-if="renameOpts.prefix.trim()" class="ic-check-inline">
              <input v-model="renameOpts.keepOriginal" type="checkbox" />
              <span>Giữ tên gốc sau tiền tố thay vì đánh số 01, 02</span>
              <HelpTip v-bind="FORGE_HELP.seoKeepOriginal" />
            </label>
            <div v-if="activeEntry" class="ic-seo-preview">
              <span>Xuất thành:</span>
              <code>{{ previewOutputName(activeEntry, activeIdx) }}</code>
            </div>
          </div>
        </div>
      </aside>
    </div>

    <!-- Before/After Compare Modal -->
    <ImageCompareModal
      :open="compareOpen"
      :entry="compareEntry"
      :revision="compareRevision"
      @close="compareOpen = false"
      @update-quality="onCompareQualityChange"
      @update-format="onCompareFormatChange"
      @download="downloadSingle(compareIdx)"
    />

    <!-- Interactive Crop / Rotate / Flip Modal -->
    <ImageCropModal
      :open="cropOpen"
      :entry="cropEntry"
      @close="cropOpen = false"
      @apply="onCropApplied"
    />

    <!-- Selective Download Picker Modal -->
    <SelectiveDownloadModal
      :open="selectiveDownloadOpen"
      :files="files"
      :rename-opts="renameOpts"
      :downloaded-ids="downloadedIds"
      :busy="busyGlobal || busyOne"
      :progress="progress"
      @close="selectiveDownloadOpen = false"
      @download-selected="onDownloadSelectedFiles"
      @download-one="downloadSingle"
    />

    <!-- Admin Preset CRUD Modal -->
    <AdminImagePresetModal
      v-if="isAdmin"
      :open="presetModalOpen"
      :preset="presetModalDraft"
      :saving="presetSaving"
      @close="presetModalOpen = false"
      @save="onAdminPresetModalSave"
    />

    <!-- Floating Toast (Public mode uses own toast; Admin mode emits or uses own) -->
    <transition name="ic-toast-pop">
      <div v-if="toastState.text" class="ic-toast" :class="`is-${toastState.type}`" role="status">
        {{ toastState.text }}
      </div>
    </transition>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  BookmarkPlus,
  CheckCircle2,
  CheckSquare,
  Columns2,
  Copy,
  CopyCheck,
  Crop,
  Download,
  Eraser,
  Eye,
  FileArchive,
  FolderPlus,
  Image as ImageIcon,
  Info,
  Lock,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Stamp,
  Star,
  Tag,
  Trash2,
  Unlock,
  UploadCloud,
  X,
  ZoomIn,
} from 'lucide-vue-next'
import ArchSelect from './ArchSelect.vue'
import HelpTip from './HelpTip.vue'
import ImageCompareModal from './ImageCompareModal.vue'
import ImageCropModal from './ImageCropModal.vue'
import SelectiveDownloadModal from './SelectiveDownloadModal.vue'
import WatermarkDragStage from './WatermarkDragStage.vue'
import AdminImagePresetModal from './AdminImagePresetModal.vue'
import { FORGE_HELP } from '../utils/imageForgeHelp.js'
import { createEmptyImagePreset, normalizeImagePreset } from '../services/cmsService.js'
import {
  MAX_FILES,
  META_FIELD_KEYS,
  PLACEHOLDER_THUMB,
  RESIZE_RATIO_PRESETS,
  buildOutputFilename,
  buildZipBlob,
  compressLogoToDataUrl,
  computeOutputDims,
  createDefaultFileSettings,
  entryHasMetadata,
  estimateImageEntry,
  extractMetadataFromBytes,
  formatBytes,
  getTransformedBaseDims,
  isPdfFile,
  parseGpsCoordinatePair,
  processImageEntry,
  triggerBlobDownload,
} from '../utils/imageForgeEngine.js'

const PUBLIC_LOCAL_PRESET_KEY = 'ph47_public_imgforge_presets_v1'

const IMAGE_FORMAT_OPTIONS = [
  { value: 'jpeg', label: 'JPEG (.jpg) — XMP + EXIF GPS · tự tô nền trắng' },
  { value: 'webp', label: 'WebP (.webp) — Nhẹ nhất · XMP chuẩn VP8X' },
  { value: 'png', label: 'PNG (.png) — Lossless · XMP chuẩn iTXt Photoshop' },
]

const RESIZE_MODE_OPTIONS = [
  { value: 'none', label: 'Giữ nguyên kích thước gốc' },
  { value: 'custom', label: 'Nhập kích thước tùy chỉnh (px)' },
  { value: 'percent', label: 'Thu phóng theo phần trăm (%)' },
  { value: 'maxw', label: 'Giới hạn chiều rộng tối đa (px)' },
  { value: 'maxh', label: 'Giới hạn chiều cao tối đa (px)' },
]

const FIT_MODE_OPTIONS = [
  { value: 'cover', label: 'Cắt giữa (Cover)' },
  { value: 'contain', label: 'Giữ đủ ảnh (Contain)' },
  { value: 'stretch', label: 'Kéo giãn (Stretch)' },
]

const WM_MODE_OPTIONS = [
  { value: 'none', label: 'Tắt — Không đóng dấu' },
  { value: 'logo', label: 'Logo ảnh (PNG / WebP / SVG nền trong suốt)' },
  { value: 'text', label: 'Chữ bản quyền (Text có bóng đổ nhẹ)' },
  { value: 'tile', label: 'Lặp chéo toàn ảnh (Tile — chống sao chép)' },
]

const WM_TEXT_COLORS = [
  { value: '#ffffff', label: 'Trắng' },
  { value: '#e5c99f', label: 'Vàng đồng' },
  { value: '#111827', label: 'Đen' },
]

const WM_RADIUS_PRESETS = [
  { val: 0, label: 'Vuông (0%)' },
  { val: 15, label: 'Bo nhẹ (15%)' },
  { val: 28, label: 'Bo góc (28%)' },
  { val: 50, label: 'Tròn (50%)' },
]

const PDF_DPI_OPTIONS = [
  { value: 72, label: '72 DPI — nhỏ nhất, chỉ xem trên màn hình' },
  { value: 100, label: '100 DPI — nhỏ, đọc trên màn hình tốt' },
  { value: 120, label: '120 DPI — cân bằng (khuyên dùng)' },
  { value: 150, label: '150 DPI — khá nét, in văn phòng' },
  { value: 200, label: '200 DPI — nét, dung lượng lớn hơn' },
  { value: 300, label: '300 DPI — chất lượng in ấn cao' },
]

const COPYRIGHT_OPTIONS = [
  { value: 'Unknown', label: 'Unknown (Chưa xác định)' },
  { value: 'Copyrighted', label: 'Copyrighted (Có bản quyền)' },
  { value: 'Public Domain', label: 'Public Domain (Phạm vi công cộng)' },
]

const FIREBASE_RULES_SNIPPET = `{
  "rules": {
    "settings": { ".read": true, ".write": "auth != null" },
    "project_categories": { ".read": true, ".write": "auth != null" },
    "projects": { ".read": true, ".write": "auth != null" },
    "product_categories": { ".read": true, ".write": "auth != null" },
    "products": { ".read": true, ".write": "auth != null" },
    "blog_categories": { ".read": true, ".write": "auth != null" },
    "blog_posts": { ".read": true, ".write": "auth != null" },
    "media": { ".read": true, ".write": "auth != null" },
    "leads": {
      ".read": "auth != null",
      ".write": "auth != null",
      "$leadId": {
        ".write": "auth != null || !data.exists()",
        ".validate": "newData.hasChildren(['name', 'phone', 'createdAt'])"
      }
    },
    "image_presets": {
      ".read": "auth != null",
      ".write": "auth != null"
    }
  }
}`

const props = defineProps({
  mode: {
    type: String,
    default: 'public', // 'public' | 'admin'
  },
  adminPresets: {
    type: Array,
    default: () => [],
  },
  presetsLoading: {
    type: Boolean,
    default: false,
  },
  presetsError: {
    type: String,
    default: '',
  },
  presetSaving: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits([
  'save-preset',
  'delete-preset',
  'set-default-preset',
  'refresh-presets',
])

const isAdmin = computed(() => props.mode === 'admin')
const defaultAdminPreset = computed(() => props.adminPresets.find((p) => p.isDefault) || null)

// ─── Core Queue & UI State ──────────────────────────────────────────────────

let fileSeq = 0
let pdfEnginePromise = null

function loadPdfEngine() {
  if (!pdfEnginePromise) {
    pdfEnginePromise = import('../utils/pdfForgeEngine.js').catch((err) => {
      pdfEnginePromise = null
      throw err
    })
  }
  return pdfEnginePromise
}

const fileInputRef = ref(null)
const wmLogoInputRef = ref(null)
const files = ref([])
const activeIdx = ref(-1)
const activeTab = ref('compress')
const isDragOver = ref(false)
const hoverStar = ref(0)
const gpsQuickPaste = ref('')
const locatingGps = ref(false)

const busyGlobal = ref(false)
const busyOne = ref(false)
const busyOneLabel = ref('')

const progress = reactive({
  visible: false,
  pct: 0,
  label: '',
})

const renameOpts = reactive({
  enabled: false,
  prefix: '',
  suffix: '',
  keepOriginal: false,
})

// Compare Modal State
const compareOpen = ref(false)
const compareIdx = ref(-1)
const compareRevision = ref(0)
const compareEntry = computed(() => (compareIdx.value >= 0 ? files.value[compareIdx.value] || null : null))

// Crop Modal State
const cropOpen = ref(false)
const cropIdx = ref(-1)
const cropEntry = computed(() => (cropIdx.value >= 0 ? files.value[cropIdx.value] || null : null))

// Selective Download Modal & Downloaded Tracking State
const selectiveDownloadOpen = ref(false)
const downloadedIds = ref([])

function markDownloaded(entryId) {
  if (!downloadedIds.value.includes(entryId)) {
    downloadedIds.value.push(entryId)
  }
}

// Admin Preset Modal State
const presetModalOpen = ref(false)
const presetModalDraft = ref(null)
const selectedAdminPresetId = ref('')

// Public-only Neutral Local Presets (localStorage)
const localPresets = ref(loadLocalPresets())
const selectedLocalPresetId = ref('')
const showSaveLocalBox = ref(false)
const newLocalPresetName = ref('')

// Toast State
const toastState = reactive({ text: '', type: 'info' })
let toastTimer = null
function showToast(text, type = 'info', dur = 3600) {
  toastState.text = text
  toastState.type = type
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastState.text = ''
  }, dur)
}

function loadLocalPresets() {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(PUBLIC_LOCAL_PRESET_KEY)
    const arr = JSON.parse(raw || '[]')
    return Array.isArray(arr) ? arr.filter((p) => p && p.id && p.name) : []
  } catch {
    return []
  }
}

function persistLocalPresets() {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(PUBLIC_LOCAL_PRESET_KEY, JSON.stringify(localPresets.value))
  } catch {
    // ignore quota error
  }
}

const localPresetSelectOptions = computed(() => [
  { value: '', label: localPresets.value.length ? '— Chọn mẫu đã lưu trên máy —' : '— Chưa có mẫu đã lưu —' },
  ...localPresets.value.map((p) => ({ value: p.id, label: p.name })),
])

const adminPresetSelectOptions = computed(() => [
  { value: '', label: props.adminPresets.length ? '— Áp nhanh Preset từ Firebase —' : '— Chưa có Preset —' },
  ...props.adminPresets.map((p) => ({
    value: p.id,
    label: `${p.isDefault ? '★ ' : ''}${p.name}`,
  })),
])

// Computed Helpers
const activeEntry = computed(() => (activeIdx.value >= 0 ? files.value[activeIdx.value] || null : null))
const imageCount = computed(() => files.value.filter((f) => !f.isPdf).length)
const pdfCount = computed(() => files.value.filter((f) => f.isPdf).length)

const activeOutDims = computed(() => {
  const e = activeEntry.value
  if (!e || e.isPdf || !e.w) return { w: 0, h: 0 }
  return computeOutputDims(e.w, e.h, e.settings)
})

const transformedBaseDims = computed(() => {
  const e = activeEntry.value
  if (!e || e.isPdf || !e.w) return { w: 0, h: 0 }
  return getTransformedBaseDims(e.w, e.h, e.settings)
})

function hasActiveTransform(s = {}) {
  return Boolean(s.crop || (Number(s.rotate) || 0) !== 0 || s.flipH || s.flipV)
}

function hasActiveWatermark(s = {}) {
  const mode = s.wmMode || 'none'
  if (mode === 'none') return false
  if (mode === 'logo') return Boolean(s.wmLogoDataUrl)
  if (mode === 'text') return Boolean(String(s.wmText || '').trim())
  if (mode === 'tile') return Boolean(s.wmLogoDataUrl || String(s.wmText || '').trim())
  return false
}

const activeEstBigger = computed(() => {
  const e = activeEntry.value
  return Boolean(e && e.estSize !== null && e.estSize > e.file.size)
})

const activeEstBarWidth = computed(() => {
  const e = activeEntry.value
  if (!e || e.estSize === null || !e.file.size) return 100
  return Math.min(100, Math.max(4, (e.estSize / e.file.size) * 100))
})

const activeEstPctText = computed(() => {
  const e = activeEntry.value
  if (!e || e.estSize === null || !e.file.size) return ''
  const diff = (1 - e.estSize / e.file.size) * 100
  return diff >= 0 ? `↓${diff.toFixed(1)}%` : `↑${Math.abs(diff).toFixed(1)}%`
})

const totalSummary = computed(() => {
  const ready = files.value.filter((f) => f.estSize !== null)
  if (!ready.length) return { hasEstimate: false, orig: 0, est: 0, bigger: false, deltaText: '' }
  const orig = ready.reduce((s, f) => s + f.file.size, 0)
  const est = ready.reduce((s, f) => s + f.estSize, 0)
  const bigger = est > orig
  const diff = orig ? (1 - est / orig) * 100 : 0
  return {
    hasEstimate: true,
    orig,
    est,
    bigger,
    deltaText: diff >= 0 ? `Giảm ${diff.toFixed(1)}%` : `Tăng ${Math.abs(diff).toFixed(1)}%`,
  }
})

watch(activeIdx, () => {
  gpsQuickPaste.value = ''
  selectedLocalPresetId.value = ''
  selectedAdminPresetId.value = ''
  if (activeEntry.value?.isPdf && activeTab.value === 'watermark') {
    activeTab.value = 'compress'
  }
})

// ─── Preset Application Engine (Full: Compress + Resize + PDF + SEO + Metadata + GPS) ─

function describeResize(pst) {
  if (pst.resizeMode === 'maxw') return `MaxW ${pst.maxW}px`
  if (pst.resizeMode === 'maxh') return `MaxH ${pst.maxH}px`
  if (pst.resizeMode === 'percent') return `${pst.pct}%`
  if (pst.resizeMode === 'custom') return `${pst.rW}×${pst.rH}`
  return ''
}

function hasPresetMeta(pst) {
  if (Number(pst.rating) > 0) return true
  return META_FIELD_KEYS.some((k) => {
    if (k === 'mCopyrightStatus' || k === 'gpsLat' || k === 'gpsLng') return false
    return String(pst[k] || '').trim() !== ''
  })
}

function applyPresetObjectToEntry(rawPreset, entry, { applySeoBox = true, silent = false } = {}) {
  if (!rawPreset || !entry) return
  const pst = normalizeImagePreset(rawPreset)

  // 1. Compress & Resize & PDF
  if (pst.applyCompress) {
    if (entry.isPdf) {
      entry.settings.pdfDpi = pst.pdfDpi
      entry.settings.pdfQ = pst.pdfQ
    } else {
      entry.settings.format = pst.format
      entry.settings.quality = pst.quality
      entry.settings.resizeMode = pst.resizeMode
      entry.settings.pct = pst.pct
      entry.settings.maxW = pst.maxW
      entry.settings.maxH = pst.maxH
      entry.settings.lockAspect = pst.lockAspect
      entry.settings.fitMode = pst.fitMode || 'cover'
      if (pst.resizeMode === 'custom') {
        entry.settings.rW = pst.rW
        entry.settings.rH =
          pst.lockAspect && entry.w && entry.h
            ? Math.max(1, Math.round((pst.rW * entry.h) / entry.w))
            : pst.rH
      }
    }
    entry.settings.stripMetadata = pst.stripMetadata
  }

  // 2. SEO Rename options
  if (applySeoBox && pst.applySeo) {
    renameOpts.enabled = pst.seoEnabled
    renameOpts.prefix = pst.seoPrefix || ''
    renameOpts.suffix = pst.seoSuffix || ''
    renameOpts.keepOriginal = Boolean(pst.seoKeepOriginal)
  }

  // 3. Brand Logo / Text Watermark
  if (pst.applyWatermark && !entry.isPdf) {
    entry.settings.wmMode = pst.wmMode || 'none'
    entry.settings.wmLogoDataUrl = pst.wmLogoDataUrl || ''
    entry.settings.wmText = pst.wmText || ''
    entry.settings.wmTextColor = pst.wmTextColor || '#ffffff'
    entry.settings.wmPosition = pst.wmPosition || 'br'
    entry.settings.wmX = pst.wmX ?? null
    entry.settings.wmY = pst.wmY ?? null
    entry.settings.wmScale = pst.wmScale || 18
    entry.settings.wmOpacity = pst.wmOpacity || 55
    entry.settings.wmMargin = pst.wmMargin ?? 3
    entry.settings.wmRadius = pst.wmRadius || 0
  }

  // 4. Photoshop XMP Metadata + GPS
  if (pst.applyMetadata) {
    const today = new Date().toISOString().split('T')[0]
    META_FIELD_KEYS.forEach((k) => {
      if (k === 'mDate') {
        entry.settings.mDate = pst.mDate || today
        return
      }
      if (k === 'mCopyrightStatus') {
        entry.settings.mCopyrightStatus = pst.mCopyrightStatus || 'Unknown'
        return
      }
      // Keep per-image title if preset left mTitle empty
      if (k === 'mTitle' && !pst.mTitle) return
      entry.settings[k] = pst[k] ?? ''
    })
    entry.settings.rating = pst.rating || 0
  }

  const idx = files.value.indexOf(entry)
  if (idx >= 0 && entry.w) {
    scheduleEstimate(idx, 120)
  }
  if (!silent) {
    showToast(`Đã áp dụng Preset "${pst.name}".`, 'ok')
  }
}

function applyFullPresetToEntry(pst, idx) {
  const e = files.value[idx]
  if (!e) return
  applyPresetObjectToEntry(pst, e, { applySeoBox: true })
}

function applyFullPresetToAll(pst) {
  if (!files.value.length) return
  files.value.forEach((e, idx) => {
    applyPresetObjectToEntry(pst, e, { applySeoBox: idx === 0, silent: true })
  })
  showToast(`Đã áp dụng Preset "${pst.name}" cho toàn bộ ${files.value.length} file.`, 'ok')
}

function capturePresetFromEntry(entry) {
  if (!entry) return createEmptyImagePreset()
  const s = entry.settings
  return normalizeImagePreset({
    applyCompress: true,
    applySeo: Boolean(renameOpts.enabled),
    applyMetadata: true,
    applyWatermark: !entry.isPdf && hasActiveWatermark(s),
    format: entry.isPdf ? 'webp' : s.format,
    quality: s.quality,
    resizeMode: s.resizeMode,
    rW: s.rW || 1920,
    rH: s.rH || 1080,
    fitMode: s.fitMode || 'cover',
    pct: s.pct,
    maxW: s.maxW,
    maxH: s.maxH,
    lockAspect: s.lockAspect,
    stripMetadata: s.stripMetadata,
    pdfDpi: s.pdfDpi,
    pdfQ: s.pdfQ,
    seoEnabled: renameOpts.enabled,
    seoPrefix: renameOpts.prefix,
    seoSuffix: renameOpts.suffix,
    seoKeepOriginal: renameOpts.keepOriginal,
    wmMode: entry.isPdf ? 'none' : s.wmMode || 'none',
    wmLogoDataUrl: entry.isPdf ? '' : s.wmLogoDataUrl || '',
    wmText: entry.isPdf ? '' : s.wmText || '',
    wmTextColor: s.wmTextColor || '#ffffff',
    wmPosition: s.wmPosition || 'br',
    wmX: s.wmX ?? null,
    wmY: s.wmY ?? null,
    wmScale: s.wmScale || 18,
    wmOpacity: s.wmOpacity || 55,
    wmMargin: s.wmMargin ?? 3,
    wmRadius: s.wmRadius || 0,
    mTitle: s.mTitle,
    mAuthor: s.mAuthor,
    mAuthorTitle: s.mAuthorTitle,
    mDesc: s.mDesc,
    mDescWriter: s.mDescWriter,
    mKeywords: s.mKeywords,
    mCopyrightStatus: s.mCopyrightStatus,
    mDate: '',
    mCopyright: s.mCopyright,
    mCopyrightURL: s.mCopyrightURL,
    mCredit: s.mCredit,
    mSource: s.mSource,
    mCity: s.mCity,
    mCountry: s.mCountry,
    mJob: s.mJob,
    rating: s.rating,
    gpsLat: s.gpsLat,
    gpsLng: s.gpsLng,
  })
}

// ─── Admin Preset Modal Handlers ────────────────────────────────────────────

function openCreatePreset() {
  presetModalDraft.value = createEmptyImagePreset()
  presetModalOpen.value = true
}

function openSaveFromActiveFile() {
  presetModalDraft.value = capturePresetFromEntry(activeEntry.value)
  presetModalOpen.value = true
}

function openEditPreset(pst) {
  presetModalDraft.value = normalizeImagePreset(pst)
  presetModalOpen.value = true
}

function openDuplicatePreset(pst) {
  const copy = normalizeImagePreset(pst)
  copy.id = ''
  copy.name = `${copy.name} (Bản sao)`
  copy.isDefault = false
  copy.createdAt = 0
  copy.updatedAt = 0
  presetModalDraft.value = copy
  presetModalOpen.value = true
}

function confirmDeletePreset(pst) {
  if (!window.confirm(`Xóa Preset "${pst.name}" khỏi Firebase?`)) return
  emit('delete-preset', pst.id)
}

function onAdminPresetModalSave(payload) {
  emit('save-preset', payload, () => {
    presetModalOpen.value = false
  })
}

function applySelectedAdminPreset() {
  const id = selectedAdminPresetId.value
  if (!id || !activeEntry.value) return
  const found = props.adminPresets.find((p) => p.id === id)
  if (found) applyPresetObjectToEntry(found, activeEntry.value)
}

async function copyRulesSnippet() {
  try {
    await navigator.clipboard.writeText(FIREBASE_RULES_SNIPPET)
    showToast('Đã copy database.rules.json mới — dán vào Firebase Console → Rules → Publish.', 'ok', 4500)
  } catch {
    showToast('Không thể tự copy — hãy mở file database.rules.json trong dự án để dán.', 'err')
  }
}

// ─── Public-Only Neutral Local Presets ──────────────────────────────────────

function applySelectedLocalPreset() {
  const id = selectedLocalPresetId.value
  if (!id || !activeEntry.value) return
  const found = localPresets.value.find((p) => p.id === id)
  if (found) applyPresetObjectToEntry(found, activeEntry.value)
}

function saveCurrentAsLocalPreset() {
  const name = newLocalPresetName.value.trim()
  if (!activeEntry.value || !name) {
    showToast('Vui lòng nhập tên mẫu trước khi lưu.', 'err')
    return
  }
  const captured = capturePresetFromEntry(activeEntry.value)
  captured.id = `local-${Date.now().toString(36)}`
  captured.name = name
  localPresets.value.unshift(captured)
  persistLocalPresets()
  selectedLocalPresetId.value = captured.id
  newLocalPresetName.value = ''
  showSaveLocalBox.value = false
  showToast(`Đã lưu mẫu "${name}" trên trình duyệt của bạn.`, 'ok')
}

function deleteSelectedLocalPreset() {
  const idx = localPresets.value.findIndex((p) => p.id === selectedLocalPresetId.value)
  if (idx < 0) return
  const name = localPresets.value[idx].name
  localPresets.value.splice(idx, 1)
  persistLocalPresets()
  selectedLocalPresetId.value = ''
  showToast(`Đã xóa mẫu "${name}".`, 'info')
}

// ─── File Upload & Initialization ───────────────────────────────────────────

function triggerFilePicker() {
  fileInputRef.value?.click()
}

function onFileInputChange(ev) {
  const picked = ev.target?.files
  if (picked?.length) addFiles(picked)
  if (ev.target) ev.target.value = ''
}

function onDropFiles(ev) {
  isDragOver.value = false
  const dropped = ev.dataTransfer?.files
  if (dropped?.length) addFiles(dropped)
}

function addFiles(fileList) {
  const slots = MAX_FILES - files.value.length
  if (slots <= 0) {
    showToast(`Đã đạt tối đa ${MAX_FILES} file trong hàng đợi.`, 'err')
    return
  }

  const valid = Array.from(fileList)
    .filter((f) => f.type.startsWith('image/') || isPdfFile(f))
    .slice(0, slots)

  if (!valid.length) {
    showToast('Vui lòng chọn file ảnh (JPEG, PNG, WebP, BMP) hoặc PDF hợp lệ.', 'err')
    return
  }

  if (fileList.length > slots) {
    showToast(`Chỉ thêm ${valid.length} file để giữ giới hạn tối đa ${MAX_FILES} file.`, 'info')
  }

  const autoPreset = isAdmin.value ? defaultAdminPreset.value : null
  let autoAppliedAny = false

  valid.forEach((file, batchIdx) => {
    const id = ++fileSeq
    if (isPdfFile(file)) {
      const s = createDefaultFileSettings({ format: 'pdf' })
      const entry = reactive({
        id,
        file,
        isPdf: true,
        img: null,
        pdfDoc: null,
        pages: 0,
        w: 0,
        h: 0,
        url: PLACEHOLDER_THUMB,
        settings: s,
        estSize: null,
        importedMetaCount: 0,
      })
      if (autoPreset) {
        applyPresetObjectToEntry(autoPreset, entry, { applySeoBox: batchIdx === 0, silent: true })
        autoAppliedAny = true
      }
      files.value.push(entry)
      if (activeIdx.value < 0) activeIdx.value = files.value.length - 1
      initPdfEntry(entry, Boolean(autoPreset))
      return
    }

    const defaultFmt = file.type === 'image/webp' || /\.webp$/i.test(file.name) ? 'webp' : 'jpeg'
    const s = createDefaultFileSettings({ format: defaultFmt })
    const url = URL.createObjectURL(file)
    const entry = reactive({
      id,
      file,
      isPdf: false,
      img: null,
      pdfDoc: null,
      pages: 0,
      w: 0,
      h: 0,
      url,
      settings: s,
      estSize: null,
      importedMetaCount: 0,
    })

    if (autoPreset) {
      applyPresetObjectToEntry(autoPreset, entry, { applySeoBox: batchIdx === 0, silent: true })
      autoAppliedAny = true
    }

    // Auto-read existing XMP / EXIF GPS metadata (only fill fields still blank if default preset applied)
    readExistingImageMeta(entry, Boolean(autoPreset))

    const img = new Image()
    img.onload = () => {
      entry.img = img
      entry.w = img.naturalWidth
      entry.h = img.naturalHeight
      if (!autoPreset || entry.settings.resizeMode !== 'custom') {
        entry.settings.rW = img.naturalWidth
        entry.settings.rH = img.naturalHeight
      } else if (entry.settings.lockAspect && entry.settings.rW) {
        entry.settings.rH = Math.max(1, Math.round((entry.settings.rW * img.naturalHeight) / img.naturalWidth))
      }
      const idx = files.value.indexOf(entry)
      if (idx >= 0) {
        if (activeIdx.value < 0) activeIdx.value = idx
        estimateEntryAt(idx)
      }
    }
    img.onerror = () => {
      const idx = files.value.indexOf(entry)
      if (idx >= 0) removeFile(idx)
      showToast(`Không thể đọc ảnh: ${file.name}`, 'err')
    }
    img.src = url

    files.value.push(entry)
    if (activeIdx.value < 0) activeIdx.value = files.value.length - 1
  })

  if (autoAppliedAny && autoPreset) {
    showToast(`Đã tự động áp dụng Preset mặc định "${autoPreset.name}".`, 'ok', 2800)
  }
}

async function readExistingImageMeta(entry, onlyFillEmpty = false) {
  try {
    const buf = await entry.file.arrayBuffer()
    const parsed = extractMetadataFromBytes(new Uint8Array(buf))
    if (!parsed) return
    let count = 0
    for (const [k, v] of Object.entries(parsed)) {
      if (v === undefined || v === null || String(v).trim() === '') continue
      const cur = entry.settings[k]
      if (onlyFillEmpty && cur !== '' && cur !== 0 && cur !== 'Unknown') continue
      entry.settings[k] = v
      count += 1
    }
    entry.importedMetaCount = count
  } catch {
    // Non-fatal metadata read error
  }
}

async function initPdfEntry(entry, onlyFillEmptyMeta = false) {
  try {
    const pdfEngine = await loadPdfEngine()
    const res = await pdfEngine.loadPdfDocument(entry.file)
    if (!files.value.includes(entry)) {
      try {
        res.pdfDoc?.destroy?.()
      } catch {
        // ignore
      }
      return
    }
    entry.pdfDoc = res.pdfDoc
    entry.pages = res.pages
    entry.w = res.w
    entry.h = res.h
    entry.url = res.thumbUrl

    if (res.existingMeta) {
      let count = 0
      for (const [k, v] of Object.entries(res.existingMeta)) {
        if (!v) continue
        if (onlyFillEmptyMeta && String(entry.settings[k] || '').trim() !== '') continue
        entry.settings[k] = v
        count += 1
      }
      entry.importedMetaCount = count
    }

    const idx = files.value.indexOf(entry)
    if (idx >= 0) estimateEntryAt(idx)
  } catch (err) {
    const idx = files.value.indexOf(entry)
    if (idx >= 0) removeFile(idx)
    const msg =
      err?.name === 'PasswordException'
        ? `PDF có mật khẩu bảo vệ, không thể nén: ${entry.file.name}`
        : `Không đọc được PDF: ${entry.file.name}${err?.message ? ` (${err.message})` : ''}`
    showToast(msg, 'err', 5200)
  }
}

// ─── Estimation Engine ──────────────────────────────────────────────────────

const estTimers = new Map()
const estTokens = new Map()

function scheduleEstimate(idx, delay = 320) {
  const e = files.value[idx]
  if (!e) return
  e.estSize = null
  const prev = estTimers.get(e.id)
  if (prev) clearTimeout(prev)
  estTimers.set(
    e.id,
    setTimeout(() => {
      estTimers.delete(e.id)
      const currentIdx = files.value.indexOf(e)
      if (currentIdx >= 0) estimateEntryAt(currentIdx)
    }, delay),
  )
}

async function estimateEntryAt(idx) {
  const e = files.value[idx]
  if (!e || !e.w) return
  const token = (estTokens.get(e.id) || 0) + 1
  estTokens.set(e.id, token)

  try {
    if (e.isPdf) {
      if (!e.pdfDoc) return
      const pdfEngine = await loadPdfEngine()
      const est = await pdfEngine.estimatePdfSize(e.pdfDoc, e.pages, e.settings)
      if (estTokens.get(e.id) !== token) return
      e.estSize = est
      return
    }

    if (!e.img) return
    const res = await estimateImageEntry(e, e.settings)
    if (estTokens.get(e.id) !== token) return
    e.estSize = res.size
    if (compareOpen.value && compareIdx.value === idx) {
      compareRevision.value += 1
    }
  } catch {
    if (estTokens.get(e.id) === token) {
      e.estSize = e.file.size
    }
  }
}

// ─── Editor Interactions ────────────────────────────────────────────────────

function selectFile(idx) {
  if (idx < 0 || idx >= files.value.length) return
  activeIdx.value = idx
}

function removeFile(idx) {
  const removed = files.value[idx]
  if (!removed) return
  if (removed.url && removed.url.startsWith('blob:')) {
    URL.revokeObjectURL(removed.url)
  }
  if (removed.pdfDoc) {
    try {
      removed.pdfDoc.destroy()
    } catch {
      // ignore
    }
  }
  const timer = estTimers.get(removed.id)
  if (timer) {
    clearTimeout(timer)
    estTimers.delete(removed.id)
  }

  files.value.splice(idx, 1)
  downloadedIds.value = downloadedIds.value.filter((id) => id !== removed.id)
  if (!files.value.length) {
    activeIdx.value = -1
    compareOpen.value = false
    selectiveDownloadOpen.value = false
    return
  }
  if (files.value.length <= 1) {
    selectiveDownloadOpen.value = false
  }
  if (activeIdx.value >= files.value.length) {
    activeIdx.value = files.value.length - 1
  } else if (activeIdx.value > idx) {
    activeIdx.value -= 1
  }
}

function resetAll() {
  files.value.forEach((e) => {
    if (e.url && e.url.startsWith('blob:')) URL.revokeObjectURL(e.url)
    if (e.pdfDoc) {
      try {
        e.pdfDoc.destroy()
      } catch {
        // ignore
      }
    }
  })
  estTimers.forEach((tId) => clearTimeout(tId))
  estTimers.clear()
  files.value = []
  downloadedIds.value = []
  activeIdx.value = -1
  compareOpen.value = false
  selectiveDownloadOpen.value = false
  progress.visible = false
  progress.pct = 0
  progress.label = ''
}

function onCustomWidthInput(rawVal) {
  const e = activeEntry.value
  if (!e) return
  const num = Math.max(1, parseInt(rawVal, 10) || 1)
  e.settings.rW = num
  if (e.settings.lockAspect && e.w && e.h) {
    e.settings.rH = Math.max(1, Math.round((num * e.h) / e.w))
  }
  scheduleEstimate(activeIdx.value, 420)
}

function onCustomHeightInput(rawVal) {
  const e = activeEntry.value
  if (!e) return
  const num = Math.max(1, parseInt(rawVal, 10) || 1)
  e.settings.rH = num
  if (e.settings.lockAspect && e.w && e.h) {
    e.settings.rW = Math.max(1, Math.round((num * e.w) / e.h))
  }
  scheduleEstimate(activeIdx.value, 420)
}

function setQuickMax(key, val) {
  const e = activeEntry.value
  if (!e) return
  e.settings[key] = val
  scheduleEstimate(activeIdx.value, 180)
}

function applyResizeRatioPreset(rp) {
  const e = activeEntry.value
  if (!e || e.isPdf) return
  e.settings.resizeMode = 'custom'
  e.settings.rW = rp.w
  e.settings.rH = rp.h
  e.settings.lockAspect = false
  if (!e.settings.fitMode) e.settings.fitMode = 'cover'
  scheduleEstimate(activeIdx.value, 140)
}

function swapCustomDims() {
  const e = activeEntry.value
  if (!e || e.isPdf) return
  const prevW = e.settings.rW || e.w || 1920
  const prevH = e.settings.rH || e.h || 1080
  e.settings.rW = prevH
  e.settings.rH = prevW
  e.settings.lockAspect = false
  scheduleEstimate(activeIdx.value, 140)
}

function resetToOriginalDims() {
  const e = activeEntry.value
  if (!e || e.isPdf) return
  e.settings.rW = e.w
  e.settings.rH = e.h
  e.settings.lockAspect = true
  e.settings.resizeMode = 'none'
  scheduleEstimate(activeIdx.value, 140)
}

function onGpsQuickPaste() {
  const parsed = parseGpsCoordinatePair(gpsQuickPaste.value)
  if (!parsed || !activeEntry.value) return
  activeEntry.value.settings.gpsLat = String(parsed.lat)
  activeEntry.value.settings.gpsLng = String(parsed.lng)
  showToast(`Đã nhận tọa độ GPS: ${parsed.lat}, ${parsed.lng}`, 'ok', 2600)
}

function fillCurrentLocation() {
  if (!navigator?.geolocation) {
    showToast('Trình duyệt không hỗ trợ lấy vị trí GPS tự động.', 'err')
    return
  }
  locatingGps.value = true
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      locatingGps.value = false
      if (!activeEntry.value) return
      const lat = Number(pos.coords.latitude.toFixed(6))
      const lng = Number(pos.coords.longitude.toFixed(6))
      activeEntry.value.settings.gpsLat = String(lat)
      activeEntry.value.settings.gpsLng = String(lng)
      gpsQuickPaste.value = `${lat}, ${lng}`
      showToast(`Đã điền tọa độ hiện tại: ${lat}, ${lng}`, 'ok')
    },
    () => {
      locatingGps.value = false
      showToast('Không thể lấy vị trí (bạn đã từ chối quyền định vị hoặc chưa bật HTTPS).', 'err')
    },
    { enableHighAccuracy: true, timeout: 8000 },
  )
}

// ─── Batch Apply ────────────────────────────────────────────────────────────

function applyCompressToAllImages() {
  const src = activeEntry.value
  if (!src || src.isPdf) return
  let applied = 0
  files.value.forEach((e, idx) => {
    if (e.isPdf || e === src) return
    e.settings.format = src.settings.format
    e.settings.quality = src.settings.quality
    e.settings.resizeMode = src.settings.resizeMode
    e.settings.pct = src.settings.pct
    e.settings.maxW = src.settings.maxW
    e.settings.maxH = src.settings.maxH
    e.settings.lockAspect = src.settings.lockAspect
    e.settings.fitMode = src.settings.fitMode || 'cover'
    e.settings.stripMetadata = src.settings.stripMetadata
    if (src.settings.resizeMode === 'custom') {
      e.settings.rW = src.settings.rW
      e.settings.rH =
        src.settings.lockAspect && e.w && e.h
          ? Math.max(1, Math.round((src.settings.rW * e.h) / e.w))
          : src.settings.rH
    }
    scheduleEstimate(idx, 120 + idx * 45)
    applied += 1
  })
  showToast(`Đã áp dụng cài đặt nén & resize cho ${applied + 1} ảnh.`, 'ok')
}

function applyCompressToAllPdfs() {
  const src = activeEntry.value
  if (!src || !src.isPdf) return
  let applied = 0
  files.value.forEach((e, idx) => {
    if (!e.isPdf || e === src) return
    e.settings.pdfDpi = src.settings.pdfDpi
    e.settings.pdfQ = src.settings.pdfQ
    e.settings.stripMetadata = src.settings.stripMetadata
    scheduleEstimate(idx, 160 + idx * 80)
    applied += 1
  })
  showToast(`Đã áp dụng cài đặt DPI & chất lượng cho ${applied + 1} file PDF.`, 'ok')
}

function applyMetadataToAllFiles() {
  const src = activeEntry.value
  if (!src) return
  files.value.forEach((e) => {
    if (e === src) return
    META_FIELD_KEYS.forEach((k) => {
      e.settings[k] = src.settings[k]
    })
    e.settings.rating = src.settings.rating
  })
  showToast(`Đã đồng bộ toàn bộ Metadata & GPS cho ${files.value.length} file.`, 'ok')
}

function clearActiveMetadata() {
  const e = activeEntry.value
  if (!e) return
  META_FIELD_KEYS.forEach((k) => {
    e.settings[k] = k === 'mCopyrightStatus' ? 'Unknown' : ''
  })
  e.settings.rating = 0
  gpsQuickPaste.value = ''
  showToast('Đã xóa trắng Metadata của file hiện tại.', 'info', 2400)
}

// ─── Before / After Compare Modal ───────────────────────────────────────────

function openCompareFor(idx) {
  const e = files.value[idx]
  if (!e || e.isPdf || !e.w) return
  compareIdx.value = idx
  compareOpen.value = true
}

function openCropFor(idx) {
  const e = files.value[idx]
  if (!e || e.isPdf || !e.w) return
  cropIdx.value = idx
  cropOpen.value = true
}

function onCropApplied(payload) {
  const e = cropEntry.value
  if (!e) return
  e.settings.rotate = payload.rotate || 0
  e.settings.flipH = Boolean(payload.flipH)
  e.settings.flipV = Boolean(payload.flipV)
  e.settings.crop = payload.crop || null
  // Update custom W/H defaults if user hasn't manually forced custom dimensions
  if (e.settings.resizeMode !== 'custom') {
    const base = getTransformedBaseDims(e.w, e.h, e.settings)
    e.settings.rW = base.w
    e.settings.rH = base.h
  }
  cropOpen.value = false
  scheduleEstimate(cropIdx.value, 120)
  showToast('Đã áp dụng cắt khung & xoay ảnh.', 'ok', 2400)
}

function clearActiveTransform() {
  const e = activeEntry.value
  if (!e || e.isPdf) return
  e.settings.rotate = 0
  e.settings.flipH = false
  e.settings.flipV = false
  e.settings.crop = null
  if (e.settings.resizeMode !== 'custom') {
    e.settings.rW = e.w
    e.settings.rH = e.h
  }
  scheduleEstimate(activeIdx.value, 140)
  showToast('Đã bỏ cắt / xoay, khôi phục khung ảnh gốc.', 'info', 2400)
}

async function onWmLogoFileChange(ev) {
  const file = ev.target?.files?.[0]
  if (ev.target) ev.target.value = ''
  if (!file || !activeEntry.value) return
  try {
    const dataUrl = await compressLogoToDataUrl(file, 600)
    activeEntry.value.settings.wmLogoDataUrl = dataUrl
    scheduleEstimate(activeIdx.value, 160)
    showToast(`Đã nạp Logo "${file.name}".`, 'ok', 2600)
  } catch (err) {
    showToast(err?.message || 'Không thể đọc file logo.', 'err')
  }
}

function applyWatermarkToAllImages() {
  const src = activeEntry.value
  if (!src || src.isPdf) return
  let applied = 0
  files.value.forEach((e, idx) => {
    if (e.isPdf || e === src) return
    e.settings.wmMode = src.settings.wmMode
    e.settings.wmLogoDataUrl = src.settings.wmLogoDataUrl
    e.settings.wmText = src.settings.wmText
    e.settings.wmTextColor = src.settings.wmTextColor
    e.settings.wmPosition = src.settings.wmPosition
    e.settings.wmX = src.settings.wmX ?? null
    e.settings.wmY = src.settings.wmY ?? null
    e.settings.wmScale = src.settings.wmScale
    e.settings.wmOpacity = src.settings.wmOpacity
    e.settings.wmMargin = src.settings.wmMargin
    e.settings.wmRadius = src.settings.wmRadius || 0
    scheduleEstimate(idx, 120 + idx * 45)
    applied += 1
  })
  showToast(`Đã áp dụng cấu hình Đóng dấu cho ${applied + 1} ảnh.`, 'ok')
}

function onCompareQualityChange(newQ) {
  const e = compareEntry.value
  if (!e) return
  e.settings.quality = newQ
  scheduleEstimate(compareIdx.value, 220)
}

function onCompareFormatChange(newFmt) {
  const e = compareEntry.value
  if (!e || e.isPdf) return
  e.settings.format = newFmt
  scheduleEstimate(compareIdx.value, 140)
}

// ─── Processing & Downloads ─────────────────────────────────────────────────

function previewOutputName(entry, idx) {
  return buildOutputFilename(entry, idx, renameOpts)
}

async function renderEntryToBlob(entry, onPdfPage) {
  if (entry.isPdf) {
    if (!entry.pdfDoc) throw new Error('PDF đang được đọc, vui lòng đợi giây lát.')
    const pdfEngine = await loadPdfEngine()
    return pdfEngine.buildCompressedPdfBlob(entry, entry.settings, onPdfPage)
  }
  const res = await processImageEntry(entry, entry.settings)
  return res.blob
}

async function downloadSingle(idx, { closeModalOnDone = false } = {}) {
  const e = files.value[idx]
  if (!e) return
  if (e.isPdf && !e.pdfDoc) {
    showToast('PDF đang được tải, vui lòng đợi giây lát.', 'err')
    return
  }

  busyOne.value = true
  busyOneLabel.value = 'Đang xử lý…'
  try {
    const blob = await renderEntryToBlob(e, (n, total) => {
      busyOneLabel.value = `Trang ${n}/${total}…`
    })
    const outName = buildOutputFilename(e, idx, renameOpts)
    triggerBlobDownload(blob, outName)
    e.estSize = blob.size
    markDownloaded(e.id)

    if (e.isPdf && blob.size >= e.file.size) {
      showToast(
        'Lưu ý: PDF mới không nhẹ hơn bản gốc. Hãy thử giảm DPI / chất lượng JPEG hoặc giữ bản gốc.',
        'info',
        5500,
      )
    } else {
      showToast(`Đã tải xuống: ${outName} (${formatBytes(blob.size)})`, 'ok')
    }
    if (closeModalOnDone) {
      selectiveDownloadOpen.value = false
    }
  } catch (err) {
    showToast(`Lỗi xử lý: ${err?.message || 'Không thể xuất file'}`, 'err')
  } finally {
    busyOne.value = false
    busyOneLabel.value = ''
  }
}

async function downloadZipForIndices(indices, { closeModalOnDone = false } = {}) {
  const validIndices = (indices || []).filter((i) => i >= 0 && i < files.value.length)
  if (!validIndices.length || busyGlobal.value) return
  busyGlobal.value = true
  progress.visible = true
  progress.pct = 4
  progress.label = 'Đang chuẩn bị đóng gói ZIP…'

  const zipItems = []
  const packedIds = []
  try {
    const total = validIndices.length
    for (let step = 0; step < total; step += 1) {
      const idx = validIndices[step]
      const e = files.value[idx]
      if (!e || (e.isPdf && !e.pdfDoc)) continue
      progress.pct = Math.round((step / total) * 86)
      progress.label = `Đang xử lý ${step + 1}/${total}: ${e.file.name}`
      await new Promise((r) => setTimeout(r, 12))

      const blob = await renderEntryToBlob(e, (n, pages) => {
        progress.pct = Math.round(((step + n / pages) / total) * 86)
        progress.label = `Đang nén ${step + 1}/${total}: ${e.file.name} (trang ${n}/${pages})`
      })
      e.estSize = blob.size
      const outName = buildOutputFilename(e, idx, renameOpts)
      zipItems.push({ name: outName, blob })
      packedIds.push(e.id)
    }

    if (!zipItems.length) {
      showToast('Chưa có file nào sẵn sàng để đóng gói.', 'err')
      return
    }

    progress.pct = 94
    progress.label = `Đang tạo gói ZIP (${zipItems.length} file)…`
    const zipBlob = await buildZipBlob(zipItems)
    const stamp = new Date().toISOString().slice(0, 10)
    const zipName =
      renameOpts.enabled && renameOpts.prefix.trim()
        ? `${renameOpts.prefix.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-')}-${stamp}.zip`
        : `optimized-media-${stamp}.zip`

    triggerBlobDownload(zipBlob, zipName)
    packedIds.forEach(markDownloaded)
    progress.pct = 100
    progress.label = 'Hoàn thành!'
    showToast(
      `Đã tải gói ZIP gồm ${zipItems.length} file (${formatBytes(zipBlob.size)})! Mở Photoshop → File Info để kiểm tra XMP.`,
      'ok',
      5200,
    )
    if (closeModalOnDone) {
      setTimeout(() => {
        selectiveDownloadOpen.value = false
      }, 420)
    }
  } catch (err) {
    showToast(`Lỗi tạo ZIP: ${err?.message || 'Không thành công'}`, 'err')
  } finally {
    setTimeout(() => {
      busyGlobal.value = false
      progress.visible = false
      progress.pct = 0
      progress.label = ''
    }, 550)
  }
}

async function downloadAllZip() {
  const allIndices = files.value.map((_, i) => i)
  await downloadZipForIndices(allIndices)
}

async function onDownloadSelectedFiles(indices) {
  const validIndices = (indices || []).filter((i) => i >= 0 && i < files.value.length)
  if (!validIndices.length) return
  if (validIndices.length === 1) {
    await downloadSingle(validIndices[0], { closeModalOnDone: true })
    return
  }
  await downloadZipForIndices(validIndices, { closeModalOnDone: true })
}

onBeforeUnmount(() => {
  clearTimeout(toastTimer)
  resetAll()
})
</script>

<style scoped>
.ic-workspace {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  overflow-x: clip;
}

.ic-hidden-input {
  display: none;
}

.ic-lbl {
  display: inline-flex !important;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.ic-lbl-inline {
  flex-direction: row !important;
  align-items: center;
  gap: 6px;
}

.ic-lock-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
}

.ic-preset-with-tip {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ic-preset-with-tip > :last-child {
  flex: 1;
  min-width: 0;
}

/* ─── Admin Private Preset Panel ─────────────────────────────────────────── */

.ic-admin-presets {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 20px 22px;
  margin-bottom: 22px;
  box-shadow: var(--shadow-sm);
}

.ic-ap-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}

.ic-ap-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.ic-ap-title-row h3 {
  margin: 0;
  font-size: 1.15rem;
  color: var(--navy);
}

.ic-ap-count {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 2px 9px;
  border-radius: 999px;
  background: var(--bg-cream-alt);
  color: var(--ink-muted);
}

.ic-ap-def-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 2px 9px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--bronze) 18%, transparent);
  color: var(--taupe);
}

.ic-ap-sub {
  margin: 4px 0 0;
  font-size: 0.82rem;
  color: var(--ink-muted);
}

.ic-ap-head-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.ic-ap-empty {
  margin-top: 14px;
  padding: 16px;
  border-radius: var(--radius-sm);
  background: var(--bg-cream);
  border: 1px dashed var(--border-strong);
  font-size: 0.84rem;
  color: var(--ink-muted);
  text-align: center;
}

.ic-ap-grid {
  margin-top: 14px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(260px, 100%), 1fr));
  gap: 12px;
}

.ic-ap-card {
  background: var(--bg-cream);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  transition: border-color 0.18s, box-shadow 0.18s;
}

.ic-ap-card:hover {
  border-color: var(--border-bronze);
}

.ic-ap-card.is-default {
  border-color: var(--bronze);
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--bronze) 28%, transparent);
}

.ic-ap-card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.ic-ap-card-info {
  min-width: 0;
  flex: 1;
}

.ic-ap-card-name {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  font-size: 0.86rem;
  color: var(--navy);
}

.ic-ap-card-note {
  margin: 3px 0 0;
  font-size: 0.75rem;
  color: var(--ink-subtle);
  line-height: 1.4;
}

.ic-ap-card-manage {
  display: flex;
  align-items: center;
  gap: 3px;
  flex-shrink: 0;
}

.ic-ap-ico {
  width: 26px;
  height: 26px;
  border-radius: 6px;
  border: 1px solid var(--border);
  background: var(--bg-surface);
  color: var(--ink-subtle);
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: all 0.15s;
}

.ic-ap-ico:hover {
  border-color: var(--bronze);
  color: var(--taupe);
}

.ic-ap-ico.is-star-on {
  background: var(--bronze);
  border-color: var(--bronze);
  color: #fff;
}

.ic-ap-ico--rm:hover {
  border-color: #b91c1c;
  color: #b91c1c;
}

.ic-ap-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.ic-mini-tag--def {
  background: var(--bronze);
  color: #fff;
}

.ic-ap-apply-row {
  display: flex;
  gap: 6px;
  margin-top: auto;
  padding-top: 6px;
  border-top: 1px solid var(--border);
}

.ic-ap-apply-btn {
  flex: 1;
  padding: 6px 8px;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  color: var(--navy);
  font-size: 0.74rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.16s;
}

.ic-ap-apply-btn:hover {
  border-color: var(--bronze);
  color: var(--taupe);
}

.ic-ap-apply-btn--all {
  background: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
  border-color: var(--btn-primary-bg);
}

.ic-ap-apply-btn--all:hover {
  filter: brightness(1.08);
  color: var(--btn-primary-ink);
}

/* ─── Drop Zone & Empty Pillars ──────────────────────────────────────────── */

.ic-dropzone {
  background: var(--bg-surface);
  border: 1.8px dashed var(--border-bronze);
  border-radius: var(--radius-lg);
  padding: 48px 26px;
  text-align: center;
  cursor: pointer;
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.ic-dropzone.is-over {
  border-color: var(--bronze);
  background: color-mix(in srgb, var(--bronze) 8%, var(--bg-surface));
  box-shadow: var(--card-shadow-hover-sm);
}

.ic-dz-icon {
  width: 66px;
  height: 66px;
  border-radius: 50%;
  background: color-mix(in srgb, var(--bronze) 14%, var(--bg-cream));
  border: 1px solid var(--border-bronze);
  color: var(--bronze);
  display: grid;
  place-items: center;
  margin-bottom: 6px;
}

.ic-dz-title {
  font-family: var(--font-display);
  font-size: clamp(1.32rem, 2.2vw, 1.75rem);
  color: var(--navy);
  margin: 0;
}

.ic-dz-sub {
  margin: 4px 0 0;
  font-size: 0.92rem;
  color: var(--ink-muted);
}

.ic-dz-sub strong {
  color: var(--taupe);
}

.ic-dz-note {
  margin: 0 0 12px;
  max-width: 640px;
  font-size: 0.83rem;
  color: var(--ink-subtle);
}

.ic-dz-default-hint {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: 2px 0 12px;
  padding: 5px 12px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--bronze) 14%, var(--bg-cream));
  color: var(--taupe);
  font-size: 0.8rem;
}

.ic-dz-cta {
  pointer-events: none;
}

.ic-pillars {
  margin-top: 24px;
}

.ic-pillar-card {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 22px 20px;
  box-shadow: var(--shadow-sm);
}

.ic-pillar-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--bronze) 14%, var(--bg-cream));
  border: 1px solid var(--border-bronze);
  color: var(--bronze);
  display: grid;
  place-items: center;
  margin-bottom: 12px;
}

.ic-pillar-card h3 {
  font-family: var(--font-display);
  font-size: 1.14rem;
  margin: 0 0 8px;
  color: var(--navy);
}

.ic-pillar-card p {
  margin: 0;
  font-size: 0.86rem;
  line-height: 1.64;
  color: var(--ink-muted);
}

/* ─── Main 3-Column Studio Layout ────────────────────────────────────────── */

.ic-layout {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr) 286px;
  gap: 20px;
  align-items: start;
  width: 100%;
  max-width: 100%;
  min-width: 0;
}

.ic-left,
.ic-right {
  position: sticky;
  top: calc(var(--header-h) + 18px);
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  max-width: 100%;
}

.ic-workspace.is-admin .ic-left,
.ic-workspace.is-admin .ic-right {
  top: 78px;
}

.ic-export-card {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 14px 16px;
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ic-export-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  font-size: 0.78rem;
  color: var(--ink-muted);
}

.ic-export-meta strong {
  color: var(--navy);
}

.ic-export-done-pill {
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 700;
  background: rgba(22, 138, 72, 0.14);
  color: #167943;
}

.ic-left.is-over {
  outline: 2px dashed var(--bronze);
  outline-offset: 6px;
  border-radius: var(--radius-md);
}

.ic-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.ic-section-label {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--ink-subtle);
}

.ic-total-pill {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(22, 138, 72, 0.14);
  color: #167943;
}

.ic-total-pill.is-bigger {
  background: rgba(217, 119, 6, 0.16);
  color: #b45309;
}

.ic-summary-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: var(--radius-sm);
  background: var(--bg-surface);
  border: 1px solid var(--border);
  font-size: 0.8rem;
}

.ic-mono-muted {
  color: var(--ink-subtle);
  text-decoration: line-through;
}

.ic-mono-new {
  color: #167943;
}

.ic-mono-new.is-bigger {
  color: #c2650c;
}

.ic-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
  max-height: calc(100vh - 230px);
  min-height: 120px;
  overflow-y: auto;
  padding-right: 2px;
}

.ic-item {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  overflow: hidden;
  cursor: pointer;
  box-shadow: var(--shadow-sm);
  transition: border-color 0.2s, box-shadow 0.2s;
}

.ic-item:hover {
  border-color: var(--border-bronze);
}

.ic-item.is-active {
  border-color: var(--bronze);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--bronze) 28%, transparent);
}

.ic-item__bar {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: transparent;
  transition: background 0.2s;
}

.ic-item.is-active .ic-item__bar {
  background: var(--bronze-grad);
}

.ic-item__thumb-wrap {
  position: relative;
  width: 56px;
  height: 58px;
  flex-shrink: 0;
  background: var(--bg-greige-soft);
}

.ic-item__thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.ic-item__pages {
  position: absolute;
  bottom: 3px;
  right: 3px;
  padding: 1px 5px;
  border-radius: 4px;
  background: rgba(13, 22, 34, 0.85);
  color: #fff;
  font-size: 0.62rem;
  font-weight: 700;
}

.ic-item__body {
  flex: 1 1 0;
  min-width: 0;
  overflow: hidden;
  padding: 7px 9px;
}

.ic-item__name {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--navy);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 3px;
}

.ic-item__sizes {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.72rem;
  margin-bottom: 4px;
}

.ic-orig {
  color: var(--ink-subtle);
  text-decoration: line-through;
}

.ic-arr {
  color: var(--ink-subtle);
}

.ic-est {
  font-weight: 700;
  color: #167943;
}

.ic-est.is-loading {
  color: var(--ink-subtle);
  animation: icBlink 0.9s infinite;
}

.ic-est.is-bigger {
  color: #c2650c;
}

.ic-item__badges {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}

.ic-fmt {
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  padding: 1px 6px;
  border-radius: 4px;
}

.ic-fmt--jpeg {
  background: rgba(37, 99, 235, 0.13);
  color: #2563eb;
}

.ic-fmt--webp {
  background: rgba(22, 138, 72, 0.14);
  color: #167943;
}

.ic-fmt--png {
  background: rgba(124, 58, 237, 0.14);
  color: #7c3aed;
}

.ic-fmt--pdf {
  background: rgba(185, 28, 28, 0.14);
  color: #b91c1c;
}

.ic-mini-tag {
  font-size: 0.6rem;
  font-weight: 700;
  padding: 1px 5px;
  border-radius: 4px;
}

.ic-mini-tag--xmp {
  background: color-mix(in srgb, var(--bronze) 20%, transparent);
  color: var(--taupe);
}

.ic-mini-tag--gps {
  background: rgba(14, 116, 144, 0.14);
  color: #0e7490;
}

.ic-mini-tag--clean {
  background: var(--bg-greige-soft);
  color: var(--ink-muted);
}

.ic-mini-tag--crop {
  background: rgba(180, 83, 9, 0.14);
  color: #b45309;
}

.ic-mini-tag--wm {
  background: rgba(30, 64, 175, 0.13);
  color: #1d4ed8;
}

.ic-mini-tag--done {
  background: rgba(22, 138, 72, 0.14);
  color: #167943;
}

.ic-crop-hd-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

/* Watermark Controls */
.ic-wm-logo-box {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background: var(--bg-cream);
  border: 1px solid var(--border);
}

.ic-wm-logo-preview {
  width: 76px;
  height: 76px;
  flex-shrink: 0;
  border-radius: 10px;
  border: 1px solid var(--border-strong);
  padding: 6px;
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

.ic-wm-logo-preview img {
  display: block;
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.ic-wm-sliders-box {
  padding: 14px 16px;
  border-radius: var(--radius-sm);
  background: var(--bg-cream);
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ic-wm-radius-row {
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

.ic-wm-radius-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 4px;
}

.ic-wm-radius-top label {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--navy);
}

.ic-wm-logo-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.ic-wm-colors {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  min-height: 44px;
}

.ic-color-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 11px;
  border-radius: 8px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  color: var(--navy);
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
}

.ic-color-chip.is-on {
  border-color: var(--bronze);
  background: color-mix(in srgb, var(--bronze) 15%, var(--bg-surface));
}

.ic-color-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 1px solid rgba(0, 0, 0, 0.25);
}

.ic-item__actions {
  display: flex;
  flex-direction: column;
  border-left: 1px solid var(--border);
  flex-shrink: 0;
}

.ic-icon-btn {
  background: transparent;
  border: none;
  padding: 6px 10px;
  color: var(--ink-subtle);
  cursor: pointer;
  display: grid;
  place-items: center;
  transition: color 0.15s, background 0.15s;
}

.ic-icon-btn + .ic-icon-btn {
  border-top: 1px solid var(--border);
}

.ic-icon-btn:hover {
  color: var(--bronze);
  background: color-mix(in srgb, var(--bronze) 10%, transparent);
}

.ic-icon-btn--dl:hover {
  color: #167943;
  background: rgba(22, 138, 72, 0.1);
}

.ic-icon-btn--rm:hover {
  color: #b91c1c;
  background: rgba(185, 28, 28, 0.1);
}

.ic-add-slot {
  width: 100%;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 1.5px dashed var(--border-strong);
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--ink-muted);
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.ic-add-slot:hover {
  border-color: var(--bronze);
  color: var(--taupe);
  background: color-mix(in srgb, var(--bronze) 8%, var(--bg-surface));
}

/* SEO Rename Box */
.ic-seo-box {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 12px 14px;
}

.ic-seo-fields {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ic-mini-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.ic-mini-field label {
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--ink-muted);
}

.ic-mini-field input {
  width: 100%;
  padding: 7px 10px;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  background: var(--bg-cream);
  color: var(--navy);
  font-size: 0.82rem;
  outline: none;
}

.ic-mini-field input:focus {
  border-color: var(--bronze);
}

.ic-check-inline {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 0.75rem;
  color: var(--ink-muted);
  cursor: pointer;
}

.ic-check-inline input {
  accent-color: var(--bronze);
}

.ic-seo-preview {
  font-size: 0.74rem;
  color: var(--ink-subtle);
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  align-items: center;
}

.ic-seo-preview code {
  color: var(--taupe);
  font-weight: 600;
  word-break: break-all;
}

/* Switch Control */
.ic-switch-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  cursor: pointer;
  user-select: none;
}

.ic-switch-row input {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
}

.ic-switch-ui {
  position: relative;
  width: 36px;
  height: 20px;
  border-radius: 999px;
  background: var(--border-strong);
  flex-shrink: 0;
  margin-top: 2px;
  transition: background 0.2s;
}

.ic-switch-ui::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
  transition: transform 0.2s;
}

.ic-switch-row input:checked + .ic-switch-ui {
  background: var(--bronze);
}

.ic-switch-row input:checked + .ic-switch-ui::after {
  transform: translateX(16px);
}

.ic-switch-lbl {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--navy);
}

.ic-switch-lbl small {
  font-size: 0.75rem;
  font-weight: 400;
  color: var(--ink-subtle);
}

.ic-list-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ic-full-btn {
  width: 100%;
}

.ic-prog-wrap {
  margin-top: 2px;
}

.ic-prog-track {
  height: 5px;
  border-radius: 999px;
  background: var(--border);
  overflow: hidden;
}

.ic-prog-fill {
  height: 100%;
  background: var(--bronze-grad);
  transition: width 0.22s ease;
}

.ic-prog-lbl {
  margin-top: 5px;
  font-size: 0.75rem;
  color: var(--ink-muted);
  text-align: center;
}

/* ─── Right Panel: Editor Card ───────────────────────────────────────────── */

.ic-editor-card {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}

.ic-editor-empty {
  padding: 84px 28px;
  text-align: center;
  color: var(--ink-subtle);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}

.ic-ed-head {
  padding: 16px 22px;
  background: var(--bg-cream-alt);
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.ic-ed-thumb-btn {
  position: relative;
  padding: 0;
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  overflow: hidden;
  width: 60px;
  height: 46px;
  flex-shrink: 0;
  background: var(--bg-greige-soft);
  cursor: pointer;
}

.ic-ed-thumb-btn:disabled {
  cursor: default;
}

.ic-ed-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.ic-ed-thumb-zoom {
  position: absolute;
  inset: 0;
  background: rgba(13, 22, 34, 0.52);
  color: #fff;
  display: grid;
  place-items: center;
  opacity: 0;
  transition: opacity 0.2s;
}

.ic-ed-thumb-btn:not(:disabled):hover .ic-ed-thumb-zoom {
  opacity: 1;
}

.ic-ed-info {
  flex: 1 1 200px;
  min-width: 0;
}

.ic-ed-fname {
  font-size: 0.96rem;
  font-weight: 700;
  color: var(--navy);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ic-ed-dim {
  font-size: 0.78rem;
  color: var(--ink-muted);
  margin-top: 2px;
}

.ic-ed-dim strong {
  color: var(--taupe);
}

.ic-ed-outname {
  margin-top: 3px;
  font-size: 0.74rem;
  color: var(--ink-subtle);
}

.ic-ed-outname code {
  color: var(--taupe);
  font-weight: 600;
}

.ic-ed-head-btns {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.ic-ed-body {
  padding: 22px;
}

/* Estimate Strip */
.ic-est-strip {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  padding: 12px 16px;
  border-radius: var(--radius-sm);
  background: var(--bg-cream);
  border: 1px solid var(--border);
  margin-bottom: 20px;
}

.ic-est-lbl {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--ink-subtle);
}

.ic-est-track {
  flex: 1;
  min-width: 70px;
  height: 7px;
  border-radius: 999px;
  background: var(--border);
  overflow: hidden;
}

.ic-est-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #1b8a4b, #38b76c);
  transition: width 0.35s ease;
}

.ic-est-fill.is-bigger {
  background: linear-gradient(90deg, #d97706, #f59e0b);
}

.ic-est-vals {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.84rem;
}

.ic-est-new {
  font-weight: 700;
  color: #167943;
}

.ic-est-new.is-bigger {
  color: #c2650c;
}

.ic-est-pct {
  font-size: 0.74rem;
  font-weight: 700;
  padding: 2px 9px;
  border-radius: 999px;
  background: rgba(22, 138, 72, 0.14);
  color: #167943;
}

.ic-est-pct.is-bigger {
  background: rgba(217, 119, 6, 0.16);
  color: #b45309;
}

/* Tabs */
.ic-tabs {
  display: flex;
  gap: 4px;
  border-bottom: 1.5px solid var(--border);
  margin-bottom: 22px;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  max-width: 100%;
}

.ic-tabs::-webkit-scrollbar {
  display: none;
}

.ic-tab-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 10px 18px;
  border: none;
  border-bottom: 2.5px solid transparent;
  margin-bottom: -1.5px;
  background: transparent;
  color: var(--ink-subtle);
  font-size: 0.86rem;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  transition: color 0.2s, border-color 0.2s;
}

.ic-tab-btn:hover {
  color: var(--navy);
}

.ic-tab-btn.is-on {
  color: var(--taupe);
  border-bottom-color: var(--bronze);
}

.ic-tab-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--bronze);
}

/* Form Sections & Grids */
.ic-form-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--taupe);
  padding-bottom: 8px;
  margin-bottom: 14px;
  border-bottom: 1px solid var(--border);
}

.ic-inline-action {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: 6px;
  border: 1px solid var(--border-bronze);
  background: color-mix(in srgb, var(--bronze) 10%, var(--bg-surface));
  color: var(--taupe);
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: none;
  cursor: pointer;
  transition: all 0.18s;
}

.ic-inline-action:hover:not(:disabled) {
  background: var(--bronze);
  color: #fff;
  border-color: var(--bronze);
}

.ic-inline-action--muted {
  border-color: var(--border-strong);
  background: transparent;
  color: var(--ink-muted);
}

.ic-g2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.ic-s2 {
  grid-column: 1 / -1;
}

.ic-divider {
  height: 1px;
  background: var(--border);
  margin: 18px 0;
}

/* Range Slider */
.ic-slider-row {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 44px;
}

.ic-range {
  flex: 1;
  min-height: auto !important;
  padding: 0 !important;
  border: none !important;
  background: transparent !important;
  box-shadow: none !important;
  accent-color: var(--bronze);
  cursor: pointer;
}

.ic-range:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.ic-slval {
  min-width: 46px;
  text-align: right;
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--taupe);
}

.ic-slval.is-dim {
  opacity: 0.45;
}

/* Resize Extras */
.ic-ratio-box {
  margin-bottom: 12px;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background: var(--bg-cream);
  border: 1px solid var(--border);
}

.ic-ratio-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 10px;
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--navy);
}

.ic-ratio-reset {
  background: none;
  border: none;
  padding: 0;
  font-size: 0.74rem;
  font-weight: 600;
  color: var(--taupe);
  text-decoration: underline;
  cursor: pointer;
}

.ic-ratio-reset:hover {
  color: var(--navy);
}

.ic-ratio-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(144px, 100%), 1fr));
  gap: 7px;
}

.ic-ratio-chip {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  padding: 7px 10px;
  border-radius: 8px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.16s, background 0.16s, transform 0.16s, box-shadow 0.16s;
}

.ic-ratio-chip:hover {
  border-color: var(--bronze);
  transform: translateY(-1px);
}

.ic-ratio-chip.is-on {
  border-color: var(--bronze);
  background: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
  box-shadow: 0 6px 16px rgba(13, 22, 34, 0.16);
}

.ic-ratio-tag {
  font-size: 0.66rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: var(--bronze);
}

.ic-ratio-chip.is-on .ic-ratio-tag {
  color: var(--bronze-bright);
}

.ic-ratio-dim {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--navy);
}

.ic-ratio-chip.is-on .ic-ratio-dim {
  color: var(--btn-primary-ink);
}

.ic-ratio-use {
  font-size: 0.67rem;
  color: var(--ink-subtle);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.ic-ratio-chip.is-on .ic-ratio-use {
  color: var(--btn-primary-ink);
  opacity: 0.82;
}

.ic-rx-box {
  padding: 14px 16px;
  border-radius: var(--radius-sm);
  background: var(--bg-cream);
  border: 1px solid var(--border);
}

.ic-fit-row {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.ic-fit-lbl {
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--navy);
}

.ic-fit-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.ic-dim-row {
  display: flex;
  align-items: flex-end;
  gap: 10px;
}

.ic-lock-btn {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  color: var(--ink-subtle);
  display: grid;
  place-items: center;
  flex-shrink: 0;
  cursor: pointer;
  transition: all 0.2s;
}

.ic-lock-btn.is-locked {
  border-color: var(--bronze);
  color: var(--taupe);
  background: color-mix(in srgb, var(--bronze) 14%, var(--bg-surface));
}

.ic-quick-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.ic-chip {
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  color: var(--ink-muted);
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.16s;
}

.ic-chip:hover {
  border-color: var(--bronze);
  color: var(--navy);
}

.ic-chip.is-on {
  background: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
  border-color: var(--btn-primary-bg);
}

/* Callouts */
.ic-callout {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  font-size: 0.82rem;
  line-height: 1.6;
  margin: 12px 0 16px;
}

.ic-callout-ico {
  flex-shrink: 0;
  margin-top: 2px;
}

.ic-callout-flex {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  flex: 1;
}

.ic-callout--warn {
  background: rgba(217, 119, 6, 0.11);
  border: 1px solid rgba(217, 119, 6, 0.34);
  color: var(--ink);
}

.ic-callout--warn .ic-callout-ico {
  color: #d97706;
}

.ic-callout--info {
  background: color-mix(in srgb, var(--bronze) 11%, var(--bg-cream));
  border: 1px solid var(--border-bronze);
  color: var(--ink);
}

.ic-callout--info .ic-callout-ico {
  color: var(--bronze);
}

.ic-callout--ok {
  background: rgba(22, 138, 72, 0.1);
  border: 1px solid rgba(22, 138, 72, 0.3);
  color: var(--ink);
}

.ic-callout--ok .ic-callout-ico {
  color: #168a48;
}

/* Metadata Toolbar & Presets */
.ic-meta-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background: var(--bg-cream);
  border: 1px solid var(--border);
  margin-bottom: 16px;
}

.ic-preset-select-wrap {
  flex: 1 1 220px;
  min-width: 0;
  max-width: 100%;
}

.ic-meta-toolbar-btns {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.ic-tool-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 7px 11px;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  color: var(--navy);
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.16s;
}

.ic-tool-btn:hover {
  border-color: var(--bronze);
  color: var(--taupe);
}

.ic-tool-btn--accent {
  border-color: var(--border-bronze);
  background: color-mix(in srgb, var(--bronze) 12%, var(--bg-surface));
  color: var(--taupe);
}

.ic-tool-btn--accent:hover {
  background: var(--bronze);
  color: #fff;
}

.ic-tool-btn--danger:hover {
  border-color: #b91c1c;
  color: #b91c1c;
}

.ic-save-preset-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  padding: 10px 12px;
  margin-bottom: 14px;
  border-radius: var(--radius-sm);
  background: var(--bg-cream-alt);
  border: 1px solid var(--border-bronze);
}

.ic-save-preset-bar input {
  flex: 1 1 220px;
  padding: 8px 12px;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  color: var(--navy);
  font-size: 0.84rem;
  outline: none;
}

.ic-save-preset-bar input:focus {
  border-color: var(--bronze);
}

/* Stars */
.ic-stars-row {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
}

.ic-stars {
  display: inline-flex;
  gap: 3px;
}

.ic-star {
  background: none;
  border: none;
  padding: 2px;
  font-size: 1.55rem;
  line-height: 1;
  color: var(--border-strong);
  cursor: pointer;
  transition: transform 0.12s, color 0.12s;
}

.ic-star.is-on {
  color: var(--bronze);
}

.ic-star:hover {
  transform: scale(1.16);
}

.ic-star-clear {
  background: none;
  border: none;
  font-size: 0.75rem;
  color: var(--ink-subtle);
  text-decoration: underline;
  cursor: pointer;
}

.ic-gps-hd-btns {
  display: flex;
  align-items: center;
  gap: 6px;
}

.ic-privacy-row {
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background: var(--bg-cream);
  border: 1px solid var(--border);
}

/* Toast */
.ic-toast {
  position: fixed;
  right: 22px;
  bottom: 24px;
  z-index: 160;
  max-width: 380px;
  padding: 13px 18px;
  border-radius: var(--radius-md);
  background: var(--band-deep, #0d1622);
  color: var(--ink-on-dark, #f4f0e8);
  border: 1px solid var(--border-bronze);
  font-size: 0.84rem;
  font-weight: 500;
  line-height: 1.5;
  box-shadow: 0 18px 42px rgba(0, 0, 0, 0.34);
}

.ic-toast.is-ok {
  border-color: #2ea562;
}

.ic-toast.is-err {
  border-color: #d14747;
}

.ic-toast-pop-enter-active,
.ic-toast-pop-leave-active {
  transition: opacity 0.24s ease, transform 0.24s ease;
}

.ic-toast-pop-enter-from,
.ic-toast-pop-leave-to {
  opacity: 0;
  transform: translateY(18px);
}

@keyframes icBlink {
  0%,
  100% {
    opacity: 0.35;
  }
  50% {
    opacity: 1;
  }
}

/* Responsive */
@media (max-width: 1199px) {
  .ic-layout {
    grid-template-columns: 272px minmax(0, 1fr);
  }
  .ic-right {
    grid-column: 1 / -1;
    position: static;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
    align-items: start;
  }
}

@media (max-width: 960px) {
  .ic-layout {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }
  .ic-left,
  .ic-right {
    position: static;
    width: 100%;
    max-width: 100%;
  }
  .ic-list {
    max-height: 290px;
  }
  .ic-right {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 640px) {
  .ic-admin-presets {
    padding: 14px;
  }
  .ic-dropzone {
    padding: 32px 16px;
  }
  .ic-g2 {
    grid-template-columns: minmax(0, 1fr);
  }
  .ic-ed-head {
    padding: 14px;
    gap: 10px;
  }
  .ic-ed-info {
    flex: 1 1 0;
    min-width: 0;
  }
  .ic-ed-head-btns {
    width: 100%;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .ic-ed-head-btns .btn {
    flex: 1 1 auto;
    padding: 9px 10px;
    font-size: 0.7rem;
    letter-spacing: 0.05em;
  }
  .ic-ed-body {
    padding: 14px;
  }
  .ic-tab-btn {
    padding: 9px 11px;
    font-size: 0.78rem;
  }
  .ic-ratio-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .ic-dim-row {
    flex-wrap: wrap;
    gap: 8px;
  }
  .ic-dim-row .field {
    flex: 1 1 110px !important;
    min-width: 0;
  }
  .ic-est-strip {
    padding: 10px 12px;
    gap: 8px;
  }
  .ic-meta-toolbar {
    padding: 10px 12px;
  }
  .ic-preset-select-wrap {
    flex: 1 1 100%;
    width: 100%;
  }
  .ic-toast {
    left: 14px;
    right: 14px;
    bottom: 84px;
    max-width: none;
  }
}
</style>
