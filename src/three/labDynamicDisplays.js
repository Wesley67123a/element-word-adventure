import * as THREE from 'three';

const PT_ROWS = [
  ['1:H:nm', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '2:He:ng'],
  ['3:Li:am', '4:Be:ae', '', '', '', '', '', '', '', '', '', '', '5:B:mt', '6:C:nm', '7:N:nm', '8:O:nm', '9:F:hl', '10:Ne:ng'],
  ['11:Na:am', '12:Mg:ae', '', '', '', '', '', '', '', '', '', '', '13:Al:pm', '14:Si:mt', '15:P:nm', '16:S:nm', '17:Cl:hl', '18:Ar:ng'],
  ['19:K:am', '20:Ca:ae', '21:Sc:tm', '22:Ti:tm', '23:V:tm', '24:Cr:tm', '25:Mn:tm', '26:Fe:tm', '27:Co:tm', '28:Ni:tm', '29:Cu:tm', '30:Zn:tm', '31:Ga:pm', '32:Ge:mt', '33:As:mt', '34:Se:nm', '35:Br:hl', '36:Kr:ng'],
  ['37:Rb:am', '38:Sr:ae', '39:Y:tm', '40:Zr:tm', '41:Nb:tm', '42:Mo:tm', '43:Tc:tm', '44:Ru:tm', '45:Rh:tm', '46:Pd:tm', '47:Ag:tm', '48:Cd:tm', '49:In:pm', '50:Sn:pm', '51:Sb:mt', '52:Te:mt', '53:I:hl', '54:Xe:ng'],
  ['55:Cs:am', '56:Ba:ae', '57:La:la', '72:Hf:tm', '73:Ta:tm', '74:W:tm', '75:Re:tm', '76:Os:tm', '77:Ir:tm', '78:Pt:tm', '79:Au:tm', '80:Hg:tm', '81:Tl:pm', '82:Pb:pm', '83:Bi:pm', '84:Po:mt', '85:At:hl', '86:Rn:ng'],
  ['87:Fr:am', '88:Ra:ae', '89:Ac:ac', '104:Rf:tm', '105:Db:tm', '106:Sg:tm', '107:Bh:tm', '108:Hs:tm', '109:Mt:tm', '110:Ds:tm', '111:Rg:tm', '112:Cn:tm', '113:Nh:pm', '114:Fl:pm', '115:Mc:pm', '116:Lv:pm', '117:Ts:hl', '118:Og:ng'],
];

const CAT_COLORS = {
  am: '#ef4444',
  ae: '#f97316',
  tm: '#38bdf8',
  pm: '#22c55e',
  mt: '#14b8a6',
  nm: '#60a5fa',
  hl: '#a855f7',
  ng: '#ec4899',
  la: '#06b6d4',
  ac: '#818cf8',
};

const HERO_ELEMENTS = [
  { num: '79', sym: 'Au', name: 'GOLD · 金', mass: '196.97', config: '[Xe] 4f¹⁴ 5d¹⁰ 6s¹', ev: '9.225 eV', col: '#fbbf24', rIdx: 5, cIdx: 10 },
  { num: '14', sym: 'Si', name: 'SILICON · 矽', mass: '28.085', config: '[Ne] 3s² 3p²', ev: '8.152 eV', col: '#38bdf8', rIdx: 2, cIdx: 13 },
  { num: '22', sym: 'Ti', name: 'TITANIUM · 鈦', mass: '47.867', config: '[Ar] 3d² 4s²', ev: '6.828 eV', col: '#60a5fa', rIdx: 3, cIdx: 3 },
  { num: '26', sym: 'Fe', name: 'IRON · 鐵', mass: '55.845', config: '[Ar] 3d⁶ 4s²', ev: '7.902 eV', col: '#38bdf8', rIdx: 3, cIdx: 7 },
  { num: '78', sym: 'Pt', name: 'PLATINUM · 鉑', mass: '195.08', config: '[Xe] 4f¹⁴ 5d⁹ 6s¹', ev: '8.959 eV', col: '#f5c860', rIdx: 5, cIdx: 9 },
  { num: '10', sym: 'Ne', name: 'NEON · 氖', mass: '20.180', config: '[He] 2s² 2p⁶', ev: '21.565 eV', col: '#f472b6', rIdx: 1, cIdx: 17 },
  { num: '29', sym: 'Cu', name: 'COPPER · 銅', mass: '63.546', config: '[Ar] 3d¹⁰ 4s¹', ev: '7.726 eV', col: '#fb923c', rIdx: 3, cIdx: 10 },
  { num: '06', sym: 'C', name: 'CARBON · 碳', mass: '12.011', config: '[He] 2s² 2p²', ev: '11.260 eV', col: '#34f5c5', rIdx: 1, cIdx: 13 },
];

/**
 * 超巨大電影級未來感動態全息元素週期表 Canvas（2048×1024 超高銳利度）
 * 深色全息玻璃面板 + 香檳金與電光藍能量邊框 + 立體斜角格子層次 + 流動光波與選中元素高亮
 */
