/**
 * 2D 畫面彩紙粒子慶祝覆蓋層（與 3D 彩紙粒子同步爆發）
 */
export class Confetti2DOverlay {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.resize();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  burst(count = 95) {
    const colors = ['#ff595e', '#ffca3a', '#34d399', '#38bdf8', '#c084fc', '#fb923c', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const fromLeft = i % 2 === 0;
      const startX = fromLeft ? this.width * (0.15 + Math.random() * 0.25) : this.width * (0.6 + Math.random() * 0.25);
      const startY = this.height * (0.28 + Math.random() * 0.22);
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.45;
      const speed = 260 + Math.random() * 440;
      this.particles.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 80,
        size: 7 + Math.random() * 7,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 11,
        color: colors[i % colors.length],
        life: 0,
        maxLife: 2.2 + Math.random() * 1.3,
        shape: i % 3 === 0 ? 'circle' : 'rect',
      });
    }
  }

  update(dt) {
    if (this.particles.length === 0) return;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += 680 * dt;
      p.vx *= 0.985;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.rotSpeed * dt;

      const alpha = Math.min(1, (1 - p.life / p.maxLife) * 1.6);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
      }
      ctx.restore();
    }

    if (this.particles.length === 0) {
      ctx.clearRect(0, 0, this.width, this.height);
    }
  }
}
