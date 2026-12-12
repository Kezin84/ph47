<template>
  <div :class="embedded ? 'pricing-embedded' : 'editor-card pricing-panel'">
    <div v-if="!embedded" class="editor-head">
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
    <div class="pricing-subblock" data-hl="home.pricingSlider" data-hl-sec="pricing" data-hl-label="Thanh kéo Khái toán m²">
      <h5>Cấu hình Thanh kéo Khái toán &amp; Hiển thị</h5>
      <div class="toggles-row">
        <label v-if="!embedded" class="check-card">
          <input v-model="pc.enabled" type="checkbox" style="width: auto" />
          <span>Hiển thị khối Bảng giá trên Trang Chủ</span>
        </label>
        <label class="check-card">
          <input v-model="pc.estimatorEnabled" type="checkbox" style="width: auto" />
          <span>Hiển thị Thanh kéo Khái toán theo diện tích</span>
        </label>
        <label class="check-card">
          <input v-model="pc.constructionEnabled" type="checkbox" style="width: auto" />
          <span>Bật tab Khái toán Chi phí Xây dựng Trọn gói</span>
        </label>
      </div>

      <div class="form-grid-3" style="margin-top: 12px">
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
          <label>Diện tích Min</label>
          <input v-model.number="pc.minArea" type="number" min="10" step="5" />
        </div>
        <div class="field" style="margin-bottom: 0">
          <label>Diện tích Max</label>
          <input v-model.number="pc.maxArea" type="number" min="50" step="10" />
        </div>
        <div class="field" style="margin-bottom: 0">
          <label>Bước nhảy</label>
          <input v-model.number="pc.step" type="number" min="1" step="1" />
        </div>
        <div class="field" style="margin-bottom: 0">
          <label>Mặc định</label>
          <input v-model.number="pc.defaultArea" type="number" min="10" step="5" />
        </div>
      </div>
    </div>

    <!-- Language Bar (only shown in standalone mode; embedded mode follows parent language bar) -->
    <div v-if="!embedded" class="cms-lang-bar">
      <span class="bar-label">Ngôn ngữ chữ của Gói &amp; Add-on:</span>
      <div class="lang-pills">
        <button
          v-for="item in LANG_LIST"
          :key="item.code"
          type="button"
          class="lang-pill"
          :class="{ 'is-active': activeLang === item.code }"
          @click="localLang = item.code"
        >
          <strong>{{ item.short }}</strong>
          <span>{{ item.label }}</span>
        </button>
      </div>
    </div>

    <!-- Block 1.5: Specific Time-Limited Promo Banner -->
    <div class="pricing-subblock" data-hl="home.pricingPromo" data-hl-sec="pricing" data-hl-label="Ưu đãi có hạn">
      <div class="sub-card__head">
        <div>
          <h5>Banner Ưu đãi cụ thể (trên Bảng giá)</h5>
          <small class="hint-txt">VD: “Giảm 50% phí thiết kế khi ký thi công trọn gói — 5 suất/tháng”.</small>
        </div>
        <label class="toggle-inline">
          <input v-model="pc.promoEnabled" type="checkbox" style="width: auto" />
          Hiển thị ưu đãi
        </label>
      </div>
      <div v-if="pc.promoEnabled !== false" class="form-grid-2">
        <div class="field">
          <label>Nhãn ngắn (Badge)</label>
          <input v-model="pc.promoBadge" placeholder="Ưu đãi tháng này" />
        </div>
        <div class="field">
          <label>Chữ nút bấm CTA</label>
          <input v-model="pc.promoCta" placeholder="Nhận suất ưu đãi ngay" />
        </div>
        <div class="field">
          <label>Tiêu đề ưu đãi *</label>
          <input v-model="pc.promoTitle" placeholder="Giảm 50% phí thiết kế khi ký hợp đồng thi công trọn gói" />
        </div>
        <div class="field" style="margin-bottom: 0">
          <label>Điều kiện / Thời hạn</label>
          <input v-model="pc.promoSub" placeholder="Áp dụng cho 5 khách hàng đầu tiên trong tháng..." />
        </div>
      </div>
    </div>

    <!-- Block 2: Packages CRUD -->
    <div class="pricing-subblock">
      <div class="sub-card__head">
        <div>
          <h5>Danh sách Gói Thiết kế ({{ pc.packages.length }} gói) — [{{ activeLang.toUpperCase() }}]</h5>
          <small class="hint-txt">Thêm/xóa số gói tùy ý. Nếu Giá Min = Giá Max sẽ hiện đúng 1 mức giá cố định.</small>
        </div>
        <button type="button" class="btn btn--primary btn--sm" @click="addPackage">
          <Plus :size="14" /> Thêm gói mới
        </button>
      </div>

      <div class="pkg-cards-grid">
        <div
          v-for="(pkg, idx) in pc.packages"
          :key="pkg.id || idx"
          class="pkg-edit-card"
          :data-hl="`home.pricingPkg.${idx}`"
          data-hl-sec="pricing"
          :data-hl-label="`Gói ${pkg.code || idx + 1}: ${pkg.name || ''}`"
        >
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

          <div class="form-grid-2">
            <div class="field">
              <label>Giá Min ({{ pc.currencySuffix }}/{{ pc.unit }})</label>
              <input v-model.number="pkg.minRate" type="number" step="5000" min="0" />
            </div>
            <div class="field">
              <label>Giá Max ({{ pc.currencySuffix }}/{{ pc.unit }})</label>
              <input v-model.number="pkg.maxRate" type="number" step="5000" min="0" />
            </div>
          </div>

          <div class="field">
            <label>Tên gói [{{ activeLang.toUpperCase() }}]</label>
            <input
              :value="getPkgField(pkg, 'name')"
              :placeholder="pkg.name"
              @input="setPkgField(pkg, 'name', $event.target.value)"
            />
          </div>
          <div class="field">
            <label>Nhãn giá hiển thị [{{ activeLang.toUpperCase() }}]</label>
            <input
              :value="getPkgField(pkg, 'priceLabel')"
              :placeholder="pkg.priceLabel || '140.000 – 160.000 ₫ / m²'"
              @input="setPkgField(pkg, 'priceLabel', $event.target.value)"
            />
          </div>
          <div class="field">
            <label>Phù hợp công trình [{{ activeLang.toUpperCase() }}]</label>
            <input
              :value="getPkgField(pkg, 'suitableFor')"
              :placeholder="pkg.suitableFor"
              @input="setPkgField(pkg, 'suitableFor', $event.target.value)"
            />
          </div>
          <div class="field" style="margin-bottom: 0">
            <label>Quyền lợi (mỗi dòng 1 ý) [{{ activeLang.toUpperCase() }}]</label>
            <textarea
              :value="getPkgFeaturesText(pkg)"
              rows="3"
              :placeholder="(pkg.features || []).join('\n')"
              @input="setPkgFeaturesText(pkg, $event.target.value)"
            ></textarea>
          </div>
        </div>
      </div>
    </div>

    <!-- Block 3: Optional Checkable Add-ons -->
    <div class="pricing-subblock" data-hl="home.pricingAddons" data-hl-sec="pricing" data-hl-label="Hạng mục cộng thêm (Add-ons)">
      <div class="sub-card__head">
        <div>
          <h5>Hạng mục cộng thêm tùy chọn (Add-ons) — [{{ activeLang.toUpperCase() }}]</h5>
          <small class="hint-txt">Khách tích chọn thêm trên thanh kéo để cộng thẳng đơn giá vào tổng khái toán.</small>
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
            style="flex: 1; min-width: 160px"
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

    <!-- Block 3.5: Turnkey Construction Cost Estimator Tiers -->
    <div v-if="pc.constructionEnabled !== false" class="pricing-subblock">
      <div class="sub-card__head">
        <div>
          <h5>Đơn giá Khái toán Xây dựng Trọn gói &amp; Nội thất (₫/m²)</h5>
          <small class="hint-txt">Dùng cho tab “Chi phí xây dựng trọn gói” trên trang chủ (tự nhân theo số tầng, móng, mái).</small>
        </div>
      </div>
      <div class="pkg-cards-grid">
        <div v-for="(tier, tIdx) in pc.constructionTiers" :key="tier.id || tIdx" class="pkg-edit-card">
          <div class="field">
            <label>Tên gói vật tư</label>
            <input v-model="tier.name" placeholder="Khá (Phổ biến)" />
          </div>
          <div class="form-grid-2">
            <div class="field">
              <label>Xây dựng Min (₫/m²)</label>
              <input v-model.number="tier.minRate" type="number" step="100000" min="1000000" />
            </div>
            <div class="field">
              <label>Xây dựng Max (₫/m²)</label>
              <input v-model.number="tier.maxRate" type="number" step="100000" min="1000000" />
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field">
              <label>Nội thất Min (₫/m²)</label>
              <input v-model.number="tier.interiorMinRate" type="number" step="100000" min="0" />
            </div>
            <div class="field">
              <label>Nội thất Max (₫/m²)</label>
              <input v-model.number="tier.interiorMaxRate" type="number" step="100000" min="0" />
            </div>
          </div>
          <div class="field" style="margin-bottom: 0">
            <label>Mô tả ngắn gói vật tư</label>
            <input v-model="tier.desc" placeholder="Vật tư thương hiệu tốt, thẩm mỹ sắc nét..." />
          </div>
        </div>
      </div>
    </div>

    <!-- Live Sanity Preview -->
    <div class="preview-strip">
      <strong>Xem nhanh phép tính tại {{ pc.defaultArea || 200 }} {{ pc.unit }}:</strong>
      <div class="preview-chips">
        <span v-for="pkg in pc.packages" :key="pkg.id" class="preview-chip">
          {{ getPkgField(pkg, 'name') || pkg.name || pkg.code }}:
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
import { ref, computed, watch } from 'vue'
import { Save, Plus } from 'lucide-vue-next'
import { LANG_LIST, DEFAULT_PRICING_CONFIG, DEFAULT_CONSTRUCTION_TIERS } from '../../shared/i18n.js'

