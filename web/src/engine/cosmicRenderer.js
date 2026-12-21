/**
 * Procedural Canvas 2D astronomical art renderers for:
 * - The Sun + all 8 Solar System planets (atmospheric bands, polar caps, Great Red Spot, Saturn & Uranus rings, Earth continents)
 * - All 8 Deep-Sky objects (Orion Nebula, Andromeda Spiral Galaxy, Pleiades Reflection Cluster, Crab Nebula, Ring Nebula, Milky Way Core, Large Magellanic Cloud, Eagle Nebula Pillars of Creation)
 * Uses an authentic deep-sky palette (Prussian navy, sapphire, gold, coral-amber, emerald-teal — zero neon purple tropes).
 */

export function drawSun(ctx, x, y, r, time) {
  ctx.save();
  // Warm corona
  const corona = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 2.8);
  corona.addColorStop(0, 'rgba(255, 244, 200, 0.95)');
  corona.addColorStop(0.32, 'rgba(248, 196, 98, 0.55)');
  corona.addColorStop(0.68, 'rgba(232, 132, 62, 0.16)');
  corona.addColorStop(1, 'rgba(232, 132, 62, 0)');
  ctx.fillStyle = corona;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Subtle rotating solar rays
  ctx.translate(x, y);
  ctx.rotate(time * 0.12);
  ctx.strokeStyle = 'rgba(255, 230, 160, 0.22)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * 2 * i) / 12;
    const len = r * (1.45 + 0.18 * Math.sin(time * 2.2 + i));
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95);
    ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
    ctx.stroke();
  }

  // Incandescent photosphere
  const core = ctx.createRadialGradient(-r * 0.2, -r * 0.2, r * 0.1, 0, 0, r);
  core.addColorStop(0, '#FFFDF0');
  core.addColorStop(0.6, '#FFD97D');
  core.addColorStop(1, '#E69B3A');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawPlanet(ctx, planetId, x, y, r, time = 0) {
  ctx.save();
  ctx.translate(x, y);

  // Back half of rings for Saturn / Uranus
  if (planetId === 'saturn') {
    _drawSaturnRings(ctx, r, true);
  } else if (planetId === 'uranus') {
    _drawUranusRing(ctx, r, true);
  }

  // Outer atmosphere halo
  const haloColors = {
    mercury: 'rgba(196, 191, 182, 0.16)',
    venus: 'rgba(241, 212, 151, 0.30)',
    earth: 'rgba(108, 196, 255, 0.34)',
    mars: 'rgba(232, 115, 82, 0.28)',
    jupiter: 'rgba(233, 185, 131, 0.25)',
    saturn: 'rgba(240, 211, 149, 0.24)',
    uranus: 'rgba(140, 226, 234, 0.28)',
    neptune: 'rgba(79, 140, 255, 0.32)',
  };
  const halo = ctx.createRadialGradient(0, 0, r * 0.75, 0, 0, r * 1.55);
  halo.addColorStop(0, haloColors[planetId] || 'rgba(232,196,118,0.22)');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2);
  ctx.fill();

  // Clip sphere for surface details
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.clip();

  if (planetId === 'mercury') {
    const g = ctx.createRadialGradient(-r * 0.35, -r * 0.3, r * 0.1, 0, 0, r * 1.1);
    g.addColorStop(0, '#DCD7CE');
    g.addColorStop(0.65, '#9A948A');
    g.addColorStop(1, '#4C4945');
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    // Subtle craters
    ctx.fillStyle = 'rgba(55, 52, 48, 0.42)';
    [[-0.3, -0.1, 0.22], [0.28, 0.25, 0.18], [-0.05, 0.38, 0.14], [0.22, -0.35, 0.12]].forEach(([cx, cy, cr]) => {
      ctx.beginPath();
      ctx.arc(cx * r, cy * r, cr * r, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (planetId === 'venus') {
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r * 1.15);
    g.addColorStop(0, '#FFF2CE');
    g.addColorStop(0.55, '#E4BA6C');
    g.addColorStop(1, '#8D6127');
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    // Creamy atmospheric swirl bands
    ctx.fillStyle = 'rgba(255, 245, 212, 0.24)';
    ctx.fillRect(-r, -r * 0.45, r * 2, r * 0.24);
    ctx.fillRect(-r, r * 0.08, r * 2, r * 0.2);
  } else if (planetId === 'earth') {
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r * 1.15);
    g.addColorStop(0, '#6BC8FF');
    g.addColorStop(0.55, '#256EB5');
    g.addColorStop(1, '#0E2D5A');
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    // Stylized emerald continents drifting slightly
    const drift = ((time * 0.08) % 1) * r * 0.4 - r * 0.2;
    ctx.fillStyle = '#4FB07D';
    ctx.beginPath();
    ctx.ellipse(-r * 0.28 + drift, -r * 0.15, r * 0.34, r * 0.26, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(r * 0.35 + drift, r * 0.22, r * 0.28, r * 0.22, 0.4, 0, Math.PI * 2);
    ctx.fill();
    // Cloud wisps & polar cap
    ctx.fillStyle = 'rgba(244, 250, 255, 0.58)';
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.88, r * 0.52, r * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.26)';
    ctx.fillRect(-r, -r * 0.05, r * 2, r * 0.14);
  } else if (planetId === 'mars') {
    const g = ctx.createRadialGradient(-r * 0.32, -r * 0.3, r * 0.1, 0, 0, r * 1.15);
    g.addColorStop(0, '#F59B72');
    g.addColorStop(0.6, '#C95437');
    g.addColorStop(1, '#682115');
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    // Dark basalt region + northern ice cap
    ctx.fillStyle = 'rgba(84, 24, 16, 0.35)';
    ctx.beginPath();
    ctx.ellipse(r * 0.12, r * 0.12, r * 0.48, r * 0.22, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(245, 248, 252, 0.72)';
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.88, r * 0.38, r * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (planetId === 'jupiter') {
    const g = ctx.createLinearGradient(0, -r, 0, r);
    g.addColorStop(0, '#B58962');
    g.addColorStop(0.2, '#EED6B4');
    g.addColorStop(0.38, '#C97B4B');
    g.addColorStop(0.54, '#F4E4C8');
    g.addColorStop(0.72, '#B96F43');
    g.addColorStop(0.88, '#E0C09A');
    g.addColorStop(1, '#7D573B');
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    // Great Red Spot
    ctx.fillStyle = '#D4573D';
    ctx.beginPath();
    ctx.ellipse(r * 0.24, r * 0.24, r * 0.24, r * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(248, 224, 190, 0.55)';
    ctx.lineWidth = 1;
    ctx.stroke();
  } else if (planetId === 'saturn') {
    const g = ctx.createLinearGradient(0, -r, 0, r);
    g.addColorStop(0, '#BDA06C');
    g.addColorStop(0.28, '#F4DFAB');
    g.addColorStop(0.52, '#DCBE82');
    g.addColorStop(0.76, '#EED9A5');
    g.addColorStop(1, '#8C7044');
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, r * 2, r * 2);
  } else if (planetId === 'uranus') {
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r * 1.15);
    g.addColorStop(0, '#CCF6FA');
    g.addColorStop(0.6, '#76D4DF');
    g.addColorStop(1, '#2E7D94');
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, r * 2, r * 2);
  } else if (planetId === 'neptune') {
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r * 1.15);
    g.addColorStop(0, '#7AB4FF');
    g.addColorStop(0.55, '#2E62D4');
    g.addColorStop(1, '#122B78');
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    // High-altitude azure wind bands
    ctx.fillStyle = 'rgba(186, 222, 255, 0.28)';
    ctx.fillRect(-r, -r * 0.28, r * 2, r * 0.14);
    ctx.fillRect(-r, r * 0.2, r * 2, r * 0.12);
  }

  // Spherical limb shading for rich 3D depth
  const shade = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.15, 0, 0, r);
  shade.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
  shade.addColorStop(0.62, 'rgba(0, 0, 0, 0)');
  shade.addColorStop(1, 'rgba(3, 8, 18, 0.58)');
  ctx.fillStyle = shade;
  ctx.fillRect(-r, -r, r * 2, r * 2);

  ctx.restore();

  // Front half of rings
  if (planetId === 'saturn') {
    _drawSaturnRings(ctx, r, false);
  } else if (planetId === 'uranus') {
    _drawUranusRing(ctx, r, false);
  }

  // Tiny orbiting Moon on Earth
  if (planetId === 'earth') {
    const ma = time * 1.2;
    const mx = Math.cos(ma) * r * 1.65;
    const my = Math.sin(ma) * r * 0.85;
    ctx.fillStyle = '#E2E6ED';
    ctx.beginPath();
    ctx.arc(mx, my, Math.max(2.2, r * 0.16), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function _drawSaturnRings(ctx, r, backHalf) {
  ctx.save();
  ctx.rotate(-0.34);
  const startA = backHalf ? Math.PI : 0;
  const endA = backHalf ? Math.PI * 2 : Math.PI;
  const rings = [
    { rx: r * 2.25, ry: r * 0.62, w: r * 0.24, color: 'rgba(235, 210, 155, 0.68)' },
    { rx: r * 1.84, ry: r * 0.50, w: r * 0.22, color: 'rgba(246, 226, 179, 0.82)' },
    { rx: r * 1.48, ry: r * 0.40, w: r * 0.14, color: 'rgba(180, 154, 108, 0.52)' },
  ];
  for (const ring of rings) {
    ctx.strokeStyle = ring.color;
    ctx.lineWidth = ring.w;
    ctx.beginPath();
    ctx.ellipse(0, 0, ring.rx, ring.ry, 0, startA, endA);
    ctx.stroke();
  }
  ctx.restore();
}

function _drawUranusRing(ctx, r, backHalf) {
  ctx.save();
  ctx.rotate(1.38);
  const startA = backHalf ? Math.PI : 0;
  const endA = backHalf ? Math.PI * 2 : Math.PI;
  ctx.strokeStyle = 'rgba(182, 238, 245, 0.45)';
  ctx.lineWidth = Math.max(1.5, r * 0.1);
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.72, r * 0.42, 0, startA, endA);
  ctx.stroke();
  ctx.restore();
}

/**
 * Renders an iconic Deep-Sky Object (Galaxy, Nebula, Star Cluster) centered at (x, y)
 * with radius `size` and illumination progress `reveal` in [0.25, 1.0].
 */
export function drawDeepSkyObject(ctx, renderKind, x, y, size, time = 0, reveal = 1.0) {
  ctx.save();
  ctx.translate(x, y);
  const glowBoost = 0.45 + 0.55 * reveal;

  if (renderKind === 'spiral_galaxy') {
    // M31 Andromeda — Grand tilted luminous gold-and-sapphire spiral galaxy
    ctx.rotate(-0.46);
    const outer = ctx.createRadialGradient(0, 0, size * 0.08, 0, 0, size);
    outer.addColorStop(0, `rgba(255, 244, 214, ${0.85 * glowBoost})`);
    outer.addColorStop(0.28, `rgba(232, 198, 134, ${0.46 * glowBoost})`);
    outer.addColorStop(0.62, `rgba(122, 178, 232, ${0.22 * glowBoost})`);
    outer.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.scale(1.25, 0.48);
    ctx.fillStyle = outer;
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.fill();

    // Sweeping spiral arms
    ctx.globalCompositeOperation = 'lighter';
    for (let arm = 0; arm < 2; arm++) {
      const baseAng = arm * Math.PI + time * 0.06;
      for (let i = 0; i < 42; i++) {
        const t = i / 42;
        const ang = baseAng + t * Math.PI * 2.45;
        const rad = size * (0.14 + t * 0.78);
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        const dotR = (1 - t * 0.6) * (size * 0.085);
        const g = ctx.createRadialGradient(px, py, 0, px, py, dotR);
        g.addColorStop(0, i % 4 === 0 ? `rgba(176, 224, 255, ${0.34 * glowBoost})` : `rgba(246, 226, 179, ${0.28 * glowBoost})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, dotR, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Bright galactic core
    const core = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 0.28);
    core.addColorStop(0, `rgba(255, 252, 238, ${0.95 * glowBoost})`);
    core.addColorStop(1, 'rgba(246, 226, 179, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.28, 0, Math.PI * 2);
    ctx.fill();
  } else if (renderKind === 'orion_nebula') {
    // M42 Orion Nebula — Layered golden-coral & ionized teal-blue H-II clouds + Trapezium stars
    ctx.globalCompositeOperation = 'lighter';
    const puffs = [
      { dx: 0, dy: 0, r: 0.92, c1: 'rgba(242, 134, 102, 0.34)', c2: 'rgba(242, 134, 102, 0)' },
      { dx: -0.28, dy: 0.14, r: 0.68, c1: 'rgba(92, 198, 212, 0.34)', c2: 'rgba(92, 198, 212, 0)' },
      { dx: 0.30, dy: -0.10, r: 0.64, c1: 'rgba(244, 196, 122, 0.32)', c2: 'rgba(244, 196, 122, 0)' },
      { dx: 0.12, dy: 0.26, r: 0.56, c1: 'rgba(232, 104, 96, 0.28)', c2: 'rgba(232, 104, 96, 0)' },
      { dx: -0.14, dy: -0.24, r: 0.52, c1: 'rgba(136, 208, 245, 0.30)', c2: 'rgba(136, 208, 245, 0)' },
    ];
    for (const p of puffs) {
      const px = p.dx * size + Math.sin(time * 0.6 + p.dx * 8) * 3;
      const py = p.dy * size + Math.cos(time * 0.5 + p.dy * 8) * 3;
      const g = ctx.createRadialGradient(px, py, 0, px, py, p.r * size);
      g.addColorStop(0, p.c1);
      g.addColorStop(1, p.c2);
      ctx.globalAlpha = glowBoost;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, p.r * size, 0, Math.PI * 2);
      ctx.fill();
    }
    // Trapezium newborn 4-star heart
    ctx.globalAlpha = 1;
    [[-6, -4], [7, -3], [-3, 6], [5, 7]].forEach(([sx, sy]) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (renderKind === 'open_cluster') {
    // M45 Pleiades — Seven blazing blue-white stars draped in sapphire reflection haze
    ctx.globalCompositeOperation = 'lighter';
    const sisters = [
      [-0.46, -0.18, 1.0],
      [-0.22, -0.34, 0.85],
      [-0.08, -0.05, 1.15],
      [0.14, -0.16, 0.92],
      [0.36, 0.12, 1.05],
      [0.18, 0.28, 0.88],
      [-0.28, 0.24, 0.78],
    ];
    for (const [sx, sy, mag] of sisters) {
      const px = sx * size;
      const py = sy * size;
      const haze = ctx.createRadialGradient(px, py, 0, px, py, size * 0.36 * mag);
      haze.addColorStop(0, `rgba(176, 224, 255, ${0.46 * glowBoost})`);
      haze.addColorStop(0.45, `rgba(102, 178, 248, ${0.22 * glowBoost})`);
      haze.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = haze;
      ctx.beginPath();
      ctx.arc(px, py, size * 0.36 * mag, 0, Math.PI * 2);
      ctx.fill();

      // 4-point sparkle
      ctx.strokeStyle = `rgba(232, 246, 255, ${0.75 * glowBoost})`;
      ctx.lineWidth = 1.2;
      const sp = 11 * mag;
      ctx.beginPath();
      ctx.moveTo(px - sp, py);
      ctx.lineTo(px + sp, py);
      ctx.moveTo(px, py - sp);
      ctx.lineTo(px, py + sp);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(px, py, 3.2 * mag, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (renderKind === 'supernova_remnant') {
    // M1 Crab Nebula — Web of fiery coral-gold filaments around a pulsing sapphire pulsar heart
    ctx.globalCompositeOperation = 'lighter';
    const core = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 0.78);
    core.addColorStop(0, `rgba(164, 224, 255, ${0.65 * glowBoost})`);
    core.addColorStop(0.45, `rgba(242, 152, 86, ${0.34 * glowBoost})`);
    core.addColorStop(1, 'rgba(232, 92, 68, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.85, size * 0.65, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // Expanding filament arcs
    ctx.strokeStyle = `rgba(255, 168, 102, ${0.58 * glowBoost})`;
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 14; i++) {
      const a = (Math.PI * 2 * i) / 14 + 0.2;
      const r1 = size * (0.28 + (i % 3) * 0.14);
      const r2 = size * (0.58 + (i % 2) * 0.16);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1 * 0.78);
      ctx.quadraticCurveTo(
        Math.cos(a + 0.22) * r2,
        Math.sin(a + 0.22) * r2 * 0.82,
        Math.cos(a + 0.42) * r1 * 1.25,
        Math.sin(a + 0.42) * r1 * 0.92
      );
      ctx.stroke();
    }
    // Pulsing central neutron star
    const pulse = 0.6 + 0.4 * Math.sin(time * 14);
    ctx.fillStyle = `rgba(235, 248, 255, ${pulse})`;
    ctx.beginPath();
    ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (renderKind === 'ring_nebula') {
    // M57 Ring Nebula — Luminous teal-gold-coral cosmic ring + central white dwarf
    ctx.rotate(-0.28);
    ctx.scale(1.14, 0.86);
    ctx.globalCompositeOperation = 'lighter';

    const ringGrad = ctx.createRadialGradient(0, 0, size * 0.26, 0, 0, size * 0.78);
    ringGrad.addColorStop(0, `rgba(98, 206, 212, ${0.14 * glowBoost})`);
    ringGrad.addColorStop(0.42, `rgba(104, 224, 204, ${0.58 * glowBoost})`);
    ringGrad.addColorStop(0.68, `rgba(244, 198, 108, ${0.55 * glowBoost})`);
    ringGrad.addColorStop(0.86, `rgba(236, 104, 82, ${0.44 * glowBoost})`);
    ringGrad.addColorStop(1, 'rgba(236, 104, 82, 0)');
    ctx.fillStyle = ringGrad;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.78, 0, Math.PI * 2);
    ctx.fill();

    // Central white dwarf
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (renderKind === 'milky_way') {
    // Milky Way Barred Spiral Core — blazing golden bar + dark dust rifts + accretion glow
    ctx.rotate(-0.32);
    ctx.globalCompositeOperation = 'lighter';
    const band = ctx.createRadialGradient(0, 0, size * 0.06, 0, 0, size);
    band.addColorStop(0, `rgba(255, 246, 214, ${0.9 * glowBoost})`);
    band.addColorStop(0.32, `rgba(242, 198, 118, ${0.5 * glowBoost})`);
    band.addColorStop(0.7, `rgba(110, 162, 222, ${0.22 * glowBoost})`);
    band.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.scale(1.35, 0.56);
    ctx.fillStyle = band;
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Spiral arms from bar
    for (let i = 0; i < 36; i++) {
      const arm = i % 2;
      const t = Math.floor(i / 2) / 18;
      const a = arm * Math.PI + t * Math.PI * 2.1 + time * 0.05;
      const r = size * (0.18 + t * 0.72);
      ctx.fillStyle = `rgba(246, 226, 179, ${(1 - t * 0.7) * 0.45 * glowBoost})`;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r, Math.sin(a) * r * 0.58, 2.2 + (1 - t) * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // Sagittarius A* dark event horizon + golden photon ring
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#050B16';
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFE2A0';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (renderKind === 'magellanic_cloud') {
    // Large Magellanic Cloud — Irregular glowing blue-gold bar + bright Tarantula Nebula knot
    ctx.globalCompositeOperation = 'lighter';
    const blobs = [
      [-0.22, 0.08, 0.55, 'rgba(138, 196, 255, 0.36)'],
      [0.06, -0.04, 0.62, 'rgba(232, 214, 170, 0.34)'],
      [0.28, -0.14, 0.46, 'rgba(125, 196, 255, 0.32)'],
      [-0.08, 0.22, 0.42, 'rgba(168, 214, 245, 0.28)'],
      [0.24, -0.20, 0.24, 'rgba(244, 138, 108, 0.52)'], // Tarantula Nebula!
    ];
    for (const [bx, by, br, col] of blobs) {
      const g = ctx.createRadialGradient(bx * size, by * size, 0, bx * size, by * size, br * size);
      g.addColorStop(0, col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = glowBoost;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx * size, by * size, br * size, 0, Math.PI * 2);
      ctx.fill();
    }
    // Starry scatter inside the cloud
    ctx.globalAlpha = 0.8 * glowBoost;
    for (let i = 0; i < 28; i++) {
      const a = i * 2.399;
      const rr = size * 0.62 * Math.sqrt(i / 28);
      ctx.fillStyle = i % 5 === 0 ? '#FFE2A8' : '#E3F4FF';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr * 0.72, 1.3 + (i % 3) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (renderKind === 'eagle_nebula') {
    // M16 Pillars of Creation — Glowing teal/gold backdrop behind three towering sculptural dust pillars
    ctx.globalCompositeOperation = 'lighter';
    const bgGlow = ctx.createRadialGradient(0, -size * 0.15, size * 0.08, 0, 0, size * 0.92);
    bgGlow.addColorStop(0, `rgba(116, 212, 216, ${0.46 * glowBoost})`);
    bgGlow.addColorStop(0.52, `rgba(232, 182, 102, ${0.32 * glowBoost})`);
    bgGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bgGlow;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.92, 0, Math.PI * 2);
    ctx.fill();

    // Three iconic dust pillars lit with golden rims
    ctx.globalCompositeOperation = 'source-over';
    const pillars = [
      { x: -0.26, topY: -0.46, w: 0.20, h: 0.86 },
      { x: 0.04, topY: -0.26, w: 0.17, h: 0.68 },
      { x: 0.30, topY: -0.06, w: 0.15, h: 0.52 },
    ];
    for (const p of pillars) {
      const px = p.x * size;
      const top = p.topY * size;
      const pw = p.w * size;
      const ph = p.h * size;
      const pg = ctx.createLinearGradient(px, top, px, top + ph);
      pg.addColorStop(0, '#D49E5A');
      pg.addColorStop(0.28, '#5C3D28');
      pg.addColorStop(1, 'rgba(18, 22, 34, 0.85)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.roundRect(px - pw * 0.5, top, pw, ph, pw * 0.45);
      ctx.fill();
      ctx.strokeStyle = `rgba(248, 224, 168, ${0.58 * glowBoost})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }

  ctx.restore();
}
