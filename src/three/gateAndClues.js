import * as THREE from 'three';
import { GATE_POS } from './worldBuilder.js';
import {
  drawGateMarqueeCanvas,
  createRiddleSignTexture,
  createBaconTexture,
  createLatteArtTexture,
} from './textures.js';
import { createPortalVortexMaterial, createSunbeamMaterial } from './shaders.js';

/**
 * 建立正前方的宏偉 3D 魔法密碼大門、雙開橡木鐵鉚釘門、水晶燈、門楣即時螢幕、旋轉傳送門、斜射陽光光束，以及門旁的現場線索雕塑與謎語木牌
 */
export function buildGateAndClueArea(scene, textures) {
  const gateGroup = new THREE.Group();
  gateGroup.position.copy(GATE_POS);
  scene.add(gateGroup);

  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.stone.map,
    normalMap: textures.stone.normalMap,
    normalScale: new THREE.Vector2(1.25, 1.25),
    roughnessMap: textures.stone.roughnessMap,
    roughness: 0.78,
    metalness: 0.06,
  });

  const stoneArchMat = new THREE.MeshStandardMaterial({
    map: textures.stoneArch.map,
    normalMap: textures.stoneArch.normalMap,
    normalScale: new THREE.Vector2(1.25, 1.25),
    roughnessMap: textures.stoneArch.roughnessMap,
    roughness: 0.76,
    metalness: 0.08,
  });

  const goldTrimMat = new THREE.MeshStandardMaterial({
    map: textures.brass.map,
    normalMap: textures.brass.normalMap,
    normalScale: new THREE.Vector2(0.6, 0.6),
    roughnessMap: textures.brass.roughnessMap,
    roughness: 0.26,
    metalness: 0.88,
  });

  const oakMat = new THREE.MeshStandardMaterial({
    map: textures.oakDoor.map,
    normalMap: textures.oakDoor.normalMap,
    normalScale: new THREE.Vector2(1.3, 1.3),
    roughnessMap: textures.oakDoor.roughnessMap,
    roughness: 0.68,
    metalness: 0.14,
  });

  // Stone base threshold steps
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.32, 3.6), stoneArchMat);
  step1.position.set(0, 0.16, 0.2);
  step1.receiveShadow = true;
  step1.castShadow = true;
  gateGroup.add(step1);

  const step2 = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.24, 2.5), stoneArchMat);
  step2.position.set(0, 0.42, 0.0);
  step2.receiveShadow = true;
  gateGroup.add(step2);

  // Twin carved stone pillars
  const pillarGeo = new THREE.BoxGeometry(1.75, 6.2, 1.85);
  const capitalGeo = new THREE.BoxGeometry(2.15, 0.55, 2.25);
  for (const side of [-1, 1]) {
    const px = side * 3.1;
    const pillar = new THREE.Mesh(pillarGeo, stoneMat);
    pillar.position.set(px, 3.45, 0);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    gateGroup.add(pillar);

    const cap = new THREE.Mesh(capitalGeo, stoneArchMat);
    cap.position.set(px, 6.65, 0);
    cap.castShadow = true;
    gateGroup.add(cap);

    const basePlinth = new THREE.Mesh(capitalGeo, stoneArchMat);
    basePlinth.position.set(px, 0.65, 0);
    basePlinth.receiveShadow = true;
    gateGroup.add(basePlinth);

    // Golden inlaid collar rings
    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 1.98), goldTrimMat);
    trim.position.set(px, 6.3, 0);
    gateGroup.add(trim);
  }

  // Grand stone entablature & sculpted archway lintel
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(8.8, 1.35, 2.15), stoneArchMat);
  lintel.position.set(0, 7.5, 0);
  lintel.castShadow = true;
  lintel.receiveShadow = true;
  gateGroup.add(lintel);

  const crown = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.6, 1.75), stoneArchMat);
  crown.position.set(0, 8.42, 0);
  crown.castShadow = true;
  gateGroup.add(crown);

  // Ornate arch ring above doors
  const archTorus = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.36, 14, 32, Math.PI), stoneArchMat);
  archTorus.position.set(0, 4.95, 0.55);
  archTorus.castShadow = true;
  gateGroup.add(archTorus);

  // Twin levitating magic crystal lanterns on pillars
  const crystals = [];
  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: '#ffe066',
    emissive: '#ffae2b',
    emissiveIntensity: 1.75,
    roughness: 0.14,
    metalness: 0.2,
    clearcoat: 1.0,
    iridescence: 0.75,
  });

  for (const side of [-1, 1]) {
    const px = side * 3.1;
    const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 0.35, 8), goldTrimMat);
    holder.position.set(px, 7.1, 0);
    gateGroup.add(holder);

    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.58, 0), crystalMat);
    crystal.position.set(px, 8.05, 0);
    crystal.scale.set(0.85, 1.35, 0.85);
    gateGroup.add(crystal);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.82, 0.045, 8, 28),
      goldTrimMat
    );
    halo.position.set(px, 8.05, 0);
    gateGroup.add(halo);
    crystals.push({ crystal, halo, baseY: 8.05, phase: side > 0 ? 0 : Math.PI });
  }

  // Dynamic Gate PointLight (warm golden amber -> bright turquoise emerald on unlock)
  const gateLight = new THREE.PointLight('#ffcb6b', 5.0, 32, 1.5);
  gateLight.position.set(0, 5.2, 2.4);
  gateGroup.add(gateLight);

  // Illuminated Rune Marquee Screen mounted above the arch
  const marqueeCanvas = document.createElement('canvas');
  marqueeCanvas.width = 1024;
  marqueeCanvas.height = 320;
  const marqueeTex = new THREE.CanvasTexture(marqueeCanvas);
  marqueeTex.colorSpace = THREE.SRGBColorSpace;
  marqueeTex.anisotropy = 8;

  const marqueeFrame = new THREE.Mesh(new THREE.BoxGeometry(6.6, 2.15, 0.32), goldTrimMat);
  marqueeFrame.position.set(0, 7.65, 1.18);
  marqueeFrame.castShadow = true;
  gateGroup.add(marqueeFrame);

  const marqueeScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(6.25, 1.85),
    new THREE.MeshBasicMaterial({ map: marqueeTex })
  );
  marqueeScreen.position.set(0, 7.65, 1.36);
  gateGroup.add(marqueeScreen);

  // Twin Hinged Double Oak & Iron Doors
  const doorWidth = 2.22;
  const doorHeight = 5.45;
  const doorDepth = 0.32;

  const leftDoorPivot = new THREE.Group();
  leftDoorPivot.position.set(-2.22, 0.54, 0.12);
  gateGroup.add(leftDoorPivot);

  const rightDoorPivot = new THREE.Group();
  rightDoorPivot.position.set(2.22, 0.54, 0.12);
  gateGroup.add(rightDoorPivot);

  const runeStripMat = new THREE.MeshPhysicalMaterial({
    color: '#fde68a',
    emissive: '#f59e0b',
    emissiveIntensity: 1.75,
    roughness: 0.2,
    metalness: 0.4,
    clearcoat: 1.0,
    iridescence: 0.75,
  });
  const archHalo = new THREE.Mesh(new THREE.TorusGeometry(2.82, 0.06, 10, 48, Math.PI), runeStripMat);
  archHalo.position.set(0, 4.95, 0.92);
  gateGroup.add(archHalo);

  function buildDoorLeaf(side) {
    const leaf = new THREE.Group();
    const slab = new THREE.Mesh(new THREE.BoxGeometry(doorWidth, doorHeight, doorDepth), oakMat);
    slab.position.set(side * (doorWidth / 2), doorHeight / 2, 0);
    slab.castShadow = true;
    slab.receiveShadow = true;
    leaf.add(slab);

    // Brass ring knocker & decorative gold trim
    const handleX = side * (doorWidth - 0.38);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 10, 20), goldTrimMat);
    ring.position.set(handleX, 2.45, 0.22);
    leaf.add(ring);

    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), goldTrimMat);
    boss.position.set(handleX, 2.66, 0.17);
    leaf.add(boss);

    // Glowing arcane inlay rune on door
    const runeDiamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), runeStripMat);
    runeDiamond.scale.set(0.8, 1.3, 0.2);
    runeDiamond.position.set(side * (doorWidth * 0.52), 3.75, 0.17);
    leaf.add(runeDiamond);

    return leaf;
  }

  leftDoorPivot.add(buildDoorLeaf(1));
  rightDoorPivot.add(buildDoorLeaf(-1));

  // Swirling Glowing Magic Portal behind the double doors
  const { material: portalMat, uniforms: portalUniforms } = createPortalVortexMaterial();
  const portalPlane = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 5.4), portalMat);
  portalPlane.position.set(0, 3.25, -0.35);
  gateGroup.add(portalPlane);

  // Glowing ground ring inside the portal threshold
  const portalFloorRing = new THREE.Mesh(
    new THREE.RingGeometry(1.5, 2.05, 40),
    new THREE.MeshBasicMaterial({
      color: '#34f5c5',
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  portalFloorRing.rotation.x = -Math.PI / 2;
  portalFloorRing.position.set(0, 0.58, 0.15);
  gateGroup.add(portalFloorRing);

  // Diagonal Volumetric Sunbeam Shafts slanting down across the gate
  const { material: sunbeamMat, uniforms: sunbeamUniforms } = createSunbeamMaterial();
  const beamConfigs = [
    { x: -1.6, y: 8.6, z: 2.2, rTop: 1.0, rBot: 3.1, h: 16.5, rz: 0.34, rx: 0.22 },
    { x: 1.8, y: 9.2, z: 1.6, rTop: 0.9, rBot: 2.8, h: 17.5, rz: 0.36, rx: 0.18 },
  ];
  for (const cfg of beamConfigs) {
    const cone = new THREE.Mesh(
      new THREE.CylinderGeometry(cfg.rTop, cfg.rBot, cfg.h, 20, 1, true),
      sunbeamMat
    );
    cone.position.set(cfg.x, cfg.y, cfg.z);
    cone.rotation.set(cfg.rx, 0, cfg.rz);
    gateGroup.add(cone);
  }

  // =====================================================================
  // 現場 3D 線索展示台 + 謎語木牌（位於大門右前方，面向玩家出生方向）
  // =====================================================================
  const clueArea = new THREE.Group();
  clueArea.position.set(5.8, 0, GATE_POS.z + 5.4);
  clueArea.rotation.y = -0.32;
  scene.add(clueArea);

  const clueLight = new THREE.PointLight('#ffe599', 2.8, 15, 1.5);
  clueLight.position.set(0, 4.2, 1.2);
  clueArea.add(clueLight);

  // Carved stone display pedestal
  const pedestalBase = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.78, 0.35, 16), stoneArchMat);
  pedestalBase.position.y = 0.175;
  pedestalBase.receiveShadow = true;
  pedestalBase.castShadow = true;
  clueArea.add(pedestalBase);

  const pedestalCol = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.32, 1.15, 16), stoneMat);
  pedestalCol.position.y = 0.9;
  pedestalCol.castShadow = true;
  pedestalCol.receiveShadow = true;
  clueArea.add(pedestalCol);

  const pedestalTop = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.32, 0.26, 20), stoneArchMat);
  pedestalTop.position.y = 1.56;
  pedestalTop.castShadow = true;
  pedestalTop.receiveShadow = true;
  clueArea.add(pedestalTop);

  const pedestalRim = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.055, 10, 32), goldTrimMat);
  pedestalRim.rotation.x = Math.PI / 2;
  pedestalRim.position.y = 1.66;
  clueArea.add(pedestalRim);

  // Container for active level's 3D clue sculpture
  const propAnchor = new THREE.Group();
  propAnchor.position.set(0, 1.72, 0);
  clueArea.add(propAnchor);

  // Wooden Riddle Signpost cleanly beside pedestal (no overlap)
  const signGroup = new THREE.Group();
  signGroup.position.set(-2.95, 0, 0.95);
  signGroup.rotation.y = 0.24;
  clueArea.add(signGroup);

  const signWoodMat = new THREE.MeshStandardMaterial({
    map: textures.woodSign.map,
    normalMap: textures.woodSign.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: textures.woodSign.roughnessMap,
    roughness: 0.8,
  });
  const signPostMat = new THREE.MeshStandardMaterial({
    map: textures.bark.map,
    normalMap: textures.bark.normalMap,
    normalScale: new THREE.Vector2(0.5, 0.5),
    roughnessMap: textures.bark.roughnessMap,
    color: '#9c7349',
    roughness: 0.86,
  });
  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 2.05, 10), signPostMat);
  signPost.position.set(0, 1.02, -0.14);
  signPost.castShadow = true;
  signGroup.add(signPost);

  const signBoardBacking = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.38, 0.14), signWoodMat);
  signBoardBacking.position.set(0, 2.15, 0);
  signBoardBacking.castShadow = true;
  signGroup.add(signBoardBacking);

  const signFaceMat = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.05 });
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.24), signFaceMat);
  signFace.position.set(0, 2.15, 0.08);
  signGroup.add(signFace);

  // Animated sub-parts reference per clue sculpture
  let activePropAnim = null;

  function clearAnchor() {
    while (propAnchor.children.length > 0) {
      const child = propAnchor.children[0];
      propAnchor.remove(child);
    }
    activePropAnim = null;
  }

  /**
   * 第 1 關線索：3D 黃金大香蕉串雕塑 + 熱帶綠葉
   */
  function buildBananaProp() {
    const g = new THREE.Group();
    const bananaMat = new THREE.MeshStandardMaterial({
      map: textures.banana.map,
      normalMap: textures.banana.normalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: textures.banana.roughnessMap,
      roughness: 0.42,
      metalness: 0.04,
    });
    const tipMat = new THREE.MeshStandardMaterial({ color: '#4a2c11', roughness: 0.85 });
    const stemMat = new THREE.MeshStandardMaterial({ color: '#65a30d', roughness: 0.72 });
    const leafMat = new THREE.MeshStandardMaterial({
      map: textures.foliage.map,
      color: '#34a853',
      roughness: 0.58,
      side: THREE.DoubleSide,
    });

    // Tropical green palm leaves beneath
    for (let i = 0; i < 5; i++) {
      const leaf = new THREE.Mesh(new THREE.CircleGeometry(0.95, 12), leafMat);
      leaf.scale.set(1.25, 0.52, 1);
      leaf.rotation.x = -Math.PI / 2 + 0.16;
      leaf.rotation.z = (i / 5) * Math.PI * 2;
      leaf.position.set(Math.cos((i / 5) * Math.PI * 2) * 0.48, 0.06, Math.sin((i / 5) * Math.PI * 2) * 0.48);
      g.add(leaf);
    }

    // 5 sculpted curved bananas converging cleanly into a single top crown stem
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.08, 0.04, 0),
      new THREE.Vector3(0.54, 0.48, 0),
      new THREE.Vector3(0.56, 1.12, 0),
      new THREE.Vector3(0.0, 1.66, 0),
    ]);
    const tubeGeo = new THREE.TubeGeometry(curve, 20, 0.19, 12, false);
    const pos = tubeGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const ringIdx = Math.floor(i / 13);
      const t = ringIdx / 20;
      const taper = Math.sin(t * Math.PI) * 0.72 + 0.34;
      const center = curve.getPointAt(Math.min(1, t));
      pos.setXYZ(
        i,
        center.x + (pos.getX(i) - center.x) * taper,
        center.y + (pos.getY(i) - center.y) * taper,
        center.z + (pos.getZ(i) - center.z) * taper
      );
    }
    tubeGeo.computeVertexNormals();

    for (let b = 0; b < 5; b++) {
      const bWrap = new THREE.Group();
      const mesh = new THREE.Mesh(tubeGeo, bananaMat);
      mesh.castShadow = true;
      bWrap.add(mesh);

      const botTip = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), tipMat);
      botTip.position.set(0.08, 0.04, 0);
      bWrap.add(botTip);

      bWrap.rotation.y = -0.82 + b * 0.41;
      bWrap.position.y = 0.08;
      g.add(bWrap);
    }

    // Single connected green crown stalk right where all 5 bananas meet
    const crownStem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.34, 10), stemMat);
    crownStem.position.set(0.0, 1.76, 0);
    g.add(crownStem);

    propAnchor.add(g);
    activePropAnim = (t) => {
      g.rotation.y = Math.sin(t * 0.55) * 0.35;
      g.position.y = Math.sin(t * 1.4) * 0.04;
    };
  }

  /**
   * 第 2 關線索：3D 鑄鐵平底鍋 + 紅白條紋培根 + 荷包蛋 + 滋滋熱氣
   */
  function buildBaconProp() {
    const g = new THREE.Group();
    const panMat = new THREE.MeshStandardMaterial({
      color: '#272a30',
      roughness: 0.32,
      metalness: 0.85,
    });

    // Cast-iron skillet body
    const panBase = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 0.96, 0.28, 28), panMat);
    panBase.position.y = 0.2;
    panBase.castShadow = true;
    g.add(panBase);

    const panRim = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.075, 10, 28), panMat);
    panRim.rotation.x = Math.PI / 2;
    panRim.position.y = 0.34;
    g.add(panRim);

    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.25, 10), panMat);
    handle.rotation.z = Math.PI / 2 - 0.14;
    handle.position.set(1.55, 0.38, 0);
    handle.castShadow = true;
    g.add(handle);

    // Wavy red-and-white striped bacon strips
    const baconTex = createBaconTexture();
    const baconMat = new THREE.MeshStandardMaterial({
      map: baconTex,
      roughness: 0.38,
      metalness: 0.08,
      side: THREE.DoubleSide,
    });

    for (let s = 0; s < 3; s++) {
      const stripGeo = new THREE.BoxGeometry(1.38, 0.06, 0.34, 18, 1, 2);
      const p = stripGeo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const vx = p.getX(i);
        p.setY(i, p.getY(i) + Math.sin(vx * 6.5 + s * 1.4) * 0.065);
      }
      stripGeo.computeVertexNormals();
      const strip = new THREE.Mesh(stripGeo, baconMat);
      strip.position.set(-0.18, 0.38, -0.34 + s * 0.34);
      strip.rotation.y = (s - 1) * 0.12;
      strip.castShadow = true;
      g.add(strip);
    }

    // Sunny-side-up egg beside bacon
    const eggWhite = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.44, 0.045, 20),
      new THREE.MeshStandardMaterial({ color: '#fffdf7', roughness: 0.4 })
    );
    eggWhite.position.set(0.42, 0.36, 0.36);
    g.add(eggWhite);

    const eggYolk = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 16, 12),
      new THREE.MeshPhysicalMaterial({ color: '#ff9e00', roughness: 0.15, clearcoat: 1.0 })
    );
    eggYolk.scale.set(1, 0.58, 1);
    eggYolk.position.set(0.42, 0.42, 0.36);
    g.add(eggYolk);

    // Rising sizzle steam puffs
    const steamMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    const puffs = [];
    for (let i = 0; i < 9; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), steamMat.clone());
      g.add(puff);
      puffs.push({
        mesh: puff,
        phase: (i / 9) * Math.PI * 2,
        ox: (Math.random() - 0.5) * 0.9,
        oz: (Math.random() - 0.5) * 0.8,
      });
    }

    g.rotation.x = 0.22; // Tilt gently toward player so skillet contents are clearly visible
    propAnchor.add(g);

    activePropAnim = (t) => {
      g.rotation.y = Math.sin(t * 0.55) * 0.35;
      for (const pf of puffs) {
        const cycle = ((t * 0.65 + pf.phase) % 1.8) / 1.8;
        pf.mesh.position.set(
          pf.ox + Math.sin(t * 2.2 + pf.phase) * 0.14,
          0.5 + cycle * 1.45,
          pf.oz
        );
        const sc = 0.6 + cycle * 1.1;
        pf.mesh.scale.setScalar(sc);
        pf.mesh.material.opacity = Math.sin(cycle * Math.PI) * 0.46;
      }
    };
  }

  /**
   * 第 3 關線索：3D 盆栽小嫩芽 + 發光跳動紅寶石愛心
   */
  function buildLifeProp() {
    const g = new THREE.Group();

    const potMat = new THREE.MeshStandardMaterial({ color: '#d96b38', roughness: 0.72 });
    const potBody = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.48, 0.82, 20), potMat);
    potBody.position.y = 0.41;
    potBody.castShadow = true;
    g.add(potBody);

    const potRim = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.72, 0.16, 20), potMat);
    potRim.position.y = 0.8;
    g.add(potRim);

    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.64, 0.64, 0.08, 16),
      new THREE.MeshStandardMaterial({ color: '#4a2e1b', roughness: 0.96 })
    );
    soil.position.y = 0.84;
    g.add(soil);

    // Sprout stem & two lush glowing leaves
    const sproutMat = new THREE.MeshStandardMaterial({
      color: '#4ade80',
      emissive: '#16a34a',
      emissiveIntensity: 0.25,
      roughness: 0.4,
    });
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.82, 0),
      new THREE.Vector3(0.08, 1.28, 0.04),
      new THREE.Vector3(0, 1.65, 0),
    ]);
    const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 12, 0.06, 8, false), sproutMat);
    g.add(stem);

    for (const side of [-1, 1]) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), sproutMat);
      leaf.scale.set(1.35, 0.28, 0.78);
      leaf.position.set(side * 0.36, 1.52, 0);
      leaf.rotation.z = side * 0.42;
      leaf.castShadow = true;
      g.add(leaf);
    }

    // Sculpted glowing 3D Ruby Heart floating above sprout
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, -0.45);
    heartShape.bezierCurveTo(-0.72, 0.05, -0.68, 0.62, -0.26, 0.62);
    heartShape.bezierCurveTo(-0.06, 0.62, 0, 0.42, 0, 0.34);
    heartShape.bezierCurveTo(0, 0.42, 0.06, 0.62, 0.26, 0.62);
    heartShape.bezierCurveTo(0.68, 0.62, 0.72, 0.05, 0, -0.45);

    const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.1,
      bevelThickness: 0.12,
    });
    heartGeo.center();

    const heartMat = new THREE.MeshPhysicalMaterial({
      color: '#ff3b77',
      emissive: '#ff1f6b',
      emissiveIntensity: 0.95,
      roughness: 0.12,
      metalness: 0.1,
      clearcoat: 1.0,
      iridescence: 0.65,
    });
    const heart = new THREE.Mesh(heartGeo, heartMat);
    heart.position.set(0, 2.38, 0);
    heart.castShadow = true;
    g.add(heart);

    propAnchor.add(g);

    activePropAnim = (t) => {
      const beat = 1.0 + Math.pow(Math.max(0, Math.sin(t * 3.8)), 6) * 0.16;
      heart.scale.setScalar(beat);
      heart.rotation.y = t * 0.85;
      heart.position.y = 2.36 + Math.sin(t * 2.1) * 0.1;
    };
  }

  /**
   * 第 4 關線索：3D 冒著熱氣的大咖啡杯 + 愛心拉花 + 木頭杯墊 + 金黃可頌
   */
  function buildCafeProp() {
    const g = new THREE.Group();

    // Wooden coaster / saucer
    const coaster = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 0.95, 0.14, 24),
      new THREE.MeshStandardMaterial({ color: '#b07142', roughness: 0.75 })
    );
    coaster.position.y = 0.08;
    coaster.receiveShadow = true;
    g.add(coaster);

    // Cozy glazed cream ceramic mug
    const mugMat = new THREE.MeshPhysicalMaterial({
      color: '#fff9ed',
      roughness: 0.18,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });
    const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.62, 1.12, 28), mugMat);
    mugBody.position.set(-0.1, 0.68, 0);
    mugBody.castShadow = true;
    g.add(mugBody);

    // Turquoise cafe stripe band around mug
    const mugBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 0.68, 0.24, 28, 1, true),
      new THREE.MeshStandardMaterial({ color: '#14b8a6', roughness: 0.3 })
    );
    mugBand.position.set(-0.1, 0.66, 0);
    g.add(mugBand);

    // Mug handle
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.09, 10, 20, Math.PI * 1.15),
      mugMat
    );
    handle.position.set(0.62, 0.72, 0);
    handle.rotation.z = -Math.PI * 0.56;
    handle.castShadow = true;
    g.add(handle);

    // Heart Latte Art surface
    const latte = new THREE.Mesh(
      new THREE.CircleGeometry(0.7, 28),
      new THREE.MeshStandardMaterial({ map: createLatteArtTexture(), roughness: 0.32 })
    );
    latte.rotation.x = -Math.PI / 2;
    latte.position.set(-0.1, 1.25, 0);
    g.add(latte);

    // Cute golden croissant pastry beside the mug
    const croissantMat = new THREE.MeshStandardMaterial({ color: '#e69f3e', roughness: 0.55 });
    const croissant = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.12, 10, 16, Math.PI * 1.1), croissantMat);
    croissant.rotation.x = Math.PI / 2;
    croissant.rotation.z = 0.8;
    croissant.position.set(0.64, 0.24, 0.55);
    croissant.castShadow = true;
    g.add(croissant);

    // Rising warm aroma steam wisps
    const wisps = [];
    for (let i = 0; i < 8; i++) {
      const wisp = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 10, 8),
        new THREE.MeshBasicMaterial({
          color: '#fffaf0',
          transparent: true,
          opacity: 0.45,
          depthWrite: false,
        })
      );
      g.add(wisp);
      wisps.push({ mesh: wisp, phase: (i / 8) * Math.PI * 2, radius: 0.14 + (i % 3) * 0.08 });
    }

    propAnchor.add(g);

    activePropAnim = (t) => {
      g.rotation.y = Math.sin(t * 0.5) * 0.35;
      for (const wp of wisps) {
        const cycle = ((t * 0.58 + wp.phase) % 1.9) / 1.9;
        wp.mesh.position.set(
          -0.1 + Math.sin(t * 2.0 + wp.phase) * wp.radius,
          1.34 + cycle * 1.35,
          Math.cos(t * 1.7 + wp.phase) * wp.radius
        );
        wp.mesh.scale.setScalar(0.55 + cycle * 1.15);
        wp.mesh.material.opacity = Math.sin(cycle * Math.PI) * 0.44;
      }
    };
  }

  let doorOpenAmount = 0; // 0 = closed, 1 = wide open
  let isUnlocked = false;
  const lockedLightCol = new THREE.Color('#ffcb6b');
  const unlockedLightCol = new THREE.Color('#22f3c8');
  const lockedCrystalCol = new THREE.Color('#ffae2b');
  const unlockedCrystalCol = new THREE.Color('#1df2c5');

  return {
    gateGroup,
    clueArea,
    setLevelClue(level) {
      clearAnchor();
      if (level.propType === 'banana') buildBananaProp();
      else if (level.propType === 'bacon') buildBaconProp();
      else if (level.propType === 'life') buildLifeProp();
      else buildCafeProp();

      if (signFaceMat.map) signFaceMat.map.dispose();
      signFaceMat.map = createRiddleSignTexture(level);
      signFaceMat.needsUpdate = true;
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
      portalFloorRing.material.opacity = 0;
    },
    isPlayerEnteringPortal(playerPos) {
      if (!isUnlocked || doorOpenAmount < 0.45) return false;
      const dx = Math.abs(playerPos.x - GATE_POS.x);
      const dz = playerPos.z - GATE_POS.z;
      return dx < 2.25 && dz < 1.35 && dz > -2.5;
    },
    update(elapsed, dt) {
      // Smoothly swing double doors open when unlocked
      const targetOpen = isUnlocked ? 1 : 0;
      doorOpenAmount += (targetOpen - doorOpenAmount) * Math.min(1, dt * 2.6);
      const swingAngle = doorOpenAmount * Math.PI * 0.62;
      leftDoorPivot.rotation.y = -swingAngle;
      rightDoorPivot.rotation.y = swingAngle;

      // Update gate dynamic light & crystal lantern colors
      gateLight.color.lerpColors(lockedLightCol, unlockedLightCol, doorOpenAmount);
      gateLight.intensity = 5.0 + doorOpenAmount * 4.5 + Math.sin(elapsed * 3.0) * 0.45;
      crystalMat.emissive.lerpColors(lockedCrystalCol, unlockedCrystalCol, doorOpenAmount);
      crystalMat.color.lerpColors(lockedLightCol, unlockedLightCol, doorOpenAmount);
      runeStripMat.emissive.lerpColors(lockedCrystalCol, unlockedCrystalCol, doorOpenAmount);
      runeStripMat.emissiveIntensity = 0.85 + doorOpenAmount * 1.4;

      // Levitate & spin crystal lanterns
      for (const c of crystals) {
        c.crystal.position.y = c.baseY + Math.sin(elapsed * 2.1 + c.phase) * 0.16;
        c.crystal.rotation.y = elapsed * (0.9 + doorOpenAmount * 1.6);
        c.halo.position.y = c.crystal.position.y;
        c.halo.rotation.x = Math.sin(elapsed * 1.3 + c.phase) * 0.7;
        c.halo.rotation.y = elapsed * 1.1;
      }

      // Update swirling portal & volumetric sunbeams
      portalUniforms.uTime.value = elapsed;
      portalUniforms.uActive.value = doorOpenAmount;
      portalFloorRing.material.opacity = doorOpenAmount * (0.55 + Math.sin(elapsed * 4.0) * 0.15);
      sunbeamUniforms.uTime.value = elapsed;
      sunbeamUniforms.uColor.value.lerpColors(
        new THREE.Color('#dbeafe'),
        new THREE.Color('#99f6e4'),
        doorOpenAmount * 0.75
      );

      if (activePropAnim) {
        activePropAnim(elapsed);
      }
    },
  };
}
