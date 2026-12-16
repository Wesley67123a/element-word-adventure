import * as THREE from 'three';

/**
 * 載入所有 PBR 紋理組（Albedo + Normal + Roughness）並全面啟用最高各向異性過濾
 */
export function loadPbrTextures(renderer) {
  const loader = new THREE.TextureLoader();
  const maxAniso = Math.min(16, renderer.capabilities.getMaxAnisotropy());

  const loadTex = (path, { repeat = [1, 1], srgb = true } = {}) => {
    const tex = loader.load(path);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
    tex.anisotropy = maxAniso;
    tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    return tex;
  };

  return {
    grass: {
      map: loadTex('./textures/grass_albedo.jpg', { repeat: [32, 32], srgb: true }),
      normalMap: loadTex('./textures/grass_normal.jpg', { repeat: [32, 32], srgb: false }),
      roughnessMap: loadTex('./textures/grass_roughness.jpg', { repeat: [32, 32], srgb: false }),
    },
    cobble: {
      map: loadTex('./textures/cobble_albedo.jpg', { repeat: [1.8, 19.0], srgb: true }),
      normalMap: loadTex('./textures/cobble_normal.jpg', { repeat: [1.8, 19.0], srgb: false }),
      roughnessMap: loadTex('./textures/cobble_roughness.jpg', { repeat: [1.8, 19.0], srgb: false }),
    },
    cobblePlaza: {
      map: loadTex('./textures/hex_plaza_albedo.jpg', { repeat: [2.6, 2.6], srgb: true }),
      normalMap: loadTex('./textures/hex_plaza_normal.jpg', { repeat: [2.6, 2.6], srgb: false }),
      roughnessMap: loadTex('./textures/hex_plaza_roughness.jpg', { repeat: [2.6, 2.6], srgb: false }),
    },
    limestone: {
      map: loadTex('./textures/limestone_albedo.jpg', { repeat: [1.5, 1.5], srgb: true }),
      normalMap: loadTex('./textures/limestone_normal.jpg', { repeat: [1.5, 1.5], srgb: false }),
      roughnessMap: loadTex('./textures/limestone_roughness.jpg', { repeat: [1.5, 1.5], srgb: false }),
    },
    brass: {
      map: loadTex('./textures/brass_albedo.jpg', { repeat: [2, 2], srgb: true }),
      normalMap: loadTex('./textures/brass_normal.jpg', { repeat: [2, 2], srgb: false }),
      roughnessMap: loadTex('./textures/brass_roughness.jpg', { repeat: [2, 2], srgb: false }),
    },
    crystal: {
      map: loadTex('./textures/crystal_albedo.jpg', { repeat: [1.2, 1.2], srgb: true }),
      normalMap: loadTex('./textures/crystal_normal.jpg', { repeat: [1.2, 1.2], srgb: false }),
      roughnessMap: loadTex('./textures/crystal_roughness.jpg', { repeat: [1.2, 1.2], srgb: false }),
    },
    alchemyLiquid: {
      map: loadTex('./textures/alchemy_liquid_albedo.jpg', { repeat: [2, 1.2], srgb: true }),
      normalMap: loadTex('./textures/alchemy_liquid_normal.jpg', { repeat: [2, 1.2], srgb: false }),
      roughnessMap: loadTex('./textures/alchemy_liquid_roughness.jpg', { repeat: [2, 1.2], srgb: false }),
    },
    cardFoil: {
      map: loadTex('./textures/card_foil_albedo.jpg', { repeat: [1, 1], srgb: true }),
      normalMap: loadTex('./textures/card_foil_normal.jpg', { repeat: [1, 1], srgb: false }),
      roughnessMap: loadTex('./textures/card_foil_roughness.jpg', { repeat: [1, 1], srgb: false }),
    },
    stone: {
      map: loadTex('./textures/stone_albedo.jpg', { repeat: [1.5, 2.5], srgb: true }),
      normalMap: loadTex('./textures/stone_normal.jpg', { repeat: [1.5, 2.5], srgb: false }),
      roughnessMap: loadTex('./textures/stone_roughness.jpg', { repeat: [1.5, 2.5], srgb: false }),
    },
    stoneArch: {
      map: loadTex('./textures/stone_albedo.jpg', { repeat: [2.0, 1.3], srgb: true }),
      normalMap: loadTex('./textures/stone_normal.jpg', { repeat: [2.0, 1.3], srgb: false }),
      roughnessMap: loadTex('./textures/stone_roughness.jpg', { repeat: [2.0, 1.3], srgb: false }),
    },
    oakDoor: {
      map: loadTex('./textures/oak_door_albedo.jpg', { repeat: [1, 1], srgb: true }),
      normalMap: loadTex('./textures/oak_door_normal.jpg', { repeat: [1, 1], srgb: false }),
      roughnessMap: loadTex('./textures/oak_door_roughness.jpg', { repeat: [1, 1], srgb: false }),
    },
    bark: {
      map: loadTex('./textures/bark_albedo.jpg', { repeat: [1.5, 2.5], srgb: true }),
      normalMap: loadTex('./textures/bark_normal.jpg', { repeat: [1.5, 2.5], srgb: false }),
      roughnessMap: loadTex('./textures/bark_roughness.jpg', { repeat: [1.5, 2.5], srgb: false }),
    },
    foliage: {
      map: loadTex('./textures/foliage_albedo.jpg', { repeat: [2, 2], srgb: true }),
      normalMap: loadTex('./textures/foliage_normal.jpg', { repeat: [2, 2], srgb: false }),
    },
    banana: {
      map: loadTex('./textures/banana_albedo.jpg', { repeat: [1, 1], srgb: true }),
      normalMap: loadTex('./textures/banana_normal.jpg', { repeat: [1, 1], srgb: false }),
      roughnessMap: loadTex('./textures/banana_roughness.jpg', { repeat: [1, 1], srgb: false }),
    },
    woodSign: {
      map: loadTex('./textures/wood_sign_albedo.jpg', { repeat: [1.5, 1], srgb: true }),
      normalMap: loadTex('./textures/wood_sign_normal.jpg', { repeat: [1.5, 1], srgb: false }),
      roughnessMap: loadTex('./textures/wood_sign_roughness.jpg', { repeat: [1.5, 1], srgb: false }),
    },
    skyClouds: loadTex('./textures/sky_clouds.jpg', { repeat: [1, 1], srgb: false }),
    hill: {
      map: loadTex('./textures/hill_albedo.jpg', { repeat: [3, 2], srgb: true }),
      normalMap: loadTex('./textures/hill_normal.jpg', { repeat: [3, 2], srgb: false }),
    },
  };
}

