/**
 * Luxury Architectural CAD / Gold-Foil Blueprint 3D Models + After Effects-Style
 * Interconnected Motion Systems (Exploded Axonometric · Bezier Conduits + Light Pulses · Live Plexus)
 * for PH_47 DESIGN — Zero per-frame GC allocations, 60fps smooth, 100% theme-color synced.
 */

function track(reg, geo, mat) {
  if (geo) reg.geometries.push(geo)
  if (mat) {
    if (Array.isArray(mat)) reg.materials.push(...mat)
    else reg.materials.push(mat)
  }
}

export function trackColorRole(reg, mat, role) {
  if (!mat || !role) return
  if (!Array.isArray(reg.colored)) reg.colored = []
  reg.colored.push({ mat, role })
}

export function applyThreePalette(reg, palette) {
  if (!reg || !palette || !Array.isArray(reg.colored)) return
  for (const item of reg.colored) {
    const hex = palette[item.role]
    if (hex && item.mat?.color?.set) {
      item.mat.color.set(hex)
    }
  }
}

function addCadPart(
  parent,
  reg,
  geo,
  edgeMat,
  ghostMat,
  { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0 } = {},
) {
  const group = new reg.THREE.Group()
  group.position.set(x, y, z)
  group.rotation.set(rx, ry, rz)

  if (ghostMat) {
    const mesh = new reg.THREE.Mesh(geo, ghostMat)
    group.add(mesh)
  }
  if (edgeMat) {
    const edgesGeo = new reg.THREE.EdgesGeometry(geo, 18)
    const lines = new reg.THREE.LineSegments(edgesGeo, edgeMat)
    group.add(lines)
    reg.geometries.push(edgesGeo)
  }
  reg.geometries.push(geo)
  parent.add(group)
  return group
}

function addArchitecturalCompass(
  parent,
  THREE,
  reg,
  { radius = 4.6, y = -1.78, color = 0xd8b588, opacity = 0.34, role = '' },
) {
  const grp = new THREE.Group()
  grp.position.y = y

  for (const [r1, r2, op] of [
    [radius, radius + 0.025, opacity],
    [radius - 0.38, radius - 0.365, opacity * 0.55],
  ]) {
    const rGeo = new THREE.RingGeometry(r1, r2, 96)
    rGeo.rotateX(-Math.PI / 2)
    const rMat = new THREE.MeshBasicMaterial({
      color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: op,
    })
    grp.add(new THREE.Mesh(rGeo, rMat))
    track(reg, rGeo, rMat)
    if (role) trackColorRole(reg, rMat, role)
  }

  const tickPoints = []
  const tickCount = 36
  for (let i = 0; i < tickCount; i += 1) {
    const a = (i / tickCount) * Math.PI * 2
    const len = i % 3 === 0 ? 0.24 : 0.1
    tickPoints.push(
      Math.cos(a) * (radius - len),
      0,
      Math.sin(a) * (radius - len),
      Math.cos(a) * radius,
      0,
      Math.sin(a) * radius,
    )
  }
  const axisExt = radius + 0.7
  tickPoints.push(-axisExt, 0, 0, axisExt, 0, 0, 0, 0, -axisExt, 0, 0, axisExt)

  const tickGeo = new THREE.BufferGeometry()
  tickGeo.setAttribute('position', new THREE.Float32BufferAttribute(tickPoints, 3))
  const tickMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: opacity * 0.65 })
  grp.add(new THREE.LineSegments(tickGeo, tickMat))
  track(reg, tickGeo, tickMat)
  if (role) trackColorRole(reg, tickMat, role)

  parent.add(grp)
  return grp
}

function addVertexNodes(
  parent,
  THREE,
  reg,
  coords,
  { color = 0xe8cca0, size = 0.085, opacity = 0.85, role = '' } = {},
) {
  const flat = []
  for (const [x, y, z] of coords) flat.push(x, y, z)
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(flat, 3))
  const mat = new THREE.PointsMaterial({ color, size, transparent: true, opacity })
  const pts = new THREE.Points(geo, mat)
  parent.add(pts)
  track(reg, geo, mat)
  if (role) trackColorRole(reg, mat, role)
  return pts
}

/**
 * Vertical CAD projection axes that stretch & glow as an architectural model explodes into strata.
 */
function createExplodedAxes(
  parent,
  THREE,
  reg,
  corners,
  { yBottom = -1.6, yTopBase = 2.0, maxLift = 1.1, color = 0xe5c99f, maxOpacity = 0.52, role = 'heroGlow' },
) {
  const count = corners.length
  const positions = new Float32Array(count * 2 * 3)
  for (let i = 0; i < count; i += 1) {
    const [cx, cz] = corners[i]
    const off = i * 6
    positions[off] = cx
    positions[off + 1] = yBottom
    positions[off + 2] = cz
    positions[off + 3] = cx
    positions[off + 4] = yTopBase
    positions[off + 5] = cz
  }
  const geo = new THREE.BufferGeometry()
  const posAttr = new THREE.BufferAttribute(positions, 3)
  posAttr.setUsage(THREE.DynamicDrawUsage)
  geo.setAttribute('position', posAttr)

  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0 })
  const lines = new THREE.LineSegments(geo, mat)
  parent.add(lines)
  track(reg, geo, mat)
  trackColorRole(reg, mat, role)

  return {
    update(amount) {
      const a = Math.max(0, Math.min(1, amount))
      const topY = yTopBase + a * maxLift
      for (let i = 0; i < count; i += 1) {
        positions[i * 6 + 4] = topY
      }
      posAttr.needsUpdate = true
      mat.opacity = a > 0.02 ? maxOpacity * Math.min(1, a * 1.35) : 0
    },
  }
}

