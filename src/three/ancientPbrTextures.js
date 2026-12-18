import * as THREE from 'three';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeNoise2D(seed, gridSize = 64) {
  const r = mulberry32(seed);
  const grid = new Float32Array(gridSize * gridSize);
  for (let i = 0; i < grid.length; i++) grid[i] = r();
  const sample = (x, y) => {
    const xi = ((Math.floor(x) % gridSize) + gridSize) % gridSize;
    const yi = ((Math.floor(y) % gridSize) + gridSize) % gridSize;
    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    const x1 = (xi + 1) % gridSize;
    const y1 = (yi + 1) % gridSize;
    const a = grid[yi * gridSize + xi];
    const b = grid[yi * gridSize + x1];
    const c = grid[y1 * gridSize + xi];
    const d = grid[y1 * gridSize + x1];
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
  };
  return (x, y, octaves = 4) => {
    let val = 0;
    let amp = 0.5;
    let freq = 1;
    let norm = 0;
    for (let o = 0; o < octaves; o++) {
      val += sample(x * freq, y * freq) * amp;
      norm += amp;
      freq *= 2.0;
      amp *= 0.5;
    }
    return val / norm;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext('2d') };
}

function finalizeTexture(canvas, repeatX = 1, repeatY = 1, isColor = true, maxAniso = 8) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function heightFieldToNormalCanvas(height, W, H, strength = 5.5) {
  const { c, ctx } = makeCanvas(W, H);
  const img = ctx.createImageData(W, H);
  const d = img.data;
  const at = (x, y) => height[((y + H) % H) * W + ((x + W) % W)];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const tl = at(x - 1, y - 1);
      const t = at(x, y - 1);
      const tr = at(x + 1, y - 1);
      const l = at(x - 1, y);
      const r = at(x + 1, y);
      const bl = at(x - 1, y + 1);
      const b = at(x, y + 1);
      const br = at(x + 1, y + 1);
      const dx = (tr + 2 * r + br) - (tl + 2 * l + bl);
      const dy = (bl + 2 * b + br) - (tl + 2 * t + tr);
      let nx = -dx * strength;
      let ny = -dy * strength;
      let nz = 1.0;
      const len = Math.hypot(nx, ny, nz);
      nx /= len;
      ny /= len;
      nz /= len;
      const idx = (y * W + x) * 4;
      d[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      d[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      d[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function createAncientBluestoneTextures(maxAniso) {
  const W = 768;
  const H = 768;
  const alb = makeCanvas(W, H);
  const rgh = makeCanvas(W, H);
  const height = new Float32Array(W * H);

  const albImg = alb.ctx.createImageData(W, H);
  const rghImg = rgh.ctx.createImageData(W, H);

  const nMacro = makeNoise2D(1011, 64);
  const nGrain = makeNoise2D(2022, 64);
  const nCrack = makeNoise2D(3033, 64);
  const nMoss = makeNoise2D(4044, 64);

  const cols = 12;
  const rows = 16;
  const stoneRng = mulberry32(55123);
  const slabTone = new Float32Array(cols * rows);
  const slabTilt = new Float32Array(cols * rows);
  const slabWarm = new Float32Array(cols * rows);
  for (let i = 0; i < cols * rows; i++) {
    slabTone[i] = 0.78 + stoneRng() * 0.42;
    slabTilt[i] = (stoneRng() - 0.5) * 0.14;
    slabWarm[i] = (stoneRng() - 0.5) * 14.0;
  }

  for (let y = 0; y < H; y++) {
    const v = y / H;
    const rowF = v * rows;
    const row = Math.floor(rowF) % rows;
    const rowLocal = rowF - Math.floor(rowF);
    const stagger = (row % 2) * 0.48 + (row % 3) * 0.08;

    for (let x = 0; x < W; x++) {
      const u = x / W;
      const colF = (u * cols + stagger) % cols;
      const col = Math.floor(colF);
      const colLocal = colF - Math.floor(colF);

      const cellIdx = row * cols + col;
      const tone = slabTone[cellIdx];
      const tilt = slabTilt[cellIdx];
      const warm = slabWarm[cellIdx];

      const edgeWarpX = (nMacro(u * 14, v * 14, 3) - 0.5) * 0.085;
      const edgeWarpY = (nMacro(u * 14 + 7.3, v * 14 + 2.1, 3) - 0.5) * 0.075;
      const dxEdge = Math.min(colLocal, 1.0 - colLocal) + edgeWarpX;
      const dyEdge = Math.min(rowLocal, 1.0 - rowLocal) + edgeWarpY;
      const edgeDist = Math.min(dxEdge, dyEdge);
      const jointMask = THREE.MathUtils.smoothstep(edgeDist, 0.016, 0.085);

      const macro = nMacro(u * 12, v * 12, 4);
      const grain = nGrain(u * 52, v * 52, 4);
      const crackField = Math.abs(nCrack(u * 20, v * 20, 4) - 0.5);
      const crack = crackField < 0.022 ? (1.0 - crackField / 0.022) * 0.45 : 0.0;

      // Central cart ruts + worn pedestrian walkway down the grand avenue
      const rutL = Math.exp(-Math.pow((u - 0.37) / 0.032, 2));
      const rutR = Math.exp(-Math.pow((u - 0.63) / 0.032, 2));
      const pedWear = Math.exp(-Math.pow((u - 0.50) / 0.14, 2)) * 0.55;
      const rutDepth = Math.max(rutL, rutR);
      const totalWear = THREE.MathUtils.clamp(rutDepth * 0.92 + pedWear * 0.55, 0, 1);

      let hVal = (0.68 + tilt + (macro - 0.5) * 0.18 + (grain - 0.5) * 0.12 - crack * 0.25) * jointMask;
      hVal -= rutDepth * 0.15;
      height[y * W + x] = THREE.MathUtils.clamp(hVal, 0.0, 1.0);

      const sideEdge = Math.abs(u - 0.5) * 2.0;
      const mossNoise = nMoss(u * 18, v * 18, 3);
      const mossAmt = THREE.MathUtils.clamp((1.0 - jointMask) * (0.45 + sideEdge * 0.55) * mossNoise * 1.4, 0, 1);

      let baseR = (66 + warm * 0.55 + (macro - 0.5) * 26 + (grain - 0.5) * 18) * tone;
      let baseG = (70 + warm * 0.35 + (macro - 0.5) * 24 + (grain - 0.5) * 18) * tone;
      let baseB = (78 - warm * 0.25 + (macro - 0.5) * 24 + (grain - 0.5) * 18) * tone;

      baseR = THREE.MathUtils.lerp(baseR, baseR * 0.88 + 10, totalWear * 0.55);
      baseG = THREE.MathUtils.lerp(baseG, baseG * 0.88 + 8, totalWear * 0.55);
      baseB = THREE.MathUtils.lerp(baseB, baseB * 0.88 + 6, totalWear * 0.55);

      const dirtR = 34 + grain * 14;
      const dirtG = 33 + grain * 12;
      const dirtB = 29 + grain * 10;
      let rC = THREE.MathUtils.lerp(dirtR, baseR, jointMask) * (1.0 - crack * 0.45);
      let gC = THREE.MathUtils.lerp(dirtG, baseG, jointMask) * (1.0 - crack * 0.45);
      let bC = THREE.MathUtils.lerp(dirtB, baseB, jointMask) * (1.0 - crack * 0.45);

      rC = THREE.MathUtils.lerp(rC, 54, mossAmt * 0.65);
      gC = THREE.MathUtils.lerp(gC, 66, mossAmt * 0.72);
      bC = THREE.MathUtils.lerp(bC, 36, mossAmt * 0.65);

      const idx = (y * W + x) * 4;
      albImg.data[idx] = THREE.MathUtils.clamp(rC, 10, 210);
      albImg.data[idx + 1] = THREE.MathUtils.clamp(gC, 10, 210);
      albImg.data[idx + 2] = THREE.MathUtils.clamp(bC, 12, 215);
      albImg.data[idx + 3] = 255;

      let rough = THREE.MathUtils.lerp(0.96, 0.78 + (grain - 0.5) * 0.16, jointMask);
      rough = THREE.MathUtils.lerp(rough, 0.34, totalWear * jointMask * 0.78);
      const rByte = Math.round(THREE.MathUtils.clamp(rough, 0.22, 0.98) * 255);
      rghImg.data[idx] = rghImg.data[idx + 1] = rghImg.data[idx + 2] = rByte;
      rghImg.data[idx + 3] = 255;
    }
  }

  alb.ctx.putImageData(albImg, 0, 0);
  rgh.ctx.putImageData(rghImg, 0, 0);
  const normCanvas = heightFieldToNormalCanvas(height, W, H, 6.4);

  return {
    map: finalizeTexture(alb.c, 1, 7.5, true, maxAniso),
    normalMap: finalizeTexture(normCanvas, 1, 7.5, false, maxAniso),
    roughnessMap: finalizeTexture(rgh.c, 1, 7.5, false, maxAniso),
  };
}

function createStonePlasterTextures(seed, plasterTint, maxAniso) {
  const W = 512;
  const H = 512;
  const alb = makeCanvas(W, H);
  const rgh = makeCanvas(W, H);
  const height = new Float32Array(W * H);

  const albImg = alb.ctx.createImageData(W, H);
  const rghImg = rgh.ctx.createImageData(W, H);

  const nStone = makeNoise2D(seed, 64);
  const nPeel = makeNoise2D(seed + 19, 64);
  const nGrain = makeNoise2D(seed + 41, 64);
  const nStain = makeNoise2D(seed + 73, 64);

  const pCol = new THREE.Color(plasterTint);
  const pR = pCol.r * 255;
  const pG = pCol.g * 255;
  const pB = pCol.b * 255;

  const rows = 14;
  const cols = 8;
  for (let y = 0; y < H; y++) {
    const v = y / H;
    const rF = v * rows;
    const rI = Math.floor(rF);
    const rL = rF - rI;
    const stag = (rI % 2) * 0.5;

    for (let x = 0; x < W; x++) {
      const u = x / W;
      const cF = (u * cols + stag) % cols;
      const cL = cF - Math.floor(cF);

      const grain = nGrain(u * 48, v * 48, 4);
      const stoneVar = nStone(u * 10, v * 10, 3);
      const peelNoise = nPeel(u * 6, v * 6, 4);
      const streak = nStain(u * 26, v * 3.5, 3);

      const masonryEdge = Math.min(Math.min(cL, 1 - cL), Math.min(rL, 1 - rL));
      const stoneMask = THREE.MathUtils.smoothstep(masonryEdge, 0.03, 0.11);

      const peelThreshold = v > 0.62 ? 0.0 : 0.46 + (0.62 - v) * 0.25;
      const hasPlaster = THREE.MathUtils.smoothstep(peelNoise, peelThreshold - 0.05, peelThreshold + 0.05);

      const stoneH = (0.42 + stoneVar * 0.26 + (grain - 0.5) * 0.14) * stoneMask;
      const plasterH = 0.78 + (grain - 0.5) * 0.1 + (stoneVar - 0.5) * 0.08;
      height[y * W + x] = THREE.MathUtils.clamp(THREE.MathUtils.lerp(stoneH, plasterH, hasPlaster), 0, 1);

      const sR = (76 + (stoneVar - 0.5) * 34 + (grain - 0.5) * 24) * (0.42 + 0.58 * stoneMask);
      const sG = (72 + (stoneVar - 0.5) * 30 + (grain - 0.5) * 22) * (0.42 + 0.58 * stoneMask);
      const sB = (68 + (stoneVar - 0.5) * 26 + (grain - 0.5) * 20) * (0.42 + 0.58 * stoneMask);

      const rainDark = 1.0 - Math.max(0, streak - 0.45) * 0.42;
      const dampBot = 1.0 - THREE.MathUtils.smoothstep(v, 0.65, 1.0) * 0.34;
      const wR = (pR + (grain - 0.5) * 26) * rainDark * dampBot;
      const wG = (pG + (grain - 0.5) * 24) * rainDark * dampBot;
      const wB = (pB + (grain - 0.5) * 22) * rainDark * dampBot;

      let rC = THREE.MathUtils.lerp(sR, wR, hasPlaster);
      let gC = THREE.MathUtils.lerp(sG, wG, hasPlaster);
      let bC = THREE.MathUtils.lerp(sB, wB, hasPlaster);

      const moss = THREE.MathUtils.smoothstep(v, 0.7, 0.98) * (1.0 - stoneMask * 0.6) * stoneVar;
      rC = THREE.MathUtils.lerp(rC, 42, moss * 0.65);
      gC = THREE.MathUtils.lerp(gC, 56, moss * 0.72);
      bC = THREE.MathUtils.lerp(bC, 30, moss * 0.65);

      const idx = (y * W + x) * 4;
      albImg.data[idx] = THREE.MathUtils.clamp(rC, 12, 225);
      albImg.data[idx + 1] = THREE.MathUtils.clamp(gC, 12, 220);
      albImg.data[idx + 2] = THREE.MathUtils.clamp(bC, 12, 215);
      albImg.data[idx + 3] = 255;

      const rough = THREE.MathUtils.clamp(0.84 + (grain - 0.5) * 0.14 + (1.0 - hasPlaster) * 0.06, 0.72, 0.98);
      const rB = Math.round(rough * 255);
      rghImg.data[idx] = rghImg.data[idx + 1] = rghImg.data[idx + 2] = rB;
      rghImg.data[idx + 3] = 255;
    }
  }

  alb.ctx.putImageData(albImg, 0, 0);
  rgh.ctx.putImageData(rghImg, 0, 0);
  const normCanvas = heightFieldToNormalCanvas(height, W, H, 5.2);

  return {
    map: finalizeTexture(alb.c, 1, 1, true, maxAniso),
    normalMap: finalizeTexture(normCanvas, 1, 1, false, maxAniso),
    roughnessMap: finalizeTexture(rgh.c, 1, 1, false, maxAniso),
  };
}

function createWeatheredTimberTextures(seed, maxAniso) {
  const W = 512;
  const H = 512;
  const alb = makeCanvas(W, H);
  const rgh = makeCanvas(W, H);
  const height = new Float32Array(W * H);

  const albImg = alb.ctx.createImageData(W, H);
  const rghImg = rgh.ctx.createImageData(W, H);

  const nFiber = makeNoise2D(seed, 64);
  const nSplit = makeNoise2D(seed + 31, 64);
  const nMoss = makeNoise2D(seed + 67, 64);

  const planks = 12;
  const pRng = mulberry32(seed + 99);
  const plankShade = new Float32Array(planks);
  for (let i = 0; i < planks; i++) plankShade[i] = 0.76 + pRng() * 0.44;

  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const pF = u * planks;
      const pI = Math.floor(pF) % planks;
      const pL = pF - Math.floor(pF);
      const seam = THREE.MathUtils.smoothstep(Math.min(pL, 1.0 - pL), 0.015, 0.065);

      const fiber = nFiber(u * 48, v * 5.5, 4);
      const fine = nFiber(u * 120, v * 14, 3);
      const splitVal = Math.abs(nSplit(u * 34, v * 4.0, 3) - 0.5);
      const drySplit = splitVal < 0.018 ? 1.0 - splitVal / 0.018 : 0.0;

      height[y * W + x] = THREE.MathUtils.clamp(
        (0.62 + (fiber - 0.5) * 0.28 + (fine - 0.5) * 0.14 - drySplit * 0.42) * seam,
        0,
        1
      );

      const shade = plankShade[pI];
      const waterStain = 1.0 - THREE.MathUtils.smoothstep(v, 0.68, 1.0) * 0.38;
      let rC = (64 + (fiber - 0.5) * 28 + (fine - 0.5) * 14) * shade * waterStain * (0.35 + 0.65 * seam) * (1.0 - drySplit * 0.55);
      let gC = (49 + (fiber - 0.5) * 22 + (fine - 0.5) * 12) * shade * waterStain * (0.35 + 0.65 * seam) * (1.0 - drySplit * 0.55);
      let bC = (38 + (fiber - 0.5) * 18 + (fine - 0.5) * 10) * shade * waterStain * (0.35 + 0.65 * seam) * (1.0 - drySplit * 0.55);

      const moss = THREE.MathUtils.smoothstep(v, 0.78, 1.0) * nMoss(u * 14, v * 14, 3);
      rC = THREE.MathUtils.lerp(rC, 38, moss * 0.55);
      gC = THREE.MathUtils.lerp(gC, 50, moss * 0.62);
      bC = THREE.MathUtils.lerp(bC, 28, moss * 0.55);

      const idx = (y * W + x) * 4;
      albImg.data[idx] = THREE.MathUtils.clamp(rC, 8, 160);
      albImg.data[idx + 1] = THREE.MathUtils.clamp(gC, 8, 145);
      albImg.data[idx + 2] = THREE.MathUtils.clamp(bC, 8, 130);
      albImg.data[idx + 3] = 255;

      const rough = THREE.MathUtils.clamp(0.86 + (fine - 0.5) * 0.12 + drySplit * 0.1, 0.78, 0.98);
      const rB = Math.round(rough * 255);
      rghImg.data[idx] = rghImg.data[idx + 1] = rghImg.data[idx + 2] = rB;
      rghImg.data[idx + 3] = 255;
    }
  }

  alb.ctx.putImageData(albImg, 0, 0);
  rgh.ctx.putImageData(rghImg, 0, 0);
  const normCanvas = heightFieldToNormalCanvas(height, W, H, 4.8);

  return {
    map: finalizeTexture(alb.c, 1, 1, true, maxAniso),
    normalMap: finalizeTexture(normCanvas, 1, 1, false, maxAniso),
    roughnessMap: finalizeTexture(rgh.c, 1, 1, false, maxAniso),
  };
}

function createAgedClayRoofTextures(maxAniso) {
  const W = 512;
  const H = 512;
  const alb = makeCanvas(W, H);
  const rgh = makeCanvas(W, H);
  const height = new Float32Array(W * H);

  const albImg = alb.ctx.createImageData(W, H);
  const rghImg = rgh.ctx.createImageData(W, H);

  const nDust = makeNoise2D(7101, 64);
  const nSpot = makeNoise2D(7202, 64);

  const cols = 16;
  const rows = 14;
  for (let y = 0; y < H; y++) {
    const v = y / H;
    const rF = v * rows;
    const rL = rF - Math.floor(rF);
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const cF = u * cols;
      const cL = cF - Math.floor(cF);

      const wave = 0.5 + 0.5 * Math.cos(cL * Math.PI * 2.0);
      const overlap = THREE.MathUtils.smoothstep(rL, 0.0, 0.14);
      const dust = nDust(u * 12, v * 12, 4);
      const spot = nSpot(u * 28, v * 28, 3);

      height[y * W + x] = THREE.MathUtils.clamp((0.28 + wave * 0.54 + (dust - 0.5) * 0.1) * (0.45 + 0.55 * overlap), 0, 1);

      const tileVar = 0.82 + nDust(Math.floor(cF) * 0.7, Math.floor(rF) * 0.7, 2) * 0.36;
      let rC = (46 + dust * 22) * tileVar * (0.45 + 0.55 * overlap);
      let gC = (50 + dust * 22) * tileVar * (0.45 + 0.55 * overlap);
      let bC = (58 + dust * 20) * tileVar * (0.45 + 0.55 * overlap);

      if (spot > 0.78) {
        const bAmt = THREE.MathUtils.clamp((spot - 0.78) / 0.14, 0, 1) * 0.55;
        rC = THREE.MathUtils.lerp(rC, 148, bAmt);
        gC = THREE.MathUtils.lerp(gC, 146, bAmt);
        bC = THREE.MathUtils.lerp(bC, 136, bAmt);
      }

      const idx = (y * W + x) * 4;
      albImg.data[idx] = THREE.MathUtils.clamp(rC, 10, 195);
      albImg.data[idx + 1] = THREE.MathUtils.clamp(gC, 10, 195);
      albImg.data[idx + 2] = THREE.MathUtils.clamp(bC, 12, 200);
      albImg.data[idx + 3] = 255;

      const rough = THREE.MathUtils.clamp(0.72 + dust * 0.22, 0.58, 0.96);
      const rB = Math.round(rough * 255);
      rghImg.data[idx] = rghImg.data[idx + 1] = rghImg.data[idx + 2] = rB;
      rghImg.data[idx + 3] = 255;
    }
  }

  alb.ctx.putImageData(albImg, 0, 0);
  rgh.ctx.putImageData(rghImg, 0, 0);
  const normCanvas = heightFieldToNormalCanvas(height, W, H, 5.5);

  return {
    map: finalizeTexture(alb.c, 2.5, 2.0, true, maxAniso),
    normalMap: finalizeTexture(normCanvas, 2.5, 2.0, false, maxAniso),
    roughnessMap: finalizeTexture(rgh.c, 2.5, 2.0, false, maxAniso),
  };
}

function createAncientWindowTexture(lit) {
  const { c, ctx } = makeCanvas(128, 128);
  if (lit) {
    const g = ctx.createRadialGradient(64, 72, 10, 64, 64, 80);
    g.addColorStop(0, '#f7b25c');
    g.addColorStop(1, '#7a4218');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  } else {
    ctx.fillStyle = '#14151a';
    ctx.fillRect(0, 0, 128, 128);
  }
  ctx.strokeStyle = '#2d2118';
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, 116, 116);
  ctx.lineWidth = 6;
  for (const pos of [36, 64, 92]) {
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, 128);
    ctx.stroke();
  }
  for (const pos of [44, 84]) {
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(128, pos);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createAncientCityPbrPack(maxAniso = 8) {
  return {
    bluestone: createAncientBluestoneTextures(maxAniso),
    stoneWallA: createStonePlasterTextures(1101, '#9c9282', maxAniso),
    stoneWallB: createStonePlasterTextures(1202, '#868077', maxAniso),
    stoneWallC: createStonePlasterTextures(1303, '#a6967f', maxAniso),
    timberA: createWeatheredTimberTextures(2101, maxAniso),
    timberB: createWeatheredTimberTextures(2202, maxAniso),
    roof: createAgedClayRoofTextures(maxAniso),
    winDark: createAncientWindowTexture(false),
    winWarm: createAncientWindowTexture(true),
  };
}

const DUSK_SKY_VERT = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const DUSK_SKY_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uSunDir;
  varying vec3 vWorldDir;

  float hash(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.5);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.02 + vec2(3.1, 7.4);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    float h = clamp(dir.y, -0.15, 1.0);
    float hp = max(h, 0.0);

    vec3 colHorizon = vec3(0.76, 0.44, 0.27);
    vec3 colMid     = vec3(0.32, 0.30, 0.39);
    vec3 colUpper   = vec3(0.14, 0.18, 0.29);
    vec3 colZenith  = vec3(0.055, 0.075, 0.145);

    vec3 sky = mix(colHorizon, colMid, smoothstep(0.0, 0.16, hp));
    sky = mix(sky, colUpper, smoothstep(0.14, 0.44, hp));
    sky = mix(sky, colZenith, smoothstep(0.40, 0.88, hp));

    float sunAmt = max(dot(dir, uSunDir), 0.0);
    sky += vec3(0.95, 0.52, 0.22) * pow(sunAmt, 4.5) * 0.62 * smoothstep(-0.05, 0.35, h);
    sky += vec3(1.35, 0.82, 0.44) * pow(sunAmt, 36.0) * 0.72 * smoothstep(-0.02, 0.18, h);

    if (h > 0.005) {
      vec2 cuv = dir.xz / (hp + 0.22) * 0.85 + vec2(uTime * 0.002, -uTime * 0.0015);
      float c = fbm(cuv * 1.9);
      float mask = smoothstep(0.44, 0.76, c) * smoothstep(0.01, 0.18, hp) * smoothstep(0.78, 0.22, hp);
      vec3 cCol = mix(vec3(0.15, 0.17, 0.24), vec3(0.86, 0.52, 0.32), pow(sunAmt, 2.2));
      sky = mix(sky, cCol, mask * 0.38);
    }

    if (h < 0.0) {
      sky = mix(vec3(0.06, 0.06, 0.08), sky, smoothstep(-0.15, 0.0, h));
    }

    gl_FragColor = vec4(sky, 1.0);
  }
`;

export function createTwilightDuskSkyDome(sunDir) {
  const uniforms = {
    uTime: { value: 0 },
    uSunDir: { value: sunDir.clone().normalize() },
  };
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(320, 48, 32),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: DUSK_SKY_VERT,
      fragmentShader: DUSK_SKY_FRAG,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    })
  );
  return { mesh, uniforms };
}

export function createTwilightDuskEnvMap(renderer, sunDir) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const iblScene = new THREE.Scene();
  const iblSky = new THREE.Mesh(
    new THREE.SphereGeometry(50, 32, 20),
    new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uSunDir: { value: sunDir.clone().normalize() } },
      vertexShader: DUSK_SKY_VERT,
      fragmentShader: DUSK_SKY_FRAG,
      side: THREE.BackSide,
      depthWrite: false,
    })
  );
  iblScene.add(iblSky);
  const envRT = pmrem.fromScene(iblScene, 0.03, 0.1, 100);
  pmrem.dispose();
  iblSky.geometry.dispose();
  iblSky.material.dispose();
  return envRT.texture;
}
