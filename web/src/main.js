/**
 * Application controller for 星繋ぎの天球 (Astroweaver).
 * Coordinates screens, persistence, HUD updates, Constellation Lore Cards,
 * and Android WebView back-button integration.
 */

import { CONSTELLATIONS, getSeasonById } from './data/constellations.js';
import { audio, haptic } from './engine/audio.js';
import { AstroweaverGame } from './engine/game.js';
import { StarCodexUI } from './ui/codex.js';
import { StageSelectUI } from './ui/stageSelect.js';

const STORAGE_KEY = 'astroweaver_save_v1';

function loadProgress() {
  const fallback = {
    constellations: {},
    seasonRanks: {},
    endlessBestScore: 0,
    endlessBestWaves: 0,
    difficulty: 'normal',
    bgm: true,
    sfx: true,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      ...fallback,
      ...parsed,
      constellations: parsed.constellations || {},
      seasonRanks: parsed.seasonRanks || {},
    };
  } catch {
    return fallback;
  }
}

function saveProgress(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore private mode storage errors
  }
}

const RANK_ORDER = { S: 3, A: 2, B: 1 };

class AstroweaverApp {
  constructor() {
    this.progress = loadProgress();
    audio.setSettings({ bgm: this.progress.bgm, sfx: this.progress.sfx });

    this.currentScreen = 'title'; // 'title' | 'stages' | 'codex' | 'howto' | 'play'
    this.bannerTimer = null;

    this.$ = {
      canvas: document.getElementById('game-canvas'),
      screens: {
        title: document.getElementById('screen-title'),
        stages: document.getElementById('screen-stages'),
        codex: document.getElementById('screen-codex'),
        howto: document.getElementById('screen-howto'),
        play: document.getElementById('screen-play'),
      },
      titleStats: document.getElementById('title-stats'),
      stagesMount: document.getElementById('stages-mount'),
      codexMount: document.getElementById('codex-mount'),
      hudName: document.getElementById('hud-constellation-name'),
      hudEn: document.getElementById('hud-constellation-en'),
      hudScore: document.getElementById('hud-score'),
      hudCombo: document.getElementById('hud-combo'),
      hudTime: document.getElementById('hud-time'),
      hudEdges: document.getElementById('hud-edges'),
      hudShields: document.getElementById('hud-shields'),
      starBanner: document.getElementById('star-banner'),
      starBannerTitle: document.getElementById('star-banner-title'),
      starBannerDetail: document.getElementById('star-banner-detail'),
      btnDash: document.getElementById('btn-dash'),
      btnPulse: document.getElementById('btn-pulse'),
      dashRing: document.getElementById('dash-ring-progress'),
      pulseRing: document.getElementById('pulse-ring-progress'),
      modalPause: document.getElementById('modal-pause'),
      modalLore: document.getElementById('modal-lore'),
      modalResult: document.getElementById('modal-result'),
      loreTitle: document.getElementById('lore-title'),
      loreSub: document.getElementById('lore-sub'),
      loreTip: document.getElementById('lore-tip'),
      loreMyth: document.getElementById('lore-myth'),
      loreStars: document.getElementById('lore-stars'),
      loreNextBtn: document.getElementById('btn-lore-next'),
      resultEyebrow: document.getElementById('result-eyebrow'),
      resultTitle: document.getElementById('result-title'),
      resultReason: document.getElementById('result-reason'),
      resultRank: document.getElementById('result-rank'),
      resultStats: document.getElementById('result-stats'),
      btnBgm: document.getElementById('btn-toggle-bgm'),
      btnSfx: document.getElementById('btn-toggle-sfx'),
    };

    this.game = new AstroweaverGame(this.$.canvas, {
      onHudUpdate: (hud) => this._updateHud(hud),
      onStarBanner: (banner) => this._showStarBanner(banner),
      onConstellationCleared: (info) => this._handleConstellationCleared(info),
      onStageComplete: (summary) => this._showResultModal(summary),
      onGameOver: (summary) => this._showResultModal(summary),
      onQuizResult: ({ constellationId, correct }) => {
        if (correct) {
          const entry = this.progress.constellations[constellationId] || { clears: 0, quizCorrect: 0 };
          entry.quizCorrect += 1;
          this.progress.constellations[constellationId] = entry;
          saveProgress(this.progress);
        }
      },
      onPauseToggle: (isPaused) => {
        this.$.modalPause.classList.toggle('is-open', isPaused);
      },
    });

    this.stageSelectUI = new StageSelectUI(this.$.stagesMount, {
      getProgress: () => this.progress,
      getDifficulty: () => this.progress.difficulty,
      setDifficulty: (diff) => {
        this.progress.difficulty = diff;
        saveProgress(this.progress);
      },
      onStartChapter: (seasonId, difficulty, startIndex) => {
        this._enterGameplay(() => this.game.startCampaignChapter(seasonId, difficulty, startIndex));
      },
    });

    this.codexUI = new StarCodexUI(this.$.codexMount, {
      getProgress: () => this.progress,
      onPractice: (constellationId) => {
        this._enterGameplay(() => this.game.startPractice(constellationId, 'learning'));
      },
    });

    this._bindGlobalEvents();
    this._syncAudioButtons();
    this._renderTitleStats();
    this.showScreen('title');
    this.game.startAttractMode();
    this.game.startLoop();

    // Expose back button handler for Android WebView MainActivity
    window.handleAndroidBack = () => this._handleBackAction();
  }

