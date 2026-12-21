/**
 * 3-Tab Celestial Codex (天体図鑑):
 * 1. Constellations (25 star charts with country visibility & Southern Hemisphere 180° flip)
 * 2. Solar System Planets (8 live-drawn planets with orbital specs)
 * 3. Galaxies & Nebulae (8 live-drawn deep-sky objects with country visibility)
 */

import {
  CONSTELLATIONS,
  CONSTELLATION_MAP,
  SEASONS,
  SPECTRAL_COLORS,
  getSeasonById,
  getSpectralLabel,
} from '../data/constellations.js';
import {
  getConstellationName,
  getConstellationTip,
  getConstellationMyth,
  getStarName,
  getStarFact,
} from '../data/constellationI18n.js';
import {
  PLANETS,
  PLANET_MAP,
  DEEP_SKY_OBJECTS,
  DEEP_SKY_MAP,
  getPlanetName,
  getDeepSkyName,
} from '../data/cosmos.js';
import { getVisibilityForCountry, getObservingSchedule, shouldInvertSky } from '../i18n/countries.js';
import { t, pickLoc, getLanguage } from '../i18n/locales.js';
import { audio } from '../engine/audio.js';
import { drawPlanet, drawDeepSkyObject } from '../engine/cosmicRenderer.js';

export class StarCodexUI {
  constructor(rootEl, { getProgress, getCountry, onPracticeConstellation, onLaunchSolar, onLaunchDeepSky }) {
    this.root = rootEl;
    this.getProgress = getProgress;
    this.getCountry = getCountry;
    this.onPracticeConstellation = onPracticeConstellation;
    this.onLaunchSolar = onLaunchSolar;
    this.onLaunchDeepSky = onLaunchDeepSky;

    this.activeTab = 'constellations'; // 'constellations' | 'planets' | 'nebulae'
    this.activeSeason = 'all';
    this.selectedConstId = 'orion';
    this.selectedStarIdx = 0;
    this.selectedPlanetId = 'saturn';
    this.selectedNebulaId = 'm42_orion';
    this.showLines = true;
    this.showLabels = true;
    this.starPoints = [];
  }

