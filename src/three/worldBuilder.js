import * as THREE from 'three';
import { createSoftGlowSpriteTexture } from './shaders.js';
import { createAncientCityPbrPack } from './ancientPbrTextures.js';

export const WORLD_RADIUS = 64;
export const WALK_BOUNDARY = 58.5;
export const GATE_POS = new THREE.Vector3(0, 0, -36.0);
export const PLAYER_SPAWN_Z = 24.0;

// Grand Bluestone Avenue dimensions (24m wide roadway + deep gutters + 3-tier stone steps)
const AVENUE_HALF_WIDTH = 12.0;
const AVENUE_WALK_HALF_X = 14.4;

export const WORLD_LANDMARKS = [
  { id: 'gate', name: '古道密碼聖門', x: 0, z: -36.0, radius: 4.8, color: '#fbbf24', shape: 'rect' },
  { id: 'central_avenue', name: '青石板中央古道', x: 0, z: -6.0, radius: 10.0, color: '#d99a5b', shape: 'ring', walkable: true },
  { id: 'west_hall_n', name: '西側古老木石長屋', x: -19.5, z: -18.0, radius: 5.5, color: '#a89682', shape: 'rect' },
  { id: 'east_hall_n', name: '東側古老木石長屋', x: 19.5, z: -18.0, radius: 5.5, color: '#a89682', shape: 'rect' },
  { id: 'west_hall_s', name: '西側古院石牆', x: -19.5, z: 12.0, radius: 5.5, color: '#8f8478', shape: 'rect' },
  { id: 'east_hall_s', name: '東側古院石牆', x: 19.5, z: 12.0, radius: 5.5, color: '#8f8478', shape: 'rect' },
];

export const WORLD_COLLIDERS = [
  // Clue Pedestal & Wooden Signpost near Gate (GATE_POS.z + 5.4 = -30.6)
  { x: 5.8, z: -30.6, r: 1.85 },
  { x: 2.9, z: -30.2, r: 1.0 },
];

/**
 * 圓形滑動碰撞 + 超寬闊古老石板大道兩側建築邊界約束
 */
