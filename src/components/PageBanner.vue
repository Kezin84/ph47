<template>
  <component
    :is="as"
    class="page-banner"
    :class="[
      extraClass,
      {
        'page-banner--detail': detail,
        'has-banner-bg': hasVisibleBg,
        'is-ambient': ambient,
      },
    ]"
  >
    <div v-if="hasVisibleBg" class="page-banner__bg" aria-hidden="true">
      <transition name="banner-fade">
        <img
          :key="resolvedSrc"
          :src="resolvedSrc"
          alt=""
          class="page-banner__img"
          :style="imgStyle"
          loading="eager"
          decoding="async"
          @error="failedSrc = resolvedSrc"
        />
      </transition>
      <div class="page-banner__scrim"></div>
    </div>

    <div class="container" :class="containerClass">
      <slot />
    </div>
  </component>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { toCardThumbUrl } from '../../shared/perfHelpers.js'
import { normalizeImageFocal } from '../../shared/imageFraming.js'
import { DEFAULT_PAGE_BANNER_FOCAL } from '../../shared/siteDefaults.js'

const props = defineProps({
  as: { type: String, default: 'section' },
  image: { type: String, default: '' },
  imageFocal: { type: Object, default: null },
  ambient: { type: Boolean, default: false },
  detail: { type: Boolean, default: false },
  extraClass: { type: String, default: '' },
  containerClass: { type: [String, Array, Object], default: '' },
})

const failedSrc = ref('')

const resolvedSrc = computed(() => {
  const clean = String(props.image || '').trim()
  if (!clean) return ''
  return toCardThumbUrl(clean, 1440)
})

watch(resolvedSrc, (next) => {
  if (next && failedSrc.value && next !== failedSrc.value) {
    failedSrc.value = ''
  }
})

const hasVisibleBg = computed(() => Boolean(resolvedSrc.value) && failedSrc.value !== resolvedSrc.value)

const imgStyle = computed(() => {
  const n = normalizeImageFocal(props.imageFocal, DEFAULT_PAGE_BANNER_FOCAL)
  const posStr = `${n.posX}% ${n.posY}%`
  const style = {
    objectPosition: posStr,
    transformOrigin: posStr,
  }
  const baseBrightness = n.brightness ?? DEFAULT_PAGE_BANNER_FOCAL.brightness
  if (props.ambient) {
    const ambientZoom = Math.max(1.06, Number((n.zoom * 1.06).toFixed(2)))
    const ambientBrightness = Number(Math.max(0.44, Math.min(0.72, baseBrightness * 0.8)).toFixed(2))
    style.transform = `scale(${ambientZoom})`
    style.filter = `blur(2.5px) brightness(${ambientBrightness}) saturate(1.06)`
  } else {
    if (n.zoom > 1.005) {
      style.transform = `scale(${n.zoom})`
    }
    style.filter = `brightness(${baseBrightness}) saturate(1.04)`
  }
  return style
})
</script>

<style scoped>
.page-banner__bg {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.page-banner__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  will-change: opacity;
}

.page-banner__scrim {
  position: absolute;
  inset: 0;
  z-index: 1;
  background:
    linear-gradient(
      102deg,
      rgba(11, 19, 30, 0.92) 0%,
      rgba(11, 19, 30, 0.8) 44%,
      rgba(11, 19, 30, 0.44) 76%,
      rgba(11, 19, 30, 0.32) 100%
    ),
    linear-gradient(
      180deg,
      rgba(11, 19, 30, 0.46) 0%,
      rgba(11, 19, 30, 0.08) 38%,
      rgba(11, 19, 30, 0.62) 100%
    );
}

.page-banner.is-ambient .page-banner__scrim {
  background:
    linear-gradient(
      102deg,
      rgba(11, 19, 30, 0.9) 0%,
      rgba(11, 19, 30, 0.74) 50%,
      rgba(11, 19, 30, 0.52) 100%
    ),
    linear-gradient(
      180deg,
      rgba(11, 19, 30, 0.42) 0%,
      rgba(11, 19, 30, 0.14) 40%,
      rgba(11, 19, 30, 0.72) 100%
    );
}

.banner-fade-enter-active,
.banner-fade-leave-active {
  transition: opacity 0.42s ease;
}

.banner-fade-enter-from,
.banner-fade-leave-to {
  opacity: 0;
}

@media (max-width: 760px) {
  .page-banner__scrim {
    background:
      linear-gradient(
        180deg,
        rgba(11, 19, 30, 0.78) 0%,
        rgba(11, 19, 30, 0.62) 48%,
        rgba(11, 19, 30, 0.84) 100%
      );
  }
}
</style>
