import { GATE_POS, WORLD_RADIUS, WORLD_LANDMARKS } from '../three/worldBuilder.js';
import { getElementInfo } from '../game/elements.js';

/**
 * 未來太空站全息圓形雷達介面（深藍透明全息底盤 + 動態高亮度青藍掃描扇面與掃描線 + 360° 刻度 + 清晰元素光點與符號）
 */
export class MiniRadar {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.size = 148;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = this.size * dpr;
    canvas.height = this.size * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  render({ playerPos, playerYaw, cards, gateUnlocked, hintedSymbol, elapsed }) {
    const ctx = this.ctx;
    const s = this.size;
    const cx = s / 2;
    const cy = s / 2;
    const radius = s / 2 - 4;
    const mapRange = WORLD_RADIUS * 1.02;
    const scale = (radius - 12) / mapRange;

    ctx.clearRect(0, 0, s, s);

    // 1. Translucent holographic space-station circular backdrop
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    const bg = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius);
    bg.addColorStop(0, 'rgba(10, 42, 74, 0.78)');
    bg.addColorStop(0.62, 'rgba(6, 22, 46, 0.88)');
    bg.addColorStop(1, 'rgba(3, 10, 24, 0.95)');
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.clip();

    // 2. Crisp concentric cyan holographic range rings & crosshairs
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
    ctx.lineWidth = 0.95;
    for (const frac of [0.28, 0.56, 0.84]) {
      ctx.beginPath();
      ctx.arc(cx, cy, radius * frac, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
    ctx.beginPath();
    ctx.moveTo(cx - radius, cy);
    ctx.lineTo(cx + radius, cy);
    ctx.moveTo(cx, cy - radius);
    ctx.lineTo(cx, cy + radius);
    ctx.stroke();

    // 3. Precision 36-tick rotating holographic compass bezel
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2 - playerYaw;
      const isMajor = i % 9 === 0;
      const rOuter = radius - 2;
      const rInner = radius - (isMajor ? 9 : 5);
      ctx.strokeStyle = isMajor ? 'rgba(125, 211, 252, 0.95)' : 'rgba(56, 189, 248, 0.42)';
      ctx.lineWidth = isMajor ? 1.5 : 0.9;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rInner, cy + Math.sin(a) * rInner);
      ctx.lineTo(cx + Math.cos(a) * rOuter, cy + Math.sin(a) * rOuter);
      ctx.stroke();
    }

