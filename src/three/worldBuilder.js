import * as THREE from 'three';
import {
  createWindGrassMaterial,
  createSoftGlowSpriteTexture,
  applyAntiTilingShader,
  createPlanetAtmosphereMaterial,
  createStarlightWaterMaterial,
  createEnergyConduitMaterial,
  createSunbeamMaterial,
} from './shaders.js';
import { createGasGiantTexture, createPlanetRingTexture, createCraterMoonTexture } from './textures.js';

export const WORLD_RADIUS = 64;
export const WALK_BOUNDARY = 58.5;
export const GATE_POS = new THREE.Vector3(0, 0, -36.0);
export const PLAYER_SPAWN_Z = 24.0;

export const WORLD_LANDMARKS = [
  { id: 'gate', name: '魔法密碼聖殿', x: 0, z: -36.0, radius: 4.6, color: '#fbbf24', shape: 'rect' },
  { id: 'west_tower', name: '西星盤高塔', x: -16.5, z: -35.0, radius: 3.5, color: '#a78bfa', shape: 'circle' },
  { id: 'east_tower', name: '東星盤高塔', x: 16.5, z: -35.0, radius: 3.5, color: '#a78bfa', shape: 'circle' },
  { id: 'observatory', name: '星象天文台穹頂', x: 38.0, z: -6.0, radius: 6.8, color: '#fbbf24', shape: 'circle' },
  { id: 'conservatory', name: '晶體生態溫室', x: -38.0, z: -6.0, radius: 6.9, color: '#34f5c5', shape: 'circle' },
  { id: 'workshop', name: '太空煉金工坊', x: 31.0, z: 21.0, radius: 5.4, color: '#fb923c', shape: 'rect' },
  { id: 'gazebo', name: '星象元素涼亭', x: -31.0, z: 21.0, radius: 4.8, color: '#38bdf8', shape: 'circle' },
  { id: 'nw_spire', name: '西北星光尖塔', x: -29.0, z: -25.0, radius: 3.5, color: '#c084fc', shape: 'circle' },
  { id: 'ne_belfry', name: '東北共鳴鐘塔', x: 29.0, z: -25.0, radius: 3.5, color: '#38bdf8', shape: 'circle' },
  { id: 'south_arch', name: '南境星門凱旋拱門', x: 0, z: 39.0, radius: 4.8, color: '#f472b6', shape: 'rect' },
  { id: 'central_plaza', name: '中央星盤廣場', x: 0, z: -6.0, radius: 9.6, color: '#38bdf8', shape: 'ring', walkable: true },
];

const GAZEBO_CENTER = { x: -31.0, z: 21.0 };
const GAZEBO_COLUMN_COLLIDERS = Array.from({ length: 6 }, (_, i) => {
  const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
  return {
    x: Number((GAZEBO_CENTER.x + Math.cos(a) * 4.5).toFixed(3)),
    z: Number((GAZEBO_CENTER.z + Math.sin(a) * 4.5).toFixed(3)),
    r: 0.55,
  };
});

export const WORLD_COLLIDERS = [
  // Twin Sanctuary Towers & Curved Colonnade Columns
  { x: -16.5, z: -35.0, r: 3.5 },
  { x: 16.5, z: -35.0, r: 3.5 },
  { x: -8.5, z: -35.7, r: 0.75 },
  { x: -11.2, z: -35.5, r: 0.75 },
  { x: -13.8, z: -35.3, r: 0.75 },
  { x: 8.5, z: -35.7, r: 0.75 },
  { x: 11.2, z: -35.5, r: 0.75 },
  { x: 13.8, z: -35.3, r: 0.75 },

  // East Grand Astral Observatory & Portico
  { x: 38.0, z: -6.0, r: 6.8 },
  { x: 30.6, z: -8.1, r: 0.75 },
  { x: 30.6, z: -3.9, r: 0.75 },

  // West Alchemical Crystal Conservatory & Portico
  { x: -38.0, z: -6.0, r: 6.9 },
  { x: -30.5, z: -8.1, r: 0.75 },
  { x: -30.5, z: -3.9, r: 0.75 },

  // SE Space Alchemy Workshop & Distillation Silo
  { x: 31.0, z: 21.0, r: 5.3 },
  { x: 35.4, z: 17.8, r: 2.6 },

  // SW Celestial Periodic Gazebo (walkable interior, solid altar + 6 columns)
  { x: GAZEBO_CENTER.x, z: GAZEBO_CENTER.z, r: 1.8 },
  ...GAZEBO_COLUMN_COLLIDERS,

  // NW Starlight Spire & NE Alchemist Belfry
  { x: -29.0, z: -25.0, r: 3.5 },
  { x: 29.0, z: -25.0, r: 3.5 },

  // South Arrival Archway Piers & Braziers
  { x: -4.2, z: 39.0, r: 1.55 },
  { x: 4.2, z: 39.0, r: 1.55 },
  { x: -7.8, z: 38.0, r: 1.15 },
  { x: 7.8, z: 38.0, r: 1.15 },

  // Clue Pedestal & Wooden Signpost (GATE_POS.z + 5.4 = -30.6)
  { x: 5.8, z: -30.6, r: 1.85 },
  { x: 2.9, z: -30.2, r: 1.0 },

  // 4 Starlight Mirror Reflection Pools
  { x: 12.6, z: 9.2, r: 2.8 },
  { x: -12.6, z: 9.2, r: 2.8 },
  { x: 14.5, z: -14.0, r: 2.6 },
  { x: -14.5, z: -14.0, r: 2.6 },

  // 6 Giant Lab Flask Monuments
  { x: -4.4, z: 10.0, r: 1.55 },
  { x: 4.4, z: 10.0, r: 1.55 },
  { x: -4.4, z: -22.5, r: 1.55 },
  { x: 4.4, z: -22.5, r: 1.55 },
  { x: -21.5, z: -2.8, r: 1.55 },
  { x: 21.5, z: -2.8, r: 1.55 },

  // 5 Giant 3D Molecule Sculptures (H2O, BENZENE, CH4, CO2, DNA)
  { x: -18.5, z: 11.0, r: 1.55 },
  { x: 18.5, z: 11.0, r: 1.55 },
  { x: -19.5, z: -15.5, r: 1.55 },
  { x: 19.5, z: -15.5, r: 1.55 },
  { x: 0.0, z: 31.5, r: 1.55 },

  // 2 Bohr Atom Monuments
  { x: -10.5, z: -28.5, r: 1.55 },
  { x: 10.5, z: -28.5, r: 1.55 },

  // 12 Ornate Arcane Streetlamps
  { x: -3.6, z: 16.0, r: 0.45 },
  { x: 3.6, z: 16.0, r: 0.45 },
  { x: -3.6, z: 4.0, r: 0.45 },
  { x: 3.6, z: 4.0, r: 0.45 },
  { x: -3.6, z: -18.0, r: 0.45 },
  { x: 3.6, z: -18.0, r: 0.45 },
  { x: -19.0, z: -9.2, r: 0.45 },
  { x: 19.0, z: -9.2, r: 0.45 },
  { x: -7.0, z: -13.0, r: 0.45 },
  { x: 7.0, z: -13.0, r: 0.45 },
  { x: -7.0, z: 1.0, r: 0.45 },
  { x: 7.0, z: 1.0, r: 0.45 },

  // 8 Stone & Brass Plaza Benches
  { x: -5.8, z: -10.8, r: 0.95 },
  { x: 5.8, z: -10.8, r: 0.95 },
  { x: -5.8, z: -1.2, r: 0.95 },
  { x: 5.8, z: -1.2, r: 0.95 },
  { x: 28.8, z: -11.5, r: 0.95 },
  { x: 28.8, z: -0.5, r: 0.95 },
  { x: -28.8, z: -11.5, r: 0.95 },
  { x: -28.8, z: -0.5, r: 0.95 },
];

/**
 * 圓形光滑滑動碰撞解析：確保玩家沿著建築、圓柱與底座外緣順暢滑動不會卡死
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

    const r = Math.hypot(x, z);
    const maxR = WALK_BOUNDARY - 0.1;
    if (r > maxR) {
      const s = maxR / r;
      x *= s;
      z *= s;
    }
  }

  return { x, z };
}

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
  // N-S Grand Boulevard
  if (Math.abs(x) < 3.8 + pad && z > -38 - pad && z < 42 + pad) return true;
  // E-W Promenade
  if (Math.abs(z + 6.0) < 3.4 + pad && Math.abs(x) < 36 + pad) return true;
  // Outer Circular Ring Walkway
  const distFromOrigin = Math.hypot(x, z);
  if (distFromOrigin > 23.8 - pad && distFromOrigin < 28.2 + pad) return true;

  // 4 Major Stone Plazas
  if (x * x + (z + 32.0) * (z + 32.0) < (12.8 + pad) ** 2) return true;
  if (x * x + (z + 6.0) * (z + 6.0) < (9.8 + pad) ** 2) return true;
  if ((x - 36.0) * (x - 36.0) + (z + 6.0) * (z + 6.0) < (8.6 + pad) ** 2) return true;
  if ((x + 36.0) * (x + 36.0) + (z + 6.0) * (z + 6.0) < (8.6 + pad) ** 2) return true;

  // Player Spawn Clearing
  if (x * x + (z - PLAYER_SPAWN_Z) * (z - PLAYER_SPAWN_Z) < (4.8 + pad) ** 2) return true;

  // Check all architectural & monument colliders
  for (const c of WORLD_COLLIDERS) {
    const dx = x - c.x;
    const dz = z - c.z;
    if (dx * dx + dz * dz < (c.r + 0.8 + pad) ** 2) return true;
  }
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
  g.addColorStop(0, 'rgba(6, 12, 24, 0.65)');
  g.addColorStop(0.55, 'rgba(10, 18, 34, 0.28)');
  g.addColorStop(1, 'rgba(10, 18, 34, 0)');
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
 * 建立太空星穹下的星際化學探索莊園（半徑 64 擴大版：7 大建築群、天體星球、浮空晶島與完整光影）
 */
