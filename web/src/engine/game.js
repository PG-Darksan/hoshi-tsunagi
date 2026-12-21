/**
 * Core 60fps Canvas Action Engine for 星繋ぎの天球 (Astroweaver).
 * Supports:
 * 1. Global Constellation Weaving (with real Southern Hemisphere 180° inversion & country awareness)
 * 2. Solar System Orbit Action (8 orbiting planets + solar flares + planetary quiz flight)
 * 3. Deep-Sky Galaxies & Nebulae Liberation (8 iconic galaxies/nebulae rendered live & revealed node-by-node)
 * 4. Action Star Quiz Gates, Star Dash, Astra Pulse, & Starlight Cut enemy slicing
 */

import {
  CONSTELLATION_MAP,
  STANDARD_CONSTELLATIONS,
  SPECTRAL_COLORS,
  getSeasonById,
  getSpectralLabel,
} from '../data/constellations.js';
import {
  getConstellationName,
  getConstellationQuizHint,
  getStarName,
  getStarFact,
} from '../data/constellationI18n.js';
import {
  PLANETS,
  DEEP_SKY_OBJECTS,
  DEEP_SKY_MAP,
  getPlanetName,
  getDeepSkyName,
} from '../data/cosmos.js';
import { getCountryById, shouldInvertSky } from '../i18n/countries.js';
import { t, pickLoc } from '../i18n/locales.js';
import { audio, haptic } from './audio.js';
import { drawSun, drawPlanet, drawDeepSkyObject } from './cosmicRenderer.js';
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
    this.callbacks = callbacks;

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

    // Country & sky orientation
    this.country = getCountryById('jp');
    this.isSkyInverted = false;
    this.starScale = 1.0;

    // Engine mode & phase
    // mode: 'attract' | 'campaign' | 'endless' | 'practice' | 'solar_system' | 'deep_sky'
    // phase: 'attract' | 'playing' | 'celebrate' | 'quiz' | 'planet_quiz' | 'quiz_reveal' | 'paused' | 'gameover' | 'complete'
    this.mode = 'attract';
    this.phase = 'attract';
    this.difficulty = 'normal';
    this.running = false;
    this.lastTime = 0;
    this.time = 0;
    this.hitStop = 0;
    this.shakeTime = 0;
    this.shakeMag = 0;

    // Attract showcase
    this.attractList = ['orion', 'cygnus', 'crux', 'ursa_major', 'scorpius', 'cassiopeia'];
    this.attractIdx = 0;
    this.attractTimer = 0;

    // Run state
    this.queue = [];
    this.queueIndex = 0;
    this.waveCount = 0;
    this.seasonId = 'winter';
    this.constellation = null;
    this.deepSkyTarget = null;
    this.solarCourse = 'full';
    this.solarPlanets = []; // runtime orbiting planets
    this.solarNextIdx = 0;
    this.solarLinks = []; // [{ fromIdx, toIdx }]
    this.solarFlare = null; // { r, maxR, hit }
    this.solarFlareTimer = 6.5;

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
    this.pulseWave = null;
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

    // Sky entities
    this.stars = [];
    this.edges = [];
    this.decoyStars = [];
    this.anchorIndex = null;
    this.enemies = [];
    this.voidClouds = [];
    this.spawnTimer = 1.4;
    this.chaserTimer = 5.0;
    this.cloudTimer = 8.0;

    // Quiz state
    this.quiz = null;
    this.planetQuiz = null;
    this.quizRevealTimer = 0;

    this._hudAccum = 0;
    this._loop = this._loop.bind(this);
    this.resize();
  }

  setCountry(countryId) {
    this.country = getCountryById(countryId);
    if (this.phase === 'attract') {
      // Feature Southern Cross first when Southern Hemisphere country is selected!
      this.attractList =
        this.country.hemisphere === 'south'
          ? ['crux', 'orion', 'centaurus', 'scorpius', 'carina']
          : ['orion', 'cygnus', 'ursa_major', 'scorpius', 'cassiopeia', 'crux'];
      this.attractIdx = 0;
      this._loadAttractConstellation();
    } else if (this.constellation && (this.mode === 'campaign' || this.mode === 'endless' || this.mode === 'practice')) {
      this.isSkyInverted = shouldInvertSky(this.constellation, this.country);
      this._repositionConstellation();
    }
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
    this._updateSolarPositions(0);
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
    this.deepSkyTarget = null;
    this.solarPlanets = [];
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
    this.isSkyInverted = shouldInvertSky(this.constellation, this.country);
    this._buildSkyStars(this.constellation, false, 1.0);
    this.edges.forEach((e) => {
      e.completed = true;
      e.animT = 1;
    });
    this.stars.forEach((s) => {
      s.ignited = true;
    });
  }

  // ======================== MODE LAUNCHERS ========================

  startCampaignChapter(seasonId, difficulty = 'normal', startIndex = 0) {
    const season = getSeasonById(seasonId);
    this.mode = 'campaign';
    this.difficulty = difficulty;
    this.seasonId = seasonId;
    this.deepSkyTarget = null;
    this.solarPlanets = [];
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
    this.deepSkyTarget = null;
    this.solarPlanets = [];
    this.queue = [constellationId];
    this.queueIndex = 0;
    this._resetRunStats();
    this._loadStage(constellationId);
  }

  startEndless(difficulty = 'normal') {
    this.mode = 'endless';
    this.difficulty = difficulty;
    this.deepSkyTarget = null;
    this.solarPlanets = [];
    this.queue = this._shuffledConstellationIds();
    this.queueIndex = 0;
    this._resetRunStats();
    this._loadStage(this.queue[0]);
  }

  startSolarSystem(course = 'full', difficulty = 'normal') {
    this.mode = 'solar_system';
    this.solarCourse = course;
    this.difficulty = difficulty;
    this.seasonId = 'autumn';
    this.constellation = null;
    this.deepSkyTarget = null;
    this.stars = [];
    this.edges = [];
    this.decoyStars = [];
    this._resetRunStats();
    this._loadSolarSystemStage(course);
  }

  startDeepSky(objectId = null, difficulty = 'normal') {
    this.mode = 'deep_sky';
    this.difficulty = difficulty;
    this.constellation = null;
    this.solarPlanets = [];
    this.queue = objectId ? [objectId] : DEEP_SKY_OBJECTS.map((d) => d.id);
    this.queueIndex = 0;
    this._resetRunStats();
    this._loadDeepSkyStage(this.queue[0]);
  }

  _shuffledConstellationIds() {
    // Prioritize constellations visible in the player's selected country first!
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

  // ======================== STAGE LOADERS ========================

  _loadStage(constellationId) {
    const c = CONSTELLATION_MAP[constellationId];
    if (!c) return;
    this.constellation = c;
    this.deepSkyTarget = null;
    this.seasonId = c.season;
    this.isSkyInverted = shouldInvertSky(c, this.country);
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

    this._buildSkyStars(c, this.difficulty === 'master', 1.0);
    this._resetPlayerSpawn();

    this.spawnTimer = this.difficulty === 'learning' ? 2.4 : 1.5;
    this.chaserTimer = this.difficulty === 'learning' ? 99 : 6.0;
    this.cloudTimer = this.difficulty === 'master' || c.category === 'finale' ? 7.5 : 14.0;

    const invNote = this.isSkyInverted ? ` ・ ${t('southFlipNotice')}` : '';
    this.callbacks.onStarBanner?.({
      title: `${getConstellationName(c)}（${c.nameEn}）`,
      detail: `${t(`seasons.${c.season}.name`)} ・ ${c.brightestStar}${invNote}`,
      accent: getSeasonById(c.season).accent,
    });

    this._emitHud(true);
  }

  _loadSolarSystemStage(course) {
    this.phase = 'playing';
    this.input.setEnabled(true);
    this.input.reset();
    this.waveCount += 1;
    this.enemies = [];
    this.voidClouds = [];
    this.particles.clear();
    this.pulseWave = null;
    this.solarLinks = [];
    this.solarNextIdx = 0;
    this.solarFlare = null;
    this.solarFlareTimer = 6.0;
    this.planetQuiz = null;

    const chosen =
      course === 'inner'
        ? PLANETS.filter((p) => p.zone === 'inner')
        : course === 'outer'
          ? PLANETS.filter((p) => p.zone === 'outer')
          : PLANETS;

    const count = chosen.length;
    this.solarPlanets = chosen.map((p, idx) => {
      // Spread orbital rings cleanly across [0.24 .. 0.96] of arena radius
      const ringFrac = count <= 4 ? 0.30 + (idx / Math.max(1, count - 1)) * 0.64 : 0.22 + (idx / (count - 1)) * 0.74;
      const startAngle = -Math.PI * 0.5 + idx * 1.45 + 0.35;
      return {
        ...p,
        ringFrac,
        angle: startAngle,
        angularVel: p.orbitSpeed * (course === 'full' ? 0.55 : 0.72),
        sx: 0,
        sy: 0,
        scanned: false,
      };
    });

    this.timeLimit = course === 'full' ? 88 : 58;
    this.timeLeft = this.timeLimit;
    this._updateSolarPositions(0);

    // Spawn player at bottom edge outside the Sun
    this.player.x = this.width * 0.5;
    this.player.y = this.arena.y + this.arena.h * 0.94;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.dashTimer = 0;
    this.player.trail = [];
    this.player.invuln = 1.2;

    this.spawnTimer = 1.7;
    this.chaserTimer = 9.0;

    const first = this.solarPlanets[0];
    this.callbacks.onStarBanner?.({
      title: t('cosmosPlanetCardTitle'),
      detail: t('toastPlanetTarget', { name: getPlanetName(first), idx: 1, total: this.solarPlanets.length }),
      accent: '#E8C476',
    });

    this._emitHud(true);
  }

  _loadDeepSkyStage(objectId) {
    const obj = DEEP_SKY_MAP[objectId];
    if (!obj) return;
    this.deepSkyTarget = obj;
    this.constellation = null;
    this.seasonId = obj.dec < -35 ? 'southern' : 'summer';
    this.isSkyInverted = false;
    this.phase = 'playing';
    this.input.setEnabled(true);
    this.input.reset();

    this.waveCount += 1;
    this.anchorIndex = null;
    this.enemies = [];
    this.voidClouds = [];
    this.decoyStars = [];
    this.particles.clear();
    this.pulseWave = null;
    this.guideRevealTimer = 999;

    this.timeLimit = obj.timeLimit + (this.difficulty === 'learning' ? 14 : 0);
    this.timeLeft = this.timeLimit;

    // Build geometric Resonance Beacon Nodes orbiting the galaxy/nebula perimeter
    const n = obj.nodeCount || 6;
    const nodeStars = [];
    const nodeEdges = [];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.PI * 2 * i) / n;
      const rad = i % 2 === 0 ? 0.38 : 0.33;
      nodeStars.push({
        id: `node_${i}`,
        nameJa: `共鳴点 ${i + 1}`,
        nameEn: `Beacon ${i + 1}`,
        bayer: obj.messier,
        mag: 1.4,
        spectral: i % 2 === 0 ? 'B' : 'F',
        x: 0.5 + Math.cos(a) * rad,
        y: 0.5 + Math.sin(a) * rad,
        notable: false,
        fact: pickLoc(obj.summary),
        factEn: obj.summary.en,
      });
      nodeEdges.push([i, (i + 1) % n]);
    }
    // Add 1 cross-core resonance beam to reveal the heart!
    nodeEdges.push([0, Math.floor(n / 2)]);

    const cx = this.arena.x + this.arena.w * 0.5;
    const cy = this.arena.y + this.arena.h * 0.5;
    this.starScale = 1.0;
    this.stars = nodeStars.map((s, idx) => ({
      ...s,
      index: idx,
      sx: cx + (s.x - 0.5) * this.arena.w,
      sy: cy + (s.y - 0.5) * this.arena.h,
      ignited: false,
      visitedFact: true,
      pulsePhase: idx * 0.9,
      radius: 7.4,
    }));
    this.edges = nodeEdges.map(([a, b]) => ({ a, b, completed: false, animT: 0 }));

    this._resetPlayerSpawn();
    this.spawnTimer = 1.5;
    this.chaserTimer = 5.5;
    this.cloudTimer = 8.0;

    this.callbacks.onStarBanner?.({
      title: `${getDeepSkyName(obj)}`,
      detail: `${pickLoc(obj.category)} ・ ${obj.distance}`,
      accent: obj.accent,
    });

    this._emitHud(true);
  }

  _resetPlayerSpawn() {
    this.player.x = this.width * 0.5;
    this.player.y = this.arena.y + this.arena.h * 0.9;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.dashTimer = 0;
    this.player.trail = [];
    this.player.invuln = 1.1;
    this.particles.ring(this.player.x, this.player.y, {
      maxRadius: 90,
      color: '#E8C476',
      duration: 0.55,
    });
  }

  _buildSkyStars(c, withDecoys, scale = 1.0) {
    this.starScale = scale;
    const cx = this.arena.x + this.arena.w * 0.5;
    const cy = this.arena.y + this.arena.h * 0.5;
    const inv = this.isSkyInverted;

    this.stars = c.stars.map((s, idx) => {
      const nx = inv ? 1 - s.x : s.x;
      const ny = inv ? 1 - s.y : s.y;
      return {
        ...s,
        index: idx,
        sx: cx + (nx - 0.5) * this.arena.w * scale,
        sy: cy + (ny - 0.5) * this.arena.h * scale,
        ignited: false,
        visitedFact: false,
        pulsePhase: Math.random() * Math.PI * 2,
        radius: this._starRadiusFromMag(s.mag),
      };
    });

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
    const inv = this.mode !== 'deep_sky' && this.isSkyInverted;

    for (const s of this.stars) {
      const nx = inv ? 1 - s.x : s.x;
      const ny = inv ? 1 - s.y : s.y;
      s.sx = cx + (nx - 0.5) * this.arena.w * scale;
      s.sy = cy + (ny - 0.5) * this.arena.h * scale;
    }
    for (const d of this.decoyStars) {
      d.sx = this.arena.x + d.nx * this.arena.w;
      d.sy = this.arena.y + d.ny * this.arena.h;
    }
  }

  _updateSolarPositions(dt) {
    if (!this.solarPlanets.length) return;
    const cx = this.arena.x + this.arena.w * 0.5;
    const cy = this.arena.y + this.arena.h * 0.5;
    const rxBase = this.arena.w * 0.48;
    const ryBase = this.arena.h * 0.46;

    for (const p of this.solarPlanets) {
      p.angle += p.angularVel * dt;
      p.sx = cx + Math.cos(p.angle) * rxBase * p.ringFrac;
      p.sy = cy + Math.sin(p.angle) * ryBase * p.ringFrac;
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
    if (this.phase === 'playing' || this.phase === 'quiz' || this.phase === 'planet_quiz') {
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
    if (this.phase === 'paused') this.togglePause();
  }

  continueToNextWave() {
    if (this.mode === 'practice') {
      this.callbacks.onStageComplete?.(this._buildSummary(true));
      return;
    }

    if (this.mode === 'solar_system') {
      this.phase = 'complete';
      this.input.setEnabled(false);
      this.callbacks.onStageComplete?.(this._buildSummary(true));
      return;
    }

    if (this.mode === 'deep_sky') {
      this.queueIndex += 1;
      if (this.queueIndex >= this.queue.length) {
        this.phase = 'complete';
        this.input.setEnabled(false);
        this.callbacks.onStageComplete?.(this._buildSummary(true));
        return;
      }
      this._loadDeepSkyStage(this.queue[this.queueIndex]);
      return;
    }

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
    } else if (this.mode === 'solar_system') {
      this.phase = 'complete';
      this.input.setEnabled(false);
      this.callbacks.onStageComplete?.(this._buildSummary(true));
    }
  }

  _startQuizGateRound() {
    const pool = this.clearedInRun.filter((id) => CONSTELLATION_MAP[id]?.category === 'constellation');
    const targetId = pool.length
      ? pool[Math.floor(Math.random() * pool.length)]
      : this.constellation.id;
    const target = CONSTELLATION_MAP[targetId];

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
    this.isSkyInverted = shouldInvertSky(target, this.country);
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
      title: t('toastQuizStartTitle'),
      detail: t('toastQuizStartDesc'),
      accent: '#E8C476',
    });

    audio.playPulse();
    this._emitHud(true);
  }

  _startPlanetQuizBonus() {
    const target = this.solarPlanets[Math.floor(Math.random() * this.solarPlanets.length)];
    this.phase = 'planet_quiz';
    this.enemies = [];
    this.solarFlare = null;
    this.planetQuiz = {
      target,
      timeLeft: 14,
      chosen: null,
      correct: false,
    };
    this.player.invuln = 1.0;

    this.callbacks.onStarBanner?.({
      title: t('toastQuizStartTitle'),
      detail: pickLoc(target.quizClue),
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
    if (this.phase !== 'playing' && this.phase !== 'quiz' && this.phase !== 'planet_quiz') return;
    if (this.player.dashCooldown > 0) return;

    const mv = this.input.getMoveVector();
    let dx = mv.x;
    let dy = mv.y;

    if (!mv.active) {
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
    if (this.phase !== 'playing' && this.phase !== 'quiz' && this.phase !== 'planet_quiz') return;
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
    this.particles.floatingText(this.player.x, this.player.y - 28, t('toastPulse'), '#F6E2B3', 0.95);
  }

  _getSmartAssistDirection() {
    if (this.mode === 'solar_system' && this.phase === 'playing') {
      const target = this.solarPlanets[this.solarNextIdx];
      if (target) return { x: target.sx - this.player.x, y: target.sy - this.player.y };
    }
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
    if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);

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

    if (this.mode === 'solar_system') {
      this._updateSolarPositions(dt);
    }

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
      this.player.vx *= Math.pow(0.06, dt);
      this.player.vy *= Math.pow(0.06, dt);
      this.player.x += this.player.vx * dt;
      this.player.y += this.player.vy * dt;
      if (this.celebrateTimer <= 0) {
        if (this.mode === 'solar_system') {
          this._startPlanetQuizBonus();
        } else if (this.mode === 'deep_sky') {
          this.phase = 'paused';
          this.input.setEnabled(false);
          this.callbacks.onDeepSkyCleared?.({
            deepSky: this.deepSkyTarget,
            score: this.score,
            isLastStage: this.queueIndex >= this.queue.length - 1,
          });
        } else {
          this.phase = 'paused';
          this.input.setEnabled(false);
          this.callbacks.onConstellationCleared?.({
            constellation: this.constellation,
            score: this.score,
            combo: this.maxCombo,
            isLastStage: this.mode === 'practice' || (this.mode === 'campaign' && this.queueIndex === this.queue.length - 1),
            mode: this.mode,
          });
        }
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

    if (this.phase !== 'playing' && this.phase !== 'quiz' && this.phase !== 'planet_quiz') return;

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
        this._triggerGameOver(t('gameoverTime'));
        return;
      }
      if (this.mode === 'solar_system') {
        this._updateSolarGameplay(dt);
      } else {
        this._updateStarInteractions(dt);
        this._updateHazards(dt);
      }
    } else if (this.phase === 'quiz') {
      this._updateQuizRound(dt);
    } else if (this.phase === 'planet_quiz') {
      this._updatePlanetQuizRound(dt);
    }

    this._hudAccum += dt;
    if (this._hudAccum >= 0.08) {
      this._hudAccum = 0;
      this._emitHud(false);
    }
  }

  _updateSolarGameplay(dt) {
    const p = this.player;
    const cx = this.arena.x + this.arena.w * 0.5;
    const cy = this.arena.y + this.arena.h * 0.5;

    // Target planet scanning
    const target = this.solarPlanets[this.solarNextIdx];
    if (target) {
      const dist = Math.hypot(p.x - target.sx, p.y - target.sy);
      const hitR = target.visualRadius + (p.dashTimer > 0 ? 34 : 26);
      if (dist <= hitR) {
        target.scanned = true;
        this.combo += 1;
        this.comboTimer = 6.5;
        if (this.combo > this.maxCombo) this.maxCombo = this.combo;

        const pts = 220 * Math.min(this.combo, 8);
        this.score += pts;
        this.clearedInRun.push(`planet:${target.id}`);

        if (this.solarNextIdx > 0) {
          const prev = this.solarPlanets[this.solarNextIdx - 1];
          this.solarLinks.push({ fromIdx: this.solarNextIdx - 1, toIdx: this.solarNextIdx });
          this.particles.beamSparks(prev.sx, prev.sy, target.sx, target.sy, target.accent, 22);
          this._checkStarlightCut({ sx: prev.sx, sy: prev.sy }, { sx: target.sx, sy: target.sy });
        }

        audio.playBeamLock(this.combo);
        haptic(20);
        this.hitStop = 0.032;
        this.shakeTime = 0.14;
        this.shakeMag = 4.5;
        this.particles.burst(target.sx, target.sy, { count: 20, color: target.accent, speedMax: 190 });
        this.particles.ring(target.sx, target.sy, { maxRadius: 72, color: target.accent, duration: 0.5 });
        this.particles.floatingText(target.sx, target.sy - target.visualRadius - 12, `+${pts} ${getPlanetName(target)}`, target.accent, 1.08);

        this.callbacks.onPlanetScanned?.(target.id);
        this.callbacks.onStarBanner?.({
          title: `✦ ${getPlanetName(target)} — ${pickLoc(target.type)}`,
          detail: `${target.distSun} ・ ${pickLoc(target.summary)}`,
          accent: target.accent,
        });

        this.solarNextIdx += 1;
        if (this.solarNextIdx >= this.solarPlanets.length) {
          this._completeSolarStage();
          return;
        }
        this._emitHud(true);
      }
    }

    // Periodic Solar Flare shockwave radiating from the Sun (dodge with Dash or move outside!)
    this.solarFlareTimer -= dt;
    if (!this.solarFlare && this.solarFlareTimer <= 0) {
      this.solarFlareTimer = this.difficulty === 'learning' ? 11.0 : 7.5;
      this.solarFlare = {
        r: 22,
        maxR: Math.max(this.arena.w, this.arena.h) * 0.56,
        speed: 118,
      };
      audio.playPulse();
    }
    if (this.solarFlare) {
      this.solarFlare.r += this.solarFlare.speed * dt;
      const distToSun = Math.hypot(p.x - cx, p.y - cy);
      if (Math.abs(distToSun - this.solarFlare.r) < 11) {
        if (p.dashTimer > 0) {
          this.score += 40;
        } else if (p.invuln <= 0) {
          this._damagePlayer({ x: p.x, y: p.y });
        }
      }
      if (this.solarFlare.r >= this.solarFlare.maxR) {
        this.solarFlare = null;
      }
    }

    // Gentle asteroids
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.enemies.length < 5) {
      this.spawnTimer = this.difficulty === 'learning' ? 2.4 : 1.55;
      this._spawnMeteor(0.88);
    }
    this._stepEnemiesAndCollisions(dt);
  }

  _completeSolarStage() {
    this.phase = 'celebrate';
    this.celebrateTimer = 1.5;
    this.enemies = [];
    this.solarFlare = null;

    const timeBonus = Math.round(this.timeLeft * 20);
    this.score += 600 + timeBonus;
    audio.playConstellationComplete();
    haptic(45);

    const cx = this.arena.x + this.arena.w * 0.5;
    const cy = this.arena.y + this.arena.h * 0.5;
    this.particles.ring(cx, cy, {
      maxRadius: Math.max(this.arena.w, this.arena.h) * 0.65,
      color: '#E8C476',
      lineWidth: 3.2,
      duration: 0.9,
    });
    this._emitHud(true);
  }

  _updatePlanetQuizRound(dt) {
    const pq = this.planetQuiz;
    if (!pq) return;
    pq.timeLeft = Math.max(0, pq.timeLeft - dt);

    // Gentle meteors
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.enemies.length < 3) {
      this.spawnTimer = 2.2;
      this._spawnMeteor(0.72);
    }
    this._stepEnemiesAndCollisions(dt);

    // Check if player flies into any planet
    for (const pl of this.solarPlanets) {
      const d = Math.hypot(this.player.x - pl.sx, this.player.y - pl.sy);
      if (d <= pl.visualRadius + this.player.r + 12) {
        const ok = pl.id === pq.target.id;
        pq.chosen = pl;
        pq.correct = ok;
        this.phase = 'quiz_reveal';
        this.quizRevealTimer = 2.4;
        this.enemies = [];
        if (ok) {
          this.score += 1000;
          audio.playConstellationComplete();
          haptic(38);
          this.particles.burst(pl.sx, pl.sy, { count: 28, color: pl.accent, speedMax: 240 });
          this.particles.floatingText(pl.sx, pl.sy - 28, t('toastQuizOk'), '#FFE08C', 1.2);
          this.callbacks.onStarBanner?.({
            title: t('toastQuizCorrectTitle', { name: getPlanetName(pq.target) }),
            detail: pickLoc(pq.target.summary),
            accent: '#7EE0B5',
          });
        } else {
          audio.playWrong();
          haptic(25);
          this.callbacks.onStarBanner?.({
            title: t('toastQuizWrongTitle', { name: getPlanetName(pq.target) }),
            detail: pickLoc(pq.target.summary),
            accent: '#FFAE6B',
          });
        }
        this._emitHud(true);
        return;
      }
    }

    if (pq.timeLeft <= 0) {
      this.phase = 'quiz_reveal';
      this.quizRevealTimer = 2.1;
      audio.playWrong();
      this.callbacks.onStarBanner?.({
        title: t('toastQuizWrongTitle', { name: getPlanetName(pq.target) }),
        detail: pickLoc(pq.target.summary),
        accent: '#FFAE6B',
      });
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

    p.x = clamp(p.x, 20, this.width - 20);
    p.y = clamp(p.y, 76, this.height - 28);

    p.trail.unshift({ x: p.x, y: p.y, dash: p.dashTimer > 0 });
    if (p.trail.length > 22) p.trail.pop();
  }

  _hasUncompletedEdges(starIdx) {
    return this.edges.some((e) => !e.completed && (e.a === starIdx || e.b === starIdx));
  }

  _updateStarInteractions(dt) {
    const p = this.player;
    const captureRadius = p.dashTimer > 0 ? 38 : 31;

    for (const st of this.stars) {
      const d = Math.hypot(p.x - st.sx, p.y - st.sy);
      if (d <= captureRadius + st.radius * 0.5) {
        this._handleTouchStar(st);
        break;
      }
    }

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
        this.particles.floatingText(dec.sx, dec.sy - 18, t('toastWrongStar'), '#FF8E8E', 0.95);
      }
    }
  }

  _handleTouchStar(st) {
    const idx = st.index;

    if (!st.visitedFact) {
      st.visitedFact = true;
      if (st.notable || st.mag <= 2.2) {
        const spec = SPECTRAL_COLORS[st.spectral] || SPECTRAL_COLORS.A;
        this.callbacks.onStarBanner?.({
          title: `★ ${getStarName(st)}（${st.bayer} ・ mag ${st.mag.toFixed(1)}）`,
          detail: `${getStarFact(st)} — ${getSpectralLabel(st.spectral)}`,
          accent: spec.glow,
        });
      }
    }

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

    if (this.anchorIndex === idx) return;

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
        this.combo > 1 ? `+${pts}  ${t('hudCombo', { n: this.combo })}` : `+${pts}`,
        '#F6E2B3',
        this.combo > 2 ? 1.1 : 0.98
      );

      this._checkStarlightCut(fromStar, st);

      if (this.edges.every((e) => e.completed)) {
        this._completeConstellation();
        return;
      }

      this.anchorIndex = this._hasUncompletedEdges(idx) ? idx : null;
      this._emitHud(true);
    } else if (this._hasUncompletedEdges(idx)) {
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
        this.particles.floatingText(e.x, e.y - 16, t('toastCut'), '#FFE08C', 1.12);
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

    for (const e of this.enemies) {
      this.score += 80;
      this.particles.burst(e.x, e.y, { count: 14, color: '#F6E2B3', speedMax: 160 });
    }
    this.enemies = [];
    this.voidClouds = [];

    const timeBonus = Math.round(this.timeLeft * 20);
    this.score += 500 + timeBonus;
    if (this.player.hp < this.player.maxHp) {
      this.player.hp += 1;
      this.particles.floatingText(this.player.x, this.player.y - 30, t('toastShieldUp'), '#7EE0B5', 1.05);
    }

    const clearedKey = this.mode === 'deep_sky' ? `deepsky:${this.deepSkyTarget.id}` : this.constellation.id;
    if (!this.clearedInRun.includes(clearedKey)) {
      this.clearedInRun.push(clearedKey);
    }

    for (const st of this.stars) {
      st.ignited = true;
      const glow = this.mode === 'deep_sky'
        ? this.deepSkyTarget.accent
        : (SPECTRAL_COLORS[st.spectral]?.glow || '#F6E2B3');
      this.particles.burst(st.sx, st.sy, { count: 16, color: glow, speedMax: 190, life: 0.9 });
      this.particles.ring(st.sx, st.sy, { maxRadius: 84, color: glow, duration: 0.75 });
    }

    const cx = this.arena.x + this.arena.w * 0.5;
    const cy = this.arena.y + this.arena.h * 0.5;
    this.particles.ring(cx, cy, {
      maxRadius: Math.max(this.arena.w, this.arena.h) * 0.72,
      color: this.mode === 'deep_sky' ? this.deepSkyTarget.accent : '#E8C476',
      lineWidth: 3.5,
      duration: 1.05,
    });

    this.shakeTime = 0.25;
    this.shakeMag = 6;
    audio.playConstellationComplete();
    haptic(45);

    const titleName = this.mode === 'deep_sky'
      ? getDeepSkyName(this.deepSkyTarget)
      : getConstellationName(this.constellation);

    this.callbacks.onStarBanner?.({
      title: `✦ ${titleName}`,
      detail: `+${500 + timeBonus} pt`,
      accent: '#E8C476',
    });

    this._emitHud(true);
  }

  _updateHazards(dt) {
    const diffScale = this.difficulty === 'learning' ? 0.62 : this.difficulty === 'normal' ? 1.0 : 1.28;
    const waveScale = 1 + Math.min(0.85, (this.waveCount - 1) * 0.14);
    const finaleBoost = this.constellation?.category === 'finale' || this.mode === 'deep_sky' ? 1.18 : 1.0;
    const intensity = diffScale * waveScale * finaleBoost;

    this.spawnTimer -= dt;
    const maxMeteors = Math.round(4 + intensity * 3.5);
    if (this.spawnTimer <= 0 && this.enemies.length < maxMeteors) {
      this.spawnTimer = Math.max(0.55, (1.85 / intensity) * (0.75 + Math.random() * 0.5));
      this._spawnMeteor(intensity);
    }

    if (this.difficulty !== 'learning' || this.waveCount >= 3) {
      this.chaserTimer -= dt;
      const chaserCount = this.enemies.filter((e) => e.kind === 'chaser').length;
      const maxChasers = this.constellation?.category === 'finale' ? 3 : this.difficulty === 'master' ? 2 : 1;
      if (this.chaserTimer <= 0 && chaserCount < maxChasers) {
        this.chaserTimer = Math.max(4.5, 8.5 / intensity);
        this._spawnChaser(intensity);
      }
    }

    if (this.difficulty === 'master' || this.constellation?.category === 'finale' || this.mode === 'deep_sky') {
      this.cloudTimer -= dt;
      if (this.cloudTimer <= 0 && this.voidClouds.length < 2) {
        this.cloudTimer = 10.5;
        this.voidClouds.push({
          x: this.arena.x + (0.2 + Math.random() * 0.6) * this.arena.w,
          y: this.arena.y + (0.2 + Math.random() * 0.6) * this.arena.h,
          r: 12,
          targetR: 60 + Math.random() * 20,
          life: 10,
          vx: (Math.random() - 0.5) * 24,
          vy: (Math.random() - 0.5) * 24,
        });
      }
    }

    this._stepEnemiesAndCollisions(dt);

    for (let i = this.voidClouds.length - 1; i >= 0; i--) {
      const vc = this.voidClouds[i];
      vc.x += vc.vx * dt;
      vc.y += vc.vy * dt;
      vc.r += (vc.targetR - vc.r) * Math.min(1, dt * 2.2);
      vc.life -= dt;

      if (this.player.dashTimer > 0 && Math.hypot(this.player.x - vc.x, this.player.y - vc.y) < vc.r + 16) {
        this.score += 120;
        this.particles.burst(vc.x, vc.y, { count: 16, color: '#BCE0FF', speedMax: 160 });
        this.particles.floatingText(vc.x, vc.y, t('toastDisperse'), '#BCE0FF', 0.95);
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

    const targetX = this.arena.x + (0.12 + Math.random() * 0.76) * this.arena.w;
    const targetY = this.arena.y + (0.12 + Math.random() * 0.76) * this.arena.h;
    const ang = Math.atan2(targetY - y, targetX - x);
    const spd = (92 + Math.random() * 68) * Math.min(1.55, intensity);

    const sides = 5 + Math.floor(Math.random() * 3);
    const verts = Array.from({ length: sides }, (_, i) => ({
      a: (Math.PI * 2 * i) / sides,
      rad: 0.72 + Math.random() * 0.36,
    }));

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
      maxSpd: 98 + 26 * Math.min(1.5, intensity),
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

      const margin = 80;
      if (
        e.kind === 'meteor' &&
        (e.x < -margin || e.x > this.width + margin || e.y < -margin || e.y > this.height + margin)
      ) {
        this.enemies.splice(i, 1);
        continue;
      }

      const dist = Math.hypot(p.x - e.x, p.y - e.y);
      if (dist < p.r + e.r - 4) {
        if (p.dashTimer > 0) {
          if (!e.grazed) {
            e.grazed = true;
            this.score += 60;
            this.particles.floatingText(p.x, p.y - 22, t('toastGraze'), '#BCE0FF', 0.9);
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
    this.particles.floatingText(p.x, p.y - 24, t('toastShieldBreak'), '#FF8A8A', 1.05);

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
      this._triggerGameOver(t('gameoverShield'));
    }
  }

  _updateQuizRound(dt) {
    const q = this.quiz;
    if (!q) return;

    q.timeLeft = Math.max(0, q.timeLeft - dt);
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.enemies.length < 3) {
      this.spawnTimer = 2.0;
      this._spawnMeteor(0.78);
    }
    this._stepEnemiesAndCollisions(dt);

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

    const targetName = getConstellationName(q.target);
    const hint = getConstellationQuizHint(q.target);

    if (isCorrect) {
      this.score += 1000;
      if (this.player.hp < this.player.maxHp) this.player.hp += 1;
      audio.playConstellationComplete();
      haptic(35);
      this.particles.burst(this.player.x, this.player.y, { count: 28, color: '#E8C476', speedMax: 240 });
      this.particles.ring(this.player.x, this.player.y, { maxRadius: 150, color: '#E8C476', duration: 0.7 });
      this.particles.floatingText(this.player.x, this.player.y - 24, t('toastQuizOk'), '#FFE08C', 1.2);
      this.callbacks.onStarBanner?.({
        title: t('toastQuizCorrectTitle', { name: targetName }),
        detail: `${hint} — +1000 pt`,
        accent: '#7EE0B5',
      });
    } else {
      audio.playWrong();
      haptic(25);
      this.callbacks.onStarBanner?.({
        title: t('toastQuizWrongTitle', { name: targetName }),
        detail: hint,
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

    let name = '';
    let sub = '';
    let progressText = '';
    let objectiveText = '';
    let timeVal = this.timeLeft;
    const remainingEdges = Math.max(0, this.edges.length - completedEdges);

    if (this.phase === 'quiz') {
      name = t('hudQuizTitle');
      sub = t('hudQuizSub');
      progressText = t('hudQuizAction');
      objectiveText = t('objQuiz');
      timeVal = this.quiz?.timeLeft ?? 0;
    } else if (this.phase === 'planet_quiz') {
      name = t('hudQuizTitle');
      sub = 'PLANET QUIZ';
      progressText = t('hudQuizAction');
      objectiveText = t('objPlanetQuiz');
      timeVal = this.planetQuiz?.timeLeft ?? 0;
    } else if (this.mode === 'solar_system') {
      const nextP = this.solarPlanets[this.solarNextIdx];
      name = nextP ? getPlanetName(nextP) : t('cosmosPlanetCardTitle');
      sub = 'SOLAR SYSTEM';
      progressText = t('hudPlanets', { done: this.solarNextIdx, total: this.solarPlanets.length });
      objectiveText = nextP ? t('objSolar', { name: `${nextP.order}. ${getPlanetName(nextP)}` }) : '';
    } else if (this.mode === 'deep_sky' && this.deepSkyTarget) {
      name = getDeepSkyName(this.deepSkyTarget);
      sub = `${this.deepSkyTarget.messier} · ${this.deepSkyTarget.distance}`;
      progressText = t('hudNodes', { done: completedEdges, total: this.edges.length });
      objectiveText =
        this.anchorIndex === null
          ? t('objConstStart')
          : t('objDeepSky', { rem: remainingEdges });
    } else if (this.constellation) {
      name = getConstellationName(this.constellation);
      sub = this.isSkyInverted ? `${this.constellation.nameEn} · SOUTH` : this.constellation.nameEn;
      progressText = t('hudEdges', { done: completedEdges, total: this.edges.length });
      objectiveText =
        this.anchorIndex === null
          ? t('objConstStart')
          : t('objConstLink', { rem: remainingEdges });
    }

    this.callbacks.onHudUpdate({
      mode: this.mode,
      phase: this.phase,
      constellationName: name,
      constellationEn: sub,
      progressText,
      objectiveText,
      score: this.score,
      combo: this.combo,
      hp: this.player.hp,
      maxHp: this.player.maxHp,
      timeLeft: timeVal,
      dashRatio: 1 - this.player.dashCooldown / this.player.dashMaxCooldown,
      pulseRatio: 1 - this.player.pulseCooldown / this.player.pulseMaxCooldown,
      force,
    });
  }

  // ======================== RENDERING ========================

  _render() {
    const ctx = this.ctx;
    ctx.save();

    if (this.shakeTime > 0) {
      const mag = this.shakeMag * (this.shakeTime / 0.25);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    const season = getSeasonById(this.seasonId);
    this.backdrop.draw(ctx, season.skyTint);

    if (this.mode === 'solar_system') {
      this._drawSolarSystemArena(ctx);
    } else {
      if (this.mode === 'deep_sky' && this.deepSkyTarget) {
        this._drawDeepSkyBackdrop(ctx);
      }
      this._drawConstellationEdges(ctx);
      this._drawVoidClouds(ctx);
      this._drawDecoyStars(ctx);
      this._drawConstellationStars(ctx);
    }

    if (this.phase === 'quiz' || this.phase === 'quiz_reveal') {
      this._drawQuizGates(ctx);
    }

    if (this.phase === 'playing' && this.mode !== 'solar_system' && this.anchorIndex !== null) {
      this._drawActiveTether(ctx);
    }

    this._drawEnemies(ctx);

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

    if (this.phase === 'playing') {
      this._drawOnboardingGuides(ctx);
    }

    if (this.phase !== 'attract') {
      this._drawPlayer(ctx);
    }

    this.particles.draw(ctx);

    if (this.phase === 'playing' || this.phase === 'quiz' || this.phase === 'planet_quiz') {
      this._drawJoystick(ctx);
    }

    ctx.restore();
  }

  _drawOnboardingGuides(ctx) {
    if (this.difficulty === 'master') return;

    let targetX = null;
    let targetY = null;
    let offsetY = 26;
    let label = '';

    if (this.mode === 'solar_system') {
      if (this.solarNextIdx < 2 && this.solarPlanets[this.solarNextIdx]) {
        const pl = this.solarPlanets[this.solarNextIdx];
        targetX = pl.sx;
        targetY = pl.sy;
        offsetY = pl.visualRadius + 24;
        label = t('canvasHintPlanet');
      }
    } else {
      const done = this.edges.filter((e) => e.completed).length;
      if (done < 2 || this.difficulty === 'learning') {
        if (this.anchorIndex === null) {
          // Point to nearest unlinked star to the player
          let best = null;
          let bestD = Infinity;
          for (const st of this.stars) {
            if (!this._hasUncompletedEdges(st.index)) continue;
            const d = Math.hypot(st.sx - this.player.x, st.sy - this.player.y);
            if (d < bestD) {
              bestD = d;
              best = st;
            }
          }
          if (best && (done < 2 || this.difficulty === 'learning')) {
            targetX = best.sx;
            targetY = best.sy;
            offsetY = best.radius + 22;
            label = t('canvasHintStep1');
          }
        } else if (done < 2) {
          // Point to nearest valid neighbor star from active anchor
          const edge = this.edges.find(
            (e) => !e.completed && (e.a === this.anchorIndex || e.b === this.anchorIndex)
          );
          if (edge) {
            const nextIdx = edge.a === this.anchorIndex ? edge.b : edge.a;
            const st = this.stars[nextIdx];
            if (st) {
              targetX = st.sx;
              targetY = st.sy;
              offsetY = st.radius + 24;
              label = t('canvasHintStep2');
            }
          }
        }
      }
    }

    if (targetX === null || !label) return;

    const bob = Math.sin(this.time * 5.2) * 4;
    const py = targetY - offsetY + bob;

    ctx.save();
    ctx.font = '700 11px "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif';
    const textW = ctx.measureText(label).width;
    const padX = 10;
    const boxW = textW + padX * 2;
    const boxH = 22;
    const bx = clamp(targetX - boxW * 0.5, 10, this.width - boxW - 10);
    const by = Math.max(96, py - boxH);

    // Pill background
    ctx.fillStyle = 'rgba(232, 196, 118, 0.94)';
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 11);
    ctx.fill();

    // Pointer triangle
    const tipX = clamp(targetX, bx + 12, bx + boxW - 12);
    ctx.beginPath();
    ctx.moveTo(tipX - 5, by + boxH - 1);
    ctx.lineTo(tipX + 5, by + boxH - 1);
    ctx.lineTo(tipX, by + boxH + 6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#091426';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, bx + boxW * 0.5, by + boxH * 0.5 + 0.5);
    ctx.restore();
  }

  _drawSolarSystemArena(ctx) {
    const cx = this.arena.x + this.arena.w * 0.5;
    const cy = this.arena.y + this.arena.h * 0.5;
    const rxBase = this.arena.w * 0.48;
    const ryBase = this.arena.h * 0.46;

    // Elliptical orbital tracks
    for (let i = 0; i < this.solarPlanets.length; i++) {
      const pl = this.solarPlanets[i];
      const isTarget = this.phase === 'playing' && i === this.solarNextIdx;
      ctx.save();
      ctx.strokeStyle = isTarget
        ? 'rgba(246, 226, 179, 0.52)'
        : pl.scanned
          ? 'rgba(232, 196, 118, 0.22)'
          : 'rgba(162, 182, 212, 0.14)';
      ctx.lineWidth = isTarget ? 1.8 : 1;
      if (isTarget) ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rxBase * pl.ringFrac, ryBase * pl.ringFrac, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Glowing links between scanned consecutive planets
    for (const link of this.solarLinks) {
      const a = this.solarPlanets[link.fromIdx];
      const b = this.solarPlanets[link.toIdx];
      if (!a || !b) continue;
      ctx.save();
      ctx.strokeStyle = 'rgba(232, 196, 118, 0.30)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(a.sx, a.sy);
      ctx.lineTo(b.sx, b.sy);
      ctx.stroke();
      ctx.strokeStyle = '#F7E7C4';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(a.sx, a.sy);
      ctx.lineTo(b.sx, b.sy);
      ctx.stroke();
      ctx.restore();
    }

    // Active tether from last scanned planet to player comet
    if (this.phase === 'playing' && this.solarNextIdx > 0 && this.solarNextIdx < this.solarPlanets.length) {
      const prev = this.solarPlanets[this.solarNextIdx - 1];
      ctx.save();
      ctx.strokeStyle = 'rgba(246, 226, 179, 0.65)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([7, 6]);
      ctx.lineDashOffset = -this.time * 40;
      ctx.beginPath();
      ctx.moveTo(prev.sx, prev.sy);
      ctx.lineTo(this.player.x, this.player.y);
      ctx.stroke();
      ctx.restore();
    }

    // Expanding Solar Flare wave
    if (this.solarFlare) {
      ctx.save();
      ctx.strokeStyle = 'rgba(242, 126, 78, 0.72)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(cx, cy, this.solarFlare.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 214, 132, 0.34)';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(cx, cy, this.solarFlare.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Central Sun
    drawSun(ctx, cx, cy, Math.min(24, this.arena.w * 0.068), this.time);

    // Draw all orbiting planets
    for (let i = 0; i < this.solarPlanets.length; i++) {
      const pl = this.solarPlanets[i];
      const isTarget = this.phase === 'playing' && i === this.solarNextIdx;
      const isQuizRevealCorrect =
        this.phase === 'quiz_reveal' && this.planetQuiz && this.planetQuiz.target.id === pl.id;

      const scaleFactor = this.arena.w < 340 ? 0.8 : 1.0;
      const pr = pl.visualRadius * scaleFactor;

      if (isTarget || isQuizRevealCorrect) {
        const ringR = pr + 10 + Math.sin(this.time * 6) * 3.5;
        ctx.save();
        ctx.strokeStyle = isQuizRevealCorrect ? '#7EE0B5' : '#F6E2B3';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(pl.sx, pl.sy, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      drawPlanet(ctx, pl.id, pl.sx, pl.sy, pr, this.time);

      // Planet label (shown in playing and quiz so user can fly to the right named planet!)
      ctx.save();
      ctx.font = isTarget
        ? '700 11.5px "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif'
        : '600 10.5px "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const label = `${pl.order}. ${getPlanetName(pl)}`;
      const ly = pl.sy + pr + 7;
      ctx.fillStyle = 'rgba(4, 9, 18, 0.82)';
      ctx.fillText(label, pl.sx + 1, ly + 1);
      ctx.fillStyle = isTarget ? '#F6E2B3' : pl.scanned ? '#BCE0FF' : '#E2ECFA';
      ctx.fillText(label, pl.sx, ly);
      ctx.restore();
    }
  }

  _drawDeepSkyBackdrop(ctx) {
    const cx = this.arena.x + this.arena.w * 0.5;
    const cy = this.arena.y + this.arena.h * 0.5;
    const done = this.edges.filter((e) => e.completed).length;
    const ratio = this.edges.length ? done / this.edges.length : 1;
    const reveal = this.phase === 'celebrate' ? 1.0 : 0.34 + 0.66 * ratio;
    const size = Math.min(this.arena.w, this.arena.h) * 0.38;
    drawDeepSkyObject(ctx, this.deepSkyTarget.renderKind, cx, cy, size, this.time, reveal);
  }

  _drawConstellationEdges(ctx) {
    if (!this.edges.length) return;

    for (const e of this.edges) {
      const a = this.stars[e.a];
      const b = this.stars[e.b];
      if (!a || !b) continue;

      if (e.completed) {
        const tx = a.sx + (b.sx - a.sx) * e.animT;
        const ty = a.sy + (b.sy - a.sy) * e.animT;

        ctx.save();
        ctx.strokeStyle = this.phase === 'celebrate'
          ? 'rgba(246, 226, 179, 0.55)'
          : 'rgba(232, 196, 118, 0.30)';
        ctx.lineWidth = this.phase === 'celebrate' ? 8 : 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        ctx.strokeStyle = '#F7E7C4';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.restore();
      } else {
        const fromAnchor = this.anchorIndex !== null && (e.a === this.anchorIndex || e.b === this.anchorIndex);

        let alpha = 0;
        if (this.mode === 'deep_sky' || this.difficulty === 'learning') {
          alpha = fromAnchor ? 0.58 : 0.25;
        } else if (this.difficulty === 'normal') {
          if (this.guideRevealTimer > 0) alpha = Math.min(0.42, this.guideRevealTimer * 0.22);
          else if (fromAnchor) alpha = 0.28;
          else alpha = 0.11;
        } else if (this.difficulty === 'master') {
          if (this.guideRevealTimer > 0) alpha = Math.min(0.32, this.guideRevealTimer * 0.16);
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

      if (isValidNext && (this.difficulty !== 'master' || this.guideRevealTimer > 0 || this.mode === 'deep_sky')) {
        const ringR = r + 11 + Math.sin(this.time * 6) * 3.5;
        ctx.save();
        ctx.strokeStyle = 'rgba(243, 221, 163, 0.72)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(st.sx, st.sy, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (needsLink && this.difficulty !== 'master' && this.anchorIndex === null) {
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

      const haloR = r * (st.mag <= 1.2 ? 4.4 : 3.4);
      const grad = ctx.createRadialGradient(st.sx, st.sy, 0, st.sx, st.sy, haloR);
      grad.addColorStop(0, spec.core);
      grad.addColorStop(0.28, spec.glow);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(st.sx, st.sy, haloR, 0, Math.PI * 2);
      ctx.fill();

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

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(st.sx, st.sy, r * 0.52, 0, Math.PI * 2);
      ctx.fill();

      if (this.mode !== 'deep_sky' && this.phase !== 'quiz' && this.phase !== 'attract') {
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
          const sLabel = getStarName(st);
          ctx.fillStyle = 'rgba(4, 9, 18, 0.78)';
          ctx.fillText(sLabel, st.sx + 1, labelY + 1);
          ctx.fillStyle = st.notable ? '#F6E2B3' : 'rgba(218, 232, 248, 0.85)';
          ctx.fillText(sLabel, st.sx, labelY);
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

        ctx.fillStyle = '#FF9166';
        ctx.beginPath();
        ctx.arc(0, 0, e.r * 0.24, 0, Math.PI * 2);
        ctx.fill();
      } else {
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
      const grad = ctx.createRadialGradient(gate.x, gate.y, r * 0.2, gate.x, gate.y, r * 1.45);
      grad.addColorStop(0, isCorrectReveal ? 'rgba(126,224,181,0.32)' : 'rgba(232,196,118,0.24)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(gate.x, gate.y, r * 1.45, 0, Math.PI * 2);
      ctx.fill();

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

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#F7F9FC';
      ctx.font = '700 11.5px "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif';
      const label = getConstellationName(gate.option).replace(/（.*?）|\(.*?\)/g, '').trim();
      ctx.fillText(label, gate.x, gate.y - 5);
      ctx.fillStyle = 'rgba(232, 196, 118, 0.85)';
      ctx.font = '500 9px system-ui, sans-serif';
      ctx.fillText(gate.option.nameEn, gate.x, gate.y + 11);

      ctx.restore();
    }
  }

  _drawPlayer(ctx) {
    const p = this.player;
    const blinkOff = p.invuln > 0 && p.dashTimer <= 0 && Math.floor(this.time * 18) % 2 === 0;

    if (p.trail.length > 1) {
      for (let i = 1; i < p.trail.length; i++) {
        const prev = p.trail[i - 1];
        const curr = p.trail[i];
        const tVal = 1 - i / p.trail.length;
        ctx.save();
        ctx.strokeStyle = curr.dash
          ? `rgba(143, 211, 255, ${tVal * 0.78})`
          : `rgba(243, 221, 163, ${tVal * 0.58})`;
        ctx.lineWidth = (curr.dash ? 9 : 6) * tVal;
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

    const auraR = p.dashTimer > 0 ? 34 : 25;
    const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, auraR);
    aura.addColorStop(0, p.dashTimer > 0 ? 'rgba(188, 224, 255, 0.9)' : 'rgba(246, 226, 179, 0.85)');
    aura.addColorStop(0.45, p.dashTimer > 0 ? 'rgba(125, 196, 255, 0.38)' : 'rgba(232, 196, 118, 0.25)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, auraR, 0, Math.PI * 2);
    ctx.fill();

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