function createLivePeriodicTable(aniso) {
  const w = 2048;
  const h = 1024;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  const base = document.createElement('canvas');
  base.width = w;
  base.height = h;
  const bctx = base.getContext('2d');

  // Deep obsidian-sapphire holographic glass gradient
  const bg = bctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#030a18');
  bg.addColorStop(0.38, '#06142b');
  bg.addColorStop(0.7, '#081b38');
  bg.addColorStop(1, '#020814');
  bctx.fillStyle = bg;
  bctx.fillRect(0, 0, w, h);

  // Realistic diagonal glass light-reflection sheen
  const sheen = bctx.createLinearGradient(w * 0.12, 0, w * 0.78, h);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.0)');
  sheen.addColorStop(0.32, 'rgba(186, 230, 253, 0.06)');
  sheen.addColorStop(0.46, 'rgba(253, 230, 138, 0.05)');
  sheen.addColorStop(0.62, 'rgba(56, 189, 248, 0.03)');
  sheen.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
  bctx.fillStyle = sheen;
  bctx.fillRect(0, 0, w, h);

  // Precision holographic telemetry micro-grid
  bctx.strokeStyle = 'rgba(56, 189, 248, 0.09)';
  bctx.lineWidth = 1;
  for (let gx = 0; gx < w; gx += 48) {
    bctx.beginPath();
    bctx.moveTo(gx, 0);
    bctx.lineTo(gx, h);
    bctx.stroke();
  }
  for (let gy = 0; gy < h; gy += 48) {
    bctx.beginPath();
    bctx.moveTo(0, gy);
    bctx.lineTo(w, gy);
    bctx.stroke();
  }

  // Luxury dual gold + electric-blue outer energy border
  bctx.strokeStyle = '#f5c860';
  bctx.lineWidth = 6;
  bctx.strokeRect(18, 18, w - 36, h - 36);
  bctx.strokeStyle = '#38bdf8';
  bctx.lineWidth = 3;
  bctx.strokeRect(32, 32, w - 64, h - 64);

  // Corner luminous gold L-brackets
  const brk = 68;
  bctx.strokeStyle = '#fde68a';
  bctx.lineWidth = 8;
  const corners = [
    [14, 14, 1, 1],
    [w - 14, 14, -1, 1],
    [14, h - 14, 1, -1],
    [w - 14, h - 14, -1, -1],
  ];
  corners.forEach(([cx, cy, dx, dy]) => {
    bctx.beginPath();
    bctx.moveTo(cx + dx * brk, cy);
    bctx.lineTo(cx, cy);
    bctx.lineTo(cx, cy + dy * brk);
    bctx.stroke();
  });

  // Top luxury holographic header
  bctx.fillStyle = '#fde68a';
  bctx.font = 'bold 44px "Orbitron", "Segoe UI", system-ui, sans-serif';
  bctx.textAlign = 'center';
  bctx.fillText('QUANTUM HOLOGRAPHIC PERIODIC MATRIX  ·  全息量子元素週期表', w * 0.5, 86);
  bctx.fillStyle = '#38bdf8';
  bctx.font = 'bold 20px monospace';
  bctx.fillText('ORBITAL OPTOELECTRONICS STATION 01  |  REAL-TIME SPECTRAL TELEMETRY  |  118-ELEMENT ARRAY', w * 0.5, 122);

  const cellW = 100;
  const cellH = 104;
  const gap = 8;
  const startX = (w - (18 * (cellW + gap) - gap)) * 0.5;
  const startY = 152;

  const cells = [];
  PT_ROWS.forEach((row, rIdx) => {
    row.forEach((cell, cIdx) => {
      if (!cell) return;
      const [num, sym, cat] = cell.split(':');
      const x = startX + cIdx * (cellW + gap);
      const y = startY + rIdx * (cellH + gap);
      const col = CAT_COLORS[cat] || '#38bdf8';
      const u = (x + cellW * 0.5) / w - 0.5;
      const v = 0.5 - (y + cellH * 0.5) / h;
      cells.push({ x, y, num, sym, col, rIdx, cIdx, u, v });

      // Dark beveled glass cell interior
      const cellGrad = bctx.createLinearGradient(x, y, x, y + cellH);
      cellGrad.addColorStop(0, 'rgba(14, 34, 68, 0.92)');
      cellGrad.addColorStop(0.55, 'rgba(6, 18, 40, 0.94)');
      cellGrad.addColorStop(1, 'rgba(10, 26, 56, 0.96)');
      bctx.fillStyle = cellGrad;
      bctx.fillRect(x, y, cellW, cellH);

      // Top luminous category + gold micro-accent bar
      bctx.fillStyle = col;
      bctx.fillRect(x, y, cellW, 6);
      bctx.fillStyle = 'rgba(253, 230, 138, 0.65)';
      bctx.fillRect(x + cellW - 22, y + 6, 18, 2);

      // 3D beveled border (bright top-left, deep bottom-right)
      bctx.strokeStyle = col;
      bctx.lineWidth = 2.2;
      bctx.strokeRect(x, y, cellW, cellH);
      bctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      bctx.lineWidth = 1.2;
      bctx.strokeRect(x + 3, y + 3, cellW - 6, cellH - 6);

      // Atomic number
      bctx.fillStyle = '#bae6fd';
      bctx.font = 'bold 18px monospace';
      bctx.textAlign = 'left';
      bctx.fillText(num, x + 8, y + 28);

      // Crisp bold symbol
      bctx.fillStyle = '#ffffff';
      bctx.font = 'bold 42px "Space Grotesk", "Segoe UI", system-ui, sans-serif';
      bctx.textAlign = 'center';
      bctx.fillText(sym, x + cellW * 0.5, y + 72);

      // Subtle category code footer
      bctx.fillStyle = 'rgba(245, 200, 96, 0.72)';
      bctx.font = 'bold 11px monospace';
      bctx.fillText(`Z-${num.padStart(3, '0')}`, x + cellW * 0.5, y + 95);
    });
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso;

  function render(t, activeHeroIdx = 0) {
    ctx.drawImage(base, 0, 0);

    // Sweeping golden + electric-blue energy waves
    const waveCol = ((t * 4.2) % 24) - 3;
    const waveRow = ((t * 2.0) % 10) - 1.5;
    const hero = HERO_ELEMENTS[activeHeroIdx % HERO_ELEMENTS.length];

    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      const distX = Math.abs(cell.cIdx - waveCol);
      const distY = Math.abs(cell.rIdx - waveRow);
      const pulse = Math.sin(t * 3.8 + cell.rIdx * 1.5 + cell.cIdx * 0.9);
      const isSelected = cell.rIdx === hero.rIdx && cell.cIdx === hero.cIdx;
      const active = isSelected || distX < 1.65 || distY < 0.75 || pulse > 0.86;

      if (active) {
        const a1 = distX < 1.65 ? (1 - distX / 1.65) * 0.52 : 0;
        const a2 = distY < 0.75 ? (1 - distY / 0.75) * 0.36 : 0;
        const a3 = pulse > 0.86 ? (pulse - 0.86) * 4.2 : 0;
        ctx.fillStyle = isSelected ? '#f5c860' : cell.col;
        ctx.globalAlpha = isSelected ? 0.52 : Math.min(0.62, Math.max(a1, a2, a3));
        ctx.fillRect(cell.x, cell.y, cellW, cellH);
        ctx.globalAlpha = 1.0;

        ctx.strokeStyle = isSelected ? '#fde68a' : '#e0f2fe';
        ctx.lineWidth = isSelected ? 5.0 : 3.0;
        ctx.strokeRect(cell.x - 2, cell.y - 2, cellW + 4, cellH + 4);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 44px "Space Grotesk", "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(cell.sym, cell.x + cellW * 0.5, cell.y + 70);

        ctx.fillStyle = isSelected ? '#fef08a' : '#bae6fd';
        ctx.font = 'bold 14px monospace';
        ctx.fillText(
          isSelected ? 'LOCKED ▲' : `${((Math.sin(t * 5 + i) * 0.5 + 0.5) * 9.9).toFixed(1)}eV`,
          cell.x + cellW * 0.5,
          cell.y + 95
        );
      }
    }

    // Bottom luxury gold+blue telemetry bar
    ctx.fillStyle = 'rgba(8, 26, 56, 0.86)';
    ctx.fillRect(56, h - 82, w - 112, 48);
    ctx.strokeStyle = '#f5c860';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(56, h - 82, w - 112, 48);

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      `ACTIVE PROJECTION: [ ${hero.num} ${hero.sym} · ${hero.name} ]   |   MASS ${hero.mass} u   |   IONIZATION ${hero.ev}   |   FLUX ${(5.4 + Math.sin(t * 3.1) * 0.8).toFixed(2)}×10¹⁵ ph/s`,
      w * 0.5,
      h - 50
    );

    // Subtle holographic scanlines
    ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
    for (let sy = 0; sy < h; sy += 8) ctx.fillRect(0, sy, w, 2);

    tex.needsUpdate = true;
  }

  render(0, 0);
  return { tex, render, cells, cellW, cellH, w, h };
}

/**
 * 透明全息螢幕 A：即時多通道光譜波形 + 量子頻譜柱 + 發光數據流
 */
