import * as THREE from 'three';
import { MONSTER_TYPES, LEVEL_MONSTERS } from '../game/reactions.js';
import { getElementInfo } from '../game/elements.js';

const _camPos = new THREE.Vector3();
const _camDir = new THREE.Vector3();
const _toMonster = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _orbPos = new THREE.Vector3();

function createMonsterLabelTexture(monsterDef) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 176;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(15, 35, 52, 0.86)';
  ctx.beginPath();
  ctx.roundRect(10, 10, 492, 156, 34);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = monsterDef.accent;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 44px "Noto Sans TC", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(monsterDef.name, 256, 60);

  ctx.fillStyle = monsterDef.accent;
  ctx.font = '700 26px "Noto Sans TC", system-ui, sans-serif';
  ctx.fillText(monsterDef.badgeHint, 256, 118);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 管理 3D 化學反應小怪獸、浮動弱點標牌、元素能量彈投擲與反應粒子特效
 */
export class MonsterManager {
  constructor(scene, glowTex, textures = null) {
    this.scene = scene;
    this.glowTex = glowTex;
    this.textures = textures;
    this.monsters = new Map();
    this.projectiles = [];
    this.bursts = [];
    this.labelCache = new Map();
    this.lockedUid = null;
    this.texSets = textures
      ? {
          acid_slime: textures.monsterSlime,
          rust_golem: textures.monsterRust,
          fire_imp: textures.monsterFire,
          static_balloon: textures.monsterStatic,
        }
      : {};
  }

  getLabelTex(typeId) {
    if (!this.labelCache.has(typeId)) {
      this.labelCache.set(typeId, createMonsterLabelTexture(MONSTER_TYPES[typeId]));
    }
    return this.labelCache.get(typeId);
  }

  clearAll() {
    for (const m of this.monsters.values()) {
      this.scene.remove(m.root);
    }
    this.monsters.clear();
    this.lockedUid = null;
  }

