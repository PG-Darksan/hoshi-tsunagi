/**
 * Core 60fps Canvas Action Engine for 星繋ぎの天球 (Astroweaver).
 * Combines tactile comet flight, invincible Star Dash, Astra Pulse,
 * Star-Tether weaving, Starlight Cut enemy slicing, and Action Star Quiz Gates.
 */

import {
  CONSTELLATION_MAP,
  STANDARD_CONSTELLATIONS,
  SPECTRAL_COLORS,
  getSeasonById,
} from '../data/constellations.js';
import { audio, haptic } from './audio.js';
import { InputController } from './input.js';
import { SkyBackdrop, ParticleSystem } from './particles.js';

function distToSegment(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const wx = px - x1;
  const wy = py - y1;
  const c1 = wx * vx + wy * vy;
  if (c1 <= 0) return Math.hypot(px - x1, py - y1);
  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) return Math.hypot(px - x2, py - y2);
  const b = c1 / c2;
  const bx = x1 + b * vx;
  const by = y1 + b * vy;
  return Math.hypot(px - bx, py - by);
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export class AstroweaverGame {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.callbacks = callbacks; // { onHudUpdate, onStarBanner, onStageComplete, onGameOver, onQuizResult, onPauseToggle }

    this.backdrop = new SkyBackdrop();
    this.particles = new ParticleSystem();
    this.input = new InputController(canvas, {
      onDash: () => this.triggerDash(),
      onPulse: () => this.triggerPulse(),
      onPause: () => this.togglePause(),
    });

    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.arena = { x: 40, y: 100, w: 300, h: 300 };

    // Engine state
    this.mode = 'attract'; // 'attract' | 'campaign' | 'endless' | 'practice'
    this.phase = 'attract'; // 'attract' | 'playing' | 'celebrate' | 'quiz' | 'quiz_reveal' | 'paused' | 'gameover' | 'complete'
    this.difficulty = 'normal'; // 'learning' | 'normal' | 'master'
    this.running = false;
    this.lastTime = 0;
    this.time = 0;
    this.hitStop = 0;
    this.shakeTime = 0;
    this.shakeMag = 0;

    // Showcase state for title screen
    this.attractList = ['orion', 'cygnus', 'ursa_major', 'scorpius', 'cassiopeia', 'leo'];
    this.attractIdx = 0;
    this.attractTimer = 0;

    // Campaign / Endless run state
    this.queue = [];
    this.queueIndex = 0;
    this.waveCount = 0;
    this.seasonId = 'winter';
    this.constellation = null;
    this.score = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.maxCombo = 0;
    this.starlightCuts = 0;
    this.damageTaken = 0;
    this.timeLeft = 60;
    this.timeLimit = 60;
    this.guideRevealTimer = 0;
    this.celebrateTimer = 0;
    this.pulseWave = null; // { x, y, r, maxR }
    this.clearedInRun = [];

    // Player comet
    this.player = {
      x: 200,
      y: 300,
      vx: 0,
      vy: 0,
      angle: -Math.PI / 2,
      r: 13,
      hp: 4,
      maxHp: 4,
      invuln: 0,
      dashTimer: 0,
      dashCooldown: 0,
      dashMaxCooldown: 1.55,
      dashVx: 0,
      dashVy: 0,
      pulseCooldown: 0,
      pulseMaxCooldown: 5.5,
      trail: [],
    };

    // Active sky entities
    this.stars = [];
    this.edges = [];
    this.decoyStars = [];
    this.anchorIndex = null;
    this.enemies = [];
    this.voidClouds = [];
    this.spawnTimer = 1.4;
    this.chaserTimer = 5.0;
    this.cloudTimer = 8.0;

    // Quiz Gate state
    this.quiz = null;
    this.quizRevealTimer = 0;

    this._hudAccum = 0;
    this._loop = this._loop.bind(this);
    this.resize();
  }

  resize() {
    const rect = this.canvas.parentElement
      ? this.canvas.parentElement.getBoundingClientRect()
      : { width: window.innerWidth, height: window.innerHeight };
    this.width = Math.max(320, Math.floor(rect.width));
    this.height = Math.max(400, Math.floor(rect.height));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Safe arena geometry keeping constellation proportions intact in portrait & landscape
    const isPortrait = this.height >= this.width;
    const topPad = isPortrait ? 148 : 98;
    const bottomPad = isPortrait ? 136 : 86;
    const sidePad = isPortrait ? 26 : 110;

    const availW = Math.max(240, this.width - sidePad * 2);
    const availH = Math.max(210, this.height - topPad - bottomPad);
    const squareDim = Math.min(availW, availH * 1.06, 620);
    const arenaW = Math.min(availW, squareDim * 1.04);
    const arenaH = Math.min(availH, squareDim * 1.0);

    this.arena = {
      x: (this.width - arenaW) * 0.5,
      y: topPad + (availH - arenaH) * 0.5,
      w: arenaW,
      h: arenaH,
    };

    this.backdrop.resize(this.width, this.height);
    this._repositionConstellation();
    this._repositionQuizGates();
  }

  startLoop() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    requestAnimationFrame(this._loop);
  }

  startAttractMode() {
    this.mode = 'attract';
    this.phase = 'attract';
    this.input.setEnabled(false);
    this.enemies = [];
    this.voidClouds = [];
    this.particles.clear();
    this.attractTimer = 0;
    this._loadAttractConstellation();
  }

  _loadAttractConstellation() {
    const cid = this.attractList[this.attractIdx % this.attractList.length];
    this.constellation = CONSTELLATION_MAP[cid];
    this.seasonId = this.constellation.season;
    this._buildSkyStars(this.constellation, false);
    // Mark all edges completed in attract mode for scenic glow
    this.edges.forEach((e) => {
      e.completed = true;
      e.animT = 1;
    });
    this.stars.forEach((s) => {
      s.ignited = true;
    });
  }

  startCampaignChapter(seasonId, difficulty = 'normal', startIndex = 0) {
    const season = getSeasonById(seasonId);
    this.mode = 'campaign';
    this.difficulty = difficulty;
    this.seasonId = seasonId;
    this.queue = [...season.constellationIds, season.finaleId];
    this.queueIndex = clamp(startIndex, 0, this.queue.length - 1);
    this._resetRunStats();
    this._loadStage(this.queue[this.queueIndex]);
  }

  startPractice(constellationId, difficulty = 'learning') {
    const c = CONSTELLATION_MAP[constellationId];
    if (!c) return;
    this.mode = 'practice';
    this.difficulty = difficulty;
    this.seasonId = c.season;
    this.queue = [constellationId];
    this.queueIndex = 0;
    this._resetRunStats();
    this._loadStage(constellationId);
  }

  startEndless(difficulty = 'normal') {
    this.mode = 'endless';
    this.difficulty = difficulty;
    this.queue = this._shuffledConstellationIds();
    this.queueIndex = 0;
    this._resetRunStats();
    this._loadStage(this.queue[0]);
  }

  _shuffledConstellationIds() {
    const ids = STANDARD_CONSTELLATIONS.map((c) => c.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    return ids;
  }

  _resetRunStats() {
    this.score = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.maxCombo = 0;
    this.starlightCuts = 0;
    this.damageTaken = 0;
    this.waveCount = 0;
    this.clearedInRun = [];
    this.player.hp = this.player.maxHp;
    this.player.invuln = 1.2;
    this.player.dashCooldown = 0;
    this.player.pulseCooldown = 0;
    this.player.trail = [];
  }

  _loadStage(constellationId) {
    const c = CONSTELLATION_MAP[constellationId];
    if (!c) return;
    this.constellation = c;
    this.seasonId = c.season;
    this.phase = 'playing';
    this.input.setEnabled(true);
    this.input.reset();

    this.waveCount += 1;
    this.anchorIndex = null;
    this.enemies = [];
    this.voidClouds = [];
    this.particles.clear();
    this.pulseWave = null;
    this.guideRevealTimer = this.difficulty === 'learning' ? 999 : this.difficulty === 'normal' ? 4.5 : 1.8;

    const diffTimeBonus = this.difficulty === 'learning' ? 18 : this.difficulty === 'normal' ? 6 : 0;
    this.timeLimit = c.timeLimit + diffTimeBonus;
    this.timeLeft = this.timeLimit;

    this._buildSkyStars(c, this.difficulty === 'master');

    // Place player comet cleanly near center-bottom
    this.player.x = this.width * 0.5;
    this.player.y = this.arena.y + this.arena.h * 0.88;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.dashTimer = 0;
    this.player.trail = [];
    this.player.invuln = 1.1;

    this.spawnTimer = this.difficulty === 'learning' ? 2.4 : 1.5;
    this.chaserTimer = this.difficulty === 'learning' ? 99 : 6.0;
    this.cloudTimer = this.difficulty === 'master' || c.category === 'finale' ? 7.5 : 14.0;

    this.particles.ring(this.player.x, this.player.y, {
      maxRadius: 95,
      color: '#E8C476',
      duration: 0.6,
    });

    this.callbacks.onStarBanner?.({
      title: `${c.nameJa}（${c.nameEn}）`,
      detail: c.category === 'finale'
        ? `季節の大星群フィナーレ — ${c.brightestStar}`
        : `${getSeasonById(c.season).nameJa} ・ 主星: ${c.brightestStar}`,
      accent: getSeasonById(c.season).accent,
    });

    this._emitHud(true);
  }

  _buildSkyStars(c, withDecoys, scale = 1.0) {
    this.starScale = scale;
    const cx = this.arena.x + this.arena.w * 0.5;
    const cy = this.arena.y + this.arena.h * 0.5;
    this.stars = c.stars.map((s, idx) => ({
      ...s,
      index: idx,
      sx: cx + (s.x - 0.5) * this.arena.w * scale,
      sy: cy + (s.y - 0.5) * this.arena.h * scale,
      ignited: false,
      visitedFact: false,
      pulsePhase: Math.random() * Math.PI * 2,
      radius: this._starRadiusFromMag(s.mag),
    }));

    this.edges = c.edges.map(([a, b]) => ({
      a,
      b,
      completed: false,
      animT: 0,
    }));

    this.decoyStars = [];
    if (withDecoys) {
      const decoyCount = Math.min(5, 3 + Math.floor(c.difficulty));
      let attempts = 0;
      while (this.decoyStars.length < decoyCount && attempts < 100) {
        attempts++;
        const nx = 0.1 + Math.random() * 0.8;
        const ny = 0.1 + Math.random() * 0.8;
        const sx = this.arena.x + nx * this.arena.w;
        const sy = this.arena.y + ny * this.arena.h;
        const tooCloseReal = this.stars.some((st) => Math.hypot(st.sx - sx, st.sy - sy) < 62);
        const tooCloseDecoy = this.decoyStars.some((st) => Math.hypot(st.sx - sx, st.sy - sy) < 58);
        if (!tooCloseReal && !tooCloseDecoy) {
          this.decoyStars.push({
            nx,
            ny,
            sx,
            sy,
            spectral: ['A', 'F', 'G', 'B'][Math.floor(Math.random() * 4)],
            radius: 5.5 + Math.random() * 1.8,
            pulsePhase: Math.random() * Math.PI * 2,
            cooldown: 0,
          });
        }
      }
    }
  }

  _repositionConstellation() {
    if (!this.stars.length) return;
    const scale = this.starScale || 1.0;
    const cx = this.arena.x + this.arena.w * 0.5;
    const cy = this.arena.y + this.arena.h * 0.5;
    for (const s of this.stars) {
      s.sx = cx + (s.x - 0.5) * this.arena.w * scale;
      s.sy = cy + (s.y - 0.5) * this.arena.h * scale;
    }
    for (const d of this.decoyStars) {
      d.sx = this.arena.x + d.nx * this.arena.w;
      d.sy = this.arena.y + d.ny * this.arena.h;
    }
  }

  _starRadiusFromMag(mag) {
    if (mag <= 0.2) return 10.5;
    if (mag <= 1.3) return 9.0;
    if (mag <= 2.3) return 7.4;
    if (mag <= 3.3) return 6.2;
    return 5.4;
  }

  togglePause() {
    if (this.phase === 'playing' || this.phase === 'quiz') {
      this._pausedFrom = this.phase;
      this.phase = 'paused';
      this.input.setEnabled(false);
      this.callbacks.onPauseToggle?.(true);
    } else if (this.phase === 'paused') {
      this.phase = this._pausedFrom || 'playing';
      this.input.setEnabled(true);
      this.callbacks.onPauseToggle?.(false);
    }
  }

  resume() {
    if (this.phase === 'paused') {
      this.togglePause();
    }
  }

  continueToNextWave() {
    if (this.mode === 'practice') {
      this.callbacks.onStageComplete?.(this._buildSummary(true));
      return;
    }

    // Trigger Action Quiz Gate every 2 constellations (in Campaign after index 1 & 3, in Endless every 2 waves)
    const shouldQuiz =
      (this.mode === 'campaign' && (this.queueIndex === 1 || this.queueIndex === 3)) ||
      (this.mode === 'endless' && this.waveCount % 2 === 0);

    if (shouldQuiz && this.phase !== 'quiz_reveal') {
      this._startQuizGateRound();
      return;
    }

    this._advanceStageQueue();
  }

  _advanceStageQueue() {
    if (this.mode === 'campaign') {
      this.queueIndex += 1;
      if (this.queueIndex >= this.queue.length) {
        this.phase = 'complete';
        this.input.setEnabled(false);
        this.callbacks.onStageComplete?.(this._buildSummary(true));
        return;
      }
      this._loadStage(this.queue[this.queueIndex]);
    } else if (this.mode === 'endless') {
      this.queueIndex += 1;
      if (this.queueIndex >= this.queue.length) {
        this.queue = this._shuffledConstellationIds();
        this.queueIndex = 0;
      }
      this._loadStage(this.queue[this.queueIndex]);
    }
  }

  _startQuizGateRound() {
    // Pick a constellation recently cleared in this run (or from current season) for active recall!
    const pool = this.clearedInRun.filter((id) => CONSTELLATION_MAP[id]?.category === 'constellation');
    const targetId = pool.length
      ? pool[Math.floor(Math.random() * pool.length)]
      : this.constellation.id;
    const target = CONSTELLATION_MAP[targetId];

    // Pick 2 plausible distractors
    const distractors = STANDARD_CONSTELLATIONS
      .filter((c) => c.id !== target.id)
      .sort((a, b) => {
        const aSame = a.season === target.season ? -1 : 0;
        const bSame = b.season === target.season ? -1 : 0;
        return aSame - bSame + (Math.random() - 0.5) * 1.4;
      })
      .slice(0, 2);

    const options = [target, ...distractors].sort(() => Math.random() - 0.5);

    this.phase = 'quiz';
    this.input.setEnabled(true);
    this.enemies = [];
    this.voidClouds = [];
    this.anchorIndex = null;
    this.decoyStars = [];
    this.constellation = target;
    this.seasonId = target.season;
    this._buildSkyStars(target, false, 0.56);
    this.edges.forEach((e) => {
      e.completed = true;
      e.animT = 1;
    });
    this.stars.forEach((s) => {
      s.ignited = true;
    });

    this.quiz = {
      target,
      options,
      gates: [],
      timeLeft: 14,
      maxTime: 14,
      chosen: null,
      correct: false,
    };
    this._repositionQuizGates();

    this.player.x = this.width * 0.5;
    this.player.y = this.arena.y + this.arena.h * 0.54;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.invuln = 1.0;

    this.callbacks.onStarBanner?.({
      title: '星空鑑定ボーナス！',
      detail: '中央の星座と同じ名前のゲートへ飛び込もう！（14秒）',
      accent: '#E8C476',
    });

    audio.playPulse();
    this._emitHud(true);
  }

  _repositionQuizGates() {
    if (!this.quiz) return;
    const cx = this.arena.x + this.arena.w * 0.5;
    const cy = this.arena.y + this.arena.h * 0.52;
    const rx = Math.min(this.arena.w * 0.43, 215);
    const ry = Math.min(this.arena.h * 0.43, 200);
    const positions = [
      { x: cx, y: cy - ry * 0.96 },
      { x: cx - rx * 0.88, y: cy + ry * 0.88 },
      { x: cx + rx * 0.88, y: cy + ry * 0.88 },
    ];
    this.quiz.gates = this.quiz.options.map((opt, idx) => ({
      option: opt,
      x: positions[idx].x,
      y: positions[idx].y,
      r: 36,
      phase: idx * 2.1,
    }));
  }

  triggerDash() {
    if (this.phase !== 'playing' && this.phase !== 'quiz') return;
    if (this.player.dashCooldown > 0) return;

    const mv = this.input.getMoveVector();
    let dx = mv.x;
    let dy = mv.y;

    if (!mv.active) {
      // Smart assist: dash toward nearest unlinked valid star if stationary
      const smartDir = this._getSmartAssistDirection();
      dx = smartDir.x;
      dy = smartDir.y;
    }

    const len = Math.hypot(dx, dy) || 1;
    const dashSpeed = Math.max(580, Math.min(this.width, this.height) * 1.45);
    this.player.dashVx = (dx / len) * dashSpeed;
    this.player.dashVy = (dy / len) * dashSpeed;
    this.player.angle = Math.atan2(dy, dx);
    this.player.dashTimer = 0.25;
    this.player.invuln = Math.max(this.player.invuln, 0.36);
    this.player.dashCooldown = this.player.dashMaxCooldown;

    audio.playDash();
    haptic(14);
    this.particles.burst(this.player.x, this.player.y, {
      count: 14,
      color: '#BCE0FF',
      speedMin: 60,
      speedMax: 180,
      size: 2.8,
      life: 0.42,
    });
    this.particles.ring(this.player.x, this.player.y, {
      maxRadius: 56,
      color: '#BCE0FF',
      lineWidth: 2,
      duration: 0.32,
    });
  }

  triggerPulse() {
    if (this.phase !== 'playing' && this.phase !== 'quiz') return;
    if (this.player.pulseCooldown > 0) return;

    this.player.pulseCooldown = this.player.pulseMaxCooldown;
    this.guideRevealTimer = Math.max(this.guideRevealTimer, 4.0);
    const maxR = Math.max(210, Math.min(this.width, this.height) * 0.48);

    this.pulseWave = {
      x: this.player.x,
      y: this.player.y,
      r: 12,
      maxR,
      life: 0.55,
      maxLife: 0.55,
    };

    // Push back enemies & clear void clouds
    for (const e of this.enemies) {
      const dx = e.x - this.player.x;
      const dy = e.y - this.player.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < maxR) {
        const push = (1 - dist / maxR) * 460 + 180;
        e.vx = (dx / dist) * push;
        e.vy = (dy / dist) * push;
        e.stunTimer = 0.9;
      }
    }

    for (let i = this.voidClouds.length - 1; i >= 0; i--) {
      const vc = this.voidClouds[i];
      if (Math.hypot(vc.x - this.player.x, vc.y - this.player.y) < maxR + vc.r) {
        this.particles.burst(vc.x, vc.y, { count: 14, color: '#E8C476', speedMax: 140 });
        this.voidClouds.splice(i, 1);
      }
    }

    audio.playPulse();
    haptic(22);
    this.particles.ring(this.player.x, this.player.y, {
      maxRadius: maxR,
      color: '#E8C476',
      lineWidth: 3,
      duration: 0.55,
    });
    this.particles.floatingText(this.player.x, this.player.y - 28, '天体パルス・星図照光', '#F6E2B3', 0.95);
  }

  _getSmartAssistDirection() {
    // If anchored, point toward an uncompleted neighbor
    if (this.anchorIndex !== null) {
      const neighborEdge = this.edges.find(
        (e) => !e.completed && (e.a === this.anchorIndex || e.b === this.anchorIndex)
      );
      if (neighborEdge) {
        const targetIdx = neighborEdge.a === this.anchorIndex ? neighborEdge.b : neighborEdge.a;
        const st = this.stars[targetIdx];
        if (st) return { x: st.sx - this.player.x, y: st.sy - this.player.y };
      }
    }
    return { x: Math.cos(this.player.angle), y: Math.sin(this.player.angle) };
  }

  _loop(now) {
    if (!this.running) return;
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));

    if (this.phase !== 'paused') {
      this._update(dt);
    }
    this._render();
    requestAnimationFrame(this._loop);
  }

  _update(dt) {
    this.time += dt;

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
    }

    if (this.hitStop > 0) {
      this.hitStop -= dt;
      this.particles.update(dt * 0.25);
      return;
    }

    if (this.phase === 'attract') {
      this.backdrop.update(dt, 25, 10);
      this.attractTimer += dt;
      if (this.attractTimer > 6.5) {
        this.attractTimer = 0;
        this.attractIdx = (this.attractIdx + 1) % this.attractList.length;
        this._loadAttractConstellation();
      }
      return;
    }

    this.backdrop.update(dt, this.player.vx, this.player.vy);
    this.particles.update(dt);

    // Animate newly locked edges
    for (const e of this.edges) {
      if (e.completed && e.animT < 1) {
        e.animT = Math.min(1, e.animT + dt * 5.2);
      }
    }

    if (this.pulseWave) {
      this.pulseWave.life -= dt;
      const p = 1 - Math.max(0, this.pulseWave.life / this.pulseWave.maxLife);
      this.pulseWave.r = 12 + (this.pulseWave.maxR - 12) * (1 - Math.pow(1 - p, 3));
      if (this.pulseWave.life <= 0) this.pulseWave = null;
    }

    if (this.phase === 'celebrate') {
      this.celebrateTimer -= dt;
      // Gentle player drift slowdown
      this.player.vx *= Math.pow(0.06, dt);
      this.player.vy *= Math.pow(0.06, dt);
      this.player.x += this.player.vx * dt;
      this.player.y += this.player.vy * dt;
      if (this.celebrateTimer <= 0) {
        // Show the Constellation Lore Card overlay via callback
        this.phase = 'paused';
        this.input.setEnabled(false);
        this.callbacks.onConstellationCleared?.({
          constellation: this.constellation,
          score: this.score,
          combo: this.maxCombo,
          isLastStage: this.mode === 'practice' || (this.mode === 'campaign' && this.queueIndex === this.queue.length - 1),
          mode: this.mode,
          stageNum: this.queueIndex + 1,
          totalStages: this.queue.length,
        });
      }
      return;
    }

    if (this.phase === 'quiz_reveal') {
      this.quizRevealTimer -= dt;
      if (this.quizRevealTimer <= 0) {
        this._advanceStageQueue();
      }
      return;
    }

    if (this.phase !== 'playing' && this.phase !== 'quiz') return;

    // Cooldowns & timers
    if (this.player.invuln > 0) this.player.invuln = Math.max(0, this.player.invuln - dt);
    if (this.player.dashCooldown > 0) this.player.dashCooldown = Math.max(0, this.player.dashCooldown - dt);
    if (this.player.pulseCooldown > 0) this.player.pulseCooldown = Math.max(0, this.player.pulseCooldown - dt);
    if (this.guideRevealTimer > 0 && this.difficulty !== 'learning') {
      this.guideRevealTimer = Math.max(0, this.guideRevealTimer - dt);
    }
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }

    this._updatePlayerMovement(dt);

    if (this.phase === 'playing') {
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      if (this.timeLeft <= 0) {
        this._triggerGameOver('時間切れ — 夜明けが訪れました');
        return;
      }
      this._updateStarInteractions(dt);
      this._updateHazards(dt);
    } else if (this.phase === 'quiz') {
      this._updateQuizRound(dt);
    }

    this._hudAccum += dt;
    if (this._hudAccum >= 0.08) {
      this._hudAccum = 0;
      this._emitHud(false);
    }
  }

  _updatePlayerMovement(dt) {
    const p = this.player;
    const baseSpeed = Math.max(250, Math.min(this.width, this.height) * 0.62);

    if (p.dashTimer > 0) {
      p.dashTimer -= dt;
      p.vx = p.dashVx;
      p.vy = p.dashVy;
      if (Math.random() < 0.75) {
        this.particles.sparks.push({
          x: p.x + (Math.random() - 0.5) * 8,
          y: p.y + (Math.random() - 0.5) * 8,
          vx: -p.vx * 0.14 + (Math.random() - 0.5) * 40,
          vy: -p.vy * 0.14 + (Math.random() - 0.5) * 40,
          r: 2.4,
          color: '#BCE0FF',
          life: 0.28,
          maxLife: 0.28,
        });
      }
    } else {
      const mv = this.input.getMoveVector();
      const targetVx = mv.x * baseSpeed;
      const targetVy = mv.y * baseSpeed;
      const accel = mv.active ? 14 : 9.5;
      const lerp = 1 - Math.exp(-accel * dt);
      p.vx += (targetVx - p.vx) * lerp;
      p.vy += (targetVy - p.vy) * lerp;

      if (Math.hypot(p.vx, p.vy) > 18) {
        p.angle = Math.atan2(p.vy, p.vx);
      }
    }

    p.x += p.vx * dt;
    p.y += p.vy * dt;

    // Keep within soft screen margins
    const marginX = 20;
    const marginTop = 76;
    const marginBottom = 28;
    p.x = clamp(p.x, marginX, this.width - marginX);
    p.y = clamp(p.y, marginTop, this.height - marginBottom);

    // Record glowing starlight ribbon trail
    p.trail.unshift({ x: p.x, y: p.y, dash: p.dashTimer > 0 });
    if (p.trail.length > 22) p.trail.pop();
  }

  _hasUncompletedEdges(starIdx) {
    return this.edges.some((e) => !e.completed && (e.a === starIdx || e.b === starIdx));
  }

  _updateStarInteractions(dt) {
    const p = this.player;
    const captureRadius = p.dashTimer > 0 ? 38 : 31;

    // Check real constellation stars
    for (const st of this.stars) {
      const d = Math.hypot(p.x - st.sx, p.y - st.sy);
      if (d <= captureRadius + st.radius * 0.5) {
        this._handleTouchStar(st);
        break;
      }
    }

    // Check decoy stars in Master Mode
    for (const dec of this.decoyStars) {
      if (dec.cooldown > 0) {
        dec.cooldown -= dt;
        continue;
      }
      if (this.anchorIndex !== null && Math.hypot(p.x - dec.sx, p.y - dec.sy) <= 26) {
        dec.cooldown = 1.4;
        this.anchorIndex = null;
        this.combo = 0;
        audio.playWrong();
        haptic(28);
        this.particles.ring(dec.sx, dec.sy, { maxRadius: 48, color: '#E84855', duration: 0.35 });
        this.particles.floatingText(dec.sx, dec.sy - 18, '別の星だ！', '#FF8E8E', 0.95);
      }
    }
  }

  _handleTouchStar(st) {
    const idx = st.index;

    // Show educational star fact banner on first touch of notable stars
    if (!st.visitedFact) {
      st.visitedFact = true;
      if (st.notable || st.mag <= 2.2) {
        const spec = SPECTRAL_COLORS[st.spectral] || SPECTRAL_COLORS.A;
        this.callbacks.onStarBanner?.({
          title: `★ ${st.nameJa}（${st.bayer}星・${st.mag.toFixed(1)}等）`,
          detail: `${st.fact} — ${spec.label}`,
          accent: spec.glow,
        });
      }
    }

    // Case 1: No current anchor — anchor here if it has uncompleted edges
    if (this.anchorIndex === null) {
      if (!this._hasUncompletedEdges(idx)) return;
      this.anchorIndex = idx;
      st.ignited = true;
      audio.playStarAnchor(this.combo);
      haptic(10);
      this.particles.ring(st.sx, st.sy, {
        maxRadius: 48,
        color: SPECTRAL_COLORS[st.spectral]?.glow || '#F6E2B3',
        duration: 0.4,
      });
      return;
    }

    // Same star — ignore
    if (this.anchorIndex === idx) return;

    // Case 2: Check if (anchorIndex, idx) forms an uncompleted constellation edge
    const edge = this.edges.find(
      (e) =>
        !e.completed &&
        ((e.a === this.anchorIndex && e.b === idx) || (e.b === this.anchorIndex && e.a === idx))
    );

    if (edge) {
      const fromStar = this.stars[this.anchorIndex];
      edge.completed = true;
      edge.animT = 0.05;
      st.ignited = true;

      this.combo += 1;
      this.comboTimer = 5.0;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;

      const pts = 150 * Math.min(this.combo, 8);
      this.score += pts;

      // Audio, hitstop, shake, sparks
      audio.playBeamLock(this.combo);
      haptic(18);
      this.hitStop = 0.032;
      this.shakeTime = 0.14;
      this.shakeMag = 4.5;

      this.particles.beamSparks(fromStar.sx, fromStar.sy, st.sx, st.sy, '#F6E2B3', 20);
      this.particles.burst(st.sx, st.sy, {
        count: 16,
        color: SPECTRAL_COLORS[st.spectral]?.glow || '#F6E2B3',
        speedMax: 170,
      });
      this.particles.ring(st.sx, st.sy, { maxRadius: 68, color: '#F6E2B3', duration: 0.45 });

      const midX = (fromStar.sx + st.sx) * 0.5;
      const midY = (fromStar.sy + st.sy) * 0.5;
      this.particles.floatingText(
        midX,
        midY - 10,
        this.combo > 1 ? `+${pts}  ×${this.combo} 連鎖` : `+${pts}`,
        '#F6E2B3',
        this.combo > 2 ? 1.1 : 0.98
      );

      // STARLIGHT CUT: Slice any enemy crossing the newly completed beam!
      this._checkStarlightCut(fromStar, st);

      // Check if constellation is 100% complete!
      if (this.edges.every((e) => e.completed)) {
        this._completeConstellation();
        return;
      }

      // Smooth chain weaving: stay anchored at st if it has more unlinked edges
      if (this._hasUncompletedEdges(idx)) {
        this.anchorIndex = idx;
      } else {
        this.anchorIndex = null;
      }
      this._emitHud(true);
    } else if (this._hasUncompletedEdges(idx)) {
      // Smoothly switch anchor to another unfinished star without punishing exploration
      this.anchorIndex = idx;
      st.ignited = true;
      audio.playStarAnchor(Math.max(0, this.combo - 1));
      haptic(8);
      this.particles.ring(st.sx, st.sy, { maxRadius: 42, color: '#BCE0FF', duration: 0.32 });
    }
  }

  _checkStarlightCut(starA, starB) {
    let sliced = 0;
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      const dist = distToSegment(e.x, e.y, starA.sx, starA.sy, starB.sx, starB.sy);
      if (dist <= e.r + 24) {
        sliced += 1;
        this.starlightCuts += 1;
        this.score += 250;
        this.particles.burst(e.x, e.y, { count: 22, color: '#FFE08C', speedMax: 240, size: 3 });
        this.particles.ring(e.x, e.y, { maxRadius: 72, color: '#FFE08C', duration: 0.42 });
        this.particles.floatingText(e.x, e.y - 16, '+250 星線斬り！', '#FFE08C', 1.12);
        this.enemies.splice(i, 1);
      }
    }
    if (sliced > 0) {
      audio.playStarlightCut();
      haptic(26);
      this.shakeTime = 0.2;
      this.shakeMag = 7;
    }
  }

  _completeConstellation() {
    this.phase = 'celebrate';
    this.celebrateTimer = 1.65;
    this.anchorIndex = null;

    // Vaporize all enemies into stardust bonus!
    for (const e of this.enemies) {
      this.score += 80;
      this.particles.burst(e.x, e.y, { count: 14, color: '#F6E2B3', speedMax: 160 });
    }
    this.enemies = [];
    this.voidClouds = [];

    // Time bonus & shield recovery
    const timeBonus = Math.round(this.timeLeft * 20);
    this.score += 500 + timeBonus;
    if (this.player.hp < this.player.maxHp) {
      this.player.hp += 1;
      this.particles.floatingText(this.player.x, this.player.y - 30, 'シールド回復 +1', '#7EE0B5', 1.05);
    }

    if (!this.clearedInRun.includes(this.constellation.id)) {
      this.clearedInRun.push(this.constellation.id);
    }

    // Starburst on every star
    for (const st of this.stars) {
      st.ignited = true;
      const glow = SPECTRAL_COLORS[st.spectral]?.glow || '#F6E2B3';
      this.particles.burst(st.sx, st.sy, { count: 16, color: glow, speedMax: 190, life: 0.9 });
      this.particles.ring(st.sx, st.sy, { maxRadius: 84, color: glow, duration: 0.75 });
    }

    const cx = this.arena.x + this.arena.w * 0.5;
    const cy = this.arena.y + this.arena.h * 0.5;
    this.particles.ring(cx, cy, {
      maxRadius: Math.max(this.arena.w, this.arena.h) * 0.72,
      color: '#E8C476',
      lineWidth: 3.5,
      duration: 1.05,
    });

    this.shakeTime = 0.25;
    this.shakeMag = 6;
    audio.playConstellationComplete();
    haptic(45);

    this.callbacks.onStarBanner?.({
      title: `✦ ${this.constellation.nameJa} 覚醒！`,
      detail: `タイムボーナス +${timeBonus} ・ 星図を完全に復元しました`,
      accent: '#E8C476',
    });

    this._emitHud(true);
  }

  _updateHazards(dt) {
    const diffScale = this.difficulty === 'learning' ? 0.62 : this.difficulty === 'normal' ? 1.0 : 1.28;
    const waveScale = 1 + Math.min(0.85, (this.waveCount - 1) * 0.14);
    const finaleBoost = this.constellation?.category === 'finale' ? 1.25 : 1.0;
    const intensity = diffScale * waveScale * finaleBoost;

    // Spawn Dark Meteors
    this.spawnTimer -= dt;
    const maxMeteors = Math.round(4 + intensity * 3.5);
    if (this.spawnTimer <= 0 && this.enemies.length < maxMeteors) {
      this.spawnTimer = Math.max(0.55, (1.85 / intensity) * (0.75 + Math.random() * 0.5));
      this._spawnMeteor(intensity);
    }

    // Spawn Eclipse Chasers (starting from difficulty normal/master or wave 2+)
    if (this.difficulty !== 'learning' || this.waveCount >= 3) {
      this.chaserTimer -= dt;
      const chaserCount = this.enemies.filter((e) => e.kind === 'chaser').length;
      const maxChasers = this.constellation?.category === 'finale' ? 3 : this.difficulty === 'master' ? 2 : 1;
      if (this.chaserTimer <= 0 && chaserCount < maxChasers) {
        this.chaserTimer = Math.max(4.5, 8.5 / intensity);
        this._spawnChaser(intensity);
      }
    }

    // Spawn Void Clouds in higher difficulty or finales
    if (this.difficulty === 'master' || this.constellation?.category === 'finale') {
      this.cloudTimer -= dt;
      if (this.cloudTimer <= 0 && this.voidClouds.length < 2) {
        this.cloudTimer = 10.5;
        this.voidClouds.push({
          x: this.arena.x + (0.2 + Math.random() * 0.6) * this.arena.w,
          y: this.arena.y + (0.2 + Math.random() * 0.6) * this.arena.h,
          r: 12,
          targetR: 62 + Math.random() * 22,
          life: 10,
          vx: (Math.random() - 0.5) * 24,
          vy: (Math.random() - 0.5) * 24,
        });
      }
    }

    this._stepEnemiesAndCollisions(dt);

    // Update void clouds
    for (let i = this.voidClouds.length - 1; i >= 0; i--) {
      const vc = this.voidClouds[i];
      vc.x += vc.vx * dt;
      vc.y += vc.vy * dt;
      vc.r += (vc.targetR - vc.r) * Math.min(1, dt * 2.2);
      vc.life -= dt;

      // Dashing through a Void Cloud disperses it!
      if (this.player.dashTimer > 0 && Math.hypot(this.player.x - vc.x, this.player.y - vc.y) < vc.r + 16) {
        this.score += 120;
        this.particles.burst(vc.x, vc.y, { count: 16, color: '#BCE0FF', speedMax: 160 });
        this.particles.floatingText(vc.x, vc.y, '+120 霧散！', '#BCE0FF', 0.95);
        audio.playStarlightCut();
        this.voidClouds.splice(i, 1);
        continue;
      }

      if (vc.life <= 0) this.voidClouds.splice(i, 1);
    }
  }

  _spawnMeteor(intensity) {
    const edge = Math.floor(Math.random() * 4);
    let x, y;
    const pad = 24;
    if (edge === 0) {
      x = Math.random() * this.width;
      y = -pad;
    } else if (edge === 1) {
      x = this.width + pad;
      y = Math.random() * this.height;
    } else if (edge === 2) {
      x = Math.random() * this.width;
      y = this.height + pad;
    } else {
      x = -pad;
      y = Math.random() * this.height;
    }

    // Aim across arena with slight randomness (never sniping unfairly at close range)
    const targetX = this.arena.x + (0.12 + Math.random() * 0.76) * this.arena.w;
    const targetY = this.arena.y + (0.12 + Math.random() * 0.76) * this.arena.h;
    const ang = Math.atan2(targetY - y, targetX - x);
    const spd = (92 + Math.random() * 68) * Math.min(1.55, intensity);

    const sides = 5 + Math.floor(Math.random() * 3);
    const verts = Array.from({ length: sides }, (_, i) => {
      const a = (Math.PI * 2 * i) / sides;
      const rad = 0.72 + Math.random() * 0.36;
      return { a, rad };
    });

    this.enemies.push({
      kind: 'meteor',
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      r: 12 + Math.random() * 7,
      rot: Math.random() * Math.PI * 2,
      rotSpd: (Math.random() - 0.5) * 4.5,
      verts,
      stunTimer: 0,
      grazed: false,
    });
  }

  _spawnChaser(intensity) {
    const leftSide = Math.random() < 0.5;
    const x = leftSide ? -24 : this.width + 24;
    const y = this.arena.y + Math.random() * this.arena.h;
    this.enemies.push({
      kind: 'chaser',
      x,
      y,
      vx: leftSide ? 70 : -70,
      vy: 0,
      r: 13,
      rot: 0,
      maxSpd: (98 + 26 * Math.min(1.5, intensity)),
      stunTimer: 0,
      grazed: false,
      life: 16,
    });
  }

  _stepEnemiesAndCollisions(dt) {
    const p = this.player;
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];

      if (e.stunTimer > 0) {
        e.stunTimer -= dt;
        e.vx *= Math.pow(0.2, dt);
        e.vy *= Math.pow(0.2, dt);
      } else if (e.kind === 'chaser') {
        const dx = p.x - e.x;
        const dy = p.y - e.y;
        const dist = Math.hypot(dx, dy) || 1;
        const steer = 2.4 * dt;
        e.vx += ((dx / dist) * e.maxSpd - e.vx) * steer;
        e.vy += ((dy / dist) * e.maxSpd - e.vy) * steer;
        e.rot = Math.atan2(e.vy, e.vx);
        e.life -= dt;
        if (e.life <= 0) {
          this.particles.burst(e.x, e.y, { count: 8, color: '#E84855', speedMax: 90 });
          this.enemies.splice(i, 1);
          continue;
        }
      } else {
        e.rot += e.rotSpd * dt;
      }

      e.x += e.vx * dt;
      e.y += e.vy * dt;

      // Cull off-screen meteors
      const margin = 80;
      if (
        e.kind === 'meteor' &&
        (e.x < -margin || e.x > this.width + margin || e.y < -margin || e.y > this.height + margin)
      ) {
        this.enemies.splice(i, 1);
        continue;
      }

      // Collision with player comet
      const dist = Math.hypot(p.x - e.x, p.y - e.y);
      const hitDist = p.r + e.r - 4;
      if (dist < hitDist) {
        if (p.dashTimer > 0) {
          // Invincible dash graze bonus!
          if (!e.grazed) {
            e.grazed = true;
            this.score += 60;
            this.particles.floatingText(p.x, p.y - 22, '+60 閃光回避', '#BCE0FF', 0.9);
          }
        } else if (p.invuln <= 0) {
          this._damagePlayer(e);
          this.enemies.splice(i, 1);
        }
      }
    }
  }

  _damagePlayer(enemy) {
    const p = this.player;
    p.hp -= 1;
    p.invuln = 1.45;
    this.damageTaken += 1;
    this.combo = 0;
    this.anchorIndex = null;

    this.shakeTime = 0.28;
    this.shakeMag = 9;
    this.hitStop = 0.045;
    audio.playDamage();
    haptic(45);

    this.particles.burst(enemy.x, enemy.y, { count: 22, color: '#E84855', speedMax: 230, size: 3 });
    this.particles.ring(p.x, p.y, { maxRadius: 110, color: '#E84855', lineWidth: 3, duration: 0.45 });
    this.particles.floatingText(p.x, p.y - 24, 'シールド破損!', '#FF8A8A', 1.05);

    // Push nearby threats back so player never gets double-hit unfairly
    for (const e of this.enemies) {
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < 150) {
        e.vx = (dx / dist) * 260;
        e.vy = (dy / dist) * 260;
      }
    }

    this._emitHud(true);
    if (p.hp <= 0) {
      this._triggerGameOver('星霊のシールドが砕け散りました');
    }
  }

  _updateQuizRound(dt) {
    const q = this.quiz;
    if (!q) return;

    q.timeLeft = Math.max(0, q.timeLeft - dt);

    // Gentle meteors during quiz gate action
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.enemies.length < 3) {
      this.spawnTimer = 2.0;
      this._spawnMeteor(0.78);
    }
    this._stepEnemiesAndCollisions(dt);

    // Check if player enters one of the 3 gates
    for (const gate of q.gates) {
      gate.phase += dt * 2.4;
      const dist = Math.hypot(this.player.x - gate.x, this.player.y - gate.y);
      if (dist <= gate.r + this.player.r) {
        this._resolveQuizChoice(gate.option);
        return;
      }
    }

    if (q.timeLeft <= 0) {
      this._resolveQuizChoice(null);
    }
  }

  _resolveQuizChoice(option) {
    const q = this.quiz;
    const isCorrect = option && option.id === q.target.id;
    q.chosen = option;
    q.correct = Boolean(isCorrect);
    this.phase = 'quiz_reveal';
    this.quizRevealTimer = 2.3;
    this.enemies = [];

    if (isCorrect) {
      this.score += 1000;
      if (this.player.hp < this.player.maxHp) this.player.hp += 1;
      audio.playConstellationComplete();
      haptic(35);
      this.particles.burst(this.player.x, this.player.y, { count: 28, color: '#E8C476', speedMax: 240 });
      this.particles.ring(this.player.x, this.player.y, { maxRadius: 150, color: '#E8C476', duration: 0.7 });
      this.particles.floatingText(this.player.x, this.player.y - 24, '+1000 星空鑑定 正解！', '#FFE08C', 1.2);
      this.callbacks.onStarBanner?.({
        title: `✦ 正解！ ${q.target.nameJa}（${q.target.nameEn}）`,
        detail: `${q.target.quizHint} — シールド回復＆+1000pt！`,
        accent: '#7EE0B5',
      });
    } else {
      audio.playWrong();
      haptic(25);
      this.callbacks.onStarBanner?.({
        title: `正解は「${q.target.nameJa}」`,
        detail: `見分け方: ${q.target.quizHint}`,
        accent: '#FFAE6B',
      });
    }

    this.callbacks.onQuizResult?.({
      constellationId: q.target.id,
      correct: q.correct,
    });
    this._emitHud(true);
  }

  _triggerGameOver(reason) {
    this.phase = 'gameover';
    this.input.setEnabled(false);
    this.callbacks.onGameOver?.({
      ...this._buildSummary(false),
      reason,
    });
  }

  _buildSummary(victory) {
    let rank = 'B';
    if (victory) {
      if (this.damageTaken === 0 && this.maxCombo >= 4) rank = 'S';
      else if (this.damageTaken <= 1) rank = 'A';
    }
    return {
      victory,
      mode: this.mode,
      seasonId: this.seasonId,
      difficulty: this.difficulty,
      score: this.score,
      maxCombo: this.maxCombo,
      starlightCuts: this.starlightCuts,
      damageTaken: this.damageTaken,
      wavesCleared: this.clearedInRun.length,
      clearedIds: [...this.clearedInRun],
      rank,
    };
  }

  _emitHud(force) {
    if (!this.callbacks.onHudUpdate) return;
    const completedEdges = this.edges.filter((e) => e.completed).length;
    this.callbacks.onHudUpdate({
      mode: this.mode,
      phase: this.phase,
      constellationName: this.phase === 'quiz' ? '？？？ 星空鑑定' : (this.constellation?.nameJa || ''),
      constellationEn: this.phase === 'quiz' ? 'QUIZ GATE' : (this.constellation?.nameEn || ''),
      score: this.score,
      combo: this.combo,
      hp: this.player.hp,
      maxHp: this.player.maxHp,
      timeLeft: this.phase === 'quiz' ? (this.quiz?.timeLeft ?? 0) : this.timeLeft,
      edgesDone: completedEdges,
      edgesTotal: this.edges.length,
      stageIndex: this.queueIndex + 1,
      stageTotal: this.queue.length,
      waveCount: this.waveCount,
      dashRatio: 1 - this.player.dashCooldown / this.player.dashMaxCooldown,
      pulseRatio: 1 - this.player.pulseCooldown / this.player.pulseMaxCooldown,
      force,
    });
  }

  // ======================== RENDERING ========================

  _render() {
    const ctx = this.ctx;
    ctx.save();

    // Screen shake transform
    if (this.shakeTime > 0) {
      const mag = this.shakeMag * (this.shakeTime / 0.25);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    const season = getSeasonById(this.seasonId);
    this.backdrop.draw(ctx, season.skyTint);

    // Draw constellation edges & guide lines
    this._drawConstellationEdges(ctx);

    // Draw Void Clouds (behind stars slightly dimmed)
    this._drawVoidClouds(ctx);

    // Draw Decoy Stars (Master Mode)
    this._drawDecoyStars(ctx);

    // Draw Real Constellation Stars
    this._drawConstellationStars(ctx);

    // Draw Quiz Gates if in Quiz phase
    if (this.phase === 'quiz' || this.phase === 'quiz_reveal') {
      this._drawQuizGates(ctx);
    }

    // Draw Active Star Tether Beam from anchored star to player
    if (this.phase === 'playing' && this.anchorIndex !== null) {
      this._drawActiveTether(ctx);
    }

    // Draw Enemies
    this._drawEnemies(ctx);

    // Draw Astra Pulse expanding ring fill
    if (this.pulseWave) {
      const a = Math.max(0, this.pulseWave.life / this.pulseWave.maxLife);
      ctx.save();
      const grad = ctx.createRadialGradient(
        this.pulseWave.x, this.pulseWave.y, this.pulseWave.r * 0.72,
        this.pulseWave.x, this.pulseWave.y, this.pulseWave.r
      );
      grad.addColorStop(0, 'rgba(232, 196, 118, 0)');
      grad.addColorStop(1, `rgba(232, 196, 118, ${a * 0.24})`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(this.pulseWave.x, this.pulseWave.y, this.pulseWave.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Draw Player Comet (except on attract title screen)
    if (this.phase !== 'attract') {
      this._drawPlayer(ctx);
    }

    // Draw Particles & floating popups
    this.particles.draw(ctx);

    // Draw subtle floating virtual joystick indicator on touch/drag
    if (this.phase === 'playing' || this.phase === 'quiz') {
      this._drawJoystick(ctx);
    }

    ctx.restore();
  }

  _drawConstellationEdges(ctx) {
    if (!this.edges.length) return;

    const showFullGuides =
      this.phase === 'attract' ||
      this.difficulty === 'learning' ||
      this.guideRevealTimer > 0;

    for (const e of this.edges) {
      const a = this.stars[e.a];
      const b = this.stars[e.b];
      if (!a || !b) continue;

      if (e.completed) {
        const tx = a.sx + (b.sx - a.sx) * e.animT;
        const ty = a.sy + (b.sy - a.sy) * e.animT;

        ctx.save();
        // Soft golden outer glow
        ctx.strokeStyle = this.phase === 'celebrate'
          ? 'rgba(246, 226, 179, 0.55)'
          : 'rgba(232, 196, 118, 0.30)';
        ctx.lineWidth = this.phase === 'celebrate' ? 8 : 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        // Crisp luminous starlight core
        ctx.strokeStyle = '#F7E7C4';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.restore();
      } else {
        // Check if this edge is directly connected to the current anchor star
        const fromAnchor = this.anchorIndex !== null && (e.a === this.anchorIndex || e.b === this.anchorIndex);

        let alpha = 0;
        if (this.difficulty === 'learning') {
          alpha = fromAnchor ? 0.55 : 0.24;
        } else if (this.difficulty === 'normal') {
          if (this.guideRevealTimer > 0) {
            alpha = Math.min(0.42, this.guideRevealTimer * 0.22);
          } else if (fromAnchor) {
            alpha = 0.28;
          } else {
            alpha = 0.11;
          }
        } else if (this.difficulty === 'master') {
          // Master mode: NO guides unless Astra Pulse is active!
          if (this.guideRevealTimer > 0) {
            alpha = Math.min(0.32, this.guideRevealTimer * 0.16);
          }
        }

        if (alpha > 0.01) {
          ctx.save();
          ctx.strokeStyle = fromAnchor
            ? `rgba(243, 221, 163, ${alpha})`
            : `rgba(176, 204, 238, ${alpha})`;
          ctx.lineWidth = fromAnchor ? 1.8 : 1.25;
          ctx.setLineDash([6, 8]);
          ctx.lineDashOffset = -this.time * 18;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    void showFullGuides;
  }

  _drawDecoyStars(ctx) {
    for (const d of this.decoyStars) {
      const spec = SPECTRAL_COLORS[d.spectral] || SPECTRAL_COLORS.A;
      const pulse = 0.85 + 0.15 * Math.sin(this.time * 2.5 + d.pulsePhase);
      const r = d.radius * pulse;

      const grad = ctx.createRadialGradient(d.sx, d.sy, 0, d.sx, d.sy, r * 3.2);
      grad.addColorStop(0, spec.core);
      grad.addColorStop(0.35, spec.glow);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(d.sx, d.sy, r * 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(d.sx, d.sy, r * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawConstellationStars(ctx) {
    for (const st of this.stars) {
      const spec = SPECTRAL_COLORS[st.spectral] || SPECTRAL_COLORS.A;
      const isAnchored = this.anchorIndex === st.index && this.phase === 'playing';
      const isValidNext =
        this.phase === 'playing' &&
        this.anchorIndex !== null &&
        this.edges.some(
          (e) =>
            !e.completed &&
            ((e.a === this.anchorIndex && e.b === st.index) || (e.b === this.anchorIndex && e.a === st.index))
        );
      const needsLink = this.phase === 'playing' && this._hasUncompletedEdges(st.index);

      const pulse = 0.88 + 0.12 * Math.sin(this.time * 3.1 + st.pulsePhase);
      const r = st.radius * pulse;

      // Target guide halo for valid next stars (Learning & Normal modes or when Pulse active)
      if (isValidNext && (this.difficulty !== 'master' || this.guideRevealTimer > 0)) {
        const ringR = r + 11 + Math.sin(this.time * 6) * 3.5;
        ctx.save();
        ctx.strokeStyle = 'rgba(243, 221, 163, 0.72)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(st.sx, st.sy, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (needsLink && this.difficulty !== 'master' && this.anchorIndex === null) {
        // Gentle inviting astrolabe ring on unlinked stars when not anchored
        ctx.save();
        ctx.strokeStyle = 'rgba(232, 196, 118, 0.34)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(st.sx, st.sy, r + 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (isAnchored) {
        ctx.save();
        ctx.strokeStyle = '#F6E2B3';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(st.sx, st.sy, r + 13, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Luminous spectral halo
      const haloR = r * (st.mag <= 1.2 ? 4.4 : 3.4);
      const grad = ctx.createRadialGradient(st.sx, st.sy, 0, st.sx, st.sy, haloR);
      grad.addColorStop(0, spec.core);
      grad.addColorStop(0.28, spec.glow);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(st.sx, st.sy, haloR, 0, Math.PI * 2);
      ctx.fill();

      // 4-point optical diffraction spikes for 1st/2nd magnitude bright stars
      if (st.mag <= 2.2 || st.ignited) {
        const spikeLen = st.mag <= 1.1 ? r * 3.1 : r * 2.1;
        ctx.save();
        ctx.strokeStyle = spec.core;
        ctx.globalAlpha = st.mag <= 1.1 ? 0.78 : 0.45;
        ctx.lineWidth = st.mag <= 1.1 ? 1.5 : 1.0;
        ctx.beginPath();
        ctx.moveTo(st.sx - spikeLen, st.sy);
        ctx.lineTo(st.sx + spikeLen, st.sy);
        ctx.moveTo(st.sx, st.sy - spikeLen);
        ctx.lineTo(st.sx, st.sy + spikeLen);
        ctx.stroke();
        ctx.restore();
      }

      // Crisp incandescent star core
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(st.sx, st.sy, r * 0.52, 0, Math.PI * 2);
      ctx.fill();

      // Educational Star Labels (hidden during Mystery Quiz so user identifies shape!)
      if (this.phase !== 'quiz' && this.phase !== 'attract') {
        const nearPlayer = Math.hypot(this.player.x - st.sx, this.player.y - st.sy) < 92;
        const showLabel =
          this.phase === 'celebrate' ||
          this.phase === 'quiz_reveal' ||
          this.difficulty === 'learning' ||
          this.guideRevealTimer > 0 ||
          st.ignited ||
          nearPlayer ||
          (st.notable && this.difficulty !== 'master');

        if (showLabel) {
          ctx.save();
          ctx.font = st.notable
            ? '600 11.5px "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif'
            : '500 10px "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          const labelY = st.sy + r + 8;
          ctx.fillStyle = 'rgba(4, 9, 18, 0.78)';
          ctx.fillText(st.nameJa, st.sx + 1, labelY + 1);
          ctx.fillStyle = st.notable ? '#F6E2B3' : 'rgba(218, 232, 248, 0.85)';
          ctx.fillText(st.nameJa, st.sx, labelY);
          ctx.restore();
        }
      }
    }
  }

  _drawActiveTether(ctx) {
    const anchor = this.stars[this.anchorIndex];
    if (!anchor) return;
    const p = this.player;

    ctx.save();
    const grad = ctx.createLinearGradient(anchor.sx, anchor.sy, p.x, p.y);
    grad.addColorStop(0, 'rgba(246, 226, 179, 0.92)');
    grad.addColorStop(1, 'rgba(188, 224, 255, 0.75)');

    ctx.strokeStyle = 'rgba(232, 196, 118, 0.25)';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(anchor.sx, anchor.sy);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();

    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([8, 5]);
    ctx.lineDashOffset = -this.time * 42;
    ctx.beginPath();
    ctx.moveTo(anchor.sx, anchor.sy);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.restore();
  }

  _drawVoidClouds(ctx) {
    for (const vc of this.voidClouds) {
      ctx.save();
      const grad = ctx.createRadialGradient(vc.x, vc.y, vc.r * 0.15, vc.x, vc.y, vc.r);
      grad.addColorStop(0, 'rgba(12, 6, 12, 0.86)');
      grad.addColorStop(0.68, 'rgba(32, 14, 22, 0.62)');
      grad.addColorStop(1, 'rgba(18, 8, 14, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(vc.x, vc.y, vc.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(232, 72, 85, 0.28)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 7]);
      ctx.beginPath();
      ctx.arc(vc.x, vc.y, vc.r * 0.84, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawEnemies(ctx) {
    for (const e of this.enemies) {
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.rot);

      if (e.kind === 'meteor') {
        // Volcanic obsidian meteor with ember rim
        const glow = ctx.createRadialGradient(0, 0, e.r * 0.3, 0, 0, e.r * 1.9);
        glow.addColorStop(0, 'rgba(232, 72, 85, 0.45)');
        glow.addColorStop(1, 'rgba(232, 72, 85, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, e.r * 1.9, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        e.verts.forEach((v, idx) => {
          const vx = Math.cos(v.a) * e.r * v.rad;
          const vy = Math.sin(v.a) * e.r * v.rad;
          if (idx === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        });
        ctx.closePath();
        ctx.fillStyle = '#1E1118';
        ctx.fill();
        ctx.strokeStyle = '#F06469';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Inner ember crack
        ctx.fillStyle = '#FF9166';
        ctx.beginPath();
        ctx.arc(0, 0, e.r * 0.24, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Eclipse Chaser — razor obsidian wisp dart
        const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, e.r * 2.1);
        glow.addColorStop(0, 'rgba(242, 95, 92, 0.55)');
        glow.addColorStop(1, 'rgba(242, 95, 92, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, e.r * 2.1, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(e.r * 1.35, 0);
        ctx.lineTo(-e.r * 0.8, -e.r * 0.85);
        ctx.lineTo(-e.r * 0.35, 0);
        ctx.lineTo(-e.r * 0.8, e.r * 0.85);
        ctx.closePath();
        ctx.fillStyle = '#241019';
        ctx.fill();
        ctx.strokeStyle = '#FF6F61';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  _drawQuizGates(ctx) {
    if (!this.quiz) return;
    for (const gate of this.quiz.gates) {
      const isCorrectReveal = this.phase === 'quiz_reveal' && gate.option.id === this.quiz.target.id;
      const isWrongChosen =
        this.phase === 'quiz_reveal' &&
        this.quiz.chosen &&
        gate.option.id === this.quiz.chosen.id &&
        !this.quiz.correct;

      const pulse = 1 + 0.06 * Math.sin(gate.phase);
      const r = gate.r * pulse;

      let ringColor = '#E8C476';
      let fillBg = 'rgba(10, 22, 42, 0.84)';
      if (isCorrectReveal) {
        ringColor = '#7EE0B5';
        fillBg = 'rgba(18, 62, 52, 0.88)';
      } else if (isWrongChosen) {
        ringColor = '#E84855';
        fillBg = 'rgba(64, 18, 28, 0.84)';
      }

      ctx.save();
      // Portal glow
      const grad = ctx.createRadialGradient(gate.x, gate.y, r * 0.2, gate.x, gate.y, r * 1.45);
      grad.addColorStop(0, isCorrectReveal ? 'rgba(126,224,181,0.32)' : 'rgba(232,196,118,0.24)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(gate.x, gate.y, r * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // Rotating astrolabe portal ring
      ctx.fillStyle = fillBg;
      ctx.beginPath();
      ctx.arc(gate.x, gate.y, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(gate.x, gate.y, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.translate(gate.x, gate.y);
      ctx.rotate(this.time * 0.6);
      ctx.strokeStyle = 'rgba(246, 226, 179, 0.45)';
      ctx.lineWidth = 1;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, r + 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Label inside gate
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#F7F9FC';
      ctx.font = '700 12px "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif';
      const label = gate.option.nameJa.replace('（北斗七星）', '');
      ctx.fillText(label, gate.x, gate.y - 5);
      ctx.fillStyle = 'rgba(232, 196, 118, 0.85)';
      ctx.font = '500 9.5px system-ui, sans-serif';
      ctx.fillText(gate.option.nameEn, gate.x, gate.y + 11);

      ctx.restore();
    }
  }

  _drawPlayer(ctx) {
    const p = this.player;

    // Blink softly during post-damage invulnerability (not during dash)
    const blinkOff = p.invuln > 0 && p.dashTimer <= 0 && Math.floor(this.time * 18) % 2 === 0;

    // Luminous comet ribbon trail
    if (p.trail.length > 1) {
      for (let i = 1; i < p.trail.length; i++) {
        const prev = p.trail[i - 1];
        const curr = p.trail[i];
        const t = 1 - i / p.trail.length;
        ctx.save();
        ctx.strokeStyle = curr.dash
          ? `rgba(143, 211, 255, ${t * 0.78})`
          : `rgba(243, 221, 163, ${t * 0.58})`;
        ctx.lineWidth = (curr.dash ? 9 : 6) * t;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(curr.x, curr.y);
        ctx.stroke();
        ctx.restore();
      }
    }

    if (blinkOff) return;

    ctx.save();
    ctx.translate(p.x, p.y);

    // Outer comet aura
    const auraR = p.dashTimer > 0 ? 34 : 25;
    const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, auraR);
    aura.addColorStop(0, p.dashTimer > 0 ? 'rgba(188, 224, 255, 0.9)' : 'rgba(246, 226, 179, 0.85)');
    aura.addColorStop(0.45, p.dashTimer > 0 ? 'rgba(125, 196, 255, 0.38)' : 'rgba(232, 196, 118, 0.25)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, auraR, 0, Math.PI * 2);
    ctx.fill();

    // Sleek starlight comet arrow / compass needle
    ctx.rotate(p.angle);
    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.lineTo(-9, -8.5);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-9, 8.5);
    ctx.closePath();
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = p.dashTimer > 0 ? '#7DC4FF' : '#E8C476';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.restore();
  }

  _drawJoystick(ctx) {
    const joy = this.input.getJoystickVisual();
    if (!joy) return;

    ctx.save();
    ctx.strokeStyle = 'rgba(232, 196, 118, 0.38)';
    ctx.fillStyle = 'rgba(10, 22, 42, 0.34)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(joy.originX, joy.originY, joy.maxRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(246, 226, 179, 0.78)';
    ctx.beginPath();
    ctx.arc(joy.knobX, joy.knobY, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
