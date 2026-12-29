/*!
 * SAJU. — element-spirits.js
 * ---------------------------------------------------------------------------
 * Five tiny guardian spirits — the “불꽃 블롭 5남매” (Flame Blob Siblings):
 *   wood  (목) — sprout-headed green blob
 *   fire  (화) — flame-tipped coral blob
 *   earth (토) — sprout-crowned caramel blob
 *   metal (금) — star-crowned moonlit silver blob
 *   water (수) — droplet-tipped sapphire blob
 *
 * v1.1 (blob): the spirits are transparent 256×256 PNGs under
 * assets/spirits/{wood,fire,earth,metal,water}.png (same-origin relative
 * paths, so the 1080×1920 share card canvas can drawImage them without CORS
 * taint). `img(el)` / `imgSrc(el)` are the primary API; the original inline
 * SVG drawings stay here as a zero-network fallback (`svg`, `dataUri`).
 *
 * Export: window.ElementSpirits = { img(el), imgSrc(el), svg(el), dataUri(el), name(el, lang), elements, meta }
 * ---------------------------------------------------------------------------
 */
(function (root) {
  'use strict';

  var META = {
    wood: {
      en: 'Wood Spirit', ko: '목 정령', hanja: '木',
      c1: '#e3fbea', c2: '#96e0b2', c3: '#3f8a63', glow: '#93d3a7',
      f1: '#dcfaea', f2: '#69c48d', f3: '#3f8a63'
    },
    fire: {
      en: 'Fire Spirit', ko: '화 정령', hanja: '火',
      c1: '#ffe4cb', c2: '#ff9a73', c3: '#c94f36', glow: '#f28c6f',
      f1: '#ffe08f', f2: '#ff875c', f3: '#d9533c'
    },
    earth: {
      en: 'Earth Spirit', ko: '토 정령', hanja: '土',
      c1: '#fff0cc', c2: '#ecc078', c3: '#a86d2f', glow: '#e2b673',
      f1: '#ffefc2', f2: '#dfa754', f3: '#a86d2f'
    },
    metal: {
      en: 'Metal Spirit', ko: '금 정령', hanja: '金',
      c1: '#ffffff', c2: '#d6dded', c3: '#8794b0', glow: '#e3e7f0',
      f1: '#ffffff', f2: '#c3cde2', f3: '#8e9cb8'
    },
    water: {
      en: 'Water Spirit', ko: '수 정령', hanja: '水',
      c1: '#e3f1ff', c2: '#8fc1f5', c3: '#3f6ab8', glow: '#88b7ea',
      f1: '#d6ebff', f2: '#6ea6ee', f3: '#3f6ab8'
    }
  };

  var ORDER = ['wood', 'fire', 'earth', 'metal', 'water'];

  /* ---- head accessories (drawn behind the body so the base tucks in) ---- */
  function feature(el, id) {
    var f = 'url(#' + id + '-feat)';
    var rim = 'rgba(255,255,255,.62)';

    if (el === 'wood') {
      /* a little sprout: stem + two leaves */
      return '' +
        '<path d="M60 42 C58.6 33 58.6 26 60 17" stroke="#4e9b70" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M60 27 C50 28 41.5 22 38.5 12 C50 11 58 17 60 27 Z" fill="' + f + '" stroke="' + rim + '" stroke-width="1.1" stroke-linejoin="round"/>' +
        '<path d="M60 24 C70 24 78.5 18 82 8 C70 8 61 14 60 24 Z" fill="' + f + '" stroke="' + rim + '" stroke-width="1.1" stroke-linejoin="round"/>' +
        '<path d="M56.5 22.5 L45 15.5 M63.5 20.5 L76 12" stroke="#3f8a63" stroke-width="1.15" stroke-linecap="round" opacity=".65"/>' +
        '<circle cx="60" cy="16" r="2.2" fill="#fff" opacity=".7"/>';
    }
    if (el === 'fire') {
      /* three little flame horns + a warm inner spark */
      return '' +
        '<path d="M60 43 C51.5 34 54 21 60 8 C67 21 69.5 34 60 43 Z" fill="' + f + '" stroke="' + rim + '" stroke-width="1.1" stroke-linejoin="round"/>' +
        '<path d="M46 44 C41.5 38 42.5 29.5 47 21.5 C52.5 29 53.5 37 46 44 Z" fill="' + f + '" stroke="' + rim + '" stroke-width="1" opacity=".95"/>' +
        '<path d="M74 44 C78.5 38 77.5 29.5 73 21.5 C67.5 29 66.5 37 74 44 Z" fill="' + f + '" stroke="' + rim + '" stroke-width="1" opacity=".95"/>' +
        '<path d="M60 37 C56.8 32 58 25.5 60 20 C63 25.5 64 32 60 37 Z" fill="#fff6cf" opacity=".8"/>' +
        '<circle cx="45" cy="19" r="1.6" fill="#ffd98a" opacity=".85"/>' +
        '<circle cx="77" cy="15" r="1.3" fill="#ffd98a" opacity=".7"/>';
    }
    if (el === 'earth') {
      /* a tiny mountain crown with two pebbles */
      return '' +
        '<path d="M32 46 C36 38 40 30 47 25.5 C51 23 54 22 57 22 L60 15 L63 22 C66 22 69 23 73 25.5 C80 30 84 38 88 46 Z" fill="' + f + '" stroke="' + rim + '" stroke-width="1.1" stroke-linejoin="round"/>' +
        '<path d="M60 15 L63 22 C66 22 69 23 73 25.5 L69 27 L65 31 L60 26 L55 31 L51 27 L47 25.5 C51 23 54 22 57 22 Z" fill="#fff8e3" opacity=".62"/>' +
        '<path d="M60 28 C54.5 33 52.5 38 51.5 44 M60 28 C65.5 33 67.5 38 68.5 44" stroke="#a86d2f" stroke-width="1.2" stroke-linecap="round" opacity=".5"/>' +
        '<circle cx="37.5" cy="46.5" r="5.2" fill="' + f + '" stroke="' + rim + '" stroke-width="1"/>' +
        '<circle cx="82.5" cy="46.5" r="5.2" fill="' + f + '" stroke="' + rim + '" stroke-width="1"/>' +
        '<circle cx="35.8" cy="44.8" r="1.4" fill="#fff" opacity=".6"/>' +
        '<circle cx="80.8" cy="44.8" r="1.4" fill="#fff" opacity=".6"/>';
    }
    if (el === 'metal') {
      /* star-shaped sparkle ears + a little forehead star */
      return '' +
        '<path d="M32 27 L35.4 36.4 L44.8 39.8 L35.4 43.2 L32 52.6 L28.6 43.2 L19.2 39.8 L28.6 36.4 Z" fill="' + f + '" stroke="' + rim + '" stroke-width="1.15" stroke-linejoin="round"/>' +
        '<path d="M88 27 L91.4 36.4 L100.8 39.8 L91.4 43.2 L88 52.6 L84.6 43.2 L75.2 39.8 L84.6 36.4 Z" fill="' + f + '" stroke="' + rim + '" stroke-width="1.15" stroke-linejoin="round"/>' +
        '<path d="M60 23 L62.1 28.9 L68 31 L62.1 33.1 L60 39 L57.9 33.1 L52 31 L57.9 28.9 Z" fill="#f0d59e" stroke="rgba(255,255,255,.7)" stroke-width=".8" stroke-linejoin="round"/>' +
        '<circle cx="32" cy="36" r="1.5" fill="#fff" opacity=".8"/>' +
        '<circle cx="88" cy="36" r="1.5" fill="#fff" opacity=".8"/>';
    }
    /* water: a water-drop head cradling a tiny crescent moon */
    return '' +
      '<path d="M60 3 C60 3 43 22.5 43 35.5 C43 45.5 50.6 53 60 53 C69.4 53 77 45.5 77 35.5 C77 22.5 60 3 60 3 Z" fill="' + f + '" stroke="' + rim + '" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<path d="M64.6 24.5 A9.2 9.2 0 1 0 64.6 42.5 A7.2 7.2 0 1 1 64.6 24.5 Z" fill="#fff6cc"/>' +
      '<ellipse cx="51.5" cy="31" rx="2.1" ry="4" fill="#fff" opacity=".6" transform="rotate(22 51.5 31)"/>' +
      '<circle cx="90" cy="28" r="2" fill="#cfe6ff" opacity=".75"/>' +
      '<circle cx="98" cy="40" r="1.3" fill="#cfe6ff" opacity=".55"/>';
  }

  function svg(el) {
    var m = META[el] || META.water;
    var id = 'sp-' + (META[el] ? el : 'water');
    return '<svg class="spirit-svg" xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120" fill="none" aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<radialGradient id="' + id + '-halo" cx="50%" cy="50%" r="50%">' +
          '<stop offset="0%" stop-color="' + m.glow + '" stop-opacity=".58"/>' +
          '<stop offset="58%" stop-color="' + m.glow + '" stop-opacity=".16"/>' +
          '<stop offset="100%" stop-color="' + m.glow + '" stop-opacity="0"/>' +
        '</radialGradient>' +
        '<radialGradient id="' + id + '-body" cx="38%" cy="26%" r="82%">' +
          '<stop offset="0%" stop-color="' + m.c1 + '"/>' +
          '<stop offset="56%" stop-color="' + m.c2 + '"/>' +
          '<stop offset="100%" stop-color="' + m.c3 + '"/>' +
        '</radialGradient>' +
        '<linearGradient id="' + id + '-feat" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="' + m.f1 + '"/>' +
          '<stop offset="60%" stop-color="' + m.f2 + '"/>' +
          '<stop offset="100%" stop-color="' + m.f3 + '"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<circle cx="60" cy="63" r="57" fill="url(#' + id + '-halo)"/>' +
      '<ellipse cx="60" cy="103.5" rx="26" ry="4.4" fill="#050611" opacity=".42"/>' +
      feature(el, id) +
      /* body */
      '<path d="M60 38 C79.5 38 93 50 93 67 C93 85.5 79 99 60 99 C41 99 27 85.5 27 67 C27 50 40.5 38 60 38 Z" fill="url(#' + id + '-body)" stroke="rgba(255,255,255,.6)" stroke-width="1.4"/>' +
      /* glossy highlight */
      '<ellipse cx="48.5" cy="52" rx="12" ry="5.6" fill="#fff" opacity=".22" transform="rotate(-24 48.5 52)"/>' +
      /* cheeks */
      '<ellipse cx="39.5" cy="78.5" rx="5.3" ry="3.1" fill="#ff8fa3" opacity=".4"/>' +
      '<ellipse cx="80.5" cy="78.5" rx="5.3" ry="3.1" fill="#ff8fa3" opacity=".4"/>' +
      /* eyes with sparkle */
      '<circle cx="47.5" cy="70" r="4.7" fill="#241a3a"/>' +
      '<circle cx="72.5" cy="70" r="4.7" fill="#241a3a"/>' +
      '<circle cx="46" cy="68.4" r="1.75" fill="#fff"/>' +
      '<circle cx="71" cy="68.4" r="1.75" fill="#fff"/>' +
      '<circle cx="49.3" cy="72.1" r="0.95" fill="#fff" opacity=".85"/>' +
      '<circle cx="74.3" cy="72.1" r="0.95" fill="#fff" opacity=".85"/>' +
      /* smile */
      '<path d="M55.4 79.6 Q60 83.8 64.6 79.6" stroke="#3a2440" stroke-width="2" stroke-linecap="round"/>' +
      /* little sparkles */
      '<path d="M99 22 l2.3 5.5 5.5 2.3 -5.5 2.3 -2.3 5.5 -2.3 -5.5 -5.5 -2.3 5.5 -2.3z" fill="#f0d59e" opacity=".9"/>' +
      '<circle cx="17" cy="44" r="1.7" fill="#f0d59e" opacity=".7"/>' +
      '<circle cx="104" cy="84" r="1.3" fill="#f0d59e" opacity=".55"/>' +
      '</svg>';
  }

  function dataUri(el) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(el));
  }

  /* ---- v1.1 blob sprites (PNG, same-origin relative path) ---- */
  var SPRITE_DIR = 'assets/spirits/';

  function imgSrc(el) {
    return SPRITE_DIR + (META[el] ? el : 'water') + '.png';
  }

  function img(el) {
    return '<img class="spirit-img" src="' + imgSrc(el) + '" alt="" width="256" height="256" draggable="false" decoding="async">';
  }

  function name(el, lang) {
    var m = META[el] || META.water;
    return lang === 'ko' ? m.ko : m.en;
  }

  root.ElementSpirits = {
    img: img,
    imgSrc: imgSrc,
    svg: svg,
    dataUri: dataUri,
    name: name,
    elements: ORDER.slice(),
    meta: META
  };
})(typeof self !== 'undefined' ? self : this);
