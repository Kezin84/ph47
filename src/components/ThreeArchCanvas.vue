<template>
  <div
    ref="containerRef"
    class="three-arch-canvas"
    :class="[`is-${variant}`, { 'is-ready': ready }]"
    aria-hidden="true"
  ></div>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'
import {
  buildHeroVillaModel,
  buildCreamHouseModel,
  buildCreamInteriorModel,
  buildExecutiveInteriorModel,
  trackColorRole,
  applyThreePalette,
} from '../utils/threeArchModels.js'
import { useSiteTheme } from '../composables/useTheme.js'

const props = defineProps({
  variant: { type: String, default: 'hero' }, // 'hero' | 'dark' | 'ambient-light'
})

const { theme } = useSiteTheme()
const containerRef = ref(null)
const ready = ref(false)
let destroyed = false
let cleanupFn = null
let recolorFn = null
let bootTimer = null
let bootObserver = null
let bootScrollHandler = null

async function initScene() {
  if (destroyed) return
  const host = containerRef.value
  if (!host || typeof window === 'undefined') return

  let THREE
  try {
    THREE = await import('three')
  } catch {
    return
  }
  if (destroyed) return

  let renderer
  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    })
  } catch {
    return
  }

  const isAmbientLight = props.variant === 'ambient-light'
  const isHero = props.variant === 'hero'
  const width = isAmbientLight ? window.innerWidth : host.clientWidth || window.innerWidth
  const height = isAmbientLight ? window.innerHeight : host.clientHeight || window.innerHeight

  // Keep pixelRatio crisp yet GPU-friendly (<= 1.35 prevents frame drops on 2x/3x screens)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35))
  renderer.setSize(width, height)
  renderer.setClearColor(0x000000, 0)
  host.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(38, width / Math.max(1, height), 0.1, 120)
  camera.position.set(0, isHero ? 1.05 : isAmbientLight ? 1.15 : 1.25, isAmbientLight ? 13.4 : 11.4)
  camera.lookAt(0, isHero ? -0.15 : 0, 0)

  const reg = { THREE, geometries: [], materials: [] }

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
  const scroll = { cur: 0, target: 0 }

  function onPointerMove(e) {
    mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2
    mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2
  }
  window.addEventListener('pointermove', onPointerMove, { passive: true })

  function readScrollProgress() {
    const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    return Math.min(1, Math.max(0, (window.scrollY || 0) / docH))
  }

  function onScroll() {
    scroll.target = readScrollProgress()
  }
  if (isAmbientLight) {
    scroll.target = readScrollProgress()
    scroll.cur = scroll.target
    window.addEventListener('scroll', onScroll, { passive: true })
  }

  let updateScene = () => {}
  let updateLayout = () => {}

  if (isHero) {
    const villa = buildHeroVillaModel(THREE, reg)
    scene.add(villa)

    const pCount = 44
    const pos = new Float32Array(pCount * 3)
    for (let i = 0; i < pCount; i += 1) {
      pos[i * 3] = (Math.random() - 0.5) * 16
      pos[i * 3 + 1] = (Math.random() - 0.5) * 9
      pos[i * 3 + 2] = (Math.random() - 0.5) * 8
    }
    const pGeo = new THREE.BufferGeometry()
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const pMat = new THREE.PointsMaterial({ color: 0xd4aa7d, size: 0.06, transparent: true, opacity: 0.48 })
    const particles = new THREE.Points(pGeo, pMat)
    scene.add(particles)
    reg.geometries.push(pGeo)
    reg.materials.push(pMat)
    trackColorRole(reg, pMat, 'heroParticle')

    let heroBaseY = -0.58
    updateLayout = (w) => {
      const compact = w < 960
      heroBaseY = compact ? -0.45 : -0.58
      villa.position.set(compact ? 0.35 : 3.55, heroBaseY, compact ? -1.4 : -0.45)
      villa.scale.setScalar(compact ? 0.56 : 0.84)
    }

    updateScene = (t) => {
      villa.rotation.y = -0.62 + Math.sin(t * 0.52) * 0.24 + mouse.x * 0.2
      villa.rotation.x = 0.08 + mouse.y * 0.06
      villa.position.y = heroBaseY + Math.sin(t * 0.85) * 0.055
      particles.rotation.y = -t * 0.18 + mouse.x * 0.05
    }
  } else if (isAmbientLight) {
    const houseModel = buildCreamHouseModel(THREE, reg)
    const interiorModel = buildCreamInteriorModel(THREE, reg)
    scene.add(houseModel, interiorModel)

    const pCount = 38
    const pos = new Float32Array(pCount * 3)
    for (let i = 0; i < pCount; i += 1) {
      pos[i * 3] = (Math.random() - 0.5) * 20
      pos[i * 3 + 1] = (Math.random() - 0.5) * 12
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1
    }
    const pGeo = new THREE.BufferGeometry()
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const pMat = new THREE.PointsMaterial({ color: 0x9c7248, size: 0.07, transparent: true, opacity: 0.32 })
    const particles = new THREE.Points(pGeo, pMat)
    scene.add(particles)
    reg.geometries.push(pGeo)
    reg.materials.push(pMat)
    trackColorRole(reg, pMat, 'lightAccent')

    updateLayout = (w) => {
      const compact = w < 960
      houseModel.position.set(compact ? -2.4 : -5.85, compact ? 2.1 : 0.4, -1.6)
      interiorModel.position.set(compact ? 2.2 : 5.75, compact ? -1.8 : -0.35, -0.8)
      const sc = compact ? 0.62 : 0.95
      houseModel.scale.setScalar(sc)
      interiorModel.scale.setScalar(sc)
    }

    updateScene = (t) => {
      scroll.cur += (scroll.target - scroll.cur) * 0.06
      const s = scroll.cur
      const compact = window.innerWidth < 960

      houseModel.rotation.y = 0.45 + t * 0.25 + s * Math.PI * 1.15 + mouse.x * 0.16
      houseModel.rotation.x = 0.1 + Math.sin(s * Math.PI * 2) * 0.08 + mouse.y * 0.05
      houseModel.position.y = (compact ? 2.1 : 0.75) - s * 1.5 + Math.sin(t * 0.85) * 0.12

      interiorModel.rotation.y = -0.55 - t * 0.22 - s * Math.PI * 1.1 + mouse.x * 0.18
      interiorModel.rotation.x = 0.12 + Math.cos(s * Math.PI * 2) * 0.08 + mouse.y * 0.05
      interiorModel.position.y = (compact ? -1.8 : -0.55) + s * 1.45 + Math.cos(t * 0.8) * 0.12

      particles.rotation.y = -t * 0.14 + s * 0.5
      particles.position.y = s * 1.8 - 0.8
    }
  } else {
    const officeModel = buildExecutiveInteriorModel(THREE, reg)
    scene.add(officeModel)

    updateLayout = (w) => {
      const compact = w < 900
      officeModel.position.set(compact ? 0 : 0.6, compact ? -0.1 : 0.05, compact ? -2.2 : -0.9)
      officeModel.scale.setScalar(compact ? 0.72 : 1.08)
    }

    updateScene = (t) => {
      officeModel.rotation.y = Math.sin(t * 0.48) * 0.28 + mouse.x * 0.18
      officeModel.rotation.x = 0.12 + mouse.y * 0.06
    }
  }

  function onResize() {
    if (!host) return
    const w = isAmbientLight ? window.innerWidth : host.clientWidth || window.innerWidth
    const h = isAmbientLight ? window.innerHeight : host.clientHeight || window.innerHeight
    camera.aspect = w / Math.max(1, h)
    camera.updateProjectionMatrix()
    renderer.setSize(w, h)
    updateLayout(w)
  }
  onResize()
  window.addEventListener('resize', onResize, { passive: true })

  let rafId = 0
  let paused = false
  const start = performance.now()

  const visibilityObserver =
    !isAmbientLight && 'IntersectionObserver' in window
      ? new IntersectionObserver(
          (entries) => {
            paused = !entries[0]?.isIntersecting
          },
          { threshold: 0.01 },
        )
      : null
  visibilityObserver?.observe(host)

  // Apply active theme palette to all Three.js wireframe lines & particles
  applyThreePalette(reg, theme.value.three)
  recolorFn = (palette) => {
    applyThreePalette(reg, palette)
    renderer.render(scene, camera)
  }

  // Render 1 initial frame cleanly then fade in smoothly
  updateScene(0)
  renderer.render(scene, camera)
  requestAnimationFrame(() => {
    ready.value = true
  })

  function animate(now) {
    rafId = requestAnimationFrame(animate)
    if (paused || document.hidden) return
    if (isAmbientLight && (window.scrollY || 0) < window.innerHeight * 0.28) return

    const t = (now - start) * 0.00032
    mouse.x += (mouse.tx - mouse.x) * 0.045
    mouse.y += (mouse.ty - mouse.y) * 0.045

    updateScene(t)
    renderer.render(scene, camera)
  }
  rafId = requestAnimationFrame(animate)

  cleanupFn = () => {
    recolorFn = null
    cancelAnimationFrame(rafId)
    visibilityObserver?.disconnect()
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('resize', onResize)
    if (isAmbientLight) window.removeEventListener('scroll', onScroll)
    reg.geometries.forEach((g) => g.dispose())
    reg.materials.forEach((m) => m.dispose())
    renderer.dispose()
    if (renderer.domElement && renderer.domElement.parentNode === host) {
      host.removeChild(renderer.domElement)
    }
  }
}