const props = defineProps({
  settings: { type: Object, required: true },
  saving: { type: Boolean, default: false },
  hasChanges: { type: Boolean, default: false },
  embedded: { type: Boolean, default: false },
  externalLang: { type: String, default: '' },
})

defineEmits(['save'])

const localLang = ref('vi')
const activeLang = computed(() => props.externalLang || localLang.value)

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj))
}

function ensurePricingConfig() {
  if (!props.settings.pricingConfig || typeof props.settings.pricingConfig !== 'object') {
    props.settings.pricingConfig = deepClone(DEFAULT_PRICING_CONFIG)
  }
  const cfg = props.settings.pricingConfig
  if (!Array.isArray(cfg.packages)) cfg.packages = deepClone(DEFAULT_PRICING_CONFIG.packages)
  if (!Array.isArray(cfg.addons)) cfg.addons = deepClone(DEFAULT_PRICING_CONFIG.addons)
  if (!Array.isArray(cfg.constructionTiers) || !cfg.constructionTiers.length) {
    cfg.constructionTiers = deepClone(DEFAULT_CONSTRUCTION_TIERS)
  }
  if (cfg.enabled === undefined) cfg.enabled = true
  if (cfg.estimatorEnabled === undefined) cfg.estimatorEnabled = true
  if (cfg.constructionEnabled === undefined) cfg.constructionEnabled = true
  if (cfg.promoEnabled === undefined) cfg.promoEnabled = true
  if (cfg.promoBadge === undefined) cfg.promoBadge = DEFAULT_PRICING_CONFIG.promoBadge
  if (cfg.promoTitle === undefined) cfg.promoTitle = DEFAULT_PRICING_CONFIG.promoTitle
  if (cfg.promoSub === undefined) cfg.promoSub = DEFAULT_PRICING_CONFIG.promoSub
  if (cfg.promoCta === undefined) cfg.promoCta = DEFAULT_PRICING_CONFIG.promoCta
  if (!cfg.unit) cfg.unit = 'm²'
  if (!cfg.currencySuffix) cfg.currencySuffix = '₫'
}

