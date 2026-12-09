<template>
  <div ref="containerRef" class="three-arch-canvas" :class="`is-${variant}`" aria-hidden="true"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import {
  buildHeroVillaModel,
  buildCreamHouseModel,
  buildCreamInteriorModel,
  buildExecutiveInteriorModel,
} from '../utils/threeArchModels.js'

const props = defineProps({
  variant: { type: String, default: 'hero' }, // 'hero' | 'dark' | 'ambient-light'
})

const containerRef = ref(null)
let cleanupFn = null

onMounted(async () => {
  const host = containerRef.value
  if (!host || typeof window === 'undefined') return
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  let THREE
  try {
    THREE = await import('three')
  } catch {
    return
  }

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

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isAmbientLight ? 1.5 : 1.75))
  renderer.setSize(width, height)
  renderer.setClearColor(0x000000, 0)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = isAmbientLight ? 1.06 : 1.18
  host.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(38, width / Math.max(1, height), 0.1, 120)
  camera.position.set(0, isHero ? 1.65 : isAmbientLight ? 1.15 : 1.25, isAmbientLight ? 13.4 : 11.2)
  camera.lookAt(0, 0, 0)

  const reg = { THREE, geometries: [], materials: [] }

  // Smooth mouse & scroll targets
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
    // ── HERO: Full 3D Modern Architectural Villa Maquette with Glowing Interior ──
    const villa = buildHeroVillaModel(THREE, reg)
    scene.add(villa)

    // Subtle warm golden ambient motes around the villa
    const pCount = 54
    const pos = new Float32Array(pCount * 3)
    for (let i = 0; i < pCount; i += 1) {
      pos[i * 3] = (Math.random() - 0.5) * 16
      pos[i * 3 + 1] = (Math.random() - 0.5) * 9
      pos[i * 3 + 2] = (Math.random() - 0.5) * 8
    }
    const pGeo = new THREE.BufferGeometry()
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const pMat = new THREE.PointsMaterial({ color: 0xd4aa7d, size: 0.06, transparent: true, opacity: 0.5 })
    const particles = new THREE.Points(pGeo, pMat)
    scene.add(particles)
    reg.geometries.push(pGeo)
    reg.materials.push(pMat)

    updateLayout = (w) => {
      const compact = w < 960
      villa.position.set(compact ? 0.3 : 3.35, compact ? 0.6 : -0.05, compact ? -1.8 : -0.3)
      villa.scale.setScalar(compact ? 0.62 : 0.88)
    }

    updateScene = (t) => {
      villa.rotation.y = -0.62 + Math.sin(t * 0.52) * 0.26 + mouse.x * 0.22
      villa.rotation.x = 0.08 + mouse.y * 0.07
      villa.position.y = (window.innerWidth < 960 ? 0.6 : -0.05) + Math.sin(t * 0.85) * 0.07
      particles.rotation.y = -t * 0.18 + mouse.x * 0.05
    }
  } else if (isAmbientLight) {
    // ── CREAM SECTIONS: 3D House Model (Left) + 3D Interior Furniture Vignette (Right) ──
    const houseModel = buildCreamHouseModel(THREE, reg)
    const interiorModel = buildCreamInteriorModel(THREE, reg)
    scene.add(houseModel, interiorModel)

    // Subtle warm dust particles drifting with scroll
    const pCount = 48
    const pos = new Float32Array(pCount * 3)
    for (let i = 0; i < pCount; i += 1) {
      pos[i * 3] = (Math.random() - 0.5) * 20
      pos[i * 3 + 1] = (Math.random() - 0.5) * 12
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1
    }
    const pGeo = new THREE.BufferGeometry()
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const pMat = new THREE.PointsMaterial({ color: 0x9c7248, size: 0.075, transparent: true, opacity: 0.34 })
    const particles = new THREE.Points(pGeo, pMat)
    scene.add(particles)
    reg.geometries.push(pGeo)
    reg.materials.push(pMat)

    updateLayout = (w) => {
      const compact = w < 960
      houseModel.position.set(compact ? -2.4 : -5.85, compact ? 2.1 : 0.4, -1.6)
      interiorModel.position.set(compact ? 2.2 : 5.75, compact ? -1.8 : -0.35, -0.8)
      const sc = compact ? 0.62 : 0.95
      houseModel.scale.setScalar(sc)
      interiorModel.scale.setScalar(sc)
    }

    updateScene = (t) => {
      scroll.cur += (scroll.target - scroll.cur) * 0.055
      const s = scroll.cur
      const compact = window.innerWidth < 960

      // Smooth architectural elevation & axonometric turntable driven by scroll + pointer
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
    // ── DARK PROCESS SECTION: 3D Executive Monolith Desk & Backlit Shelving Wall ──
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

  function animate(now) {
    rafId = requestAnimationFrame(animate)
    if (paused) return
    if (isAmbientLight && (window.scrollY || 0) < window.innerHeight * 0.3) return

    const t = (now - start) * 0.00032
    mouse.x += (mouse.tx - mouse.x) * 0.045
    mouse.y += (mouse.ty - mouse.y) * 0.045

    updateScene(t)
    renderer.render(scene, camera)
  }
  rafId = requestAnimationFrame(animate)

  cleanupFn = () => {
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
})

onUnmounted(() => {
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