export function resolveWorldCollision(nextX, nextZ, playerRadius = 0.85) {
  let x = nextX;
  let z = nextZ;

  for (let pass = 0; pass < 2; pass++) {
    for (const c of WORLD_COLLIDERS) {
      const dx = x - c.x;
      const dz = z - c.z;
      const minDist = c.r + playerRadius;
      const distSq = dx * dx + dz * dz;
      if (distSq < minDist * minDist) {
        const dist = Math.sqrt(distSq);
        if (dist > 1e-5) {
          const push = minDist / dist;
          x = c.x + dx * push;
          z = c.z + dz * push;
        } else {
          z = c.z + minDist;
        }
      }
    }

    const maxX = AVENUE_WALK_HALF_X - playerRadius;
    if (x < -maxX) x = -maxX;
    if (x > maxX) x = maxX;
    if (z < -40.5) z = -40.5;
    if (z > 42.0) z = 42.0;
  }

  return { x, z };
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 建立超寫實電影級黃昏主城：極端寬闊的古老青石板大道 + 兩側密集風化木石建築 + 深溝厚重石階
 */
export function buildFairytaleWorld(scene) {
  const rand = mulberry32(20261218);
  const randRange = (min, max) => min + rand() * (max - min);
  const randPick = (arr) => arr[Math.floor(rand() * arr.length)];

  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const glowTex = createSoftGlowSpriteTexture();
  const pbr = createAncientCityPbrPack(8);

  // =========================================================================
  // 1. ULTRA-REALISTIC PBR MATERIALS (HIGH-RELIEF SOBEL NORMAL + ROUGHNESS)
  // =========================================================================
  const roadMat = new THREE.MeshStandardMaterial({
    map: pbr.bluestone.map,
    normalMap: pbr.bluestone.normalMap,
    normalScale: new THREE.Vector2(1.55, 1.55),
    roughnessMap: pbr.bluestone.roughnessMap,
    roughness: 1.0,
    metalness: 0.04,
    envMapIntensity: 0.85,
  });

  const stepStoneMat = new THREE.MeshStandardMaterial({
    map: pbr.bluestone.map,
    normalMap: pbr.bluestone.normalMap,
    normalScale: new THREE.Vector2(1.3, 1.3),
    roughnessMap: pbr.bluestone.roughnessMap,
    roughness: 0.95,
    metalness: 0.03,
    color: 0xb6b2aa,
  });

  const stoneWallMats = [pbr.stoneWallA, pbr.stoneWallB, pbr.stoneWallC].map(
    (t) =>
      new THREE.MeshStandardMaterial({
        map: t.map,
        normalMap: t.normalMap,
        normalScale: new THREE.Vector2(1.4, 1.4),
        roughnessMap: t.roughnessMap,
        roughness: 1.0,
        metalness: 0.02,
      })
  );

  const timberMats = [pbr.timberA, pbr.timberB].map(
    (t) =>
      new THREE.MeshStandardMaterial({
        map: t.map,
        normalMap: t.normalMap,
        normalScale: new THREE.Vector2(1.35, 1.35),
        roughnessMap: t.roughnessMap,
        roughness: 1.0,
        metalness: 0.02,
      })
  );

  const darkBeamMat = new THREE.MeshStandardMaterial({
    map: pbr.timberA.map,
    normalMap: pbr.timberA.normalMap,
    normalScale: new THREE.Vector2(1.15, 1.15),
    color: 0x6a5c52,
    roughness: 0.92,
    metalness: 0.02,
  });

  const roofMat = new THREE.MeshStandardMaterial({
    map: pbr.roof.map,
    normalMap: pbr.roof.normalMap,
    normalScale: new THREE.Vector2(1.45, 1.45),
    roughnessMap: pbr.roof.roughnessMap,
    roughness: 1.0,
    metalness: 0.05,
  });

  const winDarkMat = new THREE.MeshStandardMaterial({
    map: pbr.winDark,
    roughness: 0.68,
    metalness: 0.04,
  });

  const winWarmMat = new THREE.MeshStandardMaterial({
    map: pbr.winWarm,
    emissive: new THREE.Color(0xe68b38),
    emissiveIntensity: 0.9,
    roughness: 0.55,
    metalness: 0.02,
  });

  // =========================================================================
  // 2. MONUMENTAL 24m-WIDE ANCIENT BLUESTONE GRAND AVENUE (164m LONG)
  // =========================================================================
  const roadWidth = AVENUE_HALF_WIDTH * 2;
  const roadLength = 164.0;
  const roadCenterZ = -26.0;

  const roadMesh = new THREE.Mesh(new THREE.PlaneGeometry(roadWidth, roadLength, 1, 1), roadMat);
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.position.set(0, 0, roadCenterZ);
  roadMesh.receiveShadow = true;
  worldGroup.add(roadMesh);

  // Outer earth/stone apron beneath side buildings so no void ever appears
  const outerGroundMat = new THREE.MeshStandardMaterial({
    color: 0x262422,
    roughness: 0.96,
    metalness: 0.0,
  });
  const outerGround = new THREE.Mesh(new THREE.PlaneGeometry(240, 260), outerGroundMat);
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.set(0, -0.22, roadCenterZ);
  outerGround.receiveShadow = true;
  worldGroup.add(outerGround);

  // =========================================================================
  // 3. DEEP STONE DRAINAGE GUTTERS & 3-TIER HEAVY SOLID STONE STEPS
  // =========================================================================
  {
    const segLen = 3.2;
    const countPerSide = 50;
    const dummy = new THREE.Object3D();

    const gutterGeo = new THREE.BoxGeometry(0.76, 0.14, segLen - 0.04);
    const step1Geo = new THREE.BoxGeometry(0.72, 0.24, segLen - 0.03);
    const step2Geo = new THREE.BoxGeometry(0.72, 0.46, segLen - 0.03);
    const step3Geo = new THREE.BoxGeometry(1.65, 0.68, segLen - 0.03);

    const gutterInst = new THREE.InstancedMesh(gutterGeo, stepStoneMat, countPerSide * 2);
    const step1Inst = new THREE.InstancedMesh(step1Geo, stepStoneMat, countPerSide * 2);
    const step2Inst = new THREE.InstancedMesh(step2Geo, stepStoneMat, countPerSide * 2);
    const step3Inst = new THREE.InstancedMesh(step3Geo, stepStoneMat, countPerSide * 2);

    gutterInst.receiveShadow = true;
    [step1Inst, step2Inst, step3Inst].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
    });

    let idx = 0;
    for (const side of [-1, 1]) {
      for (let i = 0; i < countPerSide; i++) {
        const z = 54.0 - i * segLen;
        const jitterY = (rand() - 0.5) * 0.025;

        // Deep drainage gutter trough outside the bluestone roadway
        dummy.position.set(side * (AVENUE_HALF_WIDTH + 0.42), -0.15 + jitterY, z);
        dummy.rotation.set(0, 0, (rand() - 0.5) * 0.014);
        dummy.updateMatrix();
        gutterInst.setMatrixAt(idx, dummy.matrix);

        // Tier 1 heavy stone step
        dummy.position.set(side * (AVENUE_HALF_WIDTH + 1.12), 0.12 + jitterY, z);
        dummy.updateMatrix();
        step1Inst.setMatrixAt(idx, dummy.matrix);

        // Tier 2 heavy stone step
        dummy.position.set(side * (AVENUE_HALF_WIDTH + 1.82), 0.23 + jitterY, z);
        dummy.updateMatrix();
        step2Inst.setMatrixAt(idx, dummy.matrix);

        // Tier 3 wide stone plinth apron along building facades
        dummy.position.set(side * (AVENUE_HALF_WIDTH + 2.95), 0.34 + jitterY, z);
        dummy.updateMatrix();
        step3Inst.setMatrixAt(idx, dummy.matrix);

        idx++;
      }
    }
    worldGroup.add(gutterInst, step1Inst, step2Inst, step3Inst);
  }

  // =========================================================================
  // 4. DENSE, MONUMENTAL ANCIENT WOOD-AND-STONE HYBRID BUILDINGS (BOTH SIDES)
  // =========================================================================
  function buildAncientBuilding(side, zPos, bayLen) {
    const g = new THREE.Group();
    const depth = randRange(8.5, 10.5);
    const h1 = randRange(3.8, 4.5);
    const hasSecondFloor = rand() < 0.82;
    const h2 = hasSecondFloor ? randRange(2.8, 3.6) : 0;
    const totalH = h1 + h2;
    const plinthH = 0.68;
    const facadeX = side * (AVENUE_HALF_WIDTH + 3.72);

    g.position.set(facadeX + side * (depth * 0.5), plinthH, zPos);

    const stoneMat = randPick(stoneWallMats);
    const woodMat = randPick(timberMats);
    const faceLocalX = -side * (depth * 0.5);

    // 22% chance: weathered stone/plaster courtyard wall with clay-tiled coping + inner timber house
    if (rand() < 0.22) {
      const wallH = randRange(3.4, 4.1);
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.82, wallH, bayLen), stoneMat);
      wall.position.set(faceLocalX + side * 0.41, wallH * 0.5, 0);
      wall.castShadow = true;
      wall.receiveShadow = true;
      g.add(wall);

      const coping = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.24, bayLen + 0.14), roofMat);
      coping.position.set(faceLocalX + side * 0.41, wallH + 0.14, 0);
      coping.rotation.z = side * 0.24;
      coping.castShadow = true;
      g.add(coping);

      const innerH = randRange(6.2, 7.6);
      const inner = new THREE.Mesh(new THREE.BoxGeometry(depth - 1.8, innerH, bayLen * 0.94), woodMat);
      inner.position.set(side * 0.9, innerH * 0.5, 0);
      inner.castShadow = true;
      g.add(inner);

      const roofH = 2.25;
      const roofW = depth - 0.4;
      const shape = new THREE.Shape();
      shape.moveTo(-roofW * 0.5, 0);
      shape.lineTo(0, roofH);
      shape.lineTo(roofW * 0.5, 0);
      shape.closePath();
      const rGeo = new THREE.ExtrudeGeometry(shape, { depth: bayLen + 0.45, bevelEnabled: false });
      rGeo.translate(0, 0, -(bayLen + 0.45) * 0.5);
      const roof = new THREE.Mesh(rGeo, roofMat);
      roof.position.set(side * 0.9, innerH - 0.06, 0);
      roof.castShadow = true;
      g.add(roof);

      const door = new THREE.Mesh(new THREE.BoxGeometry(0.26, 2.6, 1.65), darkBeamMat);
      door.position.set(faceLocalX - side * 0.02, 1.3, randRange(-1.6, 1.6));
      g.add(door);

      worldGroup.add(g);
      return;
    }

    // 1F Heavy stone/timber structure
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(depth, h1, bayLen), rand() < 0.52 ? woodMat : stoneMat);
    b1.position.y = h1 * 0.5;
    b1.castShadow = true;
    b1.receiveShadow = true;
    g.add(b1);

    // Massive exposed raw timber pillars & horizontal lintels
    const colCount = Math.max(3, Math.round(bayLen / 2.8));
    for (let c = 0; c <= colCount; c++) {
      const cz = -bayLen * 0.5 + (c / colCount) * bayLen;
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.3, totalH, 0.3), darkBeamMat);
      pillar.position.set(faceLocalX - side * 0.04, totalH * 0.5, cz);
      pillar.castShadow = true;
      g.add(pillar);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, bayLen + 0.12), darkBeamMat);
    lintel.position.set(faceLocalX - side * 0.07, h1 - 0.16, 0);
    g.add(lintel);

    // 2F weathered timber / peeling plaster upper story
    if (hasSecondFloor) {
      const b2 = new THREE.Mesh(
        new THREE.BoxGeometry(depth * 0.96, h2, bayLen * 0.99),
        rand() < 0.65 ? woodMat : stoneMat
      );
      b2.position.set(side * (depth * 0.02), h1 + h2 * 0.5, 0);
      b2.castShadow = true;
      b2.receiveShadow = true;
      g.add(b2);
    }

    // Thick overhanging 1F clay-tiled wooden eave
    const eaveDepth = 1.4;
    const eave = new THREE.Mesh(new THREE.BoxGeometry(eaveDepth, 0.2, bayLen + 0.24), roofMat);
    eave.position.set(faceLocalX - side * (eaveDepth * 0.46), h1 - 0.08, 0);
    eave.rotation.z = side * 0.28;
    eave.castShadow = true;
    g.add(eave);

    // Thick gabled clay tile roof (青瓦) with heavy wooden ridge beam
    const roofOverX = 1.3;
    const roofH = randRange(2.0, 2.75);
    const roofW = depth + roofOverX * 2;
    const roofShape = new THREE.Shape();
    roofShape.moveTo(-roofW * 0.5, 0);
    roofShape.lineTo(0, roofH);
    roofShape.lineTo(roofW * 0.5, 0);
    roofShape.closePath();
    const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: bayLen + 0.6, bevelEnabled: false });
    roofGeo.translate(0, 0, -(bayLen + 0.6) * 0.5);
    const roofMesh = new THREE.Mesh(roofGeo, roofMat);
    roofMesh.position.y = totalH - 0.08;
    roofMesh.castShadow = true;
    roofMesh.receiveShadow = true;
    g.add(roofMesh);

    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, bayLen + 0.7), darkBeamMat);
    ridge.position.y = totalH + roofH + 0.05;
    g.add(ridge);

    // Heavy raw timber doors
    const doorCount = Math.max(1, Math.floor(bayLen / 4.4));
    for (let d = 0; d < doorCount; d++) {
      const dz = -bayLen * 0.28 + d * 3.6;
      const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.75, 1.95), darkBeamMat);
      doorFrame.position.set(faceLocalX - side * 0.04, 1.38, dz);
      g.add(doorFrame);

      const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.55, 1.72), woodMat);
      doorPanel.position.set(faceLocalX - side * 0.13, 1.3, dz);
      g.add(doorPanel);
    }

    // 2F heavy raw timber windows (mostly somber dark, rare warm interior glow)
    if (hasSecondFloor) {
      const winCount = Math.max(2, Math.floor(bayLen / 3.2));
      for (let w = 0; w < winCount; w++) {
        const wz = -bayLen * 0.34 + (w / Math.max(1, winCount - 1)) * (bayLen * 0.68);
        const isLit = rand() < 0.16;
        const wFrame = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.56, 1.6), darkBeamMat);
        wFrame.position.set(faceLocalX - side * 0.02, h1 + h2 * 0.48, wz);
        g.add(wFrame);

        const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.34), isLit ? winWarmMat : winDarkMat);
        pane.position.set(faceLocalX - side * 0.145, h1 + h2 * 0.48, wz);
        pane.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        g.add(pane);
      }
    }

    worldGroup.add(g);
  }

  for (const side of [-1, 1]) {
    let z = 54.0;
    while (z > -104.0) {
      const bayLen = randRange(8.2, 11.6);
      buildAncientBuilding(side, z - bayLen * 0.5, bayLen - 0.08);
      z -= bayLen;
    }
  }

  // =========================================================================
  // 5. INSTANCED 3D GRASS TUFTS IN BLUESTONE CREVICES & WALL BASES
  // =========================================================================
  const totalTufts = 420;
  const tuftGeo = new THREE.ConeGeometry(0.095, 0.26, 5);
  tuftGeo.translate(0, 0.13, 0);
  const tuftMat = new THREE.MeshStandardMaterial({
    color: 0x484c2e,
    roughness: 0.94,
    metalness: 0.0,
  });
  const grassMesh = new THREE.InstancedMesh(tuftGeo, tuftMat, totalTufts);
  {
    const dummy = new THREE.Object3D();
    for (let i = 0; i < totalTufts; i++) {
      const zone = rand();
      let tx;
      let ty;
      let tz;
      if (zone < 0.45) {
        const side = rand() < 0.5 ? -1 : 1;
        tx = side * randRange(AVENUE_HALF_WIDTH - 2.4, AVENUE_HALF_WIDTH + 0.5);
        ty = 0.0;
        tz = randRange(-95, 48);
      } else if (zone < 0.82) {
        const side = rand() < 0.5 ? -1 : 1;
        tx = side * randRange(AVENUE_HALF_WIDTH + 0.8, AVENUE_HALF_WIDTH + 3.55);
        ty = randRange(0.24, 0.68);
        tz = randRange(-95, 48);
      } else {
        tx = randRange(-9.5, 9.5);
        ty = 0.0;
        tz = randRange(-80, 44);
      }
      dummy.position.set(tx, ty, tz);
      dummy.rotation.set((rand() - 0.5) * 0.35, rand() * Math.PI * 2, (rand() - 0.5) * 0.35);
      const s = randRange(0.55, 1.38);
      dummy.scale.set(s, randRange(0.55, 1.3), s);
      dummy.updateMatrix();
      grassMesh.setMatrixAt(i, dummy.matrix);
    }
    worldGroup.add(grassMesh);
  }

  // Distant dark mountain silhouette closing the far northern horizon
  const ridgeMat = new THREE.MeshStandardMaterial({
    color: 0x262834,
    roughness: 1.0,
    metalness: 0.0,
  });
  const ridgeMesh = new THREE.Mesh(new THREE.ConeGeometry(110, 32, 7), ridgeMat);
  ridgeMesh.position.set(-20, 11, -185);
  ridgeMesh.scale.set(2.4, 1.0, 0.7);
  worldGroup.add(ridgeMesh);

  // =========================================================================
  // 6. SUBTLE TWILIGHT DUST MOTES DRIFTING IN RAKING DUSK LIGHT
  // =========================================================================
  const moteCount = 140;
  const motePos = new Float32Array(moteCount * 3);
  const motePhases = new Float32Array(moteCount);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = randRange(-12.5, 12.5);
    motePos[i * 3 + 1] = randRange(0.5, 9.5);
    motePos[i * 3 + 2] = randRange(-55, 36);
    motePhases[i] = rand() * Math.PI * 2;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const moteMat = new THREE.PointsMaterial({
    map: glowTex,
    color: '#f2c58a',
    size: 0.22,
    transparent: true,
    opacity: 0.32,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  worldGroup.add(new THREE.Points(moteGeo, moteMat));

  return {
    worldGroup,
    glowTex,
    setGrassDensity(ultra) {
      grassMesh.count = ultra ? totalTufts : Math.floor(totalTufts * 0.55);
    },
    update(elapsed, dt) {
      const arr = moteGeo.attributes.position.array;
      for (let i = 0; i < moteCount; i++) {
        arr[i * 3] += Math.sin(elapsed * 0.45 + motePhases[i]) * dt * 0.14;
        arr[i * 3 + 1] += dt * (0.06 + (i % 4) * 0.015);
        if (arr[i * 3 + 1] > 10.0) {
          arr[i * 3 + 1] = 0.5;
        }
      }
      moteGeo.attributes.position.needsUpdate = true;
    },
  };
}
