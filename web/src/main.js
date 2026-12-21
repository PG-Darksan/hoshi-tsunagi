/**
 * Application controller for 星繋ぎの天球 (Astroweaver).
 * Coordinates 6-language i18n, Country/Hemisphere Observatory switching,
 * Constellations / Solar System / Deep-Sky gameplay, 3-tab Codex,
 * localStorage persistence, and Android WebView back-button integration.
 */

import { CONSTELLATIONS, CONSTELLATION_MAP } from './data/constellations.js';
import {
  getConstellationName,
  getConstellationTip,
  getConstellationMyth,
  getStarName,
  getStarFact,
} from './data/constellationI18n.js';
import { PLANETS, DEEP_SKY_OBJECTS, getDeepSkyName } from './data/cosmos.js';
import { COUNTRIES, getCountryById, getObservingSchedule } from './i18n/countries.js';
import { LANGUAGES, setLanguage, getLanguage, t, pickLoc } from './i18n/locales.js';
import { audio, haptic } from './engine/audio.js';
import { AstroweaverGame } from './engine/game.js';
import { StarCodexUI } from './ui/codex.js';
import { CosmosSelectUI } from './ui/cosmosSelect.js';
import { StageSelectUI } from './ui/stageSelect.js';

const STORAGE_KEY = 'astroweaver_save_v2';

function detectInitialLang() {
  const nav = (navigator.language || 'ja').toLowerCase();
  if (nav.startsWith('ja')) return 'ja';
  if (nav.startsWith('zh')) return 'zh';
  if (nav.startsWith('ko')) return 'ko';
  if (nav.startsWith('es')) return 'es';
  if (nav.startsWith('fr')) return 'fr';
  return 'en';
}

function loadProgress() {
  const initLang = detectInitialLang();
  const defaultCountry = initLang === 'ja' ? 'jp' : initLang === 'ko' ? 'kr' : initLang === 'es' ? 'cl' : 'us';
  const fallback = {
    constellations: {},
    planets: {},
    deepSky: {},
    seasonRanks: {},
    endlessBestScore: 0,
    endlessBestWaves: 0,
    difficulty: 'normal',
    lang: initLang,
    country: defaultCountry,
    seenTutorial: false,
    bgm: true,
    sfx: true,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('astroweaver_save_v1');
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      ...fallback,
      ...parsed,
      constellations: parsed.constellations || {},
      planets: parsed.planets || {},
      deepSky: parsed.deepSky || {},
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
    // Ignore restricted storage environments
  }
}

const RANK_ORDER = { S: 3, A: 2, B: 1 };

