/**
 * Country / Observing Region presets with real latitude & hemisphere astronomy calculations.
 * Determines:
 * - Whether a constellation or deep-sky object is Prime Visible, Low Horizon, or Below Horizon
 * - Whether Northern/Equatorial constellations appear flipped 180° (Southern Hemisphere view!)
 * - Local seasonal mapping (e.g., Northern Winter = Southern Summer)
 */

export const COUNTRIES = [
  {
    id: 'jp',
    code: 'JP',
    flag: '🇯🇵',
    lat: 35.7,
    hemisphere: 'north',
    defaultLang: 'ja',
    names: {
      ja: '日本（東京 35.7°N）',
      en: 'Japan (Tokyo 35.7°N)',
      zh: '日本（东京 35.7°N）',
      ko: '일본 (도쿄 35.7°N)',
      es: 'Japón (Tokio 35.7°N)',
      fr: 'Japon (Tokyo 35.7°N)',
    },
    shortNames: {
      ja: '日本',
      en: 'Japan',
      zh: '日本',
      ko: '일본',
      es: 'Japón',
      fr: 'Japon',
    },
    skyNote: {
      ja: '北半球の中緯度。四季の星座や北斗七星・カシオペヤ座が明瞭に見え、南十字座は沖縄以南でないと地平線の下になります。',
      en: 'Mid-northern latitude. Classic four-season constellations, Big Dipper, and Cassiopeia shine high, while the Southern Cross stays below the horizon.',
      zh: '北半球中纬度。四季星座、北斗七星和仙后座清晰可见，而南十字座位于地平线以下。',
      ko: '북반구 중위도. 사계절 별자리와 북두칠성·카시오페이아자리가 선명하게 보이며 남십자자리는 지평선 아래에 있습니다.',
      es: 'Latitud norte media. Se observan las cuatro estaciones boreales y la Osa Mayor; la Cruz del Sur queda bajo el horizonte.',
      fr: 'Latitude boréale moyenne. La Grande Ourse et Cassiopée brillent haut, tandis que la Croix du Sud reste sous l’horizon.',
    },
  },
  {
    id: 'us',
    code: 'US',
    flag: '🇺🇸',
    lat: 39.8,
    hemisphere: 'north',
    defaultLang: 'en',
    names: {
      ja: 'アメリカ（40°N）',
      en: 'United States (40°N)',
      zh: '美国（40°N）',
      ko: '미국 (40°N)',
      es: 'Estados Unidos (40°N)',
      fr: 'États-Unis (40°N)',
    },
    shortNames: {
      ja: '米国',
      en: 'USA',
      zh: '美国',
      ko: '미국',
      es: 'EE. UU.',
      fr: 'États-Unis',
    },
    skyNote: {
      ja: '北半球中緯度。オリオン座・夏の大三角・北斗七星が一年を通して主役となり、さそり座は南の低空に現れます。',
      en: 'Mid-northern latitude. Orion, the Summer Triangle, and the Big Dipper dominate the sky, with Scorpius skimming the southern horizon.',
      zh: '北半球中纬度。猎户座、夏季大三角和北斗七星主导夜空，天蝎座贴近南方低空。',
      ko: '북반구 중위도. 오리온자리·여름 대삼각형·북두칠성이 중심이며 전갈자리는 남쪽 낮은 하늘에 뜹니다.',
      es: 'Latitud norte media. Orión, el Triángulo de Verano y la Osa Mayor dominan el cielo nocturno.',
      fr: 'Latitude boréale moyenne. Orion, le Triangle d’été et la Grande Ourse dominent la voûte céleste.',
    },
  },
  {
    id: 'gb',
    code: 'GB',
    flag: '🇬🇧',
    lat: 51.5,
    hemisphere: 'north',
    defaultLang: 'en',
    names: {
      ja: 'イギリス・欧州（51.5°N）',
      en: 'UK & Europe (51.5°N)',
      zh: '英国・欧洲（51.5°N）',
      ko: '영국·유럽 (51.5°N)',
      es: 'Reino Unido y Europa (51.5°N)',
      fr: 'Royaume-Uni & Europe (51.5°N)',
    },
    shortNames: {
      ja: '欧州',
      en: 'UK/EU',
      zh: '欧洲',
      ko: '유럽',
      es: 'Europa',
      fr: 'Europe',
    },
    skyNote: {
      ja: '高緯度の北天。北斗七星やカシオペヤ座・はくちょう座が高く巡る一方、さそり座の尾や南天の星座は地平線下に沈みます。',
      en: 'High northern latitude. Ursa Major and Cassiopeia circle high overhead all year, while Scorpius’s tail and Southern constellations stay below the horizon.',
      zh: '高纬度北天。北斗七星和仙后座全年高悬头顶，而天蝎座尾部及南天星座隐藏在地平线以下。',
      ko: '고위도 북반구. 북두칠성과 카시오페이아자리가 연중 높이 떠 있으며 전갈자리 꼬리와 남반구 별자리는 지평선 아래입니다.',
      es: 'Alta latitud norte. La Osa Mayor y Casiopea nunca se ponen, mientras la cola de Escorpio y el cielo austral quedan ocultos.',
      fr: 'Haute latitude nord. La Grande Ourse et Cassiopée sont circumpolaires, tandis que le ciel austral reste invisible.',
    },
  },
  {
    id: 'kr',
    code: 'KR',
    flag: '🇰🇷',
    lat: 37.6,
    hemisphere: 'north',
    defaultLang: 'ko',
    names: {
      ja: '韓国（ソウル 37.6°N）',
      en: 'South Korea (Seoul 37.6°N)',
      zh: '韩国（首尔 37.6°N）',
      ko: '대한민국 (서울 37.6°N)',
      es: 'Corea del Sur (Seúl 37.6°N)',
      fr: 'Corée du Sud (Séoul 37.6°N)',
    },
    shortNames: {
      ja: '韓国',
      en: 'Korea',
      zh: '韩国',
      ko: '한국',
      es: 'Corea',
      fr: 'Corée',
    },
    skyNote: {
      ja: '北半球の中緯度。四季ごとの代表的な星座と七夕のベガ・アルタイル、秋のペガスス座などが鮮やかに観察できます。',
      en: 'Mid-northern sky with crisp seasonal cycles, Vega & Altair high in summer, and classic northern circumpolar constellations.',
      zh: '北半球中纬度夜空，四季分明，夏季织女星与牛郎星高挂，北斗七星全年清晰可见。',
      ko: '북반구 중위도 밤하늘. 사계절 대표 별자리와 견우·직녀성, 북두칠성을 선명하게 관측할 수 있습니다.',
      es: 'Cielo boreal de latitud media con estaciones bien definidas y la Osa Mayor visible todo el año.',
      fr: 'Ciel boréal de latitude moyenne avec un cycle saisonnier net et la Grande Ourse bien visible.',
    },
  },
  {
    id: 'sg',
    code: 'SG',
    flag: '🇸🇬',
    lat: 1.3,
    hemisphere: 'equator',
    defaultLang: 'en',
    names: {
      ja: 'シンガポール・赤道圏（1.3°N）',
      en: 'Singapore / Equator (1.3°N)',
      zh: '新加坡・赤道带（1.3°N）',
      ko: '싱가포르·적도 (1.3°N)',
      es: 'Singapur / Ecuador (1.3°N)',
      fr: 'Singapour / Équateur (1.3°N)',
    },
    shortNames: {
      ja: '赤道圏',
      en: 'Equator',
      zh: '赤道带',
      ko: '적도',
      es: 'Ecuador',
      fr: 'Équateur',
    },
    skyNote: {
      ja: '赤道直下の特別な夜空！北の北斗七星と南の南十字座・ケンタウルス座のほぼ両方を1年を通して見渡せます。',
      en: 'Equatorial sky privilege! Nearly the entire celestial sphere is observable — both the Big Dipper in the north and the Southern Cross in the south!',
      zh: '赤道独享的全天视野！全年可同时眺望北方的北斗七星与南方的南十字座、半人马座！',
      ko: '적도만의 특별한 밤하늘! 북쪽의 북두칠성과 남쪽의 남십자자리·센타우루스자리를 모두 관측할 수 있습니다.',
      es: '¡Privilegio ecuatorial! Casi toda la esfera celeste es visible: tanto la Osa Mayor al norte como la Cruz del Sur al sur.',
      fr: 'Privilège équatorial ! Presque toute la voûte céleste est accessible, de la Grande Ourse à la Croix du Sud.',
    },
  },
  {
    id: 'au',
    code: 'AU',
    flag: '🇦🇺',
    lat: -33.9,
    hemisphere: 'south',
    defaultLang: 'en',
    names: {
      ja: 'オーストラリア（シドニー 33.9°S）',
      en: 'Australia (Sydney 33.9°S)',
      zh: '澳大利亚（悉尼 33.9°S）',
      ko: '호주 (시드니 33.9°S)',
      es: 'Australia (Sídney 33.9°S)',
      fr: 'Australie (Sydney 33.9°S)',
    },
    shortNames: {
      ja: '豪州',
      en: 'Australia',
      zh: '澳大利亚',
      ko: '호주',
      es: 'Australia',
      fr: 'Australie',
    },
    skyNote: {
      ja: '南半球の夜空！南十字座・カノープス・大マゼラン雲が頭上で輝き、オリオン座は北半球と上下逆さま（現地では「ソースパン」型）に見えます！',
      en: 'Southern Hemisphere sky! The Southern Cross, Canopus, and Large Magellanic Cloud soar overhead, while Orion appears upside-down ("The Saucepan") in summer!',
      zh: '南半球夜空！南十字座、老人星和大麦哲伦云高悬头顶，而猎户座在夏季上下倒置（当地称为“平底锅”）！',
      ko: '남반구의 밤하늘! 남십자자리·카노푸스·대마젤란운이 머리 위에서 빛나며, 오리온자리는 북반구와 거꾸로("소스팬") 보입니다!',
      es: '¡Cielo austral! La Cruz del Sur, Canopus y la Gran Nube de Magallanes brillan en lo alto, mientras Orión se ve invertido en verano.',
      fr: 'Ciel austral ! La Croix du Sud, Canopus et le Grand Nuage de Magellan culminent, et Orion apparaît inversé en été.',
    },
  },
  {
    id: 'br',
    code: 'BR',
    flag: '🇧🇷',
    lat: -22.9,
    hemisphere: 'south',
    defaultLang: 'es',
    names: {
      ja: 'ブラジル（リオ 22.9°S）',
      en: 'Brazil (Rio 22.9°S)',
      zh: '巴西（里约 22.9°S）',
      ko: '브라질 (리우 22.9°S)',
      es: 'Brasil (Río 22.9°S)',
      fr: 'Brésil (Rio 22.9°S)',
    },
    shortNames: {
      ja: 'ブラジル',
      en: 'Brazil',
      zh: '巴西',
      ko: '브라질',
      es: 'Brasil',
      fr: 'Brésil',
    },
    skyNote: {
      ja: '南半球の星空。国旗にも描かれた南十字座とケンタウルス座、さそり座が天頂近くで輝き、北斗七星は北の地平線すれすれになります。',
      en: 'Southern sky featured on Brazil’s flag! Crux, Centaurus, and Scorpius shine near zenith, while Orion rises upside-down in summer.',
      zh: '绘于巴西国旗上的南天星空！南十字座、半人马座和天蝎座高悬天顶，猎户座呈倒置姿态。',
      ko: '국기에도 그려진 남십자자리와 센타우루스자리, 전갈자리가 천정 부근에서 찬란히 빛납니다.',
      es: 'Cielo austral icónico: la Cruz del Sur, Centauro y Escorpio brillan en el cenit, mientras Orión aparece invertido.',
      fr: 'Ciel austral emblématique : la Croix du Sud, le Centaure et le Scorpion brillent au zénith.',
    },
  },
  {
    id: 'cl',
    code: 'CL',
    flag: '🇨🇱',
    lat: -24.6,
    hemisphere: 'south',
    defaultLang: 'es',
    names: {
      ja: 'チリ・アタカマ（24.6°S）',
      en: 'Chile / Atacama (24.6°S)',
      zh: '智利・阿塔卡马（24.6°S）',
      ko: '칠레·아타카마 (24.6°S)',
      es: 'Chile / Atacama (24.6°S)',
      fr: 'Chili / Atacama (24.6°S)',
    },
    shortNames: {
      ja: 'チリ',
      en: 'Chile',
      zh: '智利',
      ko: '칠레',
      es: 'Chile',
      fr: 'Chili',
    },
    skyNote: {
      ja: '世界屈指の星空聖地アタカマ砂漠！南十字座・りゅうこつ座・大マゼラン雲・天の川銀河中心が息を呑むほどくっきり見えます。',
      en: 'World-famous Atacama observatory sky! Crux, Carina, the Magellanic Clouds, and the Milky Way Galactic Core glow overhead with crystal clarity.',
      zh: '世界级观星圣地阿塔卡马沙漠！南十字座、船底座、大小麦哲伦云与银河中心清晰无比。',
      ko: '세계 최고의 천문 관측지 아타카마 사막! 남십자자리·용골자리·마젤란운·은하수 중심부가 압도적으로 펼쳐집니다.',
      es: 'El cielo más nítido del planeta en Atacama: Cruz del Sur, Carina, Nubes de Magallanes y el centro galáctico en todo su esplendor.',
      fr: 'Le ciel légendaire d’Atacama : Croix du Sud, Carène, Nuages de Magellanes et cœur de la Voie lactée au zénith.',
    },
  },
];