  _bindGlobalEvents() {
    window.addEventListener('resize', () => this.game.resize());

    // Title menu buttons
    document.getElementById('btn-play-campaign')?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this.stageSelectUI.render();
      this.showScreen('stages');
    });

    document.getElementById('btn-play-endless')?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this._enterGameplay(() => this.game.startEndless(this.progress.difficulty));
    });

    document.getElementById('btn-open-codex')?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this.codexUI.render();
      this.showScreen('codex');
    });

    document.getElementById('btn-open-howto')?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this.showScreen('howto');
    });

    // Back buttons
    document.querySelectorAll('[data-nav="title"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.init();
        audio.playUiTap();
        this._closeAllModals();
        this.showScreen('title');
        this._renderTitleStats();
        this.game.startAttractMode();
      });
    });

    // Audio toggles
    this.$.btnBgm?.addEventListener('click', () => {
      audio.init();
      this.progress.bgm = !this.progress.bgm;
      audio.setSettings({ bgm: this.progress.bgm });
      saveProgress(this.progress);
      this._syncAudioButtons();
      audio.playUiTap();
    });

    this.$.btnSfx?.addEventListener('click', () => {
      audio.init();
      this.progress.sfx = !this.progress.sfx;
      audio.setSettings({ sfx: this.progress.sfx });
      saveProgress(this.progress);
      this._syncAudioButtons();
      audio.playUiTap();
    });

    // Gameplay HUD & touch action pads (use pointerdown for zero-latency action response)
    const bindActionPad = (el, fn) => {
      if (!el) return;
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        audio.init();
        el.classList.add('is-pressed');
        fn();
      });
      const release = () => el.classList.remove('is-pressed');
      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', release);
      el.addEventListener('pointerleave', release);
    };

    bindActionPad(this.$.btnDash, () => this.game.triggerDash());
    bindActionPad(this.$.btnPulse, () => this.game.triggerPulse());

    document.getElementById('btn-pause')?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this.game.togglePause();
    });

    // Pause modal
    document.getElementById('btn-resume')?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this.game.resume();
    });

    document.getElementById('btn-restart')?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this._closeAllModals();
      this._restartCurrentMode();
    });

    // Lore clear card next button
    this.$.loreNextBtn?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this.$.modalLore.classList.remove('is-open');
      this.game.continueToNextWave();
    });

    // Result modal actions
    document.getElementById('btn-result-retry')?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this._closeAllModals();
      this._restartCurrentMode();
    });

    document.getElementById('btn-result-stages')?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this._closeAllModals();
      this.stageSelectUI.render();
      this.showScreen('stages');
      this.game.startAttractMode();
    });
  }

  _enterGameplay(startFn) {
    this._closeAllModals();
    this.showScreen('play');
    this.game.resize();
    startFn();
  }

  _restartCurrentMode() {
    if (this.game.mode === 'campaign') {
      this.game.startCampaignChapter(this.game.seasonId, this.game.difficulty, 0);
    } else if (this.game.mode === 'endless') {
      this.game.startEndless(this.game.difficulty);
    } else if (this.game.mode === 'practice' && this.game.constellation) {
      this.game.startPractice(this.game.constellation.id, this.game.difficulty);
    }
  }

  _closeAllModals() {
    this.$.modalPause.classList.remove('is-open');
    this.$.modalLore.classList.remove('is-open');
    this.$.modalResult.classList.remove('is-open');
  }

  showScreen(name) {
    this.currentScreen = name;
    Object.entries(this.$.screens).forEach(([key, el]) => {
      if (!el) return;
      el.classList.toggle('is-active', key === name);
    });
  }

  _handleBackAction() {
    if (this.currentScreen === 'play') {
      if (this.$.modalLore.classList.contains('is-open')) {
        this.$.modalLore.classList.remove('is-open');
        this.game.continueToNextWave();
        return true;
      }
      if (this.$.modalResult.classList.contains('is-open')) {
        this._closeAllModals();
        this.showScreen('title');
        this._renderTitleStats();
        this.game.startAttractMode();
        return true;
      }
      this.game.togglePause();
      return true;
    }

    if (this.currentScreen !== 'title') {
      this.showScreen('title');
      this._renderTitleStats();
      return true;
    }

    return false; // Let Android exit app on Title screen
  }

  _syncAudioButtons() {
    if (this.$.btnBgm) {
      this.$.btnBgm.textContent = `BGM: ${this.progress.bgm ? 'ON' : 'OFF'}`;
      this.$.btnBgm.classList.toggle('is-off', !this.progress.bgm);
    }
    if (this.$.btnSfx) {
      this.$.btnSfx.textContent = `効果音: ${this.progress.sfx ? 'ON' : 'OFF'}`;
      this.$.btnSfx.classList.toggle('is-off', !this.progress.sfx);
    }
  }

  _renderTitleStats() {
    const cleared = CONSTELLATIONS.filter((c) => (this.progress.constellations[c.id]?.clears || 0) > 0).length;
    if (this.$.titleStats) {
      this.$.titleStats.innerHTML = `
        <div class="stat-item">
          <span class="stat-label">復元した星座</span>
          <strong class="stat-val">${cleared} / ${CONSTELLATIONS.length}</strong>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <span class="stat-label">サバイバル最高点</span>
          <strong class="stat-val">${this.progress.endlessBestScore.toLocaleString()}</strong>
        </div>
      `;
    }
  }

  _updateHud(hud) {
    this.$.hudName.textContent = hud.constellationName;
    this.$.hudEn.textContent = hud.constellationEn;
    this.$.hudScore.textContent = hud.score.toLocaleString();
    this.$.hudTime.textContent = `${Math.ceil(hud.timeLeft)}s`;
    this.$.hudTime.classList.toggle('is-urgent', hud.timeLeft <= 10);

    if (hud.phase === 'quiz') {
      this.$.hudEdges.textContent = 'ゲートへ突入！';
    } else {
      this.$.hudEdges.textContent = `星線 ${hud.edgesDone} / ${hud.edgesTotal}`;
    }

    if (hud.combo > 1) {
      this.$.hudCombo.textContent = `×${hud.combo} 連鎖`;
      this.$.hudCombo.classList.add('is-visible');
    } else {
      this.$.hudCombo.classList.remove('is-visible');
    }

    // Shield pips
    let shieldsHtml = '';
    for (let i = 0; i < hud.maxHp; i++) {
      shieldsHtml += `<span class="shield-pip ${i < hud.hp ? 'is-full' : ''}"></span>`;
    }
    this.$.hudShields.innerHTML = shieldsHtml;

    // SVG circular cooldown gauges (circumference for r=27 is ~169.6)
    const C = 169.6;
    if (this.$.dashRing) {
      const r = Math.max(0, Math.min(1, hud.dashRatio));
      this.$.dashRing.style.strokeDashoffset = `${C * (1 - r)}`;
      this.$.btnDash.classList.toggle('is-ready', r >= 0.99);
    }
    if (this.$.pulseRing) {
      const r = Math.max(0, Math.min(1, hud.pulseRatio));
      this.$.pulseRing.style.strokeDashoffset = `${C * (1 - r)}`;
      this.$.btnPulse.classList.toggle('is-ready', r >= 0.99);
    }
  }

  _showStarBanner({ title, detail, accent }) {
    this.$.starBannerTitle.textContent = title;
    this.$.starBannerDetail.textContent = detail;
    this.$.starBannerTitle.style.color = accent || '#F6E2B3';
    this.$.starBanner.classList.add('is-visible');

    if (this.bannerTimer) clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => {
      this.$.starBanner.classList.remove('is-visible');
    }, 3600);
  }

  _handleConstellationCleared({ constellation, isLastStage, mode }) {
    // Save mastery increment
    const entry = this.progress.constellations[constellation.id] || { clears: 0, quizCorrect: 0 };
    entry.clears += 1;
    this.progress.constellations[constellation.id] = entry;
    saveProgress(this.progress);

    const season = getSeasonById(constellation.season);
    this.$.loreTitle.textContent = constellation.nameJa;
    this.$.loreSub.textContent = `${constellation.nameEn} ・ ${season.nameJa} ・ 主星: ${constellation.brightestStar}`;
    this.$.loreTip.textContent = constellation.findingTip;
    this.$.loreMyth.textContent = constellation.mythology;

    const notableStars = constellation.stars.filter((s) => s.notable).slice(0, 4);
    this.$.loreStars.innerHTML = notableStars
      .map(
        (s) => `
          <div class="lore-star-row">
            <strong>${s.nameJa}</strong>
            <span>${s.bayer}星 / ${s.mag.toFixed(1)}等 — ${s.fact}</span>
          </div>
        `
      )
      .join('');

    this.$.loreNextBtn.textContent =
      mode === 'practice'
        ? '練習結果をみる'
        : isLastStage
          ? '星域クリア結果をみる'
          : '次の星空へ進む';

    this.$.modalLore.classList.add('is-open');
    haptic(20);
  }

  _showResultModal(summary) {
    if (summary.mode === 'endless') {
      if (summary.score > this.progress.endlessBestScore) {
        this.progress.endlessBestScore = summary.score;
      }
      if (summary.wavesCleared > this.progress.endlessBestWaves) {
        this.progress.endlessBestWaves = summary.wavesCleared;
      }
      saveProgress(this.progress);
    }

    if (summary.victory && summary.mode === 'campaign') {
      const prev = this.progress.seasonRanks[summary.seasonId];
      if (!prev || (RANK_ORDER[summary.rank] || 0) > (RANK_ORDER[prev] || 0)) {
        this.progress.seasonRanks[summary.seasonId] = summary.rank;
        saveProgress(this.progress);
      }
    }

    const season = getSeasonById(summary.seasonId);
    this.$.resultEyebrow.textContent = summary.victory ? 'CONSTELLATION RESTORED' : 'STARLIGHT FADED';
    this.$.resultTitle.textContent = summary.victory
      ? summary.mode === 'campaign'
        ? `${season.nameJa} 制覇！`
        : '星座復元 完了！'
      : '星旅の記録';
    this.$.resultReason.textContent = summary.victory
      ? '夜空に美しい星座の輝きが戻りました。図鑑で詳細も復習できます。'
      : summary.reason || '再び星々の光をつなぎましょう。';

    this.$.resultRank.textContent = summary.victory ? summary.rank : '—';
    this.$.resultRank.className = `result-rank-circle ${summary.victory ? `rank-${summary.rank.toLowerCase()}` : ''}`;

    this.$.resultStats.innerHTML = `
      <div class="result-stat"><span>スコア</span><strong>${summary.score.toLocaleString()}</strong></div>
      <div class="result-stat"><span>復元した星座</span><strong>${summary.wavesCleared}</strong></div>
      <div class="result-stat"><span>最大連鎖</span><strong>×${summary.maxCombo}</strong></div>
      <div class="result-stat"><span>星線斬り撃破</span><strong>${summary.starlightCuts}</strong></div>
    `;

    this.$.modalResult.classList.add('is-open');
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.__astroweaverApp = new AstroweaverApp();
});
