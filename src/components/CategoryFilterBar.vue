<template>
  <div class="cat-filter-root" :class="{ 'is-compact-only': !searchable }">
    <!-- Desktop Pill Row + Search (kept crisp on > 720px & crawlable for SEO Silo links) -->
    <div class="cat-desktop-bar filter-bar" :class="{ 'is-no-search': !searchable }">
      <div class="pill-group">
        <template v-for="item in items" :key="item.key">
          <RouterLink
            v-if="item.to"
            :to="item.to"
            class="pill"
            :class="{ 'is-active': activeKey === item.key }"
          >
            {{ item.label }}<template v-if="typeof item.count === 'number'"> ({{ item.count }})</template>
          </RouterLink>
          <button
            v-else
            type="button"
            class="pill"
            :class="{ 'is-active': activeKey === item.key }"
            @click="$emit('select', item.key)"
          >
            {{ item.label }}<template v-if="typeof item.count === 'number'"> ({{ item.count }})</template>
          </button>
        </template>
      </div>

      <div v-if="searchable" class="search-box">
        <Search :size="16" class="search-icon" />
        <input
          :value="searchQuery"
          type="search"
          :placeholder="searchPlaceholder"
          @input="$emit('update:searchQuery', $event.target.value)"
        />
      </div>
    </div>

    <!-- Mobile Luxury 1-Row Filter Bar (<= 720px) -->
    <div class="cat-mobile-bar">
      <div class="cat-mobile-row">
        <button
          type="button"
          class="cat-trigger"
          :aria-expanded="sheetOpen"
          aria-haspopup="dialog"
          @click="openSheet"
        >
          <span class="cat-trigger__icon">
            <SlidersHorizontal :size="15" />
          </span>
          <span class="cat-trigger__text">
            <span class="cat-trigger__kicker">{{ t('filterCategory') }}:</span>
            <strong class="cat-trigger__val">{{ activeItem?.label || t('allLabel') }}</strong>
          </span>
          <span v-if="typeof activeItem?.count === 'number'" class="cat-trigger__count">
            {{ activeItem.count }}
          </span>
          <ChevronDown :size="16" class="cat-trigger__chev" :class="{ 'is-open': sheetOpen }" />
        </button>

        <button
          v-if="searchable"
          type="button"
          class="cat-search-toggle"
          :class="{ 'is-active': mobileSearchOpen || Boolean(searchQuery) }"
          :aria-label="searchPlaceholder || 'Search'"
          @click="toggleMobileSearch"
        >
          <X v-if="mobileSearchOpen && !searchQuery" :size="17" />
          <Search v-else :size="17" />
        </button>
      </div>

      <transition name="cat-slide">
        <div v-if="searchable && (mobileSearchOpen || Boolean(searchQuery))" class="cat-mobile-search">
          <div class="search-box">
            <Search :size="16" class="search-icon" />
            <input
              ref="mobileInputRef"
              :value="searchQuery"
              type="search"
              :placeholder="searchPlaceholder"
              @input="$emit('update:searchQuery', $event.target.value)"
            />
          </div>
        </div>
      </transition>
    </div>

    <!-- Mobile Bottom Sheet (Teleported to body, above Dock & Floating Contact) -->
    <Teleport to="body">
      <transition name="sheet-fade">
        <div
          v-if="sheetOpen"
          class="cat-sheet-backdrop"
          role="dialog"
          aria-modal="true"
          :aria-label="t('chooseCategory')"
          @click.self="closeSheet"
        >
          <div class="cat-sheet-panel">
            <div class="cat-sheet-handle" aria-hidden="true"><span></span></div>

            <div class="cat-sheet-head">
              <div>
                <span class="cat-sheet-eyebrow">{{ t('filterCategory') }}</span>
                <h3>{{ t('chooseCategory') }}</h3>
              </div>
              <button
                type="button"
                class="cat-sheet-close"
                :aria-label="t('closeLabel')"
                @click="closeSheet"
              >
                <X :size="18" />
              </button>
            </div>

            <div class="cat-sheet-list">
              <template v-for="item in items" :key="`sheet-${item.key}`">
                <RouterLink
                  v-if="item.to"
                  :to="item.to"
                  class="cat-sheet-item"
                  :class="{ 'is-active': activeKey === item.key }"
                  @click="closeSheet"
                >
                  <span class="cat-sheet-item__name">{{ item.label }}</span>
                  <span class="cat-sheet-item__right">
                    <span v-if="typeof item.count === 'number'" class="cat-sheet-item__count">
                      {{ item.count }}
                    </span>
                    <span class="cat-sheet-item__check">
                      <Check v-if="activeKey === item.key" :size="14" :stroke-width="2.6" />
                    </span>
                  </span>
                </RouterLink>
                <button
                  v-else
                  type="button"
                  class="cat-sheet-item"
                  :class="{ 'is-active': activeKey === item.key }"
                  @click="pickItem(item.key)"
                >
                  <span class="cat-sheet-item__name">{{ item.label }}</span>
                  <span class="cat-sheet-item__right">
                    <span v-if="typeof item.count === 'number'" class="cat-sheet-item__count">
                      {{ item.count }}
                    </span>
                    <span class="cat-sheet-item__check">
                      <Check v-if="activeKey === item.key" :size="14" :stroke-width="2.6" />
                    </span>
                  </span>
                </button>
              </template>
            </div>
          </div>
        </div>
      </transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, watch, onUnmounted } from 'vue'