export function buildFairytaleWorld(scene, textures) {
  const rand = mulberry32(20261216);
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const glowTex = createSoftGlowSpriteTexture();
  const contactTex = createContactShadowTexture();
  const contactMat = new THREE.MeshBasicMaterial({
    map: contactTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.88,
  });
  const contactGeo = new THREE.PlaneGeometry(1, 1);

  function addContactShadow(x, z, scale) {
    const decal = new THREE.Mesh(contactGeo, contactMat);
    decal.rotation.x = -Math.PI / 2;
    decal.position.set(x, 0.025, z);
    decal.scale.setScalar(scale);
    worldGroup.add(decal);
  }

  function addLightPool(x, z, color, size = 7.0, opacity = 0.28) {
    const pool = new THREE.Mesh(
      new THREE.PlaneGeometry(size, size),
      new THREE.MeshBasicMaterial({
        map: glowTex,
        color,
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(x, 0.045, z);
    worldGroup.add(pool);
  }

  const animatedProps = [];

  // =====================================================================
  // 0. 外太空 3D 天體奇觀（巨型環帶氣態行星、玫瑰冰晶衛星、軌道煉金太空站、天環巨構）
  //    所有遠景天體一律設定 fog: false，確保太空深度霧氣不遮蔽星體光彩
  // =====================================================================
  const gasPlanetGroup = new THREE.Group();
  gasPlanetGroup.position.set(-115, 105, -185);
  const gasPlanetMesh = new THREE.Mesh(
    new THREE.SphereGeometry(17, 36, 28),
    new THREE.MeshStandardMaterial({
      map: createGasGiantTexture(),
      roughness: 0.65,
      metalness: 0.05,
      emissive: '#0b1d3a',
      emissiveIntensity: 0.22,
      fog: false,
    })
  );
  const gasPlanetAtmos = new THREE.Mesh(
    new THREE.SphereGeometry(18.6, 36, 28),
    createPlanetAtmosphereMaterial('#38bdf8', 3.0, 1.45)
  );
  gasPlanetGroup.add(gasPlanetMesh, gasPlanetAtmos);

  const ringMesh = new THREE.Mesh(
    new THREE.RingGeometry(22, 39, 72),
    new THREE.MeshBasicMaterial({
      map: createPlanetRingTexture(),
      transparent: true,
      opacity: 0.86,
      side: THREE.DoubleSide,
      depthWrite: false,
      fog: false,
    })
  );
  ringMesh.rotation.set(Math.PI * 0.36, 0.25, -0.28);
  gasPlanetGroup.add(ringMesh);
  worldGroup.add(gasPlanetGroup);

  const moonGroup = new THREE.Group();
  moonGroup.position.set(130, 88, -165);
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(9.5, 28, 22),
    new THREE.MeshStandardMaterial({
      map: createCraterMoonTexture(),
      roughness: 0.72,
      metalness: 0.04,
      emissive: '#1e1b4b',
      emissiveIntensity: 0.16,
      fog: false,
    })
  );
  const moonAtmos = new THREE.Mesh(
    new THREE.SphereGeometry(10.5, 28, 22),
    createPlanetAtmosphereMaterial('#d8b4fe', 3.2, 1.15)
  );
  moonGroup.add(moonMesh, moonAtmos);

  const moonOrbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(13.5, 0.18, 8, 48),
    new THREE.MeshBasicMaterial({
      color: '#a5f3fc',
      transparent: true,
      opacity: 0.55,
      fog: false,
    })
  );
  moonOrbitRing.rotation.set(1.1, 0.4, 0.2);
  moonGroup.add(moonOrbitRing);
  worldGroup.add(moonGroup);

  // Rotating Orbital Alchemy Space Station high in the northern sky
  const stationGroup = new THREE.Group();
  stationGroup.position.set(25, 135, -195);
  stationGroup.rotation.set(0.32, 0.2, -0.18);
  const stationMetalMat = new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    roughness: 0.26,
    metalness: 0.88,
    emissive: '#1e293b',
    emissiveIntensity: 0.25,
    fog: false,
  });
  const stationGlowMat = new THREE.MeshBasicMaterial({ color: '#38bdf8', fog: false });
  const stationAmberMat = new THREE.MeshBasicMaterial({ color: '#fbbf24', fog: false });

  const stationWheel1 = new THREE.Mesh(new THREE.TorusGeometry(11, 0.42, 8, 48), stationMetalMat);
  const stationWheel2 = new THREE.Mesh(new THREE.TorusGeometry(6.5, 0.28, 8, 36), stationGlowMat);
  const stationSpindle = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 19, 10), stationMetalMat);
  const stationCore = new THREE.Mesh(new THREE.OctahedronGeometry(2.1, 0), stationAmberMat);
  stationGroup.add(stationWheel1, stationWheel2, stationSpindle, stationCore);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 11, 6), stationMetalMat);
    spoke.rotation.z = a + Math.PI / 2;
    spoke.position.set(Math.cos(a) * 5.5, Math.sin(a) * 5.5, 0);
    stationGroup.add(spoke);
  }
  worldGroup.add(stationGroup);

  // Distant Giant Tilted Celestial Ring Megastructure arching across northern horizon
  const celestialRingGroup = new THREE.Group();
  celestialRingGroup.position.set(0, 8, -42);
  celestialRingGroup.rotation.set(0.95, 0.22, 0.14);
  const celestialArc = new THREE.Mesh(
    new THREE.TorusGeometry(118, 0.85, 10, 96),
    new THREE.MeshStandardMaterial({
      color: '#f5d06e',
      emissive: '#1e3a5f',
      emissiveIntensity: 0.35,
      roughness: 0.3,
      metalness: 0.85,
      fog: false,
    })
  );
  celestialRingGroup.add(celestialArc);
  const nodeMat = new THREE.MeshBasicMaterial({ color: '#22d3ee', fog: false });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const node = new THREE.Mesh(new THREE.SphereGeometry(1.45, 10, 8), nodeMat);
    node.position.set(Math.cos(a) * 118, Math.sin(a) * 118, 0);
    celestialRingGroup.add(node);
  }
  worldGroup.add(celestialRingGroup);

  // 120-Rock Orbiting Cosmic Asteroid Ring high in the sky (fog: false)
  const asteroidGroup = new THREE.Group();
  asteroidGroup.position.set(0, 86, -32);
  asteroidGroup.rotation.set(0.16, 0, -0.1);
  const asteroidGeo = new THREE.DodecahedronGeometry(0.95, 0);
  const asteroidMat = new THREE.MeshStandardMaterial({
    color: '#94a3b8',
    roughness: 0.76,
    metalness: 0.22,
    emissive: '#1e293b',
    emissiveIntensity: 0.2,
    fog: false,
  });
  const asteroidCount = 120;
  const asteroidInst = new THREE.InstancedMesh(asteroidGeo, asteroidMat, asteroidCount);
  const astDummy = new THREE.Object3D();
  for (let i = 0; i < asteroidCount; i++) {
    const a = (i / asteroidCount) * Math.PI * 2 + (rand() - 0.5) * 0.08;
    const r = 148 + rand() * 50;
    const yOff = (rand() - 0.5) * 28;
    astDummy.position.set(Math.cos(a) * r, yOff, Math.sin(a) * r);
    astDummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
    const sx = 0.65 + rand() * 1.45;
    const sy = 0.55 + rand() * 1.1;
    const sz = 0.65 + rand() * 1.45;
    astDummy.scale.set(sx, sy, sz);
    astDummy.updateMatrix();
    asteroidInst.setMatrixAt(i, astDummy.matrix);
  }
  asteroidInst.instanceMatrix.needsUpdate = true;
  asteroidGroup.add(asteroidInst);
  worldGroup.add(asteroidGroup);

  animatedProps.push((t) => {
    gasPlanetMesh.rotation.y = t * 0.025;
    moonMesh.rotation.y = t * 0.03;
    stationGroup.rotation.z = t * 0.14;
    stationWheel2.rotation.y = t * 0.25;
    asteroidGroup.rotation.y = t * 0.018;
  });

  // =====================================================================
  // 1. 擴大主探索草地（半徑 168 單位，受光高光與深藍夜色陰影對比鮮明）
  // =====================================================================
  const meadowGeo = new THREE.CircleGeometry(168, 80);
  meadowGeo.rotateX(-Math.PI / 2);
  const meadowMat = applyAntiTilingShader(
    new THREE.MeshStandardMaterial({
      map: textures.grass.map,
      normalMap: textures.grass.normalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: textures.grass.roughnessMap,
      color: '#8cc49a',
      roughness: 0.92,
      metalness: 0.0,
    }),
    { tintStrength: 0.14, macroFreq: 0.14 }
  );
  const meadow = new THREE.Mesh(meadowGeo, meadowMat);
  meadow.receiveShadow = true;
  worldGroup.add(meadow);

  // =====================================================================
  // 2. 遠方雙層星夜尖峰山脈（冷藍板岩＋星光銀青雪頂）
  // =====================================================================
  const hillMatNear = applyAntiTilingShader(
    new THREE.MeshStandardMaterial({
      map: textures.hill.map,
      normalMap: textures.hill.normalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      color: '#46637a',
      roughness: 0.9,
      metalness: 0.04,
    }),
    { tintStrength: 0.16, macroFreq: 0.1, heightBlend: true, peakColor: '#9ec5e8' }
  );
  const hillMatFar = applyAntiTilingShader(
    new THREE.MeshStandardMaterial({
      map: textures.hill.map,
      normalMap: textures.hill.normalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      color: '#324963',
      roughness: 0.93,
      metalness: 0.02,
    }),
    { tintStrength: 0.12, macroFreq: 0.08, heightBlend: true, peakColor: '#7fa8d4' }
  );

  function createPeakedMountainGeo(radius, height, seedOffset) {
    const geo = new THREE.ConeGeometry(radius, height, 8, 4);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const hFrac = (vy + height * 0.5) / height;
      if (hFrac > 0.05 && hFrac < 0.92) {
        const ridge = Math.sin(vx * 0.38 + seedOffset) * Math.cos(vz * 0.38 - seedOffset) * (1 - hFrac) * 1.65;
        pos.setX(i, vx + ridge);
        pos.setZ(i, vz - ridge * 0.8);
      }
    }
    geo.computeVertexNormals();
    return geo;
  }

  for (let i = 0; i < 28; i++) {
    const angle = (i / 28) * Math.PI * 2 + (rand() - 0.5) * 0.1;
    const dist = 98 + rand() * 16;
    const radius = 13 + rand() * 6;
    const height = 16 + rand() * 10;
    const mountain = new THREE.Mesh(
      createPeakedMountainGeo(radius, height, i * 1.7),
      i % 2 === 0 ? hillMatNear : hillMatFar
    );
    mountain.position.set(Math.cos(angle) * dist, height * 0.46, Math.sin(angle) * dist);
    mountain.rotation.y = rand() * Math.PI;
    mountain.receiveShadow = true;
    worldGroup.add(mountain);
  }

  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2 + 0.14;
    const dist = 128 + rand() * 24;
    const radius = 18 + rand() * 8;
    const height = 26 + rand() * 14;
    const mountain = new THREE.Mesh(
      createPeakedMountainGeo(radius, height, i * 2.3 + 5),
      hillMatFar
    );
    mountain.position.set(Math.cos(angle) * dist, height * 0.46, Math.sin(angle) * dist);
    mountain.rotation.y = rand() * Math.PI;
    worldGroup.add(mountain);
  }

  // =====================================================================
  // Shared Architectural PBR Materials
  // =====================================================================
  const limestoneMat = new THREE.MeshStandardMaterial({
    map: textures.limestone.map,
    normalMap: textures.limestone.normalMap,
    normalScale: new THREE.Vector2(0.95, 0.95),
    roughnessMap: textures.limestone.roughnessMap,
    color: '#e2dcd0',
    roughness: 0.8,
    metalness: 0.05,
  });
  const stoneWallMat = new THREE.MeshStandardMaterial({
    map: textures.stone.map,
    normalMap: textures.stone.normalMap,
    normalScale: new THREE.Vector2(1.15, 1.15),
    roughnessMap: textures.stone.roughnessMap,
    color: '#cbd5e1',
    roughness: 0.78,
    metalness: 0.07,
  });
  const darkSlateRoofMat = new THREE.MeshStandardMaterial({
    map: textures.stoneArch.map,
    normalMap: textures.stoneArch.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: textures.stoneArch.roughnessMap,
    color: '#1e293b',
    roughness: 0.56,
    metalness: 0.25,
  });
  const brassMat = new THREE.MeshPhysicalMaterial({
    map: textures.brass.map,
    normalMap: textures.brass.normalMap,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughnessMap: textures.brass.roughnessMap,
    roughness: 0.2,
    metalness: 0.92,
    clearcoat: 0.78,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.45,
  });
  const copperMat = new THREE.MeshPhysicalMaterial({
    map: textures.brass.map,
    normalMap: textures.brass.normalMap,
    roughnessMap: textures.brass.roughnessMap,
    color: '#d97757',
    roughness: 0.22,
    metalness: 0.9,
    clearcoat: 0.75,
    clearcoatRoughness: 0.16,
    envMapIntensity: 1.4,
  });
  const oakTimberMat = new THREE.MeshStandardMaterial({
    map: textures.oakDoor.map,
    normalMap: textures.oakDoor.normalMap,
    roughnessMap: textures.oakDoor.roughnessMap,
    color: '#b58458',
    roughness: 0.74,
    metalness: 0.08,
  });
  const glowWindowCyanMat = new THREE.MeshStandardMaterial({
    color: '#a5f3fc',
    emissive: '#06b6d4',
    emissiveIntensity: 1.85,
    roughness: 0.15,
    metalness: 0.1,
  });
  const glowWindowAmberMat = new THREE.MeshStandardMaterial({
    color: '#fef08a',
    emissive: '#f59e0b',
    emissiveIntensity: 1.9,
    roughness: 0.18,
    metalness: 0.1,
  });
  const glowWindowVioletMat = new THREE.MeshStandardMaterial({
    color: '#e9d5ff',
    emissive: '#9333ea',
    emissiveIntensity: 1.7,
    roughness: 0.18,
    metalness: 0.1,
  });
  const glassDomeMat = new THREE.MeshPhysicalMaterial({
    color: '#bae6fd',
    roughness: 0.06,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    iridescence: 0.6,
    iridescenceIOR: 1.4,
    reflectivity: 1.0,
    envMapIntensity: 2.2,
    transparent: true,
    opacity: 0.32,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // =====================================================================
  // 2B. 6 座浮空星光晶石天空島（點綴夜空近景與立體層次）
  // =====================================================================
  const skyIslandAngles = [0.48, 1.35, 2.25, 3.35, 4.15, 5.15];
  skyIslandAngles.forEach((ang, idx) => {
    const dist = 76 + (idx % 3) * 7.5;
    const baseY = 17 + (idx % 3) * 4.2;
    const island = new THREE.Group();
    island.position.set(Math.cos(ang) * dist, baseY, Math.sin(ang) * dist);

    const rockBase = new THREE.Mesh(
      new THREE.ConeGeometry(4.2 + (idx % 2) * 1.1, 6.8, 7),
      hillMatNear
    );
    rockBase.rotation.x = Math.PI;
    rockBase.position.y = -3.4;
    island.add(rockBase);

    const topCap = new THREE.Mesh(
      new THREE.CylinderGeometry(4.3 + (idx % 2) * 1.1, 4.1, 0.7, 7),
      meadowMat
    );
    topCap.position.y = 0.2;
    island.add(topCap);

    const spire = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.15, 0),
      idx % 2 === 0 ? glowWindowCyanMat : glowWindowVioletMat
    );
    spire.scale.set(0.8, 2.1, 0.8);
    spire.position.y = 2.6;
    island.add(spire);

    for (let p = 0; p < 3; p++) {
      const pa = (p / 3) * Math.PI * 2;
      const ruinPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 2.2, 6), limestoneMat);
      ruinPillar.position.set(Math.cos(pa) * 2.2, 1.5, Math.sin(pa) * 2.2);
      island.add(ruinPillar);
    }

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.95, 11.0, 10, 1, true),
      new THREE.MeshBasicMaterial({
        color: idx % 2 === 0 ? '#38bdf8' : '#c084fc',
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    beam.position.y = 6.2;
    island.add(beam);

    worldGroup.add(island);
    animatedProps.push((t) => {
      island.position.y = baseY + Math.sin(t * 0.7 + idx * 1.4) * 0.65;
      spire.rotation.y = t * 0.6 + idx;
    });
  });

  // =====================================================================
  // 3. 十字大道、外環步道與 4 大雕刻石板廣場
  // =====================================================================
  const pathMat = applyAntiTilingShader(
    new THREE.MeshStandardMaterial({
      map: textures.cobble.map,
      normalMap: textures.cobble.normalMap,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughnessMap: textures.cobble.roughnessMap,
      roughness: 0.82,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
    { tintStrength: 0.08, macroFreq: 0.22 }
  );

  // North-South Grand Boulevard (z = -33 to +39)
  const nsPathGeo = new THREE.PlaneGeometry(5.4, 72, 6, 32);
  nsPathGeo.rotateX(-Math.PI / 2);
  const nsPath = new THREE.Mesh(nsPathGeo, pathMat);
  nsPath.position.set(0, 0.03, 3.0);
  nsPath.receiveShadow = true;
  worldGroup.add(nsPath);

  // East-West Promenade (x = -33 to +33 at z = -6.0)
  const ewPathGeo = new THREE.PlaneGeometry(66, 4.8, 30, 4);
  ewPathGeo.rotateX(-Math.PI / 2);
  const ewPath = new THREE.Mesh(ewPathGeo, pathMat);
  ewPath.position.set(0, 0.032, -6.0);
  ewPath.receiveShadow = true;
  worldGroup.add(ewPath);

  // Outer Circular Ring Walkway (radius 24.4 to 27.6)
  const ringWalkGeo = new THREE.RingGeometry(24.4, 27.6, 72);
  ringWalkGeo.rotateX(-Math.PI / 2);
  const ringWalk = new THREE.Mesh(ringWalkGeo, pathMat);
  ringWalk.position.y = 0.025;
  ringWalk.receiveShadow = true;
  worldGroup.add(ringWalk);

  const plazaMat = applyAntiTilingShader(
    new THREE.MeshStandardMaterial({
      map: textures.cobblePlaza.map,
      normalMap: textures.cobblePlaza.normalMap,
      normalScale: new THREE.Vector2(0.72, 0.72),
      roughnessMap: textures.cobblePlaza.roughnessMap,
      roughness: 0.8,
      metalness: 0.06,
    }),
    { tintStrength: 0.08, macroFreq: 0.26 }
  );

  // 4 Major Plazas
  const northPlaza = new THREE.Mesh(new THREE.CylinderGeometry(12.5, 12.8, 0.14, 56), plazaMat);
  northPlaza.position.set(0, 0.03, -32.0);
  northPlaza.receiveShadow = true;
  worldGroup.add(northPlaza);

  const centralPlaza = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 9.9, 0.15, 56), plazaMat);
  centralPlaza.position.set(0, 0.035, -6.0);
  centralPlaza.receiveShadow = true;
  worldGroup.add(centralPlaza);

  const eastPlaza = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.8, 0.14, 40), plazaMat);
  eastPlaza.position.set(36.0, 0.03, -6.0);
  eastPlaza.receiveShadow = true;
  worldGroup.add(eastPlaza);

  const westPlaza = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.8, 0.14, 40), plazaMat);
  westPlaza.position.set(-36.0, 0.03, -6.0);
  westPlaza.receiveShadow = true;
  worldGroup.add(westPlaza);

  // Central Crossroads Flat Rotating Brass & Cyan Astrolabe Dial (zero sightline blockage)
  const dialGroup = new THREE.Group();
  dialGroup.position.set(0, 0.125, -6.0);
  const dialOuter = new THREE.Mesh(new THREE.RingGeometry(4.6, 5.1, 48), brassMat);
  dialOuter.rotation.x = -Math.PI / 2;
  const dialInner = new THREE.Mesh(new THREE.RingGeometry(2.3, 2.7, 36), glowWindowCyanMat);
  dialInner.rotation.x = -Math.PI / 2;
  const dialCross1 = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.03, 0.24), brassMat);
  const dialCross2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 9.4), brassMat);
  dialGroup.add(dialOuter, dialInner, dialCross1, dialCross2);
  worldGroup.add(dialGroup);
  animatedProps.push((t) => {
    dialGroup.rotation.y = t * 0.18;
  });

  // Animated Starlight Mirror Water & Energy Conduit Shaders
  const { material: waterMat, uniforms: waterUniforms } = createStarlightWaterMaterial();
  const { material: conduitMat, uniforms: conduitUniforms } = createEnergyConduitMaterial('#38bdf8', '#fde047');

  // 4 Flush Starlight Water Arc Canals inlaid in Central Astrolabe Plaza (walkable)
  for (let q = 0; q < 4; q++) {
    const startAng = q * (Math.PI / 2) + Math.PI * 0.13;
    const arcWater = new THREE.Mesh(
      new THREE.RingGeometry(5.25, 6.3, 24, 1, startAng, Math.PI * 0.24),
      waterMat
    );
    arcWater.rotation.x = -Math.PI / 2;
    arcWater.position.set(0, 0.135, -6.0);
    worldGroup.add(arcWater);

    const arcRim = new THREE.Mesh(
      new THREE.RingGeometry(6.25, 6.45, 24, 1, startAng, Math.PI * 0.24),
      brassMat
    );
    arcRim.rotation.x = -Math.PI / 2;
    arcRim.position.set(0, 0.138, -6.0);
    worldGroup.add(arcRim);
  }

  // 4 Starlight Mirror Reflection Pools flanking the campus quadrants
  const poolSpecs = [
    { x: 12.6, z: 9.2, r: 2.8, lotusMat: glowWindowCyanMat, glow: '#22d3ee' },
    { x: -12.6, z: 9.2, r: 2.8, lotusMat: glowWindowVioletMat, glow: '#c084fc' },
    { x: 14.5, z: -14.0, r: 2.6, lotusMat: glowWindowAmberMat, glow: '#fbbf24' },
    { x: -14.5, z: -14.0, r: 2.6, lotusMat: glowWindowCyanMat, glow: '#34f5c5' },
  ];
  poolSpecs.forEach((ps, idx) => {
    const pg = new THREE.Group();
    pg.position.set(ps.x, 0, ps.z);
    addContactShadow(ps.x, ps.z, ps.r * 2.5);

    const wall = new THREE.Mesh(new THREE.CylinderGeometry(ps.r, ps.r + 0.25, 0.36, 32, 1, true), limestoneMat);
    wall.position.y = 0.18;
    wall.castShadow = true;
    wall.receiveShadow = true;
    pg.add(wall);

    const coping = new THREE.Mesh(new THREE.TorusGeometry(ps.r - 0.04, 0.14, 10, 36), brassMat);
    coping.rotation.x = Math.PI / 2;
    coping.position.y = 0.36;
    coping.castShadow = true;
    pg.add(coping);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(ps.r - 0.1, 32),
      new THREE.MeshStandardMaterial({ color: '#081229', roughness: 0.9 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.06;
    pg.add(floor);

    const waterDisc = new THREE.Mesh(new THREE.CircleGeometry(ps.r - 0.12, 32), waterMat);
    waterDisc.rotation.x = -Math.PI / 2;
    waterDisc.position.y = 0.22;
    pg.add(waterDisc);

    const lotus = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), ps.lotusMat);
    lotus.scale.set(0.85, 1.35, 0.85);
    lotus.position.y = 0.92;
    pg.add(lotus);

    const lotusRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.035, 6, 24), brassMat);
    lotusRing.rotation.x = Math.PI / 2;
    lotusRing.position.y = 0.88;
    pg.add(lotusRing);

    addLightPool(ps.x, ps.z, ps.glow, ps.r * 3.0, 0.3);
    worldGroup.add(pg);

    animatedProps.push((t) => {
      lotus.rotation.y = t * 0.95 + idx;
      lotus.position.y = 0.92 + Math.sin(t * 2.1 + idx * 1.3) * 0.12;
      lotusRing.position.y = lotus.position.y - 0.04;
      lotusRing.rotation.z = t * 0.6;
    });
  });

  // Flowing Starlight Energy Conduits along N-S Boulevard & E-W Promenade
  for (const sx of [-2.45, 2.45]) {
    const southStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 34.4), conduitMat);
    southStrip.rotation.x = -Math.PI / 2;
    southStrip.position.set(sx, 0.052, 20.8);
    worldGroup.add(southStrip);

    const northStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 15.4), conduitMat);
    northStrip.rotation.x = -Math.PI / 2;
    northStrip.position.set(sx, 0.052, -23.3);
    worldGroup.add(northStrip);
  }
  for (const sz of [-8.15, -3.85]) {
    const westPivot = new THREE.Group();
    westPivot.position.set(-20.3, 0.052, sz);
    westPivot.rotation.y = -Math.PI / 2;
    const westStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 21.4), conduitMat);
    westStrip.rotation.x = -Math.PI / 2;
    westPivot.add(westStrip);
    worldGroup.add(westPivot);

    const eastPivot = new THREE.Group();
    eastPivot.position.set(20.3, 0.052, sz);
    eastPivot.rotation.y = Math.PI / 2;
    const eastStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 21.4), conduitMat);
    eastStrip.rotation.x = -Math.PI / 2;
    eastPivot.add(eastStrip);
    worldGroup.add(eastPivot);
  }

  // 3 Local Architectural Plaza PointLights for vivid starlight-night illumination
  const centralPlazaLight = new THREE.PointLight('#38bdf8', 3.4, 26, 1.5);
  centralPlazaLight.position.set(0, 4.2, -6.0);
  worldGroup.add(centralPlazaLight);

  const eastPlazaLight = new THREE.PointLight('#fbbf24', 3.2, 24, 1.5);
  eastPlazaLight.position.set(30.2, 4.6, -6.0);
  worldGroup.add(eastPlazaLight);

  const westPlazaLight = new THREE.PointLight('#34f5c5', 3.4, 24, 1.5);
  westPlazaLight.position.set(-30.2, 4.6, -6.0);
  worldGroup.add(westPlazaLight);

  // Beveled Hexagonal Limestone Curbs along N-S Boulevard & E-W Promenade (1 InstancedMesh)
  const hexCurbGeo = createBeveledHexGeometry(0.4, 0.14, 0.045);
  const curbPositions = [];
  for (let z = -22; z <= 36; z += 1.75) {
    if (Math.abs(z + 6.0) < 9.8) continue;
    curbPositions.push([-2.9, z], [2.9, z]);
  }
  for (let x = -28; x <= 28; x += 1.75) {
    if (Math.abs(x) < 9.8) continue;
    curbPositions.push([x, -8.65], [x, -3.35]);
  }
  const hexCurbInst = new THREE.InstancedMesh(hexCurbGeo, limestoneMat, curbPositions.length);
  hexCurbInst.receiveShadow = true;
  const dummyObj = new THREE.Object3D();
  curbPositions.forEach(([cx, cz], idx) => {
    dummyObj.position.set(cx, 0.01, cz);
    dummyObj.rotation.set(0, (idx % 2) * (Math.PI / 6), 0);
    dummyObj.scale.setScalar(1);
    dummyObj.updateMatrix();
    hexCurbInst.setMatrixAt(idx, dummyObj.matrix);
  });
  hexCurbInst.instanceMatrix.needsUpdate = true;
  worldGroup.add(hexCurbInst);

  // =====================================================================
  // 4. 周邊星光石欄圍牆（半徑 60.2）＋ 8 座方位方尖碑晶塔
  // =====================================================================
  const fenceCount = 80;
  const fenceRadius = 60.2;
  const postGeo = new THREE.CylinderGeometry(0.18, 0.22, 1.65, 6);
  const capGeo = createBeveledHexGeometry(0.27, 0.18, 0.045);
  const railGeo = new THREE.BoxGeometry(0.12, 0.14, (2 * Math.PI * fenceRadius) / fenceCount + 0.14);

  const postInst = new THREE.InstancedMesh(postGeo, limestoneMat, fenceCount);
  postInst.castShadow = true;
  postInst.receiveShadow = true;
  const capInst = new THREE.InstancedMesh(capGeo, brassMat, fenceCount);
  const railInst = new THREE.InstancedMesh(railGeo, limestoneMat, fenceCount * 2);
  railInst.castShadow = true;

  for (let i = 0; i < fenceCount; i++) {
    const a1 = (i / fenceCount) * Math.PI * 2;
    const a2 = ((i + 1) / fenceCount) * Math.PI * 2;
    const x1 = Math.cos(a1) * fenceRadius;
    const z1 = Math.sin(a1) * fenceRadius;

    dummyObj.position.set(x1, 0.82, z1);
    dummyObj.rotation.set(0, 0, 0);
    dummyObj.scale.setScalar(1);
    dummyObj.updateMatrix();
    postInst.setMatrixAt(i, dummyObj.matrix);

    dummyObj.position.set(x1, 1.64, z1);
    dummyObj.updateMatrix();
    capInst.setMatrixAt(i, dummyObj.matrix);

    const mx = (x1 + Math.cos(a2) * fenceRadius) * 0.5;
    const mz = (z1 + Math.sin(a2) * fenceRadius) * 0.5;
    const angleBetween = Math.atan2(Math.cos(a2) * fenceRadius - x1, Math.sin(a2) * fenceRadius - z1);

    dummyObj.rotation.set(0, angleBetween, 0);
    dummyObj.position.set(mx, 0.6, mz);
    dummyObj.updateMatrix();
    railInst.setMatrixAt(i * 2, dummyObj.matrix);

    dummyObj.position.set(mx, 1.25, mz);
    dummyObj.updateMatrix();
    railInst.setMatrixAt(i * 2 + 1, dummyObj.matrix);
  }
  postInst.instanceMatrix.needsUpdate = true;
  capInst.instanceMatrix.needsUpdate = true;
  railInst.instanceMatrix.needsUpdate = true;
  worldGroup.add(postInst, capInst, railInst);

  // 8 Compass Obelisk Piers along the Perimeter Balustrade
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const ox = Math.cos(a) * fenceRadius;
    const oz = Math.sin(a) * fenceRadius;
    const obelisk = new THREE.Group();
    obelisk.position.set(ox, 0, oz);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.7, 1.4), limestoneMat);
    plinth.position.y = 0.35;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.52, 4.4, 4), stoneWallMat);
    shaft.rotation.y = Math.PI / 4;
    shaft.position.y = 2.9;
    shaft.castShadow = true;
    const orb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.45, 0),
      i % 2 === 0 ? glowWindowCyanMat : glowWindowAmberMat
    );
    orb.position.y = 5.6;
    obelisk.add(plinth, shaft, orb);
    worldGroup.add(obelisk);
    animatedProps.push((t) => {
      orb.rotation.y = t * 1.1 + i;
      orb.position.y = 5.6 + Math.sin(t * 2.0 + i) * 0.12;
    });
  }

  // =====================================================================
  // 5. 7 大星際化學建築奇觀（全部開啟實時投影 castShadow + 接觸陰影）
  // =====================================================================

  // (1) Twin Arcane Astrolabe Towers & Curved Sanctuary Colonnades flanking Gate
  function buildAstrolabeTower(x, z, side) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    addContactShadow(x, z, 9.2);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(3.55, 3.95, 1.2, 8), limestoneMat);
    base.position.y = 0.6;
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);

    const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 3.2, 6.2, 8), stoneWallMat);
    tier1.position.y = 4.3;
    tier1.castShadow = true;
    tier1.receiveShadow = true;
    g.add(tier1);

    const balcony = new THREE.Mesh(new THREE.CylinderGeometry(3.45, 3.1, 0.55, 8), brassMat);
    balcony.position.y = 7.6;
    balcony.castShadow = true;
    g.add(balcony);

    const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.55, 4.4, 8), stoneWallMat);
    tier2.position.y = 10.0;
    tier2.castShadow = true;
    tier2.receiveShadow = true;
    g.add(tier2);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.85, 3.8, 8), darkSlateRoofMat);
    roof.position.y = 14.1;
    roof.castShadow = true;
    g.add(roof);

    // 4 Glowing Stained-Glass Lancet Windows
    for (let w = 0; w < 4; w++) {
      const wa = (w / 4) * Math.PI * 2 + Math.PI / 4;
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.62, 2.2, 0.16), glowWindowAmberMat);
      win.position.set(Math.sin(wa) * 2.45, 9.8, Math.cos(wa) * 2.45);
      win.rotation.y = wa;
      g.add(win);
    }

    // Spinning 3-Ring Golden Armillary Sphere Crown
    const armillary = new THREE.Group();
    armillary.position.y = 17.3;
    const armCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 0), glowWindowCyanMat);
    const armR1 = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.06, 8, 28), brassMat);
    const armR2 = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.05, 8, 28), brassMat);
    armR2.rotation.x = Math.PI / 3;
    const armR3 = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.045, 8, 24), glowWindowAmberMat);
    armR3.rotation.y = Math.PI / 3;
    armillary.add(armCore, armR1, armR2, armR3);
    g.add(armillary);

    worldGroup.add(g);
    animatedProps.push((t) => {
      armR1.rotation.y = t * 0.8 * side;
      armR2.rotation.z = t * 1.1;
      armR3.rotation.x = t * 1.3;
    });
  }

  buildAstrolabeTower(-16.5, -35.0, -1);
  buildAstrolabeTower(16.5, -35.0, 1);

  // Curved Sanctuary Colonnade Wings connecting Gate to Twin Towers
  for (const side of [-1, 1]) {
    const colXs = [8.5, 11.2, 13.8];
    const colZs = [-35.7, -35.5, -35.3];
    colXs.forEach((cx, idx) => {
      const wx = side * cx;
      const wz = colZs[idx];
      addContactShadow(wx, wz, 2.2);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.56, 5.2, 12), limestoneMat);
      col.position.set(wx, 2.6, wz);
      col.castShadow = true;
      col.receiveShadow = true;
      worldGroup.add(col);

      const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), glowWindowAmberMat);
      lantern.position.set(wx, 4.7, wz + 0.65);
      worldGroup.add(lantern);
    });
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.72, 1.35), limestoneMat);
    lintel.position.set(side * 11.2, 5.55, -35.5);
    lintel.rotation.y = side * -0.08;
    lintel.castShadow = true;
    lintel.receiveShadow = true;
    worldGroup.add(lintel);
  }

  // (2) East Grand Astral Observatory Dome (38, 0, -6)
  (function buildObservatoryDome() {
    const ox = 38.0;
    const oz = -6.0;
    const g = new THREE.Group();
    g.position.set(ox, 0, oz);
    addContactShadow(ox, oz, 16.5);

    const step1 = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.6, 0.4, 32), limestoneMat);
    step1.position.y = 0.2;
    step1.receiveShadow = true;
    g.add(step1);

    const rotunda = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.4, 5.6, 28), stoneWallMat);
    rotunda.position.y = 3.2;
    rotunda.castShadow = true;
    rotunda.receiveShadow = true;
    g.add(rotunda);

    const cornice = new THREE.Mesh(new THREE.CylinderGeometry(6.65, 6.45, 0.55, 28), brassMat);
    cornice.position.y = 6.1;
    cornice.castShadow = true;
    g.add(cornice);

    // 10 Engaged Pilasters + Illuminated Arched Windows
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.58, 5.5, 0.62), limestoneMat);
      pilaster.position.set(Math.cos(a) * 6.3, 3.2, Math.sin(a) * 6.3);
      pilaster.rotation.y = -a;
      pilaster.castShadow = true;
      g.add(pilaster);

      const wa = a + Math.PI / 10;
      if (Math.cos(wa) > -0.78) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.3, 1.1), glowWindowAmberMat);
        win.position.set(Math.cos(wa) * 6.26, 3.5, Math.sin(wa) * 6.26);
        win.rotation.y = -wa;
        g.add(win);
      }
    }

    // West Entrance Portico facing Central Boulevard
    const porticoBase = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.45, 5.4), limestoneMat);
    porticoBase.position.set(-7.1, 0.22, 0);
    porticoBase.receiveShadow = true;
    g.add(porticoBase);

    for (const pz of [-2.1, 2.1]) {
      const pCol = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 5.2, 12), limestoneMat);
      pCol.position.set(-7.4, 2.8, pz);
      pCol.castShadow = true;
      pCol.receiveShadow = true;
      g.add(pCol);
    }
    const pediment = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.9, 4), brassMat);
    pediment.rotation.y = Math.PI / 4;
    pediment.scale.set(0.7, 1.0, 1.45);
    pediment.position.set(-7.2, 6.2, 0);
    pediment.castShadow = true;
    g.add(pediment);

    const doorway = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.8, 2.2), glowWindowAmberMat);
    doorway.position.set(-6.22, 2.3, 0);
    g.add(doorway);

    // Rotating Hemispherical Dome + Brass Telescope + Starlight Observation Beam
    const domePivot = new THREE.Group();
    domePivot.position.y = 6.35;
    const domeShell = new THREE.Mesh(
      new THREE.SphereGeometry(6.1, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
      darkSlateRoofMat
    );
    domeShell.castShadow = true;
    domePivot.add(domeShell);

    for (let r = 0; r < 6; r++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(6.15, 0.08, 6, 32, Math.PI), brassMat);
      rib.rotation.y = (r / 6) * Math.PI;
      domePivot.add(rib);
    }

    const scopeBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.82, 6.8, 16), brassMat);
    scopeBarrel.position.set(2.4, 4.3, 0);
    scopeBarrel.rotation.z = -0.78;
    scopeBarrel.castShadow = true;
    domePivot.add(scopeBarrel);

    const scopeLens = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.2, 16), glowWindowCyanMat);
    scopeLens.position.set(4.8, 6.7, 0);
    scopeLens.rotation.z = -0.78;
    domePivot.add(scopeLens);

    const obsBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 2.6, 26, 14, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#7dd3fc',
        transparent: true,
        opacity: 0.11,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    obsBeam.position.set(13.8, 15.6, 0);
    obsBeam.rotation.z = -0.78;
    domePivot.add(obsBeam);

    g.add(domePivot);
    worldGroup.add(g);
    animatedProps.push((t) => {
      domePivot.rotation.y = Math.sin(t * 0.18) * 0.45 + 0.55;
    });
  })();

  // (3) West Alchemical Crystal Conservatory / Glass Biodome (-38, 0, -6)
  (function buildCrystalConservatory() {
    const cx = -38.0;
    const cz = -6.0;
    const g = new THREE.Group();
    g.position.set(cx, 0, cz);
    addContactShadow(cx, cz, 16.8);

    const baseWall = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 7.1, 2.2, 8), limestoneMat);
    baseWall.position.y = 1.1;
    baseWall.castShadow = true;
    baseWall.receiveShadow = true;
    g.add(baseWall);

    const brassTrim = new THREE.Mesh(new THREE.TorusGeometry(6.75, 0.16, 8, 32), brassMat);
    brassTrim.rotation.x = Math.PI / 2;
    brassTrim.position.y = 2.22;
    g.add(brassTrim);

    // Translucent Glass Biodome + 8 Brass Structural Arch Ribs
    const domeGlass = new THREE.Mesh(
      new THREE.SphereGeometry(6.45, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
      glassDomeMat
    );
    domeGlass.position.y = 2.2;
    g.add(domeGlass);

    for (let r = 0; r < 4; r++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(6.52, 0.1, 6, 32, Math.PI), brassMat);
      rib.position.y = 2.2;
      rib.rotation.y = (r / 4) * Math.PI;
      rib.castShadow = true;
      g.add(rib);
    }

    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.2, 6), brassMat);
    finial.position.y = 9.7;
    finial.castShadow = true;
    g.add(finial);

    // East Portico facing Central Boulevard
    for (const pz of [-2.1, 2.1]) {
      const pCol = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 4.6, 12), limestoneMat);
      pCol.position.set(7.5, 2.3, pz);
      pCol.castShadow = true;
      g.add(pCol);
    }
    const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.5, 5.2), brassMat);
    porchRoof.position.set(7.2, 4.8, 0);
    porchRoof.castShadow = true;
    g.add(porchRoof);

    // Interior Mother Crystal Cluster & Exotic Glowing Flora
    const motherCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(1.75, 0), glowWindowVioletMat);
    motherCrystal.scale.set(0.85, 2.2, 0.85);
    motherCrystal.position.y = 4.2;
    g.add(motherCrystal);

    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const subShard = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.9, 0),
        k % 2 === 0 ? glowWindowCyanMat : glowWindowVioletMat
      );
      subShard.scale.set(0.6, 1.9, 0.6);
      subShard.position.set(Math.cos(a) * 1.9, 2.9, Math.sin(a) * 1.9);
      subShard.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35);
      g.add(subShard);
    }

    worldGroup.add(g);
    animatedProps.push((t) => {
      motherCrystal.rotation.y = t * 0.45;
      motherCrystal.position.y = 4.2 + Math.sin(t * 1.4) * 0.16;
    });
  })();

  // (4) SE Space Alchemy Reactor Workshop & Plasma Distillation Silo (31, 0, 21)
  (function buildAlchemyWorkshop() {
    const wx = 31.0;
    const wz = 21.0;
    const g = new THREE.Group();
    g.position.set(wx, 0, wz);
    g.rotation.y = -0.65;
    addContactShadow(wx, wz, 13.5);
    addContactShadow(35.4, 17.8, 6.2);

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.5, 7.6), limestoneMat);
    plinth.position.y = 0.25;
    plinth.receiveShadow = true;
    g.add(plinth);

    const hallBody = new THREE.Mesh(new THREE.BoxGeometry(8.6, 4.6, 6.6), stoneWallMat);
    hallBody.position.y = 2.8;
    hallBody.castShadow = true;
    hallBody.receiveShadow = true;
    g.add(hallBody);

    // Timber cross-beams + pitched slate roof
    for (const bx of [-4.32, 4.32]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.6, 6.7), oakTimberMat);
      beam.position.set(bx, 2.8, 0);
      g.add(beam);
    }

    const roofLeft = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.36, 4.6), darkSlateRoofMat);
    roofLeft.position.set(0, 6.25, -1.75);
    roofLeft.rotation.x = 0.62;
    roofLeft.castShadow = true;
    g.add(roofLeft);

    const roofRight = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.36, 4.6), darkSlateRoofMat);
    roofRight.position.set(0, 6.25, 1.75);
    roofRight.rotation.x = -0.62;
    roofRight.castShadow = true;
    g.add(roofRight);

    // Glowing front mullioned windows & arched timber door
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.8, 3.0, 0.25), oakTimberMat);
    door.position.set(-2.1, 1.8, 3.35);
    g.add(door);
    const win1 = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.6, 0.22), glowWindowAmberMat);
    win1.position.set(1.6, 2.8, 3.35);
    g.add(win1);
    const win2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.6, 1.8), glowWindowAmberMat);
    win2.position.set(-4.35, 2.8, 0);
    g.add(win2);

    // Stone chimney
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.2, 4.2, 1.2), stoneWallMat);
    chimney.position.set(-2.6, 7.6, -1.4);
    chimney.castShadow = true;
    g.add(chimney);

    worldGroup.add(g);

    // Adjoining Cylindrical Copper & Brass Plasma Distillation Silo Tower at (35.4, 0, 17.8)
    const silo = new THREE.Group();
    silo.position.set(35.4, 0, 17.8);
    const siloBase = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.6, 1.4, 16), limestoneMat);
    siloBase.position.y = 0.7;
    siloBase.castShadow = true;
    siloBase.receiveShadow = true;
    const siloTank = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.15, 5.4, 20), copperMat);
    siloTank.position.y = 4.1;
    siloTank.castShadow = true;
    const siloCore = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.65, 1.6, 18), glowWindowCyanMat);
    siloCore.position.y = 4.5;
    const siloCap = new THREE.Mesh(new THREE.ConeGeometry(2.35, 2.8, 16), brassMat);
    siloCap.position.y = 8.2;
    siloCap.castShadow = true;
    silo.add(siloBase, siloTank, siloCore, siloCap);
    worldGroup.add(silo);
  })();

  // (5) SW Celestial Periodic Gazebo & Floating Monolith Sanctuary (-31, 0, 21)
  (function buildPeriodicGazebo() {
    const gx = GAZEBO_CENTER.x;
    const gz = GAZEBO_CENTER.z;
    const g = new THREE.Group();
    g.position.set(gx, 0, gz);
    addContactShadow(gx, gz, 11.5);

    const podium = new THREE.Mesh(new THREE.CylinderGeometry(5.3, 5.7, 0.36, 6), limestoneMat);
    podium.position.y = 0.18;
    podium.receiveShadow = true;
    g.add(podium);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 5.2, 12), limestoneMat);
      col.position.set(Math.cos(a) * 4.5, 2.8, Math.sin(a) * 4.5);
      col.castShadow = true;
      col.receiveShadow = true;
      g.add(col);
    }

    const roofRing = new THREE.Mesh(new THREE.CylinderGeometry(5.1, 5.1, 0.45, 6), brassMat);
    roofRing.position.y = 5.6;
    roofRing.castShadow = true;
    g.add(roofRing);

    const roofDome = new THREE.Mesh(new THREE.ConeGeometry(5.0, 3.0, 6), darkSlateRoofMat);
    roofDome.position.y = 7.3;
    roofDome.castShadow = true;
    g.add(roofDome);

    const altar = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.45, 1.3, 6), limestoneMat);
    altar.position.y = 0.9;
    altar.castShadow = true;
    altar.receiveShadow = true;
    g.add(altar);

    // Floating Quantum Core + 3 Orbiting Rune Monolith Slabs inside Gazebo
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), glowWindowCyanMat);
    core.position.y = 2.65;
    g.add(core);

    const slabs = [];
    for (let s = 0; s < 3; s++) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.1, 0.12), glowWindowAmberMat);
      g.add(slab);
      slabs.push({ slab, phase: (s / 3) * Math.PI * 2 });
    }

    worldGroup.add(g);
    animatedProps.push((t) => {
      core.rotation.y = t * 1.2;
      core.position.y = 2.65 + Math.sin(t * 2.0) * 0.15;
      for (const item of slabs) {
        const a = t * 0.75 + item.phase;
        item.slab.position.set(Math.cos(a) * 1.55, 2.65 + Math.sin(t * 1.8 + item.phase) * 0.12, Math.sin(a) * 1.55);
        item.slab.rotation.y = -a + Math.PI / 2;
      }
    });
  })();

  // (6) NW Starlight Spire (-29, 0, -25) & NE Alchemist Belfry (29, 0, -25)
  function buildOutpostTower(x, z, isBelfry) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    addContactShadow(x, z, 8.5);

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 0.9, 6), limestoneMat);
    plinth.position.y = 0.45;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    g.add(plinth);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.95, 7.6, 6), stoneWallMat);
    shaft.position.y = 4.7;
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    g.add(shaft);

    const balcony = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 2.8, 0.5, 6), brassMat);
    balcony.position.y = 8.6;
    balcony.castShadow = true;
    g.add(balcony);

    const belfryTop = new THREE.Mesh(new THREE.ConeGeometry(2.85, 3.8, 6), darkSlateRoofMat);
    belfryTop.position.y = 12.6;
    belfryTop.castShadow = true;
    g.add(belfryTop);

    for (let c = 0; c < 6; c++) {
      const a = (c / 6) * Math.PI * 2;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 2.4, 8), limestoneMat);
      col.position.set(Math.cos(a) * 2.3, 9.9, Math.sin(a) * 2.3);
      col.castShadow = true;
      g.add(col);
    }

    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.85, 0),
      isBelfry ? glowWindowCyanMat : glowWindowVioletMat
    );
    core.scale.set(0.8, 1.45, 0.8);
    core.position.y = 9.9;
    g.add(core);

    const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.06, 6, 28), brassMat);
    orbit.position.y = 9.9;
    orbit.rotation.x = Math.PI * 0.38;
    g.add(orbit);

    worldGroup.add(g);
    animatedProps.push((t) => {
      core.rotation.y = t * 0.9;
      orbit.rotation.y = t * (isBelfry ? 0.7 : -0.7);
    });
  }
  buildOutpostTower(-29.0, -25.0, false);
  buildOutpostTower(29.0, -25.0, true);

  // (7) South Starlight Arrival Archway & Overlook Braziers (0, 0, 39)
  (function buildSouthArrivalArch() {
    const g = new THREE.Group();
    g.position.set(0, 0, 39.0);
    addContactShadow(-4.2, 39.0, 4.4);
    addContactShadow(4.2, 39.0, 4.4);

    for (const side of [-1, 1]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(2.2, 7.6, 2.2), stoneWallMat);
      pier.position.set(side * 4.2, 3.8, 0);
      pier.castShadow = true;
      pier.receiveShadow = true;
      g.add(pier);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.6, 2.6), brassMat);
      cap.position.set(side * 4.2, 7.8, 0);
      cap.castShadow = true;
      g.add(cap);
    }

    const archLintel = new THREE.Mesh(new THREE.BoxGeometry(11.4, 1.4, 2.1), limestoneMat);
    archLintel.position.set(0, 8.4, 0);
    archLintel.castShadow = true;
    archLintel.receiveShadow = true;
    g.add(archLintel);

    const crest = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.14, 8, 28), brassMat);
    crest.position.set(0, 10.1, 0);
    g.add(crest);
    const crestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), glowWindowCyanMat);
    crestCore.position.set(0, 10.1, 0);
    g.add(crestCore);

    // Twin Cosmic Braziers at (±7.8, 0, 38.0)
    for (const side of [-1, 1]) {
      const bx = side * 7.8;
      addContactShadow(bx, 38.0, 3.0);
      const bStand = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, 1.6, 8), limestoneMat);
      bStand.position.set(bx, 0.8, 38.0);
      bStand.castShadow = true;
      const bBowl = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.65, 0.65, 12), brassMat);
      bBowl.position.set(bx, 1.85, 38.0);
      bBowl.castShadow = true;
      const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), glowWindowCyanMat);
      flame.scale.set(0.8, 1.6, 0.8);
      flame.position.set(bx, 2.65, 38.0);
      worldGroup.add(bStand, bBowl, flame);
      addLightPool(bx, 38.0, '#22d3ee', 5.8, 0.34);
    }

    worldGroup.add(g);
    animatedProps.push((t) => {
      crestCore.rotation.y = t * 1.1;
    });
  })();

  // =====================================================================
  // 5B. 12 盞星光路燈 + 8 張雕花石椅（豐富步道與廣場細節）
  // =====================================================================
  const lampPositions = [
    [-3.6, 16.0], [3.6, 16.0], [-3.6, 4.0], [3.6, 4.0], [-3.6, -18.0], [3.6, -18.0],
    [-19.0, -9.2], [19.0, -9.2],
    [-7.0, -13.0], [7.0, -13.0], [-7.0, 1.0], [7.0, 1.0],
  ];
  for (const [lx, lz] of lampPositions) {
    addContactShadow(lx, lz, 1.6);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.24, 4.1, 8), brassMat);
    pole.position.set(lx, 2.05, lz);
    pole.castShadow = true;
    const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), glowWindowAmberMat);
    lantern.position.set(lx, 4.35, lz);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.35, 6), brassMat);
    cap.position.set(lx, 4.72, lz);
    worldGroup.add(pole, lantern, cap);
    addLightPool(lx, lz, '#fbbf24', 4.6, 0.24);
  }

  const benchSpecs = [
    { x: -5.8, z: -10.8, ry: Math.PI * 0.25 },
    { x: 5.8, z: -10.8, ry: -Math.PI * 0.25 },
    { x: -5.8, z: -1.2, ry: Math.PI * 0.75 },
    { x: 5.8, z: -1.2, ry: -Math.PI * 0.75 },
    { x: 28.8, z: -11.5, ry: 0 },
    { x: 28.8, z: -0.5, ry: Math.PI },
    { x: -28.8, z: -11.5, ry: 0 },
    { x: -28.8, z: -0.5, ry: Math.PI },
  ];
  for (const b of benchSpecs) {
    const bg = new THREE.Group();
    bg.position.set(b.x, 0, b.z);
    bg.rotation.y = b.ry;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.16, 0.65), limestoneMat);
    seat.position.y = 0.54;
    seat.castShadow = true;
    seat.receiveShadow = true;
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.54, 0.58), brassMat);
    legL.position.set(-0.7, 0.27, 0);
    legL.castShadow = true;
    const legR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.54, 0.58), brassMat);
    legR.position.set(0.7, 0.27, 0);
    legR.castShadow = true;
    bg.add(seat, legL, legR);
    worldGroup.add(bg);
  }

  // =====================================================================
  // 5C. 化學主題核心地標（6 座燒瓶燈塔、5 座分子／DNA 雕塑、2 座波耳原子碑）
  // =====================================================================
  const baseHexGeo = createBeveledHexGeometry(1.45, 0.42, 0.07);
  const topHexGeo = createBeveledHexGeometry(1.18, 0.3, 0.06);

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#e6f7ff',
    roughness: 0.05,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    iridescence: 0.65,
    iridescenceIOR: 1.4,
    reflectivity: 1.0,
    envMapIntensity: 2.2,
    transparent: true,
    opacity: 0.32,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  function createLabFlaskMonument(x, z, liquidColor, glowColor) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    addContactShadow(x, z, 4.2);

    const base = new THREE.Mesh(baseHexGeo, limestoneMat);
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);

    const midCol = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.08, 0.72, 6), limestoneMat);
    midCol.position.y = 0.74;
    midCol.castShadow = true;
    midCol.receiveShadow = true;
    g.add(midCol);

    const cap = new THREE.Mesh(topHexGeo, limestoneMat);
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
      emissiveIntensity: 0.62,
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

    addLightPool(x, z, glowColor, 7.6, 0.34);

    const bubbles = [];
    const bubbleMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.78 });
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
    animatedProps.push((t) => {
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

  const bondMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.28, metalness: 0.72 });
  const atomMats = {
    O: new THREE.MeshStandardMaterial({ color: '#e63946', roughness: 0.2, metalness: 0.12 }),
    H: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.2, metalness: 0.08 }),
    C: new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.24, metalness: 0.18 }),
    N: new THREE.MeshStandardMaterial({ color: '#3b82f6', roughness: 0.2, metalness: 0.12 }),
    P: new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#d97706', emissiveIntensity: 0.35, roughness: 0.2 }),
  };

  function createMoleculeMonument(x, z, type) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    addContactShadow(x, z, 3.8);

    const base = new THREE.Mesh(baseHexGeo, limestoneMat);
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.92, 1.0, 6), limestoneMat);
    col.position.y = 0.82;
    col.castShadow = true;
    col.receiveShadow = true;
    g.add(col);

    const molPivot = new THREE.Group();
    molPivot.position.y = 2.65;
    g.add(molPivot);

    function addAtom(el, pos, r) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), atomMats[el]);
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
    } else if (type === 'DNA') {
      // Glowing Double-Helix DNA Sculpture
      for (let step = 0; step < 9; step++) {
        const y = -1.1 + step * 0.32;
        const ang = step * 0.65;
        const p1 = new THREE.Vector3(Math.cos(ang) * 0.68, y, Math.sin(ang) * 0.68);
        const p2 = new THREE.Vector3(-Math.cos(ang) * 0.68, y, -Math.sin(ang) * 0.68);
        addAtom(step % 2 === 0 ? 'P' : 'N', p1, 0.17);
        addAtom(step % 2 === 0 ? 'N' : 'O', p2, 0.17);
        addBond(p1, p2, 0.045);
      }
    } else {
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
    animatedProps.push((t) => {
      molPivot.position.y = 2.65 + Math.sin(t * 1.15 + phase) * 0.11;
      molPivot.rotation.y = t * 0.38 + phase;
    });
  }

  function createBohrAtomMonument(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    addContactShadow(x, z, 3.6);

    const base = new THREE.Mesh(baseHexGeo, limestoneMat);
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
        emissiveIntensity: 0.55,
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
    animatedProps.push((t) => {
      for (const o of orbits) {
        const a = t * o.speed + o.phase;
        o.electron.position.set(Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0);
      }
    });
  }

  // 6 Giant Lab Flask Monuments flanking Boulevards
  createLabFlaskMonument(-4.4, 10.0, '#14b8a6', '#2dd4bf');
  createLabFlaskMonument(4.4, 10.0, '#f59e0b', '#fbbf24');
  createLabFlaskMonument(-4.4, -22.5, '#0ea5e9', '#38bdf8');
  createLabFlaskMonument(4.4, -22.5, '#14b8a6', '#34f5c5');
  createLabFlaskMonument(-21.5, -2.8, '#a855f7', '#c084fc');
  createLabFlaskMonument(21.5, -2.8, '#f59e0b', '#fbbf24');

  // 5 Giant 3D Molecule Sculptures
  createMoleculeMonument(-18.5, 11.0, 'H2O');
  createMoleculeMonument(18.5, 11.0, 'BENZENE');
  createMoleculeMonument(-19.5, -15.5, 'CH4');
  createMoleculeMonument(19.5, -15.5, 'CO2');
  createMoleculeMonument(0.0, 31.5, 'DNA');

  // 2 Bohr Atom Monuments framing Northern Sanctuary Plaza
  createBohrAtomMonument(-10.5, -28.5);
  createBohrAtomMonument(10.5, -28.5);

  // =====================================================================
  // 6. 24 座發光倒角六角晶體群（遠離道路、廣場與建築）
  // =====================================================================
  const crystalThemes = [
    { color: '#38bdf8', emissive: '#0284c7' },
    { color: '#a855f7', emissive: '#7e22ce' },
    { color: '#2dd4bf', emissive: '#0f766e' },
    { color: '#fbbf24', emissive: '#b45309' },
  ];
  const crystalMats = crystalThemes.map(
    (theme) =>
      new THREE.MeshPhysicalMaterial({
        map: textures.crystal.map,
        normalMap: textures.crystal.normalMap,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughnessMap: textures.crystal.roughnessMap,
        color: theme.color,
        emissive: theme.emissive,
        emissiveIntensity: 0.85,
        roughness: 0.14,
        metalness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        iridescence: 0.65,
        envMapIntensity: 1.8,
      })
  );
  const hexPrismGeo = createBeveledHexGeometry(0.38, 1.45, 0.06);

  for (let i = 0; i < 32; i++) {
    const angle = (i / 32) * Math.PI * 2 + 0.18;
    const dist = 14 + (i % 4) * 10.5;
    const cx = Math.cos(angle) * dist;
    const cz = Math.sin(angle) * dist;
    if (isNearPathOrGate(cx, cz, 2.2)) continue;

    const cMat = crystalMats[i % crystalMats.length];
    const cluster = new THREE.Group();
    cluster.position.set(cx, 0, cz);
    addContactShadow(cx, cz, 2.8);

    const shardCount = 3 + (i % 3);
    for (let s = 0; s < shardCount; s++) {
      const shard = new THREE.Mesh(hexPrismGeo, cMat);
      const hScale = 0.6 + ((s + i) % 3) * 0.38;
      shard.scale.set(0.68 + (s % 2) * 0.24, hScale, 0.68 + (s % 2) * 0.24);
      shard.position.set((s - 1) * 0.28, 0, ((s % 2) - 0.5) * 0.28);
      shard.rotation.set((rand() - 0.5) * 0.32, rand() * Math.PI, (rand() - 0.5) * 0.32);
      shard.castShadow = true;
      shard.receiveShadow = true;
      cluster.add(shard);
    }
    worldGroup.add(cluster);
  }

  // =====================================================================
  // 7. 外圍星夜林帶（84 棵投影樹木，保持北側聖殿與深空天體視線通透）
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
    color: '#4ea860',
    roughness: 0.82,
  });
  const oakLeafMat2 = new THREE.MeshStandardMaterial({
    map: textures.foliage.map,
    normalMap: textures.foliage.normalMap,
    color: '#3c8d52',
    roughness: 0.84,
  });
  const pineLeafMat = new THREE.MeshStandardMaterial({
    map: textures.foliage.map,
    normalMap: textures.foliage.normalMap,
    color: '#2c6e58',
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
      cone.receiveShadow = true;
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
      sphere.receiveShadow = true;
      g.add(sphere);
    }
    g.scale.setScalar(scale);
    return g;
  }

  const treeCount = 84;
  for (let i = 0; i < treeCount; i++) {
    const angle = (i / treeCount) * Math.PI * 2 + (rand() - 0.5) * 0.06;
    const isInner = i % 5 === 0;
    const dist = isInner ? 49.0 + rand() * 7.5 : 62.5 + rand() * 8.5;
    const tx = Math.cos(angle) * dist;
    const tz = Math.sin(angle) * dist;

    if (isInner && isNearPathOrGate(tx, tz, 4.5)) continue;
    // Keep Northern Sanctuary horizon open for Gate & celestial sky bodies
    if (Math.abs(tx) < 16 && tz < -36 && tz > -74) continue;
    // Keep East Observatory & West Conservatory flanks clear
    if (Math.abs(tz + 6.0) < 10 && Math.abs(tx) > 30 && Math.abs(tx) < 52) continue;

    const scale = 0.9 + rand() * 0.65;
    const tree = i % 2 === 0 ? createOakTree(scale) : createPineTree(scale);
    tree.position.set(tx, 0, tz);
    tree.rotation.y = rand() * Math.PI * 2;
    worldGroup.add(tree);
    if (isInner) addContactShadow(tx, tz, 3.2 * scale);
  }

  // =====================================================================
  // 8. InstancedMesh 立體微風草叢（1000 叢分布於擴大草原）
  // =====================================================================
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

  const maxGrassCount = 1000;
  const grassMesh = new THREE.InstancedMesh(grassTuftGeo, windGrassMat, maxGrassCount);
  grassMesh.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const grassColor = new THREE.Color();
  const grassPalette = ['#4b9454', '#58a35e', '#3e844a', '#64ae66', '#468d50'];
  let placedGrass = 0;
  let attempts = 0;
  while (placedGrass < maxGrassCount && attempts < 4500) {
    attempts++;
    const r = 8.0 + Math.pow(rand(), 0.72) * 48.0;
    const theta = rand() * Math.PI * 2;
    const gx = Math.cos(theta) * r;
    const gz = Math.sin(theta) * r;
    if (isNearPathOrGate(gx, gz, 0.25)) continue;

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

  // =====================================================================
  // 9. 220 朵微發光星夜五瓣花叢
  // =====================================================================
  const flowerCount = 220;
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
  const flowerMat = new THREE.MeshStandardMaterial({
    roughness: 0.55,
    metalness: 0.04,
    emissive: '#1e293b',
    emissiveIntensity: 0.18,
    side: THREE.DoubleSide,
  });
  const flowerMesh = new THREE.InstancedMesh(flowerPetalGeo, flowerMat, flowerCount);

  const flowerCenterGeo = new THREE.SphereGeometry(0.06, 6, 6);
  const flowerCenterMat = new THREE.MeshStandardMaterial({
    color: '#ffd43b',
    emissive: '#f59e0b',
    emissiveIntensity: 0.35,
    roughness: 0.4,
  });
  const flowerCenterMesh = new THREE.InstancedMesh(flowerCenterGeo, flowerCenterMat, flowerCount);

  const flowerColors = ['#f9a8d4', '#fde68a', '#e0f2fe', '#a5f3fc', '#ddd6fe'];
  let placedFlowers = 0;
  attempts = 0;
  while (placedFlowers < flowerCount && attempts < 1400) {
    attempts++;
    const r = 9.0 + rand() * 45.0;
    const theta = rand() * Math.PI * 2;
    const fx = Math.cos(theta) * r;
    const fz = Math.sin(theta) * r;
    if (isNearPathOrGate(fx, fz, 0.4)) continue;

    const fy = 0.16 + rand() * 0.1;
    const sc = 0.7 + rand() * 0.55;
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

  // =====================================================================
  // 10. 240 顆星塵微粒 ＋ 140 隻暖金螢火蟲 ＋ 工坊煙囪星塵煙霧 ＋ 3 道體積星光光束
  // =====================================================================
  const moteCount = 240;
  const motePositions = new Float32Array(moteCount * 3);
  const motePhases = new Float32Array(moteCount);
  for (let i = 0; i < moteCount; i++) {
    const r = Math.sqrt(rand()) * 56;
    const a = rand() * Math.PI * 2;
    motePositions[i * 3] = Math.cos(a) * r;
    motePositions[i * 3 + 1] = 0.8 + rand() * 12.2;
    motePositions[i * 3 + 2] = Math.sin(a) * r;
    motePhases[i] = rand() * Math.PI * 2;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const moteMat = new THREE.PointsMaterial({
    map: glowTex,
    color: '#bae6fd',
    size: 0.36,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const chemMotes = new THREE.Points(moteGeo, moteMat);
  worldGroup.add(chemMotes);

  // 140 Warm Golden-Amber Fireflies drifting gently across gardens and pools
  const fireflyCount = 140;
  const fireflyPos = new Float32Array(fireflyCount * 3);
  const fireflyBase = new Float32Array(fireflyCount * 3);
  const fireflyPhase = new Float32Array(fireflyCount);
  for (let i = 0; i < fireflyCount; i++) {
    const r = 7 + Math.sqrt(rand()) * 47;
    const a = rand() * Math.PI * 2;
    const fx = Math.cos(a) * r;
    const fy = 0.6 + rand() * 4.6;
    const fz = Math.sin(a) * r;
    fireflyBase[i * 3] = fx;
    fireflyBase[i * 3 + 1] = fy;
    fireflyBase[i * 3 + 2] = fz;
    fireflyPos[i * 3] = fx;
    fireflyPos[i * 3 + 1] = fy;
    fireflyPos[i * 3 + 2] = fz;
    fireflyPhase[i] = rand() * Math.PI * 2;
  }
  const fireflyGeo = new THREE.BufferGeometry();
  fireflyGeo.setAttribute('position', new THREE.BufferAttribute(fireflyPos, 3));
  const fireflyMat = new THREE.PointsMaterial({
    map: glowTex,
    color: '#fde68a',
    size: 0.28,
    transparent: true,
    opacity: 0.86,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  worldGroup.add(new THREE.Points(fireflyGeo, fireflyMat));

  // 24 Rising Stardust Wisps above SE Space Alchemy Workshop chimney
  const wispCount = 24;
  const wispPos = new Float32Array(wispCount * 3);
  const wispPhase = new Float32Array(wispCount);
  for (let i = 0; i < wispCount; i++) {
    wispPhase[i] = (i / wispCount) * 6.5;
    wispPos[i * 3] = 29.8 + (rand() - 0.5) * 0.6;
    wispPos[i * 3 + 1] = 9.6 + wispPhase[i];
    wispPos[i * 3 + 2] = 18.4 + (rand() - 0.5) * 0.6;
  }
  const wispGeo = new THREE.BufferGeometry();
  wispGeo.setAttribute('position', new THREE.BufferAttribute(wispPos, 3));
  const wispMat = new THREE.PointsMaterial({
    map: glowTex,
    color: '#e0f2fe',
    size: 0.52,
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  worldGroup.add(new THREE.Points(wispGeo, wispMat));

  // 3 Extra Volumetric Starlight Shafts (Central Plaza, Conservatory Dome, Periodic Gazebo)
  const { material: worldBeamMat, uniforms: worldBeamUniforms } = createSunbeamMaterial();
  worldBeamUniforms.uIntensity.value = 0.15;
  const landmarkBeams = [
    { x: 0, y: 12, z: -6, rTop: 1.4, rBot: 4.8, h: 24, rx: 0.2, rz: 0.32 },
    { x: -38, y: 14, z: -6, rTop: 1.6, rBot: 5.2, h: 28, rx: 0.18, rz: 0.34 },
    { x: -31, y: 13, z: 21, rTop: 1.2, rBot: 4.2, h: 25, rx: 0.22, rz: 0.3 },
  ];
  for (const lb of landmarkBeams) {
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(lb.rTop, lb.rBot, lb.h, 18, 1, true),
      worldBeamMat
    );
    shaft.position.set(lb.x, lb.y, lb.z);
    shaft.rotation.set(lb.rx, 0, lb.rz);
    worldGroup.add(shaft);
  }

  return {
    worldGroup,
    glowTex,
    setGrassDensity(ultra) {
      grassMesh.count = ultra ? placedGrass : Math.floor(placedGrass * 0.55);
    },
    update(elapsed, dt) {
      grassUniforms.uTime.value = elapsed;
      waterUniforms.uTime.value = elapsed;
      conduitUniforms.uTime.value = elapsed;
      worldBeamUniforms.uTime.value = elapsed;

      centralPlazaLight.intensity = 3.4 + Math.sin(elapsed * 2.2) * 0.25;
      eastPlazaLight.intensity = 3.2 + Math.sin(elapsed * 1.9 + 1.2) * 0.22;
      westPlazaLight.intensity = 3.4 + Math.sin(elapsed * 2.4 + 2.4) * 0.25;

      for (const fn of animatedProps) {
        fn(elapsed);
      }

      const arr = moteGeo.attributes.position.array;
      for (let i = 0; i < moteCount; i++) {
        arr[i * 3 + 1] += dt * (0.14 + (i % 5) * 0.025);
        arr[i * 3] += Math.sin(elapsed * 0.5 + motePhases[i]) * dt * 0.1;
        if (arr[i * 3 + 1] > 13.0) {
          arr[i * 3 + 1] = 0.7;
        }
      }
      moteGeo.attributes.position.needsUpdate = true;

      const fArr = fireflyGeo.attributes.position.array;
      for (let i = 0; i < fireflyCount; i++) {
        const ph = fireflyPhase[i];
        fArr[i * 3] = fireflyBase[i * 3] + Math.sin(elapsed * 0.8 + ph) * 0.75;
        fArr[i * 3 + 1] = fireflyBase[i * 3 + 1] + Math.sin(elapsed * 1.4 + ph * 1.3) * 0.38;
        fArr[i * 3 + 2] = fireflyBase[i * 3 + 2] + Math.cos(elapsed * 0.75 + ph) * 0.75;
      }
      fireflyGeo.attributes.position.needsUpdate = true;

      const wArr = wispGeo.attributes.position.array;
      for (let i = 0; i < wispCount; i++) {
        const cycle = ((elapsed * 0.85 + wispPhase[i]) % 6.5) / 6.5;
        wArr[i * 3] = 29.8 + Math.sin(elapsed * 1.6 + wispPhase[i]) * (0.25 + cycle * 0.65);
        wArr[i * 3 + 1] = 9.6 + cycle * 6.5;
        wArr[i * 3 + 2] = 18.4 + Math.cos(elapsed * 1.3 + wispPhase[i]) * (0.25 + cycle * 0.55);
      }
      wispGeo.attributes.position.needsUpdate = true;
    },
  };
}
