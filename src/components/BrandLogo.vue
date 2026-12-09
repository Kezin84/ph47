<template>
  <img
    :src="light ? '/images/ph47-logo-light.svg' : '/images/ph47-logo.svg'"
    :alt="alt"
    :height="height"
    class="brand-logo-img"
  />
</template>

<script setup>
defineProps({
  light: { type: Boolean, default: false },
  height: { type: [Number, String], default: 42 },
  alt: { type: String, default: 'PH_47 DESIGN — Kiến trúc & Nội thất' },
})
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