export const COUNTRY_MAP = Object.fromEntries(COUNTRIES.map((c) => [c.id, c]));

export function getCountryById(id) {
  return COUNTRY_MAP[id] || COUNTRIES[0];
}

/**
 * Computes true astronomical visibility from an observer's latitude and an object's declination (deg).
 * Maximum culmination altitude = 90 - |lat - dec|.
 * Returns:
 * - status: 'prime' (>= 25°), 'low' (6°..25°), or 'hidden' (< 6°)
 * - maxAlt: rounded maximum altitude above horizon in degrees
 */
export function getVisibilityForCountry(decDeg, country) {
  const lat = country?.lat ?? 35.7;
  const maxAlt = Math.round(90 - Math.abs(lat - decDeg));
  if (maxAlt >= 25) return { status: 'prime', maxAlt };
  if (maxAlt >= 6) return { status: 'low', maxAlt };
  return { status: 'hidden', maxAlt };
}

/**
 * Returns true if the constellation/sky chart should be displayed inverted (180° rotated)
 * for an observer in the Southern Hemisphere looking toward northern/equatorial constellations.
 * Pure deep-south constellations (dec < -40) are already authored in Southern-Hemisphere view!
 */
export function shouldInvertSky(constellation, country) {
  if (!country || country.hemisphere !== 'south') return false;
  if (!constellation) return false;
  // Southern native constellations are authored right-side up for Southern observers!
  if (constellation.season === 'southern') return false;
  return true;
}

