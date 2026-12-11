import * as THREE from 'three';
import { createWindGrassMaterial, createSoftGlowSpriteTexture } from './shaders.js';

export const WORLD_RADIUS = 36;
export const WALK_BOUNDARY = 32.5;
export const GATE_POS = new THREE.Vector3(0, 0, -22.5);

/**
 * 簡易決定性偽亂數（讓森林、蘑菇、花叢佈局每次載入皆完美協調不重疊）
 */
function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 檢查是否位於鵝卵石主幹道或大門廣場禁區
 */
function isNearPathOrGate(x, z, pad = 0) {
  // Center cobblestone path from z = 22 to z = -23
  if (Math.abs(x) < 3.6 + pad && z > -26 - pad && z < 23 + pad) return true;
  // Circular plaza around gate and clue pedestal
  const dx = x - GATE_POS.x;
  const dz = z - (GATE_POS.z + 3.2);
  if (dx * dx + dz * dz < (9.2 + pad) ** 2) return true;
  // Player spawn clearing
  if (x * x + (z - 16) * (z - 16) < (4.8 + pad) ** 2) return true;
  return false;
}

/**
 * 建立整個童話風格 3D 大地圖（半徑 36+ 單位草地、連綿綠丘、鵝卵石路、木圍欄、樹林、蘑菇、石塊、花叢、動態草、蝴蝶與陽光微粒）
 */
