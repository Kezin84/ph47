<template>
  <aside class="preview-shell" :class="{ 'is-fullscreen': fullscreen }">
    <div class="preview-toolbar">
      <div class="preview-toolbar__left">
        <span class="preview-dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="preview-live-dot" :class="{ 'is-ready': iframeReady }" :title="iframeReady ? 'Đang đồng bộ trực tiếp' : 'Đang tải trang thật...'"></span>
        <span class="preview-url" :title="previewPath">{{ previewPath }}</span>
      </div>

      <div class="preview-toolbar__right">
        <div class="vp-switch" role="group" aria-label="Chế độ xem">
          <button
            type="button"
            class="vp-btn"
            :class="{ 'is-active': viewport === 'desktop' }"
            title="Xem dạng Desktop (1360px)"
            @click="viewport = 'desktop'"
          >
            <Monitor :size="14" />
            <span>PC</span>
          </button>
          <button
            type="button"
            class="vp-btn"
            :class="{ 'is-active': viewport === 'mobile' }"
            title="Xem dạng Điện thoại (390px)"
            @click="viewport = 'mobile'"
          >
            <Smartphone :size="14" />
            <span>Mobile</span>
          </button>
        </div>

        <button
          type="button"
          class="vp-icon-btn"
          title="Tải lại khung xem trước"
          @click="reloadFrame"
        >
          <RotateCw :size="13" />
        </button>

        <button
          type="button"
          class="vp-icon-btn"
          :title="fullscreen ? 'Thu nhỏ' : 'Phóng to toàn màn hình'"
          @click="fullscreen = !fullscreen"
        >
          <Minimize2 v-if="fullscreen" :size="13" />
          <Maximize2 v-else :size="13" />
        </button>

        <a
          :href="previewPath"
          target="_blank"
          rel="noopener noreferrer"
          class="vp-icon-btn"
          title="Mở trang thật ở tab mới"
        >
          <ExternalLink :size="13" />
        </a>
      </div>
    </div>

    <div ref="stageRef" class="preview-stage" :class="{ 'is-mobile': viewport === 'mobile' }">
      <div
        class="preview-frame-holder"
        :class="{ 'is-mobile': viewport === 'mobile' }"
        :style="holderStyle"
      >
        <iframe
          ref="frameRef"
          :key="frameKey"
          :src="initialSrc"
          class="preview-iframe"
          :style="iframeStyle"
          title="Xem trước trực tiếp website PH47 DESIGN"
          @load="onFrameLoad"
        ></iframe>
      </div>

      <div v-if="!iframeReady" class="preview-loading">
        <span>Đang tải giao diện thật của website...</span>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { Monitor, Smartphone, ExternalLink, Maximize2, Minimize2, RotateCw } from 'lucide-vue-next'
import { localizePath } from '../../shared/i18n.js'

const props = defineProps({
  settings: { type: Object, required: true },
  editLang: { type: String, default: 'vi' },
  activePage: { type: String, default: 'home' },
})

const emit = defineEmits(['element-click'])

const PAGE_BASE_PATHS = {
  theme: '/',
  home: '/',
  about: '/gioi-thieu',
  projectsPage: '/du-an',
  productsPage: '/san-pham',
  blogPage: '/blog',
  fengShuiPage: '/phong-thuy',
  contactPage: '/lien-he',
}

const DESKTOP_WIDTH = 1360
const MOBILE_WIDTH = 390

const stageRef = ref(null)
const frameRef = ref(null)
const viewport = ref('desktop')
const fullscreen = ref(false)
const iframeReady = ref(false)
const frameKey = ref(0)

const stageWidth = ref(560)
const stageHeight = ref(640)

const previewPath = computed(() =>
  localizePath(PAGE_BASE_PATHS[props.activePage] || '/', props.editLang),
)

// Initial iframe src only changes when manually reloaded (navigation uses instant postMessage)
const initialSrc = ref(`${previewPath.value}?__preview=1`)

const targetWidth = computed(() => (viewport.value === 'mobile' ? MOBILE_WIDTH : DESKTOP_WIDTH))

