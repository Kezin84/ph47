<template>
  <div ref="containerRef" class="three-arch-canvas" :class="`is-${variant}`" aria-hidden="true"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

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
  const width = isAmbientLight ? window.innerWidth : host.clientWidth || window.innerWidth
  const height = isAmbientLight ? window.innerHeight : host.clientHeight || window.innerHeight

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isAmbientLight ? 1.5 : 1.75))
  renderer.setSize(width, height)
  renderer.setClearColor(0x000000, 0)
  host.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(42, width / Math.max(1, height), 0.1, 100)
  camera.position.set(0, 0.35, isAmbientLight ? 13 : 11.5)

  const bronzeColor = isAmbientLight ? 0x9c7248 : 0xc89d6e
  const secondaryColor = isAmbientLight ? 0x182538 : 0xf5f2ec
  const greigeColor = isAmbientLight ? 0x787168 : 0xd6cfc5

  const geometries = []
  const materials = []

  function addWireBox(parent, w, h, d, x, y, z, color, opacity) {
    const box = new THREE.BoxGeometry(w, h, d)
    const edges = new THREE.EdgesGeometry(box)
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity })
    const line = new THREE.LineSegments(edges, mat)
    line.position.set(x, y, z)
    parent.add(line)
    box.dispose()
    geometries.push(edges)
    materials.push(mat)
    return line
  }

  function addBlueprintRing(parent, radius, segments, x, y, z, color, opacity) {
    const circle = new THREE.CircleGeometry(radius, segments)
    const edges = new THREE.EdgesGeometry(circle)
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity })
    const line = new THREE.LineSegments(edges, mat)
    line.position.set(x, y, z)
    parent.add(line)
    circle.dispose()
    geometries.push(edges)
    materials.push(mat)
    return line
  }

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

  if (isAmbientLight) {
    // ── SCROLL-DRIVEN ARCHITECTURAL BLUEPRINT LAYER FOR CREAM SECTIONS ──
    const leftTower = new THREE.Group()
    const rightPavilion = new THREE.Group()
    const centerAxis = new THREE.Group()
    scene.add(leftTower, rightPavilion, centerAxis)

    // Left architectural axonometric volume (warm bronze + navy hairline)
    const ltMain = addWireBox(leftTower, 3.0, 4.4, 2.4, 0, 0, 0, bronzeColor, 0.24)
    const ltSub = addWireBox(leftTower, 2.0, 2.2, 3.0, 0.85, -1.0, 0.4, secondaryColor, 0.14)
    const ltCrown = addWireBox(leftTower, 1.4, 1.5, 1.4, -0.55, 2.1, -0.25, greigeColor, 0.18)

    // Right cantilevered architectural interior frame
    const rpMain = addWireBox(rightPavilion, 4.0, 2.3, 2.8, 0, 0.2, 0, bronzeColor, 0.23)
    const rpDeck = addWireBox(rightPavilion, 4.8, 0.48, 3.4, -0.25, -1.15, 0.2, secondaryColor, 0.15)
    const rpLoft = addWireBox(rightPavilion, 2.2, 1.6, 1.9, 0.9, 1.45, -0.35, greigeColor, 0.17)
    const rpRing = addBlueprintRing(rightPavilion, 2.6, 48, 0, 0, -0.8, bronzeColor, 0.12)
    rpRing.rotation.x = Math.PI / 2.6

    // Wide subtle golden-ratio architectural perspective plane
    const gridHelper = new THREE.GridHelper(26, 22, bronzeColor, greigeColor)
    gridHelper.position.set(0, -3.4, -3.2)
    gridHelper.rotation.x = 0.14
    if (Array.isArray(gridHelper.material)) {
      gridHelper.material.forEach((m) => {
        m.transparent = true
        m.opacity = 0.085
        materials.push(m)
      })
    } else {
      gridHelper.material.transparent = true
      gridHelper.material.opacity = 0.085
      materials.push(gridHelper.material)
    }
    geometries.push(gridHelper.geometry)
    centerAxis.add(gridHelper)

    // Floating warm bronze & navy architectural coordinate motes
    const particleCount = 64
    const posArr = new Float32Array(particleCount * 3)
    for (let i = 0; i < particleCount; i += 1) {
      posArr[i * 3] = (Math.random() - 0.5) * 22
      posArr[i * 3 + 1] = (Math.random() - 0.5) * 14
      posArr[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1
    }
    const particleGeo = new THREE.BufferGeometry()
    particleGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3))
    const particleMat = new THREE.PointsMaterial({
      color: bronzeColor,
      size: 0.08,
      transparent: true,
      opacity: 0.42,
    })
    const particles = new THREE.Points(particleGeo, particleMat)
    scene.add(particles)
    geometries.push(particleGeo)
    materials.push(particleMat)

    updateLayout = (w) => {
      const compact = w < 900
      leftTower.position.set(compact ? -2.2 : -5.4, compact ? 1.8 : 0.4, -1.6)
      rightPavilion.position.set(compact ? 2.1 : 5.3, compact ? -1.4 : -0.3, -1.0)
      const sc = compact ? 0.72 : 1
      leftTower.scale.setScalar(sc)
      rightPavilion.scale.setScalar(sc)
    }

    updateScene = (t) => {
      scroll.cur += (scroll.target - scroll.cur) * 0.055
      const s = scroll.cur

      // Glide architectural sculptures smoothly as the visitor scrolls through cream sections
      leftTower.rotation.y = 0.35 + t * 0.32 + s * Math.PI * 1.15 + mouse.x * 0.14
      leftTower.rotation.x = 0.18 + Math.sin(s * Math.PI * 2) * 0.16 + mouse.y * 0.06
      leftTower.position.y = (window.innerWidth < 900 ? 1.8 : 0.6) - s * 1.4 + Math.sin(t * 0.9) * 0.15

      rightPavilion.rotation.y = -0.45 - t * 0.28 - s * Math.PI * 1.05 + mouse.x * 0.16
      rightPavilion.rotation.x = 0.14 + Math.cos(s * Math.PI * 2) * 0.14 + mouse.y * 0.07
      rightPavilion.position.y = (window.innerWidth < 900 ? -1.4 : -0.4) + s * 1.35 + Math.cos(t * 0.8) * 0.15

      ltMain.rotation.z = Math.sin(t * 0.6 + s * 3) * 0.03
      ltSub.position.y = -1.0 + Math.sin(t * 1.2) * 0.07
      ltCrown.position.y = 2.1 + Math.cos(t * 1.1) * 0.06

      rpMain.rotation.z = Math.cos(t * 0.5 + s * 3) * 0.025
      rpDeck.position.x = -0.25 + Math.sin(t * 0.7) * 0.08
      rpLoft.position.y = 1.45 + Math.sin(t * 1.3) * 0.07
      rpRing.rotation.z = t * 0.35 + s * 2.2

      centerAxis.rotation.y = s * 0.38 + mouse.x * 0.06
      centerAxis.position.y = -s * 0.8

      particles.rotation.y = -t * 0.16 + s * 0.65 + mouse.x * 0.05
      particles.position.y = s * 2.2 - 1.0
    }
  } else {
    // ── HERO & DARK PROCESS ARCHITECTURAL SCULPTURE ──
    const archGroup = new THREE.Group()
    archGroup.position.set(props.variant === 'hero' ? 2.4 : 0, 0, 0)
    scene.add(archGroup)

    const volMain = addWireBox(archGroup, 4.4, 2.8, 3.2, 0.2, 0.1, 0, bronzeColor, 0.34)
    const volCantilever = addWireBox(archGroup, 2.9, 1.4, 2.2, 1.5, 1.15, 0.7, secondaryColor, 0.24)
    const volPodium = addWireBox(archGroup, 5.6, 0.55, 3.9, -0.2, -1.55, -0.15, bronzeColor, 0.26)
    const volCore = addWireBox(archGroup, 1.5, 3.6, 1.5, -1.35, 0.35, -0.5, secondaryColor, 0.22)

    const gridHelper = new THREE.GridHelper(18, 18, bronzeColor, secondaryColor)
    gridHelper.position.set(0, -2.5, -1.5)
    gridHelper.rotation.x = 0.08
    if (Array.isArray(gridHelper.material)) {
      gridHelper.material.forEach((m) => {
        m.transparent = true
        m.opacity = 0.1
        materials.push(m)
      })
    } else {
      gridHelper.material.transparent = true
      gridHelper.material.opacity = 0.1
      materials.push(gridHelper.material)
    }
    geometries.push(gridHelper.geometry)
    archGroup.add(gridHelper)

    const particleCount = props.variant === 'hero' ? 68 : 42
    const posArr = new Float32Array(particleCount * 3)
    for (let i = 0; i < particleCount; i += 1) {
      posArr[i * 3] = (Math.random() - 0.5) * 18
      posArr[i * 3 + 1] = (Math.random() - 0.5) * 10
      posArr[i * 3 + 2] = (Math.random() - 0.5) * 8
    }
    const particleGeo = new THREE.BufferGeometry()
    particleGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3))
    const particleMat = new THREE.PointsMaterial({
      color: bronzeColor,
      size: 0.065,
      transparent: true,
      opacity: 0.52,
    })
    const particles = new THREE.Points(particleGeo, particleMat)
    scene.add(particles)
    geometries.push(particleGeo)
    materials.push(particleMat)

    updateLayout = (w) => {
      archGroup.position.x = props.variant === 'hero' ? (w < 860 ? 0 : 2.4) : 0
    }

    updateScene = (t) => {
      archGroup.rotation.y = t * 0.45 + mouse.x * 0.18
      archGroup.rotation.x = 0.14 + Math.sin(t * 0.6) * 0.04 + mouse.y * 0.08

      volCantilever.position.y = 1.15 + Math.sin(t * 1.4) * 0.07
      volCore.position.y = 0.35 + Math.cos(t * 1.1) * 0.06
      volMain.rotation.z = Math.sin(t * 0.5) * 0.02
      volPodium.position.x = -0.2 + Math.sin(t * 0.7) * 0.06

      particles.rotation.y = -t * 0.22 + mouse.x * 0.05
      particles.position.y = Math.sin(t * 0.8) * 0.2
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
    // Ambient light layer rests while the user is still fully inside the opaque Hero at top
    if (isAmbientLight && (window.scrollY || 0) < window.innerHeight * 0.32) return

    const t = (now - start) * 0.00028
    mouse.x += (mouse.tx - mouse.x) * 0.04
    mouse.y += (mouse.ty - mouse.y) * 0.04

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
    geometries.forEach((g) => g.dispose())
    materials.forEach((m) => m.dispose())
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