/**
 * After Effects-style Glowing Cubic Bezier Conduits + Traveling Light Pulses
 * physically linking anchor points across rotating/exploding 3D architectural models.
 */
export function createConduitNetwork(
  THREE,
  reg,
  links,
  {
    segments = 28,
    lineColor = 0xc89d66,
    pulseColor = 0xffe4b3,
    lineOpacity = 0.42,
    pulseSize = 0.16,
    anchorSize = 0.11,
    lineRole = 'heroGold',
    pulseRole = 'heroGlow',
  } = {},
) {
  const group = new THREE.Group()
  const linkCount = links.length

  const linePositions = new Float32Array(linkCount * segments * 2 * 3)
  const lineGeo = new THREE.BufferGeometry()
  const lineAttr = new THREE.BufferAttribute(linePositions, 3)
  lineAttr.setUsage(THREE.DynamicDrawUsage)
  lineGeo.setAttribute('position', lineAttr)

  const lineMat = new THREE.LineBasicMaterial({
    color: lineColor,
    transparent: true,
    opacity: lineOpacity,
  })
  const lineMesh = new THREE.LineSegments(lineGeo, lineMat)
  lineMesh.frustumCulled = false
  group.add(lineMesh)
  track(reg, lineGeo, lineMat)
  trackColorRole(reg, lineMat, lineRole)

  // 2 traveling light pulses per link + 2 endpoint anchor beads per link
  const pulsePositions = new Float32Array(linkCount * 2 * 3)
  const pulseGeo = new THREE.BufferGeometry()
  const pulseAttr = new THREE.BufferAttribute(pulsePositions, 3)
  pulseAttr.setUsage(THREE.DynamicDrawUsage)
  pulseGeo.setAttribute('position', pulseAttr)
  const pulseMat = new THREE.PointsMaterial({
    color: pulseColor,
    size: pulseSize,
    transparent: true,
    opacity: 0.95,
  })
  const pulsePoints = new THREE.Points(pulseGeo, pulseMat)
  pulsePoints.frustumCulled = false
  group.add(pulsePoints)
  track(reg, pulseGeo, pulseMat)
  trackColorRole(reg, pulseMat, pulseRole)

  const anchorPositions = new Float32Array(linkCount * 2 * 3)
  const anchorGeo = new THREE.BufferGeometry()
  const anchorAttr = new THREE.BufferAttribute(anchorPositions, 3)
  anchorAttr.setUsage(THREE.DynamicDrawUsage)
  anchorGeo.setAttribute('position', anchorAttr)
  const anchorMat = new THREE.PointsMaterial({
    color: lineColor,
    size: anchorSize,
    transparent: true,
    opacity: 0.85,
  })
  const anchorPoints = new THREE.Points(anchorGeo, anchorMat)
  anchorPoints.frustumCulled = false
  group.add(anchorPoints)
  track(reg, anchorGeo, anchorMat)
  trackColorRole(reg, anchorMat, lineRole)

  // Pre-allocated scratch vectors (zero GC during 60fps animate loop)
  const p0 = new THREE.Vector3()
  const p1 = new THREE.Vector3()
  const p2 = new THREE.Vector3()
  const p3 = new THREE.Vector3()

  function evalBezier(outArr, offset, u) {
    const inv = 1 - u
    const b0 = inv * inv * inv
    const b1 = 3 * inv * inv * u
    const b2 = 3 * inv * u * u
    const b3 = u * u * u
    outArr[offset] = b0 * p0.x + b1 * p1.x + b2 * p2.x + b3 * p3.x
    outArr[offset + 1] = b0 * p0.y + b1 * p1.y + b2 * p2.y + b3 * p3.y
    outArr[offset + 2] = b0 * p0.z + b1 * p1.z + b2 * p2.z + b3 * p3.z
  }

  return {
    group,
    update(t) {
      let lineIdx = 0
      for (let i = 0; i < linkCount; i += 1) {
        const lk = links[i]
        p0.set(lk.fromLocal[0], lk.fromLocal[1], lk.fromLocal[2])
        if (lk.fromModel) lk.fromModel.localToWorld(p0)

        p3.set(lk.toLocal[0], lk.toLocal[1], lk.toLocal[2])
        if (lk.toModel) lk.toModel.localToWorld(p3)

        const dx = p3.x - p0.x
        const dy = p3.y - p0.y
        const dz = p3.z - p0.z
        const arcY = lk.arcY ?? 0.9
        const arcZ = lk.arcZ ?? 0.65

        p1.set(p0.x + dx * 0.34, p0.y + dy * 0.25 + arcY, p0.z + dz * 0.34 + arcZ)
        p2.set(p0.x + dx * 0.68, p0.y + dy * 0.78 - arcY * 0.55, p0.z + dz * 0.68 + arcZ * 0.6)

        // Anchor endpoints
        anchorPositions[i * 6] = p0.x
        anchorPositions[i * 6 + 1] = p0.y
        anchorPositions[i * 6 + 2] = p0.z
        anchorPositions[i * 6 + 3] = p3.x
        anchorPositions[i * 6 + 4] = p3.y
        anchorPositions[i * 6 + 5] = p3.z

        // Sample cubic Bezier polyline
        for (let s = 0; s < segments; s += 1) {
          const uA = s / segments
          const uB = (s + 1) / segments
          evalBezier(linePositions, lineIdx, uA)
          lineIdx += 3
          evalBezier(linePositions, lineIdx, uB)
          lineIdx += 3
        }

        // 2 traveling light pulses per curve
        const speed = lk.speed || 0.75
        const u1 = ((t * speed + i * 0.33) % 1 + 1) % 1
        const u2 = (u1 + 0.5) % 1
        evalBezier(pulsePositions, i * 6, u1)
        evalBezier(pulsePositions, i * 6 + 3, u2)
      }

      lineAttr.needsUpdate = true
      pulseAttr.needsUpdate = true
      anchorAttr.needsUpdate = true
    },
  }
}