const scale = computed(() => {
  const pad = viewport.value === 'mobile' ? 28 : 0
  const availW = Math.max(240, stageWidth.value - pad)
  if (viewport.value === 'mobile') {
    return Math.min(1, availW / MOBILE_WIDTH)
  }
  return Math.min(1, availW / DESKTOP_WIDTH)
})

const holderStyle = computed(() => {
  const w = Math.round(targetWidth.value * scale.value)
  const padY = viewport.value === 'mobile' ? 24 : 0
  const h = Math.max(420, stageHeight.value - padY)
  return {
    width: `${w}px`,
    height: `${h}px`,
  }
})

const iframeStyle = computed(() => {
  const padY = viewport.value === 'mobile' ? 24 : 0
  const availH = Math.max(420, stageHeight.value - padY)
  const unscaledH = Math.ceil(availH / scale.value)
  return {
    width: `${targetWidth.value}px`,
    height: `${unscaledH}px`,
    transform: `scale(${scale.value})`,
    transformOrigin: 'top left',
  }
})

function buildLiveSettingsPayload() {
  try {
    const clone = JSON.parse(JSON.stringify(props.settings))
    // Keep pricingConfig.enabled synced with home.visible.pricing during live preview
    if (clone.pricingConfig && clone.pageContent?.vi?.home?.visible) {
      clone.pricingConfig.enabled = clone.pageContent.vi.home.visible.pricing !== false
    }
    return clone
  } catch {
    return null
  }
}

function postToFrame(payload) {
  const win = frameRef.value?.contentWindow
  if (!win || typeof window === 'undefined') return
  try {
    win.postMessage(payload, window.location.origin)
  } catch {
    // ignore cross-origin or unloading frame errors
  }
}

let pushTimer = null
function syncSettingsToFrame(immediate = false) {
  if (pushTimer) clearTimeout(pushTimer)
  const run = () => {
    const payload = buildLiveSettingsPayload()
    if (payload) {
      postToFrame({ type: 'PH47_PREVIEW_SETTINGS', settings: payload })
    }
  }
  if (immediate) run()
  else pushTimer = setTimeout(run, 220)
}

function navigateFrame(path) {
  postToFrame({ type: 'PH47_PREVIEW_NAVIGATE', path })
}

function scrollToSection(sectionId) {
  if (!sectionId || props.activePage !== 'home') return
  postToFrame({ type: 'PH47_PREVIEW_SCROLL', sectionId })
}

function highlightField({ fieldKey = '', sectionId = '', label = '' } = {}) {
  postToFrame({ type: 'PH47_PREVIEW_HIGHLIGHT', fieldKey, sectionId, label })
}

function clearHighlight() {
  postToFrame({ type: 'PH47_PREVIEW_CLEAR_HIGHLIGHT' })
}

function onFrameLoad() {
  iframeReady.value = true
  syncSettingsToFrame(true)
  navigateFrame(previewPath.value)
}

function reloadFrame() {
  iframeReady.value = false
  initialSrc.value = `${previewPath.value}?__preview=1`
  frameKey.value += 1
}

function onWindowMessage(event) {
  if (event.origin !== window.location.origin) return
  if (event.data?.type === 'PH47_PREVIEW_READY') {
    iframeReady.value = true
    syncSettingsToFrame(true)
    navigateFrame(previewPath.value)
  } else if (event.data?.type === 'PH47_PREVIEW_ELEMENT_CLICK') {
    emit('element-click', event.data)
  }
}

function onKeyDown(e) {
  if (e.key === 'Escape' && fullscreen.value) {
    fullscreen.value = false
  }
}

function measureStage() {
  if (!stageRef.value) return
  const rect = stageRef.value.getBoundingClientRect()
  if (rect.width > 0) stageWidth.value = rect.width
  if (rect.height > 0) stageHeight.value = rect.height
}

let resizeObs = null

watch(
  () => props.settings,
  () => {
    if (iframeReady.value) syncSettingsToFrame(false)
  },
  { deep: true },
)

