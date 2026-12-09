<template>
  <div ref="containerRef" class="three-arch-canvas" :class="`is-${variant}`" aria-hidden="true"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  variant: { type: String, default: 'hero' }, // 'hero' | 'dark' | 'light'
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
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' })
  } catch {
    return
  }

  const width = host.clientWidth || window.innerWidth
  const height = host.clientHeight || window.innerHeight
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  renderer.setSize(width, height)
  renderer.setClearColor(0x000000, 0)
  host.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100)
  camera.position.set(0, 0.35, 11.5)

  const isLight = props.variant === 'light'
  const bronzeColor = isLight ? 0x9b7248 : 0xc89d6e
  const creamColor = isLight ? 0x182538 : 0xf5f2ec

  // Root architectural sculpture group (spatial wireframe volumes + golden-ratio framing)
  const archGroup = new THREE.Group()
  archGroup.position.set(props.variant === 'hero' ? 2.4 : 0, 0, 0)
  scene.add(archGroup)

  const geometries = []
  const materials = []

  function addWireBox(w, h, d, x, y, z, color, opacity) {
    const box = new THREE.BoxGeometry(w, h, d)
    const edges = new THREE.EdgesGeometry(box)
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity })
    const line = new THREE.LineSegments(edges, mat)
    line.position.set(x, y, z)
    archGroup.add(line)
    box.dispose()
    geometries.push(edges)
    materials.push(mat)
    return line
  }

  // Interlocking architectural spatial volumes (inspired by modern villa / interior blueprint)
  const volMain = addWireBox(4.4, 2.8, 3.2, 0.2, 0.1, 0, bronzeColor, isLight ? 0.22 : 0.34)
  const volCantilever = addWireBox(2.9, 1.4, 2.2, 1.5, 1.15, 0.7, creamColor, isLight ? 0.16 : 0.24)
  const volPodium = addWireBox(5.6, 0.55, 3.9, -0.2, -1.55, -0.15, bronzeColor, isLight ? 0.16 : 0.26)
  const volCore = addWireBox(1.5, 3.6, 1.5, -1.35, 0.35, -0.5, creamColor, isLight ? 0.15 : 0.22)

  // Architectural floor blueprint grid
  const gridHelper = new THREE.GridHelper(18, 18, bronzeColor, creamColor)
  gridHelper.position.set(0, -2.5, -1.5)
  gridHelper.rotation.x = 0.08
  if (Array.isArray(gridHelper.material)) {
    gridHelper.material.forEach((m) => {
      m.transparent = true
      m.opacity = isLight ? 0.07 : 0.1
      materials.push(m)
    })
  } else {
    gridHelper.material.transparent = true
    gridHelper.material.opacity = isLight ? 0.07 : 0.1
    materials.push(gridHelper.material)
  }
  geometries.push(gridHelper.geometry)
  archGroup.add(gridHelper)

  // Warm floating architectural dust / light motes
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
    opacity: isLight ? 0.35 : 0.52,
  })
  const particles = new THREE.Points(particleGeo, particleMat)
  scene.add(particles)
  geometries.push(particleGeo)
  materials.push(particleMat)

  // Smooth mouse parallax target
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
  function onPointerMove(e) {
    mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2
    mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2
  }
  window.addEventListener('pointermove', onPointerMove, { passive: true })

  function onResize() {
    if (!host) return
    const w = host.clientWidth || window.innerWidth
    const h = host.clientHeight || window.innerHeight
    camera.aspect = w / Math.max(1, h)
    camera.updateProjectionMatrix()
    renderer.setSize(w, h)
    archGroup.position.x = props.variant === 'hero' ? (w < 860 ? 0 : 2.4) : 0
  }
  onResize()
  window.addEventListener('resize', onResize, { passive: true })

  let rafId = 0
  let paused = false
  const start = performance.now()

  // Pause rendering when offscreen for ultra-smooth scrolling & battery efficiency
  const visibilityObserver =
    'IntersectionObserver' in window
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

    const t = (now - start) * 0.00028
    mouse.x += (mouse.tx - mouse.x) * 0.04
    mouse.y += (mouse.ty - mouse.y) * 0.04

    archGroup.rotation.y = t * 0.45 + mouse.x * 0.18
    archGroup.rotation.x = 0.14 + Math.sin(t * 0.6) * 0.04 + mouse.y * 0.08

    volCantilever.position.y = 1.15 + Math.sin(t * 1.4) * 0.07
    volCore.position.y = 0.35 + Math.cos(t * 1.1) * 0.06
    volMain.rotation.z = Math.sin(t * 0.5) * 0.02
    volPodium.position.x = -0.2 + Math.sin(t * 0.7) * 0.06

    particles.rotation.y = -t * 0.22 + mouse.x * 0.05
    particles.position.y = Math.sin(t * 0.8) * 0.2

    renderer.render(scene, camera)
  }
  rafId = requestAnimationFrame(animate)

  cleanupFn = () => {
    cancelAnimationFrame(rafId)
    visibilityObserver?.disconnect()
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('resize', onResize)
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

.three-arch-canvas :deep(canvas) {
  width: 100% !important;
  height: 100% !important;
  display: block;
}
</style>
