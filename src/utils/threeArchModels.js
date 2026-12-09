/**
 * Procedural 3D Architectural & Interior Maquette Models for PH_47 DESIGN
 * Clean Three.js geometry builders — zero external GLB fetch latency,
 * hybrid architectural clay solid + crisp bronze/navy CAD line overlay.
 */

function track(reg, geo, mat) {
  if (geo) reg.geometries.push(geo)
  if (mat) {
    if (Array.isArray(mat)) reg.materials.push(...mat)
    else reg.materials.push(mat)
  }
}

function addPart(parent, reg, geo, solidMat, edgeMat, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0 } = {}) {
  const group = new reg.THREE.Group()
  group.position.set(x, y, z)
  group.rotation.set(rx, ry, rz)

  if (solidMat) {
    const mesh = new reg.THREE.Mesh(geo, solidMat)
    group.add(mesh)
  }
  if (edgeMat) {
    const edgesGeo = new reg.THREE.EdgesGeometry(geo, 22)
    const lines = new reg.THREE.LineSegments(edgesGeo, edgeMat)
    group.add(lines)
    reg.geometries.push(edgesGeo)
  }
  reg.geometries.push(geo)
  parent.add(group)
  return group
}

/**
 * 1. HERO MODEL: Modern 2.5-Story Architectural Villa Maquette
 * Includes stepped podium, pool, glowing glass ground pavilion,
 * cantilevered 2nd floor, timber louvers, balcony glass railing,
 * rooftop glass pergola canopy & minimalist trees.
 */