class AstroweaverApp {
  constructor() {
    this.progress = loadProgress();
    setLanguage(this.progress.lang);
    audio.setSettings({ bgm: this.progress.bgm, sfx: this.progress.sfx });

    this.currentScreen = 'title'; // 'title' | 'stages' | 'cosmos' | 'codex' | 'howto' | 'play'
    this.bannerTimer = null;

    this.$ = {
      canvas: document.getElementById('game-canvas'),
      screens: {
        title: document.getElementById('screen-title'),
        stages: document.getElementById('screen-stages'),
        cosmos: document.getElementById('screen-cosmos'),
        codex: document.getElementById('screen-codex'),
        howto: document.getElementById('screen-howto'),
        play: document.getElementById('screen-play'),
      },
      titleStats: document.getElementById('title-stats'),
      stagesMount: document.getElementById('stages-mount'),
      cosmosMount: document.getElementById('cosmos-mount'),
      codexMount: document.getElementById('codex-mount'),
      btnOpenRegion: document.getElementById('btn-open-region'),
      modalRegion: document.getElementById('modal-region'),
      modalTutorial: document.getElementById('modal-tutorial'),
      regionMount: document.getElementById('region-picker-mount'),
      hudName: document.getElementById('hud-constellation-name'),
      hudEn: document.getElementById('hud-constellation-en'),
      hudScore: document.getElementById('hud-score'),
      hudCombo: document.getElementById('hud-combo'),
      hudTime: document.getElementById('hud-time'),
      hudEdges: document.getElementById('hud-edges'),
      hudShields: document.getElementById('hud-shields'),
      hudObjective: document.getElementById('hud-objective'),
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
      loreSchedule: document.getElementById('lore-schedule'),
      loreTip: document.getElementById('lore-tip'),
      loreMyth: document.getElementById('lore-myth'),
      loreStarsSection: document.getElementById('lore-stars-section'),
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
      onDeepSkyCleared: (info) => this._handleDeepSkyCleared(info),
      onPlanetScanned: (planetId) => {
        this.progress.planets[planetId] = (this.progress.planets[planetId] || 0) + 1;
        saveProgress(this.progress);
      },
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
    this.game.setCountry(this.progress.country);

    this.stageSelectUI = new StageSelectUI(this.$.stagesMount, {
      getProgress: () => this.progress,
      getDifficulty: () => this.progress.difficulty,
      setDifficulty: (diff) => {
        this.progress.difficulty = diff;
        saveProgress(this.progress);
      },
      getCountry: () => getCountryById(this.progress.country),
      onOpenRegionPicker: () => this._openRegionModal(),
      onStartChapter: (seasonId, difficulty, startIndex) => {
        this._enterGameplay(() => this.game.startCampaignChapter(seasonId, difficulty, startIndex));
      },
    });

    this.cosmosSelectUI = new CosmosSelectUI(this.$.cosmosMount, {
      getProgress: () => this.progress,
      getCountry: () => getCountryById(this.progress.country),
      onStartSolar: (course) => {
        this._enterGameplay(() => this.game.startSolarSystem(course, this.progress.difficulty));
      },
      onStartDeepSky: (objectId) => {
        this._enterGameplay(() => this.game.startDeepSky(objectId, this.progress.difficulty));
      },
    });

    this.codexUI = new StarCodexUI(this.$.codexMount, {
      getProgress: () => this.progress,
      getCountry: () => getCountryById(this.progress.country),
      onPracticeConstellation: (constellationId) => {
        this._enterGameplay(() => this.game.startPractice(constellationId, 'learning'));
      },
      onLaunchSolar: (course) => {
        this._enterGameplay(() => this.game.startSolarSystem(course, this.progress.difficulty));
      },
      onLaunchDeepSky: (objectId) => {
        this._enterGameplay(() => this.game.startDeepSky(objectId, this.progress.difficulty));
      },
    });

    this._bindGlobalEvents();
    this._applyTranslations();
    this.showScreen('title');
    this.game.startAttractMode();
    this.game.startLoop();

    window.handleAndroidBack = () => this._handleBackAction();
  }

  _bindGlobalEvents() {
    window.addEventListener('resize', () => this.game.resize());

    this.$.btnOpenRegion?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this._openRegionModal();
    });