    // 4. Dynamic rotating holographic radar sweep sector + crisp glowing leading scanline
    const sweepAngle = (elapsed * 1.65) % (Math.PI * 2);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(sweepAngle);
    for (let step = 0; step < 14; step++) {
      const a0 = -step * 0.065;
      const a1 = -(step + 1) * 0.065;
      const alpha = (1 - step / 14) * 0.26;
      ctx.fillStyle = gateUnlocked
        ? `rgba(52, 245, 197, ${alpha})`
        : `rgba(56, 189, 248, ${alpha})`;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius - 3, a1, a0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.shadowColor = gateUnlocked ? '#34f5c5' : '#38bdf8';
    ctx.shadowBlur = 8;
    ctx.strokeStyle = gateUnlocked ? '#6ee7b7' : '#bae6fd';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(radius - 3, 0);
    ctx.stroke();
    ctx.restore();

    // 5. Player forward FOV cone (pointing UP)
    const fovGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, radius * 0.84);
    fovGrad.addColorStop(0, 'rgba(186, 230, 253, 0.3)');
    fovGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = fovGrad;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius * 0.84, -Math.PI / 2 - 0.5, -Math.PI / 2 + 0.5);
    ctx.closePath();
    ctx.fill();

    // Helper: transform world (wx, wz) relative to player facing direction
    const cosY = Math.cos(playerYaw);
    const sinY = Math.sin(playerYaw);
    const toRadar = (wx, wz) => {
      const dx = wx - playerPos.x;
      const dz = wz - playerPos.z;
      const rx = dx * cosY - dz * sinY;
      const rz = dx * sinY + dz * cosY;
      let px = rx * scale;
      let py = rz * scale;
      const dist = Math.hypot(px, py);
      if (dist > radius - 11) {
        px = (px / dist) * (radius - 11);
        py = (py / dist) * (radius - 11);
      }
      return { x: cx + px, y: cy + py };
    };

    // 6. Architectural Landmarks
    for (const lm of WORLD_LANDMARKS) {
      if (lm.id === 'gate') continue;
      const pt = toRadar(lm.x, lm.z);
      ctx.save();
      ctx.globalAlpha = 0.36;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1;
      if (lm.shape === 'rect') {
        const half = Math.max(2.4, lm.radius * scale * 0.78);
        ctx.strokeRect(pt.x - half, pt.y - half, half * 2, half * 2);
      } else {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, Math.max(2.4, lm.radius * scale), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 7. Airlock Gate beacon (glowing cyan/mint diamond)
    const gatePt = toRadar(GATE_POS.x, GATE_POS.z);
    ctx.save();
    ctx.shadowColor = gateUnlocked ? '#34f5c5' : '#38bdf8';
    ctx.shadowBlur = 12;
    ctx.fillStyle = gateUnlocked ? '#34f5c5' : '#7dd3fc';
    ctx.beginPath();
    ctx.moveTo(gatePt.x, gatePt.y - 6.5);
    ctx.lineTo(gatePt.x + 6.5, gatePt.y);
    ctx.lineTo(gatePt.x, gatePt.y + 6.5);
    ctx.lineTo(gatePt.x - 6.5, gatePt.y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 8. Luminous holographic element blips with pulsing rings & crisp symbol tags
    for (const c of cards) {
      if (c.collected) continue;
      const pt = toRadar(c.x, c.z);
      const info = getElementInfo(c.symbol);
      const isHinted = hintedSymbol && c.symbol === hintedSymbol;

      if (isHinted) {
        const pulseR = 6.5 + Math.sin(elapsed * 7) * 3.0;
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.95)';
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pulseR, 0, Math.PI * 2);
        ctx.stroke();
      }

      const halo = ctx.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, isHinted ? 10 : 7.5);
      halo.addColorStop(0, isHinted ? 'rgba(253, 224, 71, 0.95)' : 'rgba(56, 189, 248, 0.9)');
      halo.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, isHinted ? 10 : 7.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isHinted ? '#fef08a' : info?.accent || '#e0f2fe';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, isHinted ? 3.5 : 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // 9. Center player holographic directional chevron
    ctx.save();
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 7.5);
    ctx.lineTo(cx + 5.2, cy + 5.2);
    ctx.lineTo(cx, cy + 2.4);
    ctx.lineTo(cx - 5.2, cy + 5.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 10. Subtle glass holo glare & digital heading readout
    const glare = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius * 0.3, cy + radius * 0.1);
    glare.addColorStop(0, 'rgba(186, 230, 253, 0.22)');
    glare.addColorStop(0.45, 'rgba(56, 189, 248, 0.05)');
    glare.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glare;
    ctx.beginPath();
    ctx.ellipse(cx - radius * 0.22, cy - radius * 0.38, radius * 0.72, radius * 0.42, -0.35, 0, Math.PI * 2);
    ctx.fill();

    const headingDeg = (((-playerYaw * 180) / Math.PI) % 360 + 360) % 360;
    ctx.fillStyle = 'rgba(186, 230, 253, 0.9)';
    ctx.font = '700 8.5px "Orbitron", "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`HOLO ${String(Math.round(headingDeg)).padStart(3, '0')}°`, cx, s - 13);

    ctx.restore();

    // Outer glowing holographic cyan/mint bezel ring
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = gateUnlocked ? '#34f5c5' : '#38bdf8';
    ctx.stroke();
    ctx.restore();
  }
}