  render() {
    const progress = this.getProgress();
    const country = this.getCountry();

    const constCleared = CONSTELLATIONS.filter((c) => (progress.constellations[c.id]?.clears || 0) > 0).length;
    const planetCleared = PLANETS.filter((p) => (progress.planets?.[p.id] || 0) > 0).length;
    const nebulaCleared = DEEP_SKY_OBJECTS.filter((d) => (progress.deepSky?.[d.id] || 0) > 0).length;

    const totalDone =
      this.activeTab === 'constellations'
        ? constCleared
        : this.activeTab === 'planets'
          ? planetCleared
          : nebulaCleared;
    const totalCount =
      this.activeTab === 'constellations'
        ? CONSTELLATIONS.length
        : this.activeTab === 'planets'
          ? PLANETS.length
          : DEEP_SKY_OBJECTS.length;

    this.root.innerHTML = `
      <div class="codex-shell">
        <div class="codex-header">
          <div>
            <p class="eyebrow">${t('codexEyebrow')}</p>
            <h2 class="section-title">${t('codexTitle')}</h2>
          </div>
          <div class="codex-progress-summary">
            <span class="codex-count-val">${totalDone}</span>
            <span class="codex-count-sep">/ ${totalCount} ${this.activeTab === 'constellations' ? t('codexCleared') : t('codexAnalyzed')}</span>
          </div>
        </div>

        <div class="codex-primary-tabs" role="tablist">
          <button class="codex-main-tab ${this.activeTab === 'constellations' ? 'is-active' : ''}" data-tab="constellations" type="button">${t('codexTabConst')} (${CONSTELLATIONS.length})</button>
          <button class="codex-main-tab ${this.activeTab === 'planets' ? 'is-active' : ''}" data-tab="planets" type="button">${t('codexTabPlanets')} (${PLANETS.length})</button>
          <button class="codex-main-tab ${this.activeTab === 'nebulae' ? 'is-active' : ''}" data-tab="nebulae" type="button">${t('codexTabNebulae')} (${DEEP_SKY_OBJECTS.length})</button>
        </div>

        <div id="codex-tab-body"></div>
      </div>
    `;

    this.root.querySelectorAll('.codex-main-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.init();
        audio.playUiTap();
        this.activeTab = btn.dataset.tab;
        this.render();
      });
    });

    const body = this.root.querySelector('#codex-tab-body');
    if (this.activeTab === 'constellations') {
      this._renderConstellationsTab(body, progress, country);
    } else if (this.activeTab === 'planets') {
      this._renderPlanetsTab(body, progress);
    } else {
      this._renderNebulaeTab(body, progress, country);
    }
  }

  _renderConstellationsTab(body, progress, country) {
    const list =
      this.activeSeason === 'all'
        ? CONSTELLATIONS
        : CONSTELLATIONS.filter((c) => c.season === this.activeSeason);

    if (!list.some((c) => c.id === this.selectedConstId) && list.length > 0) {
      this.selectedConstId = list[0].id;
      this.selectedStarIdx = 0;
    }

    const active = CONSTELLATION_MAP[this.selectedConstId] || CONSTELLATIONS[0];
    const season = getSeasonById(active.season);
    const stat = progress.constellations[active.id] || { clears: 0, quizCorrect: 0 };
    const star = active.stars[this.selectedStarIdx] || active.stars[0];
    const spec = SPECTRAL_COLORS[star.spectral] || SPECTRAL_COLORS.A;
    const sched = getObservingSchedule(active.ra ?? 6, active.dec, country, getLanguage());
    const visLabel = t(sched.status === 'prime' ? 'visPrime' : sched.status === 'low' ? 'visLow' : 'visHidden');
    const inverted = shouldInvertSky(active, country);

    body.innerHTML = `
      <div class="season-filter-row" role="tablist">
        <button class="filter-tab ${this.activeSeason === 'all' ? 'is-active' : ''}" data-season="all">${t('codexAll')}</button>
        ${SEASONS.map(
          (s) =>
            `<button class="filter-tab ${this.activeSeason === s.id ? 'is-active' : ''}" data-season="${s.id}">${t(`localSeasonNames.${s.id}`)}</button>`
        ).join('')}
      </div>

      <div class="codex-layout">
        <div class="codex-list">
          ${list
            .map((c) => {
              const cStat = progress.constellations[c.id] || { clears: 0 };
              const cSched = getObservingSchedule(c.ra ?? 6, c.dec, country, getLanguage());
              const vIcon = cSched.status === 'prime' ? '◎' : cSched.status === 'low' ? '△' : '×';
              return `
                <button class="codex-item ${c.id === active.id ? 'is-selected' : ''} ${cStat.clears > 0 ? 'is-cleared' : ''}" data-cid="${c.id}">
                  <div class="codex-item-main">
                    <span class="codex-item-name">${getConstellationName(c)}</span>
                    <span class="codex-item-en">${vIcon} ${cSched.shortRange}</span>
                  </div>
                  <div class="codex-item-meta">
                    <span class="codex-status-mark">${cStat.clears > 0 ? `★ ${cStat.clears}` : t('codexUnexplored')}</span>
                  </div>
                </button>
              `;
            })
            .join('')}
        </div>

        <div class="codex-detail">
          <div class="codex-chart-box">
            <canvas id="codex-canvas" class="codex-canvas" width="380" height="270"></canvas>
            <div class="codex-chart-controls">
              <button class="mini-toggle ${this.showLines ? 'is-on' : ''}" id="codex-toggle-lines">${t('codexLines')}: ${this.showLines ? 'ON' : 'OFF'}</button>
              <button class="mini-toggle ${this.showLabels ? 'is-on' : ''}" id="codex-toggle-labels">${t('codexLabels')}: ${this.showLabels ? 'ON' : 'OFF'}</button>
            </div>
            <p class="codex-tap-hint">${t('codexTapHint')}${inverted ? ` · ${t('southFlipNotice')}` : ''}</p>
          </div>

          <div class="codex-star-inspector">
            <div class="star-dot-swatch" style="background:${spec.core}; box-shadow: 0 0 12px ${spec.glow};"></div>
            <div class="star-inspector-body">
              <div class="star-inspector-head">
                <strong>${getStarName(star)}</strong>
                <span class="star-meta-chip">${star.bayer} · mag ${star.mag.toFixed(1)} · ${getSpectralLabel(star.spectral)}</span>
              </div>
              <p class="star-inspector-fact">${getStarFact(star)}</p>
            </div>
          </div>

          <div class="codex-info-block">
            <div class="codex-title-row">
              <div>
                <h3>${getConstellationName(active)}</h3>
                <p class="codex-latin">${active.nameEn} (${active.latinGenitive}) · ${t(`seasons.${season.id}.name`)}</p>
              </div>
              <div class="codex-record">${t('codexRecord', { c: stat.clears, q: stat.quizCorrect })}</div>
            </div>

            <div class="obs-guide-card vis-${sched.status}">
              <div class="obs-guide-head">
                <span>${t('obsCardTitle')}</span>
                <strong class="obs-vis-pill">${country.flag} ${visLabel}</strong>
              </div>
              <div class="obs-guide-rows">
                <div class="obs-row">
                  <span class="obs-k">${t('obsWhenLabel')}</span>
                  <strong class="obs-v">${sched.dateRangeText}</strong>
                </div>
                <div class="obs-row">
                  <span class="obs-k">${t('obsWhereSkyLabel')}</span>
                  <strong class="obs-v">${sched.skyPositionText}</strong>
                </div>
                <div class="obs-row">
                  <span class="obs-k">${t('obsWhereEarthLabel')}</span>
                  <strong class="obs-v">${sched.whereOnEarth}</strong>
                </div>
              </div>
            </div>

            <div class="codex-guide-entry">
              <h4>${t('codexFindingHeading')}</h4>
              <p>${getConstellationTip(active, undefined, country).replace(/\n/g, '<br/>')}</p>
            </div>

            <div class="codex-guide-entry">
              <h4>${t('codexMythHeading')}</h4>
              <p>${getConstellationMyth(active)}</p>
            </div>

            <div class="codex-actions">
              <button class="btn-primary" id="codex-practice-btn">${t('codexPracticeBtn')}</button>
            </div>
          </div>
        </div>
      </div>
    `;

    body.querySelectorAll('.filter-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.init();
        audio.playUiTap();
        this.activeSeason = btn.dataset.season;
        this.render();
      });
    });

    body.querySelectorAll('.codex-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.init();
        audio.playUiTap();
        this.selectedConstId = btn.dataset.cid;
        this.selectedStarIdx = 0;
        this.render();
      });
    });

    body.querySelector('#codex-toggle-lines')?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this.showLines = !this.showLines;
      this.render();
    });

    body.querySelector('#codex-toggle-labels')?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this.showLabels = !this.showLabels;
      this.render();
    });

    body.querySelector('#codex-practice-btn')?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this.onPracticeConstellation(active.id);
    });

    const canvas = body.querySelector('#codex-canvas');
    if (canvas) {
      this._drawConstellationChart(canvas, active, inverted);
      canvas.addEventListener('click', (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
        const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
        let closest = -1;
        let bestDist = 42;
        this.starPoints.forEach((pt, idx) => {
          const d = Math.hypot(pt.x - x, pt.y - y);
          if (d < bestDist) {
            bestDist = d;
            closest = idx;
          }
        });
        if (closest >= 0) {
          audio.init();
          audio.playStarAnchor(closest);
          this.selectedStarIdx = closest;
          this.render();
        }
      });
    }
  }

  _renderPlanetsTab(body, progress) {
    const active = PLANET_MAP[this.selectedPlanetId] || PLANETS[0];
    const scans = progress.planets?.[active.id] || 0;

    body.innerHTML = `
      <div class="codex-layout">
        <div class="codex-list">
          ${PLANETS.map((p) => {
            const done = (progress.planets?.[p.id] || 0) > 0;
            return `
              <button class="codex-item ${p.id === active.id ? 'is-selected' : ''} ${done ? 'is-cleared' : ''}" data-pid="${p.id}">
                <div class="codex-item-main">
                  <span class="codex-item-name">${p.order}. ${getPlanetName(p)}</span>
                  <span class="codex-item-en">${p.names.en} · ${p.distSun.split(' ')[0]} AU</span>
                </div>
                <div class="codex-item-meta">
                  <span class="codex-status-mark">${done ? `★ ${progress.planets[p.id]}` : t('codexUnexplored')}</span>
                </div>
              </button>
            `;
          }).join('')}
        </div>

        <div class="codex-detail">
          <div class="codex-chart-box">
            <canvas id="codex-planet-canvas" class="codex-canvas" width="380" height="230"></canvas>
          </div>

          <div class="codex-info-block">
            <div class="codex-title-row">
              <div>
                <h3>${active.order}. ${getPlanetName(active)}</h3>
                <p class="codex-latin">${active.names.en} · ${pickLoc(active.type)}</p>
              </div>
              <div class="codex-record">${scans > 0 ? `★ ${scans}` : t('codexUnexplored')}</div>
            </div>

            <div class="obs-guide-card vis-prime">
              <div class="obs-guide-head">
                <span>${t('obsPlanetWhenLabel')}</span>
              </div>
              <div class="obs-guide-rows">
                <div class="obs-row">
                  <strong class="obs-v">${pickLoc(active.observingWindow)}</strong>
                </div>
              </div>
            </div>

            <div class="cosmic-metrics-grid">
              <div class="metric-box"><span>${t('codexDistSun')}</span><strong>${active.distSun}</strong></div>
              <div class="metric-box"><span>${t('codexDiameter')}</span><strong>${active.diameter}</strong></div>
              <div class="metric-box"><span>${t('codexPeriod')}</span><strong>${active.period}</strong></div>
              <div class="metric-box"><span>${t('codexMoons')}</span><strong>${active.moons}</strong></div>
            </div>

            <div class="codex-guide-entry">
              <h4>${t('codexMythHeading')}</h4>
              <p>${pickLoc(active.summary)}</p>
            </div>

            <div class="codex-guide-entry">
              <h4>${t('codexFindingHeading')}</h4>
              <p>${pickLoc(active.findingTip)}</p>
            </div>

            <div class="codex-actions">
              <button class="btn-primary" id="codex-solar-btn">${t('codexPracticePlanetBtn')}</button>
            </div>
          </div>
        </div>
      </div>
    `;

    body.querySelectorAll('[data-pid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.init();
        audio.playUiTap();
        this.selectedPlanetId = btn.dataset.pid;
        this.render();
      });
    });

    body.querySelector('#codex-solar-btn')?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this.onLaunchSolar(active.zone === 'inner' ? 'inner' : 'outer');
    });

    const canvas = body.querySelector('#codex-planet-canvas');
    if (canvas) {
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, w * 0.72);
      bg.addColorStop(0, '#10223D');
      bg.addColorStop(1, '#050C1A');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Orbit arc
      ctx.strokeStyle = 'rgba(232, 196, 118, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.5, w * 0.42, h * 0.34, -0.1, 0, Math.PI * 2);
      ctx.stroke();

      // Organic background stars
      let seed = active.order * 919 + 37;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < 42; i++) {
        ctx.fillStyle = `rgba(235, 244, 255, ${0.16 + rand() * 0.45})`;
        ctx.beginPath();
        ctx.arc(rand() * w, rand() * h, 0.6 + rand() * 1.0, 0, Math.PI * 2);
        ctx.fill();
      }

      drawPlanet(ctx, active.id, w * 0.5, h * 0.5, active.hasRings ? 44 : 52, 1.4);
    }
  }

  _renderNebulaeTab(body, progress, country) {
    const active = DEEP_SKY_MAP[this.selectedNebulaId] || DEEP_SKY_OBJECTS[0];
    const clears = progress.deepSky?.[active.id] || 0;
    const sched = getObservingSchedule(active.ra ?? 6, active.dec, country, getLanguage());
    const visLabel = t(sched.status === 'prime' ? 'visPrime' : sched.status === 'low' ? 'visLow' : 'visHidden');
    const hostConst = CONSTELLATION_MAP[active.hostConstId];

    body.innerHTML = `
      <div class="codex-layout">
        <div class="codex-list">
          ${DEEP_SKY_OBJECTS.map((d) => {
            const done = (progress.deepSky?.[d.id] || 0) > 0;
            const dSched = getObservingSchedule(d.ra ?? 6, d.dec, country, getLanguage());
            const vIcon = dSched.status === 'prime' ? '◎' : dSched.status === 'low' ? '△' : '×';
            return `
              <button class="codex-item ${d.id === active.id ? 'is-selected' : ''} ${done ? 'is-cleared' : ''}" data-nid="${d.id}">
                <div class="codex-item-main">
                  <span class="codex-item-name">${getDeepSkyName(d)}</span>
                  <span class="codex-item-en">${vIcon} ${dSched.shortRange} · ${d.messier}</span>
                </div>
                <div class="codex-item-meta">
                  <span class="codex-status-mark">${done ? `★ ${progress.deepSky[d.id]}` : t('codexUnexplored')}</span>
                </div>
              </button>
            `;
          }).join('')}
        </div>

        <div class="codex-detail">
          <div class="codex-chart-box">
            <canvas id="codex-nebula-canvas" class="codex-canvas" width="380" height="240"></canvas>
          </div>

          <div class="codex-info-block">
            <div class="codex-title-row">
              <div>
                <h3>${getDeepSkyName(active)}</h3>
                <p class="codex-latin">${active.messier} · ${pickLoc(active.category)}</p>
              </div>
              <div class="codex-record">${clears > 0 ? `★ ${clears}` : t('codexUnexplored')}</div>
            </div>

            <div class="obs-guide-card vis-${sched.status}">
              <div class="obs-guide-head">
                <span>${t('obsCardTitle')}</span>
                <strong class="obs-vis-pill">${country.flag} ${visLabel}</strong>
              </div>
              <div class="obs-guide-rows">
                <div class="obs-row">
                  <span class="obs-k">${t('obsWhenLabel')}</span>
                  <strong class="obs-v">${sched.dateRangeText}</strong>
                </div>
                <div class="obs-row">
                  <span class="obs-k">${t('obsWhereSkyLabel')}</span>
                  <strong class="obs-v">${sched.skyPositionText}</strong>
                </div>
                <div class="obs-row">
                  <span class="obs-k">${t('obsWhereEarthLabel')}</span>
                  <strong class="obs-v">${sched.whereOnEarth}</strong>
                </div>
              </div>
            </div>

            <div class="cosmic-metrics-grid">
              <div class="metric-box"><span>${t('codexDistance')}</span><strong>${active.distance}</strong></div>
              <div class="metric-box"><span>${t('codexHostConst')}</span><strong>${hostConst ? getConstellationName(hostConst) : '—'}</strong></div>
            </div>

            <div class="codex-guide-entry">
              <h4>${t('codexMythHeading')}</h4>
              <p>${pickLoc(active.summary)}</p>
            </div>

            <div class="codex-guide-entry">
              <h4>${t('codexFindingHeading')}</h4>
              <p>${pickLoc(active.findingTip)}</p>
            </div>

            <div class="codex-actions">
              <button class="btn-primary" id="codex-nebula-btn">${t('codexPracticeNebulaBtn')}</button>
            </div>
          </div>
        </div>
      </div>
    `;

    body.querySelectorAll('[data-nid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.init();
        audio.playUiTap();
        this.selectedNebulaId = btn.dataset.nid;
        this.render();
      });
    });

    body.querySelector('#codex-nebula-btn')?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this.onLaunchDeepSky(active.id);
    });

    const canvas = body.querySelector('#codex-nebula-canvas');
    if (canvas) {
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, w * 0.72);
      bg.addColorStop(0, '#0D1B32');
      bg.addColorStop(1, '#040914');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      let seed = active.id.split('').reduce((a, ch) => a + ch.charCodeAt(0) * 31, 71);
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < 48; i++) {
        ctx.fillStyle = `rgba(232, 242, 255, ${0.15 + rand() * 0.45})`;
        ctx.beginPath();
        ctx.arc(rand() * w, rand() * h, 0.6 + rand() * 1.0, 0, Math.PI * 2);
        ctx.fill();
      }

      drawDeepSkyObject(ctx, active.renderKind, w * 0.5, h * 0.5, 92, 1.2, 1.0);
    }
  }

  _drawConstellationChart(canvas, constellation, inverted) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const season = getSeasonById(constellation.season);

    const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 10, w * 0.5, h * 0.5, w * 0.72);
    bg.addColorStop(0, '#10223D');
    bg.addColorStop(1, '#060E1D');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(232, 196, 118, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, Math.min(w, h) * 0.42, 0, Math.PI * 2);
    ctx.stroke();

    let seed = constellation.id.split('').reduce((a, ch) => a + ch.charCodeAt(0) * 17, 13);
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = `rgba(220, 234, 250, ${0.15 + rand() * 0.35})`;
      ctx.beginPath();
      ctx.arc(rand() * w, rand() * h, 0.7 + rand() * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    const padX = 44;
    const padY = 30;
    const plotW = w - padX * 2;
    const plotH = h - padY * 2;

    this.starPoints = constellation.stars.map((s) => ({
      x: padX + (inverted ? 1 - s.x : s.x) * plotW,
      y: padY + (inverted ? 1 - s.y : s.y) * plotH,
      star: s,
    }));

    if (this.showLines) {
      ctx.save();
      ctx.strokeStyle = 'rgba(232, 196, 118, 0.32)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      for (const [a, b] of constellation.edges) {
        const pa = this.starPoints[a];
        const pb = this.starPoints[b];
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      }
      ctx.strokeStyle = '#F6E2B3';
      ctx.lineWidth = 1.6;
      for (const [a, b] of constellation.edges) {
        const pa = this.starPoints[a];
        const pb = this.starPoints[b];
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    this.starPoints.forEach((pt, idx) => {
      const s = pt.star;
      const spec = SPECTRAL_COLORS[s.spectral] || SPECTRAL_COLORS.A;
      const r = s.mag <= 0.5 ? 7.5 : s.mag <= 1.6 ? 6.2 : s.mag <= 2.6 ? 5 : 4;
      const isSelected = idx === this.selectedStarIdx;

      if (isSelected) {
        ctx.strokeStyle = season.accent;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r + 9, 0, Math.PI * 2);
        ctx.stroke();
      }

      const grad = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, r * 3.4);
      grad.addColorStop(0, spec.core);
      grad.addColorStop(0.32, spec.glow);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r * 3.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r * 0.55, 0, Math.PI * 2);
      ctx.fill();

      if (this.showLabels) {
        ctx.font = s.notable
          ? '600 10.5px "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif'
          : '400 9.5px "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        const label = getStarName(s);
        ctx.fillStyle = 'rgba(4, 9, 18, 0.8)';
        ctx.fillText(label, pt.x + 1, pt.y + r + 5);
        ctx.fillStyle = isSelected ? '#F6E2B3' : 'rgba(232, 240, 250, 0.85)';
        ctx.fillText(label, pt.x, pt.y + r + 4);
      }
    });
  }
}