    document.getElementById('btn-region-close')?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this.$.modalRegion.classList.remove('is-open');
    });

    document.getElementById('btn-play-campaign')?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this.stageSelectUI.render();
      this.showScreen('stages');
    });

    document.getElementById('btn-play-cosmos')?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this.cosmosSelectUI.render();
      this.showScreen('cosmos');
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

    document.getElementById('btn-resume')?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this.game.resume();
    });

    document.getElementById('btn-pause-tutorial')?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this.$.modalPause.classList.remove('is-open');
      this.$.modalTutorial.classList.add('is-open');
    });

    document.getElementById('btn-tutorial-start')?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this.progress.seenTutorial = true;
      saveProgress(this.progress);
      this.$.modalTutorial.classList.remove('is-open');
      if (this.game.phase === 'paused') {
        this.game.phase = this.game._pausedFrom || 'playing';
        this.game.input.setEnabled(true);
      }
    });

    document.getElementById('btn-restart')?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this._closeAllModals();
      this._restartCurrentMode();
    });

    this.$.loreNextBtn?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this.$.modalLore.classList.remove('is-open');
      this.game.continueToNextWave();
    });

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
      if (this.game.mode === 'solar_system' || this.game.mode === 'deep_sky') {
        this.cosmosSelectUI.render();
        this.showScreen('cosmos');
      } else {
        this.stageSelectUI.render();
        this.showScreen('stages');
      }
      this.game.startAttractMode();
    });
  }

  _openRegionModal() {
    this._renderRegionModal();
    this.$.modalRegion.classList.add('is-open');
  }

  _renderRegionModal() {
    const lang = getLanguage();
    const curCountry = getCountryById(this.progress.country);

    this.$.regionMount.innerHTML = `
      <div class="region-section">
        <h3>${t('modalRegionLangHeading')}</h3>
        <div class="lang-chip-grid">
          ${LANGUAGES.map(
            (l) => `
              <button class="region-chip ${l.id === lang ? 'is-active' : ''}" data-pick-lang="${l.id}" type="button">
                ${l.label}
              </button>
            `
          ).join('')}
        </div>
      </div>

      <div class="region-section">
        <h3>${t('modalRegionCountryHeading')}</h3>
        <div class="country-grid">
          ${COUNTRIES.map(
            (c) => `
              <button class="country-card-btn ${c.id === curCountry.id ? 'is-active' : ''}" data-pick-country="${c.id}" type="button">
                <span class="country-flag">${c.flag}</span>
                <span class="country-label">${pickLoc(c.names)}</span>
              </button>
            `
          ).join('')}
        </div>
        <p class="country-live-note">${pickLoc(curCountry.skyNote)}</p>
      </div>
    `;

    this.$.regionMount.querySelectorAll('[data-pick-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.init();
        audio.playUiTap();
        this.progress.lang = btn.dataset.pickLang;
        setLanguage(this.progress.lang);
        saveProgress(this.progress);
        this._applyTranslations();
        this._renderRegionModal();
      });
    });

    this.$.regionMount.querySelectorAll('[data-pick-country]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.init();
        audio.playUiTap();
        this.progress.country = btn.dataset.pickCountry;
        saveProgress(this.progress);
        this.game.setCountry(this.progress.country);
        this._applyTranslations();
        this._renderRegionModal();
      });
    });
  }

  _applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      const val = t(key);
      if (typeof val === 'string') el.textContent = val;
    });

    const country = getCountryById(this.progress.country);
    const langObj = LANGUAGES.find((l) => l.id === getLanguage()) || LANGUAGES[0];
    if (this.$.btnOpenRegion) {
      this.$.btnOpenRegion.textContent = `${country.flag} ${pickLoc(country.shortNames)} · ${langObj.short}`;
    }

    document.title = `${t('appTitle')} — Astroweaver`;
    this._syncAudioButtons();
    this._renderTitleStats();

    if (this.currentScreen === 'stages') this.stageSelectUI.render();
    if (this.currentScreen === 'cosmos') this.cosmosSelectUI.render();
    if (this.currentScreen === 'codex') this.codexUI.render();
  }

  _enterGameplay(startFn) {
    this._closeAllModals();
    this.showScreen('play');
    this.game.resize();
    startFn();
    if (!this.progress.seenTutorial) {
      this.game._pausedFrom = this.game.phase;
      this.game.phase = 'paused';
      this.game.input.setEnabled(false);
      this.$.modalTutorial.classList.add('is-open');
    }
  }

  _restartCurrentMode() {
    if (this.game.mode === 'campaign') {
      this.game.startCampaignChapter(this.game.seasonId, this.game.difficulty, 0);
    } else if (this.game.mode === 'endless') {
      this.game.startEndless(this.game.difficulty);
    } else if (this.game.mode === 'practice' && this.game.constellation) {
      this.game.startPractice(this.game.constellation.id, this.game.difficulty);
    } else if (this.game.mode === 'solar_system') {
      this.game.startSolarSystem(this.game.solarCourse, this.game.difficulty);
    } else if (this.game.mode === 'deep_sky') {
      this.game.startDeepSky(this.game.queue.length === 1 ? this.game.queue[0] : null, this.game.difficulty);
    }
  }

  _closeAllModals() {
    this.$.modalPause.classList.remove('is-open');
    this.$.modalLore.classList.remove('is-open');
    this.$.modalResult.classList.remove('is-open');
    this.$.modalRegion.classList.remove('is-open');
    this.$.modalTutorial.classList.remove('is-open');
  }

  showScreen(name) {
    this.currentScreen = name;
    Object.entries(this.$.screens).forEach(([key, el]) => {
      if (!el) return;
      el.classList.toggle('is-active', key === name);
    });
  }

  _handleBackAction() {
    if (this.$.modalRegion.classList.contains('is-open')) {
      this.$.modalRegion.classList.remove('is-open');
      return true;
    }

    if (this.$.modalTutorial.classList.contains('is-open')) {
      this.$.modalTutorial.classList.remove('is-open');
      this.progress.seenTutorial = true;
      saveProgress(this.progress);
      if (this.game.phase === 'paused') {
        this.game.phase = this.game._pausedFrom || 'playing';
        this.game.input.setEnabled(true);
      }
      return true;
    }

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

    return false;
  }

  _syncAudioButtons() {
    if (this.$.btnBgm) {
      this.$.btnBgm.textContent = `${t('bgmLabel')}: ${this.progress.bgm ? 'ON' : 'OFF'}`;
      this.$.btnBgm.classList.toggle('is-off', !this.progress.bgm);
    }
    if (this.$.btnSfx) {
      this.$.btnSfx.textContent = `${t('sfxLabel')}: ${this.progress.sfx ? 'ON' : 'OFF'}`;
      this.$.btnSfx.classList.toggle('is-off', !this.progress.sfx);
    }
  }

  _renderTitleStats() {
    const clearedConst = CONSTELLATIONS.filter((c) => (this.progress.constellations[c.id]?.clears || 0) > 0).length;
    const clearedCosmos =
      PLANETS.filter((p) => (this.progress.planets[p.id] || 0) > 0).length +
      DEEP_SKY_OBJECTS.filter((d) => (this.progress.deepSky[d.id] || 0) > 0).length;
    const totalCosmos = PLANETS.length + DEEP_SKY_OBJECTS.length;

    if (this.$.titleStats) {
      this.$.titleStats.innerHTML = `
        <div class="stat-item">
          <span class="stat-label">${t('statConstellations')}</span>
          <strong class="stat-val">${clearedConst} / ${CONSTELLATIONS.length}</strong>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <span class="stat-label">${t('statCosmos')}</span>
          <strong class="stat-val">${clearedCosmos} / ${totalCosmos}</strong>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <span class="stat-label">${t('statBestScore')}</span>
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
    this.$.hudEdges.textContent = hud.progressText || '';
    if (this.$.hudObjective) {
      this.$.hudObjective.textContent = hud.objectiveText || '';
    }

    if (hud.combo > 1) {
      this.$.hudCombo.textContent = t('hudCombo', { n: hud.combo });
      this.$.hudCombo.classList.add('is-visible');
    } else {
      this.$.hudCombo.classList.remove('is-visible');
    }

    let shieldsHtml = '';
    for (let i = 0; i < hud.maxHp; i++) {
      shieldsHtml += `<span class="shield-pip ${i < hud.hp ? 'is-full' : ''}"></span>`;
    }
    this.$.hudShields.innerHTML = shieldsHtml;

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
    }, 3800);
  }

  _renderScheduleHtml(ra, dec, country) {
    const sched = getObservingSchedule(ra ?? 6, dec, country, getLanguage());
    const visLabel = t(sched.status === 'prime' ? 'visPrime' : sched.status === 'low' ? 'visLow' : 'visHidden');
    return `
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
    `;
  }

  _handleConstellationCleared({ constellation, isLastStage, mode }) {
    const entry = this.progress.constellations[constellation.id] || { clears: 0, quizCorrect: 0 };
    entry.clears += 1;
    this.progress.constellations[constellation.id] = entry;
    saveProgress(this.progress);

    const country = getCountryById(this.progress.country);
    this.$.loreTitle.textContent = getConstellationName(constellation);
    this.$.loreSub.textContent = `${constellation.nameEn} · ${t(`seasons.${constellation.season}.name`)} · ${constellation.brightestStar}`;
    if (this.$.loreSchedule) {
      this.$.loreSchedule.innerHTML = this._renderScheduleHtml(constellation.ra, constellation.dec, country);
    }
    this.$.loreTip.textContent = getConstellationTip(constellation, undefined, country);
    this.$.loreMyth.textContent = getConstellationMyth(constellation);

    const notableStars = constellation.stars.filter((s) => s.notable).slice(0, 4);
    this.$.loreStarsSection.style.display = 'block';
    this.$.loreStars.innerHTML = notableStars
      .map(
        (s) => `
          <div class="lore-star-row">
            <strong>${getStarName(s)}</strong>
            <span>${s.bayer} / mag ${s.mag.toFixed(1)} — ${getStarFact(s)}</span>
          </div>
        `
      )
      .join('');

    this.$.loreNextBtn.textContent = mode === 'practice' || isLastStage ? t('loreFinish') : t('loreNext');
    this.$.modalLore.classList.add('is-open');
    haptic(20);
  }

  _handleDeepSkyCleared({ deepSky, isLastStage }) {
    this.progress.deepSky[deepSky.id] = (this.progress.deepSky[deepSky.id] || 0) + 1;
    saveProgress(this.progress);

    const country = getCountryById(this.progress.country);
    const hostConst = CONSTELLATION_MAP[deepSky.hostConstId];

    this.$.loreTitle.textContent = getDeepSkyName(deepSky);
    this.$.loreSub.textContent = `${deepSky.messier} · ${pickLoc(deepSky.category)} · ${deepSky.distance}`;
    if (this.$.loreSchedule) {
      this.$.loreSchedule.innerHTML = this._renderScheduleHtml(deepSky.ra, deepSky.dec, country);
    }
    this.$.loreTip.textContent = pickLoc(deepSky.findingTip);
    this.$.loreMyth.textContent = pickLoc(deepSky.summary);

    this.$.loreStarsSection.style.display = 'block';
    this.$.loreStars.innerHTML = `
      <div class="lore-star-row">
        <strong>${t('codexHostConst')}</strong>
        <span>${hostConst ? getConstellationName(hostConst) : '—'} · ${deepSky.distance}</span>
      </div>
    `;

    this.$.loreNextBtn.textContent = isLastStage ? t('loreFinish') : t('loreNext');
    this.$.modalLore.classList.add('is-open');
    haptic(20);
  }

  _showResultModal(summary) {
    if (summary.score > this.progress.endlessBestScore) {
      this.progress.endlessBestScore = summary.score;
      saveProgress(this.progress);
    }

    if (summary.victory && summary.mode === 'campaign') {
      const prev = this.progress.seasonRanks[summary.seasonId];
      if (!prev || (RANK_ORDER[summary.rank] || 0) > (RANK_ORDER[prev] || 0)) {
        this.progress.seasonRanks[summary.seasonId] = summary.rank;
        saveProgress(this.progress);
      }
    }

    this.$.resultEyebrow.textContent = summary.victory ? 'VOYAGE COMPLETE' : 'STARLIGHT FADED';
    this.$.resultTitle.textContent = summary.victory ? t('resultWinTitle') : t('resultLoseTitle');
    this.$.resultReason.textContent = summary.victory ? t('resultWinSub') : (summary.reason || '');

    this.$.resultRank.textContent = summary.victory ? summary.rank : '—';
    this.$.resultRank.className = `result-rank-circle ${summary.victory ? `rank-${summary.rank.toLowerCase()}` : ''}`;

    this.$.resultStats.innerHTML = `
      <div class="result-stat"><span>${t('resultScore')}</span><strong>${summary.score.toLocaleString()}</strong></div>
      <div class="result-stat"><span>${t('resultCleared')}</span><strong>${summary.wavesCleared}</strong></div>
      <div class="result-stat"><span>${t('resultCombo')}</span><strong>×${summary.maxCombo}</strong></div>
      <div class="result-stat"><span>${t('resultCuts')}</span><strong>${summary.starlightCuts}</strong></div>
    `;

    this.$.modalResult.classList.add('is-open');
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.__astroweaverApp = new AstroweaverApp();
});
