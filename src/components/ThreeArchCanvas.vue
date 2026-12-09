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
  createConduitNetwork,
  createPlexusSystem,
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

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35))
  renderer.setSize(width, height)
  renderer.setClearColor(0x000000, 0)
  host.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(38, width / Math.max(1, height), 0.1, 120)
  camera.position.set(0, isHero ? 1.05 : isAmbientLight ? 1.15 : 1.25, isAmbientLight ? 13.4 : 11.4)
  camera.lookAt(0, isHero ? -0.15 : 0, 0)

  const reg = { THREE, geometries: [], materials: [], colored: [] }

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
  const scroll = { cur: 0, target: 0, heroCur: 0, heroTarget: 0 }

  function onPointerMove(e) {
    mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2
    mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2
  }
  window.addEventListener('pointermove', onPointerMove, { passive: true })

  function readScrollMetrics() {
    const y = window.scrollY || 0
    const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    return {
      doc: Math.min(1, Math.max(0, y / docH)),
      hero: Math.min(1, Math.max(0, y / Math.max(320, window.innerHeight * 0.72))),
    }
  }

  function onScroll() {
    const m = readScrollMetrics()
    scroll.target = m.doc
    scroll.heroTarget = m.hero
  }

  const initM = readScrollMetrics()
  scroll.cur = scroll.target = initM.doc
  scroll.heroCur = scroll.heroTarget = initM.hero
  window.addEventListener('scroll', onScroll, { passive: true })

  let updateScene = () => {}
  let updateLayout = () => {}

  if (isHero) {
    // HERO: Exploded-capable Luxury Villa + Live Architectural Plexus connected right onto Villa corners
    const villa = buildHeroVillaModel(THREE, reg)
    scene.add(villa)

    const compactInit = width < 960
    const plexus = createPlexusSystem(THREE, reg, {
      count: compactInit ? 18 : 28,
      bounds: { x: compactInit ? 7.5 : 9.2, y: 6.4, z: 5.0, offsetX: compactInit ? 0.3 : 3.2, offsetY: 0.1, offsetZ: -0.4 },
      maxDist: compactInit ? 2.6 : 3.15,
      maxSegments: compactInit ? 42 : 76,
      lineOpacity: 0.38,
      nodeOpacity: 0.78,
      nodeSize: 0.09,
      lineRole: 'heroBronze',
      nodeRole: 'heroParticle',
      anchorRefs: [
        { model: villa.userData.strata.roof, local: [1.55, 2.92, 1.1] },
        { model: villa.userData.strata.roof, local: [-1.35, 2.92, 1.1] },
        { model: villa.userData.strata.upper, local: [2.77, 1.69, 1.74] },
        { model: villa.userData.strata.upper, local: [-2.8, 0.24, 1.82] },
        { model: villa.userData.strata.plinth, local: [3.0, -1.5, 1.8] },
        { model: villa.userData.strata.plinth, local: [-2.8, -1.5, 1.8] },
      ],
    })
    scene.add(plexus.group)

    // Subtle internal glowing conduit arcs linking Plinth -> Master Suite -> Rooftop Pergola
    const heroConduits = createConduitNetwork(
      THREE,
      reg,
      [
        {
          fromModel: villa.userData.strata.plinth,
          fromLocal: [-1.15, -1.4, 1.95],
          toModel: villa.userData.strata.upper,
          toLocal: [2.77, 1.69, 1.74],
          arcY: 0.45,
          arcZ: 0.85,
          speed: 0.55,
        },
        {
          fromModel: villa.userData.strata.upper,
          fromLocal: [-2.35, 0.95, 1.2],
          toModel: villa.userData.strata.roof,
          toLocal: [1.55, 2.92, 1.1],
          arcY: 0.55,
          arcZ: 0.75,
          speed: 0.48,
        },
      ],
      {
        segments: 22,
        lineOpacity: 0.5,
        pulseSize: 0.18,
        anchorSize: 0.11,
        lineRole: 'heroGold',
        pulseRole: 'heroGlow',
      },
    )
    scene.add(heroConduits.group)

    let heroBaseY = -0.58
    updateLayout = (w) => {
      const compact = w < 960
      heroBaseY = compact ? -0.45 : -0.58
      villa.position.set(compact ? 0.35 : 3.55, heroBaseY, compact ? -1.4 : -0.45)
      villa.scale.setScalar(compact ? 0.56 : 0.84)
    }

    updateScene = (t) => {
      scroll.heroCur += (scroll.heroTarget - scroll.heroCur) * 0.08
      villa.rotation.y = -0.62 + Math.sin(t * 0.52) * 0.24 + mouse.x * 0.2 + scroll.heroCur * 0.38
      villa.rotation.x = 0.08 + mouse.y * 0.06 + scroll.heroCur * 0.08
      villa.position.y = heroBaseY + Math.sin(t * 0.85) * 0.055
      // Gently explode villa strata as visitor begins scrolling down out of Hero
      villa.userData.setExplode?.(0.06 + scroll.heroCur * 0.88)
      villa.updateMatrixWorld(true)

      plexus.update(t, mouse.x, mouse.y)
      heroConduits.update(t)
    }
  } else if (isAmbientLight) {
    // CONTINUOUS SCROLL WORLD: Left Exploded Villa <-> 3 Glowing Bezier Conduits + Pulses <-> Right Interior + Plexus
    const houseModel = buildCreamHouseModel(THREE, reg)
    const interiorModel = buildCreamInteriorModel(THREE, reg)
    scene.add(houseModel, interiorModel)

    // 3 Interconnected Architectural Conduit Curves physically linking Villa (left) to Interior (right)!
    const crossConduits = createConduitNetwork(
      THREE,
      reg,
      [
        {
          fromModel: houseModel.userData.strata.floor1,
          fromLocal: [1.65, -0.75, 1.15],
          toModel: interiorModel.userData.strata.furnitureGroup,
          toLocal: [-1.35, -0.65, -0.2],
          arcY: -0.95,
          arcZ: 0.9,
          speed: 0.44,
        },
        {
          fromModel: houseModel.userData.strata.floor2,
          fromLocal: [1.62, 0.58, 1.05],
          toModel: interiorModel.userData.strata.wallGroup,
          toLocal: [-1.62, 0.32, -1.15],
          arcY: 0.65,
          arcZ: 0.85,
          speed: 0.52,
        },
        {
          fromModel: houseModel.userData.strata.roof,
          fromLocal: [0.0, 2.35, -0.14],
          toModel: interiorModel.userData.strata.furnitureGroup,
          toLocal: [-0.9, 1.24, -0.07],
          arcY: 1.25,
          arcZ: 0.6,
          speed: 0.38,
        },
      ],
      {
        segments: 30,
        lineOpacity: 0.58,
        pulseSize: 0.24,
        anchorSize: 0.15,
        lineRole: 'lightAccent',
        pulseRole: 'heroGold',
      },
    )
    scene.add(crossConduits.group)

    const compactInit = width < 960
    const ambientPlexus = createPlexusSystem(THREE, reg, {
      count: compactInit ? 16 : 26,
      bounds: { x: compactInit ? 9 : 16.5, y: 8.5, z: 4.5, offsetX: 0, offsetY: 0, offsetZ: -1.2 },
      maxDist: compactInit ? 2.8 : 3.55,
      maxSegments: compactInit ? 36 : 68,
      lineOpacity: 0.34,
      nodeOpacity: 0.68,
      nodeSize: 0.095,
      lineRole: 'lightAccent',
      nodeRole: 'lightAccent',
      anchorRefs: [
        { model: houseModel.userData.strata.roof, local: [0, 2.35, -0.14] },
        { model: houseModel.userData.strata.floor2, local: [1.65, 0.58, 1.1] },
        { model: interiorModel.userData.strata.wallGroup, local: [-1.6, 0.35, -1.2] },
        { model: interiorModel.userData.strata.furnitureGroup, local: [0.06, -0.56, 0.98] },
      ],
    })
    scene.add(ambientPlexus.group)

    let isCompact = width < 960
    updateLayout = (w) => {
      isCompact = w < 960
      houseModel.position.set(isCompact ? -2.35 : -5.65, isCompact ? 1.9 : 0.35, -1.4)
      interiorModel.position.set(isCompact ? 2.15 : 5.55, isCompact ? -1.75 : -0.3, -0.8)
      const sc = isCompact ? 0.58 : 0.92
      houseModel.scale.setScalar(sc)
      interiorModel.scale.setScalar(sc)
    }

    updateScene = (t) => {
      scroll.cur += (scroll.target - scroll.cur) * 0.06
      const s = scroll.cur

      // Smooth bell-curve Exploded Axonometric peak in middle of page (Projects/Products/Pricing), reassembling cleanly at bottom!
      const explodeAmount = Math.sin(s * Math.PI) * 0.92

      houseModel.rotation.y = 0.42 + t * 0.22 + s * Math.PI * 1.1 + mouse.x * 0.16
      houseModel.rotation.x = 0.1 + Math.sin(s * Math.PI * 2) * 0.08 + mouse.y * 0.05
      houseModel.position.y = (isCompact ? 1.9 : 0.65) - s * 1.35 + Math.sin(t * 0.85) * 0.1
      houseModel.userData.setExplode?.(explodeAmount)

      interiorModel.rotation.y = -0.52 - t * 0.2 - s * Math.PI * 1.05 + mouse.x * 0.18
      interiorModel.rotation.x = 0.12 + Math.cos(s * Math.PI * 2) * 0.08 + mouse.y * 0.05
      interiorModel.position.y = (isCompact ? -1.75 : -0.45) + s * 1.3 + Math.cos(t * 0.8) * 0.1
      interiorModel.userData.setExplode?.(explodeAmount * 0.85)

      houseModel.updateMatrixWorld(true)
      interiorModel.updateMatrixWorld(true)

      crossConduits.update(t)
      ambientPlexus.update(t, mouse.x, mouse.y)
    }
  } else {
    // DARK PROCESS SECTION: Exploded Executive Interior + Internal Glowing Conduits + Gold Plexus
    const officeModel = buildExecutiveInteriorModel(THREE, reg)
    scene.add(officeModel)

    const officeConduits = createConduitNetwork(
      THREE,
      reg,
      [
        {
          fromModel: officeModel.userData.strata.furniture,
          fromLocal: [-1.72, -0.21, 1.04],
          toModel: officeModel.userData.strata.walls,
          toLocal: [-2.1, 1.2, -1.65],
          arcY: 0.6,
          arcZ: 0.65,
          speed: 0.5,
        },
        {
          fromModel: officeModel.userData.strata.furniture,
          fromLocal: [1.72, -0.21, 1.04],
          toModel: officeModel.userData.strata.walls,
          toLocal: [2.1, 1.2, -1.65],
          arcY: 0.6,
          arcZ: 0.65,
          speed: 0.56,
        },
        {
          fromModel: officeModel.userData.strata.walls,
          fromLocal: [0, 1.3, -1.6],
          toModel: officeModel.userData.strata.ceiling,
          toLocal: [0, 2.1, 0],
          arcY: 0.45,
          arcZ: 0.55,
          speed: 0.44,
        },
      ],
      {
        segments: 22,
        lineOpacity: 0.34,
        pulseSize: 0.14,
        anchorSize: 0.09,
        lineRole: 'heroGold',
        pulseRole: 'heroGlow',
      },
    )
    scene.add(officeConduits.group)

    const darkPlexus = createPlexusSystem(THREE, reg, {
      count: width < 900 ? 14 : 22,
      bounds: { x: 11, y: 5.5, z: 4.5, offsetX: 0.4, offsetY: 0.1, offsetZ: -0.6 },
      maxDist: 3.1,
      maxSegments: 48,
      lineOpacity: 0.22,
      nodeOpacity: 0.56,
      nodeSize: 0.07,
      lineRole: 'heroBronze',
      nodeRole: 'heroParticle',
      anchorRefs: [
        { model: officeModel.userData.strata.walls, local: [-3.2, 1.9, -1.65] },
        { model: officeModel.userData.strata.walls, local: [3.2, 1.9, -1.65] },
        { model: officeModel.userData.strata.furniture, local: [1.72, -0.21, 1.04] },
      ],
    })
    scene.add(darkPlexus.group)

    updateLayout = (w) => {
      const compact = w < 900
      officeModel.position.set(compact ? 0 : 0.6, compact ? -0.1 : 0.05, compact ? -2.2 : -0.9)
      officeModel.scale.setScalar(compact ? 0.72 : 1.06)
    }

    updateScene = (t) => {
      officeModel.rotation.y = Math.sin(t * 0.48) * 0.28 + mouse.x * 0.18
      officeModel.rotation.x = 0.12 + mouse.y * 0.06
      // Gentle breathing architectural strata
      officeModel.userData.setExplode?.(0.28 + Math.sin(t * 1.1) * 0.22)
      officeModel.updateMatrixWorld(true)

      officeConduits.update(t)
      darkPlexus.update(t, mouse.x, mouse.y)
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

  // Apply active theme palette to every wireframe, conduit, plexus line & light pulse
  applyThreePalette(reg, theme.value.three)
  recolorFn = (palette) => {
    applyThreePalette(reg, palette)
    renderer.render(scene, camera)
  }

  updateScene(0)
  renderer.render(scene, camera)
  requestAnimationFrame(() => {
    ready.value = true
  })

  function animate(now) {
    rafId = requestAnimationFrame(animate)
    if (paused || document.hidden) return
    if (isAmbientLight && (window.scrollY || 0) < window.innerHeight * 0.25) return

    const t = (now - start) * 0.00038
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
    window.removeEventListener('scroll', onScroll)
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

  if (props.variant === 'hero') {
    bootTimer = setTimeout(() => {
      initScene()
    }, 180)
  } else if (props.variant === 'ambient-light') {
    const maybeBoot = () => {
      if ((window.scrollY || 0) >= window.innerHeight * 0.16) {
        window.removeEventListener('scroll', maybeBoot)
        bootScrollHandler = null
        initScene()
      }
    }
    if ((window.scrollY || 0) >= window.innerHeight * 0.16) {
      bootTimer = setTimeout(() => initScene(), 220)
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