export function buildFairytaleWorld(scene, textures) {
  const rand = mulberry32(20261211);
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  // 1. 主探索草地（AI 繪製無縫草地 PBR：Albedo + Normal + Roughness）
  const meadowGeo = new THREE.CircleGeometry(WORLD_RADIUS + 4, 72);
  meadowGeo.rotateX(-Math.PI / 2);
  const meadowMat = new THREE.MeshStandardMaterial({
    map: textures.grass.map,
    normalMap: textures.grass.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: textures.grass.roughnessMap,
    roughness: 0.92,
    metalness: 0.0,
  });
  const meadow = new THREE.Mesh(meadowGeo, meadowMat);
  meadow.receiveShadow = true;
  worldGroup.add(meadow);

  // 2. 遠方連綿童話綠丘（兩層交錯環形丘陵，柔和起伏）
  const hillMatNear = new THREE.MeshStandardMaterial({
    color: '#5fb34d',
    roughness: 0.92,
    metalness: 0.0,
  });
  const hillMatFar = new THREE.MeshStandardMaterial({
    color: '#73bd76',
    roughness: 0.95,
    metalness: 0.0,
  });

  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2 + (rand() - 0.5) * 0.14;
    const dist = 48 + rand() * 14;
    const radius = 14 + rand() * 10;
    const height = 6 + rand() * 7;
    const hillGeo = new THREE.SphereGeometry(radius, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5);
    const hill = new THREE.Mesh(hillGeo, i % 2 === 0 ? hillMatNear : hillMatFar);
    hill.scale.set(1.25, height / radius, 1.0);
    hill.position.set(Math.cos(angle) * dist, -0.4, Math.sin(angle) * dist);
    hill.receiveShadow = true;
    worldGroup.add(hill);
  }

  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2 + 0.17;
    const dist = 78 + rand() * 18;
    const radius = 22 + rand() * 14;
    const height = 12 + rand() * 11;
    const hillGeo = new THREE.SphereGeometry(radius, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5);
    const hill = new THREE.Mesh(hillGeo, hillMatFar);
    hill.scale.set(1.4, height / radius, 1.1);
    hill.position.set(Math.cos(angle) * dist, -1.0, Math.sin(angle) * dist);
    worldGroup.add(hill);
  }

  // 3. 鵝卵石小徑與大門圓形廣場（AI 繪製鵝卵石 PBR + 圓石路緣）
  const pathMat = new THREE.MeshStandardMaterial({
    map: textures.cobble.map,
    normalMap: textures.cobble.normalMap,
    normalScale: new THREE.Vector2(1.2, 1.2),
    roughnessMap: textures.cobble.roughnessMap,
    roughness: 0.82,
    metalness: 0.04,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });

  const pathLen = 40;
  const pathGeo = new THREE.PlaneGeometry(4.4, pathLen, 8, 28);
  pathGeo.rotateX(-Math.PI / 2);
  // Subtle organic curve along the garden path
  const posAttr = pathGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const z = posAttr.getZ(i);
    const sway = Math.sin(z * 0.13) * 0.65;
    posAttr.setX(i, posAttr.getX(i) + sway);
  }
  pathGeo.computeVertexNormals();
  const pathMesh = new THREE.Mesh(pathGeo, pathMat);
  pathMesh.position.set(0, 0.03, -1.5);
  pathMesh.receiveShadow = true;
  worldGroup.add(pathMesh);

  // Circular cobblestone plaza in front of the magic gate
  const plazaMat = new THREE.MeshStandardMaterial({
    map: textures.cobblePlaza.map,
    normalMap: textures.cobblePlaza.normalMap,
    normalScale: new THREE.Vector2(1.15, 1.15),
    roughnessMap: textures.cobblePlaza.roughnessMap,
    roughness: 0.8,
    metalness: 0.04,
  });
  const plazaGeo = new THREE.CylinderGeometry(8.6, 8.9, 0.12, 48);
  const plaza = new THREE.Mesh(plazaGeo, plazaMat);
  plaza.position.set(GATE_POS.x, 0.02, GATE_POS.z + 3.4);
  plaza.receiveShadow = true;
  worldGroup.add(plaza);

  // Decorative warm organic border stones flanking the path
  const curbStoneMat = new THREE.MeshStandardMaterial({
    color: '#d8cfb8',
    normalMap: textures.stone.normalMap,
    normalScale: new THREE.Vector2(0.32, 0.32),
    roughness: 0.86,
    metalness: 0.02,
  });
  const curbGeo = new THREE.DodecahedronGeometry(0.32, 1);
  for (let i = 0; i < 26; i++) {
    const z = 17 - i * 1.42;
    const sway = Math.sin((z + 1.5) * 0.13) * 0.65;
    for (const side of [-1, 1]) {
      const stone = new THREE.Mesh(curbGeo, curbStoneMat);
      stone.scale.set(1.15 + rand() * 0.35, 0.52, 0.95 + rand() * 0.3);
      stone.position.set(sway + side * (2.35 + rand() * 0.15), 0.1, z);
      stone.rotation.y = rand() * Math.PI;
      stone.castShadow = true;
      stone.receiveShadow = true;
      worldGroup.add(stone);
    }
  }

  // 4. 環繞草地的童話木圍欄（半徑 34 單位）
  const fenceWoodMat = new THREE.MeshStandardMaterial({
    map: textures.bark.map,
    normalMap: textures.bark.normalMap,
    color: '#d4a373',
    roughness: 0.85,
  });
  const fenceCount = 68;
  const fenceRadius = 34.4;
  const postGeo = new THREE.CylinderGeometry(0.16, 0.2, 1.55, 8);
  const capGeo = new THREE.SphereGeometry(0.2, 8, 6);
  const railGeo = new THREE.BoxGeometry(0.11, 0.13, (2 * Math.PI * fenceRadius) / fenceCount + 0.12);

  for (let i = 0; i < fenceCount; i++) {
    const a1 = (i / fenceCount) * Math.PI * 2;
    const a2 = ((i + 1) / fenceCount) * Math.PI * 2;
    const x1 = Math.cos(a1) * fenceRadius;
    const z1 = Math.sin(a1) * fenceRadius;

    const post = new THREE.Mesh(postGeo, fenceWoodMat);
    post.position.set(x1, 0.76, z1);
    post.castShadow = true;
    post.receiveShadow = true;
    worldGroup.add(post);

    const cap = new THREE.Mesh(capGeo, fenceWoodMat);
    cap.position.set(x1, 1.56, z1);
    worldGroup.add(cap);

    const mx = (x1 + Math.cos(a2) * fenceRadius) * 0.5;
    const mz = (z1 + Math.sin(a2) * fenceRadius) * 0.5;
    const angleBetween = Math.atan2(Math.cos(a2) * fenceRadius - x1, Math.sin(a2) * fenceRadius - z1);

    for (const ry of [0.55, 1.15]) {
      const rail = new THREE.Mesh(railGeo, fenceWoodMat);
      rail.position.set(mx, ry, mz);
      rail.rotation.y = angleBetween;
      rail.castShadow = true;
      worldGroup.add(rail);
    }
  }

  // 5. 立體樹林（松樹與橡樹，環繞圍欄內外與點綴草地邊緣）
  const trunkMat = new THREE.MeshStandardMaterial({
    map: textures.bark.map,
    normalMap: textures.bark.normalMap,
    normalScale: new THREE.Vector2(1.1, 1.1),
    roughness: 0.9,
  });
  const oakLeafMat1 = new THREE.MeshStandardMaterial({
    map: textures.foliage.map,
    normalMap: textures.foliage.normalMap,
    color: '#78d957',
    roughness: 0.78,
  });
  const oakLeafMat2 = new THREE.MeshStandardMaterial({
    map: textures.foliage.map,
    normalMap: textures.foliage.normalMap,
    color: '#52bd49',
    roughness: 0.8,
  });
  const pineLeafMat = new THREE.MeshStandardMaterial({
    map: textures.foliage.map,
    normalMap: textures.foliage.normalMap,
    color: '#2f8f4e',
    roughness: 0.82,
  });

  function createPineTree(scale) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 2.2, 8), trunkMat);
    trunk.position.y = 1.1;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    g.add(trunk);

    const tiers = [
      { r: 2.1, h: 2.6, y: 2.7 },
      { r: 1.65, h: 2.3, y: 4.3 },
      { r: 1.15, h: 1.9, y: 5.7 },
    ];
    for (const t of tiers) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 9), pineLeafMat);
      cone.position.y = t.y;
      cone.castShadow = true;
      cone.receiveShadow = true;
      g.add(cone);
    }
    g.scale.setScalar(scale);
    return g;
  }

  function createOakTree(scale) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.54, 2.8, 9), trunkMat);
    trunk.position.y = 1.4;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    g.add(trunk);

    const puffs = [
      { x: 0, y: 3.9, z: 0, r: 2.05, mat: oakLeafMat1 },
      { x: 1.25, y: 3.3, z: 0.65, r: 1.45, mat: oakLeafMat2 },
      { x: -1.15, y: 3.4, z: -0.55, r: 1.5, mat: oakLeafMat2 },
      { x: 0.45, y: 4.9, z: -0.55, r: 1.35, mat: oakLeafMat1 },
      { x: -0.65, y: 3.2, z: 1.15, r: 1.25, mat: oakLeafMat1 },
    ];
    for (const p of puffs) {
      const sphere = new THREE.Mesh(new THREE.DodecahedronGeometry(p.r, 2), p.mat);
      sphere.position.set(p.x, p.y, p.z);
      sphere.scale.set(1.06, 0.88, 1.04);
      sphere.castShadow = true;
      sphere.receiveShadow = true;
      g.add(sphere);
    }
    g.scale.setScalar(scale);
    return g;
  }

  // Outer lush forest belt outside fence + selected cozy trees near meadow edge
  const treeCount = 62;
  for (let i = 0; i < treeCount; i++) {
    const angle = (i / treeCount) * Math.PI * 2 + (rand() - 0.5) * 0.08;
    const isInner = i % 5 === 0;
    const dist = isInner ? 26.5 + rand() * 5.0 : 37.5 + rand() * 11.5;
    const tx = Math.cos(angle) * dist;
    const tz = Math.sin(angle) * dist;

    // Keep sightline directly behind gate clean so sky & gate silhouette shine
    if (isInner && isNearPathOrGate(tx, tz, 4.0)) continue;
    if (Math.abs(tx) < 8 && tz < -25 && tz > -42) continue;

    const scale = 0.82 + rand() * 0.65;
    const tree = i % 2 === 0 ? createOakTree(scale) : createPineTree(scale);
    tree.position.set(tx, 0, tz);
    tree.rotation.y = rand() * Math.PI * 2;
    worldGroup.add(tree);
  }

  // 6. 紅白斑點童話蘑菇群
  const mushStemMat = new THREE.MeshStandardMaterial({ color: '#fff4dc', roughness: 0.72 });
  const mushCapMat = new THREE.MeshStandardMaterial({
    color: '#ef3340',
    roughness: 0.42,
    metalness: 0.05,
    emissive: '#3b070a',
    emissiveIntensity: 0.25,
  });
  const mushSpotMat = new THREE.MeshStandardMaterial({
    color: '#fffdf7',
    roughness: 0.6,
    emissive: '#fff4d6',
    emissiveIntensity: 0.15,
  });

  function createToadstool(scale) {
    const g = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.21, 0.55, 10), mushStemMat);
    stem.position.y = 0.27;
    stem.castShadow = true;
    g.add(stem);

    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
      mushCapMat
    );
    cap.position.y = 0.48;
    cap.scale.set(1.08, 0.82, 1.08);
    cap.castShadow = true;
    g.add(cap);

    // Cute white spots around the red cap
    const spotGeo = new THREE.SphereGeometry(0.065, 8, 6);
    for (let s = 0; s < 7; s++) {
      const phi = s === 0 ? 0.15 : 0.52 + (s % 2) * 0.26;
      const theta = (s / 6) * Math.PI * 2;
      const spot = new THREE.Mesh(spotGeo, mushSpotMat);
      spot.position.set(
        Math.sin(phi) * Math.cos(theta) * 0.43,
        0.48 + Math.cos(phi) * 0.34,
        Math.sin(phi) * Math.sin(theta) * 0.43
      );
      spot.scale.set(1, 0.55, 1);
      g.add(spot);
    }

    g.scale.setScalar(scale);
    return g;
  }

  for (let i = 0; i < 24; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = 10 + rand() * 21.5;
    const mx = Math.cos(angle) * dist;
    const mz = Math.sin(angle) * dist;
    if (isNearPathOrGate(mx, mz, 1.2)) continue;

    // Cluster of 2-3 mushrooms
    const cluster = 2 + Math.floor(rand() * 2);
    for (let c = 0; c < cluster; c++) {
      const m = createToadstool(0.62 + rand() * 0.65);
      m.position.set(mx + (rand() - 0.5) * 1.1, 0, mz + (rand() - 0.5) * 1.1);
      m.rotation.set((rand() - 0.5) * 0.14, rand() * Math.PI * 2, (rand() - 0.5) * 0.14);
      worldGroup.add(m);
    }
  }

  // 7. 庭園大石塊與青苔岩
  const boulderMat = new THREE.MeshStandardMaterial({
    color: '#c2c5b8',
    normalMap: textures.stone.normalMap,
    normalScale: new THREE.Vector2(0.38, 0.38),
    roughness: 0.88,
    metalness: 0.02,
  });
  const boulderGeo = new THREE.DodecahedronGeometry(1.0, 2);
  for (let i = 0; i < 22; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = 14 + rand() * 18.5;
    const bx = Math.cos(angle) * dist;
    const bz = Math.sin(angle) * dist;
    if (isNearPathOrGate(bx, bz, 1.8)) continue;
    const b = new THREE.Mesh(boulderGeo, boulderMat);
    const sx = 0.7 + rand() * 1.3;
    const sy = 0.42 + rand() * 0.65;
    const sz = 0.65 + rand() * 1.2;
    b.scale.set(sx, sy, sz);
    b.position.set(bx, sy * 0.35, bz);
    b.rotation.set(rand() * 0.3, rand() * Math.PI * 2, rand() * 0.3);
    b.castShadow = true;
    b.receiveShadow = true;
    worldGroup.add(b);
  }

  // 8. InstancedMesh 立體微風草叢（1,200 叢立體三葉交叉草）
  const { material: windGrassMat, uniforms: grassUniforms } = createWindGrassMaterial();
  const bladePositions = [];
  const bladeNormals = [];
  const bladeAngles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
  for (const ang of bladeAngles) {
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    const hw = 0.11;
    const h = 0.56;
    const lean = 0.14;
    // Left base, right base, leaning tip
    bladePositions.push(
      -hw * c, 0, -hw * s,
      hw * c, 0, hw * s,
      lean * s, h, -lean * c
    );
    bladeNormals.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
  }
  const grassTuftGeo = new THREE.BufferGeometry();
  grassTuftGeo.setAttribute('position', new THREE.Float32BufferAttribute(bladePositions, 3));
  grassTuftGeo.setAttribute('normal', new THREE.Float32BufferAttribute(bladeNormals, 3));
  grassTuftGeo.computeVertexNormals();

  const maxGrassCount = 1200;
  const grassMesh = new THREE.InstancedMesh(grassTuftGeo, windGrassMat, maxGrassCount);
  grassMesh.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const grassColor = new THREE.Color();
  const grassPalette = ['#5fd04c', '#74db52', '#4db847', '#8ce05a', '#63c44b'];
  let placedGrass = 0;
  let attempts = 0;
  while (placedGrass < maxGrassCount && attempts < 4500) {
    attempts++;
    const r = Math.sqrt(rand()) * 33.2;
    const theta = rand() * Math.PI * 2;
    const gx = Math.cos(theta) * r;
    const gz = Math.sin(theta) * r;
    if (isNearPathOrGate(gx, gz, -0.4)) continue;

    dummy.position.set(gx, 0, gz);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    const sc = 0.65 + rand() * 0.95;
    dummy.scale.set(sc, sc * (0.8 + rand() * 0.5), sc);
    dummy.updateMatrix();
    grassMesh.setMatrixAt(placedGrass, dummy.matrix);
    grassColor.set(grassPalette[Math.floor(rand() * grassPalette.length)]);
    grassMesh.setColorAt(placedGrass, grassColor);
    placedGrass++;
  }
  grassMesh.count = placedGrass;
  grassMesh.instanceMatrix.needsUpdate = true;
  if (grassMesh.instanceColor) grassMesh.instanceColor.needsUpdate = true;
  worldGroup.add(grassMesh);

  // 9. 繽紛立體童話花叢（5 瓣花形 + 嫩黃花心雙層 InstancedMesh）
  const flowerCount = 260;
  const petalShape = new THREE.Shape();
  const petalCount = 5;
  for (let p = 0; p < petalCount; p++) {
    const a0 = (p / petalCount) * Math.PI * 2;
    const a1 = ((p + 0.5) / petalCount) * Math.PI * 2;
    const a2 = ((p + 1) / petalCount) * Math.PI * 2;
    if (p === 0) petalShape.moveTo(Math.cos(a0) * 0.08, Math.sin(a0) * 0.08);
    petalShape.quadraticCurveTo(
      Math.cos(a1) * 0.32,
      Math.sin(a1) * 0.32,
      Math.cos(a2) * 0.08,
      Math.sin(a2) * 0.08
    );
  }
  const flowerPetalGeo = new THREE.ShapeGeometry(petalShape, 5);
  flowerPetalGeo.rotateX(-Math.PI / 2);
  const flowerMat = new THREE.MeshStandardMaterial({
    roughness: 0.55,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const flowerMesh = new THREE.InstancedMesh(flowerPetalGeo, flowerMat, flowerCount);

  const flowerCenterGeo = new THREE.SphereGeometry(0.065, 8, 6);
  const flowerCenterMat = new THREE.MeshStandardMaterial({
    color: '#ffd43b',
    emissive: '#f59e0b',
    emissiveIntensity: 0.18,
    roughness: 0.5,
  });
  const flowerCenterMesh = new THREE.InstancedMesh(flowerCenterGeo, flowerCenterMat, flowerCount);

  const flowerColors = ['#ff8fab', '#ffe066', '#ffffff', '#a5f3fc', '#d8b4fe', '#ffb385'];
  let placedFlowers = 0;
  attempts = 0;
  while (placedFlowers < flowerCount && attempts < 1400) {
    attempts++;
    const r = Math.sqrt(rand()) * 32.0;
    const theta = rand() * Math.PI * 2;
    const fx = Math.cos(theta) * r;
    const fz = Math.sin(theta) * r;
    if (isNearPathOrGate(fx, fz, -0.2)) continue;

    const fy = 0.18 + rand() * 0.14;
    const sc = 0.72 + rand() * 0.65;
    dummy.position.set(fx, fy, fz);
    dummy.rotation.set((rand() - 0.5) * 0.25, rand() * Math.PI * 2, (rand() - 0.5) * 0.25);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    flowerMesh.setMatrixAt(placedFlowers, dummy.matrix);

    dummy.position.set(fx, fy + 0.03 * sc, fz);
    dummy.updateMatrix();
    flowerCenterMesh.setMatrixAt(placedFlowers, dummy.matrix);

    grassColor.set(flowerColors[Math.floor(rand() * flowerColors.length)]);
    flowerMesh.setColorAt(placedFlowers, grassColor);
    placedFlowers++;
  }
  flowerMesh.count = placedFlowers;
  flowerMesh.instanceMatrix.needsUpdate = true;
  if (flowerMesh.instanceColor) flowerMesh.instanceColor.needsUpdate = true;
  flowerCenterMesh.count = placedFlowers;
  flowerCenterMesh.instanceMatrix.needsUpdate = true;
  worldGroup.add(flowerMesh);
  worldGroup.add(flowerCenterMesh);

  // 10. 12 隻振翅飛舞的 3D 彩色童話蝴蝶
  const butterflies = [];
  const wingPalette = [
    { main: '#ff85c0', glow: '#ffadd2' },
    { main: '#5cdbd3', glow: '#b5f5ec' },
    { main: '#ffd666', glow: '#fff1b8' },
    { main: '#b37feb', glow: '#efdbff' },
    { main: '#ff9c6e', glow: '#ffd8bf' },
  ];

  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.bezierCurveTo(0.18, 0.24, 0.42, 0.22, 0.36, 0.02);
  wingShape.bezierCurveTo(0.40, -0.14, 0.18, -0.22, 0, -0.04);
  const wingGeo = new THREE.ShapeGeometry(wingShape, 8);
  const bodyGeo = new THREE.CapsuleGeometry(0.025, 0.14, 4, 6);
  bodyGeo.rotateX(Math.PI / 2);

  for (let i = 0; i < 12; i++) {
    const scheme = wingPalette[i % wingPalette.length];
    const bGroup = new THREE.Group();
    const wingMat = new THREE.MeshStandardMaterial({
      color: scheme.main,
      emissive: scheme.glow,
      emissiveIntensity: 0.32,
      roughness: 0.35,
      side: THREE.DoubleSide,
    });
    const body = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({ color: '#33241c', roughness: 0.8 }));
    bGroup.add(body);

    const leftPivot = new THREE.Group();
    const leftWing = new THREE.Mesh(wingGeo, wingMat);
    leftWing.rotation.x = -Math.PI / 2;
    leftWing.scale.x = -1;
    leftPivot.add(leftWing);
    bGroup.add(leftPivot);

    const rightPivot = new THREE.Group();
    const rightWing = new THREE.Mesh(wingGeo, wingMat);
    rightWing.rotation.x = -Math.PI / 2;
    rightPivot.add(rightWing);
    bGroup.add(rightPivot);

    const baseR = 6 + rand() * 19;
    const baseAngle = rand() * Math.PI * 2;
    bGroup.scale.setScalar(0.85 + rand() * 0.45);
    worldGroup.add(bGroup);

    butterflies.push({
      group: bGroup,
      leftPivot,
      rightPivot,
      centerX: Math.cos(baseAngle) * baseR,
      centerZ: Math.sin(baseAngle) * baseR,
      radiusX: 2.8 + rand() * 3.8,
      radiusZ: 2.4 + rand() * 3.6,
      baseY: 1.5 + rand() * 2.2,
      speed: 0.42 + rand() * 0.35,
      phase: rand() * Math.PI * 2,
      flapSpeed: 10.5 + rand() * 4.5,
    });
  }

  // 11. 漂浮黃金陽光微粒（Sun Motes）
  const moteCount = 240;
  const motePositions = new Float32Array(moteCount * 3);
  const motePhases = new Float32Array(moteCount);
  for (let i = 0; i < moteCount; i++) {
    const r = Math.sqrt(rand()) * 31;
    const a = rand() * Math.PI * 2;
    motePositions[i * 3] = Math.cos(a) * r;
    motePositions[i * 3 + 1] = 0.8 + rand() * 8.5;
    motePositions[i * 3 + 2] = Math.sin(a) * r;
    motePhases[i] = rand() * Math.PI * 2;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const glowTex = createSoftGlowSpriteTexture();
  const moteMat = new THREE.PointsMaterial({
    map: glowTex,
    color: '#fff3b0',
    size: 0.42,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sunMotes = new THREE.Points(moteGeo, moteMat);
  worldGroup.add(sunMotes);

  return {
    worldGroup,
    glowTex,
    setGrassDensity(ultra) {
      grassMesh.count = ultra ? placedGrass : Math.floor(placedGrass * 0.55);
    },
    update(elapsed, dt) {
      grassUniforms.uTime.value = elapsed;

      // Update butterflies
      for (const b of butterflies) {
        const t = elapsed * b.speed + b.phase;
        const nx = b.centerX + Math.sin(t) * b.radiusX;
        const nz = b.centerZ + Math.cos(t * 0.85) * b.radiusZ;
        const ny = b.baseY + Math.sin(t * 2.3) * 0.55;

        const dx = nx - b.group.position.x;
        const dz = nz - b.group.position.z;
        if (dx * dx + dz * dz > 0.00001) {
          b.group.rotation.y = Math.atan2(dx, dz);
        }
        b.group.position.set(nx, ny, nz);

        const flap = Math.sin(elapsed * b.flapSpeed + b.phase) * 0.88;
        b.leftPivot.rotation.z = -flap;
        b.rightPivot.rotation.z = flap;
      }

      // Gently drift sun motes upward & sideways
      const arr = moteGeo.attributes.position.array;
      for (let i = 0; i < moteCount; i++) {
        arr[i * 3 + 1] += dt * (0.16 + (i % 5) * 0.03);
        arr[i * 3] += Math.sin(elapsed * 0.6 + motePhases[i]) * dt * 0.14;
        if (arr[i * 3 + 1] > 9.5) {
          arr[i * 3 + 1] = 0.6;
        }
      }
      moteGeo.attributes.position.needsUpdate = true;
    },
  };
}
