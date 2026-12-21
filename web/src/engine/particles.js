/**
 * Deep-sky parallax starfield, shooting stars, burst particles, shockwave rings,
 * and floating combat/learning popups.
 */

export class SkyBackdrop {
  constructor() {
    this.stars = [];
    this.shootingStars = [];
    this.width = 0;
    this.height = 0;
    this.nextShootTimer = 2.5;
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
    const count = Math.min(220, Math.max(110, Math.floor((width * height) / 4200)));
    const palette = ['#F4F7FC', '#CBE4FF', '#FFEBC4', '#FFD6B5', '#D9ECFF'];

    this.stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() < 0.14 ? 1.5 + Math.random() * 0.9 : 0.6 + Math.random() * 0.85,
      depth: 0.2 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2,
      speed: 0.9 + Math.random() * 2.2,
      color: palette[Math.floor(Math.random() * palette.length)],
      baseAlpha: 0.25 + Math.random() * 0.62,
    }));
  }

  update(dt, playerVx = 0, playerVy = 0) {
    const w = this.width || 1;
    const h = this.height || 1;

    for (const s of this.stars) {
      s.phase += dt * s.speed;
      // Subtle parallax drift tied to comet flight
      s.x -= playerVx * dt * 0.03 * s.depth;
      s.y -= playerVy * dt * 0.03 * s.depth;
      if (s.x < 0) s.x += w;
      if (s.x > w) s.x -= w;
      if (s.y < 0) s.y += h;
      if (s.y > h) s.y -= h;
    }

    this.nextShootTimer -= dt;
    if (this.nextShootTimer <= 0) {
      this.nextShootTimer = 4.5 + Math.random() * 6.5;
      const startX = Math.random() * w * 0.85 + w * 0.08;
      const startY = Math.random() * h * 0.45;
      const angle = Math.PI * (0.16 + Math.random() * 0.18);
      const spd = 460 + Math.random() * 260;
      this.shootingStars.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: 0.55 + Math.random() * 0.25,
        maxLife: 0.75,
        len: 52 + Math.random() * 44,
      });
    }

    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const m = this.shootingStars[i];
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.life -= dt;
      if (m.life <= 0) this.shootingStars.splice(i, 1);
    }
  }

  draw(ctx, skyTint = 'rgba(28, 72, 130, 0.24)') {
    const w = this.width;
    const h = this.height;

    // Deep midnight Prussian sky gradient (zero purple)
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.35, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
    bgGrad.addColorStop(0, '#0E1F3A');
    bgGrad.addColorStop(0.55, '#071122');
    bgGrad.addColorStop(1, '#040912');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle diagonal Milky Way luminous mist band
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.rotate(-0.48);
    const mwGrad = ctx.createLinearGradient(0, -h * 0.45, 0, h * 0.45);
    mwGrad.addColorStop(0, 'rgba(0,0,0,0)');
    mwGrad.addColorStop(0.35, skyTint);
    mwGrad.addColorStop(0.5, 'rgba(186, 214, 245, 0.08)');
    mwGrad.addColorStop(0.65, skyTint);
    mwGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mwGrad;
    ctx.fillRect(-w, -h * 0.45, w * 2, h * 0.9);
    ctx.restore();

    // Subtle astrolabe celestial meridian rings in deep background
    ctx.save();
    const minDim = Math.min(w, h);
    ctx.strokeStyle = 'rgba(229, 193, 112, 0.045)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, minDim * 0.44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([3, 10]);
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, minDim * 0.31, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Twinkling background stars
    for (const s of this.stars) {
      const twinkle = 0.65 + 0.35 * Math.sin(s.phase);
      ctx.globalAlpha = s.baseAlpha * twinkle;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Distant shooting stars
    for (const m of this.shootingStars) {
      const t = Math.max(0, m.life / m.maxLife);
      const speed = Math.hypot(m.vx, m.vy) || 1;
      const tailX = m.x - (m.vx / speed) * m.len;
      const tailY = m.y - (m.vy / speed) * m.len;

      const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
      grad.addColorStop(0, `rgba(246, 232, 192, ${t * 0.75})`);
      grad.addColorStop(1, 'rgba(246, 232, 192, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();
    }
  }
}

export class ParticleSystem {
  constructor() {
    this.sparks = [];
    this.rings = [];
    this.texts = [];
  }

  clear() {
    this.sparks = [];
    this.rings = [];
    this.texts = [];
  }

  burst(x, y, { count = 16, color = '#F3DDA3', speedMin = 45, speedMax = 210, size = 2.6, life = 0.65 } = {}) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = speedMin + Math.random() * (speedMax - speedMin);
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: size * (0.55 + Math.random() * 0.8),
        color,
        life: life * (0.65 + Math.random() * 0.5),
        maxLife: life,
      });
    }
  }

  beamSparks(x1, y1, x2, y2, color = '#F6E2B3', count = 18) {
    for (let i = 0; i < count; i++) {
      const t = Math.random();
      const px = x1 + (x2 - x1) * t;
      const py = y1 + (y2 - y1) * t;
      const ang = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 90;
      this.sparks.push({
        x: px,
        y: py,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 1.5 + Math.random() * 2.2,
        color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.75,
      });
    }
  }

  ring(x, y, { maxRadius = 110, color = '#E8C476', lineWidth = 2.4, duration = 0.55 } = {}) {
    this.rings.push({
      x,
      y,
      r: 8,
      maxRadius,
      color,
      lineWidth,
      life: duration,
      maxLife: duration,
    });
  }

  floatingText(x, y, text, color = '#F6E2B3', scale = 1) {
    this.texts.push({
      x,
      y,
      text,
      color,
      scale,
      life: 1.15,
      maxLife: 1.15,
    });
  }

  update(dt) {
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(0.18, dt);
      p.vy *= Math.pow(0.18, dt);
      p.life -= dt;
      if (p.life <= 0) this.sparks.splice(i, 1);
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      const prog = 1 - Math.max(0, r.life / r.maxLife);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - prog, 3);
      r.r = 8 + (r.maxRadius - 8) * eased;
      if (r.life <= 0) this.rings.splice(i, 1);
    }

    for (let i = this.texts.length - 1; i >= 0; i--) {
      const t = this.texts[i];
      t.y -= 34 * dt;
      t.life -= dt;
      if (t.life <= 0) this.texts.splice(i, 1);
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const p of this.sparks) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.4 + 0.6 * a), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    for (const r of this.rings) {
      const a = Math.max(0, r.life / r.maxLife);
      ctx.save();
      ctx.globalAlpha = a * 0.85;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.lineWidth * a + 0.5;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const t of this.texts) {
      const a = Math.min(1, (t.life / t.maxLife) * 1.6);
      ctx.save();
      ctx.globalAlpha = Math.max(0, a);
      ctx.font = `700 ${Math.round(14 * t.scale)}px "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(5, 11, 22, 0.72)';
      ctx.fillText(t.text, t.x + 1, t.y + 1.5);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
      ctx.restore();
    }
  }
}
