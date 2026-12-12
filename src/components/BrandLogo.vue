<template>
  <img
    :src="resolvedSrc"
    :alt="resolvedAlt"
    :height="height"
    class="brand-logo-img"
    @error="onImgError"
  />
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useSiteStore } from '../services/cmsService.js'
import { DEFAULT_SITE_SETTINGS, resolveBrandLogoUrl } from '../../shared/siteDefaults.js'

const props = defineProps({
  light: { type: Boolean, default: false },
  height: { type: [Number, String], default: 42 },
  alt: { type: String, default: '' },
  src: { type: String, default: '' },
})

const store = useSiteStore()
const failed = ref(false)

const fallbackUrl = computed(() =>
  props.light ? DEFAULT_SITE_SETTINGS.logoLightUrl : DEFAULT_SITE_SETTINGS.logoUrl,
)

const candidateSrc = computed(() => {
  const explicit = String(props.src || '').trim()
  if (explicit) return explicit
  return resolveBrandLogoUrl(store.settings, props.light)
})

watch(candidateSrc, () => {
  failed.value = false
})

const resolvedSrc = computed(() => (failed.value ? fallbackUrl.value : candidateSrc.value))

const resolvedAlt = computed(
  () =>
    String(props.alt || '').trim() ||
    String(store.settings?.logoAlt || '').trim() ||
    `${store.settings?.brandName || 'PH47 DESIGN'} — Kiến trúc & Nội thất`,
)

function onImgError() {
  if (!failed.value && candidateSrc.value !== fallbackUrl.value) {
    failed.value = true
  }
}
</script>

<style scoped>
.brand-logo-img {
  display: block;
  width: auto;
  max-width: 100%;
  height: v-bind('typeof height === "number" ? height + "px" : height');
  object-fit: contain;
}
</style>
