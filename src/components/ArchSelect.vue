<template>
  <div
    ref="rootRef"
    class="arch-select"
    :class="[
      `arch-select--${variant}`,
      { 'is-open': isOpen, 'is-disabled': disabled },
    ]"
  >
    <button
      ref="triggerRef"
      type="button"
      class="arch-select__trigger"
      role="combobox"
      :aria-expanded="isOpen ? 'true' : 'false'"
      aria-haspopup="listbox"
      :aria-controls="listboxId"
      :aria-label="ariaLabel || undefined"
      :disabled="disabled"
      @click="toggleOpen"
      @keydown="onTriggerKeydown"
    >
      <template v-if="selectedOption?.shortLabel">
        <span class="arch-select__label arch-select__label--full">
          {{ displayLabel }}
        </span>
        <span class="arch-select__label arch-select__label--short">
          {{ selectedOption.shortLabel }}
        </span>
      </template>
      <span
        v-else
        class="arch-select__label"
        :class="{ 'is-placeholder': !selectedOption }"
      >
        {{ displayLabel }}
      </span>
      <ChevronDown :size="variant === 'mini' ? 13 : 15" class="arch-select__chevron" aria-hidden="true" />
    </button>

    <Teleport to="body">
      <transition name="arch-select-pop">
        <div
          v-if="isOpen"
          ref="menuRef"
          :id="listboxId"
          role="listbox"
          class="arch-select-menu"
          :class="{ 'is-top': placement === 'top', 'is-grid': columns > 1 }"
          :style="menuStyle"
          tabindex="-1"
          @keydown="onMenuKeydown"
        >
          <div
            class="arch-select-menu__list"
            :style="columns > 1 ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` } : undefined"
          >
            <button
              v-for="(opt, idx) in normalizedOptions"
              :key="`opt-${String(opt.value)}-${idx}`"
              type="button"
              role="option"
              class="arch-select-opt"
              :class="{
                'is-selected': isSameValue(opt.value, modelValue),
                'is-focused': focusedIndex === idx,
              }"
              :aria-selected="isSameValue(opt.value, modelValue) ? 'true' : 'false'"
              :data-opt-idx="idx"
              @mouseenter="focusedIndex = idx"
              @click="selectOption(opt)"
            >
              <span class="arch-select-opt__text">{{ opt.label }}</span>
              <Check
                v-if="isSameValue(opt.value, modelValue)"
                :size="14"
                class="arch-select-opt__check"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </transition>
    </Teleport>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Check, ChevronDown } from 'lucide-vue-next'

let instanceSeq = 0