  spawnForLevel(levelId) {
    this.clearAll();
    const defs = LEVEL_MONSTERS[levelId] || [];

    defs.forEach((def, idx) => {
      const mInfo = MONSTER_TYPES[def.type];
      const root = new THREE.Group();
      root.position.set(def.x, 0, def.z);
      this.scene.add(root);

      const bodyGroup = new THREE.Group();
      root.add(bodyGroup);

      const texSet = this.texSets[def.type];
      const bodyMat = new THREE.MeshStandardMaterial({
        map: texSet?.map || null,
        normalMap: texSet?.normalMap || null,
        normalScale: new THREE.Vector2(0.9, 0.9),
        color: texSet?.map ? '#ffffff' : mInfo.color,
        emissive: mInfo.color,
        emissiveIntensity: def.type === 'fire_imp' ? 0.36 : 0.16,
        roughness: def.type === 'rust_golem' ? 0.55 : 0.24,
        metalness: def.type === 'rust_golem' ? 0.45 : 0.1,
      });
      const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
      const pupilMat = new THREE.MeshBasicMaterial({ color: '#0f172a' });

      // Cute distinct silhouette per chemical monster type + orbiting secondary ring
      let hitTarget = null;
      let orbitRing = null;
      if (def.type === 'acid_slime') {
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.84, 18, 14), bodyMat);
        dome.scale.set(1.12, 0.85, 1.05);
        dome.position.y = 0.68;
        dome.castShadow = true;
        bodyGroup.add(dome);
        hitTarget = dome;
      } else if (def.type === 'rust_golem') {
        const torso = new THREE.Mesh(new THREE.DodecahedronGeometry(0.88, 0), bodyMat);
        torso.position.y = 0.92;
        torso.castShadow = true;
        bodyGroup.add(torso);
        hitTarget = torso;
        orbitRing = new THREE.Mesh(
          new THREE.TorusGeometry(1.15, 0.045, 6, 24),
          new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.8, roughness: 0.25 })
        );
        orbitRing.position.y = 0.92;
        bodyGroup.add(orbitRing);
      } else if (def.type === 'fire_imp') {
        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.78, 1.5, 12), bodyMat);
        flame.position.y = 0.85;
        flame.castShadow = true;
        bodyGroup.add(flame);
        hitTarget = flame;
      } else {
        const balloon = new THREE.Mesh(new THREE.SphereGeometry(0.84, 18, 14), bodyMat);
        balloon.position.y = 1.25;
        balloon.castShadow = true;
        bodyGroup.add(balloon);
        hitTarget = balloon;
        orbitRing = new THREE.Mesh(
          new THREE.TorusGeometry(1.12, 0.035, 6, 24),
          new THREE.MeshBasicMaterial({ color: '#ddd6fe' })
        );
        orbitRing.position.y = 1.25;
        bodyGroup.add(orbitRing);
      }

      hitTarget.userData.monsterUid = def.uid;

      // Expressive cute eyes facing forward
      const eyeY = def.type === 'static_balloon' ? 1.32 : 0.82;
      for (const side of [-1, 1]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), eyeWhiteMat);
        eye.position.set(side * 0.26, eyeY, 0.68);
        bodyGroup.add(eye);

        const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), pupilMat);
        pupil.position.set(side * 0.26, eyeY, 0.81);
        bodyGroup.add(pupil);
      }

      // Floating weakness nameplate billboard
      const labelSprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: this.getLabelTex(def.type), transparent: true })
      );
      labelSprite.position.set(0, 2.35, 0);
      labelSprite.scale.set(2.9, 1.0, 1);
      root.add(labelSprite);

      // Ground ring
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.78, 1.02, 24),
        new THREE.MeshBasicMaterial({
          color: mInfo.accent,
          transparent: true,
          opacity: 0.6,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.05;
      root.add(ring);

      this.monsters.set(def.uid, {
        uid: def.uid,
        type: def.type,
        info: mInfo,
        homeX: def.x,
        homeZ: def.z,
        root,
        bodyGroup,
        bodyMat,
        orbitRing,
        hitTarget,
        phase: idx * 2.1,
        defeated: false,
      });
    });
  }

  getActiveMeshes() {
    const out = [];
    for (const m of this.monsters.values()) {
      if (!m.defeated) out.push(m.hitTarget);
    }
    return out;
  }

  findAimedMonster(camera) {
    camera.getWorldPosition(_camPos);
    camera.getWorldDirection(_camDir);

    let best = null;
    let bestScore = Infinity;

    for (const m of this.monsters.values()) {
      if (m.defeated) continue;
      m.bodyGroup.getWorldPosition(_toMonster);
      _toMonster.y += 0.85;
      _toMonster.sub(_camPos);
      const dist = _toMonster.length();
      if (dist > 34 || dist < 1.0) continue;

      _dir.copy(_toMonster).divideScalar(dist);
      const dot = _camDir.dot(_dir);
      if (dot < 0.968) continue;

      const score = (1 - dot) * 140 + dist * 0.03;
      if (score < bestScore) {
        bestScore = score;
        best = m;
      }
    }

    this.lockedUid = best ? best.uid : null;
    return best;
  }

  launchReactionOrb(monsterUid, elementSymbol, camera, onHit) {
    const m = this.monsters.get(monsterUid);
    if (!m || m.defeated) return false;
    const elInfo = getElementInfo(elementSymbol);
    if (!elInfo) return false;

    camera.getWorldPosition(_camPos);
    camera.getWorldDirection(_camDir);
    const startPos = _camPos.clone().addScaledVector(_camDir, 1.1);
    startPos.y -= 0.25;

    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 12, 10),
      new THREE.MeshBasicMaterial({ color: elInfo.accent })
    );
    orb.position.copy(startPos);
    this.scene.add(orb);

    this.projectiles.push({
      orb,
      startPos,
      target: m,
      elementSymbol,
      elapsed: 0,
      duration: 0.36,
      onHit,
    });
    return true;
  }

  markDefeated(monsterUid, accentColor) {
    const m = this.monsters.get(monsterUid);
    if (!m || m.defeated) return;
    m.defeated = true;
    m.root.visible = false;

    // Reaction bubble / sparkle burst
    const origin = m.root.position.clone();
    origin.y += 1.0;
    for (let i = 0; i < 18; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.glowTex,
          color: i % 2 === 0 ? accentColor : '#ffffff',
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      sp.position.copy(origin);
      const sc = 0.45 + Math.random() * 0.45;
      sp.scale.set(sc, sc, 1);
      this.scene.add(sp);
      const a = Math.random() * Math.PI * 2;
      const spd = 2.0 + Math.random() * 3.5;
      this.bursts.push({
        sprite: sp,
        vel: new THREE.Vector3(Math.cos(a) * spd, 2.5 + Math.random() * 3.5, Math.sin(a) * spd),
        life: 0,
        maxLife: 0.75,
      });
    }
  }

  update(elapsed, dt, cameraPos) {
    // Real-time UV texture animation on monster skins
    if (this.texSets.acid_slime) {
      this.texSets.acid_slime.map.offset.y = (elapsed * 0.24) % 1;
      this.texSets.acid_slime.map.offset.x = Math.sin(elapsed * 0.9) * 0.08;
      this.texSets.acid_slime.normalMap.offset.copy(this.texSets.acid_slime.map.offset);
    }
    if (this.texSets.fire_imp) {
      this.texSets.fire_imp.map.offset.y = (-elapsed * 0.68) % 1;
      this.texSets.fire_imp.map.offset.x = (elapsed * 0.16) % 1;
      this.texSets.fire_imp.normalMap.offset.copy(this.texSets.fire_imp.map.offset);
    }
    if (this.texSets.rust_golem) {
      this.texSets.rust_golem.map.offset.x = (elapsed * 0.05) % 1;
      this.texSets.rust_golem.normalMap.offset.copy(this.texSets.rust_golem.map.offset);
    }
    if (this.texSets.static_balloon) {
      this.texSets.static_balloon.map.offset.x = (elapsed * 0.42) % 1;
      this.texSets.static_balloon.map.offset.y = (-elapsed * 0.34) % 1;
      this.texSets.static_balloon.normalMap.offset.copy(this.texSets.static_balloon.map.offset);
    }

    // 1. Gentle patrol, squishy breathing & face player
    for (const m of this.monsters.values()) {
      if (m.defeated) continue;
      const px = m.homeX + Math.sin(elapsed * 0.7 + m.phase) * 1.4;
      const pz = m.homeZ + Math.cos(elapsed * 0.6 + m.phase) * 1.1;
      m.root.position.set(px, 0, pz);
      m.bodyGroup.position.y = Math.abs(Math.sin(elapsed * 2.6 + m.phase)) * 0.22;

      if (m.type === 'acid_slime') {
        const sq = 1 + Math.sin(elapsed * 3.8 + m.phase) * 0.08;
        m.bodyGroup.scale.set(sq, 1 / sq, sq);
      } else if (m.type === 'fire_imp') {
        m.bodyMat.emissiveIntensity = 0.32 + Math.sin(elapsed * 8.5 + m.phase) * 0.14;
      }

      if (m.orbitRing) {
        m.orbitRing.rotation.x = Math.sin(elapsed * 1.4 + m.phase) * 0.6;
        m.orbitRing.rotation.y = elapsed * 1.6;
      }

      if (cameraPos) {
        m.bodyGroup.rotation.y = Math.atan2(cameraPos.x - px, cameraPos.z - pz);
      }
    }

    // 2. Projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.elapsed += dt;
      const t = Math.min(1, p.elapsed / p.duration);
      const targetPos = p.target.root.position;
      _orbPos.set(targetPos.x, 1.0, targetPos.z);
      p.orb.position.lerpVectors(p.startPos, _orbPos, t);
      p.orb.position.y += Math.sin(t * Math.PI) * 0.75;

      if (t >= 1) {
        this.scene.remove(p.orb);
        p.orb.material.dispose();
        this.projectiles.splice(i, 1);
        if (p.onHit) p.onHit(p.target, p.elementSymbol);
      }
    }

    // 3. Reaction bursts
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.life += dt;
      if (b.life >= b.maxLife) {
        this.scene.remove(b.sprite);
        b.sprite.material.dispose();
        this.bursts.splice(i, 1);
        continue;
      }
      b.vel.y -= 6.5 * dt;
      b.sprite.position.addScaledVector(b.vel, dt);
      b.sprite.material.opacity = 1 - b.life / b.maxLife;
    }
  }
}