import { RouterLink } from 'vue-router'
import { SlidersHorizontal, ChevronDown, Search, X, Check } from 'lucide-vue-next'
import { useI18n } from '../composables/useI18n.js'

const props = defineProps({
  items: { type: Array, default: () => [] },
  activeKey: { type: String, default: 'all' },
  searchable: { type: Boolean, default: true },
  searchQuery: { type: String, default: '' },
  searchPlaceholder: { type: String, default: '' },
})

const emit = defineEmits(['select', 'update:searchQuery'])

const { t } = useI18n()
const sheetOpen = ref(false)
const mobileSearchOpen = ref(false)
const mobileInputRef = ref(null)

const activeItem = computed(
  () => props.items.find((x) => x.key === props.activeKey) || props.items[0] || null,
)

function lockBody(locked) {
  if (typeof document === 'undefined') return
  document.body.style.overflow = locked ? 'hidden' : ''
}

function onKeyDown(e) {
  if (e.key === 'Escape' && sheetOpen.value) {
    closeSheet()
  }
}

function openSheet() {
  sheetOpen.value = true
  lockBody(true)
  window.addEventListener('keydown', onKeyDown)
}

function closeSheet() {
  sheetOpen.value = false
  lockBody(false)
  window.removeEventListener('keydown', onKeyDown)
}

function pickItem(key) {
  emit('select', key)
  closeSheet()
}

async function toggleMobileSearch() {
  if (mobileSearchOpen.value && !props.searchQuery) {
    mobileSearchOpen.value = false
    return
  }
  mobileSearchOpen.value = true
  await nextTick()
  mobileInputRef.value?.focus()
}

watch(
  () => props.activeKey,
  () => {
    if (sheetOpen.value) closeSheet()
  },
)

onUnmounted(() => {
  if (sheetOpen.value) {
    lockBody(false)
    window.removeEventListener('keydown', onKeyDown)
  }
})
</script>

<style scoped>
.cat-desktop-bar.is-no-search {
  margin-bottom: 22px;
}

.cat-mobile-bar {
  display: none;
}

@media (max-width: 720px) {
  .cat-desktop-bar {
    display: none;
  }

  .cat-mobile-bar {
    display: block;
    margin-bottom: 22px;
  }

  .cat-mobile-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .cat-trigger {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 9px;
    height: 44px;
    padding: 0 13px;
    background: var(--bg-surface);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-md);
    color: var(--navy);
    box-shadow: var(--shadow-sm);
    cursor: pointer;
    text-align: left;
    transition: border-color 0.2s, box-shadow 0.2s, transform 0.16s;
    -webkit-tap-highlight-color: transparent;
  }

  .cat-trigger:active {
    transform: scale(0.99);
    border-color: var(--bronze);
  }

  .cat-trigger__icon {
    color: var(--bronze);
    display: grid;
    place-items: center;
    flex-shrink: 0;
  }

  .cat-trigger__text {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: baseline;
    gap: 5px;
    overflow: hidden;
  }

  .cat-trigger__kicker {
    font-size: 0.74rem;
    font-weight: 500;
    color: var(--ink-subtle);
    flex-shrink: 0;
  }

  .cat-trigger__val {
    font-size: 0.84rem;
    font-weight: 700;
    color: var(--navy);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .cat-trigger__count {
    padding: 2px 8px;
    border-radius: 999px;
    background: var(--bg-cream-alt);
    color: var(--taupe);
    font-size: 0.72rem;
    font-weight: 700;
    font-variant-numeric: lining-nums tabular-nums;
    flex-shrink: 0;
  }

  .cat-trigger__chev {
    color: var(--ink-subtle);
    flex-shrink: 0;
    transition: transform 0.24s ease;
  }

  .cat-trigger__chev.is-open {
    transform: rotate(180deg);
    color: var(--bronze);
  }

  .cat-search-toggle {
    width: 44px;
    height: 44px;
    flex-shrink: 0;
    display: grid;
    place-items: center;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-strong);
    background: var(--bg-surface);
    color: var(--navy);
    box-shadow: var(--shadow-sm);
    cursor: pointer;
    transition: all 0.2s;
  }

  .cat-search-toggle.is-active {
    background: var(--btn-primary-bg);
    border-color: var(--btn-primary-bg);
    color: var(--btn-primary-ink);
  }

  .cat-mobile-search {
    margin-top: 10px;
  }
}