const props = defineProps({
  modelValue: {
    type: [String, Number],
    default: '',
  },
  options: {
    type: Array,
    default: () => [],
  },
  ariaLabel: {
    type: String,
    default: '',
  },
  placeholder: {
    type: String,
    default: '',
  },
  variant: {
    type: String,
    default: 'standalone', // 'standalone' | 'segmented' | 'mini'
  },
  minMenuWidth: {
    type: Number,
    default: 0,
  },
  columns: {
    type: Number,
    default: 1,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue', 'change'])

const uid = `ph47-sel-${++instanceSeq}`
const listboxId = `${uid}-list`

const rootRef = ref(null)
const triggerRef = ref(null)
const menuRef = ref(null)
const isOpen = ref(false)
const placement = ref('bottom')
const focusedIndex = ref(-1)
const menuStyle = ref({})

let typeBuffer = ''
let typeTimer = null

const normalizedOptions = computed(() =>
  (props.options || []).map((item) => {
    if (item && typeof item === 'object') {
      return {
        value: item.value,
        label: String(item.label ?? item.value ?? ''),
        shortLabel: item.shortLabel ? String(item.shortLabel) : '',
      }
    }
    return { value: item, label: String(item ?? ''), shortLabel: '' }
  }),
)

function isSameValue(a, b) {
  return a === b || String(a) === String(b)
}

const selectedIndex = computed(() =>
  normalizedOptions.value.findIndex((o) => isSameValue(o.value, props.modelValue)),
)

const selectedOption = computed(() =>
  selectedIndex.value >= 0 ? normalizedOptions.value[selectedIndex.value] : null,
)

const displayLabel = computed(() => {
  if (selectedOption.value) return selectedOption.value.label
  return props.placeholder || normalizedOptions.value[0]?.label || ''
})

function updateMenuPosition() {
  if (typeof window === 'undefined' || !triggerRef.value) return
  const rect = triggerRef.value.getBoundingClientRect()
  const vw = window.innerWidth
  const vh = window.innerHeight
  const gap = 6
  const maxMenuH = 276
  const spaceBelow = vh - rect.bottom - gap - 12
  const spaceAbove = rect.top - gap - 12

  const openUp = spaceBelow < 200 && spaceAbove > spaceBelow
  placement.value = openUp ? 'top' : 'bottom'

  const naturalWidth = Math.max(rect.width, props.minMenuWidth || 0)
  const clampedWidth = Math.min(naturalWidth, vw - 24)
  let left = rect.left
  if (left + clampedWidth > vw - 12) {
    left = Math.max(12, vw - 12 - clampedWidth)
  }
  if (left < 12) left = 12

  const availH = Math.max(140, Math.min(maxMenuH, openUp ? spaceAbove : spaceBelow))

  const style = {
    position: 'fixed',
    left: `${Math.round(left)}px`,
    width: `${Math.round(clampedWidth)}px`,
    maxHeight: `${Math.round(availH)}px`,
    zIndex: 9990,
  }

  if (openUp) {
    style.bottom = `${Math.round(vh - rect.top + gap)}px`
  } else {
    style.top = `${Math.round(rect.bottom + gap)}px`
  }

  menuStyle.value = style
}

function scrollOptionIntoView(idx, align = 'center') {
  if (!menuRef.value || idx < 0) return
  const el = menuRef.value.querySelector(`[data-opt-idx="${idx}"]`)
  if (!el) return
  const container = menuRef.value
  const elTop = el.offsetTop
  const elBottom = elTop + el.offsetHeight
  if (align === 'center') {
    container.scrollTop = Math.max(0, elTop - (container.clientHeight - el.offsetHeight) / 2)
  } else if (elTop < container.scrollTop) {
    container.scrollTop = Math.max(0, elTop - 6)
  } else if (elBottom > container.scrollTop + container.clientHeight) {
    container.scrollTop = elBottom - container.clientHeight + 6
  }
}

function openMenu() {
  if (props.disabled || isOpen.value) return
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('ph47-arch-select-open', { detail: uid }))
  }
  isOpen.value = true
  focusedIndex.value = selectedIndex.value >= 0 ? selectedIndex.value : 0
  updateMenuPosition()
  nextTick(() => {
    updateMenuPosition()
    scrollOptionIntoView(focusedIndex.value, 'center')
  })
}

function closeMenu(restoreFocus = false) {
  if (!isOpen.value) return
  isOpen.value = false
  if (restoreFocus && triggerRef.value) {
    triggerRef.value.focus()
  }
}

function toggleOpen() {
  if (isOpen.value) closeMenu()
  else openMenu()
}

function selectOption(opt) {
  if (!opt) return
  emit('update:modelValue', opt.value)
  emit('change', opt.value)
  closeMenu(true)
}

function moveFocus(delta) {
  const total = normalizedOptions.value.length
  if (!total) return
  const cur = focusedIndex.value < 0 ? 0 : focusedIndex.value
  const next = Math.max(0, Math.min(total - 1, cur + delta))
  focusedIndex.value = next
  nextTick(() => scrollOptionIntoView(next, 'nearest'))
}

function handleTypeAhead(key) {
  if (key.length !== 1 || key === ' ') return false
  typeBuffer += key.toLowerCase()
  if (typeTimer) clearTimeout(typeTimer)
  typeTimer = setTimeout(() => {
    typeBuffer = ''
  }, 650)
  const idx = normalizedOptions.value.findIndex((o) =>
    o.label.toLowerCase().includes(typeBuffer),
  )
  if (idx >= 0) {
    focusedIndex.value = idx
    if (isOpen.value) {
      nextTick(() => scrollOptionIntoView(idx, 'center'))
    } else {
      selectOption(normalizedOptions.value[idx])
    }
    return true
  }
  return false
}

function onTriggerKeydown(e) {
  if (props.disabled) return
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    if (!isOpen.value) openMenu()
    else moveFocus(1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    if (!isOpen.value) openMenu()
    else moveFocus(-1)
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    if (isOpen.value && focusedIndex.value >= 0) {
      selectOption(normalizedOptions.value[focusedIndex.value])
    } else {
      openMenu()
    }
  } else if (e.key === 'Escape') {
    if (isOpen.value) {
      e.preventDefault()
      closeMenu(true)
    }
  } else if (e.key === 'Home' && isOpen.value) {
    e.preventDefault()
    focusedIndex.value = 0
    nextTick(() => scrollOptionIntoView(0, 'nearest'))
  } else if (e.key === 'End' && isOpen.value) {
    e.preventDefault()
    focusedIndex.value = Math.max(0, normalizedOptions.value.length - 1)
    nextTick(() => scrollOptionIntoView(focusedIndex.value, 'nearest'))
  } else if (e.key === 'Tab') {
    closeMenu(false)
  } else if (!e.ctrlKey && !e.metaKey && !e.altKey) {
    handleTypeAhead(e.key)
  }
}

function onMenuKeydown(e) {
  onTriggerKeydown(e)
}

function onDocumentPointerDown(e) {
  if (!isOpen.value) return
  const target = e.target
  if (rootRef.value?.contains(target)) return
  if (menuRef.value?.contains(target)) return
  closeMenu(false)
}

function onOtherSelectOpen(e) {
  if (e.detail !== uid && isOpen.value) {
    closeMenu(false)
  }
}

function onViewportChange(e) {
  if (!isOpen.value) return
  if (e?.type === 'scroll' && menuRef.value && (e.target === menuRef.value || menuRef.value.contains(e.target))) {
    return
  }
  updateMenuPosition()
}

watch(isOpen, (open) => {
  if (typeof window === 'undefined') return
  if (open) {
    window.addEventListener('resize', onViewportChange, { passive: true })
    window.addEventListener('scroll', onViewportChange, { capture: true, passive: true })
  } else {
    window.removeEventListener('resize', onViewportChange)
    window.removeEventListener('scroll', onViewportChange, { capture: true })
  }
})

onMounted(() => {
  if (typeof window === 'undefined') return
  document.addEventListener('pointerdown', onDocumentPointerDown)
  window.addEventListener('ph47-arch-select-open', onOtherSelectOpen)
})

onBeforeUnmount(() => {
  if (typeTimer) clearTimeout(typeTimer)
  if (typeof window === 'undefined') return
  document.removeEventListener('pointerdown', onDocumentPointerDown)
  window.removeEventListener('ph47-arch-select-open', onOtherSelectOpen)
  window.removeEventListener('resize', onViewportChange)
  window.removeEventListener('scroll', onViewportChange, { capture: true })
})
</script>

<style scoped>
.arch-select {
  position: relative;
  width: 100%;
  min-width: 0;
}

.arch-select__trigger {
  width: 100%;
  min-width: 0;
  height: 44px;
  padding: 0 12px 0 13px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  background-color: var(--bg-surface);
  color: var(--navy);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  font-family: var(--font-sans);
  font-variant-numeric: lining-nums tabular-nums;
  font-size: 0.88rem;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  outline: none;
  transition:
    border-color 0.22s ease,
    box-shadow 0.22s ease,
    background-color 0.22s ease,
    color 0.2s ease;
}

.arch-select__trigger:hover:not(:disabled) {
  border-color: var(--border-bronze);
}

.arch-select.is-open .arch-select__trigger,
.arch-select__trigger:focus-visible {
  border-color: var(--bronze);
  box-shadow: 0 0 0 3px rgba(184, 142, 92, 0.18);
}

.arch-select__label {
  flex: 1 1 auto;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.arch-select__label--short {
  display: none;
}

@media (max-width: 720px) {
  .arch-select__label--full {
    display: none;
  }
  .arch-select__label--short {
    display: block;
  }
}

.arch-select__label.is-placeholder {
  color: var(--ink-subtle);
  font-weight: 500;
}

.arch-select__chevron {
  flex-shrink: 0;
  color: var(--bronze);
  transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);
}

.arch-select.is-open .arch-select__chevron {
  transform: rotate(180deg);
}

/* Segmented variant inside unified .dob-triple or .plan-pair groups */
.arch-select--segmented {
  height: 100%;
}

.arch-select--segmented .arch-select__trigger {
  height: 100%;
  min-height: 0;
  border: none;
  border-radius: 0;
  box-shadow: none;
  background-color: transparent;
  padding: 0 9px 0 11px;
  font-size: 0.84rem;
  gap: 5px;
}

.arch-select--segmented .arch-select__trigger:hover:not(:disabled),
.arch-select--segmented.is-open .arch-select__trigger {
  background-color: var(--bg-cream);
  border: none;
  box-shadow: none;
}

.arch-select--segmented.is-open .arch-select__label {
  color: var(--taupe);
}

/* Mini pill variant (e.g. quick month picker beside best-months pills) */
.arch-select--mini {
  width: auto;
  display: inline-block;
}

.arch-select--mini .arch-select__trigger {
  height: 30px;
  padding: 0 10px 0 12px;
  border-radius: 999px;
  background-color: var(--bg-cream);
  border-color: var(--border-strong);
  font-size: 0.78rem;
  font-weight: 700;
  gap: 6px;
}

.arch-select--mini .arch-select__trigger:hover:not(:disabled),
.arch-select--mini.is-open .arch-select__trigger {
  border-color: var(--bronze);
  background-color: var(--bg-surface);
}
</style>

<style>
/* Teleported Luxury Architectural Dropdown Menu (Global so Teleport to <body> inherits exact theme tokens) */
.arch-select-menu {
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 6px;
  background: var(--bg-surface);
  color: var(--ink);
  border: 1px solid var(--border-bronze);
  border-top: 2px solid var(--bronze);
  border-radius: var(--radius-md);
  box-shadow: var(--card-shadow-hover);
  outline: none;
  scrollbar-width: thin;
  scrollbar-color: var(--bronze) var(--bg-cream-alt);
}

.arch-select-menu::-webkit-scrollbar {
  width: 7px;
}

.arch-select-menu::-webkit-scrollbar-track {
  background: var(--bg-cream-alt);
  border-radius: 999px;
}

.arch-select-menu::-webkit-scrollbar-thumb {
  background: var(--bronze);
  border-radius: 999px;
  border: 1.5px solid var(--bg-cream-alt);
}

.arch-select-menu__list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.arch-select-menu.is-grid .arch-select-menu__list {
  display: grid;
  gap: 4px;
}

.arch-select-opt {
  position: relative;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 11px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--ink);
  font-family: var(--font-sans);
  font-variant-numeric: lining-nums tabular-nums;
  font-size: 0.85rem;
  font-weight: 500;
  line-height: 1.3;
  text-align: left;
  cursor: pointer;
  transition:
    background-color 0.16s ease,
    color 0.16s ease,
    border-color 0.16s ease,
    transform 0.16s ease;
}