/**
 * After Effects Plexus-style Live Interconnected Particle Field:
 * Drifting golden nodes dynamically link to nearby nodes AND directly to 3D building anchors.
 */
export function createPlexusSystem(
  THREE,
  reg,
  {
    count = 26,
    bounds = { x: 14, y: 7.5, z: 5, offsetX: 0, offsetY: 0, offsetZ: -0.6 },
    maxDist = 3.15,
    maxSegments = 76,
    lineColor = 0xd4b082,
    nodeColor = 0xffe2b3,
    lineOpacity = 0.24,
    nodeOpacity = 0.68,
    nodeSize = 0.075,
    lineRole = 'heroBronze',
    nodeRole = 'heroParticle',
    anchorRefs = [],
  } = {},
) {
  const group = new THREE.Group()
  const nodes = []
  for (let i = 0; i < count; i += 1) {
    const bx = (Math.random() - 0.5) * bounds.x + (bounds.offsetX || 0)
    const by = (Math.random() - 0.5) * bounds.y + (bounds.offsetY || 0)
    const bz = (Math.random() - 0.5) * bounds.z + (bounds.offsetZ || 0)
    nodes.push({
      bx,
      by,
      bz,
      x: bx,
      y: by,
      z: bz,
      spX: 0.45 + Math.random() * 0.75,
      spY: 0.4 + Math.random() * 0.7,
      ampX: 0.35 + Math.random() * 0.55,
      ampY: 0.25 + Math.random() * 0.48,
      phase: Math.random() * Math.PI * 2,
    })
  }

  const nodePositions = new Float32Array(count * 3)
  const nodeGeo = new THREE.BufferGeometry()
  const nodeAttr = new THREE.BufferAttribute(nodePositions, 3)
  nodeAttr.setUsage(THREE.DynamicDrawUsage)
  nodeGeo.setAttribute('position', nodeAttr)
  const nodeMat = new THREE.PointsMaterial({
    color: nodeColor,
    size: nodeSize,
    transparent: true,
    opacity: nodeOpacity,
  })
  const nodePoints = new THREE.Points(nodeGeo, nodeMat)
  nodePoints.frustumCulled = false
  group.add(nodePoints)
  track(reg, nodeGeo, nodeMat)
  trackColorRole(reg, nodeMat, nodeRole)

  const linePositions = new Float32Array(maxSegments * 2 * 3)
  const lineGeo = new THREE.BufferGeometry()
  const lineAttr = new THREE.BufferAttribute(linePositions, 3)
  lineAttr.setUsage(THREE.DynamicDrawUsage)
  lineGeo.setAttribute('position', lineAttr)
  const lineMat = new THREE.LineBasicMaterial({
    color: lineColor,
    transparent: true,
    opacity: lineOpacity,
  })
  const lineMesh = new THREE.LineSegments(lineGeo, lineMat)
  lineMesh.frustumCulled = false
  group.add(lineMesh)
  track(reg, lineGeo, lineMat)
  trackColorRole(reg, lineMat, lineRole)

  const maxDistSq = maxDist * maxDist
  const anchorDistSq = (maxDist * 1.15) * (maxDist * 1.15)
  const anchorWorld = anchorRefs.map(() => new THREE.Vector3())

  return {
    group,
    update(t, mouseX = 0, mouseY = 0) {
      for (let i = 0; i < count; i += 1) {
        const n = nodes[i]
        n.x = n.bx + Math.sin(t * n.spX + n.phase) * n.ampX + mouseX * 0.35
        n.y = n.by + Math.cos(t * n.spY + n.phase * 1.3) * n.ampY - mouseY * 0.25
        n.z = n.bz + Math.sin(t * 0.5 + n.phase) * 0.28
        nodePositions[i * 3] = n.x
        nodePositions[i * 3 + 1] = n.y
        nodePositions[i * 3 + 2] = n.z
      }
      nodeAttr.needsUpdate = true

      for (let a = 0; a < anchorRefs.length; a += 1) {
        const ref = anchorRefs[a]
        anchorWorld[a].set(ref.local[0], ref.local[1], ref.local[2])
        if (ref.model) ref.model.localToWorld(anchorWorld[a])
      }

      let seg = 0
      // 1. Connect floating nodes directly onto architectural building corners
      for (let a = 0; a < anchorWorld.length && seg < maxSegments; a += 1) {
        const aw = anchorWorld[a]
        let linkedForAnchor = 0
        for (let i = 0; i < count && seg < maxSegments && linkedForAnchor < 2; i += 1) {
          const n = nodes[i]
          const dx = aw.x - n.x
          const dy = aw.y - n.y
          const dz = aw.z - n.z
          if (dx * dx + dy * dy + dz * dz < anchorDistSq) {
            const off = seg * 6
            linePositions[off] = aw.x
            linePositions[off + 1] = aw.y
            linePositions[off + 2] = aw.z
            linePositions[off + 3] = n.x
            linePositions[off + 4] = n.y
            linePositions[off + 5] = n.z
            seg += 1
            linkedForAnchor += 1
          }
        }
      }

      // 2. Connect nearby floating Plexus nodes to each other
      for (let i = 0; i < count && seg < maxSegments; i += 1) {
        const a = nodes[i]
        for (let j = i + 1; j < count && seg < maxSegments; j += 1) {
          const b = nodes[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const dz = a.z - b.z
          if (dx * dx + dy * dy + dz * dz < maxDistSq) {
            const off = seg * 6
            linePositions[off] = a.x
            linePositions[off + 1] = a.y
            linePositions[off + 2] = a.z
            linePositions[off + 3] = b.x
            linePositions[off + 4] = b.y
            linePositions[off + 5] = b.z
            seg += 1
          }
        }
      }

      lineGeo.setDrawRange(0, seg * 2)
      lineAttr.needsUpdate = true
    },
  }
}

/**
 * 1. HERO MODEL: Exploded-Capable Luxury Gold-Foil CAD Blueprint of a 2.5-Story Villa
 */
export function buildHeroVillaModel(THREE, reg) {
  reg.THREE = THREE
  const root = new THREE.Group()

  const lineGold = new THREE.LineBasicMaterial({ color: 0xdfbc8c, transparent: true, opacity: 0.78 })
  const lineBronze = new THREE.LineBasicMaterial({ color: 0xb68a58, transparent: true, opacity: 0.56 })
  const lineIvory = new THREE.LineBasicMaterial({ color: 0xf4f0e8, transparent: true, opacity: 0.36 })
  const lineGlow = new THREE.LineBasicMaterial({ color: 0xffe2b3, transparent: true, opacity: 0.88 })

  const ghostNavy = new THREE.MeshBasicMaterial({
    color: 0x162436,
    transparent: true,
    opacity: 0.07,
    depthWrite: false,
  })
  const ghostGold = new THREE.MeshBasicMaterial({
    color: 0xd8b588,
    transparent: true,
    opacity: 0.055,
    depthWrite: false,
  })

  track(reg, null, [lineGold, lineBronze, lineIvory, lineGlow, ghostNavy, ghostGold])
  trackColorRole(reg, lineGold, 'heroGold')
  trackColorRole(reg, lineBronze, 'heroBronze')
  trackColorRole(reg, lineGlow, 'heroGlow')
  trackColorRole(reg, ghostGold, 'heroGold')

  // 4 Architectural Strata for smooth Exploded Axonometric transitions
  const plinth = new THREE.Group()
  const ground = new THREE.Group()
  const upper = new THREE.Group()
  const roof = new THREE.Group()
  root.add(plinth, ground, upper, roof)

  // Stratum 0: Site plinth, stairs, lap pool, compass, grid
  addCadPart(plinth, reg, new THREE.BoxGeometry(6.8, 0.24, 5.0), lineBronze, ghostNavy, { y: -1.62 })
  addCadPart(plinth, reg, new THREE.BoxGeometry(5.4, 0.16, 3.85), lineGold, ghostNavy, { x: -0.1, y: -1.42, z: -0.1 })
  addCadPart(plinth, reg, new THREE.BoxGeometry(1.5, 0.08, 0.42), lineGold, null, { x: -1.15, y: -1.46, z: 1.96 })
  addCadPart(plinth, reg, new THREE.BoxGeometry(1.5, 0.08, 0.24), lineGold, null, { x: -1.15, y: -1.38, z: 1.87 })
  addCadPart(plinth, reg, new THREE.BoxGeometry(2.35, 0.06, 1.25), lineIvory, ghostGold, { x: 1.75, y: -1.48, z: 1.62 })

  for (const [tx, tz, sc] of [
    [-2.95, 1.72, 0.92],
    [2.95, -1.45, 1.08],
  ]) {
    const tGrp = new THREE.Group()
    tGrp.position.set(tx, -1.5, tz)
    tGrp.scale.setScalar(sc)
    addCadPart(tGrp, reg, new THREE.CylinderGeometry(0.02, 0.03, 0.85, 6), lineBronze, null, { y: 0.42 })
    addCadPart(tGrp, reg, new THREE.ConeGeometry(0.38, 1.2, 8), lineIvory, null, { y: 1.25 })
    plinth.add(tGrp)
  }

  addArchitecturalCompass(plinth, THREE, reg, { radius: 4.5, y: -1.78, color: 0xd8b588, opacity: 0.34, role: 'heroGold' })
  const grid = new THREE.GridHelper(13, 16, 0xc99f6d, 0x3b4d63)
  grid.position.y = -1.8
  if (Array.isArray(grid.material)) {
    grid.material.forEach((m) => {
      m.transparent = true
      m.opacity = 0.14
    })
  } else {
    grid.material.transparent = true
    grid.material.opacity = 0.14
  }
  track(reg, grid.geometry, grid.material)
  plinth.add(grid)

  // Stratum 1: Ground floor volumes + mullions + portal
  addCadPart(ground, reg, new THREE.BoxGeometry(2.45, 1.44, 2.95), lineGold, ghostNavy, { x: -1.3, y: -0.62, z: -0.3 })
  addCadPart(ground, reg, new THREE.BoxGeometry(2.4, 1.32, 2.45), lineIvory, ghostGold, { x: 1.02, y: -0.68, z: -0.22 })
  for (let i = 0; i <= 4; i += 1) {
    addCadPart(ground, reg, new THREE.BoxGeometry(0.025, 1.32, 0.03), lineBronze, null, {
      x: -0.14 + i * 0.58,
      y: -0.68,
      z: 1.0,
    })
  }
  addCadPart(ground, reg, new THREE.BoxGeometry(0.76, 1.16, 0.06), lineGlow, ghostGold, { x: -1.15, y: -0.76, z: 1.18 })

  // Stratum 2: Cantilever slab + 2nd floor Master Suite + vertical louvers + balcony
  addCadPart(upper, reg, new THREE.BoxGeometry(5.8, 0.18, 3.8), lineGold, ghostNavy, { x: 0.1, y: 0.15, z: -0.08 })
  addCadPart(upper, reg, new THREE.BoxGeometry(3.7, 1.46, 3.2), lineGold, ghostNavy, { x: 0.92, y: 0.96, z: 0.14 })
  addCadPart(upper, reg, new THREE.BoxGeometry(2.55, 0.98, 0.08), lineGlow, ghostGold, { x: 0.92, y: 0.96, z: 1.74 })
  for (let i = 0; i < 9; i += 1) {
    addCadPart(upper, reg, new THREE.BoxGeometry(0.04, 1.4, 0.16), lineGold, null, {
      x: -2.35 + i * 0.21,
      y: 0.95,
      z: 1.16,
    })
  }
  addCadPart(upper, reg, new THREE.BoxGeometry(1.95, 1.4, 2.45), lineBronze, ghostNavy, { x: -1.6, y: 0.95, z: -0.12 })
  addCadPart(upper, reg, new THREE.BoxGeometry(2.1, 0.42, 0.03), lineIvory, ghostGold, { x: -1.6, y: 0.46, z: 1.68 })
  addCadPart(upper, reg, new THREE.BoxGeometry(2.12, 0.03, 0.05), lineGlow, null, { x: -1.6, y: 0.68, z: 1.68 })
  addVertexNodes(
    upper,
    THREE,
    reg,
    [
      [-2.8, 0.24, 1.82],
      [3.0, 0.24, 1.82],
      [2.77, 1.69, 1.74],
      [-0.93, 1.69, 1.74],
    ],
    { color: 0xf4d8aa, size: 0.095, opacity: 0.92, role: 'heroGlow' },
  )

  // Stratum 3: Floating roof slab + sky-glass pergola canopy
  addCadPart(roof, reg, new THREE.BoxGeometry(6.05, 0.2, 4.05), lineGold, ghostNavy, { x: 0.16, y: 1.78, z: 0.04 })
  const pY = 1.88
  for (const [px, pz] of [
    [-1.35, -1.05],
    [1.55, -1.05],
    [-1.35, 1.1],
    [1.55, 1.1],
  ]) {
    addCadPart(roof, reg, new THREE.BoxGeometry(0.05, 1.0, 0.05), lineGold, null, { x: px, y: pY + 0.5, z: pz })
  }
  for (let i = 0; i < 6; i += 1) {
    addCadPart(roof, reg, new THREE.BoxGeometry(3.05, 0.04, 0.04), lineBronze, null, {
      x: 0.1,
      y: pY + 1.0,
      z: -1.05 + i * 0.43,
    })
  }
  addCadPart(roof, reg, new THREE.BoxGeometry(3.12, 0.03, 2.25), lineIvory, ghostGold, { x: 0.1, y: pY + 1.05, z: 0.02 })
  addCadPart(roof, reg, new THREE.BoxGeometry(1.4, 0.92, 1.25), lineBronze, ghostNavy, { x: -1.8, y: pY + 0.46, z: -0.9 })
  addVertexNodes(
    roof,
    THREE,
    reg,
    [
      [-2.85, 1.88, 2.06],
      [3.18, 1.88, 2.06],
      [-2.85, 1.88, -1.98],
      [3.18, 1.88, -1.98],
      [1.55, 2.92, 1.1],
      [-1.35, 2.92, 1.1],
      [1.55, 2.92, -1.05],
      [-1.35, 2.92, -1.05],
    ],
    { color: 0xf4d8aa, size: 0.095, opacity: 0.92, role: 'heroGlow' },
  )

  // 4 Vertical Exploded CAD Projection Axes linking Plinth -> Roof
  const axes = createExplodedAxes(
    root,
    THREE,
    reg,
    [
      [-2.8, 1.82],
      [3.0, 1.82],
      [-2.8, -1.86],
      [3.0, -1.86],
    ],
    { yBottom: -1.62, yTopBase: 1.9, maxLift: 1.05, color: 0xffe2b3, maxOpacity: 0.56, role: 'heroGlow' },
  )

  root.userData.setExplode = (amount) => {
    const a = Math.max(0, Math.min(1, amount))
    ground.position.y = a * 0.22
    upper.position.y = a * 0.58
    roof.position.y = a * 1.02
    axes.update(a)
  }

  root.userData.strata = { plinth, ground, upper, roof }
  return root
}

/**
 * 2. CREAM AMBIENT LEFT MODEL: Exploded Axonometric Villa House
 */
export function buildCreamHouseModel(THREE, reg) {
  reg.THREE = THREE
  const root = new THREE.Group()

  const lineBronze = new THREE.LineBasicMaterial({ color: 0x9b7146, transparent: true, opacity: 0.46 })
  const lineNavy = new THREE.LineBasicMaterial({ color: 0x182538, transparent: true, opacity: 0.26 })
  const ghostCream = new THREE.MeshBasicMaterial({
    color: 0xf4f0e8,
    transparent: true,
    opacity: 0.07,
    depthWrite: false,
  })
  track(reg, null, [lineBronze, lineNavy, ghostCream])
  trackColorRole(reg, lineBronze, 'lightAccent')
  trackColorRole(reg, lineNavy, 'lightStruct')

  const plinth = new THREE.Group()
  const floor1 = new THREE.Group()
  const floor2 = new THREE.Group()
  const roof = new THREE.Group()
  root.add(plinth, floor1, floor2, roof)

  // Plinth + compass
  addCadPart(plinth, reg, new THREE.BoxGeometry(4.3, 0.18, 3.5), lineBronze, ghostCream, { y: -1.55 })
  addCadPart(plinth, reg, new THREE.BoxGeometry(1.25, 0.1, 0.42), lineBronze, null, { y: -1.42, z: 1.68 })
  addArchitecturalCompass(plinth, THREE, reg, { radius: 3.1, y: -1.66, color: 0x9b7146, opacity: 0.24, role: 'lightAccent' })

  // Floor 1 + Portico columns
  addCadPart(floor1, reg, new THREE.BoxGeometry(3.35, 1.28, 2.55), lineNavy, ghostCream, { y: -0.8, z: -0.14 })
  addCadPart(floor1, reg, new THREE.BoxGeometry(1.6, 0.14, 0.85), lineBronze, null, { y: -0.12, z: 1.42 })
  addCadPart(floor1, reg, new THREE.BoxGeometry(0.16, 1.22, 0.16), lineBronze, null, { x: -0.6, y: -0.82, z: 1.7 })
  addCadPart(floor1, reg, new THREE.BoxGeometry(0.16, 1.22, 0.16), lineBronze, null, { x: 0.6, y: -0.82, z: 1.7 })
  addCadPart(floor1, reg, new THREE.BoxGeometry(0.6, 0.94, 0.06), lineBronze, null, { y: -0.95, z: 1.15 })
  addCadPart(floor1, reg, new THREE.BoxGeometry(0.52, 0.76, 0.06), lineNavy, null, { x: -1.1, y: -0.78, z: 1.15 })
  addCadPart(floor1, reg, new THREE.BoxGeometry(0.52, 0.76, 0.06), lineNavy, null, { x: 1.1, y: -0.78, z: 1.15 })

  // Floor 2 + Balcony
  addCadPart(floor2, reg, new THREE.BoxGeometry(3.6, 0.12, 2.8), lineBronze, null, { y: -0.08, z: -0.14 })
  addCadPart(floor2, reg, new THREE.BoxGeometry(3.25, 1.2, 2.45), lineNavy, ghostCream, { y: 0.58, z: -0.14 })
  addCadPart(floor2, reg, new THREE.BoxGeometry(1.56, 0.34, 0.04), lineBronze, null, { y: 0.15, z: 1.82 })
  for (const wx of [-1.0, 0, 1.0]) {
    addCadPart(floor2, reg, new THREE.BoxGeometry(0.54, 0.8, 0.06), lineNavy, null, { x: wx, y: 0.6, z: 1.1 })
  }

  // Roof + Cornice
  addCadPart(roof, reg, new THREE.BoxGeometry(3.7, 0.12, 2.9), lineBronze, null, { y: 1.26, z: -0.14 })
  const roofGeo = new THREE.ConeGeometry(2.6, 1.1, 4)
  roofGeo.rotateY(Math.PI / 4)
  addCadPart(roof, reg, roofGeo, lineBronze, ghostCream, { y: 1.88, z: -0.14 })

  const axes = createExplodedAxes(
    root,
    THREE,
    reg,
    [
      [-1.72, 1.22],
      [1.72, 1.22],
      [-1.72, -1.48],
      [1.72, -1.48],
    ],
    { yBottom: -1.55, yTopBase: 1.32, maxLift: 0.92, color: 0x9b7146, maxOpacity: 0.42, role: 'lightAccent' },
  )

  root.userData.setExplode = (amount) => {
    const a = Math.max(0, Math.min(1, amount))
    floor1.position.y = a * 0.16
    floor2.position.y = a * 0.48
    roof.position.y = a * 0.88
    axes.update(a)
  }
  root.userData.strata = { plinth, floor1, floor2, roof }
  return root
}

/**
 * 3. CREAM AMBIENT RIGHT MODEL: Interior Lounge Vignette (linked via Bezier conduits to Left Villa)
 */
export function buildCreamInteriorModel(THREE, reg) {
  reg.THREE = THREE
  const root = new THREE.Group()

  const lineBronze = new THREE.LineBasicMaterial({ color: 0x9b7146, transparent: true, opacity: 0.46 })
  const lineNavy = new THREE.LineBasicMaterial({ color: 0x182538, transparent: true, opacity: 0.26 })
  const ghostCream = new THREE.MeshBasicMaterial({
    color: 0xf4f0e8,
    transparent: true,
    opacity: 0.07,
    depthWrite: false,
  })
  track(reg, null, [lineBronze, lineNavy, ghostCream])
  trackColorRole(reg, lineBronze, 'lightAccent')
  trackColorRole(reg, lineNavy, 'lightStruct')

  const wallGroup = new THREE.Group()
  const furnitureGroup = new THREE.Group()
  root.add(wallGroup, furnitureGroup)

  addCadPart(wallGroup, reg, new THREE.BoxGeometry(3.4, 2.35, 0.08), lineNavy, ghostCream, { y: 0.15, z: -1.32 })
  for (let i = 0; i < 10; i += 1) {
    addCadPart(wallGroup, reg, new THREE.BoxGeometry(0.06, 2.25, 0.09), lineBronze, null, {
      x: -1.48 + i * 0.19,
      y: 0.15,
      z: -1.24,
    })
  }
  addCadPart(wallGroup, reg, new THREE.BoxGeometry(0.76, 1.0, 0.05), lineBronze, null, { x: 0.96, y: 0.34, z: -1.16 })

  const sofa = new THREE.Group()
  sofa.position.set(-0.2, -1.04, -0.35)
  addCadPart(sofa, reg, new THREE.BoxGeometry(2.5, 0.13, 1.0), lineBronze, ghostCream, { y: 0.23 })
  addCadPart(sofa, reg, new THREE.BoxGeometry(1.1, 0.22, 0.92), lineNavy, ghostCream, { x: -0.57, y: 0.42, z: 0.04 })
  addCadPart(sofa, reg, new THREE.BoxGeometry(1.1, 0.22, 0.92), lineNavy, ghostCream, { x: 0.57, y: 0.42, z: 0.04 })
  addCadPart(sofa, reg, new THREE.BoxGeometry(2.5, 0.62, 0.22), lineNavy, ghostCream, { y: 0.7, z: -0.38 })
  addCadPart(sofa, reg, new THREE.BoxGeometry(0.2, 0.5, 1.0), lineNavy, null, { x: -1.18, y: 0.56 })
  addCadPart(sofa, reg, new THREE.BoxGeometry(0.2, 0.5, 1.0), lineNavy, null, { x: 1.18, y: 0.56 })
  furnitureGroup.add(sofa)

  const table = new THREE.Group()
  table.position.set(0.06, -1.04, 0.98)
  addCadPart(table, reg, new THREE.CylinderGeometry(0.3, 0.36, 0.44, 14), lineBronze, null, { y: 0.22 })
  addCadPart(table, reg, new THREE.CylinderGeometry(0.82, 0.8, 0.07, 28), lineBronze, ghostCream, { y: 0.48 })
  addCadPart(table, reg, new THREE.CylinderGeometry(0.08, 0.13, 0.32, 12), lineNavy, null, { x: -0.2, y: 0.68, z: -0.08 })
  furnitureGroup.add(table)

  const chair = new THREE.Group()
  chair.position.set(1.52, -1.04, 0.52)
  chair.rotation.y = -0.78
  addCadPart(chair, reg, new THREE.CylinderGeometry(0.4, 0.36, 0.12, 16), lineNavy, null, { y: 0.35 })
  addCadPart(chair, reg, new THREE.BoxGeometry(0.72, 0.48, 0.14), lineNavy, null, { y: 0.62, z: -0.3 })
  addCadPart(chair, reg, new THREE.CylinderGeometry(0.035, 0.24, 0.28, 10), lineBronze, null, { y: 0.14 })
  furnitureGroup.add(chair)

  const lamp = new THREE.Group()
  lamp.position.set(-1.72, -1.04, -0.52)
  addCadPart(lamp, reg, new THREE.CylinderGeometry(0.22, 0.24, 0.08, 18), lineBronze, null, { y: 0.04 })
  addCadPart(lamp, reg, new THREE.CylinderGeometry(0.02, 0.025, 2.0, 8), lineBronze, null, { y: 1.04 })
  addCadPart(lamp, reg, new THREE.CylinderGeometry(0.018, 0.02, 1.0, 8), lineBronze, null, {
    x: 0.4,
    y: 2.22,
    z: 0.26,
    rx: 0.35,
    rz: -1.12,
  })
  addCadPart(lamp, reg, new THREE.ConeGeometry(0.24, 0.24, 18, 1, true), lineBronze, null, {
    x: 0.82,
    y: 2.28,
    z: 0.45,
  })
  furnitureGroup.add(lamp)

  addArchitecturalCompass(root, THREE, reg, { radius: 2.75, y: -1.1, color: 0x9b7146, opacity: 0.26, role: 'lightAccent' })

  root.userData.setExplode = (amount) => {
    const a = Math.max(0, Math.min(1, amount))
    wallGroup.position.z = -a * 0.45
    wallGroup.position.y = a * 0.22
    furnitureGroup.position.z = a * 0.28
  }
  root.userData.strata = { wallGroup, furnitureGroup }
  return root
}

/**
 * 4. DARK PROCESS SECTION MODEL: Exploded-Capable Executive Manager Interior CAD Blueprint
 */
export function buildExecutiveInteriorModel(THREE, reg) {
  reg.THREE = THREE
  const root = new THREE.Group()

  const lineGold = new THREE.LineBasicMaterial({ color: 0xdab788, transparent: true, opacity: 0.44 })
  const lineBronze = new THREE.LineBasicMaterial({ color: 0xb4885b, transparent: true, opacity: 0.3 })
  const lineIvory = new THREE.LineBasicMaterial({ color: 0xf4f0e8, transparent: true, opacity: 0.2 })
  const lineGlow = new THREE.LineBasicMaterial({ color: 0xffe0ad, transparent: true, opacity: 0.62 })
  const ghost = new THREE.MeshBasicMaterial({
    color: 0xd8b588,
    transparent: true,
    opacity: 0.028,
    depthWrite: false,
  })

  track(reg, null, [lineGold, lineBronze, lineIvory, lineGlow, ghost])
  trackColorRole(reg, lineGold, 'heroGold')
  trackColorRole(reg, lineBronze, 'heroBronze')
  trackColorRole(reg, lineGlow, 'heroGlow')
  trackColorRole(reg, ghost, 'heroGold')

  const floor = new THREE.Group()
  const furniture = new THREE.Group()
  const walls = new THREE.Group()
  const ceiling = new THREE.Group()
  root.add(floor, furniture, walls, ceiling)

  addCadPart(floor, reg, new THREE.BoxGeometry(7.6, 0.06, 5.2), lineBronze, null, { y: -1.35 })

  addCadPart(ceiling, reg, new THREE.BoxGeometry(6.8, 0.04, 4.4), lineIvory, null, { y: 2.15 })
  addCadPart(ceiling, reg, new THREE.BoxGeometry(5.2, 0.03, 3.0), lineGlow, null, { y: 2.1 })

  addCadPart(walls, reg, new THREE.BoxGeometry(6.4, 3.2, 0.5), lineBronze, ghost, { y: 0.3, z: -1.9 })
  for (const sx of [-2.1, 2.1]) {
    addCadPart(walls, reg, new THREE.BoxGeometry(1.52, 2.9, 0.46), lineGold, null, { x: sx, y: 0.3, z: -1.86 })
    for (let row = 0; row < 4; row += 1) {
      addCadPart(walls, reg, new THREE.BoxGeometry(1.48, 0.04, 0.44), lineGlow, null, {
        x: sx,
        y: -0.78 + row * 0.68,
        z: -1.84,
      })
    }
  }
  addCadPart(walls, reg, new THREE.BoxGeometry(0.96, 1.44, 0.06), lineGlow, ghost, { y: 0.44, z: -1.6 })
  for (let i = -3; i <= 3; i += 1) {
    addCadPart(walls, reg, new THREE.BoxGeometry(0.02, 2.8, 0.03), lineIvory, null, { x: i * 0.18, y: 0.3, z: -1.66 })
  }

  addCadPart(furniture, reg, new THREE.BoxGeometry(3.45, 0.1, 1.18), lineGold, ghost, { y: -0.26, z: 0.45 })
  addCadPart(furniture, reg, new THREE.BoxGeometry(0.12, 1.0, 1.14), lineGold, null, { x: 1.6, y: -0.78, z: 0.45 })
  addCadPart(furniture, reg, new THREE.BoxGeometry(2.85, 0.7, 0.06), lineIvory, null, { x: 0.1, y: -0.68, z: 0.92 })
  addCadPart(furniture, reg, new THREE.BoxGeometry(1.06, 0.74, 1.72), lineGold, ghost, { x: -1.56, y: -0.9, z: 0.3 })
  addCadPart(furniture, reg, new THREE.BoxGeometry(0.7, 0.12, 0.64), lineGold, null, { y: -0.64, z: -0.56 })
  addCadPart(furniture, reg, new THREE.BoxGeometry(0.68, 0.92, 0.12), lineGold, null, { y: -0.14, z: -0.86 })
  addCadPart(furniture, reg, new THREE.CylinderGeometry(0.05, 0.34, 0.56, 10), lineBronze, null, { y: -0.98, z: -0.56 })

  addVertexNodes(
    walls,
    THREE,
    reg,
    [
      [-3.2, 1.9, -1.65],
      [3.2, 1.9, -1.65],
      [-0.48, 1.16, -1.57],
      [0.48, 1.16, -1.57],
    ],
    { color: 0xf4d8aa, size: 0.08, opacity: 0.72, role: 'heroGlow' },
  )
  addVertexNodes(
    furniture,
    THREE,
    reg,
    [
      [1.72, -0.21, 1.04],
      [-1.72, -0.21, 1.04],
      [-2.09, -0.53, 1.16],
    ],
    { color: 0xf4d8aa, size: 0.08, opacity: 0.72, role: 'heroGlow' },
  )

  const axes = createExplodedAxes(
    root,
    THREE,
    reg,
    [
      [-3.2, -1.65],
      [3.2, -1.65],
      [-3.2, 1.65],
      [3.2, 1.65],
    ],
    { yBottom: -1.35, yTopBase: 2.15, maxLift: 0.6, color: 0xffe0ad, maxOpacity: 0.35, role: 'heroGlow' },
  )

  root.userData.setExplode = (amount) => {
    const a = Math.max(0, Math.min(1, amount))
    ceiling.position.y = a * 0.48
    walls.position.z = -a * 0.32
    furniture.position.y = a * 0.14
    axes.update(a)
  }
  root.userData.strata = { floor, furniture, walls, ceiling }
  return root
}
