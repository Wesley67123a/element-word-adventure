import * as THREE from 'three';
import { getElementInfo } from '../game/elements.js';
import { createElementCardTexture } from './textures.js';
import { createAncientPbrTextures } from './ancientPbrTextures.js';

const _camPos = new THREE.Vector3();
const _camDir = new THREE.Vector3();
const _toCard = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _camForward = new THREE.Vector3();
const _camUp = new THREE.Vector3(0, 1, 0);
const _dest = new THREE.Vector3();
const _ctrl = new THREE.Vector3();
const _pos = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _centerNdc = new THREE.Vector2(0, 0);

/**
 * 管理場景中所有懸浮「厚實金屬邊框＋鋼化玻璃質感」大型元素展示牌、真實投射陰影、柔光環粒子、隔空吸取與通關彩紙
 */
export class ElementCardManager {
  constructor(scene, maxAniso, glowTex, textures = null) {
    this.scene = scene;
    this.maxAniso = maxAniso;
    this.glowTex = glowTex;
    this.textures = textures;
    this.cardTexCache = new Map();
    this.items = new Map(); // uid -> cardEntry
    this.flyingAnimations = [];
    this.trails = [];
    this.confetti = [];
    this.lockedUid = null;
    this.hintedSymbol = null;

    const labPbr = createAncientPbrTextures(maxAniso);

    // Enlarged monumental futuristic floating element slabs (thick dark-alloy bezel + energy glass)
    this.cardW = 2.68;
    this.cardH = 3.38;
    this.cardD = 0.32;

    // Recessed energy-glass core slab (inset inside thick machined dark futuristic titanium bezel)
    this.glassCoreGeo = new THREE.BoxGeometry(this.cardW - 0.24, this.cardH - 0.24, 0.2);
    // Outer tempered energy-glass reflection shell
    this.glassShellGeo = new THREE.BoxGeometry(this.cardW - 0.18, this.cardH - 0.18, 0.26);

    // Heavy machined futuristic dark-titanium bezel rails + precision corner armor + hex bolts
    this.railHGeo = new THREE.BoxGeometry(this.cardW + 0.08, 0.18, this.cardD);
    this.railVGeo = new THREE.BoxGeometry(0.18, this.cardH - 0.14, this.cardD);
    this.cornerCapGeo = new THREE.BoxGeometry(0.3, 0.3, this.cardD + 0.05);
    this.boltGeo = new THREE.CylinderGeometry(0.045, 0.045, this.cardD + 0.08, 6);
    this.boltGeo.rotateX(Math.PI / 2);

    // Full-slab invisible raycast hitbox matching the outer bezel so front cards always block rear cards
    this.hitboxGeo = new THREE.BoxGeometry(this.cardW + 0.12, this.cardH + 0.12, this.cardD + 0.16);
    this.hitboxMat = new THREE.MeshBasicMaterial({ visible: false });

    this.metalFrameMat = new THREE.MeshPhysicalMaterial({
      map: labPbr.brushedSteel.map,
      normalMap: labPbr.brushedSteel.normalMap,
      normalScale: new THREE.Vector2(1.25, 1.25),
      roughnessMap: labPbr.brushedSteel.roughnessMap,
      color: '#2b3b52',
      metalness: 0.95,
      roughness: 0.2,
      clearcoat: 0.92,
      clearcoatRoughness: 0.1,
      envMapIntensity: 2.15,
    });

    this.darkBoltMat = new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      metalness: 0.95,
      roughness: 0.22,
    });

    this.glassEdgeMat = new THREE.MeshPhysicalMaterial({
      color: '#bae6fd',
      emissive: '#0ea5e9',
      emissiveIntensity: 0.18,
      roughness: 0.04,
      metalness: 0.1,
      transmission: 0.0,
      transparent: true,
      opacity: 0.24,
      clearcoat: 1.0,
      clearcoatRoughness: 0.025,
      reflectivity: 1.0,
      envMapIntensity: 2.35,
      depthWrite: false,
    });

    this.trailGeo = new THREE.SpriteMaterial({
      map: glowTex,
      color: '#ffffff',
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
  }

  getCardTexture(symbol) {
    if (!this.cardTexCache.has(symbol)) {
      const info = getElementInfo(symbol);
      this.cardTexCache.set(symbol, createElementCardTexture(info, this.maxAniso));
    }
    return this.cardTexCache.get(symbol);
  }

  clearAll() {
    for (const entry of this.items.values()) {
      this.scene.remove(entry.root);
    }
    this.items.clear();
    this.flyingAnimations = [];
    this.lockedUid = null;
    this.hintedSymbol = null;
  }

  spawnCards(cardList) {
    this.clearAll();

    cardList.forEach((cardData, idx) => {
      const info = getElementInfo(cardData.symbol);
      const tex = this.getCardTexture(cardData.symbol);

      const root = new THREE.Group();
      root.position.set(cardData.x, 0, cardData.z);
      this.scene.add(root);

      // Edge-lit LED channel material along glass core perimeter
      const edgeGlowMat = new THREE.MeshStandardMaterial({
        color: info.accent,
        emissive: new THREE.Color(info.color),
        emissiveIntensity: 1.35,
        roughness: 0.16,
        metalness: 0.25,
      });

      // Category-specific physical PBR material response (real metallic luster vs plasma glass vs wafer vs mineral)
      const cat = info.category || '';
      const isMetal = /金屬|鑭系|錒系/.test(cat) && !/類金屬/.test(cat);
      const isNoble = /惰性氣體/.test(cat);
      const isMetalloid = /類金屬/.test(cat);

      const faceMat = new THREE.MeshPhysicalMaterial({
        map: tex,
        normalMap: this.textures?.cardFoil?.normalMap || null,
        normalScale: new THREE.Vector2(isMetal ? 0.32 : 0.2, isMetal ? 0.32 : 0.2),
        roughnessMap: this.textures?.cardFoil?.roughnessMap || null,
        roughness: isMetal ? 0.16 : isNoble ? 0.06 : isMetalloid ? 0.14 : 0.22,
        metalness: isMetal ? 0.84 : isMetalloid ? 0.65 : isNoble ? 0.12 : 0.22,
        clearcoat: 1.0,
        clearcoatRoughness: isMetal ? 0.06 : 0.04,
        iridescence: isMetalloid ? 0.85 : isNoble ? 0.65 : isMetal ? 0.2 : 0.32,
        iridescenceIOR: 1.48,
        iridescenceThicknessRange: [180, 520],
        reflectivity: 1.0,
        envMapIntensity: isMetal ? 2.15 : isMetalloid ? 2.05 : 1.85,
        emissive: new THREE.Color(info.color),
        emissiveIntensity: isNoble ? 0.34 : isMetal ? 0.12 : 0.18,
      });

      const coreMaterials = [
        edgeGlowMat,
        edgeGlowMat,
        edgeGlowMat,
        edgeGlowMat,
        faceMat,
        faceMat,
      ];

      const cardHolder = new THREE.Group();
      cardHolder.position.y = 2.98;
      root.add(cardHolder);

      // Main glass display core
      const cardMesh = new THREE.Mesh(this.glassCoreGeo, coreMaterials);
      cardMesh.userData.cardUid = cardData.uid;
      cardMesh.castShadow = true;
      cardMesh.receiveShadow = true;
      cardHolder.add(cardMesh);

      // Full-slab collision/raycast volume matching outer frame
      const hitboxMesh = new THREE.Mesh(this.hitboxGeo, this.hitboxMat);
      hitboxMesh.userData.cardUid = cardData.uid;
      cardHolder.add(hitboxMesh);

      // Subtle outer tempered glass reflection layer for realistic depth & specular sheen
      const glassShell = new THREE.Mesh(this.glassShellGeo, this.glassEdgeMat);
      cardHolder.add(glassShell);

      // Heavy machined brushed-metal outer bezel frame (top, bottom, left, right rails)
      const topRail = new THREE.Mesh(this.railHGeo, this.metalFrameMat);
      topRail.position.y = this.cardH * 0.5 - 0.04;
      topRail.castShadow = true;
      topRail.receiveShadow = true;
      cardHolder.add(topRail);

      const botRail = new THREE.Mesh(this.railHGeo, this.metalFrameMat);
      botRail.position.y = -(this.cardH * 0.5 - 0.04);
      botRail.castShadow = true;
      botRail.receiveShadow = true;
      cardHolder.add(botRail);

      const leftRail = new THREE.Mesh(this.railVGeo, this.metalFrameMat);
      leftRail.position.x = -(this.cardW * 0.5 - 0.04);
      leftRail.castShadow = true;
      leftRail.receiveShadow = true;
      cardHolder.add(leftRail);

      const rightRail = new THREE.Mesh(this.railVGeo, this.metalFrameMat);
      rightRail.position.x = this.cardW * 0.5 - 0.04;
      rightRail.castShadow = true;
      rightRail.receiveShadow = true;
      cardHolder.add(rightRail);

      // 4 machined corner brackets + precision hex bolts
      const cx = this.cardW * 0.5 - 0.03;
      const cy = this.cardH * 0.5 - 0.03;
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          const cap = new THREE.Mesh(this.cornerCapGeo, this.metalFrameMat);
          cap.position.set(sx * cx, sy * cy, 0);
          cap.castShadow = true;
          cardHolder.add(cap);

          const bolt = new THREE.Mesh(this.boltGeo, this.darkBoltMat);
          bolt.position.set(sx * cx, sy * cy, 0);
          cardHolder.add(bolt);
        }
      }

      // Refined, delicate physical optical light halos (not clunky toy rings)
      const haloMat = new THREE.MeshBasicMaterial({
        color: info.accent,
        transparent: true,
        opacity: 0.34,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const halo = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.018, 8, 44), haloMat);
      halo.rotation.x = Math.PI * 0.44;
      cardHolder.add(halo);

      const innerHalo = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.012, 8, 36), haloMat);
      innerHalo.rotation.x = -Math.PI * 0.38;
      innerHalo.rotation.y = Math.PI * 0.32;
      cardHolder.add(innerHalo);

      // Orbiting fine micro-particles around each physical slab
      const pCount = 12;
      const pPos = new Float32Array(pCount * 3);
      for (let p = 0; p < pCount; p++) {
        const a = (p / pCount) * Math.PI * 2;
        const r = 1.35 + (p % 3) * 0.28;
        pPos[p * 3] = Math.cos(a) * r;
        pPos[p * 3 + 1] = ((p % 5) - 2) * 0.52;
        pPos[p * 3 + 2] = Math.sin(a) * r * 0.55;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      const pMat = new THREE.PointsMaterial({
        map: this.glowTex,
        color: info.accent,
        size: 0.22,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const auraParticles = new THREE.Points(pGeo, pMat);
      cardHolder.add(auraParticles);

      // Subtle vertical optical locator shimmer (very soft, non-intrusive)
      const beaconMat = new THREE.MeshBasicMaterial({
        color: info.color,
        transparent: true,
        opacity: 0.06,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.95, 5.2, 14, 1, true), beaconMat);
      beacon.position.y = 2.6;
      root.add(beacon);

      // Soft physical light-bounce reflection pool on the white cleanroom floor directly beneath the slab
      const groundRingMat = new THREE.MeshBasicMaterial({
        map: this.glowTex,
        color: info.accent,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const groundRing = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), groundRingMat);
      groundRing.rotation.x = -Math.PI / 2;
      groundRing.position.y = 0.025;
      root.add(groundRing);

      this.items.set(cardData.uid, {
        uid: cardData.uid,
        symbol: cardData.symbol,
        info,
        homePos: new THREE.Vector3(cardData.x, 0, cardData.z),
        root,
        cardHolder,
        cardMesh,
        hitboxMesh,
        faceMat,
        edgeGlowMat,
        halo,
        innerHalo,
        haloMat,
        auraParticles,
        beacon,
        beaconMat,
        groundRing,
        groundRingMat,
        phase: idx * 1.15,
        collected: false,
        flying: false,
      });
    });
  }

  getActiveMeshes() {
    const meshes = [];
    for (const entry of this.items.values()) {
      if (!entry.collected && !entry.flying) {
        meshes.push(entry.hitboxMesh || entry.cardMesh);
      }
    }
    return meshes;
  }

  /**
   * 優先使用真實 3D 射線碰撞檢測（Raycaster），確保準心指住前方卡片時絕不會誤吸後方卡片；
   * 射線未直接擊中時才退回極窄錐角微輔助鎖定。
   */
  findAimedCard(camera) {
    camera.updateMatrixWorld();
    camera.getWorldPosition(_camPos);
    camera.getWorldDirection(_camDir);

    const activeHitboxes = [];
    for (const entry of this.items.values()) {
      if (entry.collected || entry.flying) continue;
      entry.cardHolder.updateMatrixWorld(true);
      activeHitboxes.push(entry.hitboxMesh || entry.cardMesh);
    }

    if (activeHitboxes.length === 0) {
      this.lockedUid = null;
      return null;
    }

    // 1. Exact center-reticle raycast against full-slab card hitboxes (always returns closest card first)
    _raycaster.setFromCamera(_centerNdc, camera);
    _raycaster.near = 0.2;
    _raycaster.far = 82;
    const hits = _raycaster.intersectObjects(activeHitboxes, false);
    if (hits.length > 0) {
      const hitUid = hits[0].object.userData.cardUid;
      const hitEntry = this.items.get(hitUid) || null;
      if (hitEntry && !hitEntry.collected && !hitEntry.flying) {
        this.lockedUid = hitEntry.uid;
        return hitEntry;
      }
    }

    // 2. Narrow angular aim-assist fallback only when reticle isn't directly on any card face
    let bestEntry = null;
    let bestScore = Infinity;

    for (const entry of this.items.values()) {
      if (entry.collected || entry.flying) continue;
      entry.cardHolder.getWorldPosition(_toCard);
      _toCard.sub(_camPos);
      const dist = _toCard.length();
      if (dist > 82 || dist < 0.8) continue;

      _dir.copy(_toCard).divideScalar(dist);
      const dot = _camDir.dot(_dir);
      if (dot < 0.978) continue;

      const anglePenalty = (1 - dot) * 90;
      const score = anglePenalty + dist * 0.14;
      if (score < bestScore) {
        bestScore = score;
        bestEntry = entry;
      }
    }

    this.lockedUid = bestEntry ? bestEntry.uid : null;
    return bestEntry;
  }

  setHintedSymbol(symbol) {
    this.hintedSymbol = symbol;
  }

  /**
   * 觸發隔空弧線吸取動畫 + 星光粒子拖尾，飛到手中時呼叫 onArrive
   */
  launchTelekineticPull(uid, camera, onArrive) {
    const entry = this.items.get(uid);
    if (!entry || entry.collected || entry.flying) return false;

    entry.flying = true;
    entry.beacon.visible = false;
    entry.groundRing.visible = false;

    const startWorld = new THREE.Vector3();
    entry.cardHolder.getWorldPosition(startWorld);

    this.scene.attach(entry.cardHolder);
    entry.cardHolder.position.copy(startWorld);

    this.flyingAnimations.push({
      entry,
      startWorld,
      camera,
      elapsed: 0,
      duration: 0.58,
      onArrive,
      sparkTimer: 0,
    });
    return true;
  }

  /**
   * 退回或重置時將卡片優雅放回原本位置（同時取消飛行中動畫）
   */
  restoreCard(uid) {
    for (let i = this.flyingAnimations.length - 1; i >= 0; i--) {
      if (this.flyingAnimations[i].entry?.uid === uid) {
        this.flyingAnimations.splice(i, 1);
      }
    }
    const entry = this.items.get(uid);
    if (!entry) return;
    entry.collected = false;
    entry.flying = false;
    entry.root.visible = true;
    entry.beacon.visible = true;
    entry.groundRing.visible = true;
    entry.root.attach(entry.cardHolder);
    entry.cardHolder.position.set(0, 2.98, 0);
    entry.cardHolder.scale.setScalar(1);
    entry.cardHolder.rotation.set(0, 0, 0);
  }

  cancelLastFlying() {
    if (this.flyingAnimations.length === 0) return null;
    const anim = this.flyingAnimations.pop();
    const uid = anim?.entry?.uid;
    if (uid) this.restoreCard(uid);
    return uid || null;
  }

  restoreAll() {
    this.flyingAnimations = [];
    for (const uid of this.items.keys()) {
      this.restoreCard(uid);
    }
    this.hintedSymbol = null;
  }

  spawnTrailSpark(pos, colorHex) {
    const mat = this.trailGeo.clone();
    mat.color = new THREE.Color(colorHex);
    const sprite = new THREE.Sprite(mat);
    sprite.position.copy(pos);
    const sz = 0.16 + Math.random() * 0.14;
    sprite.scale.set(sz, sz, 1);
    this.scene.add(sprite);
    this.trails.push({
      sprite,
      vel: new THREE.Vector3(
        (Math.random() - 0.5) * 1.1,
        0.35 + Math.random() * 0.7,
        (Math.random() - 0.5) * 1.1
      ),
      life: 0,
      maxLife: 0.42 + Math.random() * 0.2,
    });
  }

  /**
   * 通關大門解鎖時的 3D 彩紙與星光粒子大爆發
   */
  spawnCelebrationBurst(origin) {
    const colors = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#c77dff', '#34f5c5'];
    const pieceGeo = new THREE.PlaneGeometry(0.24, 0.14);

    for (let i = 0; i < 110; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: colors[i % colors.length],
        emissive: colors[i % colors.length],
        emissiveIntensity: 0.35,
        roughness: 0.3,
        metalness: 0.5,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(pieceGeo, mat);
      mesh.position.copy(origin);
      mesh.position.x += (Math.random() - 0.5) * 3.5;
      mesh.position.y += 2.2 + Math.random() * 2.5;
      mesh.position.z += (Math.random() - 0.5) * 1.2;
      this.scene.add(mesh);

      const angle = Math.random() * Math.PI * 2;
      const speed = 3.2 + Math.random() * 5.8;
      this.confetti.push({
        mesh,
        vel: new THREE.Vector3(
          Math.cos(angle) * speed,
          4.5 + Math.random() * 6.5,
          Math.sin(angle) * speed
        ),
        rotVel: new THREE.Vector3(
          (Math.random() - 0.5) * 12,
          (Math.random() - 0.5) * 12,
          (Math.random() - 0.5) * 12
        ),
        life: 0,
        maxLife: 3.4 + Math.random() * 1.5,
      });
    }
  }

  update(elapsed, dt, cameraPos = null) {
    for (const entry of this.items.values()) {
      if (entry.collected || entry.flying) continue;

      const isLocked = entry.uid === this.lockedUid;
      const isHinted = this.hintedSymbol && entry.symbol === this.hintedSymbol;

      entry.cardHolder.position.y = 2.98 + Math.sin(elapsed * 1.15 + entry.phase) * 0.11;
      if (cameraPos) {
        const faceAngle = Math.atan2(
          cameraPos.x - entry.homePos.x,
          cameraPos.z - entry.homePos.z
        );
        const sway = Math.sin(elapsed * (isLocked ? 1.4 : 0.72) + entry.phase) * 0.14;
        entry.cardHolder.rotation.y = faceAngle + sway;
      } else {
        entry.cardHolder.rotation.y = elapsed * (isLocked ? 0.95 : 0.38) + entry.phase;
      }

      const targetScale = isLocked ? 1.11 : isHinted ? 1.06 + Math.sin(elapsed * 4.2) * 0.035 : 1.0;
      const curScale = entry.cardHolder.scale.x;
      entry.cardHolder.scale.setScalar(curScale + (targetScale - curScale) * Math.min(1, dt * 10));

      entry.faceMat.emissiveIntensity = isLocked ? 0.34 : isHinted ? 0.28 : 0.14;
      entry.edgeGlowMat.emissiveIntensity = isLocked ? 2.2 : isHinted ? 1.9 : 1.25;

      entry.halo.rotation.z = elapsed * (isLocked ? 1.9 : 0.75);
      entry.innerHalo.rotation.z = -elapsed * (isLocked ? 2.4 : 1.05);
      entry.auraParticles.rotation.y = elapsed * 0.45 + entry.phase;
      entry.haloMat.opacity = isLocked ? 0.62 : isHinted ? 0.56 : 0.28;
      entry.haloMat.color.set(isLocked ? '#34f5c5' : isHinted ? '#fde047' : entry.info.accent);

      entry.beaconMat.opacity = isHinted
        ? 0.16 + Math.sin(elapsed * 6.5) * 0.06
        : isLocked
          ? 0.11
          : 0.045;
      entry.beaconMat.color.set(isHinted ? '#fde047' : entry.info.color);

      const ringPulse = 1.0 + Math.sin(elapsed * 2.2 + entry.phase) * 0.08;
      entry.groundRing.scale.setScalar(isLocked ? 1.22 : ringPulse);
      entry.groundRingMat.color.set(isHinted ? '#fde047' : entry.info.accent);
      entry.groundRingMat.opacity = isLocked ? 0.65 : isHinted ? 0.58 : 0.38;
    }

    // Update telekinetic Bezier arc suction animations
    for (let i = this.flyingAnimations.length - 1; i >= 0; i--) {
      const anim = this.flyingAnimations[i];
      anim.elapsed += dt;
      anim.sparkTimer += dt;
      const t = Math.min(1, anim.elapsed / anim.duration);
      const ease = 1 - Math.pow(1 - t, 3);

      anim.camera.getWorldPosition(_camPos);
      anim.camera.getWorldDirection(_camForward);
      _dest.copy(_camPos).addScaledVector(_camForward, 1.35).addScaledVector(_camUp, -0.48);

      _ctrl.lerpVectors(anim.startWorld, _dest, 0.48);
      _ctrl.y += 1.65;

      const inv = 1 - ease;
      _pos
        .copy(anim.startWorld)
        .multiplyScalar(inv * inv)
        .addScaledVector(_ctrl, 2 * inv * ease)
        .addScaledVector(_dest, ease * ease);

      anim.entry.cardHolder.position.copy(_pos);
      anim.entry.cardHolder.rotation.y += dt * 11.5;
      anim.entry.cardHolder.rotation.x += dt * 4.5;
      anim.entry.cardHolder.scale.setScalar(Math.max(0.16, 1.08 - ease * 0.85));

      if (anim.sparkTimer >= 0.03) {
        anim.sparkTimer = 0;
        this.spawnTrailSpark(_pos, anim.entry.info.accent);
      }

      if (t >= 1) {
        anim.entry.collected = true;
        anim.entry.flying = false;
        anim.entry.root.visible = false;
        anim.entry.root.attach(anim.entry.cardHolder);
        anim.entry.cardHolder.position.set(0, 2.98, 0);
        anim.entry.cardHolder.scale.setScalar(1);
        this.flyingAnimations.splice(i, 1);
        if (anim.onArrive) anim.onArrive(anim.entry);
      }
    }

    // Update spark trails
    for (let i = this.trails.length - 1; i >= 0; i--) {
      const tr = this.trails[i];
      tr.life += dt;
      if (tr.life >= tr.maxLife) {
        this.scene.remove(tr.sprite);
        tr.sprite.material.dispose();
        this.trails.splice(i, 1);
        continue;
      }
      tr.sprite.position.addScaledVector(tr.vel, dt);
      tr.sprite.material.opacity = 1 - tr.life / tr.maxLife;
      tr.sprite.scale.multiplyScalar(0.96);
    }

    // Update celebration 3D confetti burst
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const cf = this.confetti[i];
      cf.life += dt;
      if (cf.life >= cf.maxLife) {
        this.scene.remove(cf.mesh);
        cf.mesh.material.dispose();
        this.confetti.splice(i, 1);
        continue;
      }
      cf.vel.y -= 9.5 * dt;
      cf.vel.multiplyScalar(0.992);
      cf.mesh.position.addScaledVector(cf.vel, dt);
      cf.mesh.rotation.x += cf.rotVel.x * dt;
      cf.mesh.rotation.y += cf.rotVel.y * dt;
      cf.mesh.rotation.z += cf.rotVel.z * dt;
    }
  }
}