.arch-select-opt__text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.arch-select-opt.is-focused:not(.is-selected),
.arch-select-opt:hover:not(.is-selected) {
  background: var(--bg-cream-alt);
  color: var(--navy);
  border-color: var(--border-bronze);
}

.arch-select-opt.is-selected {
  background: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
  border-color: var(--border-bronze);
  font-weight: 700;
  box-shadow: 0 6px 16px -4px rgba(13, 22, 34, 0.26);
}

.arch-select-opt__check {
  flex-shrink: 0;
  color: var(--bronze-bright);
}

:root[data-site-theme="active"] .arch-select-opt.is-selected .arch-select-opt__check {
  color: currentColor;
}

.arch-select-pop-enter-active,
.arch-select-pop-leave-active {
  transition:
    opacity 0.18s cubic-bezier(0.16, 1, 0.3, 1),
    transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  transform-origin: top center;
}

.arch-select-pop-enter-from,
.arch-select-pop-leave-to {
  opacity: 0;
  transform: translate3d(0, -6px, 0) scale(0.985);
}

.arch-select-menu.is-top.arch-select-pop-enter-active,
.arch-select-menu.is-top.arch-select-pop-leave-active {
  transform-origin: bottom center;
}

.arch-select-menu.is-top.arch-select-pop-enter-from,
.arch-select-menu.is-top.arch-select-pop-leave-to {
  opacity: 0;
  transform: translate3d(0, 6px, 0) scale(0.985);
}
</style>
