import * as THREE from 'three';
import { createAncientPbrTextures } from './ancientPbrTextures.js';
import { buildDynamicLabShowcase } from './labDynamicDisplays.js';

export const WORLD_RADIUS = 104;
export const WALK_BOUNDARY = 92;
export const GATE_POS = new THREE.Vector3(0, 0, -60.0);
export const PLAYER_SPAWN_Z = 44.0;

export const WORLD_LANDMARKS = [];
export const WORLD_COLLIDERS = [];

// Ultra-spacious futuristic Space-Station Optoelectronics Hall: 68m wide x 126m long x 20.0m tall!
const HALL_HALF_WIDTH = 34.0;
const WALK_HALF_X = 25.5;
const HALL_START_Z = 58.0;
const HALL_END_Z = -68.0;
const CEILING_Y = 20.0;

export function resolveWorldCollision(nextX, nextZ, playerRadius = 0.85) {
  let x = Math.max(-WALK_HALF_X, Math.min(WALK_HALF_X, nextX));
  let z = Math.max(GATE_POS.z + 1.8, Math.min(HALL_START_Z - 2.5, nextZ));

  for (const col of WORLD_COLLIDERS) {
    const dx = x - col.x;
    const dz = z - col.z;
    const minDist = col.r + playerRadius;
    const d2 = dx * dx + dz * dz;
    if (d2 < minDist * minDist && d2 > 0.0001) {
      const d = Math.sqrt(d2);
      const push = (minDist - d) / d;
      x += dx * push;
      z += dz * push;
    }
  }

  x = Math.max(-WALK_HALF_X, Math.min(WALK_HALF_X, x));
  z = Math.max(GATE_POS.z + 1.8, Math.min(HALL_START_Z - 2.5, z));
  return { x, z };
}

function createSoftGlowTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(224,246,255,0.95)');
  g.addColorStop(0.42, 'rgba(56,189,248,0.38)');
  g.addColorStop(1, 'rgba(56,189,248,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * 超寬敞太空未來感國家級光電實驗室（68m × 126m × 20m）：
 * - 白色未來防靜電地板 + 微光藍能源格柵
 * - 太空站斜角結構肋骨 + 冷白與藍能量混合天花板燈陣
 * - 中央與兩側誇張放大數倍的巨型厚實拉絲合金實驗桌（每桌同時配置多台超大型深色金屬藍光儀器、螺絲、面板、發光管線）
 * - 周圍超大型真空腔體、全息光譜儀、量子感測器、懸浮透明全息螢幕與超巨大動態全息週期表
 */
export function buildFairytaleWorld(scene) {
  WORLD_LANDMARKS.length = 0;
  WORLD_COLLIDERS.length = 0;

  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const pbr = createAncientPbrTextures(8);
  const glowTex = createSoftGlowTexture();

  const hallLen = HALL_START_Z - HALL_END_Z; // 126m
  const hallMidZ = (HALL_START_Z + HALL_END_Z) * 0.5; // -5m
  const hallW = HALL_HALF_WIDTH * 2; // 68m

  // =========================================================================
  // 1. 白色未來防靜電材質地板 + 微光穿孔藍能源格柵（高反光 Clearcoat）
  // =========================================================================
  pbr.cleanroomFloor.map.repeat.set(hallW / 2.8, hallLen / 2.8);
  pbr.cleanroomFloor.normalMap.repeat.set(hallW / 2.8, hallLen / 2.8);
  pbr.cleanroomFloor.roughnessMap.repeat.set(hallW / 2.8, hallLen / 2.8);
  pbr.cleanroomFloor.emissiveMap.repeat.set(hallW / 2.8, hallLen / 2.8);

  const floorMat = new THREE.MeshPhysicalMaterial({
    map: pbr.cleanroomFloor.map,
    normalMap: pbr.cleanroomFloor.normalMap,
    normalScale: new THREE.Vector2(1.25, 1.25),
    roughnessMap: pbr.cleanroomFloor.roughnessMap,
    emissive: '#38bdf8',
    emissiveMap: pbr.cleanroomFloor.emissiveMap,
    emissiveIntensity: 0.45,
    roughness: 0.28,
    metalness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    reflectivity: 1.0,
    envMapIntensity: 1.75,
  });

  const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(hallW, hallLen), floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.set(0, 0, hallMidZ);
  floorMesh.receiveShadow = true;
  worldGroup.add(floorMesh);

  // =========================================================================
  // 2. 挑高 20m 太空站艙壁 + HEPA 天花板
  // =========================================================================
  pbr.cleanroomWall.map.repeat.set(hallLen / 5.2, CEILING_Y / 4.8);
  pbr.cleanroomWall.normalMap.repeat.set(hallLen / 5.2, CEILING_Y / 4.8);
  pbr.cleanroomWall.roughnessMap.repeat.set(hallLen / 5.2, CEILING_Y / 4.8);

  const wallMat = new THREE.MeshStandardMaterial({
    map: pbr.cleanroomWall.map,
    normalMap: pbr.cleanroomWall.normalMap,
    normalScale: new THREE.Vector2(0.95, 0.95),
    roughnessMap: pbr.cleanroomWall.roughnessMap,
    color: '#dce6f2',
    roughness: 0.46,
    metalness: 0.14,
  });

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, CEILING_Y, hallLen), wallMat);
  leftWall.position.set(-HALL_HALF_WIDTH, CEILING_Y * 0.5, hallMidZ);
  leftWall.receiveShadow = true;
  worldGroup.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, CEILING_Y, hallLen), wallMat);
  rightWall.position.set(HALL_HALF_WIDTH, CEILING_Y * 0.5, hallMidZ);
  rightWall.receiveShadow = true;
  worldGroup.add(rightWall);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(hallW, CEILING_Y, 0.8), wallMat);
  backWall.position.set(0, CEILING_Y * 0.5, HALL_START_Z);
  backWall.receiveShadow = true;
  worldGroup.add(backWall);

  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(hallW, CEILING_Y, 0.8), wallMat);
  frontWall.position.set(0, CEILING_Y * 0.5, HALL_END_Z);
  frontWall.receiveShadow = true;
  worldGroup.add(frontWall);

  pbr.ceilingPanels.map.repeat.set(hallW / 4.4, hallLen / 4.4);
  pbr.ceilingPanels.normalMap.repeat.set(hallW / 4.4, hallLen / 4.4);
  pbr.ceilingPanels.roughnessMap.repeat.set(hallW / 4.4, hallLen / 4.4);
  const ceilingMat = new THREE.MeshStandardMaterial({
    map: pbr.ceilingPanels.map,
    normalMap: pbr.ceilingPanels.normalMap,
    normalScale: new THREE.Vector2(1.0, 1.0),
    roughnessMap: pbr.ceilingPanels.roughnessMap,
    color: '#c8d6e6',
    roughness: 0.52,
    metalness: 0.24,
  });
  const ceilingMesh = new THREE.Mesh(new THREE.PlaneGeometry(hallW, hallLen), ceilingMat);
  ceilingMesh.rotation.x = Math.PI / 2;
  ceilingMesh.position.set(0, CEILING_Y, hallMidZ);
  worldGroup.add(ceilingMesh);

  // =========================================================================
  // 3. 極致寫實深色未來合金、拉絲鈦金屬、能量藍光與精密面板 PBR 材質
  // =========================================================================
  const steelMat = new THREE.MeshPhysicalMaterial({
    map: pbr.brushedSteel.map,
    normalMap: pbr.brushedSteel.normalMap,
    normalScale: new THREE.Vector2(1.25, 1.25),
    roughnessMap: pbr.brushedSteel.roughnessMap,
    color: '#cfd9e6',
    roughness: 0.28,
    metalness: 0.92,
    clearcoat: 0.45,
    clearcoatRoughness: 0.18,
    envMapIntensity: 1.65,
  });

  // Dark futuristic gunmetal alloy for giant instrument housings
  const darkAlloyMat = new THREE.MeshPhysicalMaterial({
    map: pbr.brushedSteel.map,
    normalMap: pbr.brushedSteel.normalMap,
    normalScale: new THREE.Vector2(1.3, 1.3),
    roughnessMap: pbr.brushedSteel.roughnessMap,
    color: '#243247',
    roughness: 0.3,
    metalness: 0.9,
    clearcoat: 0.65,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.8,
  });

  const darkSteelMat = new THREE.MeshPhysicalMaterial({
    map: pbr.brushedSteel.map,
    normalMap: pbr.brushedSteel.normalMap,
    normalScale: new THREE.Vector2(1.1, 1.1),
    roughnessMap: pbr.brushedSteel.roughnessMap,
    color: '#3c4c63',
    roughness: 0.34,
    metalness: 0.88,
    clearcoat: 0.35,
    envMapIntensity: 1.55,
  });

  const pillarMat = new THREE.MeshStandardMaterial({
    map: pbr.structuralPillar.map,
    normalMap: pbr.structuralPillar.normalMap,
    normalScale: new THREE.Vector2(1.25, 1.25),
    roughnessMap: pbr.structuralPillar.roughnessMap,
    color: '#9db0c7',
    roughness: 0.38,
    metalness: 0.68,
  });

  const blackCabMat = new THREE.MeshStandardMaterial({
    map: pbr.blackCabinet.map,
    normalMap: pbr.blackCabinet.normalMap,
    normalScale: new THREE.Vector2(0.95, 0.95),
    roughnessMap: pbr.blackCabinet.roughnessMap,
    color: '#1b2434',
    roughness: 0.44,
    metalness: 0.52,
  });

  const whiteEquipMat = new THREE.MeshPhysicalMaterial({
    map: pbr.whiteCabinetPbr.map,
    normalMap: pbr.whiteCabinetPbr.normalMap,
    normalScale: new THREE.Vector2(1.15, 1.15),
    roughnessMap: pbr.whiteCabinetPbr.roughnessMap,
    color: '#e5eef8',
    roughness: 0.34,
    metalness: 0.25,
    clearcoat: 0.55,
    clearcoatRoughness: 0.16,
  });

  pbr.opticalTableTop.map.repeat.set(3, 1.5);
  pbr.opticalTableTop.normalMap.repeat.set(3, 1.5);
  pbr.opticalTableTop.roughnessMap.repeat.set(3, 1.5);
  const opticalTopMat = new THREE.MeshPhysicalMaterial({
    map: pbr.opticalTableTop.map,
    normalMap: pbr.opticalTableTop.normalMap,
    normalScale: new THREE.Vector2(1.35, 1.35),
    roughnessMap: pbr.opticalTableTop.roughnessMap,
    color: '#98a9be',
    roughness: 0.26,
    metalness: 0.84,
    clearcoat: 0.55,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.7,
  });

  pbr.diamondPlate.map.repeat.set(3, 1.6);
  pbr.diamondPlate.normalMap.repeat.set(3, 1.6);
  pbr.diamondPlate.roughnessMap.repeat.set(3, 1.6);
  const diamondMat = new THREE.MeshStandardMaterial({
    map: pbr.diamondPlate.map,
    normalMap: pbr.diamondPlate.normalMap,
    normalScale: new THREE.Vector2(1.4, 1.4),
    roughnessMap: pbr.diamondPlate.roughnessMap,
    color: '#6e8199',
    roughness: 0.34,
    metalness: 0.88,
  });

  const glassViewportMat = new THREE.MeshPhysicalMaterial({
    color: '#071b30',
    emissive: '#0284c7',
    emissiveIntensity: 0.35,
    roughness: 0.05,
    metalness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    envMapIntensity: 2.2,
  });

  const monitorMat = new THREE.MeshStandardMaterial({
    map: pbr.monitorScreen,
    emissive: '#38bdf8',
    emissiveMap: pbr.monitorScreen,
    emissiveIntensity: 1.05,
    roughness: 0.12,
  });

  // Cool-white space-station high-bay ceiling lights
  const fluorMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: '#edf7ff',
    emissiveIntensity: 1.85,
    roughness: 0.08,
  });

  // Electric-blue futuristic energy light strips & conduits
  const blueEnergyMat = new THREE.MeshStandardMaterial({
    color: '#7dd3fc',
    emissive: '#0ea5e9',
    emissiveIntensity: 2.35,
    roughness: 0.1,
    metalness: 0.1,
  });

  const cyanCoreMat = new THREE.MeshStandardMaterial({
    color: '#bae6fd',
    emissive: '#38bdf8',
    emissiveIntensity: 2.8,
    roughness: 0.06,
  });

  const boltMat = new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    metalness: 0.95,
    roughness: 0.22,
  });

  const cableMat = new THREE.MeshStandardMaterial({
    color: '#111827',
    roughness: 0.55,
    metalness: 0.35,
  });

  const greenLedMat = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
  const warnLabelMat = new THREE.MeshBasicMaterial({ color: '#0ea5e9' });

  const dummy = new THREE.Object3D();
  const makeBoxInst = (arr, mat, cast = true) => {
    if (arr.length === 0) return null;
    const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, arr.length);
    inst.castShadow = cast;
    inst.receiveShadow = true;
    arr.forEach((it, idx) => {
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0);
      dummy.scale.set(it.sx, it.sy, it.sz);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
    });
    worldGroup.add(inst);
    return inst;
  };

  // =========================================================================
  // 4. 太空站巨型結構肋骨、斜角艙壁樑、冷白＋藍能量混合高棚燈陣與地面光軌
  // =========================================================================
  const columns = [];
  const trusses = [];
  const angledRibs = [];
  const pendantHousings = [];
  const pendantWhiteDiffusers = [];
  const pendantBlueDiffusers = [];
  const pendantRods = [];
  const ceilingWhiteStrips = [];
  const ceilingBlueStrips = [];
  const floorEnergyRails = [];

  const bayZs = [-54, -36, -18, 0, 18, 36, 50];
  for (const bz of bayZs) {
    // Monumental space-station structural columns
    columns.push({ x: -HALL_HALF_WIDTH + 1.35, y: CEILING_Y * 0.5, z: bz, sx: 1.8, sy: CEILING_Y, sz: 1.8 });
    columns.push({ x: HALL_HALF_WIDTH - 1.35, y: CEILING_Y * 0.5, z: bz, sx: 1.8, sy: CEILING_Y, sz: 1.8 });

    // Angled futuristic bulkhead hull ribs connecting walls to 20m ceiling
    angledRibs.push({ x: -HALL_HALF_WIDTH + 4.4, y: CEILING_Y - 3.6, z: bz, sx: 8.8, sy: 0.9, sz: 1.25, rz: 0.62 });
    angledRibs.push({ x: HALL_HALF_WIDTH - 4.4, y: CEILING_Y - 3.6, z: bz, sx: 8.8, sy: 0.9, sz: 1.25, rz: -0.62 });

    // Glowing blue energy accent strip inlaid into each structural column
    ceilingBlueStrips.push({ x: -HALL_HALF_WIDTH + 2.3, y: CEILING_Y * 0.5, z: bz, sx: 0.14, sy: CEILING_Y - 2.0, sz: 0.24 });
    ceilingBlueStrips.push({ x: HALL_HALF_WIDTH - 2.3, y: CEILING_Y * 0.5, z: bz, sx: 0.14, sy: CEILING_Y - 2.0, sz: 0.24 });

    // Massive overhead roof steel trusses
    trusses.push({ x: 0, y: CEILING_Y - 0.9, z: bz, sx: hallW - 2.2, sy: 0.9, sz: 0.8 });
    trusses.push({ x: 0, y: CEILING_Y - 2.4, z: bz, sx: hallW - 6.0, sy: 0.4, sz: 0.55 });

    // Suspended futuristic light arrays mixing cool-white & blue energy bars
    if (bz < 45) {
      for (const px of [-17.8, 0.0, 17.8]) {
        pendantHousings.push({ x: px, y: 16.4, z: bz + 8.5, sx: 1.85, sy: 0.34, sz: 8.2 });
        pendantWhiteDiffusers.push({ x: px, y: 16.2, z: bz + 8.5, sx: 1.15, sy: 0.09, sz: 7.8 });
        pendantBlueDiffusers.push({ x: px - 0.78, y: 16.22, z: bz + 8.5, sx: 0.16, sy: 0.08, sz: 7.9 });
        pendantBlueDiffusers.push({ x: px + 0.78, y: 16.22, z: bz + 8.5, sx: 0.16, sy: 0.08, sz: 7.9 });
        pendantRods.push({ x: px, y: 18.2, z: bz + 5.2, sx: 0.11, sy: 3.6, sz: 0.11 });
        pendantRods.push({ x: px, y: 18.2, z: bz + 11.8, sx: 0.11, sy: 3.6, sz: 0.11 });
      }
    }
  }

  // Longitudinal space-station ceiling rails & alternating cool-white / blue energy strips
  trusses.push({ x: -24.0, y: CEILING_Y - 2.7, z: hallMidZ, sx: 0.7, sy: 0.8, sz: hallLen - 4 });
  trusses.push({ x: 24.0, y: CEILING_Y - 2.7, z: hallMidZ, sx: 0.7, sy: 0.8, sz: hallLen - 4 });
  for (const sx of [-26, -13, 0, 13, 26]) {
    ceilingWhiteStrips.push({ x: sx, y: CEILING_Y - 0.08, z: hallMidZ, sx: 0.45, sy: 0.1, sz: hallLen - 6 });
  }
  for (const bx of [-19.5, -6.5, 6.5, 19.5]) {
    ceilingBlueStrips.push({ x: bx, y: CEILING_Y - 0.1, z: hallMidZ, sx: 0.24, sy: 0.1, sz: hallLen - 6 });
  }

  // Subtle recessed glowing blue floor grating rails delineating the main futuristic walkways
  for (const fx of [-11.6, 11.6]) {
    floorEnergyRails.push({ x: fx, y: 0.015, z: hallMidZ, sx: 0.14, sy: 0.02, sz: hallLen - 16 });
  }

  makeBoxInst(columns, pillarMat, true);
  makeBoxInst(angledRibs, darkAlloyMat, true);
  makeBoxInst(trusses, darkSteelMat, true);
  makeBoxInst(pendantHousings, darkAlloyMat, true);
  makeBoxInst(pendantWhiteDiffusers, fluorMat, false);
  makeBoxInst(pendantBlueDiffusers, blueEnergyMat, false);
  makeBoxInst(pendantRods, steelMat, false);
  makeBoxInst(ceilingWhiteStrips, fluorMat, false);
  makeBoxInst(ceilingBlueStrips, blueEnergyMat, false);
  makeBoxInst(floorEnergyRails, blueEnergyMat, false);

  // =========================================================================
  // 5. 兩側「誇張放大巨型厚實實驗桌」（每張 4.2m × 8.4m，可同時擺放多台超大型深色藍光儀器！）
  // =========================================================================
  const opticalTops = [];
  const tableArmorSkirts = [];
  const tableBlueTrims = [];
  const tableLegs = [];
  const tableShelves = [];
  const monitorBodies = [];
  const monitorScreens = [];
  const instrumentBoxes = [];
  const instrumentGlowCores = [];
  const boltList = [];
  const statusLeds = [];

  const sideTableZs = [-42, -16, 12, 36];
  for (const iz of sideTableZs) {
    for (const side of [-1, 1]) {
      const tx = side * 17.8;

      // Dual smooth colliders covering the massive 4.2m x 8.4m table footprint
      WORLD_COLLIDERS.push({ x: tx, z: iz - 2.1, r: 2.85 });
      WORLD_COLLIDERS.push({ x: tx, z: iz + 2.1, r: 2.85 });

      // Massive thick brushed-alloy optical breadboard tabletop (4.2m wide x 8.4m long x 0.36m thick!)
      opticalTops.push({ x: tx, y: 1.24, z: iz, sx: 4.2, sy: 0.36, sz: 8.4 });
      // Heavy futuristic dark-alloy beveled armor edge frame
      tableArmorSkirts.push({ x: tx, y: 1.18, z: iz, sx: 4.38, sy: 0.22, sz: 8.58 });
      // Recessed electric-blue energy trim strip along the aisle-facing rim
      tableBlueTrims.push({ x: tx - side * 2.21, y: 1.18, z: iz, sx: 0.06, sy: 0.07, sz: 8.1 });
      // Lower heavy alloy power/coolant rack bay
      tableShelves.push({ x: tx, y: 0.42, z: iz, sx: 3.4, sy: 0.66, sz: 6.8 });

      // 6 Massive hydraulic vibration-isolation legs + visible mounting bolts
      for (const lx of [-1.75, 1.75]) {
        for (const lz of [-3.6, 0, 3.6]) {
          tableLegs.push({ x: tx + lx, y: 0.56, z: iz + lz, sx: 0.38, sy: 1.12, sz: 0.38 });
          boltList.push({ x: tx + lx, y: 1.44, z: iz + lz });
        }
      }

      // Instrument 1 (North end): Oversized Dark-Alloy Vacuum Analysis Chamber + Glowing Blue Core
      instrumentBoxes.push({ x: tx + side * 0.45, y: 2.28, z: iz - 2.45, sx: 2.2, sy: 1.72, sz: 2.35 });
      instrumentGlowCores.push({ x: tx - side * 0.68, y: 2.32, z: iz - 2.45, sx: 0.08, sy: 1.15, sz: 1.55 });
      statusLeds.push({ x: tx - side * 0.68, y: 2.95, z: iz - 1.55 });

      // Instrument 2 (Center): Precision Quantum Sensor & Holographic Spectrometer Rig
      instrumentBoxes.push({ x: tx - side * 0.25, y: 2.02, z: iz + 0.45, sx: 1.85, sy: 1.2, sz: 2.1 });
      instrumentGlowCores.push({ x: tx - side * 0.25, y: 2.66, z: iz + 0.45, sx: 1.2, sy: 0.14, sz: 1.4 });
      // Dual angled telemetry monitors facing the central walkway
      monitorBodies.push({ x: tx + side * 0.72, y: 2.32, z: iz + 0.5, sx: 0.16, sy: 1.15, sz: 2.05, ry: side * -0.18 });
      monitorScreens.push({ x: tx + side * 0.62, y: 2.32, z: iz + 0.5, sx: 0.04, sy: 1.0, sz: 1.88, ry: side * -0.18 });

      // Instrument 3 (South end): Laser Optical Cryo-Tower with vertical blue energy conduit
      instrumentBoxes.push({ x: tx + side * 0.35, y: 2.12, z: iz + 2.85, sx: 1.95, sy: 1.4, sz: 1.8 });
      instrumentGlowCores.push({ x: tx - side * 0.64, y: 2.12, z: iz + 2.85, sx: 0.08, sy: 0.9, sz: 0.22 });

      // Curved heavy shielded power cable & glowing coolant pipe looping on each giant table
      const pipeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(tx - side * 0.6, 2.4, iz - 1.4),
        new THREE.Vector3(tx - side * 1.35, 1.85, iz - 0.6),
        new THREE.Vector3(tx - side * 1.1, 1.55, iz + 0.2),
      ]);
      worldGroup.add(new THREE.Mesh(new THREE.TubeGeometry(pipeCurve, 12, 0.095, 8, false), cableMat));
    }
  }

  makeBoxInst(opticalTops, opticalTopMat, true);
  makeBoxInst(tableArmorSkirts, darkAlloyMat, true);
  makeBoxInst(tableBlueTrims, blueEnergyMat, false);
  makeBoxInst(tableShelves, blackCabMat, true);
  makeBoxInst(tableLegs, darkSteelMat, true);

  // =========================================================================
  // 6. 左側外圍（x = -30.2）：誇張放大數倍的巨型深色金屬真空腔體、量子加速器與發光管線
  // =========================================================================
  const chamberBodies = [];
  const subFrames = [];
  const viewports = [];
  const flangeRings = [];
  const controlKnobs = [];
  const blackRacks = [];
  const rackGlassDoors = [];
  const rackBlueBars = [];
  const stepPlatforms = [];

  const outerZs = [-46, -24, -2, 20, 42];
  for (const cz of outerZs) {
    // Colossal futuristic dark-alloy vacuum chamber (5.6m x 5.2m x 6.8m!)
    chamberBodies.push({ x: -30.4, y: 4.1, z: cz, sx: 5.6, sy: 5.2, sz: 6.8 });
    subFrames.push({ x: -30.1, y: 0.85, z: cz, sx: 5.2, sy: 1.7, sz: 6.4 });
    chamberBodies.push({ x: -30.6, y: 7.7, z: cz - 1.0, sx: 3.1, sy: 2.2, sz: 3.4 });
    stepPlatforms.push({ x: -26.5, y: 0.2, z: cz + 0.4, sx: 2.2, sy: 0.4, sz: 4.6 });

    // Glowing blue energy core strips inlaid on chamber flanks
    rackBlueBars.push({ x: -27.55, y: 4.1, z: cz - 3.0, sx: 0.14, sy: 4.2, sz: 0.22 });
    rackBlueBars.push({ x: -27.55, y: 4.1, z: cz + 3.0, sx: 0.14, sy: 4.2, sz: 0.22 });

    // Oversized circular CF bolted viewports showing glowing cyan plasma interior
    for (let v = 0; v < 2; v++) {
      const vz = cz - 1.45 + v * 2.9;
      const vy = 4.35 - v * 0.75;
      flangeRings.push({ x: -27.55, y: vy, z: vz, r: 0.82 });
      viewports.push({ x: -27.46, y: vy, z: vz, r: 0.58 });
    }

    // Visible front control dial panel
    for (let k = 0; k < 5; k++) {
      controlKnobs.push({ x: -27.45, y: 1.35, z: cz - 1.8 + k * 0.9 });
      controlKnobs.push({ x: -27.45, y: 0.9, z: cz - 1.8 + k * 0.9 });
    }

    // Towering dark-alloy quantum power & telemetry monolith beside each chamber
    const rackZ = cz + 6.6;
    blackRacks.push({ x: -29.8, y: 3.6, z: rackZ, sx: 3.4, sy: 7.2, sz: 3.2 });
    rackGlassDoors.push({ x: -28.05, y: 3.7, z: rackZ, sx: 0.1, sy: 6.2, sz: 2.5 });
    rackBlueBars.push({ x: -27.98, y: 3.7, z: rackZ - 1.38, sx: 0.08, sy: 6.2, sz: 0.12 });
    rackBlueBars.push({ x: -27.98, y: 3.7, z: rackZ + 1.38, sx: 0.08, sy: 6.2, sz: 0.12 });
    statusLeds.push({ x: -27.96, y: 6.4, z: rackZ - 0.8 });
    statusLeds.push({ x: -27.96, y: 6.0, z: rackZ - 0.8 });

    // Massive overhead exhaust & glowing energy conduit rising to 20m ceiling
    const pipeMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, CEILING_Y - 7.0, 12), steelMat);
    pipeMesh.position.set(-30.5, 7.0 + (CEILING_Y - 7.0) * 0.5, cz - 1.0);
    worldGroup.add(pipeMesh);

    const energyPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, CEILING_Y - 6.8, 10), blueEnergyMat);
    energyPipe.position.set(-28.6, 6.8 + (CEILING_Y - 6.8) * 0.5, cz - 1.0);
    worldGroup.add(energyPipe);

    // Thick braided vacuum conduit & cable bundle curving to power monolith
    const hoseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-27.8, 3.0, cz + 2.8),
      new THREE.Vector3(-26.4, 2.0, cz + 3.8),
      new THREE.Vector3(-26.7, 0.6, cz + 4.9),
      new THREE.Vector3(-28.0, 0.25, rackZ - 1.1),
    ]);
    worldGroup.add(new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 14, 0.16, 8, false), steelMat));
  }

  makeBoxInst(chamberBodies, darkAlloyMat, true);
  makeBoxInst(subFrames, darkSteelMat, true);
  makeBoxInst(blackRacks, blackCabMat, true);
  makeBoxInst(rackGlassDoors, glassViewportMat, false);
  makeBoxInst(rackBlueBars, blueEnergyMat, false);
  makeBoxInst(stepPlatforms, diamondMat, false);

  const flangeInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 0.22, 20), steelMat, flangeRings.length);
  flangeRings.forEach((f, idx) => {
    dummy.position.set(f.x, f.y, f.z);
    dummy.rotation.set(0, 0, Math.PI / 2);
    dummy.scale.set(f.r, 1, f.r);
    dummy.updateMatrix();
    flangeInst.setMatrixAt(idx, dummy.matrix);
  });
  worldGroup.add(flangeInst);

  const vpInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 0.14, 18), cyanCoreMat, viewports.length);
  viewports.forEach((v, idx) => {
    dummy.position.set(v.x, v.y, v.z);
    dummy.rotation.set(0, 0, Math.PI / 2);
    dummy.scale.set(v.r, 1, v.r);
    dummy.updateMatrix();
    vpInst.setMatrixAt(idx, dummy.matrix);
  });
  worldGroup.add(vpInst);

  const knobInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 10), steelMat, controlKnobs.length);
  controlKnobs.forEach((k, idx) => {
    dummy.position.set(k.x, k.y, k.z);
    dummy.rotation.set(0, 0, Math.PI / 2);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    knobInst.setMatrixAt(idx, dummy.matrix);
  });
  worldGroup.add(knobInst);

  // =========================================================================
  // 7. 右側外圍（x = +30.2）：超大型量子感測器陣列、深色光電分析機台 + 二樓太空站觀測廊道
  // =========================================================================
  const whiteCabinets = [];
  const benchTops = [];
  const warnTags = [];

  for (const rz of outerZs) {
    // Giant futuristic dark-alloy quantum synthesis & optoelectronics bay
    whiteCabinets.push({ x: 30.6, y: 3.4, z: rz - 3.4, sx: 4.6, sy: 6.8, sz: 4.8 });
    instrumentGlowCores.push({ x: 28.25, y: 3.5, z: rz - 3.4, sx: 0.12, sy: 5.2, sz: 0.35 });
    warnTags.push({ x: 28.22, y: 5.6, z: rz - 1.6, sx: 0.08, sy: 0.32, sz: 0.9 });

    // Oversized side analysis workstation bay
    whiteCabinets.push({ x: 30.2, y: 0.85, z: rz + 3.2, sx: 4.2, sy: 1.7, sz: 6.4 });
    benchTops.push({ x: 30.1, y: 1.78, z: rz + 3.2, sx: 4.5, sy: 0.22, sz: 6.8 });
    instrumentBoxes.push({ x: 30.4, y: 2.85, z: rz + 2.2, sx: 2.4, sy: 1.9, sz: 2.8 });
    instrumentGlowCores.push({ x: 29.15, y: 2.9, z: rz + 2.2, sx: 0.1, sy: 1.2, sz: 1.8 });

    // Vertical glowing energy conduit connecting right bay to ceiling
    const rPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, CEILING_Y - 6.6, 10), blueEnergyMat);
    rPipe.position.set(29.0, 6.6 + (CEILING_Y - 6.6) * 0.5, rz - 3.4);
    worldGroup.add(rPipe);
  }

  // Upper 2nd-floor futuristic space-station observation deck windows (y = 12.6m)
  const obsFrames = [];
  const obsGlasses = [];
  const obsBlueTrims = [];
  for (const wz of [-42, -22, -2, 18, 38]) {
    for (const side of [-1, 1]) {
      obsFrames.push({ x: side * (HALL_HALF_WIDTH - 0.55), y: 12.8, z: wz, sx: 0.45, sy: 4.4, sz: 13.0 });
      obsGlasses.push({ x: side * (HALL_HALF_WIDTH - 0.6), y: 12.8, z: wz, sx: 0.14, sy: 3.8, sz: 12.2 });
      obsBlueTrims.push({ x: side * (HALL_HALF_WIDTH - 0.72), y: 10.55, z: wz, sx: 0.16, sy: 0.14, sz: 13.0 });
      obsBlueTrims.push({ x: side * (HALL_HALF_WIDTH - 0.72), y: 15.05, z: wz, sx: 0.16, sy: 0.14, sz: 13.0 });
    }
  }

  makeBoxInst(whiteCabinets, whiteEquipMat, true);
  makeBoxInst(benchTops, opticalTopMat, true);
  makeBoxInst(instrumentBoxes, darkAlloyMat, true);
  makeBoxInst(instrumentGlowCores, blueEnergyMat, false);
  makeBoxInst(monitorBodies, blackCabMat, false);
  makeBoxInst(monitorScreens, monitorMat, false);
  makeBoxInst(warnTags, warnLabelMat, false);
  makeBoxInst(obsFrames, darkAlloyMat, true);
  makeBoxInst(obsGlasses, glassViewportMat, false);
  makeBoxInst(obsBlueTrims, blueEnergyMat, false);

  // Visible precision hex bolts on giant lab tables
  const boltInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.065, 0.065, 0.06, 6), boltMat, boltList.length);
  boltList.forEach((b, idx) => {
    dummy.position.set(b.x, b.y, b.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    boltInst.setMatrixAt(idx, dummy.matrix);
  });
  worldGroup.add(boltInst);

  const ledInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 0.08, 0.14), greenLedMat, statusLeds.length);
  statusLeds.forEach((l, idx) => {
    dummy.position.set(l.x, l.y, l.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    ledInst.setMatrixAt(idx, dummy.matrix);
  });
  worldGroup.add(ledInst);

  // =========================================================================
  // 8. 超巨大動態全息週期表 + 立體浮出元素 + 多面超大懸浮透明螢幕 + 中央巨型光電實驗台
  // =========================================================================
  const dynamicShowcase = buildDynamicLabShowcase(
    worldGroup,
    { steelMat, darkSteelMat, darkAlloyMat, blackCabMat, opticalTopMat, glassViewportMat, blueEnergyMat, cyanCoreMat, boltMat, cableMat },
    { HALL_HALF_WIDTH, HALL_START_Z, HALL_END_Z, CEILING_Y },
    glowTex,
    WORLD_COLLIDERS
  );

  // =========================================================================
  // 9. 乾淨強烈的太空站冷白＋藍能量混合光線系統
  // =========================================================================
  // 5 High-Bay Cool-White Overhead Pools along the central corridor
  for (const lz of [-48, -24, 0, 24, 46]) {
    const pLight = new THREE.PointLight('#e6f4ff', 22.0, 56, 1.35);
    pLight.position.set(0, 15.6, lz);
    worldGroup.add(pLight);
  }

  // 4 Futuristic Electric-Blue Energy Accent Pools flanking the giant side tables
  const blueLightSpots = [
    { x: -16.5, y: 4.8, z: -28 },
    { x: 16.5, y: 4.8, z: -10 },
    { x: -16.5, y: 4.8, z: 12 },
    { x: 16.5, y: 4.8, z: 32 },
  ];
  for (const bl of blueLightSpots) {
    const bLight = new THREE.PointLight('#38bdf8', 11.5, 30, 1.45);
    bLight.position.set(bl.x, bl.y, bl.z);
    worldGroup.add(bLight);
  }

  // Crisp quantum cleanroom floating light motes
  const moteCount = 64;
  const motePos = new Float32Array(moteCount * 3);
  const moteBase = [];
  for (let i = 0; i < moteCount; i++) {
    const mx = (Math.random() - 0.5) * 52;
    const my = 1.0 + Math.random() * 16.5;
    const mz = HALL_END_Z + 6 + Math.random() * (hallLen - 12);
    motePos[i * 3] = mx;
    motePos[i * 3 + 1] = my;
    motePos[i * 3 + 2] = mz;
    moteBase.push({ x: mx, y: my, z: mz, p: Math.random() * Math.PI * 2 });
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const moteMat = new THREE.PointsMaterial({
    map: glowTex,
    color: '#7dd3fc',
    size: 0.2,
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  worldGroup.add(new THREE.Points(moteGeo, moteMat));

  return {
    worldGroup,
    glowTex,
    setGrassDensity() {},
    update(elapsed) {
      dynamicShowcase.update(elapsed);
      const posAttr = moteGeo.attributes.position;
      for (let i = 0; i < moteCount; i++) {
        const b = moteBase[i];
        posAttr.setXYZ(
          i,
          b.x + Math.sin(elapsed * 0.25 + b.p) * 0.35,
          b.y + Math.cos(elapsed * 0.3 + b.p) * 0.22,
          b.z
        );
      }
      posAttr.needsUpdate = true;
    },
  };
}
