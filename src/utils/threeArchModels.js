/**
 * Luxury Architectural CAD / Gold-Foil Blueprint 3D Models for PH_47 DESIGN
 * Pure refined architectural line-art (EdgesGeometry + golden structural vertex nodes
 * + ultra-whisper glass depth ghosting) — zero clunky opaque blocks.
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

/**
 * Adds a refined architectural CAD element: crisp line edges + optional whisper-thin ghost volume
 * so overlapping depth reads clearly without ever looking like a solid clunky box.
 */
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

/**
 * Adds subtle architectural drafting compass rings & radial crosshairs beneath a model.
 */
function addArchitecturalCompass(parent, THREE, reg, { radius = 4.6, y = -1.78, color = 0xd8b588, opacity = 0.34, role = '' }) {
  const grp = new THREE.Group()
  grp.position.y = y

  // Outer double hairline rings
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

  // Degree tick marks around outer architectural ring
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
  // Cardinal drafting axis lines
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

/**
 * Adds glowing architectural corner coordinate nodes (delicate gold CAD intersection points).
 */
function addVertexNodes(parent, THREE, reg, coords, { color = 0xe8cca0, size = 0.085, opacity = 0.85, role = '' } = {}) {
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
 * 1. HERO MODEL: Luxury Gold-Foil CAD Blueprint of a 2.5-Story Architectural Villa
 * Pure fine champagne-gold & ivory architectural drafting lines with subtle glass tint —
 * zero opaque white blocks, never clutters hero typography.
 */
export function buildHeroVillaModel(THREE, reg) {
  reg.THREE = THREE
  const root = new THREE.Group()

  const lineGold = new THREE.LineBasicMaterial({ color: 0xdfbc8c, transparent: true, opacity: 0.78 })
  const lineBronze = new THREE.LineBasicMaterial({ color: 0xb68a58, transparent: true, opacity: 0.56 })
  const lineIvory = new THREE.LineBasicMaterial({ color: 0xf4f0e8, transparent: true, opacity: 0.36 })
  const lineGlow = new THREE.LineBasicMaterial({ color: 0xffe2b3, transparent: true, opacity: 0.88 })

  // Whisper-thin translucent glass veil (3–6% opacity only for architectural depth)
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

  // Stepped site plinth & podium wireframe
  addCadPart(root, reg, new THREE.BoxGeometry(6.8, 0.24, 5.0), lineBronze, ghostNavy, { y: -1.62 })
  addCadPart(root, reg, new THREE.BoxGeometry(5.4, 0.16, 3.85), lineGold, ghostNavy, { x: -0.1, y: -1.42, z: -0.1 })
  // Entry stairs
  addCadPart(root, reg, new THREE.BoxGeometry(1.5, 0.08, 0.42), lineGold, null, { x: -1.15, y: -1.46, z: 1.96 })
  addCadPart(root, reg, new THREE.BoxGeometry(1.5, 0.08, 0.24), lineGold, null, { x: -1.15, y: -1.38, z: 1.87 })

  // Reflecting lap pool outline + water ripple lines
  addCadPart(root, reg, new THREE.BoxGeometry(2.35, 0.06, 1.25), lineIvory, ghostGold, { x: 1.75, y: -1.48, z: 1.62 })

  // Ground floor architectural volumes & glass pavilion mullions
  addCadPart(root, reg, new THREE.BoxGeometry(2.45, 1.44, 2.95), lineGold, ghostNavy, { x: -1.3, y: -0.62, z: -0.3 })
  addCadPart(root, reg, new THREE.BoxGeometry(2.4, 1.32, 2.45), lineIvory, ghostGold, { x: 1.02, y: -0.68, z: -0.22 })
  // Fine vertical facade mullions
  for (let i = 0; i <= 4; i += 1) {
    addCadPart(root, reg, new THREE.BoxGeometry(0.025, 1.32, 0.03), lineBronze, null, {
      x: -0.14 + i * 0.58,
      y: -0.68,
      z: 1.0,
    })
  }
  // Entrance portal frame
  addCadPart(root, reg, new THREE.BoxGeometry(0.76, 1.16, 0.06), lineGlow, ghostGold, { x: -1.15, y: -0.76, z: 1.18 })

  // Mid structural cantilever slab
  addCadPart(root, reg, new THREE.BoxGeometry(5.8, 0.18, 3.8), lineGold, ghostNavy, { x: 0.1, y: 0.15, z: -0.08 })

  // Second floor cantilevered Master Suite + recessed glass facade
  addCadPart(root, reg, new THREE.BoxGeometry(3.7, 1.46, 3.2), lineGold, ghostNavy, { x: 0.92, y: 0.96, z: 0.14 })
  addCadPart(root, reg, new THREE.BoxGeometry(2.55, 0.98, 0.08), lineGlow, ghostGold, { x: 0.92, y: 0.96, z: 1.74 })

  // Signature architectural vertical louvers (lam gỗ mặt tiền)
  for (let i = 0; i < 9; i += 1) {
    addCadPart(root, reg, new THREE.BoxGeometry(0.04, 1.4, 0.16), lineGold, null, {
      x: -2.35 + i * 0.21,
      y: 0.95,
      z: 1.16,
    })
  }
  addCadPart(root, reg, new THREE.BoxGeometry(1.95, 1.4, 2.45), lineBronze, ghostNavy, { x: -1.6, y: 0.95, z: -0.12 })

  // Balcony glass balustrade frame
  addCadPart(root, reg, new THREE.BoxGeometry(2.1, 0.42, 0.03), lineIvory, ghostGold, { x: -1.6, y: 0.46, z: 1.68 })
  addCadPart(root, reg, new THREE.BoxGeometry(2.12, 0.03, 0.05), lineGlow, null, { x: -1.6, y: 0.68, z: 1.68 })

  // Upper floating roof slab
  addCadPart(root, reg, new THREE.BoxGeometry(6.05, 0.2, 4.05), lineGold, ghostNavy, { x: 0.16, y: 1.78, z: 0.04 })

  // Rooftop sky-glass pergola canopy
  const pY = 1.88
  for (const [px, pz] of [
    [-1.35, -1.05],
    [1.55, -1.05],
    [-1.35, 1.1],
    [1.55, 1.1],
  ]) {
    addCadPart(root, reg, new THREE.BoxGeometry(0.05, 1.0, 0.05), lineGold, null, { x: px, y: pY + 0.5, z: pz })
  }
  for (let i = 0; i < 6; i += 1) {
    addCadPart(root, reg, new THREE.BoxGeometry(3.05, 0.04, 0.04), lineBronze, null, {
      x: 0.1,
      y: pY + 1.0,
      z: -1.05 + i * 0.43,
    })
  }
  addCadPart(root, reg, new THREE.BoxGeometry(3.12, 0.03, 2.25), lineIvory, ghostGold, { x: 0.1, y: pY + 1.05, z: 0.02 })
  addCadPart(root, reg, new THREE.BoxGeometry(1.4, 0.92, 1.25), lineBronze, ghostNavy, {
    x: -1.8,
    y: pY + 0.46,
    z: -0.9,
  })

  // Delicate wireframe sculptural cypress silhouettes
  for (const [tx, tz, sc] of [
    [-2.95, 1.72, 0.92],
    [2.95, -1.45, 1.08],
  ]) {
    const tGrp = new THREE.Group()
    tGrp.position.set(tx, -1.5, tz)
    tGrp.scale.setScalar(sc)
    addCadPart(tGrp, reg, new THREE.CylinderGeometry(0.02, 0.03, 0.85, 6), lineBronze, null, { y: 0.42 })
    addCadPart(tGrp, reg, new THREE.ConeGeometry(0.38, 1.2, 8), lineIvory, null, { y: 1.25 })
    root.add(tGrp)
  }

  // Golden CAD structural vertex dots at major architectural corners
  addVertexNodes(
    root,
    THREE,
    reg,
    [
      [-2.85, 1.88, 2.06],
      [3.18, 1.88, 2.06],
      [3.18, 1.88, -1.98],
      [-2.85, 1.88, -1.98],
      [-2.8, 0.24, 1.82],
      [3.0, 0.24, 1.82],
      [1.55, 2.92, 1.1],
      [-1.35, 2.92, 1.1],
      [1.55, 2.92, -1.05],
      [-1.35, 2.92, -1.05],
      [2.77, 1.69, 1.74],
      [-0.93, 1.69, 1.74],
    ],
    { color: 0xf4d8aa, size: 0.095, opacity: 0.92, role: 'heroGlow' },
  )

  // Architectural circular drafting compass + faint perspective grid
  addArchitecturalCompass(root, THREE, reg, { radius: 4.5, y: -1.78, color: 0xd8b588, opacity: 0.34, role: 'heroGold' })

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
  root.add(grid)

  return root
}

/**
 * 2. CREAM AMBIENT LEFT MODEL: Fine Architectural Drafting Line-Art of a Villa House
 */
export function buildCreamHouseModel(THREE, reg) {
  reg.THREE = THREE
  const root = new THREE.Group()

  const lineBronze = new THREE.LineBasicMaterial({ color: 0x9b7146, transparent: true, opacity: 0.44 })
  const lineNavy = new THREE.LineBasicMaterial({ color: 0x182538, transparent: true, opacity: 0.24 })
  const ghostCream = new THREE.MeshBasicMaterial({
    color: 0xf4f0e8,
    transparent: true,
    opacity: 0.08,
    depthWrite: false,
  })
  track(reg, null, [lineBronze, lineNavy, ghostCream])
  trackColorRole(reg, lineBronze, 'lightAccent')
  trackColorRole(reg, lineNavy, 'lightStruct')

  addCadPart(root, reg, new THREE.BoxGeometry(4.3, 0.18, 3.5), lineBronze, ghostCream, { y: -1.55 })
  addCadPart(root, reg, new THREE.BoxGeometry(1.25, 0.1, 0.42), lineBronze, null, { y: -1.42, z: 1.68 })
  addCadPart(root, reg, new THREE.BoxGeometry(3.35, 1.28, 2.55), lineNavy, ghostCream, { y: -0.8, z: -0.14 })

  // Classical portico + twin columns
  addCadPart(root, reg, new THREE.BoxGeometry(1.6, 0.14, 0.85), lineBronze, null, { y: -0.12, z: 1.42 })
  addCadPart(root, reg, new THREE.BoxGeometry(0.16, 1.22, 0.16), lineBronze, null, { x: -0.6, y: -0.82, z: 1.7 })
  addCadPart(root, reg, new THREE.BoxGeometry(0.16, 1.22, 0.16), lineBronze, null, { x: 0.6, y: -0.82, z: 1.7 })
  addCadPart(root, reg, new THREE.BoxGeometry(0.6, 0.94, 0.06), lineBronze, null, { y: -0.95, z: 1.15 })
  addCadPart(root, reg, new THREE.BoxGeometry(0.52, 0.76, 0.06), lineNavy, null, { x: -1.1, y: -0.78, z: 1.15 })
  addCadPart(root, reg, new THREE.BoxGeometry(0.52, 0.76, 0.06), lineNavy, null, { x: 1.1, y: -0.78, z: 1.15 })

  // Cornice + 2nd floor + balcony + pitched roof
  addCadPart(root, reg, new THREE.BoxGeometry(3.6, 0.12, 2.8), lineBronze, null, { y: -0.08, z: -0.14 })
  addCadPart(root, reg, new THREE.BoxGeometry(3.25, 1.2, 2.45), lineNavy, ghostCream, { y: 0.58, z: -0.14 })
  addCadPart(root, reg, new THREE.BoxGeometry(1.56, 0.34, 0.04), lineBronze, null, { y: 0.15, z: 1.82 })
  for (const wx of [-1.0, 0, 1.0]) {
    addCadPart(root, reg, new THREE.BoxGeometry(0.54, 0.8, 0.06), lineNavy, null, { x: wx, y: 0.6, z: 1.1 })
  }
  addCadPart(root, reg, new THREE.BoxGeometry(3.7, 0.12, 2.9), lineBronze, null, { y: 1.26, z: -0.14 })

  const roofGeo = new THREE.ConeGeometry(2.6, 1.1, 4)
  roofGeo.rotateY(Math.PI / 4)
  addCadPart(root, reg, roofGeo, lineBronze, ghostCream, { y: 1.88, z: -0.14 })

  addArchitecturalCompass(root, THREE, reg, { radius: 3.1, y: -1.66, color: 0x9b7146, opacity: 0.24, role: 'lightAccent' })
  return root
}

/**
 * 3. CREAM AMBIENT RIGHT MODEL: Fine Architectural Drafting Line-Art of Interior Lounge Vignette
 */
export function buildCreamInteriorModel(THREE, reg) {
  reg.THREE = THREE
  const root = new THREE.Group()

  const lineBronze = new THREE.LineBasicMaterial({ color: 0x9b7146, transparent: true, opacity: 0.45 })
  const lineNavy = new THREE.LineBasicMaterial({ color: 0x182538, transparent: true, opacity: 0.25 })
  const ghostCream = new THREE.MeshBasicMaterial({
    color: 0xf4f0e8,
    transparent: true,
    opacity: 0.07,
    depthWrite: false,
  })
  track(reg, null, [lineBronze, lineNavy, ghostCream])
  trackColorRole(reg, lineBronze, 'lightAccent')
  trackColorRole(reg, lineNavy, 'lightStruct')

  // Fluted wood-slat accent wall wireframe
  addCadPart(root, reg, new THREE.BoxGeometry(3.4, 2.35, 0.08), lineNavy, ghostCream, { y: 0.15, z: -1.32 })
  for (let i = 0; i < 10; i += 1) {
    addCadPart(root, reg, new THREE.BoxGeometry(0.06, 2.25, 0.09), lineBronze, null, {
      x: -1.48 + i * 0.19,
      y: 0.15,
      z: -1.24,
    })
  }
  addCadPart(root, reg, new THREE.BoxGeometry(0.76, 1.0, 0.05), lineBronze, null, { x: 0.96, y: 0.34, z: -1.16 })

  // Designer Low-Profile Sofa Wireframe
  const sofa = new THREE.Group()
  sofa.position.set(-0.2, -1.04, -0.35)
  addCadPart(sofa, reg, new THREE.BoxGeometry(2.5, 0.13, 1.0), lineBronze, ghostCream, { y: 0.23 })
  addCadPart(sofa, reg, new THREE.BoxGeometry(1.1, 0.22, 0.92), lineNavy, ghostCream, { x: -0.57, y: 0.42, z: 0.04 })
  addCadPart(sofa, reg, new THREE.BoxGeometry(1.1, 0.22, 0.92), lineNavy, ghostCream, { x: 0.57, y: 0.42, z: 0.04 })
  addCadPart(sofa, reg, new THREE.BoxGeometry(2.5, 0.62, 0.22), lineNavy, ghostCream, { y: 0.7, z: -0.38 })
  addCadPart(sofa, reg, new THREE.BoxGeometry(0.2, 0.5, 1.0), lineNavy, null, { x: -1.18, y: 0.56 })
  addCadPart(sofa, reg, new THREE.BoxGeometry(0.2, 0.5, 1.0), lineNavy, null, { x: 1.18, y: 0.56 })
  root.add(sofa)

  // Round Travertine Pedestal Coffee Table + Vase
  const table = new THREE.Group()
  table.position.set(0.06, -1.04, 0.98)
  addCadPart(table, reg, new THREE.CylinderGeometry(0.3, 0.36, 0.44, 14), lineBronze, null, { y: 0.22 })
  addCadPart(table, reg, new THREE.CylinderGeometry(0.82, 0.8, 0.07, 28), lineBronze, ghostCream, { y: 0.48 })
  addCadPart(table, reg, new THREE.CylinderGeometry(0.08, 0.13, 0.32, 12), lineNavy, null, { x: -0.2, y: 0.68, z: -0.08 })
  root.add(table)

  // Accent Lounge Chair
  const chair = new THREE.Group()
  chair.position.set(1.52, -1.04, 0.52)
  chair.rotation.y = -0.78
  addCadPart(chair, reg, new THREE.CylinderGeometry(0.4, 0.36, 0.12, 16), lineNavy, null, { y: 0.35 })
  addCadPart(chair, reg, new THREE.BoxGeometry(0.72, 0.48, 0.14), lineNavy, null, { y: 0.62, z: -0.3 })
  addCadPart(chair, reg, new THREE.CylinderGeometry(0.035, 0.24, 0.28, 10), lineBronze, null, { y: 0.14 })
  root.add(chair)

  // Arched Architectural Floor Lamp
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
  root.add(lamp)

  addArchitecturalCompass(root, THREE, reg, { radius: 2.75, y: -1.1, color: 0x9b7146, opacity: 0.26, role: 'lightAccent' })
  return root
}

/**
 * 4. DARK PROCESS SECTION MODEL: Luxury Champagne-Gold CAD Blueprint of Executive Manager Interior
 * Pure delicate wireframe architecture (Monolith desk + symmetric backlit shelving wall + chair)
 * — zero solid gray boxes behind headings.
 */
export function buildExecutiveInteriorModel(THREE, reg) {
  reg.THREE = THREE
  const root = new THREE.Group()

  const lineGold = new THREE.LineBasicMaterial({ color: 0xdab788, transparent: true, opacity: 0.42 })
  const lineBronze = new THREE.LineBasicMaterial({ color: 0xb4885b, transparent: true, opacity: 0.28 })
  const lineIvory = new THREE.LineBasicMaterial({ color: 0xf4f0e8, transparent: true, opacity: 0.2 })
  const lineGlow = new THREE.LineBasicMaterial({ color: 0xffe0ad, transparent: true, opacity: 0.58 })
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

  // Architectural room frame & ceiling LED coffer lines
  addCadPart(root, reg, new THREE.BoxGeometry(7.6, 0.06, 5.2), lineBronze, null, { y: -1.35 })
  addCadPart(root, reg, new THREE.BoxGeometry(6.8, 0.04, 4.4), lineIvory, null, { y: 2.15 })
  addCadPart(root, reg, new THREE.BoxGeometry(5.2, 0.03, 3.0), lineGlow, null, { y: 2.1 })

  // Symmetric floor-to-ceiling shelving wall outline
  addCadPart(root, reg, new THREE.BoxGeometry(6.4, 3.2, 0.5), lineBronze, ghost, { y: 0.3, z: -1.9 })
  for (const sx of [-2.1, 2.1]) {
    addCadPart(root, reg, new THREE.BoxGeometry(1.52, 2.9, 0.46), lineGold, null, { x: sx, y: 0.3, z: -1.86 })
    for (let row = 0; row < 4; row += 1) {
      addCadPart(root, reg, new THREE.BoxGeometry(1.48, 0.04, 0.44), lineGlow, null, {
        x: sx,
        y: -0.78 + row * 0.68,
        z: -1.84,
      })
    }
  }
  // Central recessed artwork frame + vertical louver ribs
  addCadPart(root, reg, new THREE.BoxGeometry(0.96, 1.44, 0.06), lineGlow, ghost, { y: 0.44, z: -1.6 })
  for (let i = -3; i <= 3; i += 1) {
    addCadPart(root, reg, new THREE.BoxGeometry(0.02, 2.8, 0.03), lineIvory, null, { x: i * 0.18, y: 0.3, z: -1.66 })
  }

  // Monolith Executive Desk & L-Return Cabinet Outline
  addCadPart(root, reg, new THREE.BoxGeometry(3.45, 0.1, 1.18), lineGold, ghost, { y: -0.26, z: 0.45 })
  addCadPart(root, reg, new THREE.BoxGeometry(0.12, 1.0, 1.14), lineGold, null, { x: 1.6, y: -0.78, z: 0.45 })
  addCadPart(root, reg, new THREE.BoxGeometry(2.85, 0.7, 0.06), lineIvory, null, { x: 0.1, y: -0.68, z: 0.92 })
  addCadPart(root, reg, new THREE.BoxGeometry(1.06, 0.74, 1.72), lineGold, ghost, { x: -1.56, y: -0.9, z: 0.3 })

  // Executive Chair Wireframe
  addCadPart(root, reg, new THREE.BoxGeometry(0.7, 0.12, 0.64), lineGold, null, { y: -0.64, z: -0.56 })
  addCadPart(root, reg, new THREE.BoxGeometry(0.68, 0.92, 0.12), lineGold, null, { y: -0.14, z: -0.86 })
  addCadPart(root, reg, new THREE.CylinderGeometry(0.05, 0.34, 0.56, 10), lineBronze, null, { y: -0.98, z: -0.56 })

  // Subtle glowing CAD intersection nodes
  addVertexNodes(
    root,
    THREE,
    reg,
    [
      [-3.2, 1.9, -1.65],
      [3.2, 1.9, -1.65],
      [1.72, -0.21, 1.04],
      [-1.72, -0.21, 1.04],
      [-2.09, -0.53, 1.16],
      [-0.48, 1.16, -1.57],
      [0.48, 1.16, -1.57],
    ],
    { color: 0xf4d8aa, size: 0.08, opacity: 0.72, role: 'heroGlow' },
  )

  return root
}
