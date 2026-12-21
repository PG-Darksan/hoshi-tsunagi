/**
 * 6-Language Localization Overlay for all 25 Constellations (ja, en, zh, ko, es, fr),
 * plus Southern Hemisphere local observing notes (e.g., Orion's upside-down "Saucepan").
 */

import { getLanguage } from '../i18n/locales.js';

export const CONSTELLATION_LOC = {
  orion: {
    names: { ja: 'オリオン座', en: 'Orion', zh: '猎户座', ko: '오리온자리', es: 'Orión', fr: 'Orion' },
    findingTip: {
      en: 'Look for three evenly spaced Belt stars forming the waist of an hourglass, with fiery red Betelgeuse and icy blue Rigel at opposite corners.',
      zh: '寻找排成一直线的三颗腰带星，左上方的红色参宿四与右下方的蓝白色参宿七构成巨大的沙漏形状。',
      ko: '일렬로 나란히 선 삼태성(허리띠)을 찾으세요. 붉은 베텔게우스와 푸른 리겔이 거대한 모래시계를 이룹니다.',
      es: 'Busca las tres estrellas alineadas del Cinturón en el centro de un reloj de arena, entre la rojiza Betelgeuse y la azulada Rigel.',
      fr: 'Repérez les trois étoiles alignées de la Ceinture au cœur d’un sablier, encadrées par Betelgeuse rouge et Rigel bleue.',
    },
    southTip: {
      ja: '【南半球での見え方】オーストラリアやチリでは夏の空に上下逆さまに昇り、現地では三ツ星と小三ツ星が「ソースパン（片手鍋）」と呼ばれます！',
      en: '[Southern Hemisphere] In Australia, Brazil & Chile, Orion rises upside-down in Summer — locals famously call the Belt & Sword "The Saucepan"!',
      zh: '【南半球视角】在澳大利亚与智利，猎户座在夏季上下倒置升起，当地人亲切地称其为“平底锅”！',
      ko: '【남반구 시점】호주와 칠레에서는 여름 하늘에 거꾸로 떠오르며, 현지에서는 "소스팬(냄비)" 모양으로 부릅니다!',
      es: '[Hemisferio Sur] En Australia, Brasil y Chile, Orión aparece invertido en verano, con Rigel arriba y Betelgeuse abajo.',
      fr: '[Hémisphère Sud] En Australie, au Brésil et au Chili, Orion apparaît inversé en été, Rigel au-dessus de Betelgeuse.',
    },
    mythology: {
      en: 'The mighty hunter of Greek mythology. Below his three-star belt glows the famous Orion Nebula (M42), an active stellar nursery.',
      zh: '希腊神话中的伟大猎人。腰带下方闪耀着著名的猎户座大星云（M42），那是新恒星诞生的摇篮。',
      ko: '그리스 신화의 위대한 사냥꾼 오리온. 허리띠 아래에는 새로운 별이 태어나는 오리온 대성운(M42)이 빛납니다.',
      es: 'El gran cazador de la mitología griega. Debajo de su cinturón brilla la célebre Nebulosa de Orión (M42).',
      fr: 'Le grand chasseur de la mythologie grecque. Sous sa ceinture brille la célèbre nébuleuse d’Orion (M42).',
    },
    quizHint: {
      en: 'Hourglass shape with 3 diagonal belt stars, red Betelgeuse & blue Rigel',
      zh: '中央斜排三颗腰带星，对角分布红星与蓝白星的沙漏形',
      ko: '중앙의 삼태성과 붉은 별·푸른 별이 마주 보는 모래시계 형태',
      es: 'Reloj de arena con 3 estrellas en el cinturón, Betelgeuse roja y Rigel azul',
      fr: 'Sablier centré sur 3 étoiles alignées, Betelgeuse rouge et Rigel bleue',
    },
  },
  taurus: {
    names: { ja: 'おうし座', en: 'Taurus', zh: '金牛座', ko: '황소자리', es: 'Tauro', fr: 'Taureau' },
    findingTip: {
      en: 'Follow Orion’s Belt outward to glowing amber Aldebaran and the V-shaped Hyades cluster — continue further to reach the Pleiades (Seven Sisters).',
      zh: '沿猎户座腰带向外延伸即可找到橙色一等星毕宿五与V字形毕星团，再往前就是昴星团。',
      ko: '오리온의 삼태성을 연장하면 주황색 1등성 알데바란과 V자 모양 히아데스 성단, 그 너머 플레이아데스 성단을 찾을 수 있습니다.',
      es: 'Prolonga el Cinturón de Orión hasta la anaranjada Aldebarán y la “V” de las Híades; más allá brillan las Pléyades.',
      fr: 'Prolongez la Ceinture d’Orion vers Aldébaran orangée et le V des Hyades, jusqu’aux Pléiades.',
    },
    mythology: {
      en: 'The snow-white bull form taken by Zeus to carry Europa. Its long horns point toward Orion, housing the Crab Nebula (M1) at one tip.',
      zh: '宙斯为带走欧罗巴化身的白牛，长角指向猎户座，角尖附近藏着著名的蟹状星云（M1）。',
      ko: '제우스가 에우로페를 태우기 위해 변신한 흰 황소. 뿔 끝 부근에 게 성운(M1)이 자리합니다.',
      es: 'El toro blanco en el que se transformó Zeus. Cerca de uno de sus cuernos reside la Nebulosa del Cangrejo (M1).',
      fr: 'Le taureau blanc de Zeus. Près de l’une de ses cornes se trouve la nébuleuse du Crabe (M1).',
    },
    quizHint: {
      en: 'Amber eye Aldebaran in a V-shaped face with two long sweeping horns',
      zh: '以橙色毕宿五为牛眼的V字形牛脸与两支长角',
      ko: '주황색 알데바란이 포함된 V자 얼굴과 길게 뻗은 두 뿔',
      es: 'Rostro en forma de V con la anaranjada Aldebarán y dos largos cuernos',
      fr: 'Visage en V autour d’Aldébaran orangée prolongé par deux longues cornes',
    },
  },
  gemini: {
    names: { ja: 'ふたご座', en: 'Gemini', zh: '双子座', ko: '쌍둥이자리', es: 'Géminis', fr: 'Gémeaux' },
    findingTip: {
      en: 'Draw a line from Rigel through Betelgeuse and keep going to find the bright twin heads Castor and Pollux standing side by side.',
      zh: '从参宿七经参宿四继续延伸，就能找到并肩闪耀的双子头星北河二与北河三。',
      ko: '리겔에서 베텔게우스를 지나 직선으로 연장하면 나란히 빛나는 카스토르와 폴룩스를 만날 수 있습니다.',
      es: 'Traza una línea desde Rigel pasando por Betelgeuse para hallar las cabezas gemelas Cástor y Pólux.',
      fr: 'Reliez Rigel à Betelgeuse et prolongez pour découvrir les deux têtes brillantes Castor et Pollux.',
    },
    mythology: {
      en: 'Inseparable twin brothers Castor and Pollux. Immortal Pollux shared his immortality with Castor so they could shine together forever.',
      zh: '情同手足的卡斯托尔与波吕克斯兄弟。不朽的弟弟与兄长分享永生，共同化作双子星。',
      ko: '우애 깊은 쌍둥이 형제 카스토르와 폴룩스. 불멸의 동생이 형과 생명을 나누며 밤하늘에 함께 올랐습니다.',
      es: 'Los hermanos gemelos Cástor y Pólux, unidos eternamente en el firmamento por su lealtad.',
      fr: 'Les frères jumeaux Castor et Pollux, réunis pour l’éternité dans la voûte céleste.',
    },
    quizHint: {
      en: 'Twin bright heads Castor & Pollux with two parallel star chains',
      zh: '北河二与北河三并列为双子头部，延伸出两条平行星链',
      ko: '카스토르와 폴룩스 두 머리에 나란히 뻗은 평행선 형태',
      es: 'Dos cabezas brillantes (Cástor y Pólux) con dos cuerpos paralelos',
      fr: 'Deux têtes jumelles (Castor et Pollux) prolongées de deux lignes parallèles',
    },
  },
  canis_major: {
    names: { ja: 'おおいぬ座', en: 'Canis Major', zh: '大犬座', ko: '큰개자리', es: 'Can Mayor', fr: 'Grand Chien' },
    findingTip: {
      en: 'Extend Orion’s Belt straight down-left to reach Sirius (-1.5 mag), the brightest star in Earth’s entire night sky!',
      zh: '将猎户座腰带向左下方延伸，即直指全天最亮的恒星——天狼星（-1.5等）！',
      ko: '오리온의 삼태성을 왼쪽 아래로 쭉 연장하면 밤하늘에서 가장 밝은 별 시리우스(-1.5등)가 나타납니다!',
      es: 'Sigue el Cinturón de Orión hacia abajo para dar con Sirio (-1,5 mag), la estrella más brillante del cielo nocturno.',
      fr: 'Prolongez la Ceinture d’Orion pour tomber sur Sirius (-1,5 mag), l’étoile la plus brillante du ciel nocturne.',
    },
    mythology: {
      en: 'Orion’s faithful hunting hound. Sirius lies just 8.6 light-years from Earth and heralded the annual Nile flood in ancient Egypt.',
      zh: '猎人奥利翁忠实的猎犬。天狼星距地球仅8.6光年，曾是古埃及尼罗河泛滥的历法标志。',
      ko: '사냥꾼 오리온의 충직한 사냥개. 시리우스는 지구에서 약 8.6광년으로 매우 가까운 밝은 항성입니다.',
      es: 'El fiel perro de caza de Orión. Sirio está a solo 8,6 años luz y anunciaba la crecida del Nilo.',
      fr: 'Le chien fidèle d’Orion. Sirius, à seulement 8,6 années-lumière, annonçait les crues du Nil.',
    },
    quizHint: {
      en: 'Blazing Sirius at the chest with leaping front & triangular hind legs',
      zh: '全天最亮的天狼星位于胸口，勾勒出跃动的大犬轮廓',
      ko: '가장 밝은 시리우스가 가슴에서 빛나는 달리는 개 모양',
      es: 'La deslumbrante Sirio en el pecho con patas delanteras y traseras en triángulo',
      fr: 'L’éclatante Sirius au poitrail et une silhouette de chien bondissant',
    },
  },
  ursa_major: {
    names: { ja: 'おおぐま座（北斗七星）', en: 'Ursa Major (Big Dipper)', zh: '大熊座（北斗七星）', ko: '큰곰자리 (북두칠성)', es: 'Osa Mayor (El Carro)', fr: 'Grande Ourse' },
    findingTip: {
      en: 'Spot the giant 7-star ladle in the northern sky. Extend the line from Merak through Dubhe 5× to pinpoint Polaris, the North Star!',
      zh: '在北天寻找巨大的七星勺形。将天璇至天枢连线延长5倍，即可准确找到北极星！',
      ko: '북쪽 하늘의 커다란 국자 모양. 메라크에서 두베로 5배 연장하면 북극성을 바로 찾을 수 있습니다!',
      es: 'Localiza el gran cucharón al norte. Prolonga 5 veces la línea de Merak a Dubhe para hallar la Estrella Polar.',
      fr: 'Repérez la grande casserole au nord. Prolongez 5 fois l’axe Mérak–Dubhé pour trouver l’Étoile Polaire.',
    },
    mythology: {
      en: 'Callisto transformed into the Great Bear. Curving smoothly out from its handle forms the Spring Great Curve toward Arcturus and Spica.',
      zh: '化作大熊的仙女卡利斯托。顺着勺柄弧线延伸，即构成指向大角星与角宿一的春季大曲线。',
      ko: '곰으로 변한 요정 칼리스토. 국자 손잡이 곡선을 따라가면 아크투루스와 스피카로 이어집니다.',
      es: 'Calisto transformada en osa. Siguiendo el arco de su cola llegas a Arturo y Espiga.',
      fr: 'Callisto changée en ourse. L’arc de son manche mène directement vers Arcturus et Spica.',
    },
    quizHint: {
      en: 'Iconic 7-star ladle: 4-star bowl and 3-star curved handle',
      zh: '四星斗身与三星弧柄组成的标志性大勺形',
      ko: '4개의 사발과 3개의 구부러진 손잡이로 된 국자 모양',
      es: 'Inconfundible cucharón de 7 estrellas con cuenco y mango curvo',
      fr: 'Casserole iconique de 7 étoiles avec manche courbé',
    },
  },
  leo: {
    names: { ja: 'しし座', en: 'Leo', zh: '狮子座', ko: '사자자리', es: 'Leo', fr: 'Lion' },
    findingTip: {
      en: 'Look for the backwards question-mark "Sickle of Leo" anchored by 1st-magnitude Regulus, with a triangular tail ending at Denebola.',
      zh: '寻找由一等星轩辕十四领衔的反问号“狮子大镰刀”，左侧是延伸至五帝座一的尾部三角形。',
      ko: '1등성 레굴루스가 받치는 뒤집힌 물음표(사자의 큰 낫)와 꼬리 별 데네볼라의 삼각형을 찾으세요.',
      es: 'Busca la “Hoz de Leo” en forma de interrogación invertida con Régulo en la base y Denébola en la cola.',
      fr: 'Repérez la « Faucille » en point d’interrogation inversé ancrée sur Régulus, prolongée vers Dénébola.',
    },
    mythology: {
      en: 'The invulnerable Nemean Lion defeated by Hercules in his First Labor. Source of the famous November Leonid meteor shower.',
      zh: '赫拉克勒斯第一项试炼中击败的刀枪不入的涅墨亚雄狮，每年11月带来著名的狮子座流星雨。',
      ko: '헤라클레스가 첫 번째 과업에서 물리친 네메아의 사자. 11월 사자자리 유성우의 모체입니다.',
      es: 'El león de Nemea vencido por Hércules. Da nombre a la lluvia de meteoros Leónidas de noviembre.',
      fr: 'Le lion de Némée vaincu par Héraclès, associé aux célèbres météores Léonides de novembre.',
    },
    quizHint: {
      en: 'Backwards question-mark Sickle with Regulus & triangular hindquarters',
      zh: '反问号形“狮子大镰刀”与左侧三角形躯干',
      ko: '뒤집힌 물음표 모양의 갈기와 왼쪽 삼각형 몸통',
      es: 'Hoz en interrogación invertida con Régulo y triángulo trasero',
      fr: 'Faucille en point d’interrogation inversé et triangle arrière',
    },
  },
  virgo: {
    names: { ja: 'おとめ座', en: 'Virgo', zh: '室女座', ko: '처녀자리', es: 'Virgo', fr: 'Vierge' },
    findingTip: {
      en: 'Follow the Big Dipper’s handle through Arcturus and keep curving to the crisp blue-white 1st-magnitude pearl star Spica.',
      zh: '沿北斗勺柄经大角星继续划出春季大曲线，即可找到宛如蓝白珍珠的一等星角宿一。',
      ko: '북두칠성 손잡이에서 아크투루스를 거쳐 곡선을 이어가면 푸른 진주 같은 1등성 스피카에 닿습니다.',
      es: 'Sigue la Gran Curva desde la Osa Mayor pasando por Arturo hasta la brillante Espiga azulada.',
      fr: 'Prolongez la Grande Courbe via Arcturus jusqu’à Spica, étoile blanc-bleu de 1re magnitude.',
    },
    mythology: {
      en: 'The harvest goddess Demeter or Astraea holding a sheaf of wheat (Spica). Home to the colossal Virgo Cluster of thousands of galaxies.',
      zh: '手持麦穗（角宿一）的丰收女神。这片天区蕴藏着由数千个星系组成的室女座星系团。',
      ko: '보리 이삭(스피카)을 든 풍요의 여신. 이 성역에는 수천 개의 은하가 모인 처녀자리 은하단이 펼쳐져 있습니다.',
      es: 'La diosa de la cosecha portando una espiga de trigo (Spica). Alberga el enorme Cúmulo de Galaxias de Virgo.',
      fr: 'Déesse des moissons tenant un épi de blé (Spica), abritant le gigantesque amas de galaxies de la Vierge.',
    },
    quizHint: {
      en: 'Graceful Y-shaped figure anchored by sapphire-white 1st-mag Spica',
      zh: '南端闪耀蓝白一等星角宿一的优美Y字形星图',
      ko: '남쪽의 푸른 1등성 스피카와 우아한 Y자 형태',
      es: 'Elegante figura en Y coronada por la azulada Espiga',
      fr: 'Silhouette élancée en Y ancrée sur l’éclatante Spica',
    },
  },
  bootes: {
    names: { ja: 'うしかい座', en: 'Boötes', zh: '牧夫座', ko: '목동자리', es: 'Boyero', fr: 'Bouvier' },
    findingTip: {
      en: '"Arc to Arcturus!" Follow the Big Dipper’s handle to fiery orange Arcturus (-0.05 mag), the brightest star in the northern celestial hemisphere, forming a kite.',
      zh: '顺着北斗七星勺柄弧线延伸，最先遇到的橙红亮星就是北天最亮恒星——大角星，向上展开风筝形。',
      ko: '북두칠성 손잡이 곡선을 따라가면 북반구에서 가장 밝은 주황색 별 아크투루스와 연(넥타이) 모양이 나타납니다.',
      es: 'Sigue el arco de la Osa Mayor hasta la brillante Arturo (-0,05 mag), base de una gran cometa celeste.',
      fr: 'Suivez l’arc de la Grande Ourse jusqu’à Arcturus (-0,05 mag), base d’un grand cerf-volant céleste.',
    },
    mythology: {
      en: 'The Herdsman ("Bear-Watcher") guarding the northern bears. Arcturus is an ancient orange giant just 37 light-years from Earth.',
      zh: '守护北天大熊的牧夫。大角星是距地球仅37光年的橙色巨星，为春季夜空最重要的路标。',
      ko: '북쪽 하늘의 곰을 지키는 목동. 아크투루스는 지구에서 약 37광년 떨어진 거대한 주황색 거성입니다.',
      es: 'El guardián de las Osas boreales. Arturo es una gigante naranja a solo 37 años luz.',
      fr: 'Le gardien des Ourses boréales. Arcturus est une géante orangée à 37 années-lumière.',
    },
    quizHint: {
      en: 'Distinctive kite/necktie shape anchored at the bottom by orange Arcturus',
      zh: '底端为橙色一等星大角星、向上舒展的巨大风筝形',
      ko: '아래쪽 주황색 아크투루스에서 위로 펼쳐지는 커다란 연(넥타이) 모양',
      es: 'Forma de cometa o corbata con la anaranjada Arturo en la base',
      fr: 'Cerf-volant céleste ancré sur l’éclatante Arcturus orangée',
    },
  },
  cygnus: {
    names: { ja: 'はくちょう座', en: 'Cygnus', zh: '天鹅座', ko: '백조자리', es: 'Cisne', fr: 'Cygne' },
    findingTip: {
      en: 'Find the giant Northern Cross gliding along the Milky Way, with luminous Deneb at the tail and gold-and-blue double star Albireo at the beak.',
      zh: '在夏季银河中寻找展翅飞翔的“北十字”，尾部是一等星天津四，喙部是金蓝双星辇道增七。',
      ko: '여름 은하수 한가운데를 날아가는 거대한 북십자성! 꼬리에 데네브, 부리에 황금·사파이어 이중성 알비레오가 빛납니다.',
      es: 'Busca la gran Cruz del Norte volando por la Vía Láctea, con Deneb en la cola y la estrella doble Albireo en el pico.',
      fr: 'Repérez la grande Croix du Nord dans la Voie lactée, de Deneb jusqu’à la célèbre étoile double Albiréo.',
    },
    mythology: {
      en: 'A graceful swan soaring down the Milky Way. Deneb shines tens of thousands of times brighter than the Sun from ~2,600 light-years away.',
      zh: '沿银河优雅翱翔的天鹅。天津四距离约2600光年，光度是太阳的数万倍。',
      ko: '은하수를 따라 우아하게 날아오르는 백조. 데네브는 약 2,600광년 거리에서 태양의 수만 배 밝기로 빛납니다.',
      es: 'Un cisne surcando la Vía Láctea. Deneb brilla decenas de miles de veces más que el Sol.',
      fr: 'Un cygne majestueux traversant la Voie lactée, mené par la supergéante Deneb.',
    },
    quizHint: {
      en: 'Northern Cross soaring down the Milky Way from Deneb to Albireo',
      zh: '从天津四延伸至喙部、双翼舒展的“北十字”',
      ko: '데네브에서 알비레오까지 날개를 펼친 북십자 모양',
      es: 'Cruz del Norte planeando por la Vía Láctea de Deneb a Albireo',
      fr: 'Croix du Nord déployant ses ailes de Deneb à Albiréo',
    },
  },
  lyra: {
    names: { ja: 'こと座', en: 'Lyra', zh: '天琴座', ko: '거문고자리', es: 'Lira', fr: 'Lyre' },
    findingTip: {
      en: 'Look near zenith in summer for dazzling blue-white Vega (0.03 mag) paired with a crisp little parallelogram — home to the Ring Nebula (M57).',
      zh: '夏季天顶附近最耀眼的蓝白零等星就是织女星，紧挨着一个小巧的平行四边形琴身。',
      ko: '여름 밤하늘 천정 부근에서 눈부시게 빛나는 직녀성 베가(0.03등)와 작은 평행사변형을 찾으세요.',
      es: 'Busca la deslumbrante Vega (0,03 mag) junto a un pequeño paralelogramo que alberga la Nebulosa del Anillo (M57).',
      fr: 'Repérez la brillante Véga (0,03 mag) accolée à un petit parallélogramme abritant la nébuleuse de la Lyre (M57).',
    },
    mythology: {
      en: 'The enchanted lyre of Orpheus. Vega is the Weaver Princess of East Asian Qixi/Tanabata legend and will become Earth’s North Star in ~12,000 years.',
      zh: '乐师俄耳甫斯的七弦琴。织女星是东亚七夕传说的女主角，约1.2万年后将成为地球的新北极星。',
      ko: '오르페우스의 리라. 베가는 칠석의 직녀성이며 약 1만 2천 년 뒤 지구의 북극성이 됩니다.',
      es: 'La lira mágica de Orfeo. Vega será la futura Estrella Polar dentro de unos 12.000 años.',
      fr: 'La lyre d’Orphée. Véga deviendra l’étoile polaire de la Terre dans environ 12 000 ans.',
    },
    quizHint: {
      en: 'Blazing 0-magnitude Vega attached to a compact parallelogram',
      zh: '耀眼的织女星紧连一个小巧平行四边形',
      ko: '눈부신 0등성 베가와 그 아래 작은 평행사변형',
      es: 'Brillante Vega junto a un compacto paralelogramo',
      fr: 'Éclatante Véga reliée à un petit parallélogramme',
    },
  },
  aquila: {
    names: { ja: 'わし座', en: 'Aquila', zh: '天鹰座', ko: '독수리자리', es: 'Águila', fr: 'Aigle' },
    findingTip: {
      en: 'Across the Milky Way from Vega, spot rapid-spinning Altair flanked symmetrically by Tarazed and Alshain like a three-star badge.',
      zh: '在银河东岸与织女星隔河相望，两侧紧随两颗伴星的亮星就是牛郎星（河鼓二）。',
      ko: '은하수 건너편 베가 맞은편에서 양옆에 두 별을 거느린 견우성 알타이르를 찾으세요.',
      es: 'Al otro lado de la Vía Láctea frente a Vega brilla Altair, escoltada por Tarazed y Alshain.',
      fr: 'Face à Véga de l’autre côté de la Voie lactée brille Altaïr, flanquée de Tarazed et Alshain.',
    },
    mythology: {
      en: 'The great eagle carrying Zeus’s thunderbolts. In East Asian folklore, Altair is the Cowherd meeting Vega across the Milky Way once a year.',
      zh: '为宙斯运送雷霆的神鹰。在东亚七夕传说中，河鼓二是隔银河与织女相望的牛郎星。',
      ko: '제우스의 번개를 나르는 독수리. 칠석 전설에서는 은하수 너머 직녀를 만나는 견우성으로 사랑받습니다.',
      es: 'El águila portadora de los rayos de Zeus. Altair gira sobre sí misma en solo 9 horas.',
      fr: 'L’aigle de Zeus. Altaïr tourne sur elle-même en à peine 9 heures !',
    },
    quizHint: {
      en: 'Altair flanked tightly by 2 companion stars with wide soaring wings',
      zh: '两侧紧伴双星的牛郎星与舒展的雄鹰双翼',
      ko: '양옆에 별을 거느린 알타이르와 넓게 펼친 독수리 날개',
      es: 'Altair flanqueada por dos compañeras con amplias alas desplegadas',
      fr: 'Altaïr encadrée de deux étoiles voisines aux larges ailes',
    },
  },
  scorpius: {
    names: { ja: 'さそり座', en: 'Scorpius', zh: '天蝎座', ko: '전갈자리', es: 'Escorpio', fr: 'Scorpion' },
    findingTip: {
      en: 'A dramatic S-shaped hook in the southern summer sky! Look for fiery red supergiant Antares at its heart and the curled stinger Shaula.',
      zh: '夏季南方夜空壮观的巨大S形钩！中央燃烧着红色超巨星心宿二，尾端高高翘起毒针。',
      ko: '여름 남쪽 하늘에 거대한 S자를 그리는 전갈! 붉은 심장 안타레스와 말아 올린 독침 꼬리가 특징입니다.',
      es: 'Un gran gancho en S con la roja supergigante Antares en el corazón y el aguijón Shaula en la cola.',
      fr: 'Grand crochet en S dominé par la supergéante rouge Antarès et l’aiguillon Shaula.',
    },
    southTip: {
      ja: '【南半球での見え方】オーストラリアやチリでは冬の天頂近くにさそり座が堂々と昇り、すぐ横に天の川銀河の中心が輝きます！',
      en: '[Southern Hemisphere] In Australia, Brazil & Chile, Scorpius climbs straight overhead in Winter right beside the blazing Milky Way core!',
      zh: '【南半球视角】在南半球冬季，天蝎座高悬天顶，旁边就是壮丽的银河中心！',
      ko: '【남반구 시점】호주와 칠레에서는 겨울 천정 바로 위로 전갈자리와 은하수 중심이 찬란히 떠오릅니다!',
      es: '[Hemisferio Sur] En invierno austral, Escorpio culmina en el cenit junto al núcleo de la Vía Láctea.',
      fr: '[Hémisphère Sud] En hiver austral, le Scorpion culmine au zénith près du cœur de la Voie lactée.',
    },
    mythology: {
      en: 'The giant scorpion that stung Orion — placed on opposite sides of the sky so Orion sets before Scorpius rises.',
      zh: '蛰伤猎人奥利翁的巨蝎。众神将两者安置在天球两端，因此参商永不相见。',
      ko: '오리온을 쏜 거대한 전갈. 두 별자리는 하늘 반대편에 놓여 오리온이 져야 전갈이 떠오릅니다.',
      es: 'El escorpión que picó a Orión; por ello ambos ocupan lados opuestos del cielo y nunca coinciden.',
      fr: 'Le scorpion qui piqua Orion ; placés à l’opposé l’un de l’autre, ils ne se croisent jamais.',
    },
    quizHint: {
      en: 'Fiery red Antares heart with dramatic S-curved stinger tail',
      zh: '红色心宿二与大幅弯曲上翘的S形蝎尾',
      ko: '붉은 심장 안타레스와 크게 휘어 올라간 S자 독침 꼬리',
      es: 'Corazón rojo Antares y cola curvada en forma de S con aguijón',
      fr: 'Cœur rouge Antarès et longue queue recourbée en S',
    },
  },
  cassiopeia: {
    names: { ja: 'カシオペヤ座', en: 'Cassiopeia', zh: '仙后座', ko: '카시오페이아자리', es: 'Casiopea', fr: 'Cassiopée' },
    findingTip: {
      en: 'Unmistakable crisp "W" (or "M") of five bright stars in the northern Milky Way, directly across Polaris from the Big Dipper.',
      zh: '北天银河中极为醒目的五星“W”（或“M”）字形，与北斗七星隔北极星遥遥相对。',
      ko: '북쪽 하늘 은하수 속 뚜렷한 5개 별의 "W"(또는 "M") 모양! 북극성 너머 북두칠성의 맞은편에 있습니다.',
      es: 'Inconfundible “W” (o “M”) de cinco estrellas en el cielo boreal, opuesta a la Osa Mayor respecto a la Polar.',
      fr: 'Célèbre « W » (ou « M ») de cinq étoiles dans le ciel boréal, face à la Grande Ourse.',
    },
    mythology: {
      en: 'Queen Cassiopeia of ancient Ethiopia, circling endlessly around the North Celestial Pole as a lesson in humility.',
      zh: '古代埃塞俄比亚王后卡西俄珀亚，终年在北天极周围旋转。',
      ko: '고대 에티오피아의 왕비 카시오페이아. 북극성 주위를 일 년 내내 맴돌며 빛납니다.',
      es: 'La reina Casiopea de Etiopía, girando eternamente alrededor del polo norte celeste.',
      fr: 'La reine Cassiopée, tournant sans fin autour du pôle céleste nord.',
    },
    quizHint: {
      en: 'Five bright stars forming a bold W / M zigzag in the northern sky',
      zh: '北天清晰闪耀的五星“W”字折线',
      ko: '북쪽 하늘에서 뚜렷하게 빛나는 5개 별의 W자 형태',
      es: 'Cinco estrellas formando una inconfundible W en el cielo norte',
      fr: 'Cinq étoiles dessinant un W caractéristique dans le ciel nord',
    },
  },
  pegasus: {
    names: { ja: 'ペガスス座', en: 'Pegasus', zh: '飞马座', ko: '페가수스자리', es: 'Pegaso', fr: 'Pégase' },
    findingTip: {
      en: 'Spot the huge Great Square of Pegasus overhead in autumn — it serves as the master signpost for finding Andromeda and Pisces.',
      zh: '秋季头顶巨大的“飞马座大四边形”，是辨认整个秋季星空与仙女座的总路标。',
      ko: '가을 하늘 머리 위에 떠 있는 커다란 "페가수스 대사각형"이 가을 별자리의 기준점입니다.',
      es: 'Localiza el enorme Gran Cuadrado de Pegaso en otoño, brújula clave para hallar Andrómeda.',
      fr: 'Repérez le Grand Carré de Pégase en automne, point de repère idéal vers Andromède.',
    },
    mythology: {
      en: 'The winged horse born from Medusa’s blood, curiously depicted flying upside-down across the autumn heavens.',
      zh: '生着双翼的天马佩加索斯，在秋季夜空中以倒飞的姿态驰骋天际。',
      ko: '날개 달린 천마 페가수스. 가을 밤하늘을 거꾸로 날아가는 모습으로 그려집니다.',
      es: 'El caballo alado de la mitología griega, surcando los cielos otoñales.',
      fr: 'Le cheval ailé mythologique traversant le ciel d’automne.',
    },
    quizHint: {
      en: 'Large Great Square with neck and head stretching out to Enif',
      zh: '巨大的秋季大四边形与向外延伸的马颈星链',
      ko: '커다란 가을 대사각형과 서쪽으로 뻗은 천마의 목',
      es: 'Gran Cuadrado otoñal del que se extiende el cuello hasta Enif',
      fr: 'Grand Carré d’automne prolongé par l’encolure vers Enif',
    },
  },
  andromeda: {
    names: { ja: 'アンドロメダ座', en: 'Andromeda', zh: '仙女座', ko: '안드로메다자리', es: 'Andrómeda', fr: 'Andromède' },
    findingTip: {
      en: 'Start at Alpheratz on the Great Square of Pegasus and step through Mirach to Almach. Look just north of Mirach to spot the Andromeda Galaxy (M31)!',
      zh: '从飞马座大四边形一角的壁宿二出发，依次经过奎宿九与天大将军一；奎宿九北侧即为肉眼可见的仙女座星系（M31）！',
      ko: '페가수스 대사각형의 알페라츠에서 미라크·알마크로 이어지는 호를 따라가면 미라크 위쪽에서 안드로메다 은하(M31)를 찾을 수 있습니다!',
      es: 'Parte de Alpheratz en el Cuadrado de Pegaso hacia Mirach y Almach; sobre Mirach brilla la Galaxia de Andrómeda (M31).',
      fr: 'Partez d’Alpheratz vers Mirach et Almach ; juste au-dessus de Mirach se cache la galaxie d’Andromède (M31) !',
    },
    mythology: {
      en: 'Princess Andromeda rescued from the sea monster by Perseus. Home to M31, the farthest object easily visible to the naked human eye (2.5 million ly!).',
      zh: '被英雄珀尔修斯救下的仙女座公主。这里坐落着距地球250万光年的仙女座大星系（M31）。',
      ko: '페르세우스에게 구출된 공주 안드로메다. 맨눈으로 볼 수 있는 가장 먼 천체 안드로메다 은하(250만 광년)가 있습니다.',
      es: 'La princesa rescatada por Perseo. Alberga M31, a 2,5 millones de años luz.',
      fr: 'La princesse sauvée par Persée, abritant la galaxie M31 à 2,5 millions d’années-lumière.',
    },
    quizHint: {
      en: 'Sweeping twin arcs from Alpheratz past Mirach toward M31 Galaxy',
      zh: '从壁宿二经奎宿九伸展、指向M31星系的双弧星链',
      ko: '알페라츠에서 미라크·알마크로 뻗어 M31 은하를 가리키는 두 호',
      es: 'Dos arcos suaves desde Alpheratz pasando por Mirach hacia M31',
      fr: 'Deux arcs élancés d’Alpheratz à Almach pointant vers M31',
    },
  },
  perseus: {
    names: { ja: 'ペルセウス座', en: 'Perseus', zh: '英仙座', ko: '페르세우스자리', es: 'Perseo', fr: 'Persée' },
    findingTip: {
      en: 'Look below Cassiopeia’s W along the Milky Way for a graceful curved arc centered on Mirfak, branching to the winking Demon Star Algol.',
      zh: '在仙后座W下方银河中寻找以天船三为中心的优美弧线，侧枝上是会眨眼的食变星大陵五（恶魔之星）。',
      ko: '카시오페이아 W 아래 은하수 속에서 미르파크 중심의 호와 주기적으로 깜빡이는 알골(악마의 별)을 찾으세요.',
      es: 'Bajo la W de Casiopea brilla el arco de Mirfak y la famosa estrella variable Algol, el “Ojo del Demonio”.',
      fr: 'Sous le W de Cassiopée s’étend l’arc de Mirfak et la célèbre variable à éclipses Algol.',
    },
    mythology: {
      en: 'Hero who slayed Medusa and saved Andromeda. Algol ("Demon Star") visibly dims every 2.87 days as a fainter companion eclipses it.',
      zh: '斩杀美杜莎的希腊英雄。代表美杜莎之眼的大陵五每2.87天因伴星遮掩而明显变暗一次。',
      ko: '메두사를 물리친 영웅 페르세우스. 메두사의 눈 알골은 약 2.87일마다 식을 일으켜 밝기가 변합니다.',
      es: 'El héroe que venció a Medusa. Algol parpadea cada 2,87 días al eclipsarse con su estrella compañera.',
      fr: 'Le héros vainqueur de Méduse. Algol faiblit tous les 2,87 jours lors d’éclipses stellaires.',
    },
    quizHint: {
      en: 'Curving heroic arc centered on Mirfak with winking eclipsing star Algol',
      zh: '以天船三为中心呈人字弧形展开、侧伴大陵五的星图',
      ko: '미르파크 중심의 굽은 호와 악마의 별 알골이 반짝이는 형태',
      es: 'Arco heroico centrado en Mirfak con la estrella parpadeante Algol',
      fr: 'Arc centré sur Mirfak avec une branche vers la célèbre Algol',
    },
  },

  // ======================== NEW SOUTHERN HEMISPHERE CONSTELLATIONS ========================
  crux: {
    names: { ja: 'みなみじゅうじ座（南十字）', en: 'Crux (Southern Cross)', zh: '南十字座', ko: '남십자자리', es: 'Cruz del Sur', fr: 'Croix du Sud' },
    findingTip: {
      en: 'Icon of the Southern Sky! Four brilliant stars form a compact kite-shaped cross embedded in the Milky Way beside the dark Coalsack Nebula. Extend its long axis 4.5× to find South!',
      zh: '南半球夜空的象征！四颗亮星在银河中构成精致的十字形，将长轴延长4.5倍即可指示正南方！',
      ko: '남반구 밤하늘의 상징! 은하수 속 4개의 밝은 별이 단단한 십자가를 이루며 긴 축을 4.5배 연장하면 남극점을 가리킵니다!',
      es: '¡Emblema del cielo austral! Cuatro estrellas brillantes forman una cruz compacta junto al Saco de Carbón; prolonga su eje 4,5× hacia el Polo Sur.',
      fr: 'Emblème du ciel austral ! Quatre étoiles brillantes dessinent une croix compacte dans la Voie lactée ; prolongez son grand axe 4,5× vers le sud.',
    },
    mythology: {
      en: 'The smallest yet most famous of all 88 constellations — featured on the flags of Australia, New Zealand, Brazil, and Samoa. Invisible north of ~25°N!',
      zh: '全天88星座中面积最小却最负盛名的星座，绘于澳大利亚、新西兰、巴西等国国旗上。在北纬25°以北几乎看不见！',
      ko: '88개 별자리 중 가장 작지만 가장 유명한 별자리로 호주·뉴질랜드·브라질 국기에 그려져 있습니다. 한국·일본 본토에서는 보이지 않습니다!',
      es: 'La más pequeña pero célebre de las 88 constelaciones, presente en las banderas de Australia, Brasil y Nueva Zelanda.',
      fr: 'La plus petite mais la plus célèbre des 88 constellations, présente sur les drapeaux de l’Australie et du Brésil.',
    },
    quizHint: {
      en: 'Compact iconic 4-star cross of the Southern Sky with ruby Gacrux & blazing Acrux',
      zh: '南天标志性的紧凑十字星群，顶端红星与底端亮蓝星相映',
      ko: '남반구를 상징하는 아담한 십자가 모양(아크룩스·미모사·가크룩스)',
      es: 'Cruz compacta e inconfundible del cielo austral con Acrux y Gacrux',
      fr: 'Petite croix brillante emblématique du ciel austral',
    },
  },
  centaurus: {
    names: { ja: 'ケンタウルス座', en: 'Centaurus', zh: '半人马座', ko: '센타우루스자리', es: 'Centauro', fr: 'Centaure' },
    findingTip: {
      en: 'Right beside the Southern Cross shine the two dazzling "Pointers": Alpha Centauri (the closest star system to Earth at 4.37 ly!) and Hadar, pointing straight at Crux.',
      zh: '紧邻南十字座的两颗璀璨指极星就是南门二（距太阳系最近的恒星系，4.37光年！）与马腹一。',
      ko: '남십자자리 바로 옆에서 빛나는 두 길잡이 별 알파 센타우리(지구에서 가장 가까운 항성계, 4.37광년!)와 하다르를 찾으세요.',
      es: 'Junto a la Cruz del Sur brillan los dos “Punteros”: Alfa Centauri (el sistema estelar más cercano al Sol, a 4,37 años luz) y Hadar.',
      fr: 'Juste à côté de la Croix du Sud brillent Alpha du Centaure (l’étoile la plus proche du Soleil, 4,37 al !) et Hadar.',
    },
    mythology: {
      en: 'Chiron, wise centaur mentor of Greek heroes. Home to Proxima Centauri (our nearest stellar neighbor) and Omega Centauri, the largest globular cluster in our galaxy.',
      zh: '希腊英雄们的智者导师喀戎。这里拥有距离太阳最近的比邻星以及银河系最大的球状星团半人马座ω。',
      ko: '지혜로운 켄타우로스 케이론. 태양계에서 가장 가까운 프록시마 센타우리와 최대 구상성단 오메가 센타우리가 있습니다.',
      es: 'El sabio centauro Quirón. Alberga Próxima Centauri y el gigantesco cúmulo globular Omega Centauri.',
      fr: 'Le sage centaure Chiron, abritant Proxima du Centaure et le colossal amas globulaire Oméga du Centaure.',
    },
    quizHint: {
      en: 'Home to Earth’s nearest star Alpha Centauri & Hadar pointing toward Crux',
      zh: '拥有距地球最近的半人马座α与马腹一双亮星的宏大南天星座',
      ko: '가장 가까운 별 알파 센타우리와 하다르가 남십자자리를 가리키는 대형 별자리',
      es: 'Gran constelación austral con Alfa Centauri y Hadar apuntando a la Cruz',
      fr: 'Grande constellation australe incluant Alpha du Centaure et Hadar',
    },
  },
  carina: {
    names: { ja: 'りゅうこつ座', en: 'Carina', zh: '船底座', ko: '용골자리', es: 'Carina (La Quilla)', fr: 'Carène' },
    findingTip: {
      en: 'Look south of Sirius for radiant Canopus (-0.74 mag) — the 2nd brightest star in the entire night sky! The sweeping keel holds the glowing Carina Nebula.',
      zh: '在天狼星正南方向寻找全天第二亮恒星——老人星（-0.74等）！船底弧线中还藏着壮丽的船底座星云。',
      ko: '시리우스 남쪽에서 밤하늘 전체 2위 밝기인 카노푸스(-0.74등)를 찾으세요! 웅장한 에타 카리나 성운도 품고 있습니다.',
      es: 'Al sur de Sirio resplandece Canopus (-0,74 mag), la segunda estrella más brillante del firmamento entero.',
      fr: 'Au sud de Sirius brille Canopus (-0,74 mag), la 2e étoile la plus brillante de tout le ciel nocturne !',
    },
    mythology: {
      en: 'The keel of the legendary ship Argo Navis. In East Asia, seeing low-horizon Canopus (the Star of Longevity / 南極老人星) was said to bring long life!',
      zh: '神话大船阿尔戈号的船底龙骨。在东亚文化中，老人星被称为“南极老人星（寿星）”，相传得见者可延年益寿。',
      ko: '아르고 호의 용골. 동아시아에서는 남쪽 낮은 지평선에서 보이는 카노푸스를 "노인성(수성)"이라 하여 보면 장수한다고 전해집니다.',
      es: 'La quilla de la mítica nave Argo. Alberga la supergigante Canopus y la gigantesca Nebulosa de Carina.',
      fr: 'La quille du navire Argo, abritant Canopus et la spectaculaire nébuleuse de la Carène.',
    },
    quizHint: {
      en: 'Sweeping ship keel led by dazzling Canopus, 2nd brightest star in the sky',
      zh: '以全天第二亮星老人星为首、舒展如船底龙骨的南天星群',
      ko: '전천 2위 밝기 카노푸스가 이끄는 배의 용골 모양',
      es: 'Quilla arqueada liderada por Canopus, la segunda estrella más brillante',
      fr: 'Quille élancée menée par Canopus, 2e étoile la plus brillante du ciel',
    },
  },
  piscis_austrinus: {
    names: { ja: 'みなみのうお座', en: 'Piscis Austrinus', zh: '南鱼座', ko: '남쪽물고기자리', es: 'Pez Austral', fr: 'Poisson Austral' },
    findingTip: {
      en: 'Extend the western edge of the Great Square of Pegasus southward to reach Fomalhaut (1.2 mag) — the sole bright 1st-magnitude beacon of the autumn sky, soaring overhead in the South!',
      zh: '将飞马座大四边形西侧边向南延伸，直达秋季夜空唯一的孤星一等星——北落师门（1.2等）！',
      ko: '페가수스 대사각형의 서쪽 변을 남쪽으로 연장하면 가을 하늘의 유일한 1등성 포말하우트(1.2등)를 만납니다!',
      es: 'Prolonga el borde oeste del Cuadrado de Pegaso al sur para hallar Fomalhaut (1,2 mag), joya solitaria del otoño.',
      fr: 'Prolongez le bord ouest du Carré de Pégase vers le sud pour trouver Fomalhaut (1,2 mag), phare solitaire.',
    },
    mythology: {
      en: 'The Southern Fish drinking the water poured by Aquarius. Fomalhaut ("Mouth of the Fish") is surrounded by an iconic dusty debris ring.',
      zh: '承接宝瓶座倾泻之水的南鱼。北落师门周围环绕着被哈勃望远镜直接拍到的壮观尘埃环。',
      ko: '물병자리가 붓는 물을 마시는 남쪽 물고기. 포말하우트 주위에는 거대한 먼지 원반 고리가 둘러싸고 있습니다.',
      es: 'El pez austral que bebe el agua de Acuario. Fomalhaut posee un célebre anillo de polvo circunestelar.',
      fr: 'Le Poisson austral buvant l’eau du Verseau. Fomalhaut est entourée d’un célèbre anneau de poussières.',
    },
    quizHint: {
      en: 'Oval fish outline anchored by lonely 1st-magnitude Fomalhaut',
      zh: '以孤傲一等星北落师门为首的椭圆鱼形',
      ko: '가을의 유일한 1등성 포말하우트가 빛나는 물고기 윤곽',
      es: 'Silueta ovalada de pez liderada por la solitaria Fomalhaut',
      fr: 'Silhouette ovale de poisson guidée par la solitaire Fomalhaut',
    },
  },

  // ======================== FINALES ========================
  winter_triangle: {
    names: { ja: '冬の大三角とダイヤモンド', en: 'Winter Triangle & Hexagon', zh: '冬季大三角与钻石', ko: '겨울 대삼각형과 육각형', es: 'Triángulo y Hexágono Invernal', fr: 'Triangle & Hexagone d’Hiver' },
    findingTip: {
      en: 'Connect Betelgeuse, Sirius, and Procyon for the Winter Triangle, then loop through Rigel, Aldebaran, Capella & Pollux for the Winter Hexagon!',
      zh: '连接参宿四、天狼星与南河三组成冬季大三角，外圈再串联参宿七、毕宿五、五车二与北河三即成冬季大钻石！',
      ko: '베텔게우스·시리우스·프로키온의 대삼각형과 6개의 1등성이 이루는 거대한 겨울의 다이아몬드를 연결하세요!',
      es: 'Une Betelgeuse, Sirio y Proción para el Triángulo, y rodéalo con Rigel, Aldebarán, Capella y Pólux.',
      fr: 'Reliez Betelgeuse, Sirius et Procyon, puis encerclez-les par Rigel, Aldébaran, Capella et Pollux !',
    },
    mythology: {
      en: 'Seven blazing 1st-magnitude stars gathered in one grand asterism — the ultimate seasonal sky roadmap.',
      zh: '七颗一等亮星齐聚一堂，是一年中最奢华的星空导航图。',
      ko: '7개의 1등성이 한자리에 모이는 일 년 중 가장 화려한 밤하늘의 이정표입니다.',
      es: 'Siete estrellas de primera magnitud reunidas en la gran brújula del cielo invernal.',
      fr: 'Sept étoiles de 1re magnitude réunies dans la plus spectaculaire figure saisonnière.',
    },
    quizHint: {
      en: 'Winter Triangle (Sirius, Betelgeuse, Procyon) framed by the 1st-mag Hexagon',
      zh: '参宿四・天狼星・南河三大三角与外圈一等星钻石',
      ko: '시리우스·베텔게우스·프로키온 대삼각형과 겨울 다이아몬드',
      es: 'Triángulo de Sirio, Betelgeuse y Proción enmarcado en el hexágono',
      fr: 'Triangle Sirius–Betelgeuse–Procyon entouré de l’Hexagone d’Hiver',
    },
  },
  spring_curve: {
    names: { ja: '春の大曲線と大三角', en: 'Spring Great Curve & Triangle', zh: '春季大曲线与大三角', ko: '봄의 대곡선과 대삼각형', es: 'Gran Curva y Triángulo Primaveral', fr: 'Grande Courbe & Triangle de Printemps' },
    findingTip: {
      en: 'Arc from the Big Dipper’s handle to Arcturus and speed on to Spica — then connect Denebola to complete the Spring Triangle!',
      zh: '顺北斗勺柄弧线连接大角星与角宿一构成春季大曲线，再连五帝座一即得春季大三角！',
      ko: '북두칠성 손잡이에서 아크투루스→스피카로 대곡선을 그리고 데네볼라를 이어 봄의 대삼각형을 완성하세요!',
      es: 'Traza el arco desde la Osa Mayor a Arturo y Espiga, y cierra el triángulo con Denébola.',
      fr: 'Suivez l’arc Grande Ourse → Arcturus → Spica, puis refermez le triangle avec Dénébola.',
    },
    mythology: {
      en: 'The essential navigation curve used by stargazers across the northern hemisphere to sweep across spring skies.',
      zh: '北半球观星者最常用的春季星空导航大弧线。',
      ko: '봄철 밤하늘을 안내하는 가장 실용적인 별자리 길잡이 대곡선입니다.',
      es: 'La gran ruta celeste que guía a los observadores por todo el cielo de primavera.',
      fr: 'Le grand arc céleste indispensable pour naviguer dans le ciel de printemps.',
    },
    quizHint: {
      en: 'Sweeping curve from Big Dipper through Arcturus & Spica + Denebola triangle',
      zh: '北斗勺柄延伸至大角星与角宿一，并与五帝座一组成大三角',
      ko: '북두칠성 손잡이에서 아크투루스·스피카로 이어지는 대곡선과 삼각형',
      es: 'Gran arco hacia Arturo y Espiga cerrando triángulo con Denébola',
      fr: 'Arc vers Arcturus et Spica complété en triangle avec Dénébola',
    },
  },
  summer_triangle: {
    names: { ja: '夏の大三角と天の川', en: 'Summer Triangle', zh: '夏季大三角与银河', ko: '여름 대삼각형과 은하수', es: 'Triángulo de Verano', fr: 'Triangle d’Été' },
    findingTip: {
      en: 'Vega, Deneb, and Altair bridge the Milky Way — even from bright city skies, this huge triangle points straight to Cygnus, Lyra & Aquila.',
      zh: '织女星、天津四与牛郎星跨越夏季银河，即使在城市夜空也能一眼认出这片巨大三角形！',
      ko: '베가·데네브·알타이르가 은하수를 가로지르는 거대한 삼각형! 도심에서도 선명하게 보입니다.',
      es: 'Vega, Deneb y Altair cruzan la Vía Láctea formando un enorme triángulo visible incluso desde ciudades.',
      fr: 'Véga, Deneb et Altaïr enjambent la Voie lactée en un triangle géant visible même en ville.',
    },
    mythology: {
      en: 'The beloved crossroads of summer starlight, uniting the Tanabata lovers Vega & Altair with the soaring swan Deneb.',
      zh: '串联起牛郎织女与飞翔天鹅的夏季星空十字路口。',
      ko: '견우와 직녀, 그리고 은하수를 건너는 백조가 만나는 여름 밤하늘의 무대입니다.',
      es: 'El célebre cruce estival que reúne a Cisne, Lira y Águila sobre la Vía Láctea.',
      fr: 'Le grand carrefour d’été unissant le Cygne, la Lyre et l’Aigle sur la Voie lactée.',
    },
    quizHint: {
      en: 'Giant triangle of Vega, Deneb & Altair spanning the Milky Way',
      zh: '织女星、天津四与牛郎星横跨银河的巨大三角形',
      ko: '베가·데네브·알타이르가 이루는 거대한 여름 삼각형',
      es: 'Enorme triángulo formado por Vega, Deneb y Altair sobre la Vía Láctea',
      fr: 'Triangle géant de Véga, Deneb et Altaïr traversant la Voie lactée',
    },
  },
  autumn_square: {
    names: { ja: '秋の四辺形と王家の星列', en: 'Great Square & Royal Chain', zh: '秋季四边形与王族星链', ko: '가을 대사각형과 왕가의 별길', es: 'Gran Cuadrado y Cadena Real', fr: 'Grand Carré & Chaîne Royale' },
    findingTip: {
      en: 'From Pegasus’s Great Square, follow Alpheratz → Mirach → Almach → Mirfak straight across Andromeda into Perseus!',
      zh: '从飞马座大四边形出发，沿壁宿二→奎宿九→天大将军一→天船三一路贯穿仙女座与英仙座！',
      ko: '페가수스 대사각형에서 알페라츠→미라크→알마크→미르파크로 이어지는 장대한 별의 다리!',
      es: 'Desde el Cuadrado de Pegaso sigue la cadena Alpheratz → Mirach → Almach → Mirfak hasta Perseo.',
      fr: 'Depuis le Grand Carré, suivez Alpheratz → Mirach → Almach → Mirfak jusqu’à Persée !',
    },
    mythology: {
      en: 'The grand finale of the autumn royal myth uniting Pegasus, Princess Andromeda, and hero Perseus.',
      zh: '串联飞马、仙女公主与英雄珀尔修斯的秋季神话总汇。',
      ko: '페가수스·안드로메다·페르세우스 고대 왕가 신화가 하나로 이어지는 대성군입니다.',
      es: 'El gran arco otoñal que entrelaza a Pegaso, Andrómeda y Perseo.',
      fr: 'La grande chaîne automnale reliant Pégase, Andromède et Persée.',
    },
    quizHint: {
      en: 'Great Square of Pegasus extending into the glowing Andromeda–Perseus chain',
      zh: '飞马座大四边形延伸至仙女座与英仙座的星光长链',
      ko: '페가수스 대사각형에서 안드로메다·페르세우스로 이어지는 별의 사슬',
      es: 'Gran Cuadrado de Pegaso prolongado en la cadena de Andrómeda y Perseo',
      fr: 'Grand Carré de Pégase prolongé par la chaîne d’Andromède et Persée',
    },
  },
  southern_cross_sky: {
    names: { ja: '南十字とポインターズ星群', en: 'Southern Cross & The Pointers', zh: '南十字与南天指极星群', ko: '남십자성과 포인터즈 성군', es: 'Cruz del Sur y Los Punteros', fr: 'Croix du Sud & Pointeurs Austraux' },
    findingTip: {
      en: 'Unite the Southern Cross (Crux) with the two brilliant Pointers (Alpha & Beta Centauri) and sweep across Carina to blazing Canopus — the master guide to the Southern Hemisphere sky!',
      zh: '将南十字座与两颗指极星（南门二、马腹一）以及老人星连成一体，这就是辨认整个南半球夜空的总星图！',
      ko: '남십자자리와 두 포인터즈(알파·베타 센타우리), 그리고 카노푸스를 하나로 연결하는 남반구 밤하늘의 총결산!',
      es: 'Une la Cruz del Sur con los Punteros (Alfa y Beta Centauri) y deslízate hasta Canopus: el mapa maestro del cielo austral.',
      fr: 'Reliez la Croix du Sud aux deux Pointeurs (Alpha & Bêta du Centaure) puis à Canopus : la carte maîtresse du ciel austral !',
    },
    mythology: {
      en: 'For millennia, Polynesian, Australian Aboriginal, and southern ocean navigators steered across vast seas using the Southern Cross, the Pointers, and Canopus.',
      zh: '数千年来，波利尼西亚与南太平洋航海家凭借南十字座、指极星与老人星跨越浩瀚大洋。',
      ko: '수천 년 동안 폴리네시아와 남반구 항해사들이 광활한 바다를 건널 때 나침반으로 삼았던 남천의 별길입니다.',
      es: 'Durante milenios, los navegantes del hemisferio sur guiaron sus travesías por la Cruz del Sur, los Punteros y Canopus.',
      fr: 'Pendant des millénaires, les navigateurs austraux ont traversé les océans grâce à la Croix du Sud et Canopus.',
    },
    quizHint: {
      en: 'Southern Cross paired with Alpha/Beta Centauri Pointers and blazing Canopus',
      zh: '南十字座、南门二双指极星与老人星组成的南天大星群',
      ko: '남십자자리·알파 센타우리 포인터즈·카노푸스가 어우러진 남반구 대성군',
      es: 'Cruz del Sur junto a los Punteros de Centauro y la brillante Canopus',
      fr: 'Croix du Sud accompagnée des Pointeurs du Centaure et de Canopus',
    },
  },
};

