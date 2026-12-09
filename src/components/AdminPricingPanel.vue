<template>
  <div class="editor-card pricing-panel">
    <div class="editor-head">
      <div>
        <h2>Bảng giá Thiết kế &amp; Khái toán Diện tích (Tùy chỉnh 100%)</h2>
        <p class="panel-sub">
          Tự do bật/tắt, chỉnh mốc diện tích thanh kéo, thêm/xóa số lượng gói không giới hạn, cấu hình hạng mục cộng thêm (Add-ons) và dịch 6 ngôn ngữ.
        </p>
      </div>
      <button
        v-if="hasChanges || saving"
        type="button"
        class="btn btn--primary"
        :disabled="saving"
        @click="$emit('save')"
      >
        <Save :size="15" /> {{ saving ? 'Đang lưu...' : 'Lưu Bảng giá & Khái toán' }}
      </button>
    </div>

    <!-- Block 1: Toggles & Slider Settings -->
    <div class="sub-card" style="margin-bottom: 20px">
      <h4>1. Cấu hình Thanh kéo Khái toán &amp; Hiển thị</h4>
      <div class="toggles-row">
        <label class="check-card">
          <input v-model="pc.enabled" type="checkbox" style="width: auto" />
          <span>Hiển thị khối Bảng giá trên Trang Chủ</span>
        </label>
        <label class="check-card">
          <input v-model="pc.estimatorEnabled" type="checkbox" style="width: auto" />
          <span>Hiển thị Thanh kéo Khái toán theo diện tích</span>
        </label>
      </div>

      <div class="form-grid-3" style="margin-top: 14px">
        <div class="field">
          <label>Khung đơn giá tóm tắt (trang Dự án)</label>
          <input v-model="settings.designPricingRange" placeholder="100.000 – 200.000 ₫ / m²" />
        </div>
        <div class="field">
          <label>Đơn vị diện tích</label>
          <input v-model="pc.unit" placeholder="m²" />
        </div>
        <div class="field">
          <label>Hậu tố tiền tệ</label>
          <input v-model="pc.currencySuffix" placeholder="₫" />
        </div>
      </div>

      <div class="form-grid-4">
        <div class="field" style="margin-bottom: 0">
          <label>Diện tích tối thiểu (Min)</label>
          <input v-model.number="pc.minArea" type="number" min="10" step="5" />
        </div>
        <div class="field" style="margin-bottom: 0">
          <label>Diện tích tối đa (Max)</label>
          <input v-model.number="pc.maxArea" type="number" min="50" step="10" />
        </div>
        <div class="field" style="margin-bottom: 0">
          <label>Bước nhảy (Step)</label>
          <input v-model.number="pc.step" type="number" min="1" step="1" />
        </div>
        <div class="field" style="margin-bottom: 0">
          <label>Mặc định ban đầu</label>
          <input v-model.number="pc.defaultArea" type="number" min="10" step="5" />
        </div>
      </div>
    </div>

    <!-- Language Bar for Packages & Add-ons copy -->
    <div class="cms-lang-bar">
      <span class="bar-label">Ngôn ngữ chữ của Gói &amp; Add-on:</span>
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

    <!-- Block 2: Packages CRUD -->
    <div class="sub-card" style="margin-bottom: 20px">
      <div class="sub-card__head">
        <div>
          <h4>2. Danh sách Gói Thiết kế ({{ pc.packages.length }} gói) — [{{ editLang.toUpperCase() }}]</h4>
          <small class="hint-txt">Có thể thêm 1, 2, 3, 4... gói tùy ý. Nếu Giá Min = Giá Max thì hiển thị đúng 1 mức giá cố định.</small>
        </div>
        <button type="button" class="btn btn--primary btn--sm" @click="addPackage">
          <Plus :size="14" /> Thêm gói mới
        </button>
      </div>

      <div class="pkg-cards-grid">
        <div v-for="(pkg, idx) in pc.packages" :key="pkg.id || idx" class="pkg-edit-card">
          <div class="pkg-edit-head">
            <div style="display: flex; align-items: center; gap: 8px">
              <input v-model="pkg.code" style="width: 52px; padding: 4px 8px; font-weight: 700" />
              <label class="toggle-inline">
                <input
                  type="radio"
                  name="recPkg"
                  :checked="pkg.recommended"
                  style="width: auto"
                  @change="setRecommended(idx)"
                />
                Nổi bật
              </label>
            </div>
            <div style="display: flex; gap: 4px">
              <button type="button" class="mini-ctrl" :disabled="idx === 0" @click="movePkg(idx, -1)">↑</button>
              <button type="button" class="mini-ctrl" :disabled="idx === pc.packages.length - 1" @click="movePkg(idx, 1)">↓</button>
              <button
                type="button"
                class="mini-ctrl mini-ctrl--danger"
                :disabled="pc.packages.length <= 1"
                @click="pc.packages.splice(idx, 1)"
              >
                Xóa
              </button>
            </div>
          </div>

          <!-- Shared Numeric Rates -->
          <div class="form-grid-2">
            <div class="field">
              <label>Đơn giá Min ({{ pc.currencySuffix }}/{{ pc.unit }})</label>
              <input v-model.number="pkg.minRate" type="number" step="5000" min="0" />
            </div>
            <div class="field">
              <label>Đơn giá Max ({{ pc.currencySuffix }}/{{ pc.unit }})</label>
              <input v-model.number="pkg.maxRate" type="number" step="5000" min="0" />
            </div>
          </div>

          <!-- Localized Fields -->
          <div class="field">
            <label>Tên gói [{{ editLang.toUpperCase() }}]</label>
            <input
              :value="getPkgField(pkg, 'name')"
              :placeholder="pkg.name"
              @input="setPkgField(pkg, 'name', $event.target.value)"
            />
          </div>
          <div class="field">
            <label>Nhãn giá hiển thị [{{ editLang.toUpperCase() }}]</label>
            <input
              :value="getPkgField(pkg, 'priceLabel')"
              :placeholder="pkg.priceLabel || '140.000 – 160.000 ₫ / m²'"
              @input="setPkgField(pkg, 'priceLabel', $event.target.value)"
            />
          </div>
          <div class="field">
            <label>Phù hợp công trình [{{ editLang.toUpperCase() }}]</label>
            <input
              :value="getPkgField(pkg, 'suitableFor')"
              :placeholder="pkg.suitableFor"
              @input="setPkgField(pkg, 'suitableFor', $event.target.value)"
            />
          </div>
          <div class="field" style="margin-bottom: 0">
            <label>Quyền lợi (mỗi dòng 1 ý) [{{ editLang.toUpperCase() }}]</label>
            <textarea
              :value="getPkgFeaturesText(pkg)"
              rows="4"
              :placeholder="(pkg.features || []).join('\n')"
              @input="setPkgFeaturesText(pkg, $event.target.value)"
            ></textarea>
          </div>
        </div>
      </div>
    </div>

    <!-- Block 3: Optional Checkable Add-ons -->
    <div class="sub-card" style="margin-bottom: 20px">
      <div class="sub-card__head">
        <div>
          <h4>3. Hạng mục cộng thêm tùy chọn (Add-ons trong Khái toán)</h4>
          <small class="hint-txt">Khách có thể tích chọn thêm trên thanh kéo để cộng thẳng đơn giá vào tổng khái toán.</small>
        </div>
        <button type="button" class="btn btn--outline btn--sm" @click="addAddon">
          <Plus :size="14" /> Thêm Add-on
        </button>
      </div>

      <div v-if="pc.addons.length" class="addons-list">
        <div v-for="(addon, idx) in pc.addons" :key="addon.id || idx" class="addon-row">
          <label class="toggle-inline">
            <input v-model="addon.enabled" type="checkbox" style="width: auto" /> Bật
          </label>
          <input
            :value="getAddonLabel(addon)"
            :placeholder="addon.label || 'VD: Thiết kế Nội thất 3D chi tiết'"
            style="flex: 1"
            @input="setAddonLabel(addon, $event.target.value)"
          />
          <div class="addon-rate-wrap">
            <span>+</span>
            <input v-model.number="addon.rateAdd" type="number" step="5000" min="0" />
            <span>{{ pc.currencySuffix }}/{{ pc.unit }}</span>
          </div>
          <button type="button" class="mini-ctrl mini-ctrl--danger" @click="pc.addons.splice(idx, 1)">Xóa</button>
        </div>
      </div>
      <p v-else class="hint-txt" style="margin: 6px 0 0">Chưa có hạng mục cộng thêm nào.</p>
    </div>

    <!-- Live Sanity Preview -->
    <div class="preview-strip">
      <strong>Xem nhanh phép tính tại {{ pc.defaultArea || 200 }} {{ pc.unit }}:</strong>
      <div class="preview-chips">
        <span v-for="pkg in pc.packages" :key="pkg.id" class="preview-chip">
          {{ pkg.name || pkg.code }}:
          <strong>
            {{ formatMoney((pc.defaultArea || 200) * (Number(pkg.minRate) || 0)) }}
            <template v-if="Number(pkg.maxRate) && Number(pkg.maxRate) !== Number(pkg.minRate)">
              – {{ formatMoney((pc.defaultArea || 200) * Number(pkg.maxRate)) }}
            </template>
          </strong>
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Save, Plus } from 'lucide-vue-next'
import { LANG_LIST, DEFAULT_PRICING_CONFIG } from '../../shared/i18n.js'

