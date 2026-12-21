/**
 * Seasonal Chapter & Stage Selection UI (四季の星旅)
 * Allows choosing Difficulty (入門 / 探求 / 達人) and launching any Season Chapter or Stage.
 */

import { CONSTELLATION_MAP, SEASONS } from '../data/constellations.js';
import { audio } from '../engine/audio.js';

const DIFFICULTIES = [
  {
    id: 'learning',
    label: '入門',
    desc: '星座ガイド線と星名を常時表示。じっくり星座の形を覚えよう',
  },
  {
    id: 'normal',
    label: '探求',
    desc: '標準アクション。星食の敵を星線斬りで撃破し、星空鑑定に挑戦',
  },
  {
    id: 'master',
    label: '達人',
    desc: 'ガイド線なし＆惑わしの偽星が出現！真の星空記憶に挑む上級モード',
  },
];

export class StageSelectUI {
  constructor(rootEl, { getProgress, getDifficulty, setDifficulty, onStartChapter }) {
    this.root = rootEl;
    this.getProgress = getProgress;
    this.getDifficulty = getDifficulty;
    this.setDifficulty = setDifficulty;
    this.onStartChapter = onStartChapter;
  }

  render() {
    const progress = this.getProgress();
    const diff = this.getDifficulty();
    const activeDiff = DIFFICULTIES.find((d) => d.id === diff) || DIFFICULTIES[1];

    this.root.innerHTML = `
      <div class="stage-shell">
        <div class="stage-header">
          <div>
            <p class="eyebrow">SEASONAL VOYAGE ・ 四季の星旅</p>
            <h2 class="section-title">旅立つ季節の星域を選択</h2>
          </div>
        </div>

        <div class="difficulty-bar">
          <div class="difficulty-tabs" role="radiogroup" aria-label="難易度選択">
            ${DIFFICULTIES.map(
              (d) => `
                <button class="diff-btn ${d.id === diff ? 'is-active' : ''}" data-diff="${d.id}" role="radio" aria-checked="${d.id === diff}">
                  ${d.label}
                </button>
              `
            ).join('')}
          </div>
          <p class="difficulty-desc">${activeDiff.desc}</p>
        </div>

        <div class="season-grid">
          ${SEASONS.map((s) => {
            const stageIds = [...s.constellationIds, s.finaleId];
            const clearedCount = stageIds.filter((id) => (progress.constellations[id]?.clears || 0) > 0).length;
            const bestRank = progress.seasonRanks[s.id] || '';
            return `
              <article class="season-card">
                <div class="season-card-top">
                  <div>
                    <span class="season-en" style="color:${s.accent}">${s.nameEn}</span>
                    <h3 class="season-name">${s.nameJa}</h3>
                  </div>
                  <div class="season-meta-right">
                    ${bestRank ? `<span class="rank-badge rank-${bestRank.toLowerCase()}">RANK ${bestRank}</span>` : ''}
                    <span class="season-progress">${clearedCount}/${stageIds.length}</span>
                  </div>
                </div>
                <p class="season-sub">${s.subtitle}</p>
                <div class="season-stages-row">
                  ${stageIds
                    .map((cid, idx) => {
                      const c = CONSTELLATION_MAP[cid];
                      const done = (progress.constellations[cid]?.clears || 0) > 0;
                      const shortName = c.nameJa.replace('（北斗七星）', '').replace('とダイヤモンド', '').replace('と大三角', '').replace('と天の川', '').replace('と王家の星列', '');
                      return `
                        <button class="stage-chip ${done ? 'is-done' : ''} ${c.category === 'finale' ? 'is-finale' : ''}" data-season="${s.id}" data-index="${idx}">
                          <span class="chip-num">${c.category === 'finale' ? '✦' : idx + 1}</span>
                          <span>${shortName}</span>
                        </button>
                      `;
                    })
                    .join('')}
                </div>
                <div class="season-card-foot">
                  <button class="btn-primary btn-chapter-start" data-season="${s.id}" data-index="0">
                    ${s.nameJa}を出発する
                  </button>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </div>
    `;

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
        const seasonId = btn.dataset.season;
        const startIdx = parseInt(btn.dataset.index || '0', 10);
        this.onStartChapter(seasonId, this.getDifficulty(), startIdx);
      });
    });
  }
}
