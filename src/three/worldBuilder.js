import * as THREE from 'three';
import { createWindGrassMaterial, createSoftGlowSpriteTexture, applyAntiTilingShader } from './shaders.js';

export const WORLD_RADIUS = 36;
export const WALK_BOUNDARY = 32.5;
export const GATE_POS = new THREE.Vector3(0, 0, -22.5);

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

function isNearPathOrGate(x, z, pad = 0) {
  if (Math.abs(x) < 4.0 + pad && z > -26 - pad && z < 23 + pad) return true;
  const dx = x - GATE_POS.x;
  const dz = z - (GATE_POS.z + 3.2);
  if (dx * dx + dz * dz < (9.6 + pad) ** 2) return true;
  if (x * x + (z - 15) * (z - 15) < (5.2 + pad) ** 2) return true;
  return false;
}

/**
 * 產生柔和接觸陰影 / 環境光遮蔽貼圖（強化地面接觸層次）
 */
function createContactShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  g.addColorStop(0, 'rgba(12, 28, 24, 0.58)');
  g.addColorStop(0.55, 'rgba(16, 36, 30, 0.24)');
  g.addColorStop(1, 'rgba(16, 36, 30, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 產生有倒角（Bevel）的六角柱幾何體，增加受光邊緣高光
 */
function createBeveledHexGeometry(radius, height, bevelSize = 0.08) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const x = Math.cos(a) * radius;
    const y = Math.sin(a) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.05, height - bevelSize * 2),
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize,
    bevelThickness: bevelSize,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, bevelSize, 0);
  return geo;
}

/**
 * 建立童話化學探索樂園 3D 大地圖
 * 融入 9 種精修原則：主體構圖、倒角受光面、主光暗部對比、接觸陰影層次、材質粗糙度分化、
 * 植被疏密聚落、統一冷暖色調、遠近層次局部光、小幅克制元素動態。
 */
