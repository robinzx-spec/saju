/*!
 * SAJU. — tarot-data.js
 * ---------------------------------------------------------------------------
 * The 22 Major Arcana with hand-built line-art (SVG, 160×200), upright and
 * reversed meanings in English + Korean, and one elemental resonance each
 * (used to tie the draw back to the Saju Five Elements).
 *
 * Export: window.TarotData = { cards, backSvg, elementOf }
 * ---------------------------------------------------------------------------
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TarotData = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------- tiny SVG helpers (all coordinates in a 160×200 frame) ---------- */
  function svg(inner) {
    return '<svg class="tarot-art" viewBox="0 0 160 200" fill="none" stroke="currentColor" stroke-width="2.1" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + inner + '</svg>';
  }
  function dot(cx, cy, r) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r || 2.2) + '" fill="currentColor" stroke="none"/>';
  }
  function star4(cx, cy, r) {
    var k = r * 0.26;
    return '<path d="M' + cx + ' ' + (cy - r) + ' L' + (cx + k) + ' ' + (cy - k) + ' L' + (cx + r) + ' ' + cy +
      ' L' + (cx + k) + ' ' + (cy + k) + ' L' + cx + ' ' + (cy + r) + ' L' + (cx - k) + ' ' + (cy + k) +
      ' L' + (cx - r) + ' ' + cy + ' L' + (cx - k) + ' ' + (cy - k) + ' Z" fill="currentColor" stroke="none"/>';
  }
  function rays(cx, cy, r1, r2, n, offsetDeg, w) {
    var out = '';
    for (var i = 0; i < n; i++) {
      var a = ((offsetDeg || 0) + i * (360 / n)) * Math.PI / 180;
      out += '<path stroke-width="' + (w || 1.8) + '" d="M' + (cx + Math.cos(a) * r1).toFixed(1) + ' ' + (cy + Math.sin(a) * r1).toFixed(1) +
        ' L' + (cx + Math.cos(a) * r2).toFixed(1) + ' ' + (cy + Math.sin(a) * r2).toFixed(1) + '"/>';
    }
    return out;
  }
  function star8(cx, cy, R, r, points) {
    points = points || 8;
    var d = '';
    for (var i = 0; i < points * 2; i++) {
      var rad = i % 2 === 0 ? R : r;
      var a = (-90 + i * 180 / points) * Math.PI / 180;
      d += (i === 0 ? 'M' : ' L') + (cx + Math.cos(a) * rad).toFixed(1) + ' ' + (cy + Math.sin(a) * rad).toFixed(1);
    }
    return '<path d="' + d + ' Z"/>';
  }

  /* ---------- 22 card artworks ---------- */
  var ART = {
    0: svg(
      '<circle cx="116" cy="46" r="14"/>' + rays(116, 46, 19, 26, 8, 22.5, 1.6) +
      '<path d="M12 184 C44 170 46 144 68 130 C88 117 102 102 106 74"/>' +
      '<path d="M12 184 H58"/>' +
      star4(36, 46, 10) + dot(58, 30, 2) + dot(28, 92, 2) +
      dot(80, 172, 2) + dot(96, 158, 1.6)
    ),
    1: svg(
      '<path d="M50 50 C50 36 68 36 80 50 C92 64 110 64 110 50 C110 36 92 36 80 50 C68 64 50 64 50 50 Z"/>' +
      '<path d="M80 84 V150"/>' + star4(80, 76, 9) +
      '<path d="M48 168 H112"/><path d="M60 168 V158 H100 V168"/>' +
      dot(62, 182, 2.4) + dot(80, 182, 2.4) + dot(98, 182, 2.4)
    ),
    2: svg(
      '<path d="M34 44 V170 M126 44 V170"/><path d="M24 44 H44 M116 44 H136 M24 170 H44 M116 170 H136"/>' +
      '<path d="M70 66 A26 26 0 1 0 96 92 A20 20 0 1 1 70 66 Z"/>' +
      '<path d="M46 170 C46 118 114 118 114 170"/>' +
      dot(76, 144, 2.2) + dot(88, 148, 2.2) + dot(82, 136, 2.2) +
      star4(116, 74, 5) + star4(44, 74, 5)
    ),
    3: svg(
      '<circle cx="80" cy="78" r="22"/>' +
      '<path d="M80 100 V140 M68 120 H92"/>' +
      '<path d="M40 176 C30 140 44 104 62 96"/><path d="M120 176 C130 140 116 104 98 96"/>' +
      '<path d="M40 176 C50 158 56 140 58 124"/>' +
      '<path d="M120 176 C110 158 104 140 102 124"/>' +
      dot(66, 46, 2.2) + dot(80, 40, 2.2) + dot(94, 46, 2.2)
    ),
    4: svg(
      '<path d="M48 170 V72 H112 V170"/><path d="M34 170 H126"/>' +
      '<path d="M48 72 C34 72 28 54 42 48 C56 42 60 60 50 64"/>' +
      '<path d="M112 72 C126 72 132 54 118 48 C104 42 100 60 110 64"/>' +
      '<path d="M66 170 V124 H94 V170"/>' +
      '<circle cx="80" cy="100" r="9"/><path d="M80 109 V124"/>' +
      '<path d="M68 100 H92"/>'
    ),
    5: svg(
      '<path d="M80 26 V104"/>' +
      '<path d="M62 44 H98 M67 64 H93 M72 84 H88"/>' +
      '<circle cx="50" cy="132" r="14"/><path d="M61 143 L104 170 M104 170 H95 V161"/>' +
      '<circle cx="110" cy="132" r="14"/><path d="M99 143 L56 170 M56 170 H65 V161"/>' +
      dot(80, 22, 2.2)
    ),
    6: svg(
      '<circle cx="64" cy="114" r="30"/><circle cx="96" cy="114" r="30"/>' +
      star4(80, 44, 16) + dot(38, 48, 2) + dot(122, 48, 2) +
      dot(126, 88, 1.6) + dot(34, 88, 1.6) + dot(80, 172, 2.2)
    ),
    7: svg(
      '<path d="M40 86 C40 50 120 50 120 86"/>' +
      '<path d="M40 86 H120"/>' +
      '<path d="M50 86 V168 M110 86 V168"/>' +
      star4(80, 44, 8) +
      '<circle cx="80" cy="130" r="26"/><circle cx="80" cy="130" r="7"/>' +
      '<path d="M80 104 V156 M54 130 H106 M62 112 L98 148 M98 112 L62 148"/>' +
      dot(34, 86, 2) + dot(126, 86, 2)
    ),
    8: svg(
      '<path d="M50 46 C50 32 68 32 80 46 C92 60 110 60 110 46 C110 32 92 32 80 46 C68 60 50 60 50 46 Z"/>' +
      '<circle cx="80" cy="124" r="15"/>' +
      rays(80, 124, 24, 34, 12, 15, 1.8) +
      dot(74, 120, 2) + dot(86, 120, 2) +
      '<path d="M74 131 C77 135 83 135 86 131"/>' +
      '<path d="M70 136 L60 144 M70 130 L58 130 M90 136 L100 144 M90 130 L102 130"/>'
    ),
    9: svg(
      '<path d="M76 48 C68 48 64 56 64 62"/>' +
      '<path d="M60 70 H92 L98 124 H54 Z"/>' +
      '<path d="M56 128 H96"/>' +
      star4(76, 98, 13) + dot(76, 118, 1.8) +
      rays(76, 98, 24, 30, 4, 45, 1.5) +
      '<path d="M116 42 V180"/><path d="M116 42 C122 46 124 52 122 58"/>' +
      dot(28, 150, 1.8) + dot(40, 168, 1.8)
    ),
    10: svg(
      '<circle cx="80" cy="100" r="56"/><circle cx="80" cy="100" r="42"/><circle cx="80" cy="100" r="14"/>' +
      '<path d="M80 58 V86 M80 114 V142 M38 100 H66 M94 100 H122 M50 70 L70 90 M110 70 L90 90 M50 130 L70 110 M110 130 L90 110"/>' +
      dot(80, 51, 2.6) + dot(80, 149, 2.6) + dot(31, 100, 2.6) + dot(129, 100, 2.6) +
      dot(45, 65, 2) + dot(115, 65, 2) + dot(45, 135, 2) + dot(115, 135, 2) +
      star4(24, 26, 6) + star4(136, 26, 6) + star4(24, 176, 6) + star4(136, 176, 6)
    ),
    11: svg(
      '<path d="M80 34 V164"/><circle cx="80" cy="30" r="4.5" fill="currentColor" stroke="none"/>' +
      '<path d="M36 62 H124"/>' +
      '<path d="M36 62 L24 104 M36 62 L48 104"/><path d="M22 104 C28 117 44 117 50 104"/>' +
      '<path d="M124 62 L112 104 M124 62 L136 104"/><path d="M110 104 C116 117 132 117 138 104"/>' +
      '<path d="M60 168 H100"/><path d="M70 164 V168 M90 164 V168"/>' +
      star4(80, 44, 5)
    ),
    12: svg(
      '<path d="M28 38 H132"/><path d="M80 38 V58"/>' +
      '<path d="M80 58 L112 128 H48 Z"/>' +
      '<circle cx="80" cy="150" r="14"/>' +
      rays(80, 150, 20, 27, 8, 22.5, 1.5) +
      '<path d="M60 178 H100"/>' +
      dot(38, 70, 2) + dot(126, 86, 2) + dot(34, 122, 2)
    ),
    13: svg(
      '<path d="M122 30 C82 42 54 76 46 118"/>' +
      '<path d="M122 30 L112 40"/>' +
      '<path d="M48 118 L34 172"/>' +
      '<path d="M96 178 V138"/>' +
      '<path d="M96 150 C110 138 120 142 126 148 C114 156 104 156 96 150 Z"/>' +
      '<path d="M96 162 C84 150 72 154 64 160 C76 168 88 168 96 162 Z"/>' +
      dot(104, 46, 2) + dot(130, 66, 1.8)
    ),
    14: svg(
      '<circle cx="80" cy="46" r="16"/><path d="M80 30 V22 M66 40 L58 34 M94 40 L102 34"/>' +
      '<path d="M26 96 H60 L54 120 H32 Z"/><path d="M43 120 V140 M31 142 H55"/>' +
      '<path d="M100 100 H134 L128 124 H106 Z"/><path d="M117 124 V144 M105 146 H129"/>' +
      '<path d="M58 98 C74 78 84 90 100 102"/>' +
      dot(86, 86, 2) + dot(96, 108, 1.8) + star4(80, 62, 4.5)
    ),
    15: svg(
      '<circle cx="80" cy="114" r="46"/>' +
      '<path d="M80 152 L103.5 81.6 L42 124.4 L118 124.4 L56.5 81.6 Z"/>' +
      '<path d="M54 72 C40 58 42 42 56 34 M106 72 C120 58 118 42 104 34"/>' +
      dot(66, 114, 2.2) + dot(94, 114, 2.2) +
      '<path d="M40 176 H120"/>'
    ),
    16: svg(
      '<path d="M58 176 V88 H102 V176 Z"/><path d="M50 88 H110"/>' +
      '<path d="M58 88 L48 100 H58 M102 88 L112 100 H102"/>' +
      '<path d="M116 26 L88 70 L102 70 L78 108"/>' +
      '<circle cx="80" cy="128" r="7"/>' +
      '<path d="M66 176 V150 M94 176 V150"/>' +
      dot(34, 60, 2) + dot(128, 136, 2) + star4(36, 130, 5)
    ),
    17: svg(
      star8(80, 82, 44, 17, 8) +
      dot(80, 82, 4) +
      star4(30, 44, 7) + star4(130, 42, 7) + star4(46, 132, 5) + star4(120, 136, 5) +
      '<path d="M16 158 C32 146 44 170 60 158 C76 146 88 170 104 158 C120 146 132 170 144 158"/>' +
      '<path d="M16 178 C32 166 44 190 60 178 C76 166 88 190 104 178 C120 166 132 190 144 178"/>'
    ),
    18: svg(
      '<path d="M108 46 A42 42 0 1 0 108 122 A33 33 0 1 1 108 46 Z"/>' +
      dot(118, 38, 2.2) + dot(132, 58, 2) + dot(108, 24, 2) +
      star4(126, 84, 5) +
      '<path d="M22 160 C38 148 50 172 66 160 C82 148 94 172 110 160 C122 150 132 166 138 160"/>' +
      '<path d="M30 180 C44 170 54 188 68 180 C82 170 92 188 106 180 C118 172 128 184 134 180"/>'
    ),
    19: svg(
      '<circle cx="80" cy="94" r="30"/>' +
      rays(80, 94, 40, 54, 12, 15, 2) +
      dot(72, 88, 2.4) + dot(88, 88, 2.4) +
      '<path d="M68 104 C74 112 86 112 92 104"/>' +
      '<path d="M18 158 H142"/>' +
      '<path d="M26 174 C40 164 50 184 64 174 C78 164 88 184 102 174 C114 166 124 182 134 174"/>'
    ),
    20: svg(
      '<path d="M30 78 L92 96 L92 118 L30 98 Z"/>' +
      '<path d="M92 96 L112 88 L104 118 L92 118"/>' +
      '<path d="M92 96 V66 H124 V92"/>' +
      rays(118, 40, 12, 30, 6, 0, 1.6) +
      '<path d="M22 156 C38 140 56 140 66 152 C80 136 102 138 110 152 C124 144 140 154 142 166 H22 Z"/>' +
      dot(34, 70, 2) + dot(28, 112, 2)
    ),
    21: svg(
      '<circle cx="80" cy="100" r="22"/>' + star8(80, 100, 22, 8, 4) +
      '<path d="M80 30 C46 44 34 76 34 100 C34 124 46 156 80 170"/>' +
      '<path d="M80 30 C114 44 126 76 126 100 C126 124 114 156 80 170"/>' +
      '<path d="M50 46 L42 54 M44 66 L36 70 M40 90 L32 92 M42 116 L34 118 M50 140 L42 146 M66 164 L64 172"/>' +
      '<path d="M110 46 L118 54 M116 66 L124 70 M120 90 L128 92 M118 116 L126 118 M110 140 L118 146 M94 164 L96 172"/>' +
      dot(24, 24, 2.4) + dot(136, 24, 2.4) + dot(24, 176, 2.4) + dot(136, 176, 2.4)
    )
  };

  /* ---------- card back (used face-down in the deck) ---------- */
  var BACK_SVG =
    '<svg class="tarot-back-art" viewBox="0 0 160 240" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    '<rect x="9" y="9" width="142" height="222" rx="12"/>' +
    '<rect x="17" y="17" width="126" height="206" rx="8" stroke-dasharray="1 6" opacity=".7"/>' +
    '<path d="M92 70 A34 34 0 1 0 92 136 A26 26 0 1 1 92 70 Z"/>' +
    star8(96, 103, 12, 4.5, 4) +
    dot(60, 62, 1.8) + dot(112, 58, 1.8) + dot(52, 148, 1.8) + dot(114, 152, 1.8) +
    '<path d="M52 180 H108"/><circle cx="80" cy="196" r="3" fill="currentColor" stroke="none"/>' +
    '</svg>';

  /* ---------- the 22 Major Arcana ---------- */
  var cards = [
    {
      id: 0, roman: '0', name: 'The Fool', nameKo: '바보', element: 'air',
      keywords: ['New Beginnings', 'Innocence', 'Leap of Faith'],
      keywordsKo: ['새로운 시작', '순수함', '과감한 도약'],
      upright: 'A fresh page. Leap before the fear has a chance to argue — the net tends to appear.',
      uprightKo: '새로운 한 장이 열립니다. 두려움이 따지기 전에 뛰어보세요. 그물은 대개 뒤따라 나타납니다.',
      reversed: 'Look before you leap. You’re overlooking a detail that matters — or stalling at the very edge.',
      reversedKo: '뛰기 전에 한 번 보세요. 중요한 디테일을 놓치고 있거나, 절벽 끝에서 머뭇거리고 있습니다.'
    },
    {
      id: 1, roman: 'I', name: 'The Magician', nameKo: '마법사', element: 'air',
      keywords: ['Manifestation', 'Will', 'Skill'],
      keywordsKo: ['현실화', '의지', '재능'],
      upright: 'You already hold every tool you need. Point your will and the scattered pieces start to answer.',
      uprightKo: '필요한 도구는 이미 다 가지고 있습니다. 의지를 한곳에 모으면 흩어졌던 조각들이 응답하기 시작합니다.',
      reversed: 'Scattered energy — or a promise not yet backed by skill. Gather yourself before you perform.',
      reversedKo: '에너지가 흩어져 있거나, 아직 실력이 받쳐 주지 않는 약속을 하고 있습니다. 보여 주기 전에 마음을 모으세요.'
    },
    {
      id: 2, roman: 'II', name: 'The High Priestess', nameKo: '여교황', element: 'water',
      keywords: ['Intuition', 'Mystery', 'Inner Voice'],
      keywordsKo: ['직관', '신비', '내면의 목소리'],
      upright: 'Answers arrive when you stop talking. Trust the quiet voice that knew before you did.',
      uprightKo: '말을 멈추면 답이 찾아옵니다. 당신보다 먼저 알고 있던 조용한 목소리를 믿으세요.',
      reversed: 'You’re keeping a truth from yourself. Secrets grow heavier the longer they’re carried.',
      reversedKo: '스스로에게 진실을 숨기고 있습니다. 비밀은 오래 들수록 무거워집니다.'
    },
    {
      id: 3, roman: 'III', name: 'The Empress', nameKo: '여황제', element: 'earth',
      keywords: ['Abundance', 'Care', 'Creativity'],
      keywordsKo: ['풍요', '돌봄', '창조'],
      upright: 'Abundance is ripening around you. Tend it — rest and pleasure are part of the harvest.',
      uprightKo: '풍요가 무르익고 있습니다. 가꾸세요. 휴식과 기쁨도 수확의 일부입니다.',
      reversed: 'You’re pouring out care you haven’t saved for yourself. Refill first.',
      reversedKo: '자신에게 아껴 둔 돌봄까지 쏟아내고 있습니다. 먼저 당신을 채우세요.'
    },
    {
      id: 4, roman: 'IV', name: 'The Emperor', nameKo: '황제', element: 'fire',
      keywords: ['Structure', 'Authority', 'Strategy'],
      keywordsKo: ['구조', '권위', '전략'],
      upright: 'Structure sets you free. Claim your authority and put the plan where you can see it.',
      uprightKo: '구조가 당신을 자유롭게 합니다. 권한을 당당히 쥐고, 계획을 눈에 보이는 곳에 두세요.',
      reversed: 'Rigidity — or a boss you’re chafing against. Ask where you’ve handed away your power.',
      reversedKo: '딱딱한 규칙, 혹은 답답한 상사. 어디에서 권력을 넘겨주고 있는지 물어보세요.'
    },
    {
      id: 5, roman: 'V', name: 'The Hierophant', nameKo: '교황', element: 'earth',
      keywords: ['Tradition', 'Guidance', 'Mastery'],
      keywordsKo: ['전통', '가르침', '장인 정신'],
      upright: 'Tradition has a shortcut for you. Find the teacher, the mentor, the lineage that already solved this.',
      uprightKo: '전통이 지름길을 알려줍니다. 이 문제를 이미 풀어 본 스승과 선배를 찾으세요.',
      reversed: 'Rules that no longer fit. It’s time to question the script and write your own.',
      reversedKo: '더 이상 맞지 않는 규칙. 정해진 대본을 의심하고 직접 쓰기 시작할 때입니다.'
    },
    {
      id: 6, roman: 'VI', name: 'The Lovers', nameKo: '연인', element: 'air',
      keywords: ['Connection', 'Choice', 'Values'],
      keywordsKo: ['연결', '선택', '가치'],
      upright: 'A choice made with the heart lines up the pieces. Choose what you actually value.',
      uprightKo: '마음으로 내린 선택이 조각들을 맞춰 줍니다. 정말 소중히 여기는 것을 고르세요.',
      reversed: 'Mixed signals at a fork in the road. Honesty — with yourself first — breaks the tie.',
      reversedKo: '갈림길에서 신호가 엇갈립니다. 스스로에게 먼저 솔직해지면 답이 갈립니다.'
    },
    {
      id: 7, roman: 'VII', name: 'The Chariot', nameKo: '전차', element: 'water',
      keywords: ['Drive', 'Control', 'Victory'],
      keywordsKo: ['추진력', '통제', '승리'],
      upright: 'Grip the reins. Momentum rewards whoever decides first — pick a direction and go.',
      uprightKo: '고삐를 잡으세요. 모멘텀은 먼저 결정한 사람의 편입니다. 방향을 정하고 나아가세요.',
      reversed: 'Going fast in the wrong direction. Stop and check the map before the wheels do.',
      reversedKo: '엉뚱한 방향으로 빠르게 달리고 있습니다. 바퀴가 대신 알려주기 전에 멈춰 지도를 보세요.'
    },
    {
      id: 8, roman: 'VIII', name: 'Strength', nameKo: '힘', element: 'fire',
      keywords: ['Courage', 'Gentleness', 'Inner Power'],
      keywordsKo: ['용기', '부드러움', '내면의 힘'],
      upright: 'Gentle is stronger than loud. The lion answers to calm hands — so does your fear.',
      uprightKo: '부드러운 것이 큰 소리보다 강합니다. 사자도 차분한 손을 따르고, 두려움도 그렇습니다.',
      reversed: 'Doubting your own power. Start with one small act of courage and let it compound.',
      reversedKo: '자신의 힘을 의심하고 있습니다. 작은 용기 한 번으로 시작해 쌓아 보세요.'
    },
    {
      id: 9, roman: 'IX', name: 'The Hermit', nameKo: '은둔자', element: 'earth',
      keywords: ['Reflection', 'Solitude', 'Wisdom'],
      keywordsKo: ['성찰', '고독', '지혜'],
      upright: 'Step back from the noise. The lamp only lights one step ahead — take it.',
      uprightKo: '소음에서 한 걸음 물러나세요. 등불은 한 걸음 앞만 비춥니다. 그 한 걸음을 내디디세요.',
      reversed: 'Solitude has turned into isolation. Let someone in, even just a little.',
      reversedKo: '고독이 고립으로 변했습니다. 조금이라도 좋으니 누군가를 들여보내세요.'
    },
    {
      id: 10, roman: 'X', name: 'Wheel of Fortune', nameKo: '운명의 수레바퀴', element: 'fire',
      keywords: ['Cycles', 'Turning Point', 'Luck'],
      keywordsKo: ['순환', '전환점', '행운'],
      upright: 'The wheel turns in your favor. Spot the opening and ride it — don’t explain it away.',
      uprightKo: '수레바퀴가 당신의 편으로 돌기 시작합니다. 열린 틈을 보고 올라타세요. 모르는 척하지 마세요.',
      reversed: 'A pattern repeating until you notice it. What would change if you stepped off the wheel?',
      reversedKo: '알아챌 때까지 반복되는 패턴. 바퀴에서 내려오면 무엇이 달라질까요?'
    },
    {
      id: 11, roman: 'XI', name: 'Justice', nameKo: '정의', element: 'air',
      keywords: ['Balance', 'Truth', 'Consequence'],
      keywordsKo: ['균형', '진실', '결과'],
      upright: 'Cause and effect come to balance. Tell the plain truth and the scales settle on their own.',
      uprightKo: '인과가 균형을 맞춥니다. 사실을 담백하게 말하면 저울은 스스로 안정됩니다.',
      reversed: 'An imbalance needs naming. Be fair to others — and just as fair to yourself.',
      reversedKo: '불균형에 이름을 붙여야 합니다. 남에게 공정하듯, 자신에게도 공정하세요.'
    },
    {
      id: 12, roman: 'XII', name: 'The Hanged Man', nameKo: '매달린 사람', element: 'water',
      keywords: ['Surrender', 'New Perspective', 'Pause'],
      keywordsKo: ['내려놓음', '새 시각', '멈춤'],
      upright: 'Pause. The new angle only appears when you stop forcing the old one.',
      uprightKo: '멈추세요. 익숙한 각도를 억지로 밀지 않을 때 새로운 시각이 보입니다.',
      reversed: 'Stalling, not waiting. Cut what keeps you hanging in the air.',
      reversedKo: '기다림이 아니라 정체입니다. 당신을 공중에 매달아 둔 것을 잘라내세요.'
    },
    {
      id: 13, roman: 'XIII', name: 'Death', nameKo: '죽음', element: 'water',
      keywords: ['Endings', 'Transformation', 'Release'],
      keywordsKo: ['끝', '변형', '놓아줌'],
      upright: 'An ending is a door. Let the old form fall so the new one can breathe.',
      uprightKo: '끝은 문입니다. 옛 모습이 떨어져야 새 모습이 숨을 쉽니다.',
      reversed: 'You’re holding on to something that already left. Loosen your grip.',
      reversedKo: '이미 떠난 것을 붙잡고 있습니다. 손의 힘을 조금 풀어보세요.'
    },
    {
      id: 14, roman: 'XIV', name: 'Temperance', nameKo: '절제', element: 'fire',
      keywords: ['Balance', 'Patience', 'Alchemy'],
      keywordsKo: ['균형', '인내', '연금술'],
      upright: 'Blend the extremes. The right measure is a little patience and a little boldness.',
      uprightKo: '극단을 섞으세요. 알맞은 배합은 인내 조금과 과감함 조금입니다.',
      reversed: 'All-or-nothing thinking. Pull back to the middle and try the smaller dose.',
      reversedKo: '전부 아니면 전무. 한가운데로 물러나 더 작은 단위로 시도해 보세요.'
    },
    {
      id: 15, roman: 'XV', name: 'The Devil', nameKo: '악마', element: 'earth',
      keywords: ['Attachment', 'Habit', 'Shadow'],
      keywordsKo: ['집착', '습관', '그림자'],
      upright: 'Name the chain and it loosens. Habit, craving, comfort zone — look at it clearly.',
      uprightKo: '사슬에 이름을 붙이면 느슨해집니다. 습관, 갈망, 안전지대를 똑바로 들여다보세요.',
      reversed: 'Breaking free. The lock was in your hand all along.',
      reversedKo: '풀려나고 있습니다. 자물쇠는 처음부터 당신 손에 있었습니다.'
    },
    {
      id: 16, roman: 'XVI', name: 'The Tower', nameKo: '탑', element: 'fire',
      keywords: ['Upheaval', 'Revelation', 'Rebuild'],
      keywordsKo: ['격변', '계시', '재건'],
      upright: 'A lightning strike clears the false structure. What’s real survives; rebuild lighter.',
      uprightKo: '벼락이 거짓된 구조를 걷어냅니다. 진짜인 것만 남습니다. 더 가볍게 다시 지으세요.',
      reversed: 'You feel the crack before the fall. Don’t wait — rebuild on purpose.',
      reversedKo: '무너지기 전에 금이 가는 게 느껴집니다. 기다리지 말고 스스로 다시 지으세요.'
    },
    {
      id: 17, roman: 'XVII', name: 'The Star', nameKo: '별', element: 'air',
      keywords: ['Hope', 'Renewal', 'Serenity'],
      keywordsKo: ['희망', '회복', '평온'],
      upright: 'Hope after the storm. Your wish is closer than the doubt says — keep watering it.',
      uprightKo: '폭풍 뒤의 희망입니다. 소원은 의심보다 가까이 있습니다. 계속 물을 주세요.',
      reversed: 'Faith running low. Look for evidence of small progress instead of waiting for proof.',
      reversedKo: '믿음이 바닥났습니다. 확실한 증거를 기다리지 말고 작은 진전의 증거를 찾으세요.'
    },
    {
      id: 18, roman: 'XVIII', name: 'The Moon', nameKo: '달', element: 'water',
      keywords: ['Illusion', 'Fog', 'Dreams'],
      keywordsKo: ['환상', '안개', '꿈'],
      upright: 'Not everything is as it seems. Walk slowly and let the fog settle before deciding.',
      uprightKo: '모든 것이 보이는 대로가 아닙니다. 천천히 걷고, 안개가 걷힌 뒤에 결정하세요.',
      reversed: 'The fog lifts. A fear turns out to be smaller than its shadow.',
      reversedKo: '안개가 걷힙니다. 두려움은 그림자보다 작았던 것으로 드러납니다.'
    },
    {
      id: 19, roman: 'XIX', name: 'The Sun', nameKo: '태양', element: 'fire',
      keywords: ['Clarity', 'Joy', 'Success'],
      keywordsKo: ['명료함', '기쁨', '성공'],
      upright: 'Clarity, warmth, a win in daylight. Let yourself enjoy it without waiting for the catch.',
      uprightKo: '명료함, 온기, 햇빛 아래의 승리. 함정을 찾지 말고 그냥 기뻐하세요.',
      reversed: 'Joy delayed, not denied. Lower the bar for “ready” and step out anyway.',
      reversedKo: '기쁨이 미뤄졌을 뿐, 거절된 게 아닙니다. “준비됨”의 기준을 낮추고 나가 보세요.'
    },
    {
      id: 20, roman: 'XX', name: 'Judgement', nameKo: '심판', element: 'fire',
      keywords: ['Awakening', 'Calling', 'Reckoning'],
      keywordsKo: ['각성', '소명', '결산'],
      upright: 'An awakening call. Answer it — the past is finished with you.',
      uprightKo: '각성의 부름입니다. 응답하세요. 과거는 당신과의 일을 끝냈습니다.',
      reversed: 'Holding back from the call. You already know what’s next; say it out loud.',
      reversedKo: '부름 앞에서 망설이고 있습니다. 다음이 무엇인지 이미 압니다. 소리 내어 말해보세요.'
    },
    {
      id: 21, roman: 'XXI', name: 'The World', nameKo: '세계', element: 'earth',
      keywords: ['Completion', 'Wholeness', 'Arrival'],
      keywordsKo: ['완성', '온전함', '도착'],
      upright: 'A cycle completes. Celebrate it — then step into a bigger room you’ve outgrown this one for.',
      uprightKo: '한 주기가 완성됩니다. 축하하세요. 그리고 더 큰 방으로 들어가세요. 이제 여기는 작습니다.',
      reversed: 'Almost there — one loose thread left. Finish it before you turn the page.',
      reversedKo: '거의 다 왔습니다. 남은 실 한 가닥을 정리한 뒤에 다음 장을 넘기세요.'
    }
  ];

  cards.forEach(function (c) { c.art = ART[c.id]; });

  var elementOf = function (card) { return card.element; };

  return { cards: cards, backSvg: BACK_SVG, elementOf: elementOf };
}));
