import * as THREE from 'three';
import { getElementInfo } from '../game/elements.js';
import { createElementCardTexture } from './textures.js';

const _camPos = new THREE.Vector3();
const _camDir = new THREE.Vector3();
const _toCard = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _camForward = new THREE.Vector3();
const _camUp = new THREE.Vector3(0, 1, 0);
const _dest = new THREE.Vector3();
const _ctrl = new THREE.Vector3();
const _pos = new THREE.Vector3();

/**
 * 管理場景中所有漂浮 3D 全息元素卡片、隔空弧線吸取動畫、星光拖尾與通關 3D 彩紙爆炸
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

    this.cardGeo = new THREE.BoxGeometry(1.52, 1.9, 0.09);
    this.rimMat = new THREE.MeshPhysicalMaterial({
      map: textures?.brass?.map || null,
      normalMap: textures?.brass?.normalMap || null,
      roughnessMap: textures?.brass?.roughnessMap || null,
      color: '#f8d264',
      metalness: 0.94,
      roughness: 0.16,
      clearcoat: 0.85,
      envMapIntensity: 1.5,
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

      // Front & Back foil card material with engraved Bohr orbital normal relief & holographic clearcoat
      const faceMat = new THREE.MeshPhysicalMaterial({
        map: tex,
        normalMap: this.textures?.cardFoil?.normalMap || null,
        normalScale: new THREE.Vector2(0.28, 0.28),
        roughnessMap: this.textures?.cardFoil?.roughnessMap || null,
        roughness: 0.22,
        metalness: 0.22,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        iridescence: 0.85,
        iridescenceIOR: 1.45,
        iridescenceThicknessRange: [180, 520],
        sheen: 0.45,
        sheenColor: new THREE.Color('#a5f3fc'),
        envMapIntensity: 1.6,
        emissive: new THREE.Color(info.color),
        emissiveIntensity: 0.12,
      });

      const materials = [
        this.rimMat,
        this.rimMat,
        this.rimMat,
        this.rimMat,
        faceMat,
        faceMat,
      ];

      const cardHolder = new THREE.Group();
      cardHolder.position.y = 2.05;
      root.add(cardHolder);

      const cardMesh = new THREE.Mesh(this.cardGeo, materials);
      cardMesh.userData.cardUid = cardData.uid;
      cardMesh.castShadow = true;
      cardHolder.add(cardMesh);

      const haloMat = new THREE.MeshBasicMaterial({
        color: info.accent,
        transparent: true,
        opacity: 0.52,
        blending: THREE.AdditiveBlending,
      });
      const halo = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.032, 6, 28), haloMat);
      halo.rotation.x = Math.PI * 0.42;
      cardHolder.add(halo);

      const innerHalo = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.022, 6, 24), haloMat);
      innerHalo.rotation.x = -Math.PI * 0.38;
      innerHalo.rotation.y = Math.PI * 0.35;
      cardHolder.add(innerHalo);

      const beaconMat = new THREE.MeshBasicMaterial({
        color: info.color,
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.72, 7.8, 12, 1, true), beaconMat);
      beacon.position.y = 3.9;
      root.add(beacon);

      const groundRingMat = new THREE.MeshBasicMaterial({
        color: info.accent,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const groundRing = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.94, 24), groundRingMat);
      groundRing.rotation.x = -Math.PI / 2;
      groundRing.position.y = 0.06;
      root.add(groundRing);

      this.items.set(cardData.uid, {
        uid: cardData.uid,
        symbol: cardData.symbol,
        info,
        homePos: new THREE.Vector3(cardData.x, 0, cardData.z),
        root,
        cardHolder,
        cardMesh,
        faceMat,
        halo,
        innerHalo,
        haloMat,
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
        meshes.push(entry.cardMesh);
      }
    }
    return meshes;
  }

  /**
   * 計算畫面中央準心自動鎖定目標（零記憶體配置）
   */
  findAimedCard(camera) {
    camera.getWorldPosition(_camPos);
    camera.getWorldDirection(_camDir);

    let bestEntry = null;
    let bestScore = Infinity;

    for (const entry of this.items.values()) {
      if (entry.collected || entry.flying) continue;
      entry.cardHolder.getWorldPosition(_toCard);
      _toCard.sub(_camPos);
      const dist = _toCard.length();
      if (dist > 68 || dist < 0.8) continue;

      _dir.copy(_toCard).divideScalar(dist);
      const dot = _camDir.dot(_dir);
      if (dot < 0.945) continue;

      const anglePenalty = (1 - dot) * 140;
      const score = anglePenalty + dist * 0.035;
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

    // Detach cardHolder into world space for smooth Bezier arc straight to player hand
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
   * 退回或重置時將卡片優雅放回原本草地位置
   */
  restoreCard(uid) {
    const entry = this.items.get(uid);
    if (!entry) return;
    entry.collected = false;
    entry.flying = false;
    entry.root.visible = true;
    entry.beacon.visible = true;
    entry.groundRing.visible = true;
    entry.root.attach(entry.cardHolder);
    entry.cardHolder.position.set(0, 2.05, 0);
    entry.cardHolder.scale.setScalar(1);
    entry.cardHolder.rotation.set(0, 0, 0);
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
    // 1. Animate idle floating, gentle player-facing shimmer sway, & lock-on / hint pulse
    for (const entry of this.items.values()) {
      if (entry.collected || entry.flying) continue;

      const isLocked = entry.uid === this.lockedUid;
      const isHinted = this.hintedSymbol && entry.symbol === this.hintedSymbol;

      entry.cardHolder.position.y = 2.02 + Math.sin(elapsed * 1.35 + entry.phase) * 0.1;
      if (cameraPos) {
        const faceAngle = Math.atan2(
          cameraPos.x - entry.homePos.x,
          cameraPos.z - entry.homePos.z
        );
        const sway = Math.sin(elapsed * (isLocked ? 1.6 : 0.85) + entry.phase) * 0.16;
        entry.cardHolder.rotation.y = faceAngle + sway;
      } else {
        entry.cardHolder.rotation.y = elapsed * (isLocked ? 1.1 : 0.45) + entry.phase;
      }

      const targetScale = isLocked ? 1.14 : isHinted ? 1.07 + Math.sin(elapsed * 4.2) * 0.04 : 1.0;
      const curScale = entry.cardHolder.scale.x;
      entry.cardHolder.scale.setScalar(curScale + (targetScale - curScale) * Math.min(1, dt * 10));

      entry.faceMat.emissiveIntensity = isLocked ? 0.36 : isHinted ? 0.30 : 0.12;
      entry.halo.rotation.z = elapsed * (isLocked ? 2.6 : 1.0);
      entry.innerHalo.rotation.z = -elapsed * (isLocked ? 3.2 : 1.4);
      entry.haloMat.opacity = isLocked ? 0.9 : isHinted ? 0.8 : 0.42;
      entry.haloMat.color.set(isLocked ? '#34f5c5' : isHinted ? '#fde047' : entry.info.accent);

      entry.beaconMat.opacity = isHinted
        ? 0.30 + Math.sin(elapsed * 6.5) * 0.1
        : isLocked
          ? 0.22
          : 0.18;
      entry.beaconMat.color.set(isHinted ? '#fde047' : entry.info.color);

      const ringPulse = 1.0 + Math.sin(elapsed * 2.8 + entry.phase) * 0.1;
      entry.groundRing.scale.setScalar(isLocked ? 1.24 : ringPulse);
      entry.groundRingMat.color.set(isHinted ? '#fde047' : entry.info.accent);
    }

    // 2. Update telekinetic Bezier arc suction animations
    for (let i = this.flyingAnimations.length - 1; i >= 0; i--) {
      const anim = this.flyingAnimations[i];
      anim.elapsed += dt;
      anim.sparkTimer += dt;
      const t = Math.min(1, anim.elapsed / anim.duration);
      const ease = 1 - Math.pow(1 - t, 3);

      // Compute dynamic destination just below-center of camera ("in hand")
      anim.camera.getWorldPosition(_camPos);
      anim.camera.getWorldDirection(_camForward);
      _dest.copy(_camPos).addScaledVector(_camForward, 1.35).addScaledVector(_camUp, -0.48);

      // Elevated arc control point
      _ctrl.copy(anim.startWorld).lerp(_dest, 0.48);
      _ctrl.y += 2.6;

      // Quadratic Bezier P(t) = (1-t)^2 P0 + 2(1-t)t P1 + t^2 P2
      const inv = 1 - ease;
      _pos
        .set(0, 0, 0)
        .addScaledVector(anim.startWorld, inv * inv)
        .addScaledVector(_ctrl, 2 * inv * ease)
        .addScaledVector(_dest, ease * ease);

      anim.entry.cardHolder.position.copy(_pos);
      anim.entry.cardHolder.rotation.y += dt * 11.0;
      anim.entry.cardHolder.rotation.z = Math.sin(t * Math.PI) * 0.45;
      anim.entry.cardHolder.scale.setScalar(1.0 - ease * 0.72);

      if (anim.sparkTimer > 0.036) {
        anim.sparkTimer = 0;
        this.spawnTrailSpark(_pos, anim.entry.info.accent);
        this.spawnTrailSpark(_pos, '#fff7cc');
      }

      if (t >= 1) {
        anim.entry.flying = false;
        anim.entry.collected = true;
        anim.entry.root.visible = false;
        anim.entry.root.attach(anim.entry.cardHolder);
        this.flyingAnimations.splice(i, 1);
        if (anim.onArrive) anim.onArrive(anim.entry);
      }
    }

    // 3. Update glowing starlight trails
    for (let i = this.trails.length - 1; i >= 0; i--) {
      const tr = this.trails[i];
      tr.life += dt;
      if (tr.life >= tr.maxLife) {
        this.scene.remove(tr.sprite);
        tr.sprite.material.dispose();
        this.trails.splice(i, 1);
        continue;
      }
      const p = tr.life / tr.maxLife;
      tr.sprite.position.addScaledVector(tr.vel, dt);
      tr.sprite.material.opacity = (1 - p) * 0.92;
      tr.sprite.scale.multiplyScalar(0.975);
    }

    // 4. Update 3D celebration confetti
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const cf = this.confetti[i];
      cf.life += dt;
      if (cf.life >= cf.maxLife) {
        this.scene.remove(cf.mesh);
        cf.mesh.material.dispose();
        this.confetti.splice(i, 1);
        continue;
      }
      cf.vel.y -= 9.2 * dt;
      cf.mesh.position.addScaledVector(cf.vel, dt);
      if (cf.mesh.position.y < 0.08) {
        cf.mesh.position.y = 0.08;
        cf.vel.multiplyScalar(0.4);
      }
      cf.mesh.rotation.x += cf.rotVel.x * dt;
      cf.mesh.rotation.y += cf.rotVel.y * dt;
      cf.mesh.rotation.z += cf.rotVel.z * dt;
    }
  }
}