.cat-slide-enter-active,
.cat-slide-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease;
}

.cat-slide-enter-from,
.cat-slide-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

/* Bottom Sheet Overlay & Panel */
.cat-sheet-backdrop {
  position: fixed;
  inset: 0;
  z-index: 95;
  background: rgba(10, 16, 26, 0.56);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.cat-sheet-panel {
  width: 100%;
  max-width: 520px;
  max-height: 76vh;
  display: flex;
  flex-direction: column;
  background: var(--bg-surface);
  color: var(--navy);
  border-top: 1.5px solid var(--border-bronze);
  border-radius: 22px 22px 0 0;
  box-shadow: 0 -16px 48px rgba(8, 14, 22, 0.34);
  padding-bottom: calc(18px + env(safe-area-inset-bottom, 0px));
  overflow: hidden;
}

.cat-sheet-handle {
  display: flex;
  justify-content: center;
  padding: 10px 0 4px;
}

.cat-sheet-handle span {
  width: 38px;
  height: 4px;
  border-radius: 999px;
  background: var(--border-strong);
}

.cat-sheet-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 20px 14px;
  border-bottom: 1px solid var(--border);
}

.cat-sheet-eyebrow {
  display: block;
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--bronze);
  margin-bottom: 2px;
}

.cat-sheet-head h3 {
  font-size: 1.25rem;
  color: var(--navy);
  margin: 0;
}

.cat-sheet-close {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid var(--border-strong);
  background: var(--bg-cream);
  color: var(--navy);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.cat-sheet-list {
  overflow-y: auto;
  padding: 10px 14px 4px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.cat-sheet-item {
  width: 100%;
  min-height: 48px;
  padding: 11px 14px;
  border-radius: var(--radius-md);
  border: 1px solid transparent;
  background: transparent;
  color: var(--navy);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  text-align: left;
  text-decoration: none;
  font-size: 0.92rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.18s, border-color 0.18s;
  -webkit-tap-highlight-color: transparent;
}

.cat-sheet-item:hover {
  background: var(--bg-cream);
}

.cat-sheet-item.is-active {
  background: var(--bg-cream);
  border-color: var(--border-bronze);
  font-weight: 700;
}

.cat-sheet-item__name {
  flex: 1;
  min-width: 0;
  line-height: 1.35;
}

.cat-sheet-item__right {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.cat-sheet-item__count {
  padding: 2px 9px;
  border-radius: 999px;
  background: var(--bg-cream-alt);
  color: var(--ink-muted);
  font-size: 0.74rem;
  font-weight: 600;
  font-variant-numeric: lining-nums tabular-nums;
}

.cat-sheet-item.is-active .cat-sheet-item__count {
  background: rgba(184, 142, 92, 0.2);
  color: var(--taupe);
}

.cat-sheet-item__check {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 1.5px solid var(--border-strong);
  display: grid;
  place-items: center;
  color: #fff;
  transition: all 0.2s;
}

.cat-sheet-item.is-active .cat-sheet-item__check {
  background: var(--bronze-grad);
  border-color: var(--bronze);
}

/* Sheet Slide-Up Transition */
.sheet-fade-enter-active,
.sheet-fade-leave-active {
  transition: opacity 0.26s ease;
}

.sheet-fade-enter-active .cat-sheet-panel,
.sheet-fade-leave-active .cat-sheet-panel {
  transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1);
}

.sheet-fade-enter-from,
.sheet-fade-leave-to {
  opacity: 0;
}

.sheet-fade-enter-from .cat-sheet-panel,
.sheet-fade-leave-to .cat-sheet-panel {
  transform: translateY(100%);
}
</style>