/**
 * Maps astronomical season IDs to the local calendar season name for a given hemisphere.
 * (e.g., Northern Winter constellations like Orion are observed in Summer in Australia/Chile/Brazil!)
 */
export function getLocalSeasonKey(seasonId, country) {
  if (seasonId === 'southern') return 'southern';
  if (!country || country.hemisphere !== 'south') return seasonId;
  const flip = {
    winter: 'summer',
    summer: 'winter',
    spring: 'autumn',
    autumn: 'spring',
  };
  return flip[seasonId] || seasonId;
}

/**
 * Converts a day-of-year (1..365) into a localized month/day string.
 */
const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ES_MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const FR_MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

function dayOfYearToMonthDay(doy) {
  let d = ((Math.round(doy) - 1) % 365 + 365) % 365 + 1;
  let m = 0;
  while (m < 11 && d > DAYS_IN_MONTH[m]) {
    d -= DAYS_IN_MONTH[m];
    m++;
  }
  return { month: m + 1, day: d };
}

export function formatMonthDay(doy, lang = 'ja') {
  const { month, day } = dayOfYearToMonthDay(doy);
  if (lang === 'ja' || lang === 'zh') return `${month}月${day}日`;
  if (lang === 'ko') return `${month}월 ${day}일`;
  if (lang === 'es') return `${day} ${ES_MONTHS[month - 1]}`;
  if (lang === 'fr') return `${day} ${FR_MONTHS[month - 1]}`;
  return `${EN_MONTHS[month - 1]} ${day}`;
}

