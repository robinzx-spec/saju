/*!
 * SAJU. — saju-engine.js
 * ---------------------------------------------------------------------------
 * Dependency-free Korean Four Pillars (사주팔자 / 四柱八字) calculator.
 *
 *   • Year pillar   — switches at 입춘 (Lichun, solar longitude 315°)
 *   • Month pillar  — switches at the 12 "jeol" solar terms (30° apart),
 *                     Heavenly Stem by the Five-Tiger rule (五虎遁)
 *   • Day pillar    — continuous 60-day cycle (JDN + 49) mod 60; the day
 *                     turns over at 23:00 (子時) per the late-Zi convention
 *   • Hour pillar   — 12 double-hours, Heavenly Stem by the Five-Rat rule (五鼠遁)
 *   • Solar terms   — Meeus low-precision apparent solar longitude + Newton
 *                     root solve (≈ ±6 min). See README for caveats.
 *
 * Export: window.SajuEngine (UMD-ish, also module.exports for tests)
 * ---------------------------------------------------------------------------
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SajuEngine = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var KST_OFFSET_MS = 9 * 3600 * 1000;
  var ELEMENT_ORDER = ['wood', 'fire', 'earth', 'metal', 'water'];

  /* ------------------------------------------------------------------ */
  /*  Heavenly Stems (天干)                                                */
  /* ------------------------------------------------------------------ */
  var STEMS = [
    { h: '甲', ko: '갑', rom: 'Gap',    element: 'wood',  polarity: 'yang', image: 'Tall Tree' },
    { h: '乙', ko: '을', rom: 'Eul',    element: 'wood',  polarity: 'yin',  image: 'Wild Vine' },
    { h: '丙', ko: '병', rom: 'Byeong', element: 'fire',  polarity: 'yang', image: 'Midday Sun' },
    { h: '丁', ko: '정', rom: 'Jeong',  element: 'fire',  polarity: 'yin',  image: 'Lantern' },
    { h: '戊', ko: '무', rom: 'Mu',     element: 'earth', polarity: 'yang', image: 'Mountain' },
    { h: '己', ko: '기', rom: 'Gi',     element: 'earth', polarity: 'yin',  image: 'Garden' },
    { h: '庚', ko: '경', rom: 'Gyeong', element: 'metal', polarity: 'yang', image: 'Sword' },
    { h: '辛', ko: '신', rom: 'Sin',    element: 'metal', polarity: 'yin',  image: 'Jewel' },
    { h: '壬', ko: '임', rom: 'Im',     element: 'water', polarity: 'yang', image: 'Ocean' },
    { h: '癸', ko: '계', rom: 'Gye',    element: 'water', polarity: 'yin',  image: 'Morning Dew' }
  ];

  /* ------------------------------------------------------------------ */
  /*  Earthly Branches (地支)                                              */
  /* ------------------------------------------------------------------ */
  var BRANCHES = [
    { h: '子', ko: '자', rom: 'Ja',  element: 'water', animal: 'Rat',     animalKo: '쥐',     hours: '23–01' },
    { h: '丑', ko: '축', rom: 'Chuk', element: 'earth', animal: 'Ox',      animalKo: '소',     hours: '01–03' },
    { h: '寅', ko: '인', rom: 'In',  element: 'wood',  animal: 'Tiger',   animalKo: '호랑이', hours: '03–05' },
    { h: '卯', ko: '묘', rom: 'Myo', element: 'wood',  animal: 'Rabbit',  animalKo: '토끼',   hours: '05–07' },
    { h: '辰', ko: '진', rom: 'Jin', element: 'earth', animal: 'Dragon',  animalKo: '용',     hours: '07–09' },
    { h: '巳', ko: '사', rom: 'Sa',  element: 'fire',  animal: 'Snake',   animalKo: '뱀',     hours: '09–11' },
    { h: '午', ko: '오', rom: 'O',   element: 'fire',  animal: 'Horse',   animalKo: '말',     hours: '11–13' },
    { h: '未', ko: '미', rom: 'Mi',  element: 'earth', animal: 'Goat',    animalKo: '양',     hours: '13–15' },
    { h: '申', ko: '신', rom: 'Sin', element: 'metal', animal: 'Monkey',  animalKo: '원숭이', hours: '15–17' },
    { h: '酉', ko: '유', rom: 'Yu',  element: 'metal', animal: 'Rooster', animalKo: '닭',     hours: '17–19' },
    { h: '戌', ko: '술', rom: 'Sul', element: 'earth', animal: 'Dog',     animalKo: '개',     hours: '19–21' },
    { h: '亥', ko: '해', rom: 'Hae', element: 'water', animal: 'Pig',     animalKo: '돼지',   hours: '21–23' }
  ];

  /* Hidden stems (지장간) — [정기, 중기, 여기] */
  var HIDDEN_STEMS = [
    [9],        // 子 癸
    [5, 9, 7],  // 丑 己 癸 辛
    [0, 2, 4],  // 寅 甲 丙 戊
    [1],        // 卯 乙
    [4, 1, 9],  // 辰 戊 乙 癸
    [2, 4, 6],  // 巳 丙 戊 庚
    [3, 5],     // 午 丁 己
    [5, 3, 1],  // 未 己 丁 乙
    [6, 8, 4],  // 申 庚 壬 戊
    [7],        // 酉 辛
    [4, 7, 3],  // 戌 戊 辛 丁
    [8, 0]      // 亥 壬 甲
  ];
  var HIDDEN_WEIGHTS = { 1: [1], 2: [0.7, 0.3], 3: [0.55, 0.3, 0.15] };

  /* ------------------------------------------------------------------ */
  /*  Five-element relationships                                          */
  /* ------------------------------------------------------------------ */
  var GEN = { wood: 'fire', fire: 'earth', earth: 'metal', metal: 'water', water: 'wood' };       // X produces GEN[X]
  var CTL = { wood: 'earth', fire: 'metal', earth: 'water', metal: 'wood', water: 'fire' };       // X controls CTL[X]
  var GEN_BY = { wood: 'water', fire: 'wood', earth: 'fire', metal: 'earth', water: 'metal' };    // what produces X
  var CTL_BY = { wood: 'metal', fire: 'water', earth: 'wood', metal: 'fire', water: 'earth' };    // what controls X

  var ELEMENTS = {
    wood: {
      en: 'Wood', ko: '목', hanja: '木', color: '#93d3a7', swatch: '#3f7d5a',
      colorName: { en: 'Forest Green', ko: '숲의 초록' },
      direction: { en: 'East', ko: '동쪽' },
      season: { en: 'Spring', ko: '봄' }
    },
    fire: {
      en: 'Fire', ko: '화', hanja: '火', color: '#f28c6f', swatch: '#d9533c',
      colorName: { en: 'Vermilion', ko: '주홍' },
      direction: { en: 'South', ko: '남쪽' },
      season: { en: 'Summer', ko: '여름' }
    },
    earth: {
      en: 'Earth', ko: '토', hanja: '土', color: '#e2b673', swatch: '#b8834a',
      colorName: { en: 'Ochre', ko: '황토' },
      direction: { en: 'Center', ko: '중앙' },
      season: { en: 'Late Summer', ko: '환절기' }
    },
    metal: {
      en: 'Metal', ko: '금', hanja: '金', color: '#e3e7f0', swatch: '#b9c4d6',
      colorName: { en: 'Moon Silver', ko: '달빛 은빛' },
      direction: { en: 'West', ko: '서쪽' },
      season: { en: 'Autumn', ko: '가을' }
    },
    water: {
      en: 'Water', ko: '수', hanja: '水', color: '#88b7ea', swatch: '#2f4f85',
      colorName: { en: 'Midnight Blue', ko: '미드나이트 블루' },
      direction: { en: 'North', ko: '북쪽' },
      season: { en: 'Winter', ko: '겨울' }
    }
  };

  /* ------------------------------------------------------------------ */
  /*  Ten Gods (십신)                                                      */
  /* ------------------------------------------------------------------ */
  var TEN_GODS = {
    friend:     { en: 'Companion',       ko: '비견' },
    rival:      { en: 'Rival',           ko: '겁재' },
    expression: { en: 'Expression',      ko: '식신' },
    spark:      { en: 'Hurting Officer', ko: '상관' },
    windfall:   { en: 'Windfall',        ko: '편재' },
    wealth:     { en: 'Direct Wealth',   ko: '정재' },
    pressure:   { en: 'Seven Killings',  ko: '편관' },
    officer:    { en: 'Direct Officer',  ko: '정관' },
    intuition:  { en: 'Intuition',       ko: '편인' },
    grace:      { en: 'Grace',           ko: '정인' }
  };

  function tenGod(dayStem, otherStem) {
    var de = STEMS[dayStem].element, dp = STEMS[dayStem].polarity === 'yang' ? 0 : 1;
    var oe = STEMS[otherStem].element, op = STEMS[otherStem].polarity === 'yang' ? 0 : 1;
    var same = dp === op;
    if (de === oe) return same ? 'friend' : 'rival';
    if (GEN[de] === oe) return same ? 'expression' : 'spark';
    if (CTL[de] === oe) return same ? 'windfall' : 'wealth';
    if (CTL[oe] === de) return same ? 'pressure' : 'officer';
    return same ? 'intuition' : 'grace';
  }

  /* ------------------------------------------------------------------ */
  /*  Calendar math                                                        */
  /* ------------------------------------------------------------------ */
  function mod(n, m) { return ((n % m) + m) % m; }

  function julianDayNumber(y, m, d) {
    // Gregorian → JDN (integer, equals JD at 12:00 UT)
    var a = Math.floor((14 - m) / 12);
    var y2 = y + 4800 - a;
    var m2 = m + 12 * a - 3;
    return d + Math.floor((153 * m2 + 2) / 5) + 365 * y2 + Math.floor(y2 / 4) -
      Math.floor(y2 / 100) + Math.floor(y2 / 400) - 32045;
  }

  function sunLongitude(jd) {
    // Meeus, Astronomical Algorithms (low precision) — apparent solar longitude, degrees
    var T = (jd - 2451545.0) / 36525.0;
    var L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    var M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * Math.PI / 180;
    var C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M) +
            (0.019993 - 0.000101 * T) * Math.sin(2 * M) +
            0.000289 * Math.sin(3 * M);
    var omega = (125.04 - 1934.136 * T) * Math.PI / 180;
    var lambda = L0 + C - 0.00569 - 0.00478 * Math.sin(omega);
    return mod(lambda, 360);
  }

  // The 12 "jeol" terms that open each Saju month, starting at Lichun (寅月).
  // target longitude = 315 + 30*m (deg); anchor = typical Gregorian [month, day]
  var TERM_ANCHORS = [[2, 4], [3, 6], [4, 5], [5, 6], [6, 6], [7, 7], [8, 8], [9, 8], [10, 8], [11, 7], [12, 7], [1, 6]];

  function solarTermJD(year, anchorMonth, anchorDay, targetLon) {
    var jd = julianDayNumber(year, anchorMonth, anchorDay); // noon UT
    for (var i = 0; i < 15; i++) {
      var lon = sunLongitude(jd);
      var diff = mod(lon - targetLon + 180, 360) - 180;
      if (Math.abs(diff) < 1e-8) break;
      jd -= diff / 0.98564736; // mean solar motion, deg/day
    }
    return jd;
  }

  function jdToUnixMs(jd) { return (jd - 2440587.5) * 86400000; }

  var termCache = {};
  // Returns 12 unix-ms timestamps: [입춘, 경칩, 청명, 입하, 망종, 소서, 입추, 백로, 한로, 입동, 대설, 소한(다음 해 1월)]
  function getSajuYearTerms(sajuYear) {
    if (termCache[sajuYear]) return termCache[sajuYear];
    var arr = [];
    for (var m = 0; m < 12; m++) {
      var y = m === 11 ? sajuYear + 1 : sajuYear;
      var jd = solarTermJD(y, TERM_ANCHORS[m][0], TERM_ANCHORS[m][1], mod(315 + 30 * m, 360));
      arr.push(jdToUnixMs(jd));
    }
    termCache[sajuYear] = arr;
    return arr;
  }

  function kstPartsFromUnix(ms) {
    var d = new Date(ms + KST_OFFSET_MS);
    return {
      year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(),
      hour: d.getUTCHours(), minute: d.getUTCMinutes(), weekday: d.getUTCDay()
    };
  }

  function kstUnix(year, month, day, hour, minute) {
    return Date.UTC(year, month - 1, day, hour || 0, minute || 0, 0) - KST_OFFSET_MS;
  }

  function daysInMonth(y, m) {
    return new Date(Date.UTC(y, m, 0)).getUTCDate();
  }

  /* ------------------------------------------------------------------ */
  /*  Pillars                                                              */
  /* ------------------------------------------------------------------ */
  function yearMonthPillars(tMs) {
    var kst = kstPartsFromUnix(tMs);
    var y = kst.year;
    var sy = y;
    if (tMs < getSajuYearTerms(y)[0]) sy = y - 1;
    var terms = getSajuYearTerms(sy);
    var m = 0;
    for (var i = 11; i >= 0; i--) {
      if (tMs >= terms[i]) { m = i; break; }
    }
    var yearStem = mod(sy - 4, 10);
    var yearBranch = mod(sy - 4, 12);
    // Five-Tiger rule: 甲/己 year → 丙寅 month …
    var monthStem = mod((yearStem % 5) * 2 + 2 + m, 10);
    var monthBranch = mod(2 + m, 12);
    return {
      sajuYear: sy, monthIndex: m,
      year: { stem: yearStem, branch: yearBranch },
      month: { stem: monthStem, branch: monthBranch },
      monthStart: terms[m]
    };
  }

  function dayPillar(y, m, d, hour, hourKnown) {
    var idx = mod(julianDayNumber(y, m, d) + 49, 60);
    if (hourKnown && hour >= 23) idx = (idx + 1) % 60; // late-Zi: the day turns at 23:00
    return { stem: idx % 10, branch: idx % 12, index: idx };
  }

  function hourPillar(dayStem, hour) {
    var branch = Math.floor(((hour + 1) % 24) / 2);
    var stem = mod(dayStem * 2 + branch, 10); // Five-Rat rule
    return { stem: stem, branch: branch };
  }

  /* ------------------------------------------------------------------ */
  /*  Element balance                                                      */
  /* ------------------------------------------------------------------ */
  function emptyElements() { return { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 }; }

  function tallyVisible(pillars) {
    var out = emptyElements();
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var p = pillars[k];
      if (!p) return;
      out[STEMS[p.stem].element] += 1;
      out[BRANCHES[p.branch].element] += 1;
    });
    return out;
  }

  function tallyWeighted(pillars) {
    var out = emptyElements();
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var p = pillars[k];
      if (!p) return;
      out[STEMS[p.stem].element] += 10;
      var hidden = HIDDEN_STEMS[p.branch];
      var weights = HIDDEN_WEIGHTS[hidden.length];
      for (var i = 0; i < hidden.length; i++) {
        out[STEMS[hidden[i]].element] += 10 * weights[i];
      }
    });
    return out;
  }

  function analyzeBalance(pillars, dayMaster) {
    var dmEl = STEMS[dayMaster].element;
    var visible = tallyVisible(pillars);
    var weighted = tallyWeighted(pillars);
    var totalW = ELEMENT_ORDER.reduce(function (s, e) { return s + weighted[e]; }, 0);
    var support = weighted[dmEl] + weighted[GEN_BY[dmEl]];
    var ratio = totalW ? support / totalW : 0;

    var sorted = ELEMENT_ORDER.slice().sort(function (a, b) { return weighted[b] - weighted[a]; });
    var dominant = sorted[0];
    var weakest = sorted[sorted.length - 1];
    var missing = ELEMENT_ORDER.filter(function (e) { return visible[e] === 0; });

    var strength, balanceElement, balanceReason;
    if (ratio <= 0.36) {
      strength = 'weak';
      balanceElement = GEN_BY[dmEl];
      balanceReason = 'weak_support';
    } else if (ratio >= 0.52) {
      strength = 'strong';
      balanceElement = weighted[GEN[dmEl]] <= weighted[CTL[dmEl]] ? GEN[dmEl] : CTL[dmEl];
      balanceReason = 'strong_release';
    } else {
      strength = 'balanced';
      balanceElement = weakest !== dmEl ? weakest : sorted[sorted.length - 2];
      balanceReason = 'fill_gap';
    }

    return {
      visible: visible, weighted: weighted, strength: strength,
      strengthRatio: Math.round(ratio * 100),
      dominant: dominant, weakest: weakest, missing: missing,
      balanceElement: balanceElement, balanceReason: balanceReason
    };
  }

  /* ------------------------------------------------------------------ */
  /*  2027 (丁未) forecast signals                                         */
  /* ------------------------------------------------------------------ */
  var YEAR_2027 = { year: 2027, stem: 3, branch: 7, hanja: '丁未', stemKo: '정', branchKo: '미' };

  function relations2027(pillars) {
    var out = [];
    var b = [], s = [];
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      if (pillars[k]) { b.push(pillars[k].branch); s.push(pillars[k].stem); }
    });
    if (b.indexOf(6) !== -1) out.push('combine');          // 午未 六合
    if (b.indexOf(1) !== -1) out.push('clash');            // 丑未 冲
    if (b.indexOf(10) !== -1) out.push('punish');          // 未戌 刑
    if (b.indexOf(11) !== -1 && b.indexOf(3) !== -1) out.push('trine_wood'); // 亥卯未 三合
    else if (b.indexOf(11) !== -1 || b.indexOf(3) !== -1) out.push('half_trine');
    if (s.indexOf(8) !== -1) out.push('stem_combine');     // 丁壬 合
    return out;
  }

  /* ------------------------------------------------------------------ */
  /*  Main entry                                                           */
  /* ------------------------------------------------------------------ */
  function computeSaju(input) {
    input = input || {};
    var year = Number(input.year), month = Number(input.month), day = Number(input.day);
    var hourKnown = input.hourKnown !== false && input.hour !== null && input.hour !== undefined && input.hour !== '';
    var hour = hourKnown ? Number(input.hour) : 0;
    var minute = Number(input.minute || 0);
    var gender = input.gender || 'unspecified';

    if (!year || !month || !day || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) {
      var err = new Error('Invalid birth date');
      err.code = 'INVALID_DATE';
      throw err;
    }
    if (!hourKnown || isNaN(hour)) { hourKnown = false; hour = 0; }
    if (hour < 0 || hour > 23) hour = 0;

    var tMs = kstUnix(year, month, day, hour, minute);
    var ym = yearMonthPillars(tMs);
    var dp = dayPillar(year, month, day, hour, hourKnown);

    var pillars = {
      year: ym.year,
      month: ym.month,
      day: { stem: dp.stem, branch: dp.branch },
      hour: hourKnown ? hourPillar(dp.stem, hour) : null
    };

    var dayMaster = dp.stem;
    var balance = analyzeBalance(pillars, dayMaster);
    var y2027StemGod = tenGod(dayMaster, YEAR_2027.stem);
    var y2027BranchGod = tenGod(dayMaster, HIDDEN_STEMS[YEAR_2027.branch][0]);

    return {
      v: 1,
      input: { year: year, month: month, day: day, hour: hourKnown ? hour : null, hourKnown: hourKnown, gender: gender },
      pillars: pillars,
      dayMaster: dayMaster,
      zodiac: pillars.year.branch,
      elements: balance.visible,
      weighted: balance.weighted,
      strength: balance.strength,
      strengthRatio: balance.strengthRatio,
      dominant: balance.dominant,
      weakest: balance.weakest,
      missing: balance.missing,
      balanceElement: balance.balanceElement,
      balanceReason: balance.balanceReason,
      sajuYear: ym.sajuYear,
      monthIndex: ym.monthIndex,
      tenGods2027: { stem: y2027StemGod, branch: y2027BranchGod },
      relations2027: relations2027(pillars),
      generatedAt: Date.now()
    };
  }

  /* ------------------------------------------------------------------ */
  /*  Content — 10 Day Masters (일간 10종)                                  */
  /* ------------------------------------------------------------------ */
  var ARCHETYPES = [
    {
      glyph: '甲', name: { en: 'The Great Oak', ko: '큰 나무' },
      tagline: {
        en: 'Built to grow tall — and to shelter everyone beneath you.',
        ko: '높이 자라기 위해 태어난 나무. 그 아래 모두가 쉬어 갑니다.'
      },
      text: {
        en: 'You are the old oak at the edge of the forest: principled, patient and quietly ambitious. You would rather grow slowly and honestly than win quickly and cheaply. People come to you for direction because you stand firm under pressure — though once your roots are set, you can be stubborn. Your life is not a sprint; it is a hundred-year canopy.',
        ko: '당신은 숲 가장자리의 오래된 참나무입니다. 원칙이 있고 인내심이 강하며, 조용히 야망을 품습니다. 빠르고 값싼 승리보다 느리고 정직한 성장을 택합니다. 압박 앞에서 흔들리지 않아 사람들이 방향을 묻고 찾아오지만, 한번 뿌리를 내리면 고집이 셉니다. 당신의 인생은 단거리 경주가 아니라 백 년을 덮는 수관입니다.'
      },
      keywords: { en: ['Visionary', 'Principled', 'Resilient'], ko: ['비전', '원칙', '회복탄력성'] },
      love: {
        en: 'You love like a protector — steady, devoted, and a little slow to say it out loud. You need a partner who respects your direction.',
        ko: '보호자처럼 사랑합니다. 한결같고 헌신적이지만 표현이 조금 느립니다. 당신의 방향을 존중해 줄 사람이 필요합니다.'
      },
      work: {
        en: 'You lead by example and thrive when building something that outlasts you. Patience is your competitive edge.',
        ko: '말보다 행동으로 이끌며, 자신보다 오래 남을 무언가를 만들 때 가장 빛납니다. 인내심이 당신의 경쟁력입니다.'
      },
      forecast: {
        word: { en: 'Visibility', ko: '존재감' },
        career: {
          en: 'The year’s Fire pulls your ideas into the spotlight and turns them into income. Step onto the stage — and put the terms in writing before you do.',
          ko: '2027년의 불 기운이 당신의 아이디어를 무대 위로 끌어올려 수익으로 바꿉니다. 앞으로 나서되, 조건은 반드시 문서로 남기세요.'
        },
        love: {
          en: 'You speak more boldly than usual. Say the thing you’ve been circling — honesty lands well this year.',
          ko: '평소보다 말이 대담해집니다. 맴돌던 이야기를 꺼내세요. 올해는 솔직함이 잘 통합니다.'
        },
        wealth: {
          en: 'Money follows what only you can make. Raise your price before the market raises it for you.',
          ko: '돈은 당신만 만들 수 있는 것을 따라옵니다. 시장이 올려 주기 전에 먼저 값을 올리세요.'
        }
      }
    },
    {
      glyph: '乙', name: { en: 'The Wild Vine', ko: '들꽃 덩굴' },
      tagline: {
        en: 'Soft to look at, impossible to break — you bloom wherever you are planted.',
        ko: '부드럽게 보이지만 꺾이지 않습니다. 어디에 심겨도 꽃을 피웁니다.'
      },
      text: {
        en: 'You move through the world like a climbing vine: flexible, graceful and quietly relentless. You read a room in seconds and adapt before anyone notices. People underestimate your softness — until they see how far you have grown around every obstacle. Your superpower is a charm that never begs.',
        ko: '당신은 담쟁이처럼 세상을 통과합니다. 유연하고 우아하며, 조용히 집요합니다. 방 안의 공기를 몇 초 만에 읽고 눈치채기 전에 적응합니다. 사람들은 당신의 부드러움을 얕보지만, 장애물을 감고 얼마나 멀리 자랐는지 보고 놀랍니다.'
      },
      keywords: { en: ['Adaptive', 'Graceful', 'Tenacious'], ko: ['적응력', '우아함', '끈기'] },
      love: {
        en: 'You love with attention to small things — the message at the right hour, the seat by the window. You flourish beside someone gentle.',
        ko: '작은 것에 마음을 담아 사랑합니다. 맞는 시간의 메시지, 창가 자리. 부드러운 사람 곁에서 가장 잘 자랍니다.'
      },
      work: {
        en: 'You turn constraints into workarounds. Put yourself in rooms where taste and relationships decide the outcome.',
        ko: '제약을 우회로로 바꾸는 사람입니다. 취향과 관계가 결과를 가르는 자리에 서세요.'
      },
      forecast: {
        word: { en: 'Momentum', ko: '모멘텀' },
        career: {
          en: 'A side door opens while you are busy with the main plan. Expression meets Windfall — walk through the unexpected one.',
          ko: '본 계획에 바쁜 사이 옆문이 열립니다. 표현운과 뜻밖의 재물운이 만나는 해, 예상 밖의 문으로 들어가 보세요.'
        },
        love: {
          en: 'Charm flows easily this year and new people drift in. Choose slowly — not every spark is a fire.',
          ko: '올해는 매력이 자연스럽게 흐르고 새로운 인연이 스며듭니다. 다만 천천히 고르세요. 모든 불꽃이 모닥불은 아닙니다.'
        },
        wealth: {
          en: 'Windfall energy rewards flexibility: a referral, bonus or side project arrives when you stop forcing it.',
          ko: '뜻밖의 재물운은 유연함을 좋아합니다. 억지로 밀지 않을 때 소개, 보너스, 사이드 프로젝트가 찾아옵니다.'
        }
      }
    },
    {
      glyph: '丙', name: { en: 'The Midday Sun', ko: '한낮의 태양' },
      tagline: {
        en: 'You don’t walk into a room. You light it.',
        ko: '당신은 방에 들어가는 게 아니라, 방을 밝힙니다.'
      },
      text: {
        en: 'Radiant, generous and impossible to ignore, you give warmth the way the sun does — freely and to everyone. Your enthusiasm moves people and your candor clears the air. The challenge is the shade: you burn out when you can’t slow down, and you take other people’s dim days personally.',
        ko: '빛나고 후하며, 무시할 수 없는 존재. 태양이 그러하듯 아낌없이 모두에게 온기를 나눕니다. 열정은 사람을 움직이고 솔직함은 공기를 맑게 합니다. 다만 그늘이 문제입니다. 속도를 늦추지 못하면 타 버리고, 남의 우울한 날을 자기 탓으로 앓습니다.'
      },
      keywords: { en: ['Radiant', 'Generous', 'Candid'], ko: ['빛나는', '너그러움', '솔직함'] },
      love: {
        en: 'You love in daylight — loud, loyal, all-in. You need someone who can stand in your warmth and still shine back.',
        ko: '낮처럼 사랑합니다. 크고, 한결같고, 전부를 걸어서. 당신의 온기 안에 서서도 자기 빛을 낼 줄 아는 사람이 필요합니다.'
      },
      work: {
        en: 'You energize teams and sell ideas by believing them. Pair up with a detail person and you are unstoppable.',
        ko: '팀에 활력을 불어넣고, 스스로 믿는 아이디어로 사람을 움직입니다. 디테일에 강한 사람과 손을 잡으면 무적입니다.'
      },
      forecast: {
        word: { en: 'Reframe', ko: '전환' },
        career: {
          en: 'Rival energy in the year’s stem clears the noise: collaboration beats competition. Redefine your role before someone else does.',
          ko: '올해 천간의 경쟁 기운이 잡음을 걷어냅니다. 경쟁보다 협업이 이기는 해, 남이 내 역할을 정하기 전에 스스로 다시 정의하세요.'
        },
        love: {
          en: 'You’ll want to shine for someone. Let them shine back — this year’s love is a mirror, not a stage.',
          ko: '누군가를 위해 빛나고 싶어집니다. 상대도 당신을 비춰 줄 수 있게 두세요. 올해의 사랑은 무대가 아니라 거울입니다.'
        },
        wealth: {
          en: 'Spending rises with your visibility. Automate savings before summer — what’s left at year-end is your real income.',
          ko: '존재감이 커지는 만큼 지출도 커집니다. 여름 전에 저축을 자동화하세요. 연말에 남는 것이 진짜 수입입니다.'
        }
      }
    },
    {
      glyph: '丁', name: { en: 'The Lantern', ko: '등불' },
      tagline: {
        en: 'Quiet light. You see what others walk past.',
        ko: '조용한 빛. 남들이 지나치는 것을 당신은 봅니다.'
      },
      text: {
        en: 'You are the lantern in the window: soft, steady and warmer than you look. Your intuition works faster than your words, and you notice the tiny shift in someone’s face before they’ve said a word. You give your light to a few people deeply rather than to the crowd — which is why the right ones never forget you.',
        ko: '당신은 창가의 등불입니다. 부드럽고 한결같으며, 보이는 것보다 따뜻합니다. 직관은 말보다 빠르고, 누가 말을 꺼내기도 전에 표정의 작은 변화를 알아챕니다. 군중이 아니라 소수의 사람에게 깊이 빛을 나누기 때문에, 그 사람들은 당신을 잊지 못합니다.'
      },
      keywords: { en: ['Intuitive', 'Warm', 'Artistic'], ko: ['직관', '다정함', '예술성'] },
      love: {
        en: 'You love deeply and privately, and you notice everything. A partner who feels safe is everything to you.',
        ko: '깊고 조용하게 사랑하고, 모든 것을 알아챕니다. 안전하다고 느껴지는 사람이 당신에게는 전부입니다.'
      },
      work: {
        en: 'You excel where taste, insight or craft matter. Your best work happens in focus, not in noise.',
        ko: '취향과 통찰, 손재주가 중요한 곳에서 뛰어납니다. 최고의 작업은 소음이 아니라 몰입 속에서 나옵니다.'
      },
      forecast: {
        word: { en: 'Roots', ko: '뿌리' },
        career: {
          en: 'Companion energy brings your tribe: a collaborator, a co-founder or a mentor appears. Momentum loves company this year.',
          ko: '동료의 기운이 당신의 편을 모읍니다. 협업자, 공동창업자, 멘토가 나타나는 해입니다. 올해의 모멘텀은 함께할 때 살아납니다.'
        },
        love: {
          en: 'Your own year asks you to receive — let someone take care of you for once.',
          ko: '당신의 해는 받아들이라고 말합니다. 이번 한 번은 누군가에게 보살핌을 받아 보세요.'
        },
        wealth: {
          en: 'Steady output turns into steady income. Pick one craft and repeat it until the market knows your name.',
          ko: '꾸준한 결과물이 꾸준한 수입으로 바뀝니다. 하나의 기술을 골라, 시장이 당신의 이름을 알 때까지 반복하세요.'
        }
      }
    },
    {
      glyph: '戊', name: { en: 'The Mountain', ko: '태산' },
      tagline: {
        en: 'When everything shakes, people look for you.',
        ko: '모든 것이 흔들릴 때, 사람들은 당신을 찾습니다.'
      },
      text: {
        en: 'You are the mountain: grounded, protective and slow to move — but when you do, the whole landscape changes. People feel safer just standing near you. You carry more than you say, and you would rather be dependable than impressive. Your lesson is to let others climb with you instead of carrying them.',
        ko: '당신은 산입니다. 묵직하고 든든하며 좀처럼 움직이지 않지만, 한 번 움직이면 풍경 전체가 바뀝니다. 곁에 서는 것만으로 사람이 안심합니다. 말보다 많은 것을 짊어지고, 인상적인 사람보다 믿을 수 있는 사람이고자 합니다. 숙제는 남을 업고 가는 대신 함께 오르게 하는 것입니다.'
      },
      keywords: { en: ['Steadfast', 'Protective', 'Enduring'], ko: ['굳건함', '보호', '지구력'] },
      love: {
        en: 'You show love by showing up, again and again. Say the warm things too — your steadiness deserves words.',
        ko: '사랑은 매번 곁에 있어 주는 것으로 증명합니다. 따뜻한 말도 꺼내세요. 당신의 한결같음은 말을 받을 자격이 있습니다.'
      },
      work: {
        en: 'You are the person who makes things actually happen. You belong where long-term trust is the currency.',
        ko: '실제로 일이 되게 만드는 사람입니다. 장기적인 신뢰가 화폐인 곳에 어울립니다.'
      },
      forecast: {
        word: { en: 'Credibility', ko: '신뢰' },
        career: {
          en: 'Resource energy puts teachers and mentors on your path. Say yes to the room you feel underqualified for.',
          ko: '귀인의 기운이 스승과 멘토를 데려옵니다. 자격이 부족하다 느껴지는 자리에도 “예”라고 답하세요.'
        },
        love: {
          en: 'Warmth from someone close turns into a relationship — or deepens one. Stay present; don’t just provide.',
          ko: '가까운 사람의 온기가 연인으로, 또는 더 깊은 사이로 번집니다. 물건만 주지 말고 곁에 있어 주세요.'
        },
        wealth: {
          en: 'Peers share opportunities and one partnership pays better than any solo effort. Check the split before you shake hands.',
          ko: '동료가 기회를 나눕니다. 어떤 협업은 혼자 뛰는 것보다 훨씬 남습니다. 악수 전에 몫을 확인하세요.'
        }
      }
    },
    {
      glyph: '己', name: { en: 'The Garden', ko: '정원의 흙' },
      tagline: {
        en: 'You grow people the way soil grows flowers — patiently, invisibly, completely.',
        ko: '당신은 사람을 키웁니다. 흙이 꽃을 키우듯, 조용히 그리고 완전히.'
      },
      text: {
        en: 'You are the garden: nurturing, thoughtful and endlessly good at making small things better. You remember what people like and what they are quietly worried about. Your caution keeps everyone safe, though sometimes you shrink yourself to keep the peace. Your gifts are patience and detail — the world’s most underrated powers.',
        ko: '당신은 정원입니다. 다정하고 세심하며, 작은 것을 조금씩 더 낫게 만드는 데 끝없이 능합니다. 누가 무엇을 좋아하고 무엇을 조용히 걱정하는지 기억합니다. 신중함으로 모두를 지키지만, 때로는 평화를 지키려 자신을 줄이기도 합니다. 인내와 섬세함, 세상에서 가장 저평가된 힘이 당신의 무기입니다.'
      },
      keywords: { en: ['Nurturing', 'Considerate', 'Practical'], ko: ['다정함', '배려', '현실감'] },
      love: {
        en: 'You love through care and small rituals. You need someone who asks how you are — and waits for the answer.',
        ko: '보살핌과 작은 의식으로 사랑합니다. “당신은” 어떤지 묻고, 대답을 기다려 주는 사람이 필요합니다.'
      },
      work: {
        en: 'You make teams and systems work, quietly. Ask for your name to be on the work you have grown.',
        ko: '팀과 시스템이 굴러가게 만드는 숨은 손입니다. 키워낸 일에 당신의 이름을 올려 달라고 말하세요.'
      },
      forecast: {
        word: { en: 'Intuition', ko: '직관' },
        career: {
          en: 'Resource energy sharpens your instincts and your craft. A quiet year of study becomes next year’s authority.',
          ko: '내면의 자원이 직관과 실력을 벼립니다. 조용히 공부한 한 해가 내년의 권위가 됩니다.'
        },
        love: {
          en: 'You feel everything this year. Name what you need out loud instead of reading minds.',
          ko: '올해는 모든 감정이 크게 느껴집니다. 남의 마음을 읽으려 애쓰지 말고, 원하는 것을 직접 말하세요.'
        },
        wealth: {
          en: 'Friends open doors to work. Keep money out of friendship, though — tidy terms keep both.',
          ko: '친구가 일의 문을 열어 줍니다. 다만 돈과 우정은 분리하세요. 깔끔한 조건이 둘 다 지킵니다.'
        }
      }
    },
    {
      glyph: '庚', name: { en: 'The Sword', ko: '칼' },
      tagline: {
        en: 'Sharp, honest, and forged under pressure.',
        ko: '날카롭고 정직하며, 압박 속에서 벼려집니다.'
      },
      text: {
        en: 'You are the blade: decisive, direct and unafraid of a hard truth. You can size up a situation in a glance and cut to what matters. Loyalty is non-negotiable for you, and you admire courage above all. Your bluntness is a gift — once people realize you never swing toward their back.',
        ko: '당신은 칼입니다. 결단력 있고 직설적이며, 불편한 진실을 두려워하지 않습니다. 한눈에 상황을 재고 핵심으로 베어 들어갑니다. 의리는 무엇과도 바꾸지 않으며, 무엇보다 용기를 우러러봅니다. 당신의 직언은 선물입니다. 등을 향해 휘두르지 않는다는 걸 알게 되면 더 그렇습니다.'
      },
      keywords: { en: ['Decisive', 'Honest', 'Courageous'], ko: ['결단력', '정직', '용기'] },
      love: {
        en: 'You protect fiercely and say what you mean. Softness is not weakness — let your guard down with the right person.',
        ko: '강하게 지키고, 마음에 있는 말을 그대로 합니다. 부드러움은 약함이 아닙니다. 맞는 사람 앞에서는 방패를 내려놓으세요.'
      },
      work: {
        en: 'You thrive in challenge, deadlines and clean decisions. You are the one they call when it must get done.',
        ko: '도전과 마감, 명쾌한 결정 속에서 빛납니다. 반드시 끝내야 할 일이 있을 때 사람들이 찾는 사람입니다.'
      },
      forecast: {
        word: { en: 'Responsibility', ko: '책임' },
        career: {
          en: 'Direct Officer meets Resource: a title, a promotion or a formal role arrives — and teaches you a discipline you will keep for life.',
          ko: '정관과 인성이 만납니다. 직함, 승진, 공식적인 역할이 주어지고, 평생 남을 규율을 배우게 됩니다.'
        },
        love: {
          en: 'Commitment energy is in the air. With a partner, make the plan official; if single, someone serious notices you.',
          ko: '약속의 기운이 감돕니다. 연인이 있다면 큰 계획을 공식화할 때, 혼자라면 진중한 누군가가 당신을 눈여겨봅니다.'
        },
        wealth: {
          en: 'Income becomes structured — contracts, raises, bonuses. Read the fine print, then sign.',
          ko: '수입이 구조화됩니다. 계약, 연봉 인상, 보너스. 세부 조항을 읽고 나서 서명하세요.'
        }
      }
    },
    {
      glyph: '辛', name: { en: 'The Jewel', ko: '보석' },
      tagline: {
        en: 'Rare, precise, and impossible to mistake for anything else.',
        ko: '희귀하고 정밀하며, 다른 무엇과도 착각할 수 없는 사람.'
      },
      text: {
        en: 'You are the jewel: refined, discerning and possessed of a taste that others quietly copy. You notice quality in an instant — in people, in work, in a room. You hold yourself to a high standard and can be your own harshest critic. What you often forget is that the light you reflect is your own.',
        ko: '당신은 보석입니다. 세련되고 안목이 있으며, 남들이 슬쩍 따라 하는 취향을 지녔습니다. 사람, 일, 공간의 품질을 한순간에 알아봅니다. 스스로에게 기준이 높아 가장 엄한 비평가도 당신 자신입니다. 하지만 잊는 게 하나 있죠. 당신이 반사하는 빛은 당신 것입니다.'
      },
      keywords: { en: ['Refined', 'Perceptive', 'Tastemaker'], ko: ['세련됨', '안목', '취향'] },
      love: {
        en: 'You need someone worth your attention — and you test before you trust. When you choose, you choose beautifully.',
        ko: '주의를 기울일 가치가 있는 사람이 필요하고, 신뢰하기 전에 시험합니다. 한 번 선택하면 아름답게 사랑합니다.'
      },
      work: {
        en: 'Your taste, precision and polish are the product. Never hide them behind a rough draft.',
        ko: '취향과 정밀함, 완성도가 곧 상품입니다. 거친 초안 뒤에 숨기지 마세요.'
      },
      forecast: {
        word: { en: 'Pressure to Diamond', ko: '압박을 다이아몬드로' },
        career: {
          en: 'Seven Killings brings a test, and you are built for it. One hard challenge becomes the résumé line that opens the next door.',
          ko: '편관이 시험을 가져오지만 당신은 그 시험을 위한 사람입니다. 힘든 도전 하나가 다음 문을 여는 경력이 됩니다.'
        },
        love: {
          en: 'Intensity runs high — don’t confuse a storm with chemistry. The right person wants your calm, not your fire.',
          ko: '감정의 강도가 높아집니다. 폭풍을 설렘으로 착각하지 마세요. 맞는 사람은 당신의 불꽃이 아니라 고요함을 원합니다.'
        },
        wealth: {
          en: 'Keep reserves. A pressure year rewards the prepared — an emergency fund is your best investment.',
          ko: '비상금을 지키세요. 압박의 해는 준비한 사람에게 유리합니다. 비상금이 최고의 투자입니다.'
        }
      }
    },
    {
      glyph: '壬', name: { en: 'The Ocean', ko: '바다' },
      tagline: {
        en: 'Vast, restless, and full of more than anyone can see.',
        ko: '넓고, 멈추지 않으며, 누구도 다 보지 못할 만큼 깊습니다.'
      },
      text: {
        en: 'You are the ocean: ambitious, resourceful and drawn to horizons. You can adapt to any shore and still keep your own depth. Ideas flow through you faster than you can finish them, and you do your best work when you are moving. Your lesson is commitment — choosing one shore long enough to build something great.',
        ko: '당신은 바다입니다. 야망이 있고 지혜로우며, 수평선을 향해 끌립니다. 어떤 해안에도 적응하면서 자기 깊이를 잃지 않습니다. 아이디어는 끝내는 속도보다 빠르게 흐르고, 움직일 때 가장 잘합니다. 숙제는 선택입니다. 위대한 것을 짓기 위해 한 해안에 충분히 머무는 것.'
      },
      keywords: { en: ['Adaptable', 'Resourceful', 'Expansive'], ko: ['유연함', '지혜', '확장'] },
      love: {
        en: 'You fall for minds first. You need freedom and a partner who waves you in rather than fences you.',
        ko: '정신에 먼저 반합니다. 자유가 필요하고, 울타리를 치기보다 들어오라고 손짓하는 사람이 맞습니다.'
      },
      work: {
        en: 'You see the big picture and find the way around any obstacle. Give your ideas a deadline and they multiply in value.',
        ko: '큰 그림을 보고 어떤 장애물도 돌아갈 길을 찾습니다. 아이디어에 마감을 주면 가치가 배가 됩니다.'
      },
      forecast: {
        word: { en: 'Harvest', ko: '수확' },
        career: {
          en: 'Direct Wealth meets Direct Officer: what you have been building starts to be recognized, and praise arrives in a formal way.',
          ko: '정재와 정관이 만납니다. 쌓아 온 것이 드디어 인정받고, 공식적인 찬사가 따릅니다.'
        },
        love: {
          en: 'You are magnetic this year — but work will compete for your heart. Block time for the people you love.',
          ko: '올해는 사람을 끄는 힘이 강하지만, 일이 마음을 두고 경쟁합니다. 사랑하는 사람과의 시간을 먼저 달력에 넣으세요.'
        },
        wealth: {
          en: 'Your strongest money year in a decade. Don’t just earn — put the surplus to work.',
          ko: '10년 중 재물운이 가장 강한 해입니다. 버는 데서 멈추지 말고 남는 돈을 굴리세요.'
        }
      }
    },
    {
      glyph: '癸', name: { en: 'The Morning Dew', ko: '아침 이슬' },
      tagline: {
        en: 'Gentle, fleeting, and the reason the morning feels new.',
        ko: '조용하고 섬세하며, 아침이 새로워지는 이유.'
      },
      text: {
        en: 'You are the morning dew: quiet, empathetic and deeper than you let most people see. You absorb the feelings around you like water absorbs light, and you turn them into art, care or a perfectly timed word. You need rest more than most — your intuition only speaks when the noise is off.',
        ko: '당신은 아침 이슬입니다. 조용하고 공감이 깊으며, 대부분의 사람에게 보여 주는 것보다 훨씬 깊습니다. 물이 빛을 머금듯 주변의 감정을 흡수해 예술과 돌봄, 때를 맞춘 한마디로 바꿉니다. 누구보다 휴식이 필요합니다. 직관은 소음이 꺼질 때에만 말을 겁니다.'
      },
      keywords: { en: ['Empathetic', 'Imaginative', 'Subtle'], ko: ['공감', '상상력', '섬세함'] },
      love: {
        en: 'You love softly and see the best in people — just don’t disappear to keep the peace. The right partner will notice when you are quiet.',
        ko: '부드럽게 사랑하고 사람의 좋은 면을 봅니다. 다만 평화를 지키려 사라지지는 마세요. 맞는 사람은 당신의 침묵을 알아챕니다.'
      },
      work: {
        en: 'You do your finest work with imagination and sensitivity. Protect your focus; it is your rarest resource.',
        ko: '상상력과 감수성으로 가장 좋은 일을 합니다. 집중력을 지키세요. 가장 귀한 자원입니다.'
      },
      forecast: {
        word: { en: 'Leverage', ko: '레버리지' },
        career: {
          en: 'Indirect Wealth meets Seven Killings — ambition and pressure together. Don’t do it alone: ask for the team, the budget, the title.',
          ko: '편재와 편관이 만나 야망과 압박이 함께 옵니다. 혼자 하지 말고 팀도, 예산도, 직함도 요청하세요.'
        },
        love: {
          en: 'Someone intense and unexpected enters your orbit. Go slow — by summer you will know whether it is real.',
          ko: '강렬하고 예상 밖의 인연이 궤도에 들어옵니다. 천천히 가세요. 여름쯤이면 진심인지 알게 됩니다.'
        },
        wealth: {
          en: 'Opportunities appear fast and vanish faster. Set one rule now: never invest on emotion.',
          ko: '기회는 빠르게 나타나 더 빠르게 사라집니다. 지금 규칙 하나만 정하세요. 감정으로는 절대 투자하지 않는다.'
        }
      }
    }
  ];

  /* 2027 relation notes (localized). key = relation code */
  var RELATION_NOTES = {
    combine: {
      en: '2027’s Goat forms a 六合 harmony with the Horse in your chart — people and partnerships align this year.',
      ko: '2027년 미(未)가 사주 속 오(午)와 육합을 이룹니다. 사람과 인연이 잘 맞아 들어오는 해입니다.'
    },
    clash: {
      en: '2027’s Goat clashes with the Ox in your chart (丑未冲) — expect a shake-up that clears what was stuck.',
      ko: '2027년 미(未)가 사주 속 축(丑)과 충합니다. 막혀 있던 것이 정리되는 흔들림이 있습니다.'
    },
    punish: {
      en: 'The year’s Goat meets your Dog in a 刑 — watch stubbornness; slow decisions win.',
      ko: '2027년 미(未)가 사주 속 술(戌)과 형을 이룹니다. 고집을 조심하고, 느린 결정이 이깁니다.'
    },
    trine_wood: {
      en: '亥卯未 is complete — a Wood trine lights up your chart. Growth arrives in a group.',
      ko: '해묘미 삼합이 완성됩니다. 목 기운의 삼합이 사주를 밝히며, 성장은 함께할 때 찾아옵니다.'
    },
    half_trine: {
      en: 'The Goat completes part of your 亥卯未 Wood trine — a quiet boost to your network.',
      ko: '2027년 미(未)가 해묘미 목 삼합의 한 자리를 채웁니다. 인맥에 조용한 힘이 붙습니다.'
    },
    stem_combine: {
      en: 'The year’s 丁 Fire combines with the 壬 Water in your chart — a tempting offer; read it twice.',
      ko: '2027년 정(丁)화가 사주 속 임(壬)수와 합을 이룹니다. 솔깃한 제안이 오니 두 번 읽으세요.'
    }
  };

  function relationNote(keys, lang) {
    var arr = keys || [];
    for (var i = 0; i < arr.length; i++) {
      var note = RELATION_NOTES[arr[i]];
      if (note) return note[lang] || note.en;
    }
    return null;
  }

  return {
    KST_OFFSET_MS: KST_OFFSET_MS,
    ELEMENT_ORDER: ELEMENT_ORDER,
    STEMS: STEMS,
    BRANCHES: BRANCHES,
    HIDDEN_STEMS: HIDDEN_STEMS,
    ELEMENTS: ELEMENTS,
    TEN_GODS: TEN_GODS,
    ARCHETYPES: ARCHETYPES,
    RELATION_NOTES: RELATION_NOTES,
    YEAR_2027: YEAR_2027,
    GEN: GEN, CTL: CTL, GEN_BY: GEN_BY, CTL_BY: CTL_BY,

    computeSaju: computeSaju,
    tenGod: tenGod,
    relationNote: relationNote,
    getSajuYearTerms: getSajuYearTerms,
    solarTermJD: solarTermJD,
    sunLongitude: sunLongitude,
    julianDayNumber: julianDayNumber,
    kstPartsFromUnix: kstPartsFromUnix,
    kstUnix: kstUnix,
    mod: mod
  };
}));
