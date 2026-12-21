/**
 * Global Sky Voyage Stage Selection UI (世界の星空・星座旅).
 * Adapts to the selected Country / Latitude:
 * - Highlights Southern Sky first for Southern Hemisphere countries
 * - Displays real visibility badges (Prime / Low / Below Horizon) per constellation
 * - Displays local hemisphere season & Southern Sky inversion notice
 */

import { CONSTELLATION_MAP, SEASONS } from '../data/constellations.js';
import { getConstellationName } from '../data/constellationI18n.js';
import { getVisibilityForCountry, getObservingSchedule, getLocalSeasonKey, shouldInvertSky } from '../i18n/countries.js';
import { t, pickLoc, getLanguage } from '../i18n/locales.js';
import { audio } from '../engine/audio.js';

export class StageSelectUI {
  constructor(rootEl, { getProgress, getDifficulty, setDifficulty, getCountry, onOpenRegionPicker, onStartChapter }) {
    this.root = rootEl;
    this.getProgress = getProgress;
    this.getDifficulty = getDifficulty;
    this.setDifficulty = setDifficulty;
    this.getCountry = getCountry;
    this.onOpenRegionPicker = onOpenRegionPicker;
    this.onStartChapter = onStartChapter;
  }

  render() {
    const progress = this.getProgress();
    const diff = this.getDifficulty();
    const country = this.getCountry();

    const difficulties = [
      { id: 'learning', label: t('diffLearning'), desc: t('diffLearningDesc') },
      { id: 'normal', label: t('diffNormal'), desc: t('diffNormalDesc') },
      { id: 'master', label: t('diffMaster'), desc: t('diffMasterDesc') },
    ];
    const activeDiff = difficulties.find((d) => d.id === diff) || difficulties[1];

    // Order seasons dynamically for hemisphere!
    const orderedSeasons =
      country.hemisphere === 'south'
        ? [SEASONS[4], SEASONS[2], SEASONS[3], SEASONS[0], SEASONS[1]]
        : country.hemisphere === 'equator'
          ? [SEASONS[0], SEASONS[4], SEASONS[1], SEASONS[2], SEASONS[3]]
          : [...SEASONS];

    this.root.innerHTML = `
      <div class="stage-shell">
        <div class="stage-header">
          <div>
            <p class="eyebrow">${t('stageEyebrow')}</p>
            <h2 class="section-title">${t('stageTitle')}</h2>
          </div>
        </div>

        <div class="observatory-strip">
          <div class="observatory-info">
            <span class="observatory-label">${t('stageLocalSkyBadge')}</span>
            <strong class="observatory-name">${country.flag} ${pickLoc(country.names)}</strong>
            <p class="observatory-note">${pickLoc(country.skyNote)}</p>
          </div>
          <button id="stage-change-country" class="pill-btn" type="button">${t('regionBtnLabel')} / ${t('langBtnLabel')}</button>
        </div>

        <div class="difficulty-bar">
          <div class="difficulty-tabs" role="radiogroup">
            ${difficulties
              .map(
                (d) => `
                  <button class="diff-btn ${d.id === diff ? 'is-active' : ''}" data-diff="${d.id}" role="radio" aria-checked="${d.id === diff}">
                    ${d.label}
                  </button>
                `
              )
              .join('')}
          </div>
          <p class="difficulty-desc">${activeDiff.desc}</p>
        </div>

        <div class="season-grid">
          ${orderedSeasons
            .map((s) => {
              const stageIds = [...s.constellationIds, s.finaleId];
              const clearedCount = stageIds.filter((id) => (progress.constellations[id]?.clears || 0) > 0).length;
              const bestRank = progress.seasonRanks[s.id] || '';
              const localSeasonKey = getLocalSeasonKey(s.id, country);
              const localSeasonLabel = t(`localSeasonNames.${localSeasonKey}`);

              // Average visibility of chapter in this country
              const visibleCount = stageIds.filter(
                (id) => getVisibilityForCountry(CONSTELLATION_MAP[id].dec, country).status !== 'hidden'
              ).length;
              const isFlipped = shouldInvertSky(CONSTELLATION_MAP[s.constellationIds[0]], country);
              const repConst = CONSTELLATION_MAP[s.constellationIds[0]];
              const repSched = getObservingSchedule(repConst.ra ?? 6, repConst.dec, country, getLanguage());

              return `
                <article class="season-card ${visibleCount === 0 ? 'is-virtual-sky' : ''}">
                  <div class="season-card-top">
                    <div>
                      <span class="season-en" style="color:${s.accent}">${s.nameEn}</span>
                      <h3 class="season-name">${t(`seasons.${s.id}.name`)}</h3>
                    </div>
                    <div class="season-meta-right">
                      ${bestRank ? `<span class="rank-badge">RANK ${bestRank}</span>` : ''}
                      <span class="season-progress">${clearedCount}/${stageIds.length}</span>
                    </div>
                  </div>
                  <p class="season-sub">${t(`seasons.${s.id}.sub`)}</p>

                  <div class="season-local-meta">
                    <span class="meta-tag">${t('localSeasonTag', { season: localSeasonLabel })}</span>
                    <span class="meta-tag meta-tag-date">${repSched.shortRange} · ${repSched.direction}</span>
                    ${isFlipped ? `<span class="meta-tag meta-tag-south">${t('southFlipNotice')}</span>` : ''}
                  </div>

                  <div class="season-stages-row">
                    ${stageIds
                      .map((cid, idx) => {
                        const c = CONSTELLATION_MAP[cid];
                        const done = (progress.constellations[cid]?.clears || 0) > 0;
                        const vis = getVisibilityForCountry(c.dec, country);
                        const visIcon = vis.status === 'prime' ? '◎' : vis.status === 'low' ? '△' : '×';
                        const shortName = getConstellationName(c)
                          .replace(/（.*?）|\(.*?\)/g, '')
                          .trim();
                        return `
                          <button class="stage-chip ${done ? 'is-done' : ''} ${c.category === 'finale' ? 'is-finale' : ''} vis-${vis.status}" data-season="${s.id}" data-index="${idx}" title="${t(vis.status === 'prime' ? 'visPrime' : vis.status === 'low' ? 'visLow' : 'visHidden')}">
                            <span class="chip-vis">${visIcon}</span>
                            <span>${shortName}</span>
                          </button>
                        `;
                      })
                      .join('')}
                  </div>
                  <div class="season-card-foot">
                    <button class="btn-primary btn-chapter-start" data-season="${s.id}" data-index="0">
                      ${t('chapterStart')}
                    </button>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      </div>
    `;

    this.root.querySelector('#stage-change-country')?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this.onOpenRegionPicker?.();
    });

    this.root.querySelectorAll('.diff-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.init();
        audio.playUiTap();
        this.setDifficulty(btn.dataset.diff);
        this.render();
      });
    });

    this.root.querySelectorAll('.btn-chapter-start, .stage-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.init();
        audio.playUiTap();
        this.onStartChapter(btn.dataset.season, this.getDifficulty(), parseInt(btn.dataset.index || '0', 10));
      });
    });
  }
}