const props = defineProps({
  settings: { type: Object, required: true },
  saving: { type: Boolean, default: false },
  hasChanges: { type: Boolean, default: false },
})

defineEmits(['save'])

const editLang = ref('vi')

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj))
}

const pc = computed(() => {
  if (!props.settings.pricingConfig || typeof props.settings.pricingConfig !== 'object') {
    props.settings.pricingConfig = deepClone(DEFAULT_PRICING_CONFIG)
  }
  const cfg = props.settings.pricingConfig
  if (!Array.isArray(cfg.packages)) cfg.packages = deepClone(DEFAULT_PRICING_CONFIG.packages)
  if (!Array.isArray(cfg.addons)) cfg.addons = deepClone(DEFAULT_PRICING_CONFIG.addons)
  if (cfg.enabled === undefined) cfg.enabled = true
  if (cfg.estimatorEnabled === undefined) cfg.estimatorEnabled = true
  if (!cfg.unit) cfg.unit = 'm²'
  if (!cfg.currencySuffix) cfg.currencySuffix = '₫'
  return cfg
})

function addPackage() {
  const idx = pc.value.packages.length + 1
  pc.value.packages.push({
    id: `pkg-${Date.now().toString(36)}`,
    code: String(idx).padStart(2, '0'),
    name: `Gói Thiết kế ${idx}`,
    priceLabel: '120.000 – 150.000 ₫ / m²',
    minRate: 120000,
    maxRate: 150000,
    recommended: false,
    suitableFor: '',
    features: ['Khảo sát & bố trí mặt bằng công năng', 'Phối cảnh 3D & hồ sơ kỹ thuật thi công'],
    translations: {},
  })
}

