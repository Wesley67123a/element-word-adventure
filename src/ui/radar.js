import { GATE_POS, WORLD_RADIUS } from '../three/worldBuilder.js';
import { getElementInfo } from '../game/elements.js';

/**
 * 即時旋轉迷你雷達：以玩家面朝方向為上方，顯示魔法密碼大門與各元素卡片相對位置
 */
export class MiniRadar {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.size = 116;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = this.size * dpr;
    canvas.height = this.size * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  render({ playerPos, playerYaw, cards, gateUnlocked, hintedSymbol, elapsed }) {
    const ctx = this.ctx;
    const s = this.size;
    const cx = s / 2;
    const cy = s / 2;
    const radius = s / 2 - 5;
    const mapRange = WORLD_RADIUS * 1.05;

    ctx.clearRect(0, 0, s, s);

    // Translucent deep forest-sky radar backdrop
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    const bg = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius);
    bg.addColorStop(0, 'rgba(18, 46, 56, 0.78)');
    bg.addColorStop(1, 'rgba(10, 26, 38, 0.88)');
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = gateUnlocked ? '#34f5c5' : 'rgba(253, 224, 71, 0.8)';
    ctx.stroke();
    ctx.clip();

    // Concentric range rings
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1;
    for (const frac of [0.38, 0.72]) {
      ctx.beginPath();
      ctx.arc(cx, cy, radius * frac, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Player field-of-view cone pointing UP
    const fovGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, radius * 0.85);
    fovGrad.addColorStop(0, 'rgba(186, 230, 253, 0.34)');
    fovGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
    ctx.fillStyle = fovGrad;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius * 0.85, -Math.PI / 2 - 0.52, -Math.PI / 2 + 0.52);
    ctx.closePath();
    ctx.fill();

    // Helper: transform world (wx, wz) relative to player facing direction (playerYaw = 0 faces -Z)
    const cosY = Math.cos(playerYaw);
    const sinY = Math.sin(playerYaw);
    const toRadar = (wx, wz) => {
      const dx = wx - playerPos.x;
      const dz = wz - playerPos.z;
      // Rotate into camera-local frame where forward (-Z) is up (-Y on canvas)
      const rx = dx * cosY - dz * sinY;
      const rz = dx * sinY + dz * cosY;
      const scale = (radius - 7) / mapRange;
      let px = rx * scale;
      let py = rz * scale;
      const dist = Math.hypot(px, py);
      if (dist > radius - 8) {
        px = (px / dist) * (radius - 8);
        py = (py / dist) * (radius - 8);
      }
      return { x: cx + px, y: cy + py };
    };

    // Draw Magic Gate marker (Arch icon)
    const gatePt = toRadar(GATE_POS.x, GATE_POS.z);
    ctx.fillStyle = gateUnlocked ? '#34f5c5' : '#fbbf24';
    ctx.shadowColor = gateUnlocked ? '#34f5c5' : '#fbbf24';
    ctx.shadowBlur = gateUnlocked ? 10 : 6;
    ctx.beginPath();
    ctx.roundRect(gatePt.x - 6, gatePt.y - 5, 12, 10, 4);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Draw remaining uncollected element card blips
    for (const c of cards) {
      if (c.collected) continue;
      const pt = toRadar(c.x, c.z);
      const info = getElementInfo(c.symbol);
      const isHinted = hintedSymbol && c.symbol === hintedSymbol;

      if (isHinted) {
        const pulseR = 6 + Math.sin(elapsed * 7) * 3;
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.9)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pulseR, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = isHinted ? '#fde047' : info?.accent || '#ffffff';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, isHinted ? 4.6 : 3.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center player chevron
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 6);
    ctx.lineTo(cx + 4.5, cy + 4.5);
    ctx.lineTo(cx, cy + 2);
    ctx.lineTo(cx - 4.5, cy + 4.5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
}