/**
 * 使用 PMREMGenerator 建立 1024x512 含雲朵與暖陽的程式化環境反射貼圖
 * 讓金屬飾條、水晶燈、平底鍋與全息元素卡呈現真實環境反光
 */
export function createFairytaleEnvMap(renderer) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Sky to ground equirectangular gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#1e6fd9');
  grad.addColorStop(0.28, '#5eb8ff');
  grad.addColorStop(0.47, '#d4f1ff');
  grad.addColorStop(0.51, '#fff3cf');
  grad.addColorStop(0.56, '#7cb855');
  grad.addColorStop(1.0, '#2d5c2b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Soft sunlit clouds in upper hemisphere
  ctx.save();
  for (let i = 0; i < 34; i++) {
    const cx = (i * 97 + 60) % 1024;
    const cy = 70 + ((i * 53) % 140);
    const rx = 45 + (i % 5) * 22;
    const ry = 16 + (i % 4) * 7;
    const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    cg.addColorStop(0, 'rgba(255,255,255,0.88)');
    cg.addColorStop(0.55, 'rgba(255,250,240,0.45)');
    cg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Warm sun reflection disc
  const sunX = 720;
  const sunY = 148;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 130);
  sunGlow.addColorStop(0, 'rgba(255,255,245,1)');
  sunGlow.addColorStop(0.18, 'rgba(255,242,190,0.95)');
  sunGlow.addColorStop(0.45, 'rgba(255,214,130,0.35)');
  sunGlow.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 130, 0, Math.PI * 2);
  ctx.fill();

  const equirect = new THREE.CanvasTexture(canvas);
  equirect.mapping = THREE.EquirectangularReflectionMapping;
  equirect.colorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromEquirectangular(equirect);
  equirect.dispose();
  pmrem.dispose();
  return envRT.texture;
}