watch(() => props.settings.pricingConfig, ensurePricingConfig, { immediate: true })

const pc = computed(() => props.settings.pricingConfig || DEFAULT_PRICING_CONFIG)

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
  if (activeLang.value === 'vi') return pkg[key] || ''
  return pkg.translations?.[activeLang.value]?.[key] || ''
}

function setPkgField(pkg, key, val) {
  if (activeLang.value === 'vi') {
    pkg[key] = val
    return
  }
  if (!pkg.translations) pkg.translations = {}
  if (!pkg.translations[activeLang.value]) pkg.translations[activeLang.value] = {}
  pkg.translations[activeLang.value][key] = val
}

function getPkgFeaturesText(pkg) {
  if (activeLang.value === 'vi') {
    return Array.isArray(pkg.features) ? pkg.features.join('\n') : ''
  }
  const arr = pkg.translations?.[activeLang.value]?.features
  return Array.isArray(arr) ? arr.join('\n') : ''
}

function setPkgFeaturesText(pkg, rawText) {
  const arr = rawText
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
  if (activeLang.value === 'vi') {
    pkg.features = arr
    return
  }
  if (!pkg.translations) pkg.translations = {}
  if (!pkg.translations[activeLang.value]) pkg.translations[activeLang.value] = {}
  pkg.translations[activeLang.value].features = arr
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
  if (activeLang.value === 'vi') return addon.label || ''
  return addon.translations?.[activeLang.value]?.label || ''
}