/**
 * Computes exact evening (around 21:00 local time) observing schedule, compass direction,
 * maximum altitude, circumpolar status, and global best-region hint for any celestial object.
 *
 * @param {number} raHours Right Ascension in hours [0..24)
 * @param {number} decDeg  Declination in degrees [-90..+90]
 * @param {object} country Country preset from COUNTRIES
 * @param {string} lang    Current UI language
 */
export function getObservingSchedule(raHours, decDeg, country, lang = 'ja') {
  const lat = country?.lat ?? 35.7;
  const vis = getVisibilityForCountry(decDeg, country);

  // At Mar 21 (day 80), 21:00 local time has LST ≈ 9.0h.
  // Peak evening culmination day of year:
  const raShiftHours = ((raHours - 9) % 24 + 24) % 24;
  const peakDoy = ((80 + raShiftHours * (365.25 / 24) - 1) % 365) + 1;

  // Circumpolar check: never sets if same hemisphere and |lat| + |dec| >= 90
  const isCircumpolar = lat * decDeg > 0 && Math.abs(lat) + Math.abs(decDeg) >= 90;
  const halfSpan = vis.status === 'prime' ? 74 : vis.status === 'low' ? 50 : 65;
  const startDoy = peakDoy - halfSpan;
  const endDoy = peakDoy + halfSpan;

  const startStr = formatMonthDay(startDoy, lang);
  const endStr = formatMonthDay(endDoy, lang);
  const peakStr = formatMonthDay(peakDoy, lang);

  // Compass direction to look when object culminates highest
  let dirKey = 'zenith';
  if (decDeg > lat + 10) dirKey = 'north';
  else if (decDeg < lat - 10) dirKey = 'south';

  const dirLabels = {
    ja: { north: '北の空', south: '南の空', zenith: '真上（天頂）付近' },
    en: { north: 'Northern Sky', south: 'Southern Sky', zenith: 'Near Overhead (Zenith)' },
    zh: { north: '北方天空', south: '南方天空', zenith: '头顶天顶附近' },
    ko: { north: '북쪽 하늘', south: '남쪽 하늘', zenith: '머리 위(천정) 부근' },
    es: { north: 'Cielo Norte', south: 'Cielo Sur', zenith: 'Cerca del Cenit (Arriba)' },
    fr: { north: 'Ciel Nord', south: 'Ciel Sud', zenith: 'Près du Zénith' },
  };
  const direction = (dirLabels[lang] || dirLabels.en)[dirKey];

  // Where on Earth this object is visible (latitude band)
  const minLat = Math.max(-90, Math.round(decDeg - 75));
  const maxLat = Math.min(90, Math.round(decDeg + 75));
  const whereTexts = {
    ja:
      decDeg >= 40
        ? '日本・米国・欧州・韓国など北半球の各地（赤道付近まで）'
        : decDeg <= -40
          ? 'オーストラリア・ブラジル・チリなど南半球・赤道圏（日本本土からは地平線下）'
          : '日本を含む北半球・赤道圏・南半球の世界中で観測可能',
    en:
      decDeg >= 40
        ? 'Northern Hemisphere (Japan, USA, Europe, Korea down to Equator)'
        : decDeg <= -40
          ? 'Southern Hemisphere & Tropics (Australia, Brazil, Chile, Singapore)'
          : 'Worldwide — visible across Northern, Equatorial & Southern skies',
    zh:
      decDeg >= 40
        ? '北半球各地（中国、日本、美国、欧洲、韩国至赤道带）'
        : decDeg <= -40
          ? '南半球与赤道带（澳大利亚、巴西、智利、新加坡等）'
          : '全球大部分地区（南北半球及赤道均可观测）',
    ko:
      decDeg >= 40
        ? '한국·일본·미국·유럽 등 북반구 전역(적도 부근까지)'
        : decDeg <= -40
          ? '호주·브라질·칠레·싱가포르 등 남반구 및 적도 지역'
          : '한국을 포함한 북반구·적도·남반구 전 세계에서 관측 가능',
    es:
      decDeg >= 40
        ? 'Hemisferio Norte (EE. UU., Europa, Japón, Corea hasta el Ecuador)'
        : decDeg <= -40
          ? 'Hemisferio Sur y trópicos (Chile, Brasil, Australia, Singapur)'
          : 'Visible en todo el mundo (Norte, Ecuador y Sur)',
    fr:
      decDeg >= 40
        ? 'Hémisphère Nord (Europe, États-Unis, Japon, Corée jusqu’à l’Équateur)'
        : decDeg <= -40
          ? 'Hémisphère Sud et tropiques (Australie, Chili, Brésil, Singapour)'
          : 'Visible dans le monde entier (Nord, Équateur et Sud)',
  };

  let dateRangeText = '';
  if (vis.status === 'hidden') {
    const hiddenTpl = {
      ja: `この国からは見えません（観測可能地域では ${startStr}〜${endStr} 頃が見頃）`,
      en: `Below horizon here (best seen ${startStr} – ${endStr} in visible regions)`,
      zh: `本地位于地平线以下（在可见地区约 ${startStr}～${endStr} 最佳）`,
      ko: `이 지역에서는 지평선 아래 (관측 가능 지역 기준 ${startStr} ~ ${endStr})`,
      es: `Bajo el horizonte aquí (mejor del ${startStr} al ${endStr} en regiones visibles)`,
      fr: `Sous l’horizon ici (idéal du ${startStr} au ${endStr} dans les zones visibles)`,
    };
    dateRangeText = hiddenTpl[lang] || hiddenTpl.en;
  } else if (isCircumpolar) {
    const circTpl = {
      ja: `1月1日〜12月31日（一年中見られる周極星・特におすすめ: ${startStr}〜${endStr}）`,
      en: `Jan 1 – Dec 31 (Year-round circumpolar · Best evening view: ${startStr} – ${endStr})`,
      zh: `1月1日～12月31日（全年可见拱极星・最佳观赏期：${startStr}～${endStr}）`,
      ko: `1월 1일 ~ 12월 31일 (연중 관측 가능 주극성 · 최적기: ${startStr} ~ ${endStr})`,
      es: `1 ene – 31 dic (Circumpolar todo el año · Óptimo: ${startStr} – ${endStr})`,
      fr: `1 janv. – 31 déc. (Circumpolaire toute l’année · Idéal : ${startStr} – ${endStr})`,
    };
    dateRangeText = circTpl[lang] || circTpl.en;
  } else {
    const normTpl = {
      ja: `${startStr}〜${endStr}（夜の21時頃・最盛期 ${peakStr} 頃）`,
      en: `${startStr} – ${endStr} (evening ~9 PM · Peak around ${peakStr})`,
      zh: `${startStr}～${endStr}（晚间21时左右・最佳观测日 ${peakStr} 前后）`,
      ko: `${startStr} ~ ${endStr} (밤 9시 기준 · 절정기 ${peakStr}경)`,
      es: `${startStr} – ${endStr} (noche ~21:00 · Máximo hacia ${peakStr})`,
      fr: `${startStr} – ${endStr} (soirée ~21h · Pic vers le ${peakStr})`,
    };
    dateRangeText = normTpl[lang] || normTpl.en;
  }

  const altLabels = {
    ja: `最大高度 ${vis.maxAlt}°`,
    en: `Max Alt ${vis.maxAlt}°`,
    zh: `最大高度 ${vis.maxAlt}°`,
    ko: `최대 고도 ${vis.maxAlt}°`,
    es: `Alt. máx. ${vis.maxAlt}°`,
    fr: `Hauteur max. ${vis.maxAlt}°`,
  };
  const skyPositionText =
    vis.status === 'hidden'
      ? '—'
      : `${direction} · ${altLabels[lang] || altLabels.en}`;

  return {
    status: vis.status,
    maxAlt: vis.maxAlt,
    isCircumpolar,
    startStr,
    endStr,
    peakStr,
    dateRangeText,
    shortRange: isCircumpolar
      ? (lang === 'ja' || lang === 'zh' ? '1/1〜12/31 (通年)' : lang === 'ko' ? '1/1~12/31 (연중)' : 'Year-round')
      : `${startStr}–${endStr}`,
    direction,
    skyPositionText,
    whereOnEarth: whereTexts[lang] || whereTexts.en,
    latBand: `${minLat >= 0 ? `${minLat}°N` : `${Math.abs(minLat)}°S`} – ${maxLat >= 0 ? `${maxLat}°N` : `${Math.abs(maxLat)}°S`}`,
  };
}