function createLiveWaveformScreen(aniso) {
  const w = 512;
  const h = 320;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso;

  function render(t) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(6, 20, 42, 0.78)';
    ctx.fillRect(0, 0, w, h);

    // Glowing cyan holo frame
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    ctx.fillStyle = 'rgba(14, 165, 233, 0.22)';
    ctx.fillRect(6, 6, w - 12, 32);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`QUANTUM INTERFEROMETER  ·  λ = ${(532.0 + Math.sin(t * 1.5) * 16.5).toFixed(2)} nm`, 16, 27);

    // Holo grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.lineWidth = 1;
    for (let x = 20; x <= 340; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 48);
      ctx.lineTo(x, 224);
      ctx.stroke();
    }
    for (let y = 48; y <= 224; y += 29) {
      ctx.beginPath();
      ctx.moveTo(20, y);
      ctx.lineTo(340, y);
      ctx.stroke();
    }

    // Primary cyan laser waveform
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    for (let x = 20; x <= 340; x += 4) {
      const ph = (x - 20) * 0.048 - t * 4.8;
      const py = 136 + Math.sin(ph) * 44 * Math.cos(ph * 0.24 + t) + Math.sin(ph * 2.8) * 14;
      if (x === 20) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    }
    ctx.stroke();

    // Secondary electric-mint harmonic wave
    ctx.strokeStyle = '#34f5c5';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let x = 20; x <= 340; x += 4) {
      const ph = (x - 20) * 0.034 + t * 3.4;
      const py = 136 + Math.cos(ph) * 32 + Math.sin(ph * 2.0 - t) * 18;
      if (x === 20) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    }
    ctx.stroke();

    // Live FFT spectrum bars
    for (let b = 0; b < 24; b++) {
      const val = 0.2 + 0.8 * Math.abs(Math.sin(t * 3.6 + b * 0.52) * Math.cos(t * 1.5 - b * 0.3));
      const bh = val * 62;
      ctx.fillStyle = b % 3 === 0 ? '#38bdf8' : b % 3 === 1 ? '#22d3ee' : '#818cf8';
      ctx.fillRect(20 + b * 13.5, 304 - bh, 9, bh);
    }

    // Right live telemetry column
    ctx.fillStyle = 'rgba(10, 28, 56, 0.72)';
    ctx.fillRect(354, 48, 144, 256);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.strokeRect(354, 48, 144, 256);
    const metrics = [
      ['OPTICAL PWR', `${(245 + Math.sin(t * 2.3) * 6.4).toFixed(1)} mW`, '#38bdf8'],
      ['PHOTON FLUX', `${(6.14 + Math.cos(t * 1.9) * 0.24).toFixed(2)}e15`, '#34f5c5'],
      ['CRYO CORE', `${(4.18 + Math.sin(t * 0.8) * 0.04).toFixed(2)} K`, '#7dd3fc'],
      ['UHV CHAMBER', `${(1.2 + Math.sin(t * 1.2) * 0.15).toFixed(2)}e-9`, '#60a5fa'],
      ['PHASE LOCK', 'COHERENT', '#a7f3d0'],
    ];
    metrics.forEach(([k, v, col], idx) => {
      const y = 76 + idx * 47;
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(k, 364, y);
      ctx.fillStyle = col;
      ctx.font = 'bold 16px monospace';
      ctx.fillText(v, 364, y + 20);
    });

    tex.needsUpdate = true;
  }

  render(0);
  return { tex, render };
}

/**
 * 透明全息螢幕 B：3D 旋轉分子軌道動畫 + 發光量子光電方程式
 */
function createLiveMoleculeScreen(aniso) {
  const w = 512;
  const h = 320;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso;

  const atoms = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    atoms.push({ x: Math.cos(a) * 1.0, y: Math.sin(a) * 1.0, z: i % 2 ? 0.2 : -0.2, r: 11, col: '#38bdf8' });
    atoms.push({ x: Math.cos(a) * 1.7, y: Math.sin(a) * 1.7, z: i % 2 ? -0.3 : 0.3, r: 7, col: '#34f5c5' });
  }
  const bonds = [];
  for (let i = 0; i < 6; i++) {
    bonds.push([i * 2, ((i + 1) % 6) * 2]);
    bonds.push([i * 2, i * 2 + 1]);
  }

  function render(t) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(6, 18, 38, 0.78)';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    ctx.fillStyle = 'rgba(14, 165, 233, 0.22)';
    ctx.fillRect(6, 6, w - 12, 32);
    ctx.fillStyle = '#bae6fd';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('HOLOGRAPHIC MOLECULAR ORBITAL  ·  REAL-TIME 3D', 16, 27);

    // Project rotating 3D molecule
    const cx = 148;
    const cy = 178;
    const rotY = t * 1.25;
    const rotX = Math.sin(t * 0.75) * 0.6;
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    // Holographic concentric orbital ring behind molecule
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 96, 36, t * 0.4, 0, Math.PI * 2);
    ctx.stroke();

    const proj = atoms.map((a) => {
      const x1 = a.x * cosY - a.z * sinY;
      const z1 = a.x * sinY + a.z * cosY;
      const y2 = a.y * cosX - z1 * sinX;
      const z2 = a.y * sinX + z1 * cosX;
      const s = 64 / (3.3 - z2 * 0.45);
      return { sx: cx + x1 * s, sy: cy + y2 * s, z: z2, r: a.r * (0.82 + (z2 + 1.5) * 0.14), col: a.col };
    });

    ctx.strokeStyle = 'rgba(125, 211, 252, 0.85)';
    ctx.lineWidth = 2.8;
    bonds.forEach(([a, b]) => {
      ctx.beginPath();
      ctx.moveTo(proj[a].sx, proj[a].sy);
      ctx.lineTo(proj[b].sx, proj[b].sy);
      ctx.stroke();
    });

    proj
      .slice()
      .sort((a, b) => a.z - b.z)
      .forEach((p) => {
        ctx.fillStyle = p.col;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      });

    // Glowing equations with active highlight
    const eqs = [
      'E = hν = hc / λ',
      'iℏ ∂ψ/∂t = Ĥψ',
      'ΔG = ΔH - TΔS',
      'nλ = 2d sin(θ)',
      '∇ × E = -∂B/∂t',
      'k = A·exp(-Ea/RT)',
    ];
    const activeEq = Math.floor(t * 1.5) % eqs.length;
    eqs.forEach((eq, idx) => {
      const y = 78 + idx * 38;
      const glow = idx === activeEq;
      ctx.fillStyle = glow ? '#34f5c5' : '#bae6fd';
      ctx.font = glow ? 'bold 21px "Cambria Math", monospace' : 'bold 17px "Cambria Math", monospace';
      ctx.fillText(eq, 282, y);
    });

    tex.needsUpdate = true;
  }

  render(0);
  return { tex, render };
}

/**
 * 產生立體浮出全息元素方塊專用貼圖
 */
function createPopElementTexture(num, sym, col) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(7, 22, 46, 0.88)';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = col;
  ctx.lineWidth = 12;
  ctx.strokeRect(10, 10, 236, 236);
  ctx.fillStyle = '#bae6fd';
  ctx.font = 'bold 34px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(num, 28, 56);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 116px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(sym, 128, 146);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 被選中立體浮出元素的即時全息動態數據面板 Canvas
 */
function createHeroTelemetryPanel(aniso) {
  const w = 640;
  const h = 384;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso;

  function render(t, hero) {
    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, 'rgba(4, 16, 36, 0.88)');
    bg.addColorStop(1, 'rgba(8, 28, 58, 0.82)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Gold + Blue double holographic frame
    ctx.strokeStyle = '#f5c860';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.8)';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    // Header
    ctx.fillStyle = 'rgba(245, 200, 96, 0.16)';
    ctx.fillRect(16, 16, w - 32, 46);
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`SELECTED ELEMENT TELEMETRY  ·  Z=${hero.num}`, 28, 46);

    // Large Symbol + Name
    ctx.fillStyle = hero.col;
    ctx.font = 'bold 92px "Space Grotesk", sans-serif';
    ctx.fillText(hero.sym, 34, 160);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(hero.name, 182, 114);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(`ATOMIC MASS: ${hero.mass} u`, 182, 148);
    ctx.fillText(`IONIZATION : ${hero.ev}`, 182, 178);
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(`SHELLS     : ${hero.config}`, 182, 208);

    // Live quantum spectrum bars
    for (let b = 0; b < 28; b++) {
      const val = 0.22 + 0.78 * Math.abs(Math.sin(t * 4.2 + b * 0.45) * Math.cos(t * 1.9 - b * 0.25));
      const bh = val * 92;
      ctx.fillStyle = b % 4 === 0 ? '#f5c860' : b % 2 === 0 ? '#38bdf8' : '#34f5c5';
      ctx.fillRect(32 + b * 20.5, 344 - bh, 13, bh);
    }

    // Live flux readout
    ctx.fillStyle = '#bae6fd';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(
      `RESONANCE ${(440 + Math.sin(t * 3.1) * 18.4).toFixed(2)} THz   ·   COHERENCE 99.${Math.floor(85 + Math.sin(t * 2) * 12)}%`,
      32,
      368
    );

    // Subtle scanlines
    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    for (let sy = 0; sy < h; sy += 6) ctx.fillRect(0, sy, w, 1);

    tex.needsUpdate = true;
  }

  render(0, HERO_ELEMENTS[0]);
  return { tex, render };
}