function setRecommended(activeIdx) {
  pc.value.packages.forEach((p, i) => {
    p.recommended = i === activeIdx
  })
}

function movePkg(idx, delta) {
  const target = idx + delta
  if (target < 0 || target >= pc.value.packages.length) return
  const [row] = pc.value.packages.splice(idx, 1)
  pc.value.packages.splice(target, 0, row)
}

function getPkgField(pkg, key) {
  if (editLang.value === 'vi') return pkg[key] || ''
  return pkg.translations?.[editLang.value]?.[key] || ''
}

function setPkgField(pkg, key, val) {
  if (editLang.value === 'vi') {
    pkg[key] = val
    return
  }
  if (!pkg.translations) pkg.translations = {}
  if (!pkg.translations[editLang.value]) pkg.translations[editLang.value] = {}
  pkg.translations[editLang.value][key] = val
}

function getPkgFeaturesText(pkg) {
  if (editLang.value === 'vi') {
    return Array.isArray(pkg.features) ? pkg.features.join('\n') : ''
  }
  const arr = pkg.translations?.[editLang.value]?.features
  return Array.isArray(arr) ? arr.join('\n') : ''
}

function setPkgFeaturesText(pkg, rawText) {
  const arr = rawText
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
  if (editLang.value === 'vi') {
    pkg.features = arr
    return
  }
  if (!pkg.translations) pkg.translations = {}
  if (!pkg.translations[editLang.value]) pkg.translations[editLang.value] = {}
  pkg.translations[editLang.value].features = arr
}

function addAddon() {
  pc.value.addons.push({
    id: `addon-${Date.now().toString(36)}`,
    enabled: true,
    rateAdd: 30000,
    label: 'Hạng mục thiết kế cộng thêm',
    translations: {},
  })
}

function getAddonLabel(addon) {
  if (editLang.value === 'vi') return addon.label || ''
  return addon.translations?.[editLang.value]?.label || ''
}

function setAddonLabel(addon, val) {
  if (editLang.value === 'vi') {
    addon.label = val
    return
  }
  if (!addon.translations) addon.translations = {}
  if (!addon.translations[editLang.value]) addon.translations[editLang.value] = {}
  addon.translations[editLang.value].label = val
}

function formatMoney(val) {
  return `${Math.round(val).toLocaleString('vi-VN')} ${pc.value.currencySuffix || '₫'}`
}
</script>

<style scoped>
.panel-sub {
  margin: 4px 0 0;
  font-size: 0.86rem;
  color: var(--ink-muted);
}

.hint-txt {
  color: var(--ink-subtle);
  font-size: 0.8rem;
}

.toggles-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.check-card {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  background: #fff;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--navy);
  cursor: pointer;
}

.form-grid-4 {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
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
  margin-bottom: 18px;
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

.pkg-cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(310px, 1fr));
  gap: 14px;
}

.pkg-edit-card {
  padding: 16px;
  background: #fff;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}

.pkg-edit-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 10px;
  margin-bottom: 12px;
  border-bottom: 1px solid var(--border);
}

.addons-list {
  display: grid;
  gap: 10px;
}

.addon-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 10px 12px;
  background: #fff;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}

.addon-rate-wrap {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.82rem;
  color: var(--ink-muted);
}

.addon-rate-wrap input {
  width: 104px;
}

.preview-strip {
  padding: 14px 16px;
  background: var(--navy);
  color: var(--ink-on-dark);
  border-radius: var(--radius-sm);
  font-size: 0.84rem;
}

.preview-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.preview-chip {
  padding: 5px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(212, 176, 130, 0.35);
  font-variant-numeric: lining-nums tabular-nums;
}

.preview-chip strong {
  color: var(--bronze-bright);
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

.mini-ctrl--danger {
  color: #9f2d2d;
  border-color: rgba(159, 45, 45, 0.35);
}

@media (max-width: 900px) {
  .form-grid-4 {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