onMounted(() => {
  const host = containerRef.value
  if (!host || typeof window === 'undefined') return
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  // IMPORTANT FOR ZERO-STUTTER TAB SWITCHING:
  // 1. Hero waits 180ms so route transition & initial Hero text reveal animate at 60fps first!
  // 2. Ambient-light only initializes once user scrolls past 20% of hero (zero work on initial page switch!)
  // 3. Dark process section only initializes when scrolled within 260px of viewport!
  if (props.variant === 'hero') {
    bootTimer = setTimeout(() => {
      initScene()
    }, 180)
  } else if (props.variant === 'ambient-light') {
    const maybeBoot = () => {
      if ((window.scrollY || 0) >= window.innerHeight * 0.18) {
        window.removeEventListener('scroll', maybeBoot)
        bootScrollHandler = null
        initScene()
      }
    }
    if ((window.scrollY || 0) >= window.innerHeight * 0.18) {
      bootTimer = setTimeout(() => initScene(), 240)
    } else {
      bootScrollHandler = maybeBoot
      window.addEventListener('scroll', maybeBoot, { passive: true })
    }
  } else if ('IntersectionObserver' in window) {
    bootObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          bootObserver.disconnect()
          bootObserver = null
          initScene()
        }
      },
      { rootMargin: '260px 0px' },
    )
    bootObserver.observe(host)
  }
})

watch(
  () => theme.value.three,
  (palette) => {
    if (recolorFn && palette) recolorFn(palette)
  },
  { deep: true },
)

onUnmounted(() => {
  destroyed = true
  if (bootTimer) clearTimeout(bootTimer)
  if (bootObserver) bootObserver.disconnect()
  if (bootScrollHandler) window.removeEventListener('scroll', bootScrollHandler)
  if (cleanupFn) cleanupFn()
})
</script>

<style scoped>
.three-arch-canvas {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 1;
  opacity: 0;
  transition: opacity 0.85s cubic-bezier(0.22, 1, 0.36, 1);
}

.three-arch-canvas.is-ready {
  opacity: 1;
}

.three-arch-canvas.is-ambient-light {
  position: fixed;
  inset: 0;
  z-index: 0;
}

.three-arch-canvas :deep(canvas) {
  width: 100% !important;
  height: 100% !important;
  display: block;
}
</style>