/**
 * 使用 PMREMGenerator 建立 2048x1024 高解析外太空銀河、極光與星芒環境反射貼圖
 */
export function createSpaceEnvMap(renderer) {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  // Deep cosmic sky upper hemisphere + dark emerald-slate lower ground bounce
  const grad = ctx.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0.0, '#040714');
  grad.addColorStop(0.28, '#0d1838');
  grad.addColorStop(0.47, '#1a2855');
  grad.addColorStop(0.52, '#1f3a3d');
  grad.addColorStop(1.0, '#0d1824');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 2048, 1024);

  // Soft luminous cyan, violet, and gold nebula patches in upper hemisphere
  const nebPatches = [
    { x: 440, y: 240, r: 340, c0: 'rgba(34,211,238,0.48)', c1: 'rgba(34,211,238,0)' },
    { x: 960, y: 190, r: 380, c0: 'rgba(168,85,247,0.45)', c1: 'rgba(168,85,247,0)' },
    { x: 1520, y: 330, r: 320, c0: 'rgba(251,191,36,0.38)', c1: 'rgba(251,191,36,0)' },
    { x: 1800, y: 220, r: 290, c0: 'rgba(56,189,248,0.42)', c1: 'rgba(56,189,248,0)' },
    { x: 220, y: 350, r: 260, c0: 'rgba(168,85,247,0.34)', c1: 'rgba(168,85,247,0)' },
  ];
  for (const p of nebPatches) {
    const ng = ctx.createRadialGradient(p.x, p.y, 18, p.x, p.y, p.r);
    ng.addColorStop(0, p.c0);
    ng.addColorStop(1, p.c1);
    ctx.fillStyle = ng;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft cyan-emerald aurora band near the horizon for rich metallic horizon reflections
  const aurora = ctx.createLinearGradient(0, 420, 0, 500);
  aurora.addColorStop(0.0, 'rgba(34, 211, 238, 0)');
  aurora.addColorStop(0.45, 'rgba(52, 245, 197, 0.34)');
  aurora.addColorStop(0.8, 'rgba(168, 85, 247, 0.22)');
  aurora.addColorStop(1.0, 'rgba(168, 85, 247, 0)');
  ctx.fillStyle = aurora;
  ctx.fillRect(0, 420, 2048, 80);

  // Pinpoint specular star glints across upper sky
  for (let i = 0; i < 140; i++) {
    const sx = (i * 293 + 83) % 2048;
    const sy = 24 + ((i * 179) % 420);
    const sr = 1.4 + (i % 4) * 0.7;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(224,242,254,0.9)' : i % 3 === 1 ? 'rgba(254,240,138,0.9)' : 'rgba(233,213,255,0.85)';
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp bright star-sun reflection disc for crisp metallic & glass specular highlights
  const sunX = 1440;
  const sunY = 296;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 210);
  sunGlow.addColorStop(0, 'rgba(255,255,252,1)');
  sunGlow.addColorStop(0.16, 'rgba(255,244,212,0.96)');
  sunGlow.addColorStop(0.44, 'rgba(165,243,252,0.40)');
  sunGlow.addColorStop(1, 'rgba(165,243,252,0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 210, 0, Math.PI * 2);
  ctx.fill();

  const equirect = new THREE.CanvasTexture(canvas);
  equirect.mapping = THREE.EquirectangularReflectionMapping;
  equirect.colorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromEquirectangular(equirect);
  equirect.dispose();
  pmrem.dispose();
  return envRT.texture;
}

/**
 * 產生超銳利 1024x1280 全息雷射元素卡片貼圖（含對角光澤漸層、微點雷射反光與雙金邊框）
 */
export function createElementCardTexture(elementInfo, maxAniso = 8) {
  const w = 1024;
  const h = 1280;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Rich crystal-card background gradient
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, elementInfo.bgDark);
  bg.addColorStop(0.48, elementInfo.color);
  bg.addColorStop(1, elementInfo.bgDark);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Diagonal prismatic sheen bands
  ctx.save();
  ctx.globalAlpha = 0.24;
  const sheen = ctx.createLinearGradient(0, h * 0.15, w, h * 0.85);
  sheen.addColorStop(0.0, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.28, 'rgba(255,255,255,0.85)');
  sheen.addColorStop(0.42, 'rgba(186,230,253,0.45)');
  sheen.addColorStop(0.58, 'rgba(254,240,138,0.65)');
  sheen.addColorStop(0.74, 'rgba(255,255,255,0.85)');
  sheen.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  // Holographic micro-dot sparkle matrix
  ctx.save();
  for (let row = 0; row < 28; row++) {
    for (let col = 0; col < 22; col++) {
      const x = 44 + col * 44 + (row % 2) * 22;
      const y = 48 + row * 44;
      const pulse = Math.sin(row * 0.7 + col * 0.9) * 0.5 + 0.5;
      if (pulse > 0.45) {
        ctx.fillStyle = `rgba(255,255,255,${(pulse - 0.35) * 0.28})`;
        ctx.beginPath();
        ctx.arc(x, y, 2.2 + pulse * 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();

  // Central translucent luminous orb behind symbol
  const orb = ctx.createRadialGradient(w * 0.5, h * 0.48, 30, w * 0.5, h * 0.48, 340);
  orb.addColorStop(0, 'rgba(255,255,255,0.42)');
  orb.addColorStop(0.55, 'rgba(255,255,255,0.12)');
  orb.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = orb;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.48, 340, 0, Math.PI * 2);
  ctx.fill();

  // Subtle Bohr orbital rings motif
  ctx.save();
  ctx.translate(w * 0.5, h * 0.48);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 4;
  for (let a = 0; a < 3; a++) {
    ctx.save();
    ctx.rotate((a * Math.PI) / 3);
    ctx.beginPath();
    ctx.ellipse(0, 0, 310, 118, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // Outer golden foil frame & inner crisp light border
  const roundRect = (x, y, rw, rh, r) => {
    ctx.beginPath();
    ctx.roundRect(x, y, rw, rh, r);
  };

  const goldGrad = ctx.createLinearGradient(0, 0, w, h);
  goldGrad.addColorStop(0, '#fff7cc');
  goldGrad.addColorStop(0.35, '#fbbf24');
  goldGrad.addColorStop(0.7, '#fde68a');
  goldGrad.addColorStop(1, '#d97706');

  ctx.lineWidth = 26;
  ctx.strokeStyle = goldGrad;
  roundRect(26, 26, w - 52, h - 52, 64);
  ctx.stroke();

  ctx.lineWidth = 7;
  ctx.strokeStyle = 'rgba(255,255,255,0.82)';
  roundRect(62, 62, w - 124, h - 124, 42);
  ctx.stroke();

  // Atomic number pill (top-left)
  ctx.fillStyle = 'rgba(15, 23, 42, 0.58)';
  roundRect(102, 102, 224, 110, 36);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = elementInfo.accent;
  roundRect(102, 102, 224, 110, 36);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 66px "Nunito", "Fredoka", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(elementInfo.number), 214, 160);

  // Category tag (top-right)
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  roundRect(w - 372, 112, 270, 90, 32);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 40px "Cubic11", "Fredoka", sans-serif';
  ctx.fillText(elementInfo.category, w - 237, 158);

  // Giant bold Chemical Symbol with crisp drop shadow
  ctx.save();
  ctx.shadowColor = 'rgba(15,23,42,0.52)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 390px "Fredoka", "Nunito", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(elementInfo.symbol, w * 0.5, h * 0.49);
  ctx.restore();

  // Bottom frosted nameplate
  ctx.fillStyle = 'rgba(15, 23, 42, 0.56)';
  roundRect(102, h - 320, w - 204, 214, 42);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  roundRect(102, h - 320, w - 204, 214, 42);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 108px "Cubic11", "Fredoka", sans-serif';
  ctx.fillText(elementInfo.zhName, w * 0.5, h - 242);

  ctx.fillStyle = elementInfo.accent;
  ctx.font = '700 52px "Nunito", system-ui, sans-serif';
  ctx.fillText(elementInfo.enName.toUpperCase(), w * 0.5, h - 148);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

/**
 * 繪製大門上方即時密碼顯示螢幕貼圖
 */
export function drawGateMarqueeCanvas(canvas, slots, levelNum, unlocked) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d');

  // Deep starry slate stone screen
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, unlocked ? '#053b34' : '#10203a');
  bg.addColorStop(1, unlocked ? '#0b5c4d' : '#182b4d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle illuminated border
  ctx.lineWidth = 14;
  ctx.strokeStyle = unlocked ? '#34f5c5' : '#fbbf24';
  ctx.strokeRect(12, 12, w - 24, h - 24);

  // Header status text
  ctx.fillStyle = unlocked ? '#99f6e4' : '#fde68a';
  ctx.font = '800 42px "Cubic11", "Fredoka", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    unlocked ? `第 ${levelNum} 關密碼解開 · 請進入傳送門` : `第 ${levelNum} 關 · 元素密碼聖殿`,
    w / 2,
    66
  );

  // Letter slots
  const count = Math.max(1, slots.length);
  const gap = 22;
  const boxW = Math.min(138, (w - 120 - gap * (count - 1)) / count);
  const boxH = 156;
  const totalW = count * boxW + (count - 1) * gap;
  const startX = (w - totalW) / 2;
  const boxY = 114;

  slots.forEach((slot, idx) => {
    const bx = startX + idx * (boxW + gap);
    ctx.beginPath();
    ctx.roundRect(bx, boxY, boxW, boxH, 22);

    if (unlocked || slot.correct) {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.32)';
      ctx.strokeStyle = '#34f5c5';
    } else if (slot.wrong) {
      ctx.fillStyle = 'rgba(245, 158, 11, 0.34)';
      ctx.strokeStyle = '#fb923c';
    } else {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.65)';
    }
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.fillStyle = slot.filled ? '#ffffff' : '#fde68a';
    ctx.font = '900 94px "Fredoka", "Nunito", system-ui, sans-serif';
    ctx.fillText(slot.char, bx + boxW / 2, boxY + boxH / 2 + 4);
  });
}

/**
 * 繪製現場謎語木牌貼圖
 */
export function createRiddleSignTexture(level) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Warm painted cedar wood plank
  const bg = ctx.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, '#7c4a24');
  bg.addColorStop(0.5, '#683b1a');
  bg.addColorStop(1, '#522c11');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle horizontal wood grain streaks
  ctx.strokeStyle = 'rgba(42, 20, 8, 0.25)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 24; i++) {
    const y = i * 22 + 6;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(320, y + ((i % 3) - 1) * 8, 680, y - ((i % 3) - 1) * 8, 1024, y);
    ctx.stroke();
  }

  // Carved inner parchment panel
  ctx.fillStyle = '#fff8e7';
  ctx.beginPath();
  ctx.roundRect(42, 42, 940, 428, 36);
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#92400e';
  ctx.stroke();

  // Subtle parchment grain speckles & 4 brass corner rivets
  ctx.fillStyle = 'rgba(120, 74, 28, 0.06)';
  for (let i = 0; i < 160; i++) {
    const gx = 56 + ((i * 197) % 912);
    const gy = 56 + ((i * 131) % 400);
    ctx.fillRect(gx, gy, 6, 3);
  }
  [
    [76, 76],
    [948, 76],
    [76, 436],
    [948, 436],
  ].forEach(([rx, ry]) => {
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.arc(rx, ry, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(rx - 3, ry - 3, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  // Header badge
  ctx.fillStyle = '#9a3412';
  ctx.font = '700 38px "Cubic11", "Fredoka", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`第 ${level.id} 關 · 展示台靈感牌`, 512, 104);

  // Pedestal example line
  const signExample = level.signExample || level.clueTitle || '';
  if (signExample) {
    ctx.fillStyle = '#7c2d12';
    ctx.font = '700 44px "Cubic11", "Fredoka", sans-serif';
    ctx.fillText(signExample, 512, 174);
  }

  // Free-spelling body text wrapped cleanly within 820px maxWidth
  const bodyText = '除了牌子提示，場上其他元素也能自由組成英文單字喔！';
  ctx.fillStyle = '#291c0e';
  ctx.font = '700 38px "Cubic11", "Fredoka", sans-serif';
  const maxWidth = 820;
  const lines = [];
  let currentLine = '';
  for (const ch of bodyText) {
    const testLine = currentLine + ch;
    if (ctx.measureText(testLine).width > maxWidth && currentLine.length > 0) {
      lines.push(currentLine);
      currentLine = ch;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) lines.push(currentLine);

  const lineHeight = 52;
  const startY = 266 - ((Math.min(lines.length, 2) - 1) * lineHeight) / 2;
  lines.slice(0, 2).forEach((line, idx) => {
    ctx.fillText(line, 512, startY + idx * lineHeight);
  });

  // Free-spelling mystery pill
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.roundRect(132, 366, 760, 68, 16);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#b45309';
  ctx.stroke();

  ctx.fillStyle = '#78350f';
  ctx.font = '700 31px "Cubic11", "Fredoka", sans-serif';
  ctx.fillText('至少 2 張元素卡 · 拼出任何單字都能開門！', 512, 401);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 條紋培根紋理（供第 2 關 3D 平底鍋模型使用）
 */
export function createBaconTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  const bands = [
    { h: 0.18, color: '#991b1b' },
    { h: 0.14, color: '#fde68a' },
    { h: 0.24, color: '#b91c1c' },
    { h: 0.15, color: '#fef3c7' },
    { h: 0.18, color: '#991b1b' },
    { h: 0.11, color: '#f59e0b' },
  ];
  let y = 0;
  for (const band of bands) {
    const bh = band.h * 128;
    ctx.fillStyle = band.color;
    ctx.fillRect(0, y, 256, bh + 1);
    y += bh;
  }

  // Sear marks
  ctx.fillStyle = 'rgba(69, 10, 10, 0.28)';
  for (let i = 0; i < 18; i++) {
    ctx.beginPath();
    ctx.ellipse(14 + i * 14, 30 + (i % 3) * 28, 12, 5, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 拿鐵愛心拉花貼圖（供第 4 關 3D 咖啡杯使用）
 */
export function createLatteArtTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const crema = ctx.createRadialGradient(256, 256, 30, 256, 256, 256);
  crema.addColorStop(0, '#a66939');
  crema.addColorStop(0.7, '#874c22');
  crema.addColorStop(1, '#592e11');
  ctx.fillStyle = crema;
  ctx.fillRect(0, 0, 512, 512);

  // Creamy heart rosetta
  ctx.save();
  ctx.translate(256, 266);
  ctx.fillStyle = '#fff6e8';
  ctx.shadowColor = 'rgba(255,246,232,0.5)';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.moveTo(0, 110);
  ctx.bezierCurveTo(-165, 20, -155, -130, -52, -120);
  ctx.bezierCurveTo(-12, -116, 0, -72, 0, -56);
  ctx.bezierCurveTo(0, -72, 12, -116, 52, -120);
  ctx.bezierCurveTo(155, -130, 165, 20, 0, 110);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 氣態巨行星 1024x512 條紋雲帶貼圖（藍寶石、青綠與奶油金大氣雙漩渦）
 */
export function createGasGiantTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const bands = [
    [0.0, '#0f172a'],
    [0.10, '#172554'],
    [0.20, '#1e3a8a'],
    [0.29, '#38bdf8'],
    [0.37, '#e0f2fe'],
    [0.45, '#fde68a'],
    [0.54, '#22d3ee'],
    [0.63, '#1d4ed8'],
    [0.72, '#f5d0fe'],
    [0.82, '#1e40af'],
    [0.91, '#172554'],
    [1.0, '#0f172a'],
  ];
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  for (const [stop, col] of bands) grad.addColorStop(stop, col);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Fine wavy horizontal wind shear streaks
  for (let i = 0; i < 48; i++) {
    const y = 12 + i * 10.2;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.13)' : 'rgba(15,23,42,0.2)';
    ctx.lineWidth = 2 + (i % 4);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(320, y + ((i % 3) - 1) * 14, 680, y - ((i % 3) - 1) * 14, 1024, y);
    ctx.stroke();
  }

  // Dual luminous atmospheric vortex storm eddies
  const storms = [
    { x: 640, y: 292, rx: 68, ry: 34, c0: 'rgba(254,240,138,0.88)', c1: 'rgba(56,189,248,0.58)' },
    { x: 310, y: 196, rx: 46, ry: 22, c0: 'rgba(224,242,254,0.82)', c1: 'rgba(168,85,247,0.48)' },
  ];
  for (const s of storms) {
    const storm = ctx.createRadialGradient(s.x, s.y, 6, s.x, s.y, s.rx);
    storm.addColorStop(0, s.c0);
    storm.addColorStop(0.45, s.c1);
    storm.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = storm;
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, s.rx, s.ry, 0.08, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 行星光環同心環帶貼圖（配合 RingGeometry 徑向 UV，含卡西尼縫隙）
 */
export function createPlanetRingTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);

  const cx = 256;
  const cy = 256;
  const ringGrad = ctx.createRadialGradient(cx, cy, 140, cx, cy, 254);
  ringGrad.addColorStop(0.0, 'rgba(147, 197, 253, 0.0)');
  ringGrad.addColorStop(0.08, 'rgba(125, 211, 252, 0.55)');
  ringGrad.addColorStop(0.24, 'rgba(253, 230, 138, 0.85)');
  ringGrad.addColorStop(0.42, 'rgba(165, 243, 252, 0.65)');
  ringGrad.addColorStop(0.55, 'rgba(224, 242, 254, 0.9)');
  ringGrad.addColorStop(0.62, 'rgba(15, 23, 42, 0.08)'); // Cassini gap
  ringGrad.addColorStop(0.68, 'rgba(15, 23, 42, 0.08)');
  ringGrad.addColorStop(0.75, 'rgba(253, 224, 71, 0.72)');
  ringGrad.addColorStop(0.92, 'rgba(56, 189, 248, 0.42)');
  ringGrad.addColorStop(1.0, 'rgba(56, 189, 248, 0.0)');

  ctx.fillStyle = ringGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 254, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 玫瑰冰晶衛星 1024x512 表面、月海與撞擊坑邊緣貼圖
 */
export function createCraterMoonTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 1024, 512);
  grad.addColorStop(0, '#e2e8f0');
  grad.addColorStop(0.5, '#cbd5e1');
  grad.addColorStop(1, '#ddd6fe');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle darker lunar maria patches
  const maria = [
    [240, 210, 110, 74],
    [540, 180, 130, 82],
    [760, 290, 105, 68],
  ];
  for (const [mx, my, rx, ry] of maria) {
    const mg = ctx.createRadialGradient(mx, my, 12, mx, my, rx);
    mg.addColorStop(0, 'rgba(100, 116, 139, 0.34)');
    mg.addColorStop(1, 'rgba(100, 116, 139, 0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.ellipse(mx, my, rx, ry, 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  const craters = [
    [190, 156, 42],
    [360, 290, 58],
    [580, 132, 34],
    [710, 330, 50],
    [870, 184, 30],
    [260, 392, 26],
    [496, 224, 24],
    [810, 396, 38],
    [120, 280, 22],
    [640, 260, 28],
  ];
  for (const [x, y, r] of craters) {
    const cg = ctx.createRadialGradient(x - r * 0.25, y - r * 0.25, r * 0.1, x, y, r);
    cg.addColorStop(0, 'rgba(71, 85, 105, 0.56)');
    cg.addColorStop(0.74, 'rgba(148, 163, 184, 0.32)');
    cg.addColorStop(0.92, 'rgba(255, 255, 255, 0.72)');
    cg.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