export function buildHeroVillaModel(THREE, reg) {
  reg.THREE = THREE
  const root = new THREE.Group()

  const matPlaster = new THREE.MeshStandardMaterial({
    color: 0xeae3d8,
    roughness: 0.78,
    metalness: 0.06,
    transparent: true,
    opacity: 0.9,
  })
  const matStone = new THREE.MeshStandardMaterial({
    color: 0x5d574f,
    roughness: 0.85,
    metalness: 0.08,
    transparent: true,
    opacity: 0.88,
  })
  const matNavySteel = new THREE.MeshStandardMaterial({
    color: 0x1b2a3e,
    roughness: 0.45,
    metalness: 0.55,
  })
  const matBronzeWood = new THREE.MeshStandardMaterial({
    color: 0xb4885b,
    roughness: 0.58,
    metalness: 0.25,
  })
  const matGlass = new THREE.MeshPhysicalMaterial({
    color: 0x9cb4c8,
    roughness: 0.15,
    metalness: 0.1,
    transparent: true,
    opacity: 0.34,
  })
  const matPool = new THREE.MeshStandardMaterial({
    color: 0x35516b,
    roughness: 0.18,
    metalness: 0.4,
    transparent: true,
    opacity: 0.68,
  })
  const matWarmGlow = new THREE.MeshBasicMaterial({
    color: 0xffd7a1,
    transparent: true,
    opacity: 0.72,
  })
  const matFoliage = new THREE.MeshStandardMaterial({
    color: 0x6f7c6b,
    roughness: 0.85,
    transparent: true,
    opacity: 0.82,
  })
  const edgeBronze = new THREE.LineBasicMaterial({ color: 0xc89d6e, transparent: true, opacity: 0.52 })
  const edgeCream = new THREE.LineBasicMaterial({ color: 0xf5f2ec, transparent: true, opacity: 0.34 })

  track(reg, null, [
    matPlaster,
    matStone,
    matNavySteel,
    matBronzeWood,
    matGlass,
    matPool,
    matWarmGlow,
    matFoliage,
    edgeBronze,
    edgeCream,
  ])

  // Base site plinth + stepped entry terrace
  addPart(root, reg, new THREE.BoxGeometry(7.2, 0.28, 5.4), matStone, edgeBronze, { y: -1.65 })
  addPart(root, reg, new THREE.BoxGeometry(5.6, 0.18, 4.1), matPlaster, edgeBronze, { x: -0.15, y: -1.42, z: -0.15 })
  // Entry steps
  addPart(root, reg, new THREE.BoxGeometry(1.6, 0.09, 0.45), matPlaster, edgeBronze, { x: -1.2, y: -1.46, z: 2.08 })
  addPart(root, reg, new THREE.BoxGeometry(1.6, 0.09, 0.28), matPlaster, edgeBronze, { x: -1.2, y: -1.38, z: 1.98 })

  // Reflecting lap pool at front-right
  addPart(root, reg, new THREE.BoxGeometry(2.5, 0.08, 1.35), matPool, edgeCream, { x: 1.85, y: -1.48, z: 1.75 })

  // Ground floor main core + recessed warm living-room glow
  addPart(root, reg, new THREE.BoxGeometry(2.5, 1.45, 3.1), matPlaster, edgeBronze, { x: -1.35, y: -0.6, z: -0.35 })
  addPart(root, reg, new THREE.BoxGeometry(2.45, 1.32, 2.55), matGlass, edgeCream, { x: 1.05, y: -0.66, z: -0.25 })
  // Warm interior ceiling glow inside glass pavilion
  addPart(root, reg, new THREE.BoxGeometry(2.1, 0.08, 2.0), matWarmGlow, null, { x: 1.05, y: -0.08, z: -0.25 })
  // Vertical window mullions
  for (let i = 0; i <= 3; i += 1) {
    addPart(root, reg, new THREE.BoxGeometry(0.05, 1.32, 0.06), matNavySteel, null, {
      x: -0.12 + i * 0.78,
      y: -0.66,
      z: 1.04,
    })
  }
  // Ground floor feature entrance door (warm wood)
  addPart(root, reg, new THREE.BoxGeometry(0.75, 1.15, 0.08), matBronzeWood, edgeCream, { x: -1.2, y: -0.75, z: 1.21 })

  // Mid structural slab (deep horizontal architectural line)
  addPart(root, reg, new THREE.BoxGeometry(5.9, 0.2, 3.9), matPlaster, edgeBronze, { x: 0.1, y: 0.16, z: -0.1 })

  // Second floor cantilevered master suite volume
  addPart(root, reg, new THREE.BoxGeometry(3.8, 1.48, 3.3), matPlaster, edgeBronze, { x: 0.95, y: 0.98, z: 0.15 })
  // Recessed master bedroom window with warm glow
  addPart(root, reg, new THREE.BoxGeometry(2.6, 1.02, 0.12), matGlass, edgeCream, { x: 0.95, y: 0.98, z: 1.78 })
  addPart(root, reg, new THREE.BoxGeometry(2.3, 0.06, 0.8), matWarmGlow, null, { x: 0.95, y: 1.42, z: 1.32 })

  // Signature vertical timber brise-soleil louvers on left-upper facade
  for (let i = 0; i < 9; i += 1) {
    addPart(root, reg, new THREE.BoxGeometry(0.07, 1.42, 0.22), matBronzeWood, null, {
      x: -2.42 + i * 0.22,
      y: 0.96,
      z: 1.22,
    })
  }
  // Upper-left architectural room block behind louvers
  addPart(root, reg, new THREE.BoxGeometry(2.0, 1.42, 2.55), matStone, edgeBronze, { x: -1.65, y: 0.96, z: -0.15 })

  // Second floor balcony glass balustrade + bronze top rail
  addPart(root, reg, new THREE.BoxGeometry(2.15, 0.44, 0.04), matGlass, edgeCream, { x: -1.65, y: 0.48, z: 1.74 })
  addPart(root, reg, new THREE.BoxGeometry(2.18, 0.04, 0.07), matBronzeWood, null, { x: -1.65, y: 0.71, z: 1.74 })

  // Main upper flat roof overhang
  addPart(root, reg, new THREE.BoxGeometry(6.15, 0.22, 4.15), matPlaster, edgeBronze, { x: 0.18, y: 1.8, z: 0.05 })

  // Signature Rooftop Glass Canopy & Steel Pergola (matching PH_47 villa)
  const pergolaBaseY = 1.91
  const postCoords = [
    [-1.4, -1.1],
    [1.6, -1.1],
    [-1.4, 1.15],
    [1.6, 1.15],
  ]
  for (const [px, pz] of postCoords) {
    addPart(root, reg, new THREE.BoxGeometry(0.08, 1.05, 0.08), matNavySteel, null, {
      x: px,
      y: pergolaBaseY + 0.52,
      z: pz,
    })
  }
  // Pergola crossbeams + skylight glass sheet
  for (let i = 0; i < 6; i += 1) {
    addPart(root, reg, new THREE.BoxGeometry(3.15, 0.06, 0.06), matNavySteel, null, {
      x: 0.1,
      y: pergolaBaseY + 1.04,
      z: -1.1 + i * 0.45,
    })
  }
  addPart(root, reg, new THREE.BoxGeometry(3.2, 0.04, 2.35), matGlass, edgeBronze, {
    x: 0.1,
    y: pergolaBaseY + 1.09,
    z: 0.02,
  })
  // Rooftop stair penthouse box
  addPart(root, reg, new THREE.BoxGeometry(1.45, 0.95, 1.3), matPlaster, edgeBronze, {
    x: -1.85,
    y: pergolaBaseY + 0.48,
    z: -0.95,
  })

  // Sculptural architectural trees flanking the villa
  function addArchTree(tx, tz, scale = 1) {
    const tGrp = new THREE.Group()
    tGrp.position.set(tx, -1.5, tz)
    tGrp.scale.setScalar(scale)
    addPart(tGrp, reg, new THREE.CylinderGeometry(0.04, 0.06, 0.9, 8), matBronzeWood, null, { y: 0.45 })
    addPart(tGrp, reg, new THREE.ConeGeometry(0.42, 1.25, 10), matFoliage, edgeCream, { y: 1.3 })
    addPart(tGrp, reg, new THREE.ConeGeometry(0.32, 0.95, 10), matFoliage, null, { y: 1.85 })
    root.add(tGrp)
  }
  addArchTree(-3.05, 1.85, 0.95)
  addArchTree(3.05, -1.55, 1.15)
  addArchTree(-2.95, -1.75, 0.85)

  // Blueprint ground coordinate grid underneath
  const grid = new THREE.GridHelper(13, 14, 0xc89d6e, 0x5c6d82)
  grid.position.y = -1.82
  if (Array.isArray(grid.material)) {
    grid.material.forEach((m) => {
      m.transparent = true
      m.opacity = 0.18
    })
  } else {
    grid.material.transparent = true
    grid.material.opacity = 0.18
  }
  track(reg, grid.geometry, grid.material)
  root.add(grid)

  // Warm interior point light so the glass pavilion casts gentle golden glow on slabs
  const innerLight = new THREE.PointLight(0xffcb8c, 2.4, 7)
  innerLight.position.set(0.9, -0.3, 0.6)
  root.add(innerLight)

  return root
}

