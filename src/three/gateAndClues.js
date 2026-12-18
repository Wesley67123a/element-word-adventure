import * as THREE from 'three';
import { GATE_POS } from './worldBuilder.js';
import { createAncientPbrTextures } from './ancientPbrTextures.js';
import {
  drawGateMarqueeCanvas,
  createRiddleSignTexture,
  createBaconTexture,
  createLatteArtTexture,
} from './textures.js';
import { createPortalVortexMaterial, createEnergyConduitMaterial } from './shaders.js';

/**
 * 程式化超寫實成熟香蕉外皮 PBR 貼圖（真實金黃漸層、莖部淡綠過渡、梅花糖斑、輕微碰撞瘀痕、縱向纖維與濕潤蠟質高光）
 */
let cachedBananaMaterials = null;
function getRealisticBananaMaterials() {
  if (cachedBananaMaterials) return cachedBananaMaterials;

  const w = 512;
  const h = 512;
  const peelCanvas = document.createElement('canvas');
  peelCanvas.width = w;
  peelCanvas.height = h;
  const ctx = peelCanvas.getContext('2d');

  // Base vertical gradient: green-tinted neck at top (v=1/y=0) -> rich golden yellow body -> slightly darkened tip
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, '#7c9a2e');
  grad.addColorStop(0.09, '#c7c52a');
  grad.addColorStop(0.22, '#f4cf2e');
  grad.addColorStop(0.55, '#f6c51d');
  grad.addColorStop(0.84, '#e5a817');
  grad.addColorStop(0.95, '#9d6b18');
  grad.addColorStop(1.0, '#44280e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Fine longitudinal banana peel striations & ridge shading
  for (let x = 0; x < w; x += 2) {
    const ridge = Math.sin((x / w) * Math.PI * 10);
    const alpha = ridge > 0 ? 0.065 : 0.05;
    ctx.fillStyle = ridge > 0 ? `rgba(255, 248, 196, ${alpha})` : `rgba(120, 74, 12, ${alpha})`;
    ctx.fillRect(x, 0, 2, h);
  }

  // Deterministic pseudo-random helper
  let seed = 1337;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Subtle soft brown bruise patches along ridges
  for (let i = 0; i < 16; i++) {
    const bx = rnd() * w;
    const by = 60 + rnd() * (h - 130);
    const rx = 10 + rnd() * 24;
    const ry = 18 + rnd() * 44;
    const bg = ctx.createRadialGradient(bx, by, 1, bx, by, Math.max(rx, ry));
    bg.addColorStop(0, 'rgba(92, 52, 16, 0.42)');
    bg.addColorStop(0.55, 'rgba(130, 78, 22, 0.20)');
    bg.addColorStop(1, 'rgba(130, 78, 22, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.ellipse(bx, by, rx, ry, (rnd() - 0.5) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Authentic ripe sugar freckles & dark brown speckles
  for (let i = 0; i < 240; i++) {
    const sx = rnd() * w;
    const sy = 45 + rnd() * (h - 90);
    const sr = 1.2 + rnd() * 3.6;
    const op = 0.25 + rnd() * 0.55;
    ctx.fillStyle = `rgba(68, 36, 12, ${op.toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(sx, sy, sr, sr * (1.1 + rnd() * 0.9), rnd() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  const peelTex = new THREE.CanvasTexture(peelCanvas);
  peelTex.colorSpace = THREE.SRGBColorSpace;
  peelTex.anisotropy = 8;

  // Inner peel fibrous pale-cream texture
  const innerCanvas = document.createElement('canvas');
  innerCanvas.width = 256;
  innerCanvas.height = 256;
  const ictx = innerCanvas.getContext('2d');
  const igrad = ictx.createLinearGradient(0, 0, 0, 256);
  igrad.addColorStop(0, '#f5ecc8');
  igrad.addColorStop(0.6, '#fff8de');
  igrad.addColorStop(1, '#e8d9a4');
  ictx.fillStyle = igrad;
  ictx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 3) {
    ictx.fillStyle = x % 6 === 0 ? 'rgba(210,185,120,0.18)' : 'rgba(255,255,245,0.22)';
    ictx.fillRect(x, 0, 1.5, 256);
  }
  const innerTex = new THREE.CanvasTexture(innerCanvas);
  innerTex.colorSpace = THREE.SRGBColorSpace;

  // Juicy glistening banana flesh texture
  const fleshCanvas = document.createElement('canvas');
  fleshCanvas.width = 256;
  fleshCanvas.height = 256;
  const fctx = fleshCanvas.getContext('2d');
  const fgrad = fctx.createLinearGradient(0, 0, 256, 0);
  fgrad.addColorStop(0, '#f7e5ab');
  fgrad.addColorStop(0.5, '#fff6d1');
  fgrad.addColorStop(1, '#f4de9c');
  fctx.fillStyle = fgrad;
  fctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 4) {
    fctx.fillStyle = 'rgba(235, 205, 130, 0.16)';
    fctx.fillRect(x, 0, 1.5, 256);
  }
  // Subtle natural moist moisture sheen & micro-specks
  for (let i = 0; i < 90; i++) {
    fctx.fillStyle = 'rgba(180, 145, 78, 0.14)';
    fctx.beginPath();
    fctx.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 1.5, 0, Math.PI * 2);
    fctx.fill();
  }
  const fleshTex = new THREE.CanvasTexture(fleshCanvas);
  fleshTex.colorSpace = THREE.SRGBColorSpace;

  cachedBananaMaterials = {
    peelMat: new THREE.MeshPhysicalMaterial({
      map: peelTex,
      roughness: 0.28,
      metalness: 0.02,
      clearcoat: 0.85,
      clearcoatRoughness: 0.16,
      sheen: 0.28,
      sheenColor: new THREE.Color('#fff2b2'),
    }),
    innerPeelMat: new THREE.MeshStandardMaterial({
      map: innerTex,
      roughness: 0.62,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
    fleshMat: new THREE.MeshPhysicalMaterial({
      map: fleshTex,
      color: '#fff6d4',
      roughness: 0.14,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      sheen: 0.35,
      sheenColor: new THREE.Color('#ffffff'),
    }),
    stemMat: new THREE.MeshStandardMaterial({ color: '#586b21', roughness: 0.78 }),
    tipMat: new THREE.MeshStandardMaterial({ color: '#331c0b', roughness: 0.9 }),
  };
  return cachedBananaMaterials;
}

/**
 * sculpt 單根具真實 5 稜角與自然弧度的立體香蕉幾何（非塑膠圓管）
 */
function createSculptedBananaGeometry(curve, tubularSegs = 28, radialSegs = 15, baseRadius = 0.22) {
  const geo = new THREE.TubeGeometry(curve, tubularSegs, baseRadius, radialSegs, false);
  const pos = geo.attributes.position;
  const ringVerts = radialSegs + 1;

  for (let i = 0; i < pos.count; i++) {
    const ringIdx = Math.floor(i / ringVerts);
    const segIdx = i % ringVerts;
    const t = ringIdx / tubularSegs;
    const angle = (segIdx / radialSegs) * Math.PI * 2;

    // Realistic banana silhouette: tapered neck (t->0), plump middle, tapered tip (t->1)
    let profile = Math.sin(Math.pow(t, 0.82) * Math.PI);
    profile = 0.24 + Math.pow(Math.max(0, profile), 0.72) * 0.92;
    if (t < 0.09) profile *= 0.68 + (t / 0.09) * 0.32;
    if (t > 0.93) profile *= 1.0 - ((t - 0.93) / 0.07) * 0.68;

    // Authentic 5-sided longitudinal banana ridges
    const ridge = 1.0 + Math.cos(angle * 5) * 0.075;
    const scale = profile * ridge;

    const center = curve.getPointAt(Math.min(1, t));
    pos.setXYZ(
      i,
      center.x + (pos.getX(i) - center.x) * scale,
      center.y + (pos.getY(i) - center.y) * scale,
      center.z + (pos.getZ(i) - center.z) * scale
    );
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * 建立正前方的「巨大太空未來感高科技傳送門」+「地圖中央與標本旁懸浮全息指引投影」+ 3D 靈感標本展示台
 */
export function buildGateAndClueArea(scene) {
  const pbr = createAncientPbrTextures(8);

  const gateGroup = new THREE.Group();
  gateGroup.position.copy(GATE_POS);
  scene.add(gateGroup);

  const steelMat = new THREE.MeshPhysicalMaterial({
    map: pbr.brushedSteel.map,
    normalMap: pbr.brushedSteel.normalMap,
    normalScale: new THREE.Vector2(1.2, 1.2),
    roughnessMap: pbr.brushedSteel.roughnessMap,
    color: '#cbd7e6',
    roughness: 0.26,
    metalness: 0.92,
    clearcoat: 0.55,
    envMapIntensity: 1.85,
  });

  const darkFrameMat = new THREE.MeshPhysicalMaterial({
    map: pbr.brushedSteel.map,
    normalMap: pbr.brushedSteel.normalMap,
    normalScale: new THREE.Vector2(1.25, 1.25),
    roughnessMap: pbr.brushedSteel.roughnessMap,
    color: '#1e2c42',
    roughness: 0.28,
    metalness: 0.92,
    clearcoat: 0.78,
    clearcoatRoughness: 0.12,
    envMapIntensity: 2.0,
  });

  const cleanPanelMat = new THREE.MeshStandardMaterial({
    color: '#dce8f6',
    roughness: 0.28,
    metalness: 0.35,
  });

  const energyGlassDoorMat = new THREE.MeshPhysicalMaterial({
    color: '#0c3b66',
    emissive: '#0284c7',
    emissiveIntensity: 0.55,
    transparent: true,
    opacity: 0.42,
    roughness: 0.06,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    depthWrite: false,
  });

  // Glowing electric-blue status & flowing conduit materials
  const statusMat = new THREE.MeshPhysicalMaterial({
    color: '#7dd3fc',
    emissive: '#0ea5e9',
    emissiveIntensity: 2.4,
    roughness: 0.08,
    clearcoat: 1.0,
  });

  const { material: conduitMat, uniforms: conduitUniforms } = createEnergyConduitMaterial('#38bdf8', '#e0f2fe');

  // Heavy futuristic alloy portal platform deck
  const threshold = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.34, 5.2), darkFrameMat);
  threshold.position.set(0, 0.17, 0.4);
  threshold.receiveShadow = true;
  gateGroup.add(threshold);

  const deckGlow = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.08, 0.22), statusMat);
  deckGlow.position.set(0, 0.35, 2.85);
  gateGroup.add(deckGlow);

  // Monumental Futuristic Alloy Circular Portal Ring (radius 5.1m!) + Heavy Armored Side Pylons
  const portalCenterY = 5.45;
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(5.15, 0.78, 16, 48), darkFrameMat);
  outerRing.position.set(0, portalCenterY, 0);
  outerRing.castShadow = true;
  outerRing.receiveShadow = true;
  gateGroup.add(outerRing);

  const innerBevelRing = new THREE.Mesh(new THREE.TorusGeometry(4.42, 0.22, 12, 48), steelMat);
  innerBevelRing.position.set(0, portalCenterY, 0.22);
  gateGroup.add(innerBevelRing);

  // Twin armored structural side pylons anchoring the giant portal ring
  for (const side of [-1, 1]) {
    const px = side * 5.65;
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(2.15, 10.6, 2.35), darkFrameMat);
    pillar.position.set(px, 5.3, 0);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    gateGroup.add(pillar);

    const armorPlate = new THREE.Mesh(new THREE.BoxGeometry(0.45, 9.8, 2.55), steelMat);
    armorPlate.position.set(px + side * 0.95, 5.3, 0);
    gateGroup.add(armorPlate);

    // Flowing blue energy conduit channel running up both massive portal pylons
    const flowStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 9.2), conduitMat);
    flowStrip.position.set(px, 5.3, 1.22);
    gateGroup.add(flowStrip);
  }

  // Dual counter-rotating holographic energy stabilizer rings surrounding the portal
  const holoRingOuter = new THREE.Mesh(
    new THREE.TorusGeometry(5.85, 0.075, 10, 64),
    new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending })
  );
  holoRingOuter.position.set(0, portalCenterY, 0.45);
  gateGroup.add(holoRingOuter);

  const holoRingInner = new THREE.Mesh(
    new THREE.TorusGeometry(4.55, 0.06, 10, 56),
    new THREE.MeshBasicMaterial({ color: '#34f5c5', transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending })
  );
  holoRingInner.position.set(0, portalCenterY, 0.55);
  gateGroup.add(holoRingInner);

  // 120 Orbiting Luminous Energy Particles spiraling around the giant space-station portal!
  const pGlowCanvas = document.createElement('canvas');
  pGlowCanvas.width = 64;
  pGlowCanvas.height = 64;
  const pCtx = pGlowCanvas.getContext('2d');
  const pGrad = pCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
  pGrad.addColorStop(0, 'rgba(255,255,255,1)');
  pGrad.addColorStop(0.4, 'rgba(56,189,248,0.85)');
  pGrad.addColorStop(1, 'rgba(56,189,248,0)');
  pCtx.fillStyle = pGrad;
  pCtx.fillRect(0, 0, 64, 64);
  const portalGlowTex = new THREE.CanvasTexture(pGlowCanvas);
  portalGlowTex.colorSpace = THREE.SRGBColorSpace;

  const portalPartCount = 120;
  const portalPartPos = new Float32Array(portalPartCount * 3);
  const portalPartMeta = [];
  for (let i = 0; i < portalPartCount; i++) {
    const angle = (i / portalPartCount) * Math.PI * 2;
    const rad = 4.35 + Math.random() * 2.15;
    const speed = (0.35 + Math.random() * 0.55) * (i % 2 === 0 ? 1 : -1);
    const zOff = (Math.random() - 0.5) * 2.2;
    portalPartMeta.push({ angle, rad, speed, zOff, phase: Math.random() * Math.PI * 2 });
    portalPartPos[i * 3] = Math.cos(angle) * rad;
    portalPartPos[i * 3 + 1] = portalCenterY + Math.sin(angle) * rad;
    portalPartPos[i * 3 + 2] = zOff;
  }
  const portalPartGeo = new THREE.BufferGeometry();
  portalPartGeo.setAttribute('position', new THREE.BufferAttribute(portalPartPos, 3));
  const portalParticles = new THREE.Points(
    portalPartGeo,
    new THREE.PointsMaterial({
      map: portalGlowTex,
      color: '#7dd3fc',
      size: 0.42,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  gateGroup.add(portalParticles);

  const gateLight = new THREE.PointLight('#38bdf8', 18.0, 42, 1.35);
  gateLight.position.set(0, portalCenterY, 3.8);
  gateGroup.add(gateLight);

  // Floating Translucent Holographic Password & Unlock Projection above the Giant Portal!
  const marqueeCanvas = document.createElement('canvas');
  marqueeCanvas.width = 1024;
  marqueeCanvas.height = 320;
  const marqueeTex = new THREE.CanvasTexture(marqueeCanvas);
  marqueeTex.colorSpace = THREE.SRGBColorSpace;
  marqueeTex.anisotropy = 8;

  const marqueeGroup = new THREE.Group();
  marqueeGroup.position.set(0, 12.15, 1.25);
  gateGroup.add(marqueeGroup);

  const marqueeScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(9.6, 3.0),
    new THREE.MeshBasicMaterial({
      map: marqueeTex,
      transparent: true,
      opacity: 0.96,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  marqueeGroup.add(marqueeScreen);

  const marqueeHoloGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(9.8, 3.12),
    new THREE.MeshBasicMaterial({
      map: marqueeTex,
      color: '#38bdf8',
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  marqueeHoloGlow.position.z = 0.24;
  marqueeGroup.add(marqueeHoloGlow);

  // Translucent Blue Energy Containment Doors (open cleanly when password unlocks!)
  const doorWidth = 4.2;
  const doorHeight = 8.4;
  const doorDepth = 0.16;

  const leftDoorPivot = new THREE.Group();
  leftDoorPivot.position.set(-4.2, 0.4, 0.2);
  gateGroup.add(leftDoorPivot);

  const rightDoorPivot = new THREE.Group();
  rightDoorPivot.position.set(4.2, 0.4, 0.2);
  gateGroup.add(rightDoorPivot);

  function buildCleanroomDoorLeaf(side) {
    const leaf = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(doorWidth, doorHeight, doorDepth), energyGlassDoorMat);
    body.position.set(side * (doorWidth / 2), doorHeight / 2, 0);
    leaf.add(body);

    const lockLine = new THREE.Mesh(new THREE.BoxGeometry(0.12, doorHeight - 0.6, 0.22), statusMat);
    lockLine.position.set(side * (doorWidth - 0.08), doorHeight / 2, 0);
    leaf.add(lockLine);
    return leaf;
  }

  leftDoorPivot.add(buildCleanroomDoorLeaf(1));
  rightDoorPivot.add(buildCleanroomDoorLeaf(-1));

  // Giant Swirling Holographic Energy Vortex inside the Portal Ring!
  const { material: portalMat, uniforms: portalUniforms } = createPortalVortexMaterial();
  const portalPlane = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 9.2), portalMat);
  portalPlane.position.set(0, portalCenterY, -0.15);
  gateGroup.add(portalPlane);

  const portalFloorRing = new THREE.Mesh(
    new THREE.RingGeometry(2.6, 3.85, 48),
    new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.38,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  portalFloorRing.rotation.x = -Math.PI / 2;
  portalFloorRing.position.set(0, 0.38, 0.4);
  gateGroup.add(portalFloorRing);

  // =========================================================================
  // 懸浮全息投影指引板（漂浮在地圖中央位置 + 標本台旁，完全取代實體牌子！）
  // =========================================================================
  const signFaceMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0.94,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const signHoloDepthMat = new THREE.MeshBasicMaterial({
    color: '#38bdf8',
    transparent: true,
    opacity: 0.14,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  function createFloatingHoloBoard(w, h) {
    const grp = new THREE.Group();

    const mainPlane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), signFaceMat);
    grp.add(mainPlane);

    const depthPlane = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.01, h * 1.01), signHoloDepthMat);
    depthPlane.position.z = -0.06;
    grp.add(depthPlane);

    // Subtle sweeping horizontal holographic scanline bar
    const scanBar = new THREE.Mesh(
      new THREE.PlaneGeometry(w * 0.94, h * 0.05),
      new THREE.MeshBasicMaterial({
        color: '#bae6fd',
        transparent: true,
        opacity: 0.18,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    scanBar.position.z = 0.2;
    grp.add(scanBar);

    // Subtle glowing holographic emitter ring below the floating projection
    const emitterHalo = new THREE.Mesh(
      new THREE.TorusGeometry(w * 0.3, 0.025, 8, 36),
      new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending })
    );
    emitterHalo.rotation.x = Math.PI / 2;
    emitterHalo.position.y = -(h * 0.5 + 0.35);
    grp.add(emitterHalo);

    // Orbiting micro-particles around the floating holographic projection
    const hpCount = 24;
    const hpPos = new Float32Array(hpCount * 3);
    for (let i = 0; i < hpCount; i++) {
      const a = (i / hpCount) * Math.PI * 2;
      hpPos[i * 3] = Math.cos(a) * (w * 0.56);
      hpPos[i * 3 + 1] = ((i % 5) - 2) * (h * 0.22);
      hpPos[i * 3 + 2] = Math.sin(a) * 0.55;
    }
    const hpGeo = new THREE.BufferGeometry();
    hpGeo.setAttribute('position', new THREE.BufferAttribute(hpPos, 3));
    const hpPts = new THREE.Points(
      hpGeo,
      new THREE.PointsMaterial({
        map: portalGlowTex,
        color: '#7dd3fc',
        size: 0.24,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    grp.add(hpPts);

    return { group: grp, scanBar, emitterHalo, hpPts, h };
  }

  // Primary Floating Holographic Guide hovering prominently in the CENTER OF THE MAP!
  const centerHoloGuide = createFloatingHoloBoard(6.6, 3.3);
  centerHoloGuide.group.position.set(0, 4.75, 19.5);
  scene.add(centerHoloGuide.group);

  // =========================================================================
  // 光電標本展示台 + 懸浮全息說明投影（位於大門右前方）
  // =========================================================================
  const clueArea = new THREE.Group();
  clueArea.position.set(8.2, 0, GATE_POS.z + 8.5);
  clueArea.rotation.y = -0.34;
  scene.add(clueArea);

  const clueLight = new THREE.PointLight('#e6f4ff', 9.5, 18, 1.4);
  clueLight.position.set(0.6, 4.8, 1.8);
  clueArea.add(clueLight);

  const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 2.05, 0.28, 28), darkFrameMat);
  pedBase.position.y = 0.14;
  pedBase.receiveShadow = true;
  pedBase.castShadow = true;
  clueArea.add(pedBase);

  const pedCol = new THREE.Mesh(new THREE.CylinderGeometry(1.28, 1.46, 1.08, 28), steelMat);
  pedCol.position.y = 0.78;
  pedCol.castShadow = true;
  pedCol.receiveShadow = true;
  clueArea.add(pedCol);

  const pedTop = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.65, 0.18, 28), cleanPanelMat);
  pedTop.position.y = 1.38;
  pedTop.castShadow = true;
  pedTop.receiveShadow = true;
  clueArea.add(pedTop);

  const pedRing = new THREE.Mesh(new THREE.TorusGeometry(1.76, 0.045, 10, 36), statusMat);
  pedRing.rotation.x = Math.PI / 2;
  pedRing.position.y = 1.48;
  clueArea.add(pedRing);

  const propAnchor = new THREE.Group();
  propAnchor.position.set(0, 1.48, 0);
  clueArea.add(propAnchor);

  // Floating holographic guide beside the 3D specimen pedestal (zero physical stand!)
  const sideHoloGuide = createFloatingHoloBoard(3.6, 1.8);
  sideHoloGuide.group.position.set(-3.4, 2.75, 1.2);
  sideHoloGuide.group.rotation.y = 0.28;
  clueArea.add(sideHoloGuide.group);

  let activePropAnim = null;

  function clearAnchor() {
    while (propAnchor.children.length > 0) {
      propAnchor.remove(propAnchor.children[0]);
    }
    activePropAnim = null;
  }

  // =========================================================================
  // 1. 超寫實巨型自然垂掛香蕉串（其中一根剝開一半、果肉飽滿多汁外翻、濕潤高光拉滿）
  // =========================================================================
  function buildBananaProp() {
    const root = new THREE.Group();
    const bm = getRealisticBananaMaterials();

    // Brushed-steel botanical suspension arch hook rising cleanly behind the bunch
    const hookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.0, -1.15),
      new THREE.Vector3(0, 1.85, -1.15),
      new THREE.Vector3(0, 3.18, -0.72),
      new THREE.Vector3(0, 3.28, 0.0),
      new THREE.Vector3(0, 2.92, 0.0),
    ]);
    const hookArm = new THREE.Mesh(new THREE.TubeGeometry(hookCurve, 26, 0.055, 12, false), steelMat);
    hookArm.castShadow = true;
    root.add(hookArm);

    // Suspended hanging banana cluster pivoting gently from top hook
    const bunch = new THREE.Group();
    bunch.position.set(0, 2.86, 0);
    root.add(bunch);

    // Thick woody curved green-brown crown stalk holding all bananas naturally
    const crownCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.14, 0),
      new THREE.Vector3(-0.04, -0.18, 0.04),
      new THREE.Vector3(0.02, -0.45, 0.02),
    ]);
    const crownMesh = new THREE.Mesh(new THREE.TubeGeometry(crownCurve, 12, 0.21, 12, false), bm.stemMat);
    crownMesh.castShadow = true;
    bunch.add(crownMesh);

    // 7 plump, naturally hanging 5-ridged whole bananas arranged in a rich realistic cluster
    const hangSpecs = [
      { angle: -1.35, spread: 0.44, len: 1.92, rad: 0.24, tilt: 0.14, zOff: -0.14 },
      { angle: -0.92, spread: 0.52, len: 2.04, rad: 0.25, tilt: 0.10, zOff: -0.02 },
      { angle: -0.48, spread: 0.48, len: 2.08, rad: 0.255, tilt: 0.06, zOff: 0.08 },
      { angle: 0.48, spread: 0.48, len: 2.05, rad: 0.25, tilt: -0.06, zOff: 0.08 },
      { angle: 0.94, spread: 0.52, len: 2.0, rad: 0.245, tilt: -0.10, zOff: -0.02 },
      { angle: 1.38, spread: 0.44, len: 1.88, rad: 0.235, tilt: -0.14, zOff: -0.14 },
      { angle: Math.PI, spread: 0.46, len: 1.95, rad: 0.24, tilt: 0.0, zOff: -0.22 },
    ];

    for (const sp of hangSpecs) {
      const bCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.18, 0),
        new THREE.Vector3(sp.spread * 0.62, -sp.len * 0.28, 0.06),
        new THREE.Vector3(sp.spread * 0.96, -sp.len * 0.68, 0.04),
        new THREE.Vector3(sp.spread * 0.46, -sp.len, 0),
      ]);
      const bGeo = createSculptedBananaGeometry(bCurve, 26, 15, sp.rad);
      const bWrap = new THREE.Group();
      const bMesh = new THREE.Mesh(bGeo, bm.peelMat);
      bMesh.castShadow = true;
      bMesh.receiveShadow = true;
      bWrap.add(bMesh);

      // Dark brown blossom tip at bottom end
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.12, 8), bm.tipMat);
      tip.position.set(sp.spread * 0.46, -sp.len - 0.03, 0);
      tip.rotation.z = Math.PI + 0.35;
      bWrap.add(tip);

      bWrap.rotation.y = sp.angle;
      bWrap.rotation.z = sp.tilt;
      bWrap.position.z = sp.zOff;
      bunch.add(bWrap);
    }

    // =========================================================================
    // 前景主角：超巨大「剝開一半」的飽滿多汁香蕉（濕潤高光果肉 + 3 片自然外翻果皮）
    // =========================================================================
    const heroGroup = new THREE.Group();
    heroGroup.position.set(0, -0.28, 0.56);
    heroGroup.rotation.x = 0.18; // Angled invitingly toward the viewer
    bunch.add(heroGroup);

    // Lower unpeeled spotted banana base (held in peel)
    const lowerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.02, 0),
      new THREE.Vector3(0, -0.52, 0.22),
      new THREE.Vector3(0, -1.06, 0.26),
      new THREE.Vector3(0, -1.55, 0.08),
    ]);
    const lowerPeelGeo = createSculptedBananaGeometry(lowerCurve, 18, 15, 0.28);
    const lowerMesh = new THREE.Mesh(lowerPeelGeo, bm.peelMat);
    lowerMesh.castShadow = true;
    heroGroup.add(lowerMesh);

    // Exposed plump, glossy, juicy cream banana flesh emerging cleanly from the peeled half!
    const fleshCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -1.02, 0.25),
      new THREE.Vector3(0, -1.52, 0.34),
      new THREE.Vector3(0, -2.02, 0.28),
      new THREE.Vector3(0, -2.28, 0.18),
    ]);
    const fleshGeo = createSculptedBananaGeometry(fleshCurve, 22, 18, 0.255);
    const fleshMesh = new THREE.Mesh(fleshGeo, bm.fleshMat);
    fleshMesh.castShadow = true;
    heroGroup.add(fleshMesh);

    // Rounded glossy juicy flesh tip dome
    const fleshTip = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 14), bm.fleshMat);
    fleshTip.scale.set(0.95, 1.15, 0.95);
    fleshTip.position.set(0, -2.26, 0.18);
    heroGroup.add(fleshTip);

    // 3 gracefully curled-back banana peel petals peeling outward from the split point
    const petalAngles = [0, 2.1, -2.1];
    for (const pAng of petalAngles) {
      const pCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.96, 0.24),
        new THREE.Vector3(Math.sin(pAng) * 0.42, -1.16, 0.24 + Math.cos(pAng) * 0.42),
        new THREE.Vector3(Math.sin(pAng) * 0.78, -0.94, 0.24 + Math.cos(pAng) * 0.78),
        new THREE.Vector3(Math.sin(pAng) * 0.94, -0.58, 0.24 + Math.cos(pAng) * 0.94),
      ]);
      // Ribbon-like curled peel strip (outer yellow + inner cream)
      const outerStripGeo = new THREE.TubeGeometry(pCurve, 18, 0.13, 8, false);
      outerStripGeo.scale(1.0, 1.0, 1.0);
      // Flatten cross-section slightly so it reads as a realistic curved banana peel flap
      const op = outerStripGeo.attributes.position;
      for (let i = 0; i < op.count; i++) {
        const ringIdx = Math.floor(i / 9);
        const t = ringIdx / 18;
        const taper = (1.0 - t * 0.55);
        const c = pCurve.getPointAt(Math.min(1, t));
        op.setXYZ(
          i,
          c.x + (op.getX(i) - c.x) * taper,
          c.y + (op.getY(i) - c.y) * (taper * 0.42),
          c.z + (op.getZ(i) - c.z) * taper
        );
      }
      outerStripGeo.computeVertexNormals();

      const outerPetal = new THREE.Mesh(outerStripGeo, bm.peelMat);
      outerPetal.castShadow = true;
      heroGroup.add(outerPetal);

      // Pale creamy inner lining offset slightly inward
      const innerPetal = new THREE.Mesh(outerStripGeo, bm.innerPeelMat);
      innerPetal.scale.set(0.92, 0.92, 0.92);
      innerPetal.position.y = -0.025;
      heroGroup.add(innerPetal);
    }

    propAnchor.add(root);
    activePropAnim = (t) => {
      bunch.rotation.y = Math.sin(t * 0.45) * 0.36;
      bunch.rotation.z = Math.sin(t * 0.72) * 0.035;
    };
  }

  // =========================================================================
  // 2. 煎培根鑄鐵平底鍋 (BACON)
  // =========================================================================
  function buildBaconProp() {
    const g = new THREE.Group();
    const panMat = new THREE.MeshStandardMaterial({ color: '#22262e', roughness: 0.34, metalness: 0.86 });
    const panBase = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.04, 0.3, 28), panMat);
    panBase.position.y = 0.24;
    panBase.castShadow = true;
    g.add(panBase);

    const panRim = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.08, 10, 28), panMat);
    panRim.rotation.x = Math.PI / 2;
    panRim.position.y = 0.38;
    g.add(panRim);

    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 1.35, 10), panMat);
    handle.rotation.z = Math.PI / 2 - 0.14;
    handle.position.set(1.65, 0.42, 0);
    handle.castShadow = true;
    g.add(handle);

    const baconMat = new THREE.MeshPhysicalMaterial({
      map: createBaconTexture(),
      roughness: 0.22,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
      side: THREE.DoubleSide,
    });
    for (let s = 0; s < 3; s++) {
      const stripGeo = new THREE.BoxGeometry(1.52, 0.065, 0.38, 18, 1, 2);
      const p = stripGeo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        p.setY(i, p.getY(i) + Math.sin(p.getX(i) * 6.2 + s * 1.4) * 0.075);
      }
      stripGeo.computeVertexNormals();
      const strip = new THREE.Mesh(stripGeo, baconMat);
      strip.position.set(-0.2, 0.42, -0.38 + s * 0.38);
      strip.rotation.y = (s - 1) * 0.12;
      strip.castShadow = true;
      g.add(strip);
    }

    const eggWhite = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.48, 0.05, 20),
      new THREE.MeshPhysicalMaterial({ color: '#fffdf7', roughness: 0.25, clearcoat: 0.7 })
    );
    eggWhite.position.set(0.46, 0.4, 0.38);
    g.add(eggWhite);

    const eggYolk = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 16, 12),
      new THREE.MeshPhysicalMaterial({ color: '#ff9500', roughness: 0.08, clearcoat: 1.0 })
    );
    eggYolk.scale.set(1, 0.62, 1);
    eggYolk.position.set(0.46, 0.47, 0.38);
    g.add(eggYolk);

    g.rotation.x = 0.24;
    propAnchor.add(g);
    activePropAnim = (t) => {
      g.rotation.y = Math.sin(t * 0.5) * 0.38;
    };
  }

  // =========================================================================
  // 3. 生命嫩芽與紅寶石心臟 (LIFE)
  // =========================================================================
  function buildLifeProp() {
    const g = new THREE.Group();
    const potMat = new THREE.MeshPhysicalMaterial({ color: '#1e293b', roughness: 0.25, metalness: 0.3, clearcoat: 0.8 });
    const potBody = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.56, 0.86, 24), potMat);
    potBody.position.y = 0.43;
    potBody.castShadow = true;
    g.add(potBody);

    const sproutMat = new THREE.MeshPhysicalMaterial({ color: '#22c55e', roughness: 0.28, clearcoat: 0.65 });
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.82, 0),
      new THREE.Vector3(0.08, 1.32, 0.04),
      new THREE.Vector3(0, 1.75, 0),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 12, 0.065, 8, false), sproutMat));

    for (const side of [-1, 1]) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), sproutMat);
      leaf.scale.set(1.42, 0.28, 0.82);
      leaf.position.set(side * 0.4, 1.56, 0);
      leaf.rotation.z = side * 0.42;
      leaf.castShadow = true;
      g.add(leaf);
    }

    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, -0.5);
    heartShape.bezierCurveTo(-0.78, 0.06, -0.74, 0.68, -0.28, 0.68);
    heartShape.bezierCurveTo(-0.06, 0.68, 0, 0.46, 0, 0.38);
    heartShape.bezierCurveTo(0, 0.46, 0.06, 0.68, 0.28, 0.68);
    heartShape.bezierCurveTo(0.74, 0.68, 0.78, 0.06, 0, -0.5);

    const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
      depth: 0.26,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.1,
      bevelThickness: 0.12,
    });
    heartGeo.center();

    const heart = new THREE.Mesh(
      heartGeo,
      new THREE.MeshPhysicalMaterial({
        color: '#f43f5e',
        emissive: '#e11d48',
        emissiveIntensity: 0.65,
        roughness: 0.08,
        clearcoat: 1.0,
      })
    );
    heart.position.set(0, 2.48, 0);
    heart.castShadow = true;
    g.add(heart);

    propAnchor.add(g);
    activePropAnim = (t) => {
      const beat = 1.0 + Math.pow(Math.max(0, Math.sin(t * 3.8)), 6) * 0.15;
      heart.scale.setScalar(beat);
      heart.rotation.y = t * 0.8;
      heart.position.y = 2.48 + Math.sin(t * 2.1) * 0.08;
    };
  }

  // =========================================================================
  // 4. 拿鐵咖啡與金黃可頌 (CAFE)
  // =========================================================================
  function buildCafeProp() {
    const g = new THREE.Group();
    const saucer = new THREE.Mesh(
      new THREE.CylinderGeometry(1.12, 0.96, 0.12, 28),
      new THREE.MeshPhysicalMaterial({ color: '#f8fafc', roughness: 0.12, clearcoat: 1.0 })
    );
    saucer.position.y = 0.08;
    g.add(saucer);

    const mugMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.12, clearcoat: 1.0 });
    const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.66, 1.24, 28), mugMat);
    mugBody.position.set(-0.1, 0.72, 0);
    mugBody.castShadow = true;
    g.add(mugBody);

    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.095, 10, 20, Math.PI * 1.15), mugMat);
    handle.position.set(0.68, 0.76, 0);
    handle.rotation.z = -Math.PI * 0.56;
    g.add(handle);

    const latte = new THREE.Mesh(
      new THREE.CircleGeometry(0.78, 28),
      new THREE.MeshStandardMaterial({ map: createLatteArtTexture(), roughness: 0.25 })
    );
    latte.rotation.x = -Math.PI / 2;
    latte.position.set(-0.1, 1.35, 0);
    g.add(latte);

    const croissant = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.13, 10, 18, Math.PI * 1.1),
      new THREE.MeshStandardMaterial({ color: '#d9822b', roughness: 0.48 })
    );
    croissant.rotation.set(Math.PI / 2, 0, 0.8);
    croissant.position.set(0.68, 0.25, 0.58);
    croissant.castShadow = true;
    g.add(croissant);

    propAnchor.add(g);
    activePropAnim = (t) => {
      g.rotation.y = Math.sin(t * 0.5) * 0.35;
    };
  }

  // =========================================================================
  // 5. 寫實帆船標本模型 (BOAT)
  // =========================================================================
  function buildBoatProp() {
    const g = new THREE.Group();
    const hullMat = new THREE.MeshPhysicalMaterial({ color: '#1d4ed8', roughness: 0.2, clearcoat: 0.9 });
    const deckMat = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.55 });
    const sailMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.45, side: THREE.DoubleSide });

    // Sculpted hull
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.56, 0.92), hullMat);
    hull.position.y = 0.44;
    hull.castShadow = true;
    g.add(hull);

    const bow = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.85, 4), hullMat);
    bow.rotation.set(0, Math.PI / 4, -Math.PI / 2);
    bow.scale.set(0.65, 1.0, 0.92);
    bow.position.set(1.46, 0.48, 0);
    bow.castShadow = true;
    g.add(bow);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.08, 0.82), deckMat);
    deck.position.y = 0.74;
    g.add(deck);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.36, 0.56), new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.28 }));
    cabin.position.set(-0.22, 0.94, 0);
    cabin.castShadow = true;
    g.add(cabin);

    // Brushed steel mast & curved sails
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.048, 2.35, 10), steelMat);
    mast.position.set(0.16, 1.9, 0);
    g.add(mast);

    const mainSailShape = new THREE.Shape();
    mainSailShape.moveTo(0, 0);
    mainSailShape.quadraticCurveTo(-0.55, 0.95, 0, 2.05);
    mainSailShape.lineTo(-1.12, 0.14);
    mainSailShape.closePath();
    const mainSail = new THREE.Mesh(new THREE.ShapeGeometry(mainSailShape, 12), sailMat);
    mainSail.position.set(0.12, 0.95, 0);
    mainSail.castShadow = true;
    g.add(mainSail);

    const jibShape = new THREE.Shape();
    jibShape.moveTo(0, 0);
    jibShape.lineTo(0, 1.65);
    jibShape.lineTo(1.18, 0.05);
    jibShape.closePath();
    const jib = new THREE.Mesh(new THREE.ShapeGeometry(jibShape, 10), sailMat);
    jib.position.set(0.22, 0.92, 0);
    g.add(jib);

    propAnchor.add(g);
    activePropAnim = (t) => {
      g.rotation.y = Math.sin(t * 0.48) * 0.42;
      g.rotation.z = Math.sin(t * 1.4) * 0.05;
    };
  }

  // =========================================================================
  // 6. 寫實坐姿貓咪雕塑 (CAT)
  // =========================================================================
  function buildCatProp() {
    const g = new THREE.Group();
    const furMat = new THREE.MeshPhysicalMaterial({ color: '#e08b3e', roughness: 0.62, sheen: 0.5, sheenColor: new THREE.Color('#ffdfb8') });
    const chestMat = new THREE.MeshStandardMaterial({ color: '#fff7ed', roughness: 0.72 });
    const earInnerMat = new THREE.MeshStandardMaterial({ color: '#fda4af', roughness: 0.6 });
    const eyeMat = new THREE.MeshPhysicalMaterial({ color: '#10b981', roughness: 0.05, clearcoat: 1.0 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.68, 20, 16), furMat);
    body.scale.set(0.86, 1.18, 0.94);
    body.position.set(0, 0.74, -0.05);
    body.castShadow = true;
    g.add(body);

    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 14), chestMat);
    chest.scale.set(0.82, 1.0, 0.72);
    chest.position.set(0, 0.72, 0.34);
    g.add(chest);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 20, 16), furMat);
    head.scale.set(1.06, 0.94, 0.96);
    head.position.set(0, 1.66, 0.14);
    head.castShadow = true;
    g.add(head);

    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.38, 10), furMat);
      ear.position.set(side * 0.32, 2.08, 0.14);
      ear.rotation.z = -side * 0.25;
      g.add(ear);

      const earIn = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 8), earInnerMat);
      earIn.position.set(side * 0.31, 2.06, 0.2);
      earIn.rotation.z = -side * 0.25;
      g.add(earIn);

      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), eyeMat);
      eye.position.set(side * 0.19, 1.72, 0.54);
      g.add(eye);

      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), chestMat);
      paw.scale.set(0.9, 0.62, 1.25);
      paw.position.set(side * 0.24, 0.12, 0.45);
      g.add(paw);
    }

    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.25, -0.55),
      new THREE.Vector3(0.45, 0.42, -0.78),
      new THREE.Vector3(0.75, 1.02, -0.45),
      new THREE.Vector3(0.62, 1.48, -0.22),
    ]);
    const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 18, 0.095, 10, false), furMat);
    tail.castShadow = true;
    g.add(tail);

    propAnchor.add(g);
    activePropAnim = (t) => {
      g.rotation.y = Math.sin(t * 0.48) * 0.35;
      tail.rotation.z = Math.sin(t * 2.2) * 0.08;
    };
  }

  // =========================================================================
  // 7. 寫實金屬跑車模型 (CAR)
  // =========================================================================
  function buildCarProp() {
    const g = new THREE.Group();
    const paintMat = new THREE.MeshPhysicalMaterial({ color: '#dc2626', roughness: 0.14, metalness: 0.55, clearcoat: 1.0, clearcoatRoughness: 0.05 });
    const tireMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.85 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: '#0f172a', roughness: 0.08, clearcoat: 1.0 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.48, 1.12), paintMat);
    chassis.position.y = 0.46;
    chassis.castShadow = true;
    g.add(chassis);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.42, 0.94), glassMat);
    cabin.position.set(-0.1, 0.86, 0);
    cabin.castShadow = true;
    g.add(cabin);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 0.9), paintMat);
    roof.position.set(-0.12, 1.08, 0);
    g.add(roof);

    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 1.14), darkFrameMat);
    spoiler.position.set(-1.08, 0.84, 0);
    g.add(spoiler);

    for (const wx of [-0.72, 0.72]) {
      for (const wz of [-0.56, 0.56]) {
        const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.18, 18), tireMat);
        tire.rotation.x = Math.PI / 2;
        tire.position.set(wx, 0.28, wz);
        g.add(tire);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.2, 12), steelMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.set(wx, 0.28, wz);
        g.add(rim);
      }
    }

    const headMat = new THREE.MeshBasicMaterial({ color: '#e0f2fe' });
    for (const hz of [-0.36, 0.36]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.24), headMat);
      hl.position.set(1.18, 0.5, hz);
      g.add(hl);
    }

    propAnchor.add(g);
    activePropAnim = (t) => {
      g.rotation.y = t * 0.55;
    };
  }

  // =========================================================================
  // 8. 光電霓虹氣體放電管裝置 (NEON)
  // =========================================================================
  function buildNeonProp() {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.36, 0.85), darkFrameMat);
    base.position.y = 0.18;
    base.castShadow = true;
    g.add(base);

    const neonCyan = new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: '#06b6d4', emissiveIntensity: 2.6, roughness: 0.1 });
    const neonPink = new THREE.MeshStandardMaterial({ color: '#f472b6', emissive: '#ec4899', emissiveIntensity: 2.6, roughness: 0.1 });

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.065, 14, 40), neonCyan);
    ring1.position.y = 1.48;
    g.add(ring1);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.055, 14, 36), neonPink);
    ring2.position.y = 1.48;
    ring2.rotation.y = Math.PI / 3;
    g.add(ring2);

    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 1), neonCyan);
    core.position.y = 1.48;
    g.add(core);

    propAnchor.add(g);
    activePropAnim = (t) => {
      ring1.rotation.y = t * 0.7;
      ring2.rotation.x = t * 1.1;
      core.rotation.y = -t * 1.3;
    };
  }

  let doorOpenAmount = 0;
  let isUnlocked = false;
  const lockedCol = new THREE.Color('#0ea5e9');
  const unlockedCol = new THREE.Color('#10b981');

  return {
    gateGroup,
    clueArea,
    setLevelClue(level) {
      clearAnchor();
      const type = level.propType || 'banana';
      if (type === 'banana') buildBananaProp();
      else if (type === 'bacon') buildBaconProp();
      else if (type === 'life') buildLifeProp();
      else if (type === 'cafe') buildCafeProp();
      else if (type === 'boat') buildBoatProp();
      else if (type === 'cat') buildCatProp();
      else if (type === 'car') buildCarProp();
      else if (type === 'neon') buildNeonProp();
      else buildBananaProp();

      if (signFaceMat.map) signFaceMat.map.dispose();
      const newTex = createRiddleSignTexture(level);
      signFaceMat.map = newTex;
      signFaceMat.needsUpdate = true;
      signHoloDepthMat.map = newTex;
      signHoloDepthMat.needsUpdate = true;
    },
    updateMarquee(slots, levelNum, unlocked) {
      isUnlocked = unlocked;
      drawGateMarqueeCanvas(marqueeCanvas, slots, levelNum, unlocked);
      marqueeTex.needsUpdate = true;
    },
    resetDoorsImmediate() {
      isUnlocked = false;
      doorOpenAmount = 0;
      leftDoorPivot.rotation.y = 0;
      rightDoorPivot.rotation.y = 0;
      portalUniforms.uActive.value = 0;
      portalFloorRing.material.opacity = 0.38;
    },
    isPlayerEnteringPortal(playerPos) {
      if (!isUnlocked || doorOpenAmount < 0.45) return false;
      const dx = Math.abs(playerPos.x - GATE_POS.x);
      const dz = playerPos.z - GATE_POS.z;
      return dx < 3.8 && dz < 1.8 && dz > -2.8;
    },
    update(elapsed, dt) {
      const targetOpen = isUnlocked ? 1 : 0;
      doorOpenAmount += (targetOpen - doorOpenAmount) * Math.min(1, dt * 2.6);
      const swingAngle = doorOpenAmount * Math.PI * 0.62;
      leftDoorPivot.rotation.y = -swingAngle;
      rightDoorPivot.rotation.y = swingAngle;

      conduitUniforms.uTime.value = elapsed;

      gateLight.color.lerpColors(lockedCol, unlockedCol, doorOpenAmount);
      gateLight.intensity = 16.0 + doorOpenAmount * 12.0 + Math.sin(elapsed * 3.2) * 2.2;
      statusMat.emissive.lerpColors(lockedCol, unlockedCol, doorOpenAmount);
      statusMat.color.lerpColors(lockedCol, unlockedCol, doorOpenAmount);
      statusMat.emissiveIntensity = 2.1 + doorOpenAmount * 1.4 + Math.sin(elapsed * 3.4) * 0.3;

      holoRingOuter.rotation.z = elapsed * (0.45 + doorOpenAmount * 0.65);
      holoRingInner.rotation.z = -elapsed * (0.75 + doorOpenAmount * 0.9);
      marqueeGroup.position.y = 12.15 + Math.sin(elapsed * 1.4) * 0.14;

      // Animate orbiting energy particles around the giant portal
      const pAttr = portalPartGeo.attributes.position;
      for (let i = 0; i < portalPartCount; i++) {
        const m = portalPartMeta[i];
        const a = m.angle + elapsed * m.speed * (1.0 + doorOpenAmount * 1.2);
        const r = m.rad + Math.sin(elapsed * 2.2 + m.phase) * 0.18;
        pAttr.setXYZ(i, Math.cos(a) * r, portalCenterY + Math.sin(a) * r, m.zOff + Math.cos(elapsed * 1.6 + m.phase) * 0.25);
      }
      pAttr.needsUpdate = true;

      // Animate floating holographic clue projections (gentle hover + sweeping scanline + orbiting particles)
      centerHoloGuide.group.position.y = 4.75 + Math.sin(elapsed * 1.35) * 0.18;
      centerHoloGuide.scanBar.position.y = Math.sin(elapsed * 1.9) * (centerHoloGuide.h * 0.42);
      centerHoloGuide.emitterHalo.rotation.z = elapsed * 0.8;
      centerHoloGuide.hpPts.rotation.y = elapsed * 0.45;

      sideHoloGuide.group.position.y = 2.75 + Math.sin(elapsed * 1.5 + 1.2) * 0.12;
      sideHoloGuide.scanBar.position.y = Math.sin(elapsed * 2.2 + 0.8) * (sideHoloGuide.h * 0.42);
      sideHoloGuide.emitterHalo.rotation.z = -elapsed * 0.9;
      sideHoloGuide.hpPts.rotation.y = -elapsed * 0.5;

      portalUniforms.uTime.value = elapsed;
      portalUniforms.uActive.value = doorOpenAmount;
      portalFloorRing.material.opacity = 0.35 + doorOpenAmount * (0.45 + Math.sin(elapsed * 4.2) * 0.15);
      portalFloorRing.material.color.lerpColors(lockedCol, unlockedCol, doorOpenAmount);

      if (activePropAnim) {
        activePropAnim(elapsed);
      }
    },
  };
}