/**
 * 建置超大型太空未來感國家級光電實驗室核心動態展示系統：
 * 1. 佔據整面牆的超巨大高級動態全息週期表（深色全息玻璃 + 金藍能量邊框 + 實體 3D 格子厚度 + 選中元素立體浮出與動態數據 + 掃描線與雙色粒子）
 * 2. 多面超大透明全息螢幕（嵌牆＋高空懸浮雙層全息層次，播放旋轉分子、即時波形與發光方程式）
 * 3. 中央誇張放大巨型厚實實驗桌（8.2m × 15.6m）：巨型真空腔體 + 全息光譜儀 + 雷射光學平台 + 量子感測器 + 複雜發光管線與螺絲細節
 */
export function buildDynamicLabShowcase(worldGroup, materials, dims, glowTex, colliders) {
  const { HALL_HALF_WIDTH, HALL_START_Z, HALL_END_Z } = dims;
  const {
    steelMat,
    darkSteelMat,
    darkAlloyMat,
    blackCabMat,
    opticalTopMat,
    glassViewportMat,
    blueEnergyMat,
    cyanCoreMat,
    boltMat,
    cableMat,
  } = materials;

  const livePT = createLivePeriodicTable(16);
  const liveWave = createLiveWaveformScreen(8);
  const liveMol = createLiveMoleculeScreen(8);
  const heroTelemetry = createHeroTelemetryPanel(8);

  // =========================================================================
  // 1. 佔據整面牆的超巨大高級未來感動態全息週期表（61.6m × 17.6m！）
  //    深色全息玻璃 + 香檳金與電光藍能量邊框 + 實體 3D 厚度格子 + 選中元素立體浮出 + 掃描線 + 粒子
  // =========================================================================
  const goldEnergyMat = new THREE.MeshStandardMaterial({
    color: '#fde68a',
    emissive: '#f5b830',
    emissiveIntensity: 1.85,
    roughness: 0.14,
    metalness: 0.72,
  });

  const livePtMat = new THREE.MeshPhysicalMaterial({
    map: livePT.tex,
    emissive: '#ffffff',
    emissiveMap: livePT.tex,
    emissiveIntensity: 0.78,
    transparent: true,
    opacity: 0.96,
    roughness: 0.05,
    metalness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    reflectivity: 1.0,
  });

  const PT_W = 61.6;
  const PT_H = 17.6;
  const PT_Y = 9.7;
  const PT_Z = HALL_START_Z - 0.55;

  // Heavy dark-alloy full-wall housing
  const backPtFrame = new THREE.Mesh(new THREE.BoxGeometry(PT_W + 1.4, PT_H + 1.0, 0.44), darkAlloyMat);
  backPtFrame.position.set(0, PT_Y, PT_Z);
  worldGroup.add(backPtFrame);

  // Outer Champagne-Gold energy light perimeter frame
  const goldBarTop = new THREE.Mesh(new THREE.BoxGeometry(PT_W + 1.7, 0.24, 0.54), goldEnergyMat);
  goldBarTop.position.set(0, PT_Y + PT_H * 0.5 + 0.55, PT_Z - 0.06);
  worldGroup.add(goldBarTop);
  const goldBarBot = new THREE.Mesh(new THREE.BoxGeometry(PT_W + 1.7, 0.24, 0.54), goldEnergyMat);
  goldBarBot.position.set(0, PT_Y - PT_H * 0.5 - 0.55, PT_Z - 0.06);
  worldGroup.add(goldBarBot);
  for (const sx of [-(PT_W * 0.5 + 0.78), PT_W * 0.5 + 0.78]) {
    const goldSide = new THREE.Mesh(new THREE.BoxGeometry(0.26, PT_H + 1.2, 0.54), goldEnergyMat);
    goldSide.position.set(sx, PT_Y, PT_Z - 0.06);
    worldGroup.add(goldSide);
  }

  // Inner Electric-Blue energy light perimeter channels
  const blueBarTop = new THREE.Mesh(new THREE.BoxGeometry(PT_W + 0.5, 0.14, 0.58), blueEnergyMat);
  blueBarTop.position.set(0, PT_Y + PT_H * 0.5 + 0.12, PT_Z - 0.12);
  worldGroup.add(blueBarTop);
  const blueBarBot = new THREE.Mesh(new THREE.BoxGeometry(PT_W + 0.5, 0.14, 0.58), blueEnergyMat);
  blueBarBot.position.set(0, PT_Y - PT_H * 0.5 - 0.12, PT_Z - 0.12);
  worldGroup.add(blueBarBot);
  for (const sx of [-(PT_W * 0.5 + 0.22), PT_W * 0.5 + 0.22]) {
    const blueSide = new THREE.Mesh(new THREE.BoxGeometry(0.16, PT_H + 0.4, 0.58), blueEnergyMat);
    blueSide.position.set(sx, PT_Y, PT_Z - 0.12);
    worldGroup.add(blueSide);
  }

  // Ultra-crisp reflective dark holographic glass display face
  const backPtFace = new THREE.Mesh(new THREE.PlaneGeometry(PT_W, PT_H), livePtMat);
  backPtFace.position.set(0, PT_Y, PT_Z - 0.25);
  backPtFace.rotation.y = Math.PI;
  worldGroup.add(backPtFace);

  // Real 3D extruded beveled holographic glass thickness on EVERY single element cell (InstancedMesh)!
  const cellWorldW = (livePT.cellW / livePT.w) * PT_W * 0.94;
  const cellWorldH = (livePT.cellH / livePT.h) * PT_H * 0.94;
  const cellDepth = 0.34;
  const cellGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#38bdf8',
    emissive: '#0ea5e9',
    emissiveIntensity: 0.32,
    transparent: true,
    opacity: 0.22,
    roughness: 0.05,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    depthWrite: false,
  });
  const cellInstMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(cellWorldW, cellWorldH, cellDepth),
    cellGlassMat,
    livePT.cells.length
  );
  const cellEdgeMat = new THREE.MeshBasicMaterial({
    color: '#f5c860',
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const cellEdgeInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(cellWorldW * 1.03, cellWorldH * 0.08, 0.08),
    cellEdgeMat,
    livePT.cells.length
  );

  const dummy = new THREE.Object3D();
  livePT.cells.forEach((cell, idx) => {
    // Note: backPtFace has rotation.y = Math.PI, so canvas +u maps to world -x
    const wx = -cell.u * PT_W;
    const wy = PT_Y + cell.v * PT_H;
    dummy.position.set(wx, wy, PT_Z - 0.44);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    cellInstMesh.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(wx, wy + cellWorldH * 0.46, PT_Z - 0.62);
    dummy.updateMatrix();
    cellEdgeInst.setMatrixAt(idx, dummy.matrix);
  });
  cellInstMesh.instanceMatrix.needsUpdate = true;
  cellEdgeInst.instanceMatrix.needsUpdate = true;
  worldGroup.add(cellInstMesh);
  worldGroup.add(cellEdgeInst);

  // Full-wall sweeping holographic scanline beams (horizontal gold/blue scanner)
  const ptScanBeam = new THREE.Mesh(
    new THREE.PlaneGeometry(PT_W * 0.99, 0.42),
    new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ptScanBeam.position.set(0, PT_Y, PT_Z - 0.72);
  worldGroup.add(ptScanBeam);

  const ptGoldScanBeam = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, PT_H * 0.96),
    new THREE.MeshBasicMaterial({
      color: '#fbbf24',
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ptGoldScanBeam.position.set(0, PT_Y, PT_Z - 0.74);
  worldGroup.add(ptGoldScanBeam);

  // Hero Selected-Element 3D Float-Out + Adjacent Live Dynamic Telemetry Panel!
  const heroGroup = new THREE.Group();
  heroGroup.position.set(0, PT_Y, PT_Z - 4.2);
  worldGroup.add(heroGroup);

  const heroTextures = HERO_ELEMENTS.map((h) => createPopElementTexture(h.num, h.sym, h.col));
  const heroCubeMat = new THREE.MeshPhysicalMaterial({
    map: heroTextures[0],
    emissive: '#fbbf24',
    emissiveMap: heroTextures[0],
    emissiveIntensity: 1.05,
    transparent: true,
    opacity: 0.92,
    roughness: 0.04,
    metalness: 0.15,
    clearcoat: 1.0,
  });
  const heroTile = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.2, 0.72), heroCubeMat);
  heroTile.rotation.y = Math.PI;
  heroGroup.add(heroTile);

  const heroGoldRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.55, 0.075, 12, 48),
    new THREE.MeshBasicMaterial({ color: '#fbbf24', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending })
  );
  heroGroup.add(heroGoldRing);

  const heroBlueRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.95, 0.05, 10, 48),
    new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending })
  );
  heroGroup.add(heroBlueRing);

  const heroDataPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 3.36),
    new THREE.MeshBasicMaterial({
      map: heroTelemetry.tex,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  heroDataPanel.position.set(-5.2, 0.15, -0.3);
  heroDataPanel.rotation.y = Math.PI - 0.18;
  heroGroup.add(heroDataPanel);

  // Front wall Left Enlarged Gold+Blue Holographic Periodic Table (19.2m x 8.6m)
  const frontPtFrame = new THREE.Mesh(new THREE.BoxGeometry(19.8, 9.2, 0.34), darkAlloyMat);
  frontPtFrame.position.set(-19.8, 7.6, HALL_END_Z + 0.55);
  worldGroup.add(frontPtFrame);

  const frontGoldTop = new THREE.Mesh(new THREE.BoxGeometry(20.0, 0.18, 0.4), goldEnergyMat);
  frontGoldTop.position.set(-19.8, 12.22, HALL_END_Z + 0.58);
  worldGroup.add(frontGoldTop);
  const frontGoldBot = new THREE.Mesh(new THREE.BoxGeometry(20.0, 0.18, 0.4), goldEnergyMat);
  frontGoldBot.position.set(-19.8, 2.98, HALL_END_Z + 0.58);
  worldGroup.add(frontGoldBot);

  const frontPtFace = new THREE.Mesh(new THREE.PlaneGeometry(19.0, 8.4), livePtMat);
  frontPtFace.position.set(-19.8, 7.6, HALL_END_Z + 0.75);
  worldGroup.add(frontPtFace);

  // 8 Detailed 3D Floating-Out Holographic Element Cubes protruding in front of the Periodic Tables!
  const popCubes = [];
  const popDefs = [
    { num: '79', sym: 'Au', col: '#fbbf24', x: -22.5, y: 12.2, z: PT_Z - 2.6 },
    { num: '26', sym: 'Fe', col: '#38bdf8', x: -13.5, y: 6.4, z: PT_Z - 3.0 },
    { num: '10', sym: 'Ne', col: '#f472b6', x: 12.8, y: 12.6, z: PT_Z - 2.7 },
    { num: '14', sym: 'Si', col: '#22d3ee', x: 22.8, y: 7.4, z: PT_Z - 2.9 },
    { num: '22', sym: 'Ti', col: '#818cf8', x: -24.0, y: 6.2, z: PT_Z - 2.4 },
    { num: '29', sym: 'Cu', col: '#fb923c', x: 24.5, y: 12.4, z: PT_Z - 2.5 },
    { num: '02', sym: 'He', col: '#34f5c5', x: -24.5, y: 8.6, z: HALL_END_Z + 2.3 },
    { num: '06', sym: 'C', col: '#38bdf8', x: -15.2, y: 6.4, z: HALL_END_Z + 2.4 },
  ];

  popDefs.forEach((pd, idx) => {
    const tex = createPopElementTexture(pd.num, pd.sym, pd.col);
    const cMat = new THREE.MeshPhysicalMaterial({
      map: tex,
      emissive: pd.col,
      emissiveMap: tex,
      emissiveIntensity: 0.95,
      transparent: true,
      opacity: 0.88,
      roughness: 0.05,
      clearcoat: 1.0,
    });
    const cube = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.55, 1.55), cMat);
    cube.position.set(pd.x, pd.y, pd.z);
    worldGroup.add(cube);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.42, 0.042, 8, 32),
      new THREE.MeshBasicMaterial({ color: pd.col, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending })
    );
    ring.position.copy(cube.position);
    worldGroup.add(ring);
    popCubes.push({ cube, ring, baseY: pd.y, phase: idx * 0.95 });
  });

  // Dual dense orbiting luminous particle clouds (Electric-Blue + Champagne-Gold) spanning the entire 62m wall!
  const ptPartCount = 140;
  const ptPartPos = new Float32Array(ptPartCount * 3);
  const ptPartBase = [];
  for (let i = 0; i < ptPartCount; i++) {
    const px = (Math.random() - 0.5) * (PT_W + 2.0);
    const py = 1.6 + Math.random() * 16.5;
    const pz = PT_Z - 0.9 - Math.random() * 3.4;
    ptPartPos[i * 3] = px;
    ptPartPos[i * 3 + 1] = py;
    ptPartPos[i * 3 + 2] = pz;
    ptPartBase.push({ x: px, y: py, z: pz, p: Math.random() * Math.PI * 2 });
  }
  const ptPartGeo = new THREE.BufferGeometry();
  ptPartGeo.setAttribute('position', new THREE.BufferAttribute(ptPartPos, 3));
  worldGroup.add(
    new THREE.Points(
      ptPartGeo,
      new THREE.PointsMaterial({
        map: glowTex,
        color: '#38bdf8',
        size: 0.52,
        transparent: true,
        opacity: 0.84,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  );

  const ptGoldPartCount = 90;
  const ptGoldPartPos = new Float32Array(ptGoldPartCount * 3);
  const ptGoldPartBase = [];
  for (let i = 0; i < ptGoldPartCount; i++) {
    const px = (Math.random() - 0.5) * (PT_W + 2.0);
    const py = 1.8 + Math.random() * 16.2;
    const pz = PT_Z - 1.0 - Math.random() * 3.6;
    ptGoldPartPos[i * 3] = px;
    ptGoldPartPos[i * 3 + 1] = py;
    ptGoldPartPos[i * 3 + 2] = pz;
    ptGoldPartBase.push({ x: px, y: py, z: pz, p: Math.random() * Math.PI * 2 });
  }
  const ptGoldPartGeo = new THREE.BufferGeometry();
  ptGoldPartGeo.setAttribute('position', new THREE.BufferAttribute(ptGoldPartPos, 3));
  worldGroup.add(
    new THREE.Points(
      ptGoldPartGeo,
      new THREE.PointsMaterial({
        map: glowTex,
        color: '#fbbf24',
        size: 0.46,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  );

  // =========================================================================
  // 2. 多面超大透明螢幕（嵌牆＋懸浮全息雙層次：旋轉分子、即時波形與發光方程式）
  // =========================================================================
  const makeHoloScreenMat = (tex, opacity = 0.84) =>
    new THREE.MeshPhysicalMaterial({
      map: tex,
      emissive: '#ffffff',
      emissiveMap: tex,
      emissiveIntensity: 0.85,
      transparent: true,
      opacity,
      roughness: 0.06,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

  const makeHoloDepthMat = (tex) =>
    new THREE.MeshBasicMaterial({
      map: tex,
      color: '#38bdf8',
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

  const liveWaveMat = makeHoloScreenMat(liveWave.tex, 0.86);
  const liveMolMat = makeHoloScreenMat(liveMol.tex, 0.86);
  const waveDepthMat = makeHoloDepthMat(liveWave.tex);
  const molDepthMat = makeHoloDepthMat(liveMol.tex);

  // Wall-mounted oversized transparent holographic screens (back wall reserved 100% for Full-Wall Periodic Table)
  const wallScreens = [
    { x: 19.8, y: 7.6, z: HALL_END_Z + 0.65, ry: 0, w: 16.4, h: 7.4, mat: liveMolMat, depth: molDepthMat },
    { x: -HALL_HALF_WIDTH + 0.68, y: 7.2, z: -26, ry: Math.PI / 2, w: 11.4, h: 6.0, mat: liveWaveMat, depth: waveDepthMat },
    { x: -HALL_HALF_WIDTH + 0.68, y: 7.2, z: 14, ry: Math.PI / 2, w: 11.4, h: 6.0, mat: liveMolMat, depth: molDepthMat },
    { x: HALL_HALF_WIDTH - 0.68, y: 7.2, z: -26, ry: -Math.PI / 2, w: 11.4, h: 6.0, mat: liveMolMat, depth: molDepthMat },
    { x: HALL_HALF_WIDTH - 0.68, y: 7.2, z: 14, ry: -Math.PI / 2, w: 11.4, h: 6.0, mat: liveWaveMat, depth: waveDepthMat },
  ];

  wallScreens.forEach((sc) => {
    const g = new THREE.Group();
    g.position.set(sc.x, sc.y, sc.z);
    g.rotation.y = sc.ry;
    // Top & bottom futuristic dark-alloy emitter rails with blue energy bars
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(sc.w + 0.5, 0.28, 0.24), darkAlloyMat);
    topRail.position.y = sc.h * 0.5 + 0.14;
    g.add(topRail);
    const botRail = new THREE.Mesh(new THREE.BoxGeometry(sc.w + 0.5, 0.28, 0.24), darkAlloyMat);
    botRail.position.y = -(sc.h * 0.5 + 0.14);
    g.add(botRail);
    const glowBar = new THREE.Mesh(new THREE.BoxGeometry(sc.w + 0.3, 0.08, 0.28), blueEnergyMat);
    glowBar.position.y = -(sc.h * 0.5 + 0.02);
    g.add(glowBar);

    const face = new THREE.Mesh(new THREE.PlaneGeometry(sc.w, sc.h), sc.mat);
    face.position.z = 0.06;
    g.add(face);
    // Offset front holographic depth layer!
    const depthLayer = new THREE.Mesh(new THREE.PlaneGeometry(sc.w * 0.96, sc.h * 0.96), sc.depth);
    depthLayer.position.z = 0.34;
    g.add(depthLayer);
    worldGroup.add(g);
  });

  // Floating mid-air oversized transparent holographic displays hovering above the lab aisles!
  const floatingScreens = [];
  const floatDefs = [
    { x: 0, y: 9.8, z: -26, ry: 0, w: 10.8, h: 5.2, mat: liveWaveMat, depth: waveDepthMat },
    { x: 0, y: 9.8, z: 14, ry: Math.PI, w: 10.8, h: 5.2, mat: liveMolMat, depth: molDepthMat },
    { x: -13.5, y: 8.6, z: -6, ry: Math.PI / 5, w: 7.4, h: 4.0, mat: liveMolMat, depth: molDepthMat },
    { x: 13.5, y: 8.6, z: -6, ry: -Math.PI / 5, w: 7.4, h: 4.0, mat: liveWaveMat, depth: waveDepthMat },
  ];

  floatDefs.forEach((fd, idx) => {
    const g = new THREE.Group();
    g.position.set(fd.x, fd.y, fd.z);
    g.rotation.y = fd.ry;

    const emitterTop = new THREE.Mesh(new THREE.BoxGeometry(fd.w + 0.4, 0.22, 0.22), darkAlloyMat);
    emitterTop.position.y = fd.h * 0.5 + 0.12;
    g.add(emitterTop);
    const emitterBot = new THREE.Mesh(new THREE.BoxGeometry(fd.w + 0.4, 0.22, 0.22), darkAlloyMat);
    emitterBot.position.y = -(fd.h * 0.5 + 0.12);
    g.add(emitterBot);
    const blueEdge = new THREE.Mesh(new THREE.BoxGeometry(fd.w + 0.2, 0.07, 0.26), blueEnergyMat);
    blueEdge.position.y = -(fd.h * 0.5 + 0.02);
    g.add(blueEdge);

    const primary = new THREE.Mesh(new THREE.PlaneGeometry(fd.w, fd.h), fd.mat);
    g.add(primary);
    const frontHolo = new THREE.Mesh(new THREE.PlaneGeometry(fd.w * 0.94, fd.h * 0.94), fd.depth);
    frontHolo.position.z = 0.28;
    g.add(frontHolo);
    const backHolo = new THREE.Mesh(new THREE.PlaneGeometry(fd.w * 0.94, fd.h * 0.94), fd.depth);
    backHolo.position.z = -0.28;
    g.add(backHolo);

    worldGroup.add(g);
    floatingScreens.push({ group: g, baseY: fd.y, phase: idx * 1.4 });
  });

  // =========================================================================
  // 3. 中央「誇張放大數倍巨型厚實光電實驗台」（8.2m × 15.6m × 0.44m！）
  //    同時承載：巨型真空腔體 + 全息光譜儀 + 雷射光學平台 + 量子感測器 + 複雜發光管線與螺絲細節
  // =========================================================================
  const centerZ = -6.0;
  const superBench = new THREE.Group();
  superBench.position.set(0, 0, centerZ);
  worldGroup.add(superBench);

  // Smooth perimeter colliders for the colossal central platform (8.4m x 15.8m)
  for (const cz of [-5.8, -2.0, 2.0, 5.8]) {
    colliders.push({ x: -2.15, z: centerZ + cz, r: 2.35 });
    colliders.push({ x: 2.15, z: centerZ + cz, r: 2.35 });
  }

  // Thick brushed futuristic alloy optical breadboard tabletop (8.2m wide x 15.6m long x 0.44m thick!)
  const superTop = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.44, 15.6), opticalTopMat);
  superTop.position.y = 1.32;
  superTop.castShadow = true;
  superTop.receiveShadow = true;
  superBench.add(superTop);

  // Heavy beveled dark futuristic titanium armor rim + recessed blue energy channel
  const edgeTrim = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.28, 15.9), darkAlloyMat);
  edgeTrim.position.y = 1.24;
  superBench.add(edgeTrim);

  const rimGlowL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 15.5), blueEnergyMat);
  rimGlowL.position.set(-4.26, 1.24, 0);
  superBench.add(rimGlowL);
  const rimGlowR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 15.5), blueEnergyMat);
  rimGlowR.position.set(4.26, 1.24, 0);
  superBench.add(rimGlowR);

  // 10 Massive hydraulic isolation pillars + visible hex bolts along tabletop perimeter
  const boltGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.07, 6);
  for (const lx of [-3.55, 3.55]) {
    for (const lz of [-6.8, -3.4, 0, 3.4, 6.8]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 1.12, 16), darkSteelMat);
      leg.position.set(lx, 0.56, lz);
      leg.castShadow = true;
      superBench.add(leg);

      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.12, 16), blueEnergyMat);
      collar.position.set(lx, 0.95, lz);
      superBench.add(collar);

      const bolt = new THREE.Mesh(boltGeo, boltMat);
      bolt.position.set(lx, 1.56, lz);
      superBench.add(bolt);
    }
  }

  // Heavy dark-alloy under-bench cryogenic power & vacuum pump rack bay
  const underRack = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.02, 11.4), blackCabMat);
  underRack.position.set(0, 0.51, 0);
  underRack.castShadow = true;
  superBench.add(underRack);

  // -------------------------------------------------------------------------
  // A. 巨型真空腔體 (Giant Dark-Alloy UHV Vacuum Chamber, North-West quadrant)
  // -------------------------------------------------------------------------
  const vacX = -1.95;
  const vacZ = -4.4;
  const vacChamber = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 2.85, 32), darkAlloyMat);
  vacChamber.position.set(vacX, 2.96, vacZ);
  vacChamber.castShadow = true;
  superBench.add(vacChamber);

  const vacDome = new THREE.Mesh(new THREE.SphereGeometry(1.75, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), steelMat);
  vacDome.position.set(vacX, 4.38, vacZ);
  vacDome.castShadow = true;
  superBench.add(vacDome);

  // Glowing blue plasma containment bands wrapping the giant chamber
  for (const gy of [2.15, 3.75]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(1.77, 0.06, 10, 36), blueEnergyMat);
    band.rotation.x = Math.PI / 2;
    band.position.set(vacX, gy, vacZ);
    superBench.add(band);
  }

  // Oversized bolted CF flange viewport with glowing cyan plasma core + 8 visible hex bolts!
  const cfFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.34, 24), steelMat);
  cfFlange.rotation.x = Math.PI / 2;
  cfFlange.position.set(vacX, 3.05, vacZ + 1.65);
  superBench.add(cfFlange);

  const cfGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.38, 20), cyanCoreMat);
  cfGlass.rotation.x = Math.PI / 2;
  cfGlass.position.set(vacX, 3.05, vacZ + 1.67);
  superBench.add(cfGlass);

  for (let b = 0; b < 8; b++) {
    const a = (b / 8) * Math.PI * 2;
    const fb = new THREE.Mesh(boltGeo, boltMat);
    fb.rotation.x = Math.PI / 2;
    fb.position.set(vacX + Math.cos(a) * 0.66, 3.05 + Math.sin(a) * 0.66, vacZ + 1.84);
    superBench.add(fb);
  }

  // Thick braided vacuum pipe + glowing blue energy conduit curving off the chamber
  const benchHose1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(vacX - 1.55, 2.75, vacZ),
    new THREE.Vector3(vacX - 2.15, 2.05, vacZ + 0.9),
    new THREE.Vector3(vacX - 1.95, 0.85, vacZ + 1.8),
    new THREE.Vector3(vacX - 0.8, 0.62, vacZ + 2.2),
  ]);
  superBench.add(new THREE.Mesh(new THREE.TubeGeometry(benchHose1, 18, 0.13, 10, false), steelMat));

  const energyConduit1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(vacX + 1.45, 2.4, vacZ + 0.8),
    new THREE.Vector3(vacX + 2.0, 1.85, vacZ + 2.2),
    new THREE.Vector3(0.4, 1.66, vacZ + 3.2),
    new THREE.Vector3(1.8, 1.8, -0.4),
  ]);
  superBench.add(new THREE.Mesh(new THREE.TubeGeometry(energyConduit1, 20, 0.065, 8, false), blueEnergyMat));

  // -------------------------------------------------------------------------
  // B. 量子感測器 (Giant Cryogenic Quantum Sensor Array, North-East quadrant)
  // -------------------------------------------------------------------------
  const qX = 2.05;
  const qZ = -4.2;
  const qBase = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.62, 0.72, 24), darkAlloyMat);
  qBase.position.set(qX, 1.9, qZ);
  qBase.castShadow = true;
  superBench.add(qBase);

  // 4 vertical dark-alloy support struts + glowing blue containment rails
  for (let s = 0; s < 4; s++) {
    const a = (s / 4) * Math.PI * 2 + Math.PI / 4;
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.8, 0.18), darkAlloyMat);
    strut.position.set(qX + Math.cos(a) * 1.18, 3.55, qZ + Math.sin(a) * 1.18);
    superBench.add(strut);
  }
  const qTopCap = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.32, 0.36, 24), darkAlloyMat);
  qTopCap.position.set(qX, 5.0, qZ);
  superBench.add(qTopCap);

  // Concentric rotating quantum gimbal rings + levitating glowing core!
  const qRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.055, 12, 36), steelMat);
  qRing1.position.set(qX, 3.55, qZ);
  superBench.add(qRing1);
  const qRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.045, 10, 32), blueEnergyMat);
  qRing2.position.set(qX, 3.55, qZ);
  superBench.add(qRing2);
  const qCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 1), cyanCoreMat);
  qCore.position.set(qX, 3.55, qZ);
  superBench.add(qCore);

  // -------------------------------------------------------------------------
  // C. 全息光譜儀 (Oversized Holographic Spectrometer, South-East quadrant)
  // -------------------------------------------------------------------------
  const spX = 1.95;
  const spZ = 3.8;
  const specBody = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.75, 3.6), darkAlloyMat);
  specBody.position.set(spX, 2.42, spZ);
  specBody.castShadow = true;
  superBench.add(specBody);

  // Front control panel + glowing screen + visible buttons
  const specScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.2), liveWaveMat);
  specScreen.position.set(spX, 2.52, spZ + 1.82);
  superBench.add(specScreen);

  const specEmitterRing = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.08, 10, 28), blueEnergyMat);
  specEmitterRing.rotation.x = Math.PI / 2;
  specEmitterRing.position.set(spX, 3.34, spZ);
  superBench.add(specEmitterRing);

  // Floating translucent holographic spectrum projection hovering above the spectrometer!
  const holoSpecProj = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), liveMolMat);
  holoSpecProj.position.set(spX, 4.45, spZ);
  superBench.add(holoSpecProj);

  // -------------------------------------------------------------------------
  // D. 雷射光學平台 (High-Energy Laser Optical Bench + Multi-Segment Beamline, South-West)
  // -------------------------------------------------------------------------
  const laserEmitter = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.68, 2.15), darkAlloyMat);
  laserEmitter.position.set(-2.1, 1.88, 5.2);
  laserEmitter.castShadow = true;
  superBench.add(laserEmitter);

  const emitterGlow = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.14), cyanCoreMat);
  emitterGlow.position.set(-2.1, 1.92, 4.08);
  superBench.add(emitterGlow);

  const mirror1 = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.12, 20), steelMat);
  mirror1.position.set(-2.1, 1.92, 0.4);
  mirror1.rotation.set(Math.PI / 2, 0, Math.PI / 4);
  superBench.add(mirror1);

  const prismMat = new THREE.MeshPhysicalMaterial({
    color: '#7dd3fc',
    emissive: '#0ea5e9',
    emissiveIntensity: 1.85,
    transparent: true,
    opacity: 0.86,
    roughness: 0.04,
    clearcoat: 1.0,
  });
  const laserPrism = new THREE.Mesh(new THREE.OctahedronGeometry(0.58, 0), prismMat);
  laserPrism.position.set(0.0, 2.1, 0.4);
  superBench.add(laserPrism);

  const laserBeamMat1 = new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending });
  const laserBeamMat2 = new THREE.MeshBasicMaterial({ color: '#34f5c5', transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending });

  const beam1 = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 3.68, 10), laserBeamMat1);
  beam1.rotation.x = Math.PI / 2;
  beam1.position.set(-2.1, 1.92, 2.24);
  superBench.add(beam1);

  const beam2 = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 2.1, 10), laserBeamMat1);
  beam2.rotation.z = Math.PI / 2;
  beam2.position.set(-1.05, 1.92, 0.4);
  superBench.add(beam2);

  const beam3 = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 3.85, 10), laserBeamMat2);
  beam3.rotation.x = Math.PI / 2;
  beam3.rotation.z = -0.45;
  beam3.position.set(0.92, 2.1, 2.08);
  superBench.add(beam3);

  // Dark shielded heavy cable bundles snaking along optical bench
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.6, 1.6, 5.2),
    new THREE.Vector3(-3.3, 1.6, 3.0),
    new THREE.Vector3(-3.1, 1.6, 0.6),
    new THREE.Vector3(-3.6, 0.6, -1.2),
  ]);
  superBench.add(new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 18, 0.085, 8, false), cableMat));

  // Crisp cyan optical light illuminating the central instruments
  const prismLight = new THREE.PointLight('#38bdf8', 11.0, 26, 1.45);
  prismLight.position.set(0, 3.2, 0.4);
  superBench.add(prismLight);

  let lastCanvasTick = -1;
  let canvasPhase = 0;
  let lastHeroIdx = -1;

  return {
    liveWaveMat,
    liveMolMat,
    update(elapsed) {
      for (const pc of popCubes) {
        pc.cube.rotation.x = elapsed * 0.55 + pc.phase;
        pc.cube.rotation.y = elapsed * 0.85 + pc.phase;
        pc.cube.position.y = pc.baseY + Math.sin(elapsed * 1.7 + pc.phase) * 0.28;
        pc.ring.position.y = pc.cube.position.y;
        pc.ring.rotation.x = elapsed * 1.05 + pc.phase;
        pc.ring.rotation.y = -elapsed * 0.75 + pc.phase;
      }

      // Full-wall sweeping holographic scanline beams
      const scanT = (elapsed * 0.22) % 1;
      ptScanBeam.position.y = PT_Y + PT_H * 0.48 - scanT * PT_H * 0.96;
      const goldScanT = (elapsed * 0.14) % 1;
      ptGoldScanBeam.position.x = -PT_W * 0.48 + goldScanT * PT_W * 0.96;

      // Active Selected-Element 3D Float-Out + Live Telemetry Panel
      const activeHeroIdx = Math.floor(elapsed / 3.4) % HERO_ELEMENTS.length;
      const activeHero = HERO_ELEMENTS[activeHeroIdx];
      if (activeHeroIdx !== lastHeroIdx) {
        lastHeroIdx = activeHeroIdx;
        heroCubeMat.map = heroTextures[activeHeroIdx];
        heroCubeMat.emissiveMap = heroTextures[activeHeroIdx];
        heroCubeMat.emissive.set(activeHero.col);
        heroCubeMat.needsUpdate = true;
      }
      const targetCell = livePT.cells.find((c) => c.rIdx === activeHero.rIdx && c.cIdx === activeHero.cIdx);
      const targetX = targetCell ? THREE.MathUtils.clamp(-targetCell.u * PT_W, -18, 18) : 0;
      const targetY = targetCell ? THREE.MathUtils.clamp(PT_Y + targetCell.v * PT_H, 5.5, 13.8) : PT_Y;
      heroGroup.position.x += (targetX - heroGroup.position.x) * 0.08;
      heroGroup.position.y += (targetY + Math.sin(elapsed * 1.8) * 0.25 - heroGroup.position.y) * 0.08;
      heroGroup.position.z = PT_Z - 4.1 + Math.sin(elapsed * 1.4) * 0.35;
      heroTile.rotation.y = Math.PI + Math.sin(elapsed * 1.1) * 0.28;
      heroGoldRing.rotation.x = elapsed * 0.85;
      heroGoldRing.rotation.y = elapsed * 0.55;
      heroBlueRing.rotation.y = -elapsed * 1.1;
      heroBlueRing.rotation.z = elapsed * 0.65;

      for (const fs of floatingScreens) {
        fs.group.position.y = fs.baseY + Math.sin(elapsed * 0.9 + fs.phase) * 0.16;
      }

      qRing1.rotation.x = elapsed * 0.9;
      qRing1.rotation.y = elapsed * 0.6;
      qRing2.rotation.y = -elapsed * 1.4;
      qRing2.rotation.z = elapsed * 0.85;
      qCore.rotation.y = elapsed * 1.8;
      qCore.position.y = 3.55 + Math.sin(elapsed * 2.5) * 0.12;

      holoSpecProj.rotation.y = Math.sin(elapsed * 0.65) * 0.35;
      holoSpecProj.position.y = 4.45 + Math.sin(elapsed * 1.9) * 0.08;

      laserPrism.rotation.y = elapsed * 1.45;
      laserPrism.rotation.x = Math.sin(elapsed * 0.95) * 0.28;
      prismLight.intensity = 9.5 + Math.sin(elapsed * 3.8) * 1.8;

      const pAttr = ptPartGeo.attributes.position;
      for (let i = 0; i < ptPartCount; i++) {
        const b = ptPartBase[i];
        pAttr.setXYZ(
          i,
          b.x + Math.sin(elapsed * 0.75 + b.p) * 0.45,
          b.y + Math.cos(elapsed * 0.95 + b.p) * 0.32,
          b.z + Math.sin(elapsed * 0.55 + b.p) * 0.26
        );
      }
      pAttr.needsUpdate = true;

      const gAttr = ptGoldPartGeo.attributes.position;
      for (let i = 0; i < ptGoldPartCount; i++) {
        const b = ptGoldPartBase[i];
        gAttr.setXYZ(
          i,
          b.x + Math.cos(elapsed * 0.65 + b.p) * 0.48,
          b.y + Math.sin(elapsed * 0.85 + b.p) * 0.34,
          b.z + Math.cos(elapsed * 0.5 + b.p) * 0.24
        );
      }
      gAttr.needsUpdate = true;

      // Throttle 2D CanvasTexture redraws cleanly for silky 60 FPS
      const tick = Math.floor(elapsed * 10);
      if (tick !== lastCanvasTick) {
        lastCanvasTick = tick;
        canvasPhase = (canvasPhase + 1) % 4;
        if (canvasPhase === 0) livePT.render(elapsed, activeHeroIdx);
        else if (canvasPhase === 1) heroTelemetry.render(elapsed, activeHero);
        else if (canvasPhase === 2) liveWave.render(elapsed);
        else liveMol.render(elapsed);
      }
    },
  };
}
