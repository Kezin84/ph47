<template>
  <span
    ref="anchorRef"
    class="ht-wrap"
    @mouseenter="onMouseEnter"
    @mouseleave="onMouseLeave"
  >
    <button
      ref="btnRef"
      type="button"
      class="ht-btn"
      :class="{ 'is-open': isOpen }"
      :aria-label="ariaLabel || title || 'Giải thích mục này'"
      :aria-expanded="isOpen ? 'true' : 'false'"
      :aria-describedby="isOpen ? tipId : undefined"
      @click.prevent.stop="toggleTip"
      @focus="onFocus"
      @blur="onBlur"
    >
      ?
    </button>

    <Teleport to="body">
      <transition name="ht-pop">
        <div
          v-if="isOpen"
          ref="popRef"
          :id="tipId"
          role="tooltip"
          class="ht-popover"
          :class="`is-${placement}`"
          :style="popStyle"
          @mouseenter="cancelClose"
          @mouseleave="onMouseLeave"
          @click.stop
        >
          <strong v-if="title" class="ht-title">{{ title }}</strong>
          <p class="ht-text">{{ text }}</p>
        </div>
      </transition>
    </Teleport>
  </span>
</template>

<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

let seq = 0

const props = defineProps({
  title: { type: String, default: '' },
  text: { type: String, required: true },
  ariaLabel: { type: String, default: '' },
})

const tipId = `ph47-ht-${++seq}`
const anchorRef = ref(null)
const btnRef = ref(null)
const popRef = ref(null)
const isOpen = ref(false)
const pinnedByClick = ref(false)
const placement = ref('top')
const popStyle = ref({})

let closeTimer = null

function cancelClose() {
  if (closeTimer) {
    clearTimeout(closeTimer)
    closeTimer = null
  }
}

function updatePosition() {
  if (typeof window === 'undefined' || !btnRef.value) return
  const rect = btnRef.value.getBoundingClientRect()
  const vw = window.innerWidth
  const vh = window.innerHeight
  const pad = 12
  const gap = 9
  const maxW = Math.min(310, vw - pad * 2)
  const popEl = popRef.value
  const popW = popEl ? Math.min(popEl.offsetWidth || maxW, maxW) : maxW
  const popH = popEl ? popEl.offsetHeight || 96 : 96

  // Prefer above button; flip below if not enough room above
  const showBelow = rect.top - gap - popH < pad && vh - rect.bottom - gap > rect.top
  placement.value = showBelow ? 'bottom' : 'top'

  let left = rect.left + rect.width / 2 - popW / 2
  left = Math.max(pad, Math.min(vw - pad - popW, left))

  const top = showBelow
    ? Math.min(vh - pad - popH, rect.bottom + gap)
    : Math.max(pad, rect.top - gap - popH)

  popStyle.value = {
    position: 'fixed',
    top: `${Math.round(top)}px`,
    left: `${Math.round(left)}px`,
    maxWidth: `${Math.round(maxW)}px`,
    zIndex: 9995,
  }
}

function openTip() {
  cancelClose()
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('ph47-helptip-open', { detail: tipId }))
  }
  isOpen.value = true
  nextTick(() => {
    updatePosition()
    // Re-measure once rendered for exact height clamp
    requestAnimationFrame(updatePosition)
  })
}

function closeTip() {
  cancelClose()
  isOpen.value = false
  pinnedByClick.value = false
}

function onMouseEnter() {
  if (typeof window !== 'undefined' && window.matchMedia?.('(hover: none)').matches) return
  openTip()
}

function onMouseLeave() {
  if (pinnedByClick.value) return
  cancelClose()
  closeTimer = setTimeout(() => {
    isOpen.value = false
  }, 140)
}

function onFocus() {
  openTip()
}

function onBlur() {
  if (pinnedByClick.value) return
  closeTip()
}

function toggleTip() {
  if (isOpen.value && pinnedByClick.value) {
    closeTip()
  } else {
    pinnedByClick.value = true
    openTip()
  }
}

function onOtherTipOpen(ev) {
  if (ev.detail !== tipId && isOpen.value) {
    closeTip()
  }
}

function onDocPointerDown(ev) {
  if (!isOpen.value) return
  const target = ev.target
  if (anchorRef.value?.contains(target) || popRef.value?.contains(target)) return
  closeTip()
}

function onKeydown(ev) {
  if (ev.key === 'Escape' && isOpen.value) {
    closeTip()
  }
}

function onViewportChange() {
  if (isOpen.value) updatePosition()
}

onMounted(() => {
  window.addEventListener('ph47-helptip-open', onOtherTipOpen)
  document.addEventListener('pointerdown', onDocPointerDown, true)
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('scroll', onViewportChange, true)
  window.addEventListener('resize', onViewportChange)
})

onBeforeUnmount(() => {
  cancelClose()
  window.removeEventListener('ph47-helptip-open', onOtherTipOpen)
  document.removeEventListener('pointerdown', onDocPointerDown, true)
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('scroll', onViewportChange, true)
  window.removeEventListener('resize', onViewportChange)
})
</script>

<style scoped>
.ht-wrap {
  display: inline-flex;
  align-items: center;
  vertical-align: middle;
  flex-shrink: 0;
}

.ht-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 17px;
  height: 17px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid var(--border-strong, rgba(20, 32, 48, 0.24));
  background: color-mix(in srgb, var(--bg-cream, #f4f0e8) 85%, transparent);
  color: var(--ink-subtle, #7b7268);
  font-family: var(--font-sans, sans-serif);
  font-size: 0.66rem;
  font-weight: 800;
  line-height: 1;
  letter-spacing: 0;
  text-transform: none;
  cursor: pointer;
  transition: background 0.16s ease, border-color 0.16s ease, color 0.16s ease, transform 0.16s ease;
}

.ht-btn:hover,
.ht-btn:focus-visible,
.ht-btn.is-open {
  background: var(--bronze, #b88e5c);
  border-color: var(--bronze, #b88e5c);
  color: #ffffff;
  outline: none;
  transform: scale(1.06);
}
</style>

<style>
.ht-popover {
  padding: 11px 14px;
  border-radius: 10px;
  background: var(--band-deep, #0d1622);
  color: var(--ink-on-dark, #f4f0e8);
  border: 1px solid var(--border-bronze, rgba(184, 142, 92, 0.5));
  box-shadow: 0 16px 38px rgba(8, 13, 21, 0.42);
  font-family: var(--font-sans, sans-serif);
  font-size: 0.78rem;
  font-weight: 400;
  line-height: 1.55;
  letter-spacing: 0;
  text-transform: none;
  pointer-events: auto;
}

.ht-title {
  display: block;
  margin-bottom: 4px;
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--bronze-bright, #e5c99f);
}

.ht-text {
  margin: 0;
  color: var(--ink-on-dark, #f4f0e8);
  opacity: 0.94;
}

.ht-pop-enter-active,
.ht-pop-leave-active {
  transition: opacity 0.16s ease, transform 0.16s ease;
}

.ht-pop-enter-from,
.ht-pop-leave-to {
  opacity: 0;
  transform: translateY(4px);
}
</style>