/**
 * 2. CREAM AMBIENT LEFT MODEL: Architectural House / Neoclassical-Modern Villa Model
 * Translucent warm architectural maquette + crisp bronze & navy drafting lines.
 */
export function buildCreamHouseModel(THREE, reg) {
  reg.THREE = THREE
  const root = new THREE.Group()

  const matPlaster = new THREE.MeshStandardMaterial({
    color: 0xf4efe6,
    roughness: 0.85,
    transparent: true,
    opacity: 0.52,
  })
  const matRoof = new THREE.MeshStandardMaterial({
    color: 0x9c7248,
    roughness: 0.65,
    transparent: true,
    opacity: 0.4,
  })
  const matGlass = new THREE.MeshStandardMaterial({
    color: 0x24354d,
    roughness: 0.25,
    transparent: true,
    opacity: 0.24,
  })
  const edgeBronze = new THREE.LineBasicMaterial({ color: 0x9c7248, transparent: true, opacity: 0.44 })
  const edgeNavy = new THREE.LineBasicMaterial({ color: 0x182538, transparent: true, opacity: 0.26 })

  track(reg, null, [matPlaster, matRoof, matGlass, edgeBronze, edgeNavy])

  // Podium base + steps
  addPart(root, reg, new THREE.BoxGeometry(4.4, 0.2, 3.6), matPlaster, edgeBronze, { y: -1.55 })
  addPart(root, reg, new THREE.BoxGeometry(1.3, 0.12, 0.45), matPlaster, edgeBronze, { y: -1.42, z: 1.72 })

  // Ground floor main body
  addPart(root, reg, new THREE.BoxGeometry(3.4, 1.3, 2.6), matPlaster, edgeNavy, { y: -0.8, z: -0.15 })
  // Front portico canopy + twin classical columns
  addPart(root, reg, new THREE.BoxGeometry(1.65, 0.16, 0.9), matPlaster, edgeBronze, { y: -0.12, z: 1.45 })
  addPart(root, reg, new THREE.BoxGeometry(0.18, 1.22, 0.18), matPlaster, edgeBronze, { x: -0.62, y: -0.82, z: 1.75 })
  addPart(root, reg, new THREE.BoxGeometry(0.18, 1.22, 0.18), matPlaster, edgeBronze, { x: 0.62, y: -0.82, z: 1.75 })
  // Front door + flanking tall windows
  addPart(root, reg, new THREE.BoxGeometry(0.62, 0.95, 0.08), matRoof, edgeBronze, { y: -0.95, z: 1.16 })
  addPart(root, reg, new THREE.BoxGeometry(0.55, 0.78, 0.08), matGlass, edgeNavy, { x: -1.12, y: -0.78, z: 1.16 })
  addPart(root, reg, new THREE.BoxGeometry(0.55, 0.78, 0.08), matGlass, edgeNavy, { x: 1.12, y: -0.78, z: 1.16 })

  // Mid cornice molding
  addPart(root, reg, new THREE.BoxGeometry(3.65, 0.14, 2.85), matPlaster, edgeBronze, { y: -0.08, z: -0.15 })

  // Second floor volume
  addPart(root, reg, new THREE.BoxGeometry(3.3, 1.22, 2.5), matPlaster, edgeNavy, { y: 0.6, z: -0.15 })
  // Upper balcony over portico + railing
  addPart(root, reg, new THREE.BoxGeometry(1.6, 0.36, 0.05), matGlass, edgeBronze, { y: 0.16, z: 1.86 })
  addPart(root, reg, new THREE.BoxGeometry(0.05, 0.36, 0.75), matGlass, edgeBronze, { x: -0.8, y: 0.16, z: 1.48 })
  addPart(root, reg, new THREE.BoxGeometry(0.05, 0.36, 0.75), matGlass, edgeBronze, { x: 0.8, y: 0.16, z: 1.48 })
  // Second floor tall arched-feel window trio
  for (const wx of [-1.02, 0, 1.02]) {
    addPart(root, reg, new THREE.BoxGeometry(0.56, 0.82, 0.08), matGlass, edgeNavy, { x: wx, y: 0.62, z: 1.11 })
  }

  // Upper roof cornice
  addPart(root, reg, new THREE.BoxGeometry(3.75, 0.14, 2.95), matPlaster, edgeBronze, { y: 1.28, z: -0.15 })

  // Pitched Japanese / Contemporary Villa Roof (4-sided pyramid roof)
  const roofGeo = new THREE.ConeGeometry(2.65, 1.15, 4)
  roofGeo.rotateY(Math.PI / 4)
  addPart(root, reg, roofGeo, matRoof, edgeBronze, { y: 1.92, z: -0.15 })

  return root
}