function setAddonLabel(addon, val) {
  if (activeLang.value === 'vi') {
    addon.label = val
    return
  }
  if (!addon.translations) addon.translations = {}
  if (!addon.translations[activeLang.value]) addon.translations[activeLang.value] = {}
  addon.translations[activeLang.value].label = val
}

function formatMoney(val) {
  return `${Math.round(val).toLocaleString('vi-VN')} ${pc.value.currencySuffix || '₫'}`
}
</script>

<style scoped>
.pricing-embedded {
  margin-top: 18px;
  padding-top: 18px;
  border-top: 1px dashed var(--border-strong);
  display: grid;
  gap: 18px;
}

.pricing-subblock {
  display: grid;
  gap: 8px;
}

.pricing-subblock h5 {
  margin: 0 0 4px;
  font-size: 0.86rem;
  font-weight: 700;
  color: var(--navy);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.panel-sub {
  margin: 4px 0 0;
  font-size: 0.86rem;
  color: var(--ink-muted);
}

.hint-txt {
  color: var(--ink-subtle);
  font-size: 0.78rem;
}

.toggles-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.check-card {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 13px;
  background: #fff;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--navy);
  cursor: pointer;
}

.form-grid-4 {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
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
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 12px;
}

.pkg-edit-card {
  padding: 14px;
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
  margin-bottom: 10px;
  border-bottom: 1px solid var(--border);
}

.addons-list {
  display: grid;
  gap: 8px;
}

.addon-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 9px 11px;
  background: #fff;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}

.addon-rate-wrap {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.8rem;
  color: var(--ink-muted);
}

.addon-rate-wrap input {
  width: 96px;
}

.preview-strip {
  padding: 12px 14px;
  background: var(--navy);
  color: var(--ink-on-dark);
  border-radius: var(--radius-sm);
  font-size: 0.82rem;
}

.preview-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.preview-chip {
  padding: 4px 10px;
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
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--navy);
  cursor: pointer;
}

.mini-ctrl {
  padding: 4px 8px;
  font-size: 0.74rem;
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
