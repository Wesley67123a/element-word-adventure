import * as THREE from 'three';

function hash2(x, y) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function vnoise(x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x, y, oct = 3) {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < oct; i++) {
    val += amp * vnoise(x * freq, y * freq);
    freq *= 2.02;
    amp *= 0.5;
  }
  return val;
}

function clamp255(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function buildNormalFromHeight(heightBuf, w, h, strength = 2.0) {
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  const out = img.data;
  const at = (x, y) => heightBuf[((y + h) % h) * w + ((x + w) % w)];

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = at(x - 1, y - 1);
      const t = at(x, y - 1);
      const tr = at(x + 1, y - 1);
      const l = at(x - 1, y);
      const r = at(x + 1, y);
      const bl = at(x - 1, y + 1);
      const b = at(x, y + 1);
      const br = at(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, dz);

      const i = (y * w + x) * 4;
      out[i] = clamp255((-dx * invLen * 0.5 + 0.5) * 255);
      out[i + 1] = clamp255((-dy * invLen * 0.5 + 0.5) * 255);
      out[i + 2] = clamp255((dz * invLen * 0.5 + 0.5) * 255);
      out[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function finalizePBR(colorCanvas, heightBuf, roughBuf, w, h, normalStrength, aniso, rx = 1, ry = 1) {
  const normalCanvas = buildNormalFromHeight(heightBuf, w, h, normalStrength);

  const roughCanvas = createCanvas(w, h);
  const rCtx = roughCanvas.getContext('2d');
  const rImg = rCtx.createImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    const v = clamp255(roughBuf[i] * 255);
    const o = i * 4;
    rImg.data[o] = v;
    rImg.data[o + 1] = v;
    rImg.data[o + 2] = v;
    rImg.data[o + 3] = 255;
  }
  rCtx.putImageData(rImg, 0, 0);

  const prep = (c, isColor) => {
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    tex.anisotropy = aniso;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    map: prep(colorCanvas, true),
    normalMap: prep(normalCanvas, false),
    roughnessMap: prep(roughCanvas, false),
  };
}

/**
 * 1. 國家級光電潔淨室未來太空站地板：白色防靜電高架地板與帶微藍光穿孔金屬格柵地板交錯
 */
function buildCleanroomFloor(aniso) {
  const w = 512;
  const h = 512;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  const out = img.data;
  const emC = createCanvas(w, h);
  const emCtx = emC.getContext('2d');
  const emImg = emCtx.createImageData(w, h);
  const emOut = emImg.data;
  const heightBuf = new Float32Array(w * h);
  const roughBuf = new Float32Array(w * h);

  const tiles = 4; // 4x4 grid of raised panels
  const tilePx = w / tiles;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tx = Math.floor(x / tilePx);
      const ty = Math.floor(y / tilePx);
      const lx = x % tilePx;
      const ly = y % tilePx;

      // Interleaved futuristic perforated alloy grating panels with subtle cyan-blue sub-floor underglow
      const isGrating = (ty === 1 && (tx === 1 || tx === 2)) || (ty === 3 && (tx === 0 || tx === 2));

      const seam = lx < 2 || ly < 2 || lx > tilePx - 2 || ly > tilePx - 2;
      const innerBevel = !seam && (lx < 4 || ly < 4 || lx > tilePx - 4 || ly > tilePx - 4);
      const grain = fbm(x * 0.08, y * 0.08, 3);
      const scuff = fbm(x * 0.025 + 11.3, y * 0.025 + 4.7, 2);

      let r;
      let g;
      let b;
      let er = 0;
      let eg = 0;
      let eb = 0;
      let ht;
      let rg;

      if (seam) {
        r = 102;
        g = 118;
        b = 136;
        ht = 0.1;
        rg = 0.85;
        if (isGrating) {
          er = 18;
          eg = 92;
          eb = 148;
        }
      } else if (isGrating) {
        // Perforated metallic airflow grating tile with subtle glowing blue under-floor energy grid
        const gx = (lx - 6) % 14;
        const gy = (ly - 6) % 8;
        const inBorder = lx < 8 || ly < 8 || lx > tilePx - 8 || ly > tilePx - 8;
        const inSlot = !inBorder && gx >= 2 && gx <= 11 && gy >= 2 && gy <= 5;
        if (inSlot) {
          r = 34;
          g = 72;
          b = 108;
          er = 32;
          eg = 158;
          eb = 238;
          ht = 0.04;
          rg = 0.72;
        } else {
          const metalVar = (grain - 0.5) * 18;
          r = 178 + metalVar;
          g = 188 + metalVar;
          b = 200 + metalVar;
          ht = innerBevel ? 0.65 : 0.86;
          rg = 0.2 + grain * 0.1;
        }
      } else {
        // Crisp futuristic white anti-static cleanroom raised panel with high specular reflection
        const spec = (hash2(x, y) - 0.5) * 6;
        const wear = scuff > 0.68 ? -7 : 0;
        const tone = 228 + (grain - 0.5) * 8 + spec + wear;
        r = tone - 3;
        g = tone + 1;
        b = tone + 7;
        ht = innerBevel ? 0.68 : 0.8 + grain * 0.025;
        rg = 0.11 + grain * 0.08 + (scuff > 0.68 ? 0.1 : 0);

        // Precision machined corner leveling bolts
        const cx = Math.min(lx, tilePx - lx);
        const cy = Math.min(ly, tilePx - ly);
        if (cx > 5 && cx < 10 && cy > 5 && cy < 10) {
          r -= 42;
          g -= 38;
          b -= 30;
          ht = 0.45;
        }
      }

      const idx = y * w + x;
      heightBuf[idx] = ht;
      roughBuf[idx] = Math.max(0.11, Math.min(0.95, rg));
      const o = idx * 4;
      out[o] = clamp255(r);
      out[o + 1] = clamp255(g);
      out[o + 2] = clamp255(b);
      out[o + 3] = 255;

      emOut[o] = clamp255(er);
      emOut[o + 1] = clamp255(eg);
      emOut[o + 2] = clamp255(eb);
      emOut[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  emCtx.putImageData(emImg, 0, 0);
  const pbr = finalizePBR(c, heightBuf, roughBuf, w, h, 2.4, aniso, 1, 1);
  const emissiveMap = new THREE.CanvasTexture(emC);
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;
  emissiveMap.anisotropy = aniso;
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.needsUpdate = true;
  pbr.emissiveMap = emissiveMap;
  return pbr;
}

/**
 * 2. 潔淨室隔間牆面：霧面冷白無塵室庫板 + 鋁合金垂直壓條接縫
 */
function buildCleanroomWall(aniso) {
  const w = 384;
  const h = 384;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  const out = img.data;
  const heightBuf = new Float32Array(w * h);
  const roughBuf = new Float32Array(w * h);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const panelX = x % 128;
      const isSeam = panelX < 3 || panelX > 125;
      const isBaseboard = y > h - 22;
      const n = fbm(x * 0.05, y * 0.05, 3);

      let r = 236 + (n - 0.5) * 6;
      let g = 240 + (n - 0.5) * 6;
      let b = 245 + (n - 0.5) * 6;
      let ht = 0.72 + n * 0.04;
      let rg = 0.42 + n * 0.1;

      if (isSeam) {
        r = 186;
        g = 192;
        b = 200;
        ht = 0.35;
        rg = 0.5;
      }
      if (isBaseboard) {
        r = 170 + (n - 0.5) * 8;
        g = 176 + (n - 0.5) * 8;
        b = 185 + (n - 0.5) * 8;
        ht = 0.85;
        rg = 0.34;
      }

      const idx = y * w + x;
      heightBuf[idx] = ht;
      roughBuf[idx] = rg;
      const o = idx * 4;
      out[o] = clamp255(r);
      out[o + 1] = clamp255(g);
      out[o + 2] = clamp255(b);
      out[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return finalizePBR(c, heightBuf, roughBuf, w, h, 1.5, aniso, 1, 1);
}

/**
 * 3. 重型拉絲不鏽鋼（真空鍍膜腔體、光學機台外殼、法蘭、推車）
 */
function buildBrushedSteel(aniso) {
  const w = 384;
  const h = 384;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  const out = img.data;
  const heightBuf = new Float32Array(w * h);
  const roughBuf = new Float32Array(w * h);

  for (let y = 0; y < h; y++) {
    const rowStreak = (hash2(0, y) - 0.5) * 14;
    for (let x = 0; x < w; x++) {
      const fineBrush = fbm(x * 0.02, y * 0.48, 3);
      const smudge = fbm(x * 0.03 + 7, y * 0.03 + 3, 2);
      const seamX = x % 192 < 2;
      const seamY = y % 192 < 2;

      let base = 196 + rowStreak + (fineBrush - 0.5) * 26 + (smudge - 0.5) * 14;
      let ht = 0.55 + fineBrush * 0.25;
      let rg = 0.24 + fineBrush * 0.14 + (smudge > 0.62 ? 0.14 : 0);

      if (seamX || seamY) {
        base -= 58;
        ht = 0.18;
        rg = 0.68;
      }

      const idx = y * w + x;
      heightBuf[idx] = ht;
      roughBuf[idx] = Math.max(0.16, Math.min(0.85, rg));
      const o = idx * 4;
      out[o] = clamp255(base - 2);
      out[o + 1] = clamp255(base);
      out[o + 2] = clamp255(base + 5);
      out[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return finalizePBR(c, heightBuf, roughBuf, w, h, 1.9, aniso, 1, 1);
}

/**
 * 4. 高大黑色機櫃表面：霧黑粉體烤漆 + 細微灰塵與指紋粗糙度痕跡
 */
function buildBlackCabinet(aniso) {
  const w = 384;
  const h = 384;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  const out = img.data;
  const heightBuf = new Float32Array(w * h);
  const roughBuf = new Float32Array(w * h);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const coat = fbm(x * 0.25, y * 0.25, 2);
      const dust = fbm(x * 0.025 + 5.1, y * 0.025 + 9.2, 3);
      const printSmudge = fbm(x * 0.06 + 19.4, y * 0.06 + 2.1, 2);

      // Matte black with subtle dust brightening and glossy fingerprint smudges
      const dustLift = Math.max(0, dust - 0.56) * 28;
      const base = 24 + (coat - 0.5) * 6 + dustLift;
      let rg = 0.48 + (coat - 0.5) * 0.08 + dustLift * 0.012;
      if (printSmudge > 0.68) {
        rg -= 0.16; // faint oily fingerprint sheen
      }

      const idx = y * w + x;
      heightBuf[idx] = 0.5 + coat * 0.12;
      roughBuf[idx] = Math.max(0.22, Math.min(0.86, rg));
      const o = idx * 4;
      out[o] = clamp255(base);
      out[o + 1] = clamp255(base + 1);
      out[o + 2] = clamp255(base + 3);
      out[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return finalizePBR(c, heightBuf, roughBuf, w, h, 1.1, aniso, 1, 1);
}

/**
 * 5. 工業止滑花紋鋼板（真空設備前腳踏平台）
 */
function buildDiamondPlate(aniso) {
  const w = 256;
  const h = 256;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  const out = img.data;
  const heightBuf = new Float32Array(w * h);
  const roughBuf = new Float32Array(w * h);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const gx = x % 32;
      const gy = y % 32;
      const cellAlt = ((Math.floor(x / 32) + Math.floor(y / 32)) % 2) === 0;
      const dx = gx - 16;
      const dy = gy - 16;
      const u = cellAlt ? (dx + dy) * 0.707 : (dx - dy) * 0.707;
      const v = cellAlt ? (-dx + dy) * 0.707 : (dx + dy) * 0.707;
      const raised = Math.abs(u) < 9.5 && Math.abs(v) < 2.8;

      const grain = fbm(x * 0.08, y * 0.08, 2);
      const base = raised ? 208 + grain * 18 : 148 + grain * 18;
      const idx = y * w + x;
      heightBuf[idx] = raised ? 0.92 : 0.35 + grain * 0.08;
      roughBuf[idx] = raised ? 0.22 : 0.44 + grain * 0.1;

      const o = idx * 4;
      out[o] = clamp255(base);
      out[o + 1] = clamp255(base + 2);
      out[o + 2] = clamp255(base + 6);
      out[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return finalizePBR(c, heightBuf, roughBuf, w, h, 3.0, aniso, 1, 1);
}

/**
 * 6. 實驗室光電分析儀顯示螢幕貼圖
 */
function buildMonitorScreen(aniso) {
  const c = createCanvas(512, 288);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#091524';
  ctx.fillRect(0, 0, 512, 288);

  // Top telemetry bar
  ctx.fillStyle = '#0f2744';
  ctx.fillRect(0, 0, 512, 34);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('OPTO-VACUUM COATING CONTROLLER v4.8   P: 2.4e-6 Pa', 14, 22);

  // Grid & spectral curve plot
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
  ctx.lineWidth = 1;
  for (let gx = 24; gx <= 340; gx += 32) {
    ctx.beginPath();
    ctx.moveTo(gx, 48);
    ctx.lineTo(gx, 248);
    ctx.stroke();
  }
  for (let gy = 48; gy <= 248; gy += 32) {
    ctx.beginPath();
    ctx.moveTo(24, gy);
    ctx.lineTo(340, gy);
    ctx.stroke();
  }

  // Cyan emission spectrum curve
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 24; x <= 340; x += 4) {
    const t = (x - 24) / 316;
    const peak1 = Math.exp(-Math.pow((t - 0.36) / 0.08, 2)) * 135;
    const peak2 = Math.exp(-Math.pow((t - 0.68) / 0.11, 2)) * 92;
    const py = 232 - peak1 - peak2 - Math.sin(t * 28) * 3;
    if (x === 24) ctx.moveTo(x, py);
    else ctx.lineTo(x, py);
  }
  ctx.stroke();

  // Green secondary curve
  ctx.strokeStyle = '#4ade80';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 24; x <= 340; x += 6) {
    const t = (x - 24) / 316;
    const py = 228 - Math.exp(-Math.pow((t - 0.52) / 0.14, 2)) * 105;
    if (x === 24) ctx.moveTo(x, py);
    else ctx.lineTo(x, py);
  }
  ctx.stroke();

  // Right telemetry panels
  ctx.fillStyle = '#0d2238';
  ctx.fillRect(356, 48, 140, 200);
  ctx.strokeStyle = '#1e4976';
  ctx.strokeRect(356, 48, 140, 200);
  const rows = [
    ['TEMP', '21.4 C', '#38bdf8'],
    ['RH%', '42.0 %', '#4ade80'],
    ['RF PWR', '185 W', '#fbbf24'],
    ['RATE', '1.42 A/s', '#22d3ee'],
    ['CLASS', 'ISO-5', '#a7f3d0'],
  ];
  rows.forEach(([k, v, col], idx) => {
    const y = 76 + idx * 36;
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(k, 368, y);
    ctx.fillStyle = col;
    ctx.font = 'bold 15px monospace';
    ctx.fillText(v, 424, y);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso;
  return tex;
}

/**
 * 7. 潔淨室後牆大型「元素週期表」高清看板貼圖（完整 18 族分色 + 原子序數與符號）
 */
function buildPeriodicTableTexture(aniso) {
  const w = 1024;
  const h = 512;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');

  // Deep slate-navy laboratory glass backing
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0f172a');
  bg.addColorStop(1, '#1e293b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  // Title header
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 28px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PERIODIC TABLE OF THE ELEMENTS  ·  元素週期表', w * 0.5, 44);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 12px monospace';
  ctx.fillText('NATIONAL KEY LABORATORY OF OPTOELECTRONICS & DISPLAY TECHNOLOGY  |  ISO-5 CLEANROOM', w * 0.5, 66);

  const rows = [
    ['1:H:nm', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '2:He:ng'],
    ['3:Li:am', '4:Be:ae', '', '', '', '', '', '', '', '', '', '', '5:B:mt', '6:C:nm', '7:N:nm', '8:O:nm', '9:F:hl', '10:Ne:ng'],
    ['11:Na:am', '12:Mg:ae', '', '', '', '', '', '', '', '', '', '', '13:Al:pm', '14:Si:mt', '15:P:nm', '16:S:nm', '17:Cl:hl', '18:Ar:ng'],
    ['19:K:am', '20:Ca:ae', '21:Sc:tm', '22:Ti:tm', '23:V:tm', '24:Cr:tm', '25:Mn:tm', '26:Fe:tm', '27:Co:tm', '28:Ni:tm', '29:Cu:tm', '30:Zn:tm', '31:Ga:pm', '32:Ge:mt', '33:As:mt', '34:Se:nm', '35:Br:hl', '36:Kr:ng'],
    ['37:Rb:am', '38:Sr:ae', '39:Y:tm', '40:Zr:tm', '41:Nb:tm', '42:Mo:tm', '43:Tc:tm', '44:Ru:tm', '45:Rh:tm', '46:Pd:tm', '47:Ag:tm', '48:Cd:tm', '49:In:pm', '50:Sn:pm', '51:Sb:mt', '52:Te:mt', '53:I:hl', '54:Xe:ng'],
    ['55:Cs:am', '56:Ba:ae', '57:La:la', '72:Hf:tm', '73:Ta:tm', '74:W:tm', '75:Re:tm', '76:Os:tm', '77:Ir:tm', '78:Pt:tm', '79:Au:tm', '80:Hg:tm', '81:Tl:pm', '82:Pb:pm', '83:Bi:pm', '84:Po:mt', '85:At:hl', '86:Rn:ng'],
    ['87:Fr:am', '88:Ra:ae', '89:Ac:ac', '104:Rf:tm', '105:Db:tm', '106:Sg:tm', '107:Bh:tm', '108:Hs:tm', '109:Mt:tm', '110:Ds:tm', '111:Rg:tm', '112:Cn:tm', '113:Nh:pm', '114:Fl:pm', '115:Mc:pm', '116:Lv:pm', '117:Ts:hl', '118:Og:ng'],
  ];

  const catColors = {
    am: '#ef4444',
    ae: '#f97316',
    tm: '#eab308',
    pm: '#22c55e',
    mt: '#14b8a6',
    nm: '#3b82f6',
    hl: '#a855f7',
    ng: '#ec4899',
    la: '#06b6d4',
    ac: '#6366f1',
  };

  const cellW = 50;
  const cellH = 52;
  const gap = 3;
  const startX = (w - (18 * (cellW + gap) - gap)) * 0.5;
  const startY = 86;

  rows.forEach((row, rIdx) => {
    row.forEach((cell, cIdx) => {
      if (!cell) return;
      const [num, sym, cat] = cell.split(':');
      const x = startX + cIdx * (cellW + gap);
      const y = startY + rIdx * (cellH + gap);
      const col = catColors[cat] || '#64748b';

      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(x, y, cellW, cellH);
      ctx.fillStyle = col;
      ctx.fillRect(x, y, cellW, 6);
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(x, y, cellW, cellH);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(num, x + 4, y + 18);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(sym, x + cellW * 0.5, y + 40);
    });
  });

  // Bottom quick formula & legend strip
  ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.fillRect(36, h - 42, w - 72, 24);
  ctx.fillStyle = '#bae6fd';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('PV = nRT   |   E = hν = hc/λ   |   ΔG = ΔH - TΔS   |   nλ = 2d sinθ   |   A = εlc', w * 0.5, h - 25);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso;
  return tex;
}

/**
 * 8. 實驗室牆面隨機化學／光電公式玻璃白板貼圖（3 種不同內容）
 */
function buildFormulaBoardTexture(aniso, variant = 0) {
  const w = 512;
  const h = 384;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');

  // Frosted cleanroom glass whiteboard surface
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 0, w, h);

  // Subtle grid lines
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 1;
  for (let gx = 24; gx < w; gx += 32) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = 24; gy < h; gy += 32) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  const sets = [
    {
      title: 'OPTICAL COATING & QUANTUM NOTES',
      color: '#0369a1',
      lines: [
        'E = hν = hc / λ      (Photon Energy)',
        'n₁ sin(θ₁) = n₂ sin(θ₂)   (Snell Law)',
        '2 n d cos(θ) = m λ   (Thin-Film Interference)',
        'nλ = 2d sin(θ)       (Bragg Diffraction)',
        'λ_dB = h / p         (de Broglie)',
        'ITO / SiO₂ Layer: 142 nm @ 550 nm',
      ],
    },
    {
      title: 'CHEMICAL THERMODYNAMICS & KINETICS',
      color: '#0f766e',
      lines: [
        'ΔG° = ΔH° - TΔS° = -RT ln(K)',
        'k = A · exp(-Ea / RT)   (Arrhenius)',
        'PV = nRT   (R = 8.314 J·mol⁻¹·K⁻¹)',
        '2 H₂(g) + O₂(g) → 2 H₂O(l)   ΔH < 0',
        'pH = pKa + log([A⁻] / [HA])',
        'A = ε · l · c        (Beer–Lambert)',
      ],
    },
    {
      title: 'ATOMIC SPECTRA & SEMICONDUCTOR LAB',
      color: '#4338ca',
      lines: [
        '1/λ = R_H (1/n₁² - 1/n₂²)',
        'Ĥ ψ = E ψ            (Schrödinger)',
        'Δx · Δp ≥ ħ / 2      (Heisenberg)',
        'Eg(GaN) = 3.4 eV  |  Eg(Si) = 1.12 eV',
        'Ba + 2Na → BANANA · Li + Fe → LIFE',
        'Vacuum Chamber Target: 2.0 × 10⁻⁶ Pa',
      ],
    },
  ];

  const data = sets[variant % sets.length];
  ctx.fillStyle = data.color;
  ctx.fillRect(16, 16, w - 32, 36);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(data.title, 28, 39);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 19px "Cambria Math", "Segoe UI", monospace';
  data.lines.forEach((line, idx) => {
    ctx.fillStyle = idx % 2 === 0 ? '#0f172a' : '#1e3a8a';
    ctx.fillText(line, 26, 92 + idx * 42);
  });

  // Small schematic benzene ring or wave diagram in bottom-right corner
  ctx.strokeStyle = data.color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 6;
    const px = 445 + Math.cos(a) * 30;
    const py = 328 + Math.sin(a) * 30;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(445, 328, 17, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso;
  return tex;
}

/**
 * 9. 潔淨室天花板 HEPA 濾網與金屬格柵 PBR 貼圖（取代純色天花板）
 */
function buildCeilingPanels(aniso) {
  const w = 384;
  const h = 384;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  const out = img.data;
  const heightBuf = new Float32Array(w * h);
  const roughBuf = new Float32Array(w * h);

  const cell = 128;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const lx = x % cell;
      const ly = y % cell;
      const isBar = lx < 5 || ly < 5 || lx > cell - 5 || ly > cell - 5;
      const isMesh = !isBar && ((Math.floor(x / cell) + Math.floor(y / cell)) % 2 === 0);
      const n = fbm(x * 0.09, y * 0.09, 2);

      let r = 216 + (n - 0.5) * 10;
      let g = 223 + (n - 0.5) * 10;
      let b = 232 + (n - 0.5) * 10;
      let ht = 0.65;
      let rg = 0.58;

      if (isBar) {
        r = 148;
        g = 156;
        b = 168;
        ht = 0.9;
        rg = 0.34;
      } else if (isMesh) {
        const dot = (lx % 8 < 4) && (ly % 8 < 4);
        if (dot) {
          r -= 46;
          g -= 46;
          b -= 44;
          ht = 0.2;
          rg = 0.85;
        } else {
          r -= 12;
          g -= 10;
          b -= 8;
          ht = 0.72;
          rg = 0.42;
        }
      }

      const idx = y * w + x;
      heightBuf[idx] = ht;
      roughBuf[idx] = rg;
      const o = idx * 4;
      out[o] = clamp255(r);
      out[o + 1] = clamp255(g);
      out[o + 2] = clamp255(b);
      out[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return finalizePBR(c, heightBuf, roughBuf, w, h, 2.0, aniso, 1, 1);
}

/**
 * 10. 光學防震實驗桌檯面 PBR 貼圖（深灰黑不鏽鋼蜂巢光學麵包板 + M6 螺孔陣列 + 微刮痕）
 */
function buildOpticalTableTop(aniso) {
  const w = 384;
  const h = 384;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  const out = img.data;
  const heightBuf = new Float32Array(w * h);
  const roughBuf = new Float32Array(w * h);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const gx = x % 24;
      const gy = y % 24;
      const distHole = Math.hypot(gx - 12, gy - 12);
      const isHole = distHole < 3.1;
      const isBevel = !isHole && distHole < 4.5;
      const brush = fbm(x * 0.03, y * 0.35, 2);
      const wear = fbm(x * 0.04 + 6, y * 0.04 + 2, 2);

      let base = 54 + (brush - 0.5) * 14 + (wear - 0.5) * 10;
      let ht = 0.72 + brush * 0.08;
      let rg = 0.28 + brush * 0.14 + (wear > 0.62 ? 0.14 : 0);

      if (isHole) {
        base = 16;
        ht = 0.08;
        rg = 0.92;
      } else if (isBevel) {
        base += 26;
        ht = 0.55;
        rg = 0.22;
      }

      const idx = y * w + x;
      heightBuf[idx] = ht;
      roughBuf[idx] = Math.max(0.16, Math.min(0.95, rg));
      const o = idx * 4;
      out[o] = clamp255(base);
      out[o + 1] = clamp255(base + 2);
      out[o + 2] = clamp255(base + 6);
      out[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return finalizePBR(c, heightBuf, roughBuf, w, h, 2.3, aniso, 1, 1);
}

/**
 * 11. 白色潔淨室機櫃／實驗櫃烤漆金屬板 PBR 貼圖（散熱百葉孔、門縫、螺絲與微塵質感）
 */
function buildWhiteCabinetPbr(aniso) {
  const w = 384;
  const h = 384;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  const out = img.data;
  const heightBuf = new Float32Array(w * h);
  const roughBuf = new Float32Array(w * h);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const seam = x < 4 || x > w - 4 || y < 4 || y > h - 4 || Math.abs(x - w * 0.5) < 2;
      const louver = y > h - 96 && y < h - 28 && x > 32 && x < w - 32 && (y % 10 < 4);
      const n = fbm(x * 0.06, y * 0.06, 3);

      let base = 216 + (n - 0.5) * 10;
      let ht = 0.72 + n * 0.05;
      let rg = 0.34 + n * 0.12;

      if (seam) {
        base = 124;
        ht = 0.2;
        rg = 0.75;
      } else if (louver) {
        base = 88;
        ht = 0.16;
        rg = 0.82;
      }

      const idx = y * w + x;
      heightBuf[idx] = ht;
      roughBuf[idx] = rg;
      const o = idx * 4;
      out[o] = clamp255(base - 2);
      out[o + 1] = clamp255(base);
      out[o + 2] = clamp255(base + 5);
      out[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return finalizePBR(c, heightBuf, roughBuf, w, h, 2.0, aniso, 1, 1);
}

/**
 * 12. 挑高結構鋼柱 PBR 貼圖（冷灰噴塗鋼構、鉚釘法蘭接縫與底部黑黃安全警戒帶）
 */
function buildStructuralPillar(aniso) {
  const w = 256;
  const h = 512;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  const out = img.data;
  const heightBuf = new Float32Array(w * h);
  const roughBuf = new Float32Array(w * h);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const n = fbm(x * 0.07, y * 0.05, 3);
      const flangeBand = (y % 128) < 6;
      const hazardBand = y > h - 42 && y < h - 14;
      const stripe = ((x + y) % 32) < 16;

      let r = 162 + (n - 0.5) * 16;
      let g = 170 + (n - 0.5) * 16;
      let b = 180 + (n - 0.5) * 16;
      let ht = 0.62 + n * 0.1;
      let rg = 0.42 + n * 0.14;

      if (flangeBand) {
        r -= 38;
        g -= 38;
        b -= 34;
        ht = 0.9;
        rg = 0.3;
      } else if (hazardBand) {
        if (stripe) {
          r = 218;
          g = 164;
          b = 26;
        } else {
          r = 32;
          g = 36;
          b = 44;
        }
        ht = 0.68;
        rg = 0.48;
      }

      const idx = y * w + x;
      heightBuf[idx] = ht;
      roughBuf[idx] = rg;
      const o = idx * 4;
      out[o] = clamp255(r);
      out[o + 1] = clamp255(g);
      out[o + 2] = clamp255(b);
      out[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return finalizePBR(c, heightBuf, roughBuf, w, h, 2.0, aniso, 1, 1);
}

let cachedCleanroomPbr = null;

export function createAncientPbrTextures(aniso = 8) {
  if (cachedCleanroomPbr) return cachedCleanroomPbr;
  const maxA = Math.min(8, aniso || 4);
  cachedCleanroomPbr = {
    cleanroomFloor: buildCleanroomFloor(maxA),
    cleanroomWall: buildCleanroomWall(maxA),
    brushedSteel: buildBrushedSteel(maxA),
    blackCabinet: buildBlackCabinet(maxA),
    diamondPlate: buildDiamondPlate(maxA),
    monitorScreen: buildMonitorScreen(maxA),
    periodicTable: buildPeriodicTableTexture(maxA),
    formulaBoards: [
      buildFormulaBoardTexture(maxA, 0),
      buildFormulaBoardTexture(maxA, 1),
      buildFormulaBoardTexture(maxA, 2),
    ],
    ceilingPanels: buildCeilingPanels(maxA),
    opticalTableTop: buildOpticalTableTop(maxA),
    whiteCabinetPbr: buildWhiteCabinetPbr(maxA),
    structuralPillar: buildStructuralPillar(maxA),
  };
  return cachedCleanroomPbr;
}

/**
 * 未來太空站國家級光電實驗室 PMREM 環境貼圖（冷白高棚燈條 + 未來藍能量燈帶 + 深色金屬反射對比）
 */
export function createLabEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#c8d8ec');

  const roomShell = new THREE.Mesh(
    new THREE.BoxGeometry(96, 36, 140),
    new THREE.MeshBasicMaterial({ color: '#c8d6e8', side: THREE.BackSide })
  );
  envScene.add(roomShell);

  // Crisp cool-white ceiling fluorescent strips + alternating electric-blue energy strips
  const whiteStripMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.9, 3.1, 3.5) });
  const blueEnergyMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.65, 2.15, 3.8) });
  for (let i = -3; i <= 3; i++) {
    const isBlue = Math.abs(i) % 2 === 1;
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(isBlue ? 0.75 : 1.35, 0.32, 130),
      isBlue ? blueEnergyMat : whiteStripMat
    );
    strip.position.set(i * 11, 17.2, 0);
    envScene.add(strip);
  }

  // Horizontal blue space-station wall energy ribbons for realistic metallic reflections on instruments & glass
  for (const side of [-1, 1]) {
    const wallGlow = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.85, 126), blueEnergyMat);
    wallGlow.position.set(side * 46, 8.0, 0);
    envScene.add(wallGlow);
  }

  // Deep futuristic dark-alloy equipment contrast silhouettes for rich reflections on glossy floor & brushed metal
  const darkBlockMat = new THREE.MeshBasicMaterial({ color: '#0e1726' });
  const leftRackRefl = new THREE.Mesh(new THREE.BoxGeometry(12, 16, 68), darkBlockMat);
  leftRackRefl.position.set(-40, -4, 0);
  envScene.add(leftRackRefl);

  const rightRackRefl = new THREE.Mesh(new THREE.BoxGeometry(12, 16, 68), darkBlockMat);
  rightRackRefl.position.set(40, -4, 0);
  envScene.add(rightRackRefl);

  const rt = pmrem.fromScene(envScene, 0.02);
  pmrem.dispose();
  return rt.texture;
}