export function buildFairytaleWorld(scene, textures) {
  const rand = mulberry32(20261212);
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const contactTex = createContactShadowTexture();
  const contactMat = new THREE.MeshBasicMaterial({
    map: contactTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.85,
  });
  const contactGeo = new THREE.PlaneGeometry(1, 1);

  function addContactShadow(x, z, scale) {
    const decal = new THREE.Mesh(contactGeo, contactMat);
    decal.rotation.x = -Math.PI / 2;
    decal.position.set(x, 0.025, z);
    decal.scale.setScalar(scale);
    worldGroup.add(decal);
  }

  // 1. 主探索草地（延伸至半徑 95 單位，確保外圍樹林穩穩立於地面不懸空）
  const meadowGeo = new THREE.CircleGeometry(95, 72);
  meadowGeo.rotateX(-Math.PI / 2);
  const meadowMat = applyAntiTilingShader(
    new THREE.MeshStandardMaterial({
      map: textures.grass.map,
      normalMap: textures.grass.normalMap,
      normalScale: new THREE.Vector2(0.42, 0.42),
      roughnessMap: textures.grass.roughnessMap,
      color: '#dff2d8',
      roughness: 0.94,
      metalness: 0.0,
    }),
    { tintStrength: 0.14, macroFreq: 0.18 }
  );
  const meadow = new THREE.Mesh(meadowGeo, meadowMat);
  meadow.receiveShadow = true;
  worldGroup.add(meadow);

  // 2. 遠方連綿尖峰山脈（抗重複採樣 + 山峰高度漸層消除尖端 UV 擠壓）
  const hillMatNear = applyAntiTilingShader(
    new THREE.MeshStandardMaterial({
      map: textures.hill.map,
      normalMap: textures.hill.normalMap,
      normalScale: new THREE.Vector2(0.5, 0.5),
      color: '#d4ebd0',
      roughness: 0.92,
      metalness: 0.02,
    }),
    { tintStrength: 0.16, macroFreq: 0.14, heightBlend: true, peakColor: '#dcefe6' }
  );
  const hillMatFar = applyAntiTilingShader(
    new THREE.MeshStandardMaterial({
      map: textures.hill.map,
      normalMap: textures.hill.normalMap,
      normalScale: new THREE.Vector2(0.4, 0.4),
      color: '#b7decb',
      roughness: 0.94,
      metalness: 0.0,
    }),
    { tintStrength: 0.12, macroFreq: 0.12, heightBlend: true, peakColor: '#d7ecf2' }
  );

  function createPeakedMountainGeo(radius, height, seedOffset) {
    const geo = new THREE.ConeGeometry(radius, height, 8, 4);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      // Keep peak tip centered & sharp, subtly roughen mid-slope ridges
      const hFrac = (vy + height * 0.5) / height;
      if (hFrac > 0.05 && hFrac < 0.92) {
        const ridge = Math.sin(vx * 0.45 + seedOffset) * Math.cos(vz * 0.45 - seedOffset) * (1 - hFrac) * 1.35;
        pos.setX(i, vx + ridge);
        pos.setZ(i, vz - ridge * 0.8);
      }
    }
    geo.computeVertexNormals();
    return geo;
  }

  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2 + (rand() - 0.5) * 0.12;
    const dist = 62 + rand() * 10;
    const radius = 11 + rand() * 5;
    const height = 13 + rand() * 8;
    const mountain = new THREE.Mesh(
      createPeakedMountainGeo(radius, height, i * 1.7),
      i % 2 === 0 ? hillMatNear : hillMatFar
    );
    mountain.position.set(Math.cos(angle) * dist, height * 0.46, Math.sin(angle) * dist);
    mountain.rotation.y = rand() * Math.PI;
    mountain.receiveShadow = true;
    worldGroup.add(mountain);
  }

  for (let i = 0; i < 20; i++) {
    const angle = (i / 20) * Math.PI * 2 + 0.16;
    const dist = 84 + rand() * 14;
    const radius = 15 + rand() * 7;
    const height = 22 + rand() * 12;
    const mountain = new THREE.Mesh(
      createPeakedMountainGeo(radius, height, i * 2.3 + 5),
      hillMatFar
    );
    mountain.position.set(Math.cos(angle) * dist, height * 0.46, Math.sin(angle) * dist);
    mountain.rotation.y = rand() * Math.PI;
    worldGroup.add(mountain);
  }

  // 3. 鵝卵石大道 + 大門圓形廣場 + 倒角六角苯環石板路緣
  const pathMat = applyAntiTilingShader(
    new THREE.MeshStandardMaterial({
      map: textures.cobble.map,
      normalMap: textures.cobble.normalMap,
      normalScale: new THREE.Vector2(0.62, 0.62),
      roughnessMap: textures.cobble.roughnessMap,
      roughness: 0.85,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
    { tintStrength: 0.08, macroFreq: 0.25 }
  );

  const pathLen = 40;
  const pathGeo = new THREE.PlaneGeometry(4.3, pathLen, 8, 28);
  pathGeo.rotateX(-Math.PI / 2);
  const posAttr = pathGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const z = posAttr.getZ(i);
    posAttr.setX(i, posAttr.getX(i) + Math.sin(z * 0.12) * 0.55);
  }
  pathGeo.computeVertexNormals();
  const pathMesh = new THREE.Mesh(pathGeo, pathMat);
  pathMesh.position.set(0, 0.03, -1.5);
  pathMesh.receiveShadow = true;
  worldGroup.add(pathMesh);

  const plazaMat = applyAntiTilingShader(
    new THREE.MeshStandardMaterial({
      map: textures.cobblePlaza.map,
      normalMap: textures.cobblePlaza.normalMap,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughnessMap: textures.cobblePlaza.roughnessMap,
      roughness: 0.84,
      metalness: 0.04,
    }),
    { tintStrength: 0.08, macroFreq: 0.3 }
  );
  const plazaGeo = new THREE.CylinderGeometry(8.8, 9.1, 0.14, 48);
  const plaza = new THREE.Mesh(plazaGeo, plazaMat);
  plaza.position.set(GATE_POS.x, 0.03, GATE_POS.z + 3.4);
  plaza.receiveShadow = true;
  worldGroup.add(plaza);

  // Beveled hexagonal limestone stepping curb tiles flanking the path (1 InstancedMesh draw call)
  const hexCurbGeo = createBeveledHexGeometry(0.42, 0.14, 0.045);
  const hexCurbMat = new THREE.MeshStandardMaterial({
    map: textures.limestone.map,
    normalMap: textures.limestone.normalMap,
    normalScale: new THREE.Vector2(0.7, 0.7),
    roughnessMap: textures.limestone.roughnessMap,
    roughness: 0.78,
    metalness: 0.04,
  });
  const hexCurbInst = new THREE.InstancedMesh(hexCurbGeo, hexCurbMat, 48);
  hexCurbInst.receiveShadow = true;
  const dummyObj = new THREE.Object3D();
  let curbIdx = 0;
  for (let i = 0; i < 24; i++) {
    const z = 16.5 - i * 1.48;
    const sway = Math.sin((z + 1.5) * 0.12) * 0.55;
    for (const side of [-1, 1]) {
      dummyObj.position.set(sway + side * 2.38, 0.01, z);
      dummyObj.rotation.set(0, (i % 2) * (Math.PI / 6), 0);
      dummyObj.scale.setScalar(1);
      dummyObj.updateMatrix();
      hexCurbInst.setMatrixAt(curbIdx++, dummyObj.matrix);
    }
  }
  hexCurbInst.instanceMatrix.needsUpdate = true;
  worldGroup.add(hexCurbInst);

  // 4. 化學元素莊園木石圍欄（InstancedMesh 合併，256 個物件縮減為 3 次繪製呼叫）
  const fenceWoodMat = new THREE.MeshStandardMaterial({
    map: textures.bark.map,
    normalMap: textures.bark.normalMap,
    roughnessMap: textures.bark.roughnessMap,
    color: '#d8b490',
    roughness: 0.88,
  });
  const fenceCapMat = new THREE.MeshStandardMaterial({
    map: textures.brass.map,
    normalMap: textures.brass.normalMap,
    roughnessMap: textures.brass.roughnessMap,
    roughness: 0.32,
    metalness: 0.78,
  });
  const fenceCount = 64;
  const fenceRadius = 34.4;
  const postGeo = new THREE.CylinderGeometry(0.16, 0.2, 1.55, 6);
  const capGeo = createBeveledHexGeometry(0.24, 0.16, 0.04);
  const railGeo = new THREE.BoxGeometry(0.11, 0.13, (2 * Math.PI * fenceRadius) / fenceCount + 0.12);

  const postInst = new THREE.InstancedMesh(postGeo, fenceWoodMat, fenceCount);
  postInst.castShadow = true;
  postInst.receiveShadow = true;
  const capInst = new THREE.InstancedMesh(capGeo, fenceCapMat, fenceCount);
  const railInst = new THREE.InstancedMesh(railGeo, fenceWoodMat, fenceCount * 2);

  for (let i = 0; i < fenceCount; i++) {
    const a1 = (i / fenceCount) * Math.PI * 2;
    const a2 = ((i + 1) / fenceCount) * Math.PI * 2;
    const x1 = Math.cos(a1) * fenceRadius;
    const z1 = Math.sin(a1) * fenceRadius;

    dummyObj.position.set(x1, 0.76, z1);
    dummyObj.rotation.set(0, 0, 0);
    dummyObj.updateMatrix();
    postInst.setMatrixAt(i, dummyObj.matrix);

    dummyObj.position.set(x1, 1.52, z1);
    dummyObj.updateMatrix();
    capInst.setMatrixAt(i, dummyObj.matrix);

    const mx = (x1 + Math.cos(a2) * fenceRadius) * 0.5;
    const mz = (z1 + Math.sin(a2) * fenceRadius) * 0.5;
    const angleBetween = Math.atan2(Math.cos(a2) * fenceRadius - x1, Math.sin(a2) * fenceRadius - z1);

    dummyObj.rotation.set(0, angleBetween, 0);
    dummyObj.position.set(mx, 0.55, mz);
    dummyObj.updateMatrix();
    railInst.setMatrixAt(i * 2, dummyObj.matrix);

    dummyObj.position.set(mx, 1.15, mz);
    dummyObj.updateMatrix();
    railInst.setMatrixAt(i * 2 + 1, dummyObj.matrix);
  }
  postInst.instanceMatrix.needsUpdate = true;
  capInst.instanceMatrix.needsUpdate = true;
  railInst.instanceMatrix.needsUpdate = true;
  worldGroup.add(postInst, capInst, railInst);

  // =====================================================================
  // 5. 化學主題核心地標：巨型實驗室燒瓶燈塔、波耳原子軌道碑、3D 分子模型雕塑
  // =====================================================================
  const pedestalStoneMat = new THREE.MeshStandardMaterial({
    map: textures.limestone.map,
    normalMap: textures.limestone.normalMap,
    normalScale: new THREE.Vector2(0.95, 0.95),
    roughnessMap: textures.limestone.roughnessMap,
    roughness: 0.82,
    metalness: 0.04,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    map: textures.brass.map,
    normalMap: textures.brass.normalMap,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughnessMap: textures.brass.roughnessMap,
    roughness: 0.25,
    metalness: 0.88,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: '#2c3e50',
    roughness: 0.34,
    metalness: 0.82,
  });
  const glowTex = createSoftGlowSpriteTexture();

  const glassMat = new THREE.MeshStandardMaterial({
    color: '#e6f7ff',
    roughness: 0.08,
    metalness: 0.15,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const baseHexGeo = createBeveledHexGeometry(1.45, 0.42, 0.07);
  const topHexGeo = createBeveledHexGeometry(1.18, 0.3, 0.06);

  const animatedChemProps = [];

  /**
   * 巨型發光錐形燒瓶紀念柱（高效率 MeshStandardMaterial + 地面光暈貼圖取代高耗能 PointLight）
   */
  function createLabFlaskMonument(x, z, liquidColor, glowColor) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    addContactShadow(x, z, 4.2);

    const base = new THREE.Mesh(baseHexGeo, pedestalStoneMat);
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);

    const midCol = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.08, 0.72, 6), pedestalStoneMat);
    midCol.position.y = 0.74;
    midCol.castShadow = true;
    midCol.receiveShadow = true;
    g.add(midCol);

    const cap = new THREE.Mesh(topHexGeo, pedestalStoneMat);
    cap.position.y = 1.08;
    cap.castShadow = true;
    cap.receiveShadow = true;
    g.add(cap);

    const brassCollar = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.05, 8, 24), brassMat);
    brassCollar.rotation.x = Math.PI / 2;
    brassCollar.position.y = 1.38;
    g.add(brassCollar);

    const liquidMat = new THREE.MeshStandardMaterial({
      map: textures.alchemyLiquid.map,
      normalMap: textures.alchemyLiquid.normalMap,
      normalScale: new THREE.Vector2(0.5, 0.5),
      roughnessMap: textures.alchemyLiquid.roughnessMap,
      color: liquidColor,
      emissive: glowColor,
      emissiveIntensity: 0.52,
      roughness: 0.18,
      metalness: 0.08,
    });
    const liquidMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.86, 1.05, 20), liquidMat);
    liquidMesh.position.y = 1.94;
    g.add(liquidMesh);

    const glassBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.94, 1.52, 20, 1, true), glassMat);
    glassBody.position.y = 2.16;
    g.add(glassBody);

    const glassNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.56, 16, 1, true), glassMat);
    glassNeck.position.y = 3.18;
    g.add(glassNeck);

    const glassRim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.04, 8, 20), glassMat);
    glassRim.rotation.x = Math.PI / 2;
    glassRim.position.y = 3.46;
    g.add(glassRim);

    // Lightweight additive ground light pool (zero per-pixel shader overhead)
    const groundPool = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 7.2),
      new THREE.MeshBasicMaterial({
        map: glowTex,
        color: glowColor,
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    groundPool.rotation.x = -Math.PI / 2;
    groundPool.position.y = 0.04;
    g.add(groundPool);

    const bubbles = [];
    const bubbleMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.72,
    });
    const bubbleGeo = new THREE.SphereGeometry(0.06, 6, 6);
    for (let i = 0; i < 5; i++) {
      const b = new THREE.Mesh(bubbleGeo, bubbleMat);
      g.add(b);
      bubbles.push({
        mesh: b,
        phase: (i / 5) * Math.PI * 2,
        r: 0.12 + (i % 3) * 0.14,
        angle: i * 1.1,
      });
    }

    worldGroup.add(g);
    animatedChemProps.push((t) => {
      for (const b of bubbles) {
        const cycle = ((t * 0.38 + b.phase) % 1.4) / 1.4;
        b.mesh.position.set(
          Math.cos(b.angle + t * 0.6) * b.r * (1 - cycle * 0.45),
          1.52 + cycle * 0.92,
          Math.sin(b.angle + t * 0.6) * b.r * (1 - cycle * 0.45)
        );
        b.mesh.scale.setScalar(0.6 + Math.sin(cycle * Math.PI) * 0.55);
      }
    });
  }

  // Shared CPK atom materials across all molecule monuments
  const bondMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.28, metalness: 0.72 });
  const atomMats = {
    O: new THREE.MeshStandardMaterial({ color: '#e63946', roughness: 0.2, metalness: 0.12 }),
    H: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.2, metalness: 0.08 }),
    C: new THREE.MeshStandardMaterial({ color: '#2b3a4a', roughness: 0.24, metalness: 0.18 }),
    N: new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.2, metalness: 0.12 }),
    S: new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.2, metalness: 0.12 }),
  };

  /**
   * 巨型 3D 分子結構雕塑（H2O 水分子 / C6H6 苯環 / CH4 甲烷 / CO2 二氧化碳）
   */
  function createMoleculeMonument(x, z, type) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    addContactShadow(x, z, 3.8);

    const base = new THREE.Mesh(baseHexGeo, pedestalStoneMat);
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.92, 1.0, 6), pedestalStoneMat);
    col.position.y = 0.82;
    col.castShadow = true;
    col.receiveShadow = true;
    g.add(col);

    const molPivot = new THREE.Group();
    molPivot.position.y = 2.65;
    g.add(molPivot);

    function addAtom(el, pos, r) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 16), atomMats[el]);
      m.position.copy(pos);
      m.castShadow = true;
      molPivot.add(m);
    }

    function addBond(p1, p2, radius = 0.085) {
      const dir = new THREE.Vector3().subVectors(p2, p1);
      const len = dir.length();
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 10), bondMat);
      cyl.position.copy(p1).addScaledVector(dir, 0.5);
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      cyl.castShadow = true;
      molPivot.add(cyl);
    }

    if (type === 'H2O') {
      const oPos = new THREE.Vector3(0, 0.25, 0);
      const h1 = new THREE.Vector3(-0.78, -0.35, 0);
      const h2 = new THREE.Vector3(0.78, -0.35, 0);
      addAtom('O', oPos, 0.52);
      addAtom('H', h1, 0.34);
      addAtom('H', h2, 0.34);
      addBond(oPos, h1);
      addBond(oPos, h2);
    } else if (type === 'BENZENE') {
      const carbons = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const cPos = new THREE.Vector3(Math.cos(a) * 0.82, Math.sin(a) * 0.82, 0);
        const hPos = new THREE.Vector3(Math.cos(a) * 1.42, Math.sin(a) * 1.42, 0);
        carbons.push(cPos);
        addAtom('C', cPos, 0.32);
        addAtom('H', hPos, 0.2);
        addBond(cPos, hPos, 0.06);
      }
      for (let i = 0; i < 6; i++) {
        addBond(carbons[i], carbons[(i + 1) % 6], 0.085);
      }
      // Aromatic delocalized ring inside benzene
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.055, 8, 28), brassMat);
      molPivot.add(ring);
    } else if (type === 'CH4') {
      const cPos = new THREE.Vector3(0, 0, 0);
      addAtom('C', cPos, 0.46);
      const dirs = [
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(0.94, -0.33, 0),
        new THREE.Vector3(-0.47, -0.33, 0.81),
        new THREE.Vector3(-0.47, -0.33, -0.81),
      ];
      for (const d of dirs) {
        const hp = d.clone().multiplyScalar(0.95);
        addAtom('H', hp, 0.3);
        addBond(cPos, hp);
      }
    } else {
      // CO2 linear double-bonded molecule
      const cPos = new THREE.Vector3(0, 0, 0);
      const o1 = new THREE.Vector3(-1.05, 0, 0);
      const o2 = new THREE.Vector3(1.05, 0, 0);
      addAtom('C', cPos, 0.44);
      addAtom('O', o1, 0.42);
      addAtom('O', o2, 0.42);
      addBond(new THREE.Vector3(-1.05, 0.1, 0), new THREE.Vector3(1.05, 0.1, 0), 0.065);
      addBond(new THREE.Vector3(-1.05, -0.1, 0), new THREE.Vector3(1.05, -0.1, 0), 0.065);
    }

    worldGroup.add(g);
    const phase = rand() * Math.PI * 2;
    animatedChemProps.push((t) => {
      // Restrained gentle levitation & slow orbital turn
      molPivot.position.y = 2.65 + Math.sin(t * 1.15 + phase) * 0.11;
      molPivot.rotation.y = t * 0.34 + phase;
    });
  }

  /**
   * 巨型波耳原子軌道雕塑（雙環電子軌道 + 金屬質子核心）
   */
  function createBohrAtomMonument(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    addContactShadow(x, z, 3.6);

    const base = new THREE.Mesh(baseHexGeo, pedestalStoneMat);
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);

    const center = new THREE.Group();
    center.position.y = 2.5;
    g.add(center);

    const nucleus = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.42, 1),
      new THREE.MeshPhysicalMaterial({
        color: '#fbbf24',
        emissive: '#d97706',
        emissiveIntensity: 0.45,
        roughness: 0.18,
        metalness: 0.75,
        clearcoat: 1.0,
      })
    );
    nucleus.castShadow = true;
    center.add(nucleus);

    const orbitMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.2, metalness: 0.85 });
    const electronMat = new THREE.MeshBasicMaterial({ color: '#7dd3fc' });

    const orbits = [];
    const tilts = [
      [0.45, 0.25, 0],
      [-0.45, 0.3, 1.05],
      [0.15, -0.5, -1.05],
    ];
    for (let i = 0; i < tilts.length; i++) {
      const orbitGroup = new THREE.Group();
      orbitGroup.rotation.set(tilts[i][0], tilts[i][1], tilts[i][2]);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.032, 8, 36), orbitMat);
      orbitGroup.add(ring);

      const electron = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), electronMat);
      orbitGroup.add(electron);
      center.add(orbitGroup);
      orbits.push({ electron, speed: 1.15 + i * 0.28, phase: i * 2.1 });
    }

    worldGroup.add(g);
    animatedChemProps.push((t) => {
      for (const o of orbits) {
        const a = t * o.speed + o.phase;
        o.electron.position.set(Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0);
      }
    });
  }

  // Place framing Flask Lanterns flanking the avenue & plaza (構圖突出主體)
  createLabFlaskMonument(-5.6, 5.5, '#14b8a6', '#2dd4bf');
  createLabFlaskMonument(5.6, 5.5, '#f59e0b', '#fbbf24');
  createLabFlaskMonument(-7.4, -13.5, '#0ea5e9', '#38bdf8');
  createLabFlaskMonument(7.4, -13.5, '#14b8a6', '#34f5c5');

  // Place Molecular & Atomic Monuments in the 4 exploration quadrants
  createMoleculeMonument(-18.5, 11.5, 'H2O');
  createMoleculeMonument(19.5, 11.0, 'BENZENE');
  createMoleculeMonument(-20.0, -11.0, 'CH4');
  createMoleculeMonument(20.5, -10.5, 'CO2');
  createBohrAtomMonument(-13.5, -19.5);
  createBohrAtomMonument(13.5, -19.5);

  // =====================================================================
  // 6. 倒角六角晶體群（共享 4 組晶體材質＋接觸陰影）
  // =====================================================================
  const crystalThemes = [
    { color: '#38bdf8', emissive: '#0284c7' },
    { color: '#a855f7', emissive: '#7e22ce' },
    { color: '#2dd4bf', emissive: '#0f766e' },
    { color: '#fbbf24', emissive: '#b45309' },
  ];
  const crystalMats = crystalThemes.map(
    (theme) =>
      new THREE.MeshStandardMaterial({
        map: textures.crystal.map,
        normalMap: textures.crystal.normalMap,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughnessMap: textures.crystal.roughnessMap,
        color: theme.color,
        emissive: theme.emissive,
        emissiveIntensity: 0.24,
        roughness: 0.18,
        metalness: 0.18,
      })
  );
  const hexPrismGeo = createBeveledHexGeometry(0.36, 1.35, 0.06);

  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2 + 0.25;
    const dist = 14 + (i % 3) * 6.5;
    const cx = Math.cos(angle) * dist;
    const cz = Math.sin(angle) * dist;
    if (isNearPathOrGate(cx, cz, 2.2)) continue;

    const cMat = crystalMats[i % crystalMats.length];
    const cluster = new THREE.Group();
    cluster.position.set(cx, 0, cz);
    addContactShadow(cx, cz, 2.6);

    const shardCount = 3 + (i % 3);
    for (let s = 0; s < shardCount; s++) {
      const shard = new THREE.Mesh(hexPrismGeo, cMat);
      const hScale = 0.55 + ((s + i) % 3) * 0.35;
      shard.scale.set(0.65 + (s % 2) * 0.25, hScale, 0.65 + (s % 2) * 0.25);
      shard.position.set((s - 1) * 0.28, 0, ((s % 2) - 0.5) * 0.28);
      shard.rotation.set((rand() - 0.5) * 0.35, rand() * Math.PI, (rand() - 0.5) * 0.35);
      shard.receiveShadow = true;
      cluster.add(shard);
    }
    worldGroup.add(cluster);
  }

  // =====================================================================
  // 7. 植被統一風格排布疏密（外圍森林聚落＋灌木群，保留中央清爽草地視線）
  // =====================================================================
  const trunkMat = new THREE.MeshStandardMaterial({
    map: textures.bark.map,
    normalMap: textures.bark.normalMap,
    normalScale: new THREE.Vector2(1.0, 1.0),
    roughness: 0.9,
  });
  const oakLeafMat1 = new THREE.MeshStandardMaterial({
    map: textures.foliage.map,
    normalMap: textures.foliage.normalMap,
    color: '#6ec460',
    roughness: 0.82,
  });
  const oakLeafMat2 = new THREE.MeshStandardMaterial({
    map: textures.foliage.map,
    normalMap: textures.foliage.normalMap,
    color: '#4ea854',
    roughness: 0.84,
  });
  const pineLeafMat = new THREE.MeshStandardMaterial({
    map: textures.foliage.map,
    normalMap: textures.foliage.normalMap,
    color: '#348358',
    roughness: 0.84,
  });

  function createPineTree(scale) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 2.2, 7), trunkMat);
    trunk.position.y = 1.1;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    g.add(trunk);

    const tiers = [
      { r: 2.05, h: 2.5, y: 2.7 },
      { r: 1.6, h: 2.2, y: 4.25 },
      { r: 1.1, h: 1.8, y: 5.6 },
    ];
    for (const t of tiers) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 8), pineLeafMat);
      cone.position.y = t.y;
      cone.castShadow = true;
      g.add(cone);
    }
    g.scale.setScalar(scale);
    return g;
  }

  function createOakTree(scale) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.54, 2.8, 7), trunkMat);
    trunk.position.y = 1.4;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    g.add(trunk);

    const puffs = [
      { x: 0, y: 3.9, z: 0, r: 2.0, mat: oakLeafMat1 },
      { x: 1.2, y: 3.3, z: 0.6, r: 1.4, mat: oakLeafMat2 },
      { x: -1.1, y: 3.4, z: -0.5, r: 1.45, mat: oakLeafMat2 },
      { x: 0.4, y: 4.85, z: -0.5, r: 1.3, mat: oakLeafMat1 },
    ];
    for (const p of puffs) {
      const sphere = new THREE.Mesh(new THREE.DodecahedronGeometry(p.r, 1), p.mat);
      sphere.position.set(p.x, p.y, p.z);
      sphere.scale.set(1.06, 0.88, 1.04);
      sphere.castShadow = true;
      g.add(sphere);
    }
    g.scale.setScalar(scale);
    return g;
  }

  const treeCount = 52;
  for (let i = 0; i < treeCount; i++) {
    const angle = (i / treeCount) * Math.PI * 2 + (rand() - 0.5) * 0.08;
    const isInner = i % 6 === 0;
    const dist = isInner ? 28.0 + rand() * 3.8 : 36.5 + rand() * 6.8;
    const tx = Math.cos(angle) * dist;
    const tz = Math.sin(angle) * dist;

    if (isInner && isNearPathOrGate(tx, tz, 4.5)) continue;
    if (Math.abs(tx) < 9 && tz < -24 && tz > -44) continue;

    const scale = 0.84 + rand() * 0.62;
    const tree = i % 2 === 0 ? createOakTree(scale) : createPineTree(scale);
    tree.position.set(tx, 0, tz);
    tree.rotation.y = rand() * Math.PI * 2;
    worldGroup.add(tree);
    if (isInner) addContactShadow(tx, tz, 3.2 * scale);
  }

  // 8. InstancedMesh 立體微風草叢（精簡高效 560 叢）
  const { material: windGrassMat, uniforms: grassUniforms } = createWindGrassMaterial();
  const bladePositions = [];
  const bladeNormals = [];
  const bladeAngles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
  for (const ang of bladeAngles) {
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    const hw = 0.1;
    const h = 0.48;
    const lean = 0.12;
    bladePositions.push(-hw * c, 0, -hw * s, hw * c, 0, hw * s, lean * s, h, -lean * c);
    bladeNormals.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
  }
  const grassTuftGeo = new THREE.BufferGeometry();
  grassTuftGeo.setAttribute('position', new THREE.Float32BufferAttribute(bladePositions, 3));
  grassTuftGeo.setAttribute('normal', new THREE.Float32BufferAttribute(bladeNormals, 3));
  grassTuftGeo.computeVertexNormals();

  const maxGrassCount = 560;
  const grassMesh = new THREE.InstancedMesh(grassTuftGeo, windGrassMat, maxGrassCount);
  grassMesh.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const grassColor = new THREE.Color();
  const grassPalette = ['#5ca853', '#6ab85c', '#4e994b', '#76bf63', '#569f52'];
  let placedGrass = 0;
  let attempts = 0;
  while (placedGrass < maxGrassCount && attempts < 2800) {
    attempts++;
    const r = 7.5 + Math.pow(rand(), 0.72) * 26.0;
    const theta = rand() * Math.PI * 2;
    const gx = Math.cos(theta) * r;
    const gz = Math.sin(theta) * r;
    if (isNearPathOrGate(gx, gz, 0.2)) continue;

    dummy.position.set(gx, 0, gz);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    const sc = 0.65 + rand() * 0.85;
    dummy.scale.set(sc, sc * (0.8 + rand() * 0.4), sc);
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

  // 9. 五瓣花叢（140 朵簇生分布於草叢旁）
  const flowerCount = 140;
  const petalShape = new THREE.Shape();
  for (let p = 0; p < 5; p++) {
    const a0 = (p / 5) * Math.PI * 2;
    const a1 = ((p + 0.5) / 5) * Math.PI * 2;
    const a2 = ((p + 1) / 5) * Math.PI * 2;
    if (p === 0) petalShape.moveTo(Math.cos(a0) * 0.08, Math.sin(a0) * 0.08);
    petalShape.quadraticCurveTo(Math.cos(a1) * 0.3, Math.sin(a1) * 0.3, Math.cos(a2) * 0.08, Math.sin(a2) * 0.08);
  }
  const flowerPetalGeo = new THREE.ShapeGeometry(petalShape, 4);
  flowerPetalGeo.rotateX(-Math.PI / 2);
  const flowerMat = new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0.02, side: THREE.DoubleSide });
  const flowerMesh = new THREE.InstancedMesh(flowerPetalGeo, flowerMat, flowerCount);

  const flowerCenterGeo = new THREE.SphereGeometry(0.06, 6, 6);
  const flowerCenterMat = new THREE.MeshStandardMaterial({
    color: '#ffd43b',
    emissive: '#d97706',
    emissiveIntensity: 0.14,
    roughness: 0.5,
  });
  const flowerCenterMesh = new THREE.InstancedMesh(flowerCenterGeo, flowerCenterMat, flowerCount);

  const flowerColors = ['#f9a8d4', '#fde68a', '#ffffff', '#bae6fd', '#ddd6fe'];
  let placedFlowers = 0;
  attempts = 0;
  while (placedFlowers < flowerCount && attempts < 900) {
    attempts++;
    const r = 8.0 + rand() * 24.5;
    const theta = rand() * Math.PI * 2;
    const fx = Math.cos(theta) * r;
    const fz = Math.sin(theta) * r;
    if (isNearPathOrGate(fx, fz, 0.4)) continue;

    const fy = 0.16 + rand() * 0.1;
    const sc = 0.68 + rand() * 0.55;
    dummy.position.set(fx, fy, fz);
    dummy.rotation.set((rand() - 0.5) * 0.2, rand() * Math.PI * 2, (rand() - 0.5) * 0.2);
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

  // 10. 飄浮發光電子／化學微粒（110 顆輕量微粒）
  const moteCount = 110;
  const motePositions = new Float32Array(moteCount * 3);
  const motePhases = new Float32Array(moteCount);
  for (let i = 0; i < moteCount; i++) {
    const r = Math.sqrt(rand()) * 30;
    const a = rand() * Math.PI * 2;
    motePositions[i * 3] = Math.cos(a) * r;
    motePositions[i * 3 + 1] = 0.9 + rand() * 8.0;
    motePositions[i * 3 + 2] = Math.sin(a) * r;
    motePhases[i] = rand() * Math.PI * 2;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const moteMat = new THREE.PointsMaterial({
    map: glowTex,
    color: '#ccf7fe',
    size: 0.34,
    transparent: true,
    opacity: 0.68,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const chemMotes = new THREE.Points(moteGeo, moteMat);
  worldGroup.add(chemMotes);

  return {
    worldGroup,
    glowTex,
    setGrassDensity(ultra) {
      grassMesh.count = ultra ? placedGrass : Math.floor(placedGrass * 0.55);
    },
    update(elapsed, dt) {
      grassUniforms.uTime.value = elapsed;

      for (const fn of animatedChemProps) {
        fn(elapsed);
      }

      const arr = moteGeo.attributes.position.array;
      for (let i = 0; i < moteCount; i++) {
        arr[i * 3 + 1] += dt * (0.12 + (i % 5) * 0.02);
        arr[i * 3] += Math.sin(elapsed * 0.5 + motePhases[i]) * dt * 0.1;
        if (arr[i * 3 + 1] > 9.0) {
          arr[i * 3 + 1] = 0.7;
        }
      }
      moteGeo.attributes.position.needsUpdate = true;
    },
  };
}