export function getConstellationName(c, lang = getLanguage()) {
  if (!c) return '';
  const loc = CONSTELLATION_LOC[c.id];
  if (loc?.names?.[lang]) return loc.names[lang];
  return lang === 'ja' ? c.nameJa : c.nameEn;
}

export function getConstellationTip(c, lang = getLanguage(), country = null) {
  if (!c) return '';
  const loc = CONSTELLATION_LOC[c.id];
  let base = lang === 'ja' ? c.findingTip : (loc?.findingTip?.[lang] || loc?.findingTip?.en || c.findingTip);
  if (country?.hemisphere === 'south' && loc?.southTip) {
    const extra = loc.southTip[lang] || loc.southTip.en || loc.southTip.ja;
    if (extra) base = `${base}\n${extra}`;
  }
  return base;
}

export function getConstellationMyth(c, lang = getLanguage()) {
  if (!c) return '';
  const loc = CONSTELLATION_LOC[c.id];
  return lang === 'ja' ? c.mythology : (loc?.mythology?.[lang] || loc?.mythology?.en || c.mythology);
}

export function getConstellationQuizHint(c, lang = getLanguage()) {
  if (!c) return '';
  const loc = CONSTELLATION_LOC[c.id];
  return lang === 'ja' ? c.quizHint : (loc?.quizHint?.[lang] || loc?.quizHint?.en || c.quizHint);
}

export function getStarName(star, lang = getLanguage()) {
  if (!star) return '';
  if (lang === 'ja') return star.nameJa;
  if (star.names?.[lang]) return star.names[lang];
  return star.nameEn || star.nameJa;
}

export function getStarFact(star, lang = getLanguage()) {
  if (!star) return '';
  if (lang === 'ja') return star.fact;
  if (star.facts?.[lang]) return star.facts[lang];
  return star.factEn || `${star.nameEn} (${star.bayer}, mag ${star.mag.toFixed(1)})`;
}