/**
 * 3. CREAM AMBIENT RIGHT MODEL: 3D Interior Furniture Lounge Vignette
 * Designer sofa + fluted travertine pedestal coffee table + arched bronze floor lamp
 * + fluted wood-slat accent wall panel + circular rug base.
 */
export function buildCreamInteriorModel(THREE, reg) {
  reg.THREE = THREE
  const root = new THREE.Group()

  const matCreamFabric = new THREE.MeshStandardMaterial({
    color: 0xf4efe6,
    roughness: 0.9,
    transparent: true,
    opacity: 0.62,
  })
  const matTaupeWood = new THREE.MeshStandardMaterial({
    color: 0x9c7248,
    roughness: 0.62,
    transparent: true,
    opacity: 0.52,
  })
  const matStone = new THREE.MeshStandardMaterial({
    color: 0xd9d0c4,
    roughness: 0.78,
    transparent: true,
    opacity: 0.55,
  })
  const matNavyMetal = new THREE.MeshStandardMaterial({
    color: 0x182538,
    roughness: 0.4,
    metalness: 0.4,
    transparent: true,
    opacity: 0.58,
  })
  const edgeBronze = new THREE.LineBasicMaterial({ color: 0x9c7248, transparent: true, opacity: 0.46 })
  const edgeNavy = new THREE.LineBasicMaterial({ color: 0x182538, transparent: true, opacity: 0.28 })

  track(reg, null, [matCreamFabric, matTaupeWood, matStone, matNavyMetal, edgeBronze, edgeNavy])

  // Circular architectural rug / vignette platform
  addPart(root, reg, new THREE.CylinderGeometry(2.55, 2.55, 0.08, 44), matStone, edgeBronze, { y: -1.1 })

  // Fluted wood-slat feature wall behind the sofa (signature interior detail)
  addPart(root, reg, new THREE.BoxGeometry(3.5, 2.45, 0.1), matStone, edgeNavy, { y: 0.16, z: -1.35 })
  for (let i = 0; i < 11; i += 1) {
    addPart(root, reg, new THREE.BoxGeometry(0.08, 2.35, 0.12), matTaupeWood, null, {
      x: -1.55 + i * 0.19,
      y: 0.16,
      z: -1.26,
    })
  }
  // Floating marble accent panel on right half of feature wall + wall art frame
  addPart(root, reg, new THREE.BoxGeometry(1.25, 2.35, 0.12), matCreamFabric, edgeBronze, { x: 1.0, y: 0.16, z: -1.26 })
  addPart(root, reg, new THREE.BoxGeometry(0.75, 1.0, 0.06), matNavyMetal, edgeBronze, { x: 1.0, y: 0.35, z: -1.16 })

  // Designer Low-Profile Sofa
  const sofa = new THREE.Group()
  sofa.position.set(-0.2, -1.04, -0.35)
  // Wooden plinth base + 4 tapered legs
  addPart(sofa, reg, new THREE.BoxGeometry(2.55, 0.14, 1.02), matTaupeWood, edgeBronze, { y: 0.24 })
  for (const [lx, lz] of [
    [-1.15, -0.4],
    [1.15, -0.4],
    [-1.15, 0.4],
    [1.15, 0.4],
  ]) {
    addPart(sofa, reg, new THREE.CylinderGeometry(0.04, 0.028, 0.2, 8), matNavyMetal, null, { x: lx, y: 0.1, z: lz })
  }
  // 2 plush seat cushions
  addPart(sofa, reg, new THREE.BoxGeometry(1.12, 0.24, 0.94), matCreamFabric, edgeNavy, { x: -0.58, y: 0.44, z: 0.04 })
  addPart(sofa, reg, new THREE.BoxGeometry(1.12, 0.24, 0.94), matCreamFabric, edgeNavy, { x: 0.58, y: 0.44, z: 0.04 })
  // Backrest & sculpted armrests
  addPart(sofa, reg, new THREE.BoxGeometry(2.55, 0.66, 0.24), matCreamFabric, edgeNavy, { y: 0.72, z: -0.39 })
  addPart(sofa, reg, new THREE.BoxGeometry(0.22, 0.54, 1.02), matCreamFabric, edgeNavy, { x: -1.2, y: 0.58 })
  addPart(sofa, reg, new THREE.BoxGeometry(0.22, 0.54, 1.02), matCreamFabric, edgeNavy, { x: 1.2, y: 0.58 })
  // Throw pillows
  addPart(sofa, reg, new THREE.BoxGeometry(0.36, 0.34, 0.14), matTaupeWood, edgeBronze, {
    x: -0.82,
    y: 0.72,
    z: -0.18,
    ry: 0.24,
    rz: 0.1,
  })
  addPart(sofa, reg, new THREE.BoxGeometry(0.34, 0.32, 0.14), matStone, edgeBronze, {
    x: 0.85,
    y: 0.72,
    z: -0.18,
    ry: -0.22,
    rz: -0.08,
  })
  root.add(sofa)

  // Sculptural Round Travertine Coffee Table (fluted cylindrical pedestal + round slab)
  const table = new THREE.Group()
  table.position.set(0.05, -1.04, 1.0)
  addPart(table, reg, new THREE.CylinderGeometry(0.32, 0.38, 0.46, 16), matStone, edgeBronze, { y: 0.23 })
  addPart(table, reg, new THREE.CylinderGeometry(0.84, 0.82, 0.08, 32), matCreamFabric, edgeBronze, { y: 0.5 })
  // Ceramic architectural vase + coffee-table book stack
  addPart(table, reg, new THREE.CylinderGeometry(0.08, 0.14, 0.34, 14), matTaupeWood, edgeBronze, { x: -0.22, y: 0.71, z: -0.1 })
  addPart(table, reg, new THREE.BoxGeometry(0.36, 0.06, 0.26), matNavyMetal, edgeBronze, { x: 0.22, y: 0.57, z: 0.12, ry: 0.28 })
  root.add(table)

  // Designer Accent Lounge Chair angled toward coffee table
  const chair = new THREE.Group()
  chair.position.set(1.55, -1.04, 0.55)
  chair.rotation.y = -0.78
  addPart(chair, reg, new THREE.CylinderGeometry(0.42, 0.38, 0.14, 18), matCreamFabric, edgeNavy, { y: 0.36 })
  addPart(chair, reg, new THREE.BoxGeometry(0.76, 0.52, 0.16), matCreamFabric, edgeNavy, { y: 0.64, z: -0.32 })
  addPart(chair, reg, new THREE.CylinderGeometry(0.04, 0.26, 0.3, 12), matNavyMetal, edgeBronze, { y: 0.15 })
  root.add(chair)

  // Arched Architectural Bronze Floor Lamp
  const lamp = new THREE.Group()
  lamp.position.set(-1.75, -1.04, -0.55)
  addPart(lamp, reg, new THREE.CylinderGeometry(0.24, 0.26, 0.1, 20), matNavyMetal, edgeBronze, { y: 0.05 })
  addPart(lamp, reg, new THREE.CylinderGeometry(0.025, 0.03, 2.05, 8), matTaupeWood, null, { y: 1.08 })
  // Angled lamp boom arm + dome shade
  addPart(lamp, reg, new THREE.CylinderGeometry(0.02, 0.022, 1.05, 8), matTaupeWood, null, {
    x: 0.42,
    y: 2.28,
    z: 0.28,
    rx: 0.35,
    rz: -1.12,
  })
  addPart(lamp, reg, new THREE.ConeGeometry(0.26, 0.26, 20, 1, true), matTaupeWood, edgeBronze, {
    x: 0.85,
    y: 2.34,
    z: 0.48,
  })
  root.add(lamp)

  return root
}