watch(
  () => props.activePage,
  (page) => {
    if (page === 'theme' && iframeReady.value) clearHighlight()
  },
)

watch(previewPath, (nextPath) => {
  if (iframeReady.value) {
    navigateFrame(nextPath)
    syncSettingsToFrame(true)
  }
})

watch(fullscreen, () => {
  nextTick(() => {
    measureStage()
    setTimeout(measureStage, 80)
  })
})

onMounted(() => {
  window.addEventListener('message', onWindowMessage)
  window.addEventListener('keydown', onKeyDown)
  measureStage()
  if (typeof ResizeObserver !== 'undefined' && stageRef.value) {
    resizeObs = new ResizeObserver(measureStage)
    resizeObs.observe(stageRef.value)
  }
})

onUnmounted(() => {
  if (pushTimer) clearTimeout(pushTimer)
  window.removeEventListener('message', onWindowMessage)
  window.removeEventListener('keydown', onKeyDown)
  if (resizeObs) resizeObs.disconnect()
})

defineExpose({ scrollToSection, highlightField, clearHighlight })
</script>

<style scoped>
.preview-shell {
  position: sticky;
  top: 76px;
  display: flex;
  flex-direction: column;
  height: calc(100vh - 96px);
  min-height: 580px;
  background: #1a2433;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-md);
}

.preview-shell.is-fullscreen {
  position: fixed;
  inset: 14px;
  top: 14px;
  z-index: 120;
  height: auto;
  min-height: 0;
  box-shadow: 0 24px 80px rgba(8, 14, 22, 0.55);
}

.preview-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 12px;
  background: var(--navy-deep);
  color: var(--ink-on-dark);
  border-bottom: 1px solid rgba(212, 176, 130, 0.28);
  flex-shrink: 0;
}

.preview-toolbar__left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.preview-dots {
  display: inline-flex;
  gap: 4px;
}

.preview-dots i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(244, 240, 232, 0.3);
}

.preview-dots i:first-child {
  background: #d4b082;
}

.preview-live-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #d97706;
  flex-shrink: 0;
}

.preview-live-dot.is-ready {
  background: #22c55e;
  box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.22);
}

.preview-url {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.72rem;
  color: rgba(244, 240, 232, 0.88);
  background: rgba(255, 255, 255, 0.08);
  padding: 3px 9px;
  border-radius: 999px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.preview-toolbar__right {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.vp-switch {
  display: inline-flex;
  background: rgba(255, 255, 255, 0.08);
  padding: 2px;
  border-radius: 5px;
}

.vp-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: rgba(244, 240, 232, 0.72);
  font-size: 0.7rem;
  font-weight: 600;
  cursor: pointer;
}

.vp-btn.is-active {
  background: var(--bronze);
  color: #fff;
}

.vp-icon-btn {
  width: 26px;
  height: 26px;
  border-radius: 4px;
  border: 1px solid rgba(244, 240, 232, 0.22);
  background: transparent;
  color: var(--bronze-light);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.vp-icon-btn:hover {
  border-color: var(--bronze-light);
  background: rgba(212, 176, 130, 0.14);
}

.preview-stage {
  position: relative;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  background: #0f1826;
}

.preview-stage.is-mobile {
  padding: 12px 10px;
  background: radial-gradient(circle at 50% 20%, #243347 0%, #0f1826 100%);
}

.preview-frame-holder {
  position: relative;
  overflow: hidden;
  background: #f4f0e8;
}

.preview-frame-holder.is-mobile {
  border-radius: 22px;
  border: 6px solid #0b111b;
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.45);
}

.preview-iframe {
  border: 0;
  display: block;
  background: #f4f0e8;
}

.preview-loading {
  position: absolute;
  inset: 0;
  background: rgba(13, 22, 34, 0.78);
  color: var(--bronze-light);
  display: grid;
  place-items: center;
  font-size: 0.84rem;
  font-weight: 500;
  pointer-events: none;
}

@media (max-width: 1279px) {
  .preview-shell:not(.is-fullscreen) {
    position: static;
    height: 620px;
  }
}
</style>
