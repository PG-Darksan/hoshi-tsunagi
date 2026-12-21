/**
 * Interactive Star Codex (星座図鑑) with live canvas star map,
 * tappable star inspection, toggleable guide lines, real-sky finding tips,
 * and direct action practice launch.
 */

import {
  CONSTELLATIONS,
  CONSTELLATION_MAP,
  SEASONS,
  SPECTRAL_COLORS,
  getSeasonById,
} from '../data/constellations.js';
import { audio } from '../engine/audio.js';

export class StarCodexUI {
  constructor(rootEl, { getProgress, onPractice }) {
    this.root = rootEl;
    this.getProgress = getProgress;
    this.onPractice = onPractice;

    this.activeSeason = 'all';
    this.selectedId = 'orion';
    this.selectedStarIdx = 0;
    this.showLines = true;
    this.showLabels = true;
    this.canvas = null;
    this.ctx = null;
    this.starPoints = [];
  }

  render() {
    const progress = this.getProgress();
    const list = this.activeSeason === 'all'
      ? CONSTELLATIONS
      : CONSTELLATIONS.filter((c) => c.season === this.activeSeason);

    if (!list.some((c) => c.id === this.selectedId) && list.length > 0) {
      this.selectedId = list[0].id;
      this.selectedStarIdx = 0;
    }

    const active = CONSTELLATION_MAP[this.selectedId] || CONSTELLATIONS[0];
    const season = getSeasonById(active.season);
    const stat = progress.constellations[active.id] || { clears: 0, quizCorrect: 0 };
    const totalCleared = CONSTELLATIONS.filter((c) => (progress.constellations[c.id]?.clears || 0) > 0).length;
    const star = active.stars[this.selectedStarIdx] || active.stars[0];
    const spec = SPECTRAL_COLORS[star.spectral] || SPECTRAL_COLORS.A;

    this.root.innerHTML = `
      <div class="codex-shell">
        <div class="codex-header">
          <div>
            <p class="eyebrow">STAR CODEX ・ 星座図鑑</p>
            <h2 class="section-title">夜空の星図一覧</h2>
          </div>
          <div class="codex-progress-summary">
            <span class="codex-count-val">${totalCleared}</span>
            <span class="codex-count-sep">/ ${CONSTELLATIONS.length} 復元済</span>
          </div>
        </div>

        <div class="season-filter-row" role="tablist" aria-label="季節フィルタ">
          <button class="filter-tab ${this.activeSeason === 'all' ? 'is-active' : ''}" data-season="all">すべて</button>
          ${SEASONS.map(
            (s) =>
              `<button class="filter-tab ${this.activeSeason === s.id ? 'is-active' : ''}" data-season="${s.id}">${s.nameJa.replace('の星域', '')}</button>`
          ).join('')}
        </div>

        <div class="codex-layout">
          <div class="codex-list" id="codex-list">
            ${list
              .map((c) => {
                const cStat = progress.constellations[c.id] || { clears: 0, quizCorrect: 0 };
                const mastered = cStat.clears > 0;
                return `
                  <button class="codex-item ${c.id === active.id ? 'is-selected' : ''} ${mastered ? 'is-cleared' : ''}" data-cid="${c.id}">
                    <div class="codex-item-main">
                      <span class="codex-item-name">${c.nameJa}</span>
                      <span class="codex-item-en">${c.nameEn}</span>
                    </div>
                    <div class="codex-item-meta">
                      ${c.category === 'finale' ? '<span class="tag-finale">大星群</span>' : ''}
                      <span class="codex-status-mark">${mastered ? `★ ${cStat.clears}` : '未復元'}</span>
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
                <button class="mini-toggle ${this.showLines ? 'is-on' : ''}" id="codex-toggle-lines">星座線: ${this.showLines ? 'ON' : 'OFF'}</button>
                <button class="mini-toggle ${this.showLabels ? 'is-on' : ''}" id="codex-toggle-labels">星名: ${this.showLabels ? 'ON' : 'OFF'}</button>
              </div>
              <p class="codex-tap-hint">星をタップすると詳細データを確認できます</p>
            </div>

            <div class="codex-star-inspector">
              <div class="star-dot-swatch" style="background:${spec.core}; box-shadow: 0 0 12px ${spec.glow};"></div>
              <div class="star-inspector-body">
                <div class="star-inspector-head">
                  <strong>${star.nameJa}</strong>
                  <span class="star-meta-chip">${star.bayer}星 ・ ${star.mag.toFixed(1)}等 ・ ${spec.label}</span>
                </div>
                <p class="star-inspector-fact">${star.fact}</p>
              </div>
            </div>

            <div class="codex-info-block">
              <div class="codex-title-row">
                <div>
                  <h3>${active.nameJa}</h3>
                  <p class="codex-latin">${active.nameEn} (${active.latinGenitive}) ・ ${season.nameJa}</p>
                </div>
                <div class="codex-record">
                  復元 ${stat.clears}回 / 鑑定 ${stat.quizCorrect}回
                </div>
              </div>

              <div class="codex-guide-entry">
                <h4>実際の夜空での見つけ方</h4>
                <p>${active.findingTip}</p>
              </div>

              <div class="codex-guide-entry">
                <h4>神話・天文メモ</h4>
                <p>${active.mythology}</p>
              </div>

              <div class="codex-actions">
                <button class="btn-primary" id="codex-practice-btn">この星座をアクション練習</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    this._bindEvents(active);
    this._drawChart(active);
  }

  _bindEvents(active) {
    this.root.querySelectorAll('.filter-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.init();
        audio.playUiTap();
        this.activeSeason = btn.dataset.season;
        this.render();
      });
    });

    this.root.querySelectorAll('.codex-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.init();
        audio.playUiTap();
        this.selectedId = btn.dataset.cid;
        this.selectedStarIdx = 0;
        this.render();
      });
    });

    const lineBtn = this.root.querySelector('#codex-toggle-lines');
    lineBtn?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this.showLines = !this.showLines;
      this.render();
    });

    const labelBtn = this.root.querySelector('#codex-toggle-labels');
    labelBtn?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this.showLabels = !this.showLabels;
      this.render();
    });

    const practiceBtn = this.root.querySelector('#codex-practice-btn');
    practiceBtn?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this.onPractice(active.id);
    });

    this.canvas = this.root.querySelector('#codex-canvas');
    if (this.canvas) {
      this.canvas.addEventListener('click', (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
        const y = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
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

  _drawChart(constellation) {
    if (!this.canvas) return;
    const ctx = this.canvas.getContext('2d');
    const w = this.canvas.width;
    const h = this.canvas.height;
    const season = getSeasonById(constellation.season);

    // Midnight chart background
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 10, w * 0.5, h * 0.5, w * 0.72);
    bg.addColorStop(0, '#10223D');
    bg.addColorStop(1, '#060E1D');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle astrolabe compass circles
    ctx.strokeStyle = 'rgba(232, 196, 118, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, Math.min(w, h) * 0.42, 0, Math.PI * 2);
    ctx.stroke();

    // Faint ambient stars (deterministic from constellation id)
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
      x: padX + s.x * plotW,
      y: padY + s.y * plotH,
      star: s,
    }));

    // Draw constellation lines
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

    // Draw stars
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
        ctx.fillStyle = 'rgba(4, 9, 18, 0.8)';
        ctx.fillText(s.nameJa, pt.x + 1, pt.y + r + 5);
        ctx.fillStyle = isSelected ? '#F6E2B3' : 'rgba(232, 240, 250, 0.85)';
        ctx.fillText(s.nameJa, pt.x, pt.y + r + 4);
      }
    });
  }
}