/**
 * 4. DARK PROCESS SECTION MODEL: Executive Monolith Desk + Backlit Shelving Wall
 * Mirrors PH_47 DESIGN's Manager Office interior render.
 */
export function buildExecutiveInteriorModel(THREE, reg) {
  reg.THREE = THREE
  const root = new THREE.Group()

  const matDarkWood = new THREE.MeshStandardMaterial({
    color: 0x3b4452,
    roughness: 0.72,
    transparent: true,
    opacity: 0.65,
  })
  const matMonolith = new THREE.MeshStandardMaterial({
    color: 0x5c626b,
    roughness: 0.6,
    transparent: true,
    opacity: 0.72,
  })
  const matCreamLeather = new THREE.MeshStandardMaterial({
    color: 0xe6dac7,
    roughness: 0.7,
    transparent: true,
    opacity: 0.74,
  })
  const matLed = new THREE.MeshBasicMaterial({
    color: 0xffd59c,
    transparent: true,
    opacity: 0.65,
  })
  const edgeBronze = new THREE.LineBasicMaterial({ color: 0xc89d6e, transparent: true, opacity: 0.42 })
  const edgeCream = new THREE.LineBasicMaterial({ color: 0xf5f2ec, transparent: true, opacity: 0.24 })

  track(reg, null, [matDarkWood, matMonolith, matCreamLeather, matLed, edgeBronze, edgeCream])

  // Room floor slab
  addPart(root, reg, new THREE.BoxGeometry(7.2, 0.14, 4.8), matDarkWood, edgeBronze, { y: -1.35 })

  // Symmetric backlit shelving wall (behind desk)
  addPart(root, reg, new THREE.BoxGeometry(6.2, 3.1, 0.55), matDarkWood, edgeBronze, { y: 0.28, z: -1.85 })
  for (const sx of [-2.05, 2.05]) {
    for (let row = 0; row < 4; row += 1) {
      addPart(root, reg, new THREE.BoxGeometry(1.45, 0.06, 0.48), matMonolith, edgeCream, {
        x: sx,
        y: -0.85 + row * 0.68,
        z: -1.55,
      })
      // Subtle warm LED strip under each shelf
      addPart(root, reg, new THREE.BoxGeometry(1.32, 0.025, 0.04), matLed, null, {
        x: sx,
        y: -0.88 + row * 0.68,
        z: -1.68,
      })
    }
  }
  // Central recessed artwork frame
  addPart(root, reg, new THREE.BoxGeometry(0.92, 1.38, 0.08), matCreamLeather, edgeBronze, { y: 0.42, z: -1.52 })

  // Monolith Executive Desk + Side Return Cabinet
  addPart(root, reg, new THREE.BoxGeometry(3.4, 0.12, 1.2), matMonolith, edgeBronze, { y: -0.25, z: 0.45 })
  addPart(root, reg, new THREE.BoxGeometry(0.14, 1.0, 1.15), matMonolith, edgeBronze, { x: 1.55, y: -0.78, z: 0.45 })
  addPart(root, reg, new THREE.BoxGeometry(2.8, 0.72, 0.08), matDarkWood, edgeCream, { x: 0.1, y: -0.68, z: 0.92 })
  addPart(root, reg, new THREE.BoxGeometry(1.05, 0.76, 1.7), matMonolith, edgeBronze, { x: -1.55, y: -0.9, z: 0.3 })

  // Executive Leather Chair
  addPart(root, reg, new THREE.BoxGeometry(0.72, 0.14, 0.66), matCreamLeather, edgeBronze, { y: -0.64, z: -0.55 })
  addPart(root, reg, new THREE.BoxGeometry(0.7, 0.92, 0.14), matCreamLeather, edgeBronze, { y: -0.14, z: -0.85 })
  addPart(root, reg, new THREE.CylinderGeometry(0.06, 0.34, 0.56, 10), matDarkWood, edgeCream, { y: -0.98, z: -0.55 })

  return root
}
