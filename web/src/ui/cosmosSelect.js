/**
 * Solar System Planets & Deep-Sky Galaxies/Nebulae Mission Hub UI.
 */

import { PLANETS, DEEP_SKY_OBJECTS, getPlanetName, getDeepSkyName } from '../data/cosmos.js';
import { getVisibilityForCountry } from '../i18n/countries.js';
import { t, pickLoc } from '../i18n/locales.js';
import { audio } from '../engine/audio.js';

export class CosmosSelectUI {
  constructor(rootEl, { getProgress, getCountry, onStartSolar, onStartDeepSky }) {
    this.root = rootEl;
    this.getProgress = getProgress;
    this.getCountry = getCountry;
    this.onStartSolar = onStartSolar;
    this.onStartDeepSky = onStartDeepSky;
  }

  render() {
    const progress = this.getProgress();
    const country = this.getCountry();
    const scannedPlanets = PLANETS.filter((p) => (progress.planets?.[p.id] || 0) > 0).length;
    const clearedNebulae = DEEP_SKY_OBJECTS.filter((d) => (progress.deepSky?.[d.id] || 0) > 0).length;

    this.root.innerHTML = `
      <div class="stage-shell">
        <div class="stage-header">
          <div>
            <p class="eyebrow">${t('cosmosEyebrow')}</p>
            <h2 class="section-title">${t('cosmosTitle')}</h2>
          </div>
        </div>

        <!-- Solar System Orbit Action -->
        <article class="cosmos-hero-card">
          <div class="season-card-top">
            <div>
              <span class="season-en" style="color:#E8C476">SOLAR SYSTEM ORBIT</span>
              <h3 class="season-name">${t('cosmosPlanetCardTitle')}</h3>
            </div>
            <span class="season-progress">${scannedPlanets} / ${PLANETS.length}</span>
          </div>
          <p class="season-sub">${t('cosmosPlanetCardDesc')}</p>

          <div class="planet-ribbon">
            ${PLANETS.map((p) => {
              const done = (progress.planets?.[p.id] || 0) > 0;
              return `
                <span class="planet-pill ${done ? 'is-done' : ''}">
                  <span class="planet-dot" style="background:${p.accent}"></span>
                  ${p.order}. ${getPlanetName(p)}
                </span>
              `;
            }).join('')}
          </div>

          <div class="cosmos-course-btns">
            <button class="btn-secondary" data-solar="inner" type="button">${t('cosmosPlanetInner')}</button>
            <button class="btn-secondary" data-solar="outer" type="button">${t('cosmosPlanetOuter')}</button>
            <button class="btn-primary" data-solar="full" type="button">${t('cosmosPlanetFull')}</button>
          </div>
        </article>

        <!-- Galaxies & Nebulae Action -->
        <article class="cosmos-hero-card" style="margin-top:16px">
          <div class="season-card-top">
            <div>
              <span class="season-en" style="color:#7DC4FF">GALAXIES & NEBULAE</span>
              <h3 class="season-name">${t('cosmosNebulaCardTitle')}</h3>
            </div>
            <span class="season-progress">${clearedNebulae} / ${DEEP_SKY_OBJECTS.length}</span>
          </div>
          <p class="season-sub">${t('cosmosNebulaCardDesc')}</p>

          <div class="nebula-grid">
            ${DEEP_SKY_OBJECTS.map((d) => {
              const done = (progress.deepSky?.[d.id] || 0) > 0;
              const vis = getVisibilityForCountry(d.dec, country);
              const visIcon = vis.status === 'prime' ? '◎' : vis.status === 'low' ? '△' : '×';
              return `
                <button class="nebula-mission-card ${done ? 'is-done' : ''}" data-deepsky="${d.id}" type="button">
                  <div class="nebula-card-head">
                    <span class="nebula-messier" style="color:${d.accent}">${d.messier}</span>
                    <span class="nebula-vis vis-${vis.status}">${visIcon} ${vis.maxAlt > 0 ? `${vis.maxAlt}°` : '—'}</span>
                  </div>
                  <strong class="nebula-name">${getDeepSkyName(d)}</strong>
                  <span class="nebula-cat">${pickLoc(d.category)}</span>
                  <span class="nebula-dist">${d.distance}</span>
                </button>
              `;
            }).join('')}
          </div>

          <div class="season-card-foot" style="margin-top:14px">
            <button class="btn-primary btn-chapter-start" data-deepsky-all="true" type="button">${t('cosmosNebulaAll')}</button>
          </div>
        </article>
      </div>
    `;

    this.root.querySelectorAll('[data-solar]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.init();
        audio.playUiTap();
        this.onStartSolar(btn.dataset.solar);
      });
    });

    this.root.querySelectorAll('[data-deepsky]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.init();
        audio.playUiTap();
        this.onStartDeepSky(btn.dataset.deepsky);
      });
    });

    this.root.querySelector('[data-deepsky-all]')?.addEventListener('click', () => {
      audio.init();
      audio.playUiTap();
      this.onStartDeepSky(null);
    });
  }
}
