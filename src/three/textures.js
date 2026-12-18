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
 * 產生極致銳利 1024x1280 科學展覽級「真實元素物理質感」展示牌貼圖
 * 依元素類別呈現真實金屬拉絲、電漿氣體輝光、碳晶格／礦物晶體、矽晶圓微影等表面材質
 */
export function createElementCardTexture(elementInfo, maxAniso = 8) {
  const w = 1024;
  const h = 1280;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const sym = elementInfo.symbol || '';
  const cat = elementInfo.category || '';
  const isMetal = /金屬|鑭系|錒系/.test(cat) && !/類金屬/.test(cat);
  const isNoble = /惰性氣體/.test(cat);
  const isMetalloid = /類金屬/.test(cat);

  // 1. Category-specific physical base material gradient
  const bg = ctx.createLinearGradient(0, 0, w, h);
  if (sym === 'Au') {
    bg.addColorStop(0, '#3b2606');
    bg.addColorStop(0.32, '#c89228');
    bg.addColorStop(0.54, '#f8d878');
    bg.addColorStop(0.78, '#a87018');
    bg.addColorStop(1, '#2b1a04');
  } else if (sym === 'Cu') {
    bg.addColorStop(0, '#36150c');
    bg.addColorStop(0.38, '#b85d38');
    bg.addColorStop(0.56, '#e69772');
    bg.addColorStop(1, '#290f08');
  } else if (isMetal) {
    // Machined brushed alloy sheen tinted by element family
    bg.addColorStop(0, '#101826');
    bg.addColorStop(0.28, elementInfo.bgDark);
    bg.addColorStop(0.5, elementInfo.color);
    bg.addColorStop(0.72, elementInfo.bgDark);
    bg.addColorStop(1, '#0b111c');
  } else if (isNoble) {
    // Deep vacuum-tube obsidian glass for ionized plasma gases
    bg.addColorStop(0, '#070916');
    bg.addColorStop(0.5, elementInfo.bgDark);
    bg.addColorStop(1, '#050712');
  } else if (isMetalloid) {
    // Iridescent silicon-wafer slate
    bg.addColorStop(0, '#091521');
    bg.addColorStop(0.45, '#123447');
    bg.addColorStop(0.75, '#0d2638');
    bg.addColorStop(1, '#07111a');
  } else if (sym === 'C') {
    // Deep graphite / graphene carbon weave
    bg.addColorStop(0, '#0c1018');
    bg.addColorStop(0.5, '#1b2433');
    bg.addColorStop(1, '#090d14');
  } else if (sym === 'S') {
    // Volcanic crystalline amber-sulfur
    bg.addColorStop(0, '#2a1f05');
    bg.addColorStop(0.45, '#8a690d');
    bg.addColorStop(0.7, '#b58d12');
    bg.addColorStop(1, '#211703');
  } else {
    // Cryogenic / laboratory optical glass
    bg.addColorStop(0, '#071220');
    bg.addColorStop(0.48, elementInfo.bgDark);
    bg.addColorStop(1, '#060c18');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // 2. Real physical micro-surface texture per element category
  ctx.save();
  if (isMetal) {
    // Anisotropic brushed-metal micro-grain scratches
    for (let i = 0; i < 420; i++) {
      const y = (i / 420) * h;
      const alpha = 0.03 + ((i * 37) % 10) * 0.008;
      ctx.strokeStyle = i % 2 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha * 0.9})`;
      ctx.lineWidth = 1.2 + (i % 3) * 0.6;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y + ((i % 5) - 2) * 2.5);
      ctx.stroke();
    }
    // High-contrast metallic specular reflection band
    const spec = ctx.createLinearGradient(0, h * 0.08, w, h * 0.92);
    spec.addColorStop(0.0, 'rgba(255,255,255,0)');
    spec.addColorStop(0.32, 'rgba(255,255,255,0.28)');
    spec.addColorStop(0.46, 'rgba(255,248,224,0.1)');
    spec.addColorStop(0.62, 'rgba(255,255,255,0.22)');
    spec.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = spec;
    ctx.fillRect(0, 0, w, h);
  } else if (isNoble) {
    // Ionized plasma discharge rings & spectral emission glow
    const plasma = ctx.createRadialGradient(w * 0.5, h * 0.48, 40, w * 0.5, h * 0.48, 460);
    plasma.addColorStop(0, elementInfo.accent);
    plasma.addColorStop(0.28, elementInfo.color);
    plasma.addColorStop(0.72, 'rgba(12, 18, 36, 0.25)');
    plasma.addColorStop(1, 'rgba(6, 10, 22, 0)');
    ctx.globalAlpha = 0.65;
    ctx.fillStyle = plasma;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 0.32;
    ctx.strokeStyle = elementInfo.accent;
    ctx.lineWidth = 3;
    for (let r = 140; r <= 440; r += 60) {
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.48, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (isMetalloid) {
    // Silicon-wafer micro-lithography die grid
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.16)';
    ctx.lineWidth = 2;
    for (let gx = 64; gx < w; gx += 64) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let gy = 64; gy < h; gy += 64) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }
    // Iridescent wafer diagonal sheen
    const irid = ctx.createLinearGradient(0, 0, w, h);
    irid.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
    irid.addColorStop(0.5, 'rgba(168, 85, 247, 0.14)');
    irid.addColorStop(1, 'rgba(52, 245, 197, 0.18)');
    ctx.fillStyle = irid;
    ctx.fillRect(0, 0, w, h);
  } else if (sym === 'C') {
    // Hexagonal graphene / diamond lattice pattern
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
    ctx.lineWidth = 2.5;
    const hexR = 46;
    const hexH = Math.sqrt(3) * hexR;
    for (let row = -1; row < h / hexH + 2; row++) {
      for (let col = -1; col < w / (hexR * 1.5) + 2; col++) {
        const hx = col * hexR * 1.5;
        const hy = row * hexH + (col % 2 ? hexH / 2 : 0);
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (Math.PI / 3) * k;
          const px = hx + hexR * Math.cos(a);
          const py = hy + hexR * Math.sin(a);
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
    }
  } else if (sym === 'S') {
    // Crystalline mineral facets for Sulfur
    for (let i = 0; i < 48; i++) {
      const fx = ((i * 211) % w);
      const fy = ((i * 173) % h);
      const fr = 65 + (i % 4) * 35;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(254, 240, 138, 0.12)' : 'rgba(161, 98, 7, 0.18)';
      ctx.beginPath();
      ctx.moveTo(fx, fy - fr);
      ctx.lineTo(fx + fr * 0.85, fy);
      ctx.lineTo(fx, fy + fr * 0.9);
      ctx.lineTo(fx - fr * 0.85, fy);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(254, 249, 195, 0.16)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  } else {
    // Cryogenic glass frost & optical vapor rings for O, H, N, Halogens
    const mist = ctx.createRadialGradient(w * 0.5, h * 0.48, 30, w * 0.5, h * 0.48, 440);
    mist.addColorStop(0, 'rgba(224, 242, 254, 0.28)');
    mist.addColorStop(0.55, 'rgba(56, 189, 248, 0.12)');
    mist.addColorStop(1, 'rgba(7, 18, 32, 0)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const dx = (i * 167 + 41) % w;
      const dy = (i * 223 + 37) % h;
      const dr = 3 + (i % 5) * 2.2;
      ctx.fillStyle = 'rgba(224, 242, 254, 0.12)';
      ctx.beginPath();
      ctx.arc(dx, dy, dr, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Subtle architectural Bohr orbital rings motif
  ctx.save();
  ctx.translate(w * 0.5, h * 0.47);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 3;
  for (let a = 0; a < 3; a++) {
    ctx.save();
    ctx.rotate((a * Math.PI) / 3);
    ctx.beginPath();
    ctx.ellipse(0, 0, 325, 118, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // 3. Outer champagne-gold precision bevel frame + inner hairline border
  const roundRect = (x, y, rw, rh, r) => {
    ctx.beginPath();
    ctx.roundRect(x, y, rw, rh, r);
  };

  const goldGrad = ctx.createLinearGradient(0, 0, w, h);
  goldGrad.addColorStop(0, '#fff7d6');
  goldGrad.addColorStop(0.32, '#e8bc54');
  goldGrad.addColorStop(0.68, '#fde68a');
  goldGrad.addColorStop(1, '#9c6c18');

  ctx.lineWidth = 22;
  ctx.strokeStyle = goldGrad;
  roundRect(28, 28, w - 56, h - 56, 44);
  ctx.stroke();

  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
  roundRect(58, 58, w - 116, h - 116, 28);
  ctx.stroke();

  // Corner precision calibration crosshairs
  ctx.strokeStyle = 'rgba(253, 230, 138, 0.72)';
  ctx.lineWidth = 3;
  for (const [cx0, cy0, sx, sy] of [
    [82, 82, 1, 1],
    [w - 82, 82, -1, 1],
    [82, h - 82, 1, -1],
    [w - 82, h - 82, -1, -1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(cx0, cy0 + sy * 24);
    ctx.lineTo(cx0, cy0);
    ctx.lineTo(cx0 + sx * 24, cy0);
    ctx.stroke();
  }

  // Atomic number badge (top-left, dark smoked glass + gold rim)
  ctx.fillStyle = 'rgba(8, 13, 24, 0.78)';
  roundRect(96, 98, 212, 108, 22);
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = 'rgba(247, 212, 126, 0.85)';
  roundRect(96, 98, 212, 108, 22);
  ctx.stroke();

  ctx.fillStyle = '#fde68a';
  ctx.font = '800 64px "Orbitron", "Space Grotesk", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(elementInfo.number).padStart(2, '0'), 202, 154);

  // Category & material finish pill (top-right)
  ctx.fillStyle = 'rgba(8, 13, 24, 0.74)';
  roundRect(w - 392, 104, 296, 94, 22);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
  roundRect(w - 392, 104, 296, 94, 22);
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 38px "Noto Sans TC", "Space Grotesk", sans-serif';
  ctx.fillText(elementInfo.category, w - 244, 152);

  // Giant razor-sharp Chemical Symbol with architectural shadow
  ctx.save();
  ctx.shadowColor = 'rgba(4, 8, 18, 0.72)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 385px "Space Grotesk", "Orbitron", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(elementInfo.symbol, w * 0.5, h * 0.48);
  ctx.restore();

  // Bottom luxury dark-glass exhibition nameplate
  ctx.fillStyle = 'rgba(8, 13, 24, 0.82)';
  roundRect(96, h - 322, w - 192, 218, 26);
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = 'rgba(247, 212, 126, 0.78)';
  roundRect(96, h - 322, w - 192, 218, 26);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 104px "Noto Sans TC", sans-serif';
  ctx.fillText(elementInfo.zhName, w * 0.5, h - 240);

  ctx.fillStyle = '#fde68a';
  ctx.font = '700 48px "Space Grotesk", "Orbitron", sans-serif';
  ctx.fillText(elementInfo.enName.toUpperCase(), w * 0.5, h - 146);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

/**
 * 繪製傳送門上方懸浮全息投影（半透明藍色能量玻璃、清晰銳利密碼字槽與解鎖提示）
 */
export function drawGateMarqueeCanvas(canvas, slots, levelNum, unlocked) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, w, h);

  // Translucent holographic blue/emerald energy glass backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  if (unlocked) {
    bg.addColorStop(0, 'rgba(6, 52, 46, 0.76)');
    bg.addColorStop(0.5, 'rgba(10, 74, 62, 0.62)');
    bg.addColorStop(1, 'rgba(4, 38, 36, 0.82)');
  } else {
    bg.addColorStop(0, 'rgba(6, 26, 56, 0.78)');
    bg.addColorStop(0.5, 'rgba(10, 40, 82, 0.62)');
    bg.addColorStop(1, 'rgba(5, 20, 44, 0.84)');
  }
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(10, 10, w - 20, h - 20, 22);
  ctx.fill();

  // Holographic scanlines
  ctx.fillStyle = 'rgba(125, 211, 252, 0.06)';
  for (let sy = 16; sy < h - 16; sy += 6) {
    ctx.fillRect(14, sy, w - 28, 2);
  }

  // Glowing holographic outer border & corner brackets
  const mainColor = unlocked ? '#34f5c5' : '#38bdf8';
  ctx.lineWidth = 4;
  ctx.strokeStyle = mainColor;
  ctx.beginPath();
  ctx.roundRect(12, 12, w - 24, h - 24, 20);
  ctx.stroke();

  ctx.lineWidth = 8;
  ctx.strokeStyle = unlocked ? '#a7f3d0' : '#bae6fd';
  for (const [cx0, cy0, sx, sy] of [
    [22, 22, 1, 1],
    [w - 22, 22, -1, 1],
    [22, h - 22, 1, -1],
    [w - 22, h - 22, -1, -1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(cx0, cy0 + sy * 34);
    ctx.lineTo(cx0, cy0);
    ctx.lineTo(cx0 + sx * 34, cy0);
    ctx.stroke();
  }

  // Header holographic status text
  ctx.save();
  ctx.shadowColor = mainColor;
  ctx.shadowBlur = 16;
  ctx.fillStyle = unlocked ? '#a7f3d0' : '#bae6fd';
  ctx.font = '800 36px "Orbitron", "Noto Sans TC", "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    unlocked
      ? `PORTAL UNLOCKED  ·  第 ${levelNum} 關傳送門已啟動，請步入能量漩渦`
      : `QUANTUM PORTAL LOCK  ·  第 ${levelNum} 關全息解鎖密碼`,
    w / 2,
    60
  );
  ctx.restore();

  // Crisp glowing holographic letter slots
  const count = Math.max(1, slots.length);
  const gap = 22;
  const boxW = Math.min(138, (w - 130 - gap * (count - 1)) / count);
  const boxH = 158;
  const totalW = count * boxW + (count - 1) * gap;
  const startX = (w - totalW) / 2;
  const boxY = 108;

  slots.forEach((slot, idx) => {
    const bx = startX + idx * (boxW + gap);
    ctx.beginPath();
    ctx.roundRect(bx, boxY, boxW, boxH, 16);

    if (unlocked || slot.correct) {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.34)';
      ctx.strokeStyle = '#34f5c5';
    } else if (slot.wrong) {
      ctx.fillStyle = 'rgba(245, 158, 11, 0.34)';
      ctx.strokeStyle = '#fb923c';
    } else {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.85)';
    }
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.save();
    ctx.shadowColor = unlocked ? '#34f5c5' : '#38bdf8';
    ctx.shadowBlur = 18;
    ctx.fillStyle = slot.filled ? '#ffffff' : '#7dd3fc';
    ctx.font = '800 94px "Orbitron", "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(slot.char, bx + boxW / 2, boxY + boxH / 2 + 4);
    ctx.restore();
  });
}

/**
 * 繪製「懸浮全息投影提示板」貼圖（半透明藍色能量玻璃、銳利發光全息文字與圖示、動態掃描線）
 */
export function createRiddleSignTexture(level) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 1024, 512);

  // Translucent futuristic blue holographic energy glass panel
  const bg = ctx.createLinearGradient(0, 0, 1024, 512);
  bg.addColorStop(0, 'rgba(6, 28, 64, 0.74)');
  bg.addColorStop(0.5, 'rgba(10, 48, 96, 0.58)');
  bg.addColorStop(1, 'rgba(4, 22, 52, 0.78)');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(18, 18, 988, 476, 28);
  ctx.fill();

  // Holographic fine grid & horizontal scanlines
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
  ctx.lineWidth = 1.5;
  for (let gx = 48; gx < 980; gx += 64) {
    ctx.beginPath();
    ctx.moveTo(gx, 22);
    ctx.lineTo(gx, 490);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(125, 211, 252, 0.08)';
  for (let sy = 24; sy < 488; sy += 7) {
    ctx.fillRect(22, sy, 980, 2);
  }

  // Luminous cyan outer frame + precision corner L-brackets
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
  ctx.beginPath();
  ctx.roundRect(20, 20, 984, 472, 26);
  ctx.stroke();

  ctx.lineWidth = 8;
  ctx.strokeStyle = '#bae6fd';
  for (const [cx0, cy0, sx, sy] of [
    [32, 32, 1, 1],
    [992, 32, -1, 1],
    [32, 480, 1, -1],
    [992, 480, -1, -1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(cx0, cy0 + sy * 42);
    ctx.lineTo(cx0, cy0);
    ctx.lineTo(cx0 + sx * 42, cy0);
    ctx.stroke();
  }

  // Glowing holographic top header bar
  ctx.fillStyle = 'rgba(14, 165, 233, 0.24)';
  ctx.beginPath();
  ctx.roundRect(56, 44, 912, 68, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.save();
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#bae6fd';
  ctx.font = '800 34px "Orbitron", "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`HOLO-GUIDE  ·  第 ${level.id} 關 全息任務指引`, 512, 79);
  ctx.restore();

  // Glowing holographic specimen clue title
  const signExample = level.signExample || level.clueTitle || '';
  if (signExample) {
    ctx.save();
    ctx.shadowColor = '#34f5c5';
    ctx.shadowBlur = 20;
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 50px "Noto Sans TC", "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(signExample, 512, 178);
    ctx.restore();
  }

  // Crisp luminous instruction lines
  const bodyText = '收集懸浮元素卡拼出英文單字，即可啟動前方太空傳送門！';
  ctx.save();
  ctx.shadowColor = 'rgba(56, 189, 248, 0.85)';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#e0f2fe';
  ctx.font = '700 35px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const maxWidth = 860;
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

  const lineHeight = 50;
  const startY = 276 - ((Math.min(lines.length, 2) - 1) * lineHeight) / 2;
  lines.slice(0, 2).forEach((line, idx) => {
    ctx.fillText(line, 512, startY + idx * lineHeight);
  });
  ctx.restore();

  // Bottom glowing energy pill
  ctx.fillStyle = 'rgba(52, 245, 197, 0.16)';
  ctx.beginPath();
  ctx.roundRect(126, 376, 772, 74, 18);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#34f5c5';
  ctx.stroke();

  ctx.save();
  ctx.shadowColor = '#34f5c5';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#a7f3d0';
  ctx.font = '800 32px "Noto Sans TC", "Space Grotesk", sans-serif';
  ctx.fillText('✦ 至少 2 張元素卡 · 自由拼出任何英文單字均可解鎖 ✦', 512, 414);
  ctx.restore();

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
