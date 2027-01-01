/*!
 * SAJU. — app.js
 * UI, i18n (EN / KO), Saju result renderer, share-card canvas, tarot draw,
 * early-access modal, and local metrics. No dependencies, no network calls.
 */
(function () {
  'use strict';

  var cfg = window.SAJU_CONFIG;
  var E = window.SajuEngine;
  var TAROT = window.TarotData;
  var SPIRITS = window.ElementSpirits;
  var PET = window.PetSajuData;
  function spiritName(el) { return SPIRITS ? SPIRITS.name(el, state.lang) : elName(el); }
  function spiritImg(el) { return SPIRITS ? SPIRITS.img(el) : ''; }
  function spiritSvg(el) { return SPIRITS ? SPIRITS.svg(el) : ''; }

  /* ------------------------------------------------------------------ */
  /*  Tiny DOM helpers                                                     */
  /* ------------------------------------------------------------------ */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function store(key, val) { try { if (val === undefined) return localStorage.getItem(key); localStorage.setItem(key, typeof val === 'string' ? val : JSON.stringify(val)); } catch (e) { return null; } }
  function storeJson(key) { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; } }
  function prefersReducedMotion() { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

  /* ------------------------------------------------------------------ */
  /*  State                                                                */
  /* ------------------------------------------------------------------ */
  var state = {
    lang: store(cfg.langStorageKey) || 'en',
    saju: null,
    pet: null,
    mode: 'human',
    tarot: { picks: [], done: false },
    bonus: { unlocked: false, cardId: null, reversed: false },
    daily: { date: '', used: 0, shareUnlocked: false },
    modalOpen: false
  };
  if (state.lang !== 'ko' && state.lang !== 'en') state.lang = 'en';

  var MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  /* Tarot elements (air/fire/water/earth) → colour + five-element resonance */
  var TAROT_EL = {
    fire:  { en: 'Fire',  ko: '불',   color: '#f28c6f', five: 'fire' },
    water: { en: 'Water', ko: '물',   color: '#88b7ea', five: 'water' },
    earth: { en: 'Earth', ko: '흙',   color: '#e2b673', five: 'earth' },
    air:   { en: 'Air',   ko: '바람', color: '#ebe6f8', five: 'metal' }
  };
  function tarotEl(el) { return TAROT_EL[el] || TAROT_EL.air; }
  function tarotElName(el) { var m = tarotEl(el); return state.lang === 'ko' ? m.ko : m.en; }

  function L(obj) { if (!obj) return ''; return obj[state.lang] != null ? obj[state.lang] : obj.en; }
  function elName(el) { return state.lang === 'ko' ? E.ELEMENTS[el].ko : E.ELEMENTS[el].en; }
  function elFull(el) { return state.lang === 'ko' ? E.ELEMENTS[el].ko + ' ' + E.ELEMENTS[el].hanja : E.ELEMENTS[el].en; }
  function polLabel(p) { return p === 'yang' ? (state.lang === 'ko' ? '양(陽)' : 'Yang') : (state.lang === 'ko' ? '음(陰)' : 'Yin'); }
  function animalOf(branchIdx) { return state.lang === 'ko' ? E.BRANCHES[branchIdx].animalKo : E.BRANCHES[branchIdx].animal; }
  function stemRom(s) { return state.lang === 'ko' ? s.ko : s.rom; }
  function branchRom(b) { return state.lang === 'ko' ? b.ko : b.rom; }
  function fmtDate(inp, lang) {
    lang = lang || state.lang;
    if (lang === 'ko') return inp.year + '년 ' + inp.month + '월 ' + inp.day + '일';
    return inp.day + ' ' + MONTHS_EN[inp.month - 1] + ' ' + inp.year;
  }

  /* ------------------------------------------------------------------ */
  /*  i18n                                                                 */
  /* ------------------------------------------------------------------ */
  var I18N = {
    en: {
      'nav.how': 'How it works', 'nav.saju': 'Saju', 'nav.tarot': 'Tarot', 'nav.cta': 'Start reading',
      'hero.eyebrow': 'Korean Four Pillars · Tarot',
      'hero.h1': 'Your birth, written in <em>four pillars</em>.',
      'hero.sub': 'Korean Four Pillars of Destiny (Saju) + Tarot, instantly decoded. Enter your birth — get your element balance, core archetype and 2027 forecast in three seconds.',
      'hero.cta1': 'Decode my pillars', 'hero.cta2': 'Draw today’s tarot',
      'hero.meta1': 'Free core reading', 'hero.meta2': 'No sign-up', 'hero.meta3': 'EN · 한국어',
      'hero.charm1': '2027 · 丁未', 'hero.charm2': 'Year of the Fire Goat',
      'how.eyebrow': 'The method', 'how.title': 'Three steps to <em>your chart</em>.',
      'how.sub': 'Real Saju math — solar terms, sixty-day cycle, five-element balance — running entirely in your browser. Nothing to install, nothing to sign up for.',
      'how.s1t': 'Enter your birth', 'how.s1d': 'Date, time and gender. We use the solar calendar and Korea Standard Time. Don’t know your hour? We’ll read three pillars instead of four.',
      'how.s2t': 'Read your four pillars', 'how.s2d': 'Year, month, day and hour — each a pair of Heavenly Stem and Earthly Branch, with your Five Element balance and core archetype.',
      'how.s3t': 'Draw & share', 'how.s3d': 'A three-card tarot pull tied to your elements, then save a story-ready result card for Instagram, X or Threads.',
      'saju.eyebrow': 'Step 01 — Saju', 'saju.title': 'Enter your <em>birth details</em>.',
      'saju.sub': 'Solar (Gregorian) calendar · Asia/Seoul time. Your data never leaves this browser.',
      'form.year': 'Year', 'form.month': 'Month', 'form.day': 'Day', 'form.hour': 'Birth time',
      'form.phYear': 'Year', 'form.phMonth': 'Month', 'form.phDay': 'Day',
      'form.hourUnknownOpt': 'I don’t know my birth time (3 pillars)',
      'form.gender': 'Gender', 'form.genderNote': 'optional', 'form.female': 'Female', 'form.male': 'Male', 'form.none': 'Prefer not to say',
      'form.submit': 'Reveal my four pillars', 'form.privacy': 'No email, no sign-up. Calculated locally in your browser.',
      'form.errDate': 'Please choose your birth year, month and day.',
      'form.errFuture': 'That date is in the future — please check the year.',
      'form.errInvalid': 'That date doesn’t exist — please check the day.',
      'result.eyebrow': 'Your four pillars', 'result.dayMaster': 'Day Master',
      'result.unknownHour': 'Hour unknown', 'result.unknownHourShort': '3-pillar reading',
      'result.pYear': 'Year', 'result.pMonth': 'Month', 'result.pDay': 'Day', 'result.pHour': 'Hour',
      'result.balanceEyebrow': 'Five elements', 'result.balanceTitle': 'Five Element Balance',
      'result.balanceSub': 'Counting your eight characters — six if the hour is unknown.',
      'result.archetypeEyebrow': 'Core archetype', 'result.inLove': 'In love', 'result.atWork': 'At work',
      'result.fcEyebrow': '2027 forecast teaser', 'result.fcTitle': 'Year of the Fire Goat', 'result.fcHanja': '丁未',
      'result.fcWord': 'Your word for 2027', 'result.fcCareer': 'Career', 'result.fcLove': 'Love', 'result.fcWealth': 'Wealth', 'result.fcLucky': 'Lucky',
      'result.luckyColor': 'Lucky color', 'result.luckyDir': 'Lucky direction', 'result.luckyEl': 'Key element',
      'result.godsLabel': '2027 energy for your Day Master',
      'result.shareBtn': 'Save share card (PNG)', 'result.shareBusy': 'Drawing your card…', 'result.shareDone': 'Share card saved — post it and tag #SAJU.',
      'result.tarotCta': 'Draw today’s tarot', 'result.bornPrefix': 'Born',
      'result.str.weak': 'Gentle chart', 'result.str.balanced': 'Balanced chart', 'result.str.strong': 'Strong chart',
      'result.bal.weak_support': 'Bring in {el} to steady your Day Master (support {ratio}%).',
      'result.bal.strong_release': 'Your Day Master is strong (support {ratio}%). Release the extra energy through {el}.',
      'result.bal.fill_gap': 'Your chart sits near balance — {el} is the element it quietly asks for.',
      'result.lead': '{dom} leads at {pct}%{second}.',
      'result.leadSolo': '{dom} dominates your chart at {pct}%.',
      'result.second': ', followed by {el} ({pct}%)',
      'result.gap': ' {list} is completely absent — a quiet gap to fill.',
      'result.nogap': 'All five elements are present — a rare, balanced chart.',
      'result.relCombine': '六合', 'result.relClash': '冲', 'result.relPunish': '刑', 'result.relTrine': '三合', 'result.relHalf': '半合', 'result.relStem': '天干合',
      'result.spiritSub': 'Guardian of your Day Master',
      'result.gapSpirit.missing': '— missing from your chart. Let this little guardian fill the gap.',
      'result.gapSpirit.weak': '— the element your chart quietly asks for. Keep this little guardian close in 2027.',
      'premium.eyebrow': 'Full report', 'premium.title': 'The rest of your chart, unlocked.',
      'premium.sub': 'Everything the free reading keeps in the shadows — written for your exact Day Master and 2027 丁未.',
      'premium.c1t': 'Full 2027 Wealth & Career Deep Report', 'premium.c1d': 'Quarter-by-quarter windows, your wealth element, and the three decisions that matter in 2027.',
      'premium.c2t': 'Love Compatibility', 'premium.c2d': 'How your Day Master pairs with all ten types — and who you’re here to learn from.',
      'premium.c3t': '12-Month Timeline', 'premium.c3d': 'Every month of 2027 mapped to your pillars: launch, rest, negotiate, commit.',
      'premium.locked': 'Premium', 'premium.fine': 'One-time · No subscription · Early-access preview',
      'premium.note': 'Payment isn’t live yet — early users join the waitlist.',
      'premium.unlock': 'Unlock Full Report — $2.99',
      'premium.prev1a': 'Q1 · A quiet raise arrives in March — ask for it in writing, not in a meeting.', 'premium.prev1b': 'Q2 · May brings a rival offer. Compare the equity, not the salary.', 'premium.prev1c': 'Q3 · September is your negotiation month. Name the number first.',
      'premium.prev2a': 'Your {glyph} Day Master pairs most naturally with the 己 and 丙 types…', 'premium.prev2b': 'The 午未 bond hints at a relationship that starts in early summer…', 'premium.prev2c': 'Watch for a 子-type partner who sharpens your steadiness…',
      'premium.prev3a': 'Jan · Rest. Protect the energy you’ll spend later.', 'premium.prev3b': 'Apr · Launch. Your ideas are unusually loud this year.', 'premium.prev3c': 'Aug · Negotiate. The terms tilt in your favor.',
      'tarot.eyebrow': 'Step 02 — Tarot', 'tarot.title': 'Draw <em>three cards</em>.',
      'tarot.sub': 'Past · Present · Next. Tap three face-down cards, then watch them turn.',
      'tarot.past': 'Past', 'tarot.present': 'Present', 'tarot.next': 'Next',
      'tarot.pickDefault': 'Pick 3 cards from the deck', 'tarot.pickN': '{n} more to pick — or reshuffle if the deck feels wrong.',
      'tarot.tapHint': 'Tap a card below', 'tarot.again': 'Shuffle & draw again', 'tarot.upright': 'Upright', 'tarot.reversed': 'Reversed',
      'tarot.whisperEyebrow': 'Element whisper', 'tarot.readEyebrow': 'Your reading', 'tarot.deckAria': 'Face-down tarot card {n}',
      'tarot.thread': 'Today’s thread: {a} → {b} → {c}. Let {next} be your compass.',
      'tarot.threadEmpty': 'Create your Saju above to tie this reading to your five elements.',
      'tarot.w.same': 'Your chart is asking for {need} — and {cardName} carries {card} right back to you. Today the deck agrees with your pillars.',
      'tarot.w.feeds': '{cardName} carries {card} energy, which feeds the {need} your chart is asking for. A supportive day — say yes to the small opening.',
      'tarot.w.draws': 'Your chart’s {need} is what {cardName} draws from. You already hold what today’s card is asking for.',
      'tarot.w.pressure': '{cardName}’s {card} presses on the {need} your chart wants. A friction that sharpens — don’t take the shortcut.',
      'tarot.w.shapes': 'Your {need} energy is shaping {cardName}’s {card}. You’re the one steering today — act, don’t wait.',
      'bonus.label': 'Secret 2027 Signal',
      'bonus.lockedCopy': 'Share your chart to unlock 1 bonus card',
      'bonus.lockedSub': 'A hidden 4th card from the Major Arcana — a secret signal for your 2027.',
      'bonus.share': 'Share & Unlock',
      'bonus.save': 'Save Share Card',
      'bonus.hint': 'Share the link or save your result card — either one unseals it.',
      'bonus.needChart': 'Create your chart above first — then share it to unlock.',
      'bonus.toastNeedChart': 'Create your chart above first to share it.',
      'bonus.readyCopy': 'Bonus card unsealed ✦',
      'bonus.readySub': 'Pick your three cards above — your bonus card turns right after.',
      'bonus.tagLocked': 'Locked',
      'bonus.tagReady': 'Unsealed',
      'bonus.revealEyebrow': 'Bonus card · unlocked',
      'bonus.close': 'Let your {spirit} carry this {card} energy into 2027.',
      'bonus.cardAria': 'Secret 2027 Signal card',
      'bonus.sealedAria': 'Locked bonus card',
      'share.text': 'My SAJU. reading ✦ {arch} · {stem} {rom} Day Master · {spirit}\n2027 keyword: “{word}”\nDecode yours → {url}',
      'share.textTarot': 'My tarot on SAJU. ✦ {cards}\nDraw yours → {url}',
      'modal.badge': 'Early access', 'modal.title': 'Full reports are almost here.',
      'modal.body': 'Payment isn’t live yet. Leave your email and we’ll send your invite the moment the $2.99 full report opens — waitlist members get 50% off at launch.',
      'modal.ph': 'you@email.com', 'modal.submit': 'Join the waitlist', 'modal.skip': 'Maybe later', 'modal.sending': 'Joining…',
      'modal.successTitle': 'You’re on the list.', 'modal.successBody': 'We’ll write to you the moment it’s live.',
      'modal.successLocal': 'You’re on the list — saved on this device for now (waitlist sync isn’t connected yet).',
      'modal.errEmail': 'Please enter a valid email address.', 'modal.errSend': 'Couldn’t reach the waitlist. Try again in a moment.',
      'footer.tagline': 'Korean Four Pillars of Destiny + Tarot, instantly decoded.',
      'footer.disclaimer': 'For reflection and entertainment only — not medical, legal or financial advice.',
      'footer.metrics': 'Local metrics', 'footer.version': 'v1.3 · 7-day experiment',
      'metrics.title': 'Local metrics — this browser', 'metrics.sub': 'Everything in this drawer is stored in localStorage only. Anonymous, cookie-less pageviews and events go to the public visitor dashboard.',
      'metrics.extLink': 'All visitors — public dashboard ↗',
      'metrics.reset': 'Reset counters', 'metrics.close': 'Close', 'metrics.visits': 'Page views', 'metrics.gen': 'Saju generated', 'metrics.tarot': 'Tarot readings',
      'metrics.share': 'Share cards saved', 'metrics.paywall': 'Paywall seen', 'metrics.unlock': 'Unlock clicks', 'metrics.waitlist': 'Waitlist sign-ups',
      'metrics.bonus': 'Bonus cards unlocked',
      'metrics.shareUnlock': 'Extra readings unlocked (share)', 'metrics.limitHit': 'Daily limit hits',
      'metrics.rateUnlock': 'Unlock click rate', 'metrics.rateWaitlist': 'Waitlist rate',
      'toast.metricsReset': 'Local metrics cleared.',
      'toast.copied': 'Copied.', 'toast.restored': 'Welcome back — your last reading is still here.',
      'toast.bonusUnlocked': 'Copied! Bonus card unlocked ✦',
      'toast.bonusShared': 'Shared! Bonus card unlocked ✦',
      'toast.copyFail': 'Could not copy — please copy the address bar link instead.',
      'toast.shareFail': 'Could not create the share card — please try again.',
      'quota.count': '{used}/{max} used',
      'quota.freeSub': '1 free reading ready today ✦',
      'quota.shareSub': 'Share to unlock 1 more reading today',
      'quota.shareBtn': 'Share & unlock',
      'quota.extraSub': '1 extra unlocked — your 2nd reading is ready ✦',
      'quota.doneSub': '2/2 done for today · resets after midnight',
      'quota.unlockBtn': 'Unlock unlimited — $2.99',
      'quota.toastShareReading': 'Shared ✦ 1 more reading unlocked today',
      'quota.toastShareBoth': 'Shared ✦ 1 more reading unlocked + bonus card unsealed',
      'quota.limitShareTitle': 'Today’s free reading is used',
      'quota.limitShareBody': 'Share your result to unlock 1 more reading today — or come back after midnight for a fresh free reading.',
      'quota.limitShareBtn': 'Share & unlock 1 more',
      'quota.limitDoneTitle': '2/2 done for today ✦',
      'quota.limitDoneBody': 'You’ve used both readings for today. Fresh free readings reset after midnight — or unlock unlimited readings and the full report now.',
      'quota.limitDoneBtn': 'Unlock unlimited — $2.99',
      'quota.limitLater': 'Maybe later',
      'quota.shareNeedChart': 'Make your chart above first — then share it to unlock.',

      /* ---------- v1.3 · Pet Saju 🐾 ---------- */
      'nav.pet': 'Pet 🐾', 'hero.cta3': 'Pet Saju',
      'mode.human': 'Human', 'mode.humanSub': 'Four pillars for you',
      'mode.pet': 'Pet 🐾', 'mode.petSub': 'Dog & cat saju',
      'saju.petEyebrow': 'Step 01 — Pet Saju',
      'saju.petTitle': 'Enter your <em>pet’s birthday</em>.',
      'saju.petSub': 'Dogs and cats are born under the same solar terms as we are. Give us their birthday — we’ll read their own four pillars, element balance and 2027 forecast in three seconds.',
      'pet.form.species': 'Who are we reading?', 'pet.form.dog': 'Dog', 'pet.form.cat': 'Cat',
      'pet.form.name': 'Name', 'pet.form.optional': 'optional', 'pet.form.namePh': 'e.g. Mochi',
      'pet.form.hour': 'Birth time',
      'pet.form.hourUnknownOpt': 'I don’t know their birth time (3 pillars)',
      'pet.form.tip': 'Most pet parents don’t know the exact hour — leave it as “unknown” and we’ll read three pillars instead of four. Still works beautifully.',
      'pet.form.submit': 'Reveal my pet’s chart',
      'pet.form.privacy': 'No email, no sign-up. Calculated locally in your browser — for fun and reflection, not veterinary advice.',
      'pet.form.errDate': 'Please choose your pet’s birth year, month and day.',
      'pet.form.errFuture': 'That date is in the future — please check the year.',
      'pet.form.errInvalid': 'That date doesn’t exist — please check the day.',
      'pet.result.eyebrow': 'Pet Saju · their four pillars',
      'pet.result.dominantEyebrow': 'Strongest element · guardian flame',
      'pet.result.dominantPct': '{el} is {pct}% of their chart',
      'pet.result.stemLabel': 'Birth-day stem · Day Master',
      'pet.result.fcEyebrow': '2027 pet forecast',
      'pet.result.luckyColor': 'Lucky toy color', 'pet.result.luckySpot': 'Lucky spot', 'pet.result.luckyMood': '2027 mood',
      'pet.result.careEyebrow': 'Caretaker notes', 'pet.result.careTitle': '2027 care notes for {name}',
      'pet.result.shareBtn': 'Save pet share card (PNG)', 'pet.result.shareDone': 'Pet share card saved — post it with #PetSaju.',
      'pet.result.disclaimer': 'For fun and reflection only — not veterinary or medical advice.',
      'pet.result.chipStrong': 'Strongest · {el}',
      'pet.result.ask': 'A spoonful of {el} energy — {color} toys and a walk toward the {dir} — helps them feel their best.',
      'pet.premium.eyebrow': 'Full pet report', 'pet.premium.title': 'The rest of their little chart, unlocked.',
      'pet.premium.sub': 'Everything the free reading keeps in the shadows — written for your pet’s exact chart and the 2027 丁未 year.',
      'pet.premium.c1t': 'Full 2027 Pet Year Report', 'pet.premium.c1d': 'Month-by-month mood, energy windows and the three weeks that matter most.',
      'pet.premium.prev1a': 'Jan · A quiet month — protect long naps and early nights.', 'pet.premium.prev1b': 'May · New territory opens — a new park, perch or puzzle.', 'pet.premium.prev1c': 'Sep · The bond deepens — the best month for training games.',
      'pet.premium.c2t': 'You & Your Pet — Bond Reading', 'pet.premium.c2d': 'How your elements and your pet’s chart steady each other, day to day.',
      'pet.premium.prev2a': 'Your quiet mornings balance their bright afternoons…', 'pet.premium.prev2b': 'Shared routines build a bond they can feel…', 'pet.premium.prev2c': 'Watch for a lucky colour that suits you both…',
      'pet.premium.c3t': '12-Month Care Timeline', 'pet.premium.c3d': 'Every month of 2027 mapped to their chart: walk, play, rest, treat.',
      'pet.premium.prev3a': 'Jan · Rest. Keep the routine steady.', 'pet.premium.prev3b': 'Apr · Play. A hidden talent shows up.', 'pet.premium.prev3c': 'Aug · Treat. The highlight of their year.',
      'pet.premium.unlock': 'Unlock Full Pet Report — $2.99',
      'share.pet': 'My {species} {name}’s Pet Saju ✦ {persona} · Day Pillar {hanja} ({stem}) · {spirit} guardian\n2027: “{fortune}”\nRead your pet’s chart → {url}',
      'title.pet': 'Pet Saju — SAJU. · Korean saju for dogs & cats',
      'desc.pet': 'Pet Saju for dogs and cats — their four pillars, five-element balance, guardian flame blob, 2027 forecast and caretaker notes. Free, no sign-up.',
      'desc.human': 'Korean Four Pillars of Destiny (Saju) and a three-card tarot reading, decoded instantly. Free five-element balance, day-master archetype, 2027 forecast and a bonus tarot card.',
      'metrics.petGen': 'Pet Saju generated',
      'pet.card.spiritLine': '{spirit} · {pct}% of their chart',
      'pet.card.dayPillar': 'DAY PILLAR · 일주',
      'pet.card.disclaimer': 'For fun & reflection — not veterinary advice'
    },
    ko: {
      'nav.how': '이용 방법', 'nav.saju': '사주', 'nav.tarot': '타로', 'nav.cta': '사주 보기',
      'hero.eyebrow': '한국 사주 · 타로',
      'hero.h1': '당신의 생일을,<br><em>네 기둥</em>으로<br>읽습니다.',
      'hero.sub': '한국 사주팔자와 타로를 단 몇 초 만에 해독합니다. 생년월일만 넣으면 오행 밸런스, 핵심 아키타입, 2027년 운세까지 한 번에.',
      'hero.cta1': '내 사주 열기', 'hero.cta2': '오늘의 타로 뽑기',
      'hero.meta1': '핵심 리딩 무료', 'hero.meta2': '가입 없음', 'hero.meta3': 'EN · 한국어',
      'hero.charm1': '2027 · 丁未', 'hero.charm2': '붉은 양의 해',
      'how.eyebrow': '방식', 'how.title': '세 단계면 <em>충분합니다</em>.',
      'how.sub': '절기·60갑자·오행 밸런스까지, 진짜 사주 계산을 브라우저 안에서 그대로 실행합니다. 설치도 가입도 없습니다.',
      'how.s1t': '생년월일 입력', 'how.s1d': '양력 날짜, 태어난 시각, 성별. 한국 표준시 기준입니다. 시각을 모르면 시주를 빼고 세 기둥만 읽습니다.',
      'how.s2t': '네 기둥 읽기', 'how.s2d': '년주·월주·일주·시주 — 천간과 지지의 짝, 오행 밸런스, 그리고 당신의 핵심 아키타입까지.',
      'how.s3t': '뽑고 공유하기', 'how.s3d': '오행과 이어지는 타로 3장을 뽑고, 인스타 스토리·X·스레드에 바로 올릴 수 있는 결과 카드를 저장하세요.',
      'saju.eyebrow': 'STEP 01 — 사주', 'saju.title': '<em>생년월일</em>을 입력하세요.',
      'saju.sub': '양력 기준 · 한국 표준시. 입력한 정보는 브라우저 밖으로 나가지 않습니다.',
      'form.year': '년', 'form.month': '월', 'form.day': '일', 'form.hour': '태어난 시각',
      'form.phYear': '년도', 'form.phMonth': '월', 'form.phDay': '일',
      'form.hourUnknownOpt': '태어난 시각을 몰라요 (세 기둥으로 보기)',
      'form.gender': '성별', 'form.genderNote': '선택', 'form.female': '여성', 'form.male': '남성', 'form.none': '밝히지 않음',
      'form.submit': '내 사주 확인하기', 'form.privacy': '이메일도, 가입도 필요 없습니다. 브라우저에서 바로 계산됩니다.',
      'form.errDate': '생년월일(년·월·일)을 모두 선택해 주세요.',
      'form.errFuture': '미래 날짜입니다. 연도를 확인해 주세요.',
      'form.errInvalid': '존재하지 않는 날짜입니다. 일자를 확인해 주세요.',
      'result.eyebrow': '당신의 사주', 'result.dayMaster': '일간',
      'result.unknownHour': '시각 모름', 'result.unknownHourShort': '세 기둥 리딩',
      'result.pYear': '년주', 'result.pMonth': '월주', 'result.pDay': '일주', 'result.pHour': '시주',
      'result.balanceEyebrow': '오행', 'result.balanceTitle': '오행 밸런스',
      'result.balanceSub': '여덟 글자(시각을 모르면 여섯 글자)를 셉니다.',
      'result.archetypeEyebrow': '핵심 아키타입', 'result.inLove': '연애에서', 'result.atWork': '일에 있어서',
      'result.fcEyebrow': '2027 신년 운세', 'result.fcTitle': '붉은 양의 해', 'result.fcHanja': '丁未',
      'result.fcWord': '2027년의 키워드', 'result.fcCareer': '커리어', 'result.fcLove': '연애', 'result.fcWealth': '재물', 'result.fcLucky': '행운',
      'result.luckyColor': '행운의 색', 'result.luckyDir': '행운의 방향', 'result.luckyEl': '보완 요소',
      'result.godsLabel': '일간에 들어오는 2027년 기운',
      'result.shareBtn': '공유 카드 저장 (PNG)', 'result.shareBusy': '카드를 그리는 중…', 'result.shareDone': '공유 카드를 저장했어요. 올리고 #SAJU 태그를 달아보세요.',
      'result.tarotCta': '오늘의 타로 보기', 'result.bornPrefix': '출생',
      'result.str.weak': '유연한 사주', 'result.str.balanced': '균형 사주', 'result.str.strong': '강한 사주',
      'result.bal.weak_support': '일간의 힘이 단단하지 않아요(지지 {ratio}%). {el} 기운으로 중심을 잡아 주면 좋습니다.',
      'result.bal.strong_release': '일간의 기운이 강합니다(지지 {ratio}%). {el} 기운으로 남는 에너지를 풀어내세요.',
      'result.bal.fill_gap': '사주가 균형에 가깝습니다. 조용히 부족한 것은 {el} 기운입니다.',
      'result.lead': '{dom} 기운이 {pct}%로 가장 강하고{second}.',
      'result.leadSolo': '{dom} 기운이 {pct}%로 사주를 가득 채우고 있습니다.',
      'result.second': ', {el}({pct}%)가 뒤를 받칩니다',
      'result.gap': ' {list} 기운은 아예 없습니다. 조용히 채워 볼 빈칸입니다.',
      'result.nogap': ' 오행이 모두 있어 드문 균형형입니다.',
      'result.relCombine': '육합', 'result.relClash': '충', 'result.relPunish': '형', 'result.relTrine': '삼합', 'result.relHalf': '반합', 'result.relStem': '천간합',
      'result.spiritSub': '일간의 수호 정령',
      'result.gapSpirit.missing': '— 사주에 없는 오행입니다. 이 정령으로 빈자리를 채워보세요.',
      'result.gapSpirit.weak': '— 조용히 필요한 오행입니다. 2027년에는 이 정령을 곁에 두세요.',
      'premium.eyebrow': '전체 리포트', 'premium.title': '사주판의 나머지를 열어보세요.',
      'premium.sub': '무료 리딩이 가려 놓은 나머지 — 당신의 일간과 2027 정미(丁未)에 맞춰 쓴 심층 리포트.',
      'premium.c1t': '2027 재물·커리어 심층 리포트', 'premium.c1d': '분기별 기회 창, 재물 오행, 2027년에 진짜 중요한 세 가지 결정.',
      'premium.c2t': '연애 궁합', 'premium.c2d': '열 가지 일간과의 궁합 — 그리고 당신이 배우러 온 사람.',
      'premium.c3t': '12개월 타임라인', 'premium.c3d': '2027년의 모든 달을 사주에 맞춰: 시작, 휴식, 협상, 확정.',
      'premium.locked': '프리미엄', 'premium.fine': '1회 결제 · 구독 없음 · 얼리 액세스 미리보기',
      'premium.note': '결제는 아직 열리지 않았습니다 — 얼리 액세스 대기 명단에 오르세요.',
      'premium.unlock': '전체 리포트 열기 — $2.99',
      'premium.prev1a': '1분기 · 3월에 조용한 연봉 인상이 찾아옵니다. 회의가 아니라 문서로 요청하세요.', 'premium.prev1b': '2분기 · 5월에는 경쟁 제안이 옵니다. 연봉보다 지분을 비교하세요.', 'premium.prev1c': '3분기 · 9월이 협상의 달입니다. 숫자를 먼저 말하세요.',
      'premium.prev2a': '{glyph} 일간은 己·丙 일간과 가장 자연스럽게 맞물립니다…', 'premium.prev2b': '오미(午未)의 합은 초여름에 시작되는 인연을 암시합니다…', 'premium.prev2c': '당신의 단단함을 날카롭게 해 줄 子 일간을 눈여겨보세요…',
      'premium.prev3a': '1월 · 쉼. 나중에 쓸 기운을 지키세요.', 'premium.prev3b': '4월 · 시작. 올해는 당신의 아이디어가 유난히 큰 소리를 냅니다.', 'premium.prev3c': '8월 · 협상. 조건이 당신 쪽으로 기웁니다.',
      'tarot.eyebrow': 'STEP 02 — 타로', 'tarot.title': '<em>카드 세 장</em>을 뽑아보세요.',
      'tarot.sub': '과거 · 현재 · 다음. 뒤집힌 카드 세 장을 고르면 차례로 뒤집힙니다.',
      'tarot.past': '과거', 'tarot.present': '현재', 'tarot.next': '다음',
      'tarot.pickDefault': '덱에서 카드 3장을 고르세요', 'tarot.pickN': '{n}장 남았습니다 — 마음에 걸리면 다시 섞어도 좋아요.',
      'tarot.tapHint': '아래 카드를 탭하세요', 'tarot.again': '다시 섞고 뽑기', 'tarot.upright': '정방향', 'tarot.reversed': '역방향',
      'tarot.whisperEyebrow': '오행 한 줄', 'tarot.readEyebrow': '오늘의 리딩', 'tarot.deckAria': '뒤집힌 타로 카드 {n}',
      'tarot.thread': '오늘의 실: {a} → {b} → {c}. {next}을(를) 나침반 삼으세요.',
      'tarot.threadEmpty': '위에서 사주를 만들면 오늘의 카드를 오행과 연결해 드립니다.',
      'tarot.w.same': '사주가 원하는 {need} 기운을 {cardName}가 {card}로 그대로 비춰 줍니다. 오늘 덱은 당신의 사주와 같은 방향을 가리킵니다.',
      'tarot.w.feeds': '{cardName}의 {card} 기운이 사주가 찾는 {need}를 북돋웁니다. 작은 기회에 ‘예’라고 답하기 좋은 날입니다.',
      'tarot.w.draws': '사주의 {need} 기운이 {cardName}가 끌어다 쓰는 힘입니다. 오늘 카드가 묻는 것을 이미 가지고 있습니다.',
      'tarot.w.pressure': '{cardName}의 {card} 기운이 사주가 원하는 {need}를 누릅니다. 날카로워지는 마찰 — 지름길은 피하세요.',
      'tarot.w.shapes': '사주의 {need} 기운이 {cardName}의 {card}를 다스립니다. 오늘은 당신이 방향을 쥐고 있습니다. 기다리지 말고 움직이세요.',
      'bonus.label': '2027 숨은 시그널',
      'bonus.lockedCopy': '결과를 공유하면 1장 더 뽑을 수 있어요',
      'bonus.lockedSub': '메이저 아르카나 22장 중 숨겨진 4번째 카드 — 2027년의 비밀 시그널.',
      'bonus.share': '공유하고 해금하기',
      'bonus.save': '공유 카드 저장',
      'bonus.hint': '링크를 공유하거나 결과 카드를 저장하면 봉인이 풀립니다.',
      'bonus.needChart': '먼저 위에서 사주를 만든 뒤 공유하면 열립니다.',
      'bonus.toastNeedChart': '먼저 위에서 사주를 만들어 주세요.',
      'bonus.readyCopy': '보너스 카드 봉인이 풀렸어요 ✦',
      'bonus.readySub': '위에서 카드 세 장을 고르면 바로 보너스 카드가 열립니다.',
      'bonus.tagLocked': '잠김',
      'bonus.tagReady': '해금됨',
      'bonus.revealEyebrow': '보너스 카드 · 해금됨',
      'bonus.close': '{spirit}과 함께 이 {card} 기운을 2027년으로 가져가세요.',
      'bonus.cardAria': '2027 숨은 시그널 카드',
      'bonus.sealedAria': '잠긴 보너스 카드',
      'share.text': '내 사주 SAJU. ✦ {arch} · 일간 {stem}({h}) · {spirit}\n2027 키워드: “{word}”\n나도 해보기 → {url}',
      'share.textTarot': 'SAJU.에서 뽑은 오늘의 타로 ✦ {cards}\n나도 뽑아보기 → {url}',
      'modal.badge': '얼리 액세스', 'modal.title': '전체 리포트가 곧 열립니다.',
      'modal.body': '결제는 아직 준비 중입니다. 이메일을 남겨주시면 $2.99 전체 리포트가 열리는 순간 초대해 드릴게요. 대기 명단 참여자는 오픈 시 50% 할인됩니다.',
      'modal.ph': 'you@email.com', 'modal.submit': '대기 명단 참여하기', 'modal.skip': '나중에', 'modal.sending': '등록 중…',
      'modal.successTitle': '명단에 올랐습니다.', 'modal.successBody': '리포트가 열리는 순간 이메일로 알려드릴게요.',
      'modal.successLocal': '명단에 올랐습니다 — 지금은 이 기기에만 저장됩니다(웨이트리스트 연동 전).',
      'modal.errEmail': '올바른 이메일 주소를 입력해 주세요.', 'modal.errSend': '웨이트리스트에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.',
      'footer.tagline': '한국 사주팔자와 타로를 단 몇 초 만에 해독합니다.',
      'footer.disclaimer': '재미와 성찰을 위한 콘텐츠이며 의학·법률·재무 자문이 아닙니다.',
      'footer.metrics': '로컬 지표', 'footer.version': 'v1.3 · 7일 실험',
      'metrics.title': '로컬 지표 — 이 브라우저', 'metrics.sub': '이 창의 수치는 이 브라우저의 localStorage에만 저장됩니다. 익명·쿠키 없는 방문 수와 이벤트는 공개 방문 통계 대시보드에 집계됩니다.',
      'metrics.extLink': '전체 방문자 — 공개 대시보드 ↗',
      'metrics.reset': '카운터 초기화', 'metrics.close': '닫기', 'metrics.visits': '페이지 방문', 'metrics.gen': '사주 생성', 'metrics.tarot': '타로 리딩',
      'metrics.share': '공유 카드 저장', 'metrics.paywall': '페이월 노출', 'metrics.unlock': '언락 클릭', 'metrics.waitlist': '웨이트리스트 등록',
      'metrics.bonus': '보너스 카드 해금',
      'metrics.shareUnlock': '공유 해금(추가 1회)', 'metrics.limitHit': '일일 한도 도달',
      'metrics.rateUnlock': '언락 클릭률', 'metrics.rateWaitlist': '웨이트리스트 전환율',
      'toast.metricsReset': '로컬 지표를 초기화했습니다.',
      'toast.copied': '복사했습니다.', 'toast.restored': '다시 오셨네요 — 지난 리딩이 그대로 남아 있습니다.',
      'toast.bonusUnlocked': '복사했어요! 보너스 카드 해금 ✦',
      'toast.bonusShared': '공유 완료! 보너스 카드 해금 ✦',
      'toast.copyFail': '복사에 실패했어요. 주소창 링크를 복사해 주세요.',
      'toast.shareFail': '공유 카드를 만들지 못했어요. 다시 시도해 주세요.',
      'quota.count': '{used}/{max} 사용',
      'quota.freeSub': '오늘 무료 사주 1회 준비됨 ✦',
      'quota.shareSub': '결과를 공유하면 오늘 1회 더 볼 수 있어요',
      'quota.shareBtn': '공유하고 1회 더 받기',
      'quota.extraSub': '1회 추가 해금 — 두 번째 사주를 볼 수 있어요 ✦',
      'quota.doneSub': '오늘 2/2 완료 · 자정에 다시 열려요',
      'quota.unlockBtn': '무제한 열기 — $2.99',
      'quota.toastShareReading': '공유 완료 ✦ 오늘 1회 더 볼 수 있어요',
      'quota.toastShareBoth': '공유 완료 ✦ 오늘 1회 더 볼 수 있어요 + 보너스 카드 해금',
      'quota.limitShareTitle': '오늘의 무료 사주를 다 봤어요',
      'quota.limitShareBody': '결과를 공유하면 오늘 1회 더 사주를 볼 수 있어요. 아니면 자정이 지나면 다시 무료로 볼 수 있어요.',
      'quota.limitShareBtn': '공유하고 1회 더 보기',
      'quota.limitDoneTitle': '오늘 2/2 모두 봤어요 ✦',
      'quota.limitDoneBody': '오늘 볼 수 있는 두 번을 모두 썼어요. 자정이 지나면 무료 횟수가 다시 열려요 — 아니면 지금 무제한 사주와 전체 리포트를 열 수 있어요.',
      'quota.limitDoneBtn': '무제한으로 열기 — $2.99',
      'quota.limitLater': '나중에',
      'quota.shareNeedChart': '먼저 위에서 사주를 만든 뒤 공유해 주세요.',

      /* ---------- v1.3 · 댕냥이 사주 🐾 ---------- */
      'nav.pet': '댕냥이 🐾', 'hero.cta3': '댕냥이 사주',
      'mode.human': '사람', 'mode.humanSub': '내 사주 네 기둥',
      'mode.pet': '댕냥이 🐾', 'mode.petSub': '강아지·고양이 사주',
      'saju.petEyebrow': 'STEP 01 — 댕냥이 사주',
      'saju.petTitle': '우리 아이 <em>생일</em>을 넣어 보세요.',
      'saju.petSub': '강아지와 고양이도 사람과 똑같은 절기력 위에서 태어납니다. 생일만 넣으면 아이만의 네 기둥, 오행 밸런스, 2027년 운세를 3초 만에 읽어 드려요.',
      'pet.form.species': '누구의 사주를 볼까요?', 'pet.form.dog': '강아지', 'pet.form.cat': '고양이',
      'pet.form.name': '이름', 'pet.form.optional': '선택', 'pet.form.namePh': '예: 모찌',
      'pet.form.hour': '태어난 시각',
      'pet.form.hourUnknownOpt': '아이의 태어난 시각을 몰라요 (세 기둥으로 보기)',
      'pet.form.tip': '대부분 태어난 시각을 모르니 그대로 ‘시각 모름’으로 두면 세 기둥으로 읽습니다. 그래도 충분히 잘 맞아요.',
      'pet.form.submit': '우리 아이 사주 보기',
      'pet.form.privacy': '이메일도, 가입도 필요 없습니다. 브라우저에서 바로 계산하며 재미·성찰용 콘텐츠일 뿐 수의학적 조언이 아닙니다.',
      'pet.form.errDate': '아이의 생년월일(년·월·일)을 모두 선택해 주세요.',
      'pet.form.errFuture': '미래 날짜입니다. 연도를 확인해 주세요.',
      'pet.form.errInvalid': '존재하지 않는 날짜입니다. 일자를 확인해 주세요.',
      'pet.result.eyebrow': '댕냥이 사주 · 아이의 네 기둥',
      'pet.result.dominantEyebrow': '가장 강한 기운 · 수호 불꽃 블롭',
      'pet.result.dominantPct': '{el} 기운 {pct}%',
      'pet.result.stemLabel': '태어난 날의 천간 · 일간',
      'pet.result.fcEyebrow': '2027 댕냥이 운세',
      'pet.result.luckyColor': '행운의 장난감 색', 'pet.result.luckySpot': '행운의 자리', 'pet.result.luckyMood': '2027 무드',
      'pet.result.careEyebrow': '집사 케어 노트', 'pet.result.careTitle': '{name}의 2027 케어 노트',
      'pet.result.shareBtn': '댕냥이 공유 카드 저장 (PNG)', 'pet.result.shareDone': '댕냥이 공유 카드를 저장했어요. #PetSaju를 달아 올려보세요.',
      'pet.result.disclaimer': '재미와 성찰을 위한 콘텐츠이며 수의학적·의학적 진단이나 조언이 아닙니다.',
      'pet.result.chipStrong': '가장 강한 기운 · {el}',
      'pet.result.ask': '{el} 기운을 한 스푼 — {color} 장난감, {dir} 쪽 산책이 아이에게 잘 맞아요.',
      'pet.premium.eyebrow': '댕냥이 전체 리포트', 'pet.premium.title': '아이 사주판의 나머지를 열어보세요.',
      'pet.premium.sub': '무료 리딩이 가려 놓은 나머지 — 아이의 사주와 2027 정미(丁未)에 맞춰 쓴 심층 리포트.',
      'pet.premium.c1t': '2027 댕냥이 한 해 심층 리포트', 'pet.premium.c1d': '월별 기분과 에너지 흐름, 그리고 가장 중요한 세 주.',
      'pet.premium.prev1a': '1월 · 조용한 달. 긴 낮잠과 이른 잠자리를 지켜 주세요.', 'pet.premium.prev1b': '5월 · 새 영역이 열려요. 새 공원, 새 자리, 새 퍼즐.', 'pet.premium.prev1c': '9월 · 유대가 깊어지는 달. 훈련 놀이를 하기 가장 좋아요.',
      'pet.premium.c2t': '집사와 아이의 궁합 리딩', 'pet.premium.c2d': '집사와 아이의 오행이 일상에서 어떻게 서로를 채워 주는지.',
      'pet.premium.prev2a': '집사의 조용한 아침이 아이의 밝은 오후를 받쳐 줍니다…', 'pet.premium.prev2b': '함께하는 루틴이 아이가 느끼는 유대를 만듭니다…', 'pet.premium.prev2c': '둘에게 잘 어울리는 행운의 색을 찾아보세요…',
      'pet.premium.c3t': '12개월 케어 타임라인', 'pet.premium.c3d': '2027년의 모든 달을 아이의 사주에 맞춰: 산책, 놀이, 휴식, 간식.',
      'pet.premium.prev3a': '1월 · 휴식. 루틴을 한결같이.', 'pet.premium.prev3b': '4월 · 놀이. 숨은 재능이 드러나요.', 'pet.premium.prev3c': '8월 · 간식. 한 해의 하이라이트.',
      'pet.premium.unlock': '댕냥이 전체 리포트 열기 — $2.99',
      'share.pet': '우리 {species} {name}의 댕냥이 사주 ✦ {persona} · 일주 {hanja}({stem}) · {spirit} 수호\n2027: “{fortune}”\n우리 아이 사주 보기 → {url}',
      'title.pet': '댕냥이 사주 — SAJU. · 강아지·고양이 사주',
      'desc.pet': '강아지·고양이 사주(펫사주) — 아이의 네 기둥, 오행 밸런스, 수호 불꽃 블롭, 2027년 운세와 집사 케어 노트까지. 무료, 가입 없음.',
      'desc.human': '사주팔자(사주)와 타로 3장을 무료로 즉시 해독합니다. 오행 밸런스, 일간 아키타입, 2027년 운세, 보너스 타로 카드까지.',
      'metrics.petGen': '댕냥이 사주 생성',
      'pet.card.spiritLine': '{spirit} · 가장 강한 기운 {pct}%',
      'pet.card.dayPillar': '일주 · DAY PILLAR',
      'pet.card.disclaimer': '재미와 성찰을 위해 — 수의학적 조언 아님'
    }
  };

  function t(key, vars) {
    var dict = I18N[state.lang] || I18N.en;
    var s = dict[key] != null ? dict[key] : (I18N.en[key] != null ? I18N.en[key] : key);
    if (vars) {
      Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
    }
    return s;
  }

  function applyStaticI18n() {
    document.documentElement.lang = state.lang;
    document.body.classList.toggle('lang-ko', state.lang === 'ko');
    $$('[data-i18n]').forEach(function (el) { el.innerHTML = t(el.getAttribute('data-i18n')); });
    $$('[data-i18n-placeholder]').forEach(function (el) { el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder'))); });
    $$('[data-i18n-aria-label]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria-label'))); });
    $$('.lang-btn').forEach(function (b) {
      var on = b.getAttribute('data-lang') === state.lang;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    document.title = state.lang === 'ko'
      ? 'SAJU. — 한국 사주와 타로, 단 몇 초 만에'
      : 'SAJU. — Korean Four Pillars & Tarot, instantly decoded';
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', state.lang === 'ko'
      ? '사주팔자(사주)와 타로 3장을 무료로 즉시 해독합니다. 오행 밸런스, 일간 아키타입, 2027년 운세, 보너스 타로 카드까지.'
      : 'Korean Four Pillars of Destiny (Saju) and a three-card tarot reading, decoded instantly. Free five-element balance, day-master archetype, 2027 forecast and a bonus tarot card.');
  }

  function setLang(lang, silent) {
    if (lang !== 'en' && lang !== 'ko') return;
    if (state.lang === lang) return;
    state.lang = lang;
    store(cfg.langStorageKey, lang);
    applyStaticI18n();
    populateHourOptions();
    populatePetHourOptions();
    if (!silent) track('lang_toggle', { to: lang });
    // Re-render dynamic areas in the new language
    applyModeCopy();
    if (state.mode === 'human' && state.saju) renderSaju(state.saju, { keepScroll: true });
    if (state.mode === 'pet' && state.pet) renderPetResult(state.pet, { keepScroll: true });
    if (state.tarot.picks.length) renderTarotReadings();
    renderBonus();
    renderQuota();
    updateModalTexts();
    updateMetricsDrawer();
    updatePickHint();
  }

  /* ------------------------------------------------------------------ */
  /*  Metrics (local only)                                                 */
  /* ------------------------------------------------------------------ */
  function loadMetrics() {
    var m = storeJson(cfg.metricsKey);
    if (!m || typeof m !== 'object') m = { v: 1, startedAt: Date.now(), counts: {}, events: [] };
    if (!m.counts) m.counts = {};
    if (!m.events) m.events = [];
    return m;
  }
  function track(name, meta) {
    try {
      var m = loadMetrics();
      m.counts[name] = (m.counts[name] || 0) + 1;
      m.events.push({ t: Date.now(), name: name, meta: meta || null });
      if (m.events.length > cfg.maxEventLog) m.events = m.events.slice(-cfg.maxEventLog);
      m.lastSeen = Date.now();
      localStorage.setItem(cfg.metricsKey, JSON.stringify(m));
    } catch (e) { /* private mode etc. */ }
    updateMetricsDrawer();
  }
  window.sajuMetrics = function () { return loadMetrics(); };

  /* ------------------------------------------------------------------ */
  /*  External visitor analytics — GoatCounter (0원, cookie-less)          */
  /* ------------------------------------------------------------------ */
  var gcQueue = [];
  var gcReady = false;

  function initAnalytics() {
    var endpoint = cfg.analyticsEndpoint || '';
    var script = cfg.analyticsScript || '';
    if (!endpoint || !script || window.__sajuAnalyticsInit) return;
    window.__sajuAnalyticsInit = true;
    window.goatcounter = window.goatcounter || {};
    window.goatcounter.no_onload = false; // auto-count the pageview
    if (location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) {
      window.goatcounter.allow_local = true; // so local QA sees its real test pings
    }
    var s = document.createElement('script');
    s.async = true;
    s.src = script;
    s.setAttribute('data-goatcounter', endpoint);
    s.onload = function () { gcReady = true; flushExt(); };
    document.head.appendChild(s);
  }

  function extTrack(path) {
    if (!cfg.analyticsEndpoint || !path) return;
    gcQueue.push({ path: path, title: path, event: true });
    flushExt();
  }

  function flushExt() {
    if (!gcReady || !window.goatcounter || typeof window.goatcounter.count !== 'function') return;
    while (gcQueue.length) {
      try { window.goatcounter.count(gcQueue.shift()); } catch (e) { break; }
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Daily reading quota — 1 free, +1 after sharing (local date)           */
  /* ------------------------------------------------------------------ */
  function localDateKey() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function loadDaily() {
    var today = localDateKey();
    var rec = storeJson(cfg.dailyStorageKey);
    if (!rec || typeof rec !== 'object' || rec.date !== today) {
      rec = { date: today, used: 0, shareUnlocked: false };
      try { localStorage.setItem(cfg.dailyStorageKey, JSON.stringify(rec)); } catch (e) {}
    }
    rec.used = Math.max(0, Math.min(99, Number(rec.used) || 0));
    rec.shareUnlocked = !!rec.shareUnlocked;
    return rec;
  }

  function saveDaily(rec) {
    state.daily = rec;
    try { localStorage.setItem(cfg.dailyStorageKey, JSON.stringify(rec)); } catch (e) {}
  }

  function refreshDaily() {
    state.daily = loadDaily();
    return state.daily;
  }

  function dailyStatus() {
    var d = refreshDaily();
    var free = Number(cfg.dailyFreeLimit) || 1;
    var max = Number(cfg.dailyMaxLimit) || 2;
    if (max < free) max = free;
    var mode;
    if (d.used >= max) mode = 'done';
    else if (d.used < free) mode = 'free';
    else if (d.shareUnlocked) mode = 'extra';
    else mode = 'share';
    return {
      date: d.date, used: d.used, free: free, max: max,
      shareUnlocked: d.shareUnlocked, mode: mode,
      canRead: mode === 'free' || mode === 'extra'
    };
  }

  function consumeReading() {
    var rec = refreshDaily();
    rec.used = Math.min(Number(cfg.dailyMaxLimit) || 2, rec.used + 1);
    rec.lastReadAt = Date.now();
    saveDaily(rec);
    return rec;
  }

  function unlockDailyShare(method) {
    var rec = refreshDaily();
    if (rec.used < 1 || rec.shareUnlocked || rec.used >= (Number(cfg.dailyMaxLimit) || 2)) return false;
    rec.shareUnlocked = true;
    rec.shareMethod = method || 'share';
    rec.shareAt = Date.now();
    saveDaily(rec);
    track('daily_share_unlock', { method: rec.shareMethod, lang: state.lang });
    renderQuota();
    return true;
  }

  function quotaSubKey(mode) {
    return mode === 'free' ? 'quota.freeSub'
      : mode === 'share' ? 'quota.shareSub'
      : mode === 'extra' ? 'quota.extraSub'
      : 'quota.doneSub';
  }

  function quotaHTML() {
    var st = dailyStatus();
    var orbs = '';
    for (var i = 0; i < st.max; i++) orbs += '<span class="quota-orb' + (i < st.used ? ' is-on' : '') + '"></span>';
    var action = '';
    if (st.mode === 'share') {
      action = '<button type="button" class="btn btn-gold btn-sm quota-btn" data-quota-action="share"><span aria-hidden="true">↗</span><span>' + esc(t('quota.shareBtn')) + '</span></button>';
    } else if (st.mode === 'done') {
      action = '<button type="button" class="btn btn-line btn-sm quota-btn" data-quota-action="unlock"><span>' + esc(t('quota.unlockBtn')) + '</span></button>';
    }
    return '<span class="quota-spirit" aria-hidden="true">' + spiritImg('fire') + '</span>' +
      '<span class="quota-text"><b class="quota-count">' + esc(t('quota.count', { used: st.used, max: st.max })) + '</b>' +
      '<span class="quota-sub">' + esc(t(quotaSubKey(st.mode))) + '</span></span>' +
      '<span class="quota-orbs" aria-hidden="true">' + orbs + '</span>' + action;
  }

  function renderQuota() {
    var st = dailyStatus();
    ['#daily-quota-form', '#daily-quota-form-pet', '#daily-quota-result'].forEach(function (sel) {
      var el = $(sel);
      if (!el) return;
      el.setAttribute('data-mode', st.mode);
      el.innerHTML = quotaHTML();
    });
    var lim = $('#daily-limit');
    if (lim && !lim.hidden) renderDailyLimit();
  }

  function renderDailyLimit() {
    var lim = $('#daily-limit');
    if (!lim) return;
    var st = dailyStatus();
    if (st.canRead) { lim.hidden = true; lim.innerHTML = ''; return; }
    var isShare = st.mode === 'share';
    lim.setAttribute('data-mode', st.mode);
    lim.innerHTML =
      '<span class="daily-limit-spirit" aria-hidden="true">' + spiritImg(isShare ? 'fire' : 'water') + '</span>' +
      '<h3 class="daily-limit-title">' + esc(t(isShare ? 'quota.limitShareTitle' : 'quota.limitDoneTitle')) + '</h3>' +
      '<p class="daily-limit-body">' + esc(t(isShare ? 'quota.limitShareBody' : 'quota.limitDoneBody')) + '</p>' +
      '<div class="daily-limit-actions">' +
        '<button type="button" class="btn btn-gold" data-quota-action="' + (isShare ? 'share' : 'unlock') + '"><span>' + esc(t(isShare ? 'quota.limitShareBtn' : 'quota.limitDoneBtn')) + '</span></button>' +
        '<button type="button" class="link-btn daily-limit-later" data-quota-action="dismiss">' + esc(t('quota.limitLater')) + '</button>' +
      '</div>';
    lim.hidden = false;
  }

  function showDailyLimit() {
    renderDailyLimit();
    var lim = $('#daily-limit');
    if (lim && !lim.hidden && lim.scrollIntoView) {
      setTimeout(function () { lim.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' }); }, 40);
    }
  }

  function hideDailyLimit() {
    var lim = $('#daily-limit');
    if (lim) { lim.hidden = true; lim.innerHTML = ''; }
  }

  async function shareViaNativeOrCopy() {
    var text = buildShareText();
    if (navigator.share) {
      try {
        await navigator.share({ title: 'SAJU. — Korean Four Pillars & Tarot', text: text });
        return 'share';
      } catch (err) {
        if (err && err.name === 'AbortError') return 'aborted';
      }
    }
    var ok = await copyText(text);
    return ok ? 'clipboard' : null;
  }

  function hasAnyReading() {
    return !!(state.saju || (state.pet && state.pet.chart));
  }

  function afterShareSuccess(method, baseToastKey) {
    if (!hasAnyReading()) return;
    var dailyNew = unlockDailyShare(method);
    var bonusNew = false;
    if (activeChart() && !state.bonus.unlocked) { bonusNew = true; unlockBonus(method); }
    if (dailyNew && bonusNew) showToast(t('quota.toastShareBoth'));
    else if (dailyNew) showToast(t('quota.toastShareReading'));
    else if (bonusNew) showToast(t(method === 'share' ? 'toast.bonusShared' : 'toast.bonusUnlocked'));
    else if (baseToastKey) showToast(t(baseToastKey));
  }

  async function onQuotaShare() {
    if (!hasAnyReading()) { showToast(t('quota.shareNeedChart')); return; }
    extTrack('saju_share_clicked');
    var method = await shareViaNativeOrCopy();
    if (method === 'aborted') return;
    if (!method) { showToast(t('toast.copyFail')); return; }
    afterShareSuccess(method, 'quota.toastShareReading');
  }

  function initQuota() {
    document.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('[data-quota-action]') : null;
      if (!btn) return;
      var action = btn.getAttribute('data-quota-action');
      if (action === 'share') onQuotaShare();
      else if (action === 'unlock') onUnlockClick();
      else if (action === 'dismiss') hideDailyLimit();
    });
  }

  var METRIC_ROWS = [
    ['page_view', 'metrics.visits'], ['saju_generate', 'metrics.gen'], ['tarot_draw', 'metrics.tarot'],
    ['share_download', 'metrics.share'], ['bonus_unlock', 'metrics.bonus'], ['paywall_view', 'metrics.paywall'],
    ['unlock_click', 'metrics.unlock'], ['waitlist_submit', 'metrics.waitlist'],
    ['daily_share_unlock', 'metrics.shareUnlock'], ['daily_limit_hit', 'metrics.limitHit'],
    ['pet_saju_generate', 'metrics.petGen']
  ];

  function updateMetricsDrawer() {
    var list = $('#metrics-list');
    if (!list) return;
    var m = loadMetrics();
    var html = METRIC_ROWS.map(function (row) {
      return '<div class="metric-row"><span>' + esc(t(row[1])) + '</span><b>' + (m.counts[row[0]] || 0) + '</b></div>';
    }).join('');
    var gen = m.counts.saju_generate || 0;
    var rate = function (a, b) { return b ? Math.round((a / b) * 1000) / 10 + '%' : '—'; };
    html += '<div class="metric-row metric-row--rate"><span>' + esc(t('metrics.rateUnlock')) + '</span><b>' + rate(m.counts.unlock_click || 0, m.counts.paywall_view || 0) + '</b></div>';
    html += '<div class="metric-row metric-row--rate"><span>' + esc(t('metrics.rateWaitlist')) + '</span><b>' + rate(m.counts.waitlist_submit || 0, gen) + '</b></div>';
    list.innerHTML = html;
  }

  $('#metrics-btn') && $('#metrics-btn').addEventListener('click', function () {
    var d = $('#metrics-drawer');
    d.hidden = false;
    updateMetricsDrawer();
    $('#metrics-close') && $('#metrics-close').focus();
  });
  $('#metrics-close') && $('#metrics-close').addEventListener('click', function () { $('#metrics-drawer').hidden = true; });
  $('#metrics-close-2') && $('#metrics-close-2').addEventListener('click', function () { $('#metrics-drawer').hidden = true; });
  $('#metrics-reset') && $('#metrics-reset').addEventListener('click', function () {
    try { localStorage.removeItem(cfg.metricsKey); } catch (e) {}
    updateMetricsDrawer();
    showToast(t('toast.metricsReset'));
  });
  document.addEventListener('click', function (e) {
    var d = $('#metrics-drawer');
    if (d && !d.hidden && e.target === d) d.hidden = true;
  });

  /* ------------------------------------------------------------------ */
  /*  Toast                                                                */
  /* ------------------------------------------------------------------ */
  var toastTimer = null;
  function showToast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-show'); }, 3200);
  }

  /* ------------------------------------------------------------------ */
  /*  Reveal on scroll + header                                            */
  /* ------------------------------------------------------------------ */
  var revealObserver = null;
  function initReveal() {
    if (!('IntersectionObserver' in window)) { $$('.reveal').forEach(function (el) { el.classList.add('is-in'); }); return; }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('is-in'); revealObserver.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    }
    $$('.reveal:not(.is-in)').forEach(function (el) { revealObserver.observe(el); });
  }

  var headerEl = null;
  function onScroll() {
    if (!headerEl) headerEl = $('#site-header');
    if (headerEl) headerEl.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ------------------------------------------------------------------ */
  /*  Form                                                                 */
  /* ------------------------------------------------------------------ */
  var formInitDone = false;
  function fillSelect(sel, items) {
    if (!sel) return;
    var cur = sel.value;
    sel.innerHTML = items.map(function (it) { return '<option value="' + esc(it[0]) + '">' + esc(it[1]) + '</option>'; }).join('');
    if (cur) sel.value = cur;
  }

  function populateDayOptions() {
    var y = Number($('#f-year').value), m = Number($('#f-month').value);
    var daySel = $('#f-day');
    var cur = daySel.value;
    var max = (y && m) ? new Date(Date.UTC(y, m, 0)).getUTCDate() : 31;
    var items = [['', t('form.phDay')]];
    for (var d = 1; d <= max; d++) items.push([String(d), String(d)]);
    daySel.innerHTML = items.map(function (it) { return '<option value="' + esc(it[0]) + '">' + esc(it[1]) + '</option>'; }).join('');
    if (cur && Number(cur) <= max) daySel.value = cur; else daySel.value = '';
  }

  function populateHourOptions() {
    var sel = $('#f-hour');
    if (!sel) return;
    var cur = sel.value || 'unknown';
    var items = [['unknown', t('form.hourUnknownOpt')]];
    for (var h = 0; h < 24; h++) {
      var b = E.BRANCHES[Math.floor(((h + 1) % 24) / 2)];
      var label = pad2(h) + ':00 — ' + (state.lang === 'ko' ? b.ko + '시(' + b.animalKo + ')' : b.h + ' ' + b.animal + ' hour');
      items.push([String(h), label]);
    }
    sel.innerHTML = items.map(function (it) { return '<option value="' + esc(it[0]) + '">' + esc(it[1]) + '</option>'; }).join('');
    sel.value = cur;
  }

  function initForm() {
    if (formInitDone) return;
    formInitDone = true;
    var now = new Date();
    var maxYear = now.getFullYear();
    var yearItems = [['', t('form.phYear')]];
    for (var y = maxYear; y >= 1920; y--) yearItems.push([String(y), String(y)]);
    fillSelect($('#f-year'), yearItems);
    var monthItems = [['', t('form.phMonth')]];
    for (var m = 1; m <= 12; m++) monthItems.push([String(m), state.lang === 'ko' ? m + '월' : ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1]]);
    fillSelect($('#f-month'), monthItems);
    populateDayOptions();
    populateHourOptions();

    $('#f-year').addEventListener('change', populateDayOptions);
    $('#f-month').addEventListener('change', populateDayOptions);

    $('#saju-form').addEventListener('submit', function (e) {
      e.preventDefault();
      submitSaju();
    });
  }

  function showFormError(msg) {
    var el = $('#form-error');
    if (!el) return;
    if (!msg) { el.hidden = true; el.textContent = ''; return; }
    el.textContent = msg;
    el.hidden = false;
  }

  function submitSaju() {
    var year = $('#f-year').value, month = $('#f-month').value, day = $('#f-day').value;
    var hourVal = $('#f-hour').value;
    var genderEl = $('input[name="gender"]:checked');
    var gender = genderEl ? genderEl.value : 'none';
    showFormError('');

    if (!year || !month || !day) {
      showFormError(t('form.errDate'));
      if (!year) $('#f-year').focus(); else if (!month) $('#f-month').focus(); else $('#f-day').focus();
      return;
    }
    var hourKnown = hourVal !== 'unknown' && hourVal !== '';
    var input = {
      year: Number(year), month: Number(month), day: Number(day),
      hour: hourKnown ? Number(hourVal) : 0, hourKnown: hourKnown, gender: gender
    };
    // Future check (KST date)
    var nowKst = new Date(Date.now() + E.KST_OFFSET_MS);
    var ymd = input.year * 10000 + input.month * 100 + input.day;
    var nowYmd = nowKst.getUTCFullYear() * 10000 + (nowKst.getUTCMonth() + 1) * 100 + nowKst.getUTCDate();
    if (ymd > nowYmd) { showFormError(t('form.errFuture')); return; }
    var dim = new Date(Date.UTC(input.year, input.month, 0)).getUTCDate();
    if (input.day > dim) { showFormError(t('form.errInvalid')); return; }

    // v1.2 — daily quota: 1 free, +1 after sharing, max 2 per local day
    var ds = dailyStatus();
    if (!ds.canRead) {
      showFormError('');
      track('daily_limit_hit', { used: ds.used, mode: ds.mode, lang: state.lang });
      extTrack('saju_daily_limit_hit');
      showDailyLimit();
      return;
    }

    var res;
    try { res = E.computeSaju(input); }
    catch (err) { showFormError(t('form.errInvalid')); return; }

    state.saju = res;
    store(cfg.resultStorageKey, res);
    consumeReading();
    hideDailyLimit();
    syncBonusForSaju();
    renderSaju(res, { scroll: true });
    if (state.tarot.picks.length) renderTarotReadings();
    track('saju_generate', {
      dm: res.dayMaster, hourKnown: res.hourKnown !== false && res.input.hourKnown,
      lang: state.lang, birthYear: res.input.year
    });
    extTrack('saju_reading_completed');
  }

  /* ------------------------------------------------------------------ */
  /*  Saju result renderer                                                 */
  /* ------------------------------------------------------------------ */
  function goldifyPct(counts) {
    var order = E.ELEMENT_ORDER;
    var total = 0;
    order.forEach(function (k) { total += counts[k] || 0; });
    if (!total) total = 1;
    var out = {};
    order.forEach(function (k) { out[k] = Math.round(((counts[k] || 0) / total) * 100); });
    return out;
  }

  function radarSVG(counts) {
    var order = E.ELEMENT_ORDER;
    var cx = 150, cy = 150, R = 84;
    var max = 1;
    order.forEach(function (k) { if ((counts[k] || 0) > max) max = counts[k]; });
    function pt(i, r) {
      var a = (-90 + i * 72) * Math.PI / 180;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    }
    function poly(r) {
      return order.map(function (_, i) { var p = pt(i, r); return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    }
    var s = '<svg class="radar" viewBox="0 0 300 300" role="img" aria-label="' + esc(t('result.balanceTitle')) + '">';
    s += '<polygon points="' + poly(R) + '" class="radar-ring radar-ring--outer"/>';
    [0.75, 0.5, 0.25].forEach(function (f) { s += '<polygon points="' + poly(R * f) + '" class="radar-ring"/>'; });
    order.forEach(function (_, i) {
      var p = pt(i, R);
      s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '" class="radar-axis"/>';
    });
    var shapePts = order.map(function (k, i) {
      var r = Math.max(((counts[k] || 0) / max) * R, counts[k] ? 7 : 0);
      var p = pt(i, r);
      return p[0].toFixed(1) + ',' + p[1].toFixed(1);
    }).join(' ');
    s += '<polygon points="' + shapePts + '" class="radar-shape"/>';
    order.forEach(function (k, i) {
      var r = Math.max(((counts[k] || 0) / max) * R, counts[k] ? 7 : 0);
      var p = pt(i, r);
      s += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (counts[k] ? 4.2 : 2) + '" fill="' + E.ELEMENTS[k].color + '" class="radar-dot"/>';
      var lp = pt(i, R + 27);
      var cos = Math.cos((-90 + i * 72) * Math.PI / 180);
      var anchor = cos > 0.25 ? 'start' : (cos < -0.25 ? 'end' : 'middle');
      var dy = Math.sin((-90 + i * 72) * Math.PI / 180) > 0.6 ? 10 : 0;
      s += '<text x="' + lp[0].toFixed(1) + '" y="' + (lp[1] + dy).toFixed(1) + '" text-anchor="' + anchor + '" class="radar-label">' + esc(elName(k)) + '</text>';
    });
    s += '</svg>';
    return s;
  }

  function pillarCard(key, p, res, isDay, unknown) {
    var labelKey = { year: 'result.pYear', month: 'result.pMonth', day: 'result.pDay', hour: 'result.pHour' }[key];
    var hanjaLabel = { year: '年柱', month: '月柱', day: '日柱', hour: '時柱' }[key];
    if (unknown) {
      return '<article class="pillar pillar--unknown" role="listitem">' +
        '<p class="pillar-label">' + esc(t(labelKey)) + ' <span>' + hanjaLabel + '</span></p>' +
        '<p class="pillar-hanja pillar-q">?</p>' +
        '<p class="pillar-rom">' + esc(t('result.unknownHourShort')) + '</p>' +
        '<div class="pillar-rule"></div>' +
        '<p class="pillar-hanja pillar-q">—</p>' +
        '<p class="pillar-rom">' + esc(t('result.unknownHour')) + '</p>' +
        '</article>';
    }
    var st = E.STEMS[p.stem], br = E.BRANCHES[p.branch];
    var sc = E.ELEMENTS[st.element].color, bc = E.ELEMENTS[br.element].color;
    return '<article class="pillar' + (isDay ? ' pillar--dm' : '') + '" role="listitem" style="--stem-c:' + sc + ';--branch-c:' + bc + '">' +
      '<span class="pillar-bar" aria-hidden="true"></span>' +
      '<p class="pillar-label">' + esc(t(labelKey)) + ' <span>' + hanjaLabel + '</span></p>' +
      '<p class="pillar-hanja">' + st.h + '</p>' +
      '<p class="pillar-rom"><i class="el-dot" style="--c:' + sc + '"></i>' + esc(stemRom(st)) + ' · ' + esc(elName(st.element)) + '</p>' +
      '<div class="pillar-rule"></div>' +
      '<p class="pillar-hanja">' + br.h + '</p>' +
      '<p class="pillar-rom"><i class="el-dot" style="--c:' + bc + '"></i>' + esc(branchRom(br)) + ' · ' + esc(elName(br.element)) + ' · ' + esc(animalOf(p.branch)) + '</p>' +
      (isDay ? '<span class="pillar-badge">' + esc(t('result.dayMaster')) + '</span>' : '') +
      '</article>';
  }

  function buildBalanceText(res) {
    var pct = goldifyPct(res.elements);
    var order = E.ELEMENT_ORDER.slice().sort(function (a, b) { return (res.elements[b] || 0) - (res.elements[a] || 0); });
    var dom = order[0], second = order[1];
    var secondTxt = res.elements[second] > 0
      ? t('result.second', { el: elName(second), pct: pct[second] })
      : '';
    var lead = res.elements[second] > 0
      ? t('result.lead', { dom: elName(dom), pct: pct[dom], second: secondTxt })
      : t('result.leadSolo', { dom: elName(dom), pct: pct[dom] });
    var missing = E.ELEMENT_ORDER.filter(function (k) { return (res.elements[k] || 0) === 0; });
    var gap = missing.length
      ? t('result.gap', { list: missing.map(elName).join(', ') })
      : t('result.nogap');
    var bal = t('result.bal.' + res.balanceReason, { el: elName(res.balanceElement), ratio: res.strengthRatio });
    return { pct: pct, lead: lead + gap, bal: bal };
  }

  function premiumCard(titleKey, descKey, previewKeys, glyph) {
    var lines = previewKeys.map(function (k) {
      return '<p>' + esc(t(k).split('{glyph}').join(glyph)) + '</p>';
    }).join('');
    return '<article class="locked reveal">' +
      '<div class="locked-head"><span class="locked-tag"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><rect x="4.5" y="11" width="15" height="9.5" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="15.8" r="1.4" fill="currentColor"/></svg>' + esc(t('premium.locked')) + '</span>' +
      '<h3>' + esc(t(titleKey)) + '</h3><p class="locked-desc">' + esc(t(descKey)) + '</p></div>' +
      '<div class="locked-blur" aria-hidden="true">' + lines + '</div>' +
      '<div class="locked-fade" aria-hidden="true"></div>' +
      '</article>';
  }

  function renderSaju(res, opts) {
    opts = opts || {};
    var root = $('#result-root');
    if (!root) return;
    var st = E.STEMS[res.dayMaster];
    var arch = E.ARCHETYPES[res.dayMaster];
    var dmEl = st.element;
    var balance = buildBalanceText(res);
    var inp = res.input;
    var timeTxt = inp.hourKnown && inp.hour !== null ? ' ' + pad2(inp.hour) + ':00' : '';
    var dateTxt = fmtDate(inp);
    var sub;
    if (state.lang === 'ko') {
      sub = '일간 ' + st.ko + '(' + st.h + ') · ' + polLabel(st.polarity) + ' ' + elFull(dmEl) + ' · ' + dateTxt + (timeTxt ? ' ' + timeTxt + '생' : '생') + ' · ' + animalOf(res.zodiac) + '띠';
    } else {
      sub = st.h + ' ' + st.rom + ' Day Master · ' + polLabel(st.polarity) + ' ' + E.ELEMENTS[dmEl].en + ' · Born ' + dateTxt + (timeTxt ? ',' + timeTxt : '') + ' · Year of the ' + animalOf(res.zodiac);
    }
    var hourUnknown = !res.pillars.hour;

    // Forecast bits
    var fc = arch.forecast;
    var lucky = E.ELEMENTS[res.balanceElement];
    var tgStem = E.TEN_GODS[res.tenGods2027.stem], tgBranch = E.TEN_GODS[res.tenGods2027.branch];
    var godsLine = state.lang === 'ko'
      ? tgStem.ko + '(丁) · ' + tgBranch.ko + '(己)'
      : tgStem.en + ' (丁) · ' + tgBranch.en + ' (己)';
    var relNote = E.relationNote(res.relations2027, state.lang);

    // v1.1 — element guardian spirits
    var dmSpirit = spiritName(dmEl);
    var missingEls = E.ELEMENT_ORDER.filter(function (k) { return (res.elements[k] || 0) === 0; });
    var gapEl = missingEls.length ? missingEls[0] : res.balanceElement;
    var gapKind = missingEls.length ? 'missing' : 'weak';
    var gapSpirit = spiritName(gapEl);

    var html = '' +
      '<div class="result reveal">' +
        '<header class="result-head">' +
          '<p class="eyebrow">' + esc(t('result.eyebrow')) + '</p>' +
          '<h2 class="result-title">' + esc(L(arch.name)) + '</h2>' +
          '<p class="result-sub">' + esc(sub) + '</p>' +
        '</header>' +

        '<div class="quota quota--result" id="daily-quota-result" data-mode="free"></div>' +

        '<div class="pillars" role="list" aria-label="Four pillars">' +
          pillarCard('year', res.pillars.year, res, false, false) +
          pillarCard('month', res.pillars.month, res, false, false) +
          pillarCard('day', res.pillars.day, res, true, false) +
          pillarCard('hour', res.pillars.hour, res, false, hourUnknown) +
        '</div>' +

        '<div class="balance glass reveal">' +
          '<div class="balance-chart">' + radarSVG(res.elements) + '</div>' +
          '<div class="balance-info">' +
            '<p class="eyebrow">' + esc(t('result.balanceEyebrow')) + '</p>' +
            '<h3>' + esc(t('result.balanceTitle')) + '</h3>' +
            '<p class="balance-lead">' + esc(balance.lead) + '</p>' +
            '<ul class="el-bars">' +
              E.ELEMENT_ORDER.map(function (k) {
                var p = balance.pct[k];
                return '<li class="el-row" style="--c:' + E.ELEMENTS[k].color + '">' +
                  '<span class="el-name">' + esc(elName(k)) + ' <b>' + E.ELEMENTS[k].hanja + '</b></span>' +
                  '<span class="el-track"><span class="el-fill" data-w="' + p + '" style="width:0%"></span></span>' +
                  '<span class="el-pct">' + p + '%</span>' +
                  '</li>';
              }).join('') +
            '</ul>' +
            '<p class="balance-note"><span class="str-chip">' + esc(t('result.str.' + res.strength)) + '</span>' + esc(balance.bal) + '</p>' +
            '<div class="gap-spirit" style="--c:' + E.ELEMENTS[gapEl].color + '">' +
              '<span class="gap-spirit-ico" aria-hidden="true">' + spiritImg(gapEl) + '</span>' +
              '<span class="gap-spirit-text"><b>' + esc(gapSpirit) + '</b> ' + esc(t('result.gapSpirit.' + gapKind, { el: elName(gapEl) })) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="archetype glass reveal">' +
          '<div class="archetype-side">' +
            '<div class="archetype-seal" aria-hidden="true"><span>' + arch.glyph + '</span></div>' +
            '<div class="dm-spirit" style="--c:' + E.ELEMENTS[dmEl].color + '">' +
              '<span class="dm-spirit-medal" aria-hidden="true">' + spiritImg(dmEl) + '</span>' +
              '<b class="dm-spirit-name">' + esc(dmSpirit) + '</b>' +
              '<span class="dm-spirit-sub">' + esc(t('result.spiritSub')) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="archetype-body">' +
            '<p class="eyebrow">' + esc(t('result.archetypeEyebrow')) + '</p>' +
            '<h3>' + esc(L(arch.name)) + ' <span class="arch-h">' + arch.glyph + ' · ' + esc(polLabel(st.polarity)) + ' ' + esc(elName(dmEl)) + '</span></h3>' +
            '<p class="archetype-tag">“' + esc(L(arch.tagline)) + '”</p>' +
            '<p class="archetype-text">' + esc(L(arch.text)) + '</p>' +
            '<ul class="chips">' + arch.keywords[state.lang].map(function (k) { return '<li>' + esc(k) + '</li>'; }).join('') + '</ul>' +
            '<div class="archetype-cols">' +
              '<div><h4>' + esc(t('result.inLove')) + '</h4><p>' + esc(L(arch.love)) + '</p></div>' +
              '<div><h4>' + esc(t('result.atWork')) + '</h4><p>' + esc(L(arch.work)) + '</p></div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="forecast reveal">' +
          '<div class="forecast-head">' +
            '<p class="eyebrow">' + esc(t('result.fcEyebrow')) + '</p>' +
            '<h3>' + esc(t('result.fcTitle')) + ' <span class="hanja">' + esc(t('result.fcHanja')) + '</span></h3>' +
            '<p class="forecast-word">' + esc(t('result.fcWord')) + ' — <b>' + esc(L(fc.word)) + '</b></p>' +
            '<p class="forecast-gods"><span>' + esc(t('result.godsLabel')) + '</span> ' + esc(godsLine) + '</p>' +
            (relNote ? '<p class="forecast-note">' + esc(relNote) + '</p>' : '') +
          '</div>' +
          '<div class="forecast-grid">' +
            '<article class="fc-tile"><span class="fc-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 20V9l8-5 8 5v11" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M9 20v-6h6v6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg></span><h4>' + esc(t('result.fcCareer')) + '</h4><p>' + esc(L(fc.career)) + '</p></article>' +
            '<article class="fc-tile"><span class="fc-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg></span><h4>' + esc(t('result.fcLove')) + '</h4><p>' + esc(L(fc.love)) + '</p></article>' +
            '<article class="fc-tile"><span class="fc-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 7v10M9.5 9.5h5M9.5 14.5h5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></span><h4>' + esc(t('result.fcWealth')) + '</h4><p>' + esc(L(fc.wealth)) + '</p></article>' +
            '<article class="fc-tile fc-tile--lucky">' +
              '<span class="fc-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3l2.2 6.3L20.5 12l-6.3 2.2L12 21l-2.2-6.8L3.5 12l6.3-2.7L12 3z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg></span>' +
              '<h4>' + esc(t('result.fcLucky')) + '</h4>' +
              '<p class="lucky-line"><i class="swatch" style="--c:' + lucky.swatch + '"></i>' + esc(t('result.luckyColor')) + ' — <b>' + esc(lucky.colorName[state.lang]) + '</b></p>' +
              '<p class="lucky-line">' + esc(t('result.luckyDir')) + ' — <b>' + esc(lucky.direction[state.lang]) + '</b></p>' +
              '<p class="lucky-line">' + esc(t('result.luckyEl')) + ' — <b>' + esc(elFull(res.balanceElement)) + '</b></p>' +
            '</article>' +
          '</div>' +
        '</div>' +

        '<div class="result-actions reveal">' +
          '<button type="button" id="share-btn" class="btn btn-gold btn-lg"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0l-4-4m4 4l4-4M5 19h14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg><span>' + esc(t('result.shareBtn')) + '</span></button>' +
          '<a class="btn btn-line btn-lg" href="#tarot">' + esc(t('result.tarotCta')) + ' →</a>' +
        '</div>' +

        '<div class="premium reveal" id="premium">' +
          '<div class="premium-head">' +
            '<p class="eyebrow">' + esc(t('premium.eyebrow')) + '</p>' +
            '<h3>' + esc(t('premium.title')) + '</h3>' +
            '<p class="premium-sub">' + esc(t('premium.sub')) + '</p>' +
          '</div>' +
          '<div class="premium-grid">' +
            premiumCard('premium.c1t', 'premium.c1d', ['premium.prev1a', 'premium.prev1b', 'premium.prev1c'], arch.glyph) +
            premiumCard('premium.c2t', 'premium.c2d', ['premium.prev2a', 'premium.prev2b', 'premium.prev2c'], arch.glyph) +
            premiumCard('premium.c3t', 'premium.c3d', ['premium.prev3a', 'premium.prev3b', 'premium.prev3c'], arch.glyph) +
          '</div>' +
          '<div class="premium-cta">' +
            '<button type="button" id="unlock-btn" class="btn btn-gold btn-xl">' + esc(t('premium.unlock')) + '</button>' +
            '<p class="premium-fine">' + esc(t('premium.fine')) + '</p>' +
            '<p class="premium-note">' + esc(t('premium.note')) + '</p>' +
          '</div>' +
        '</div>' +
      '</div>';

    root.innerHTML = html;
    root.hidden = false;

    // bind
    var shareBtn = $('#share-btn', root);
    if (shareBtn) shareBtn.addEventListener('click', onShareClick);
    var unlock = $('#unlock-btn', root);
    if (unlock) unlock.addEventListener('click', onUnlockClick);

    initReveal();
    // animate bars from 0 after paint
    requestAnimationFrame(function () {
      setTimeout(function () {
        $$('.el-fill', root).forEach(function (f) { f.style.width = (f.getAttribute('data-w') || 0) + '%'; });
      }, 120);
    });
    observePaywall();
    renderBonus();
    renderQuota();

    if (opts.scroll) {
      setTimeout(function () {
        var target = $('#result-root');
        if (target && target.scrollIntoView) target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      }, 60);
    }
  }

  var paywallObserver = null;
  var paywallSeenThisLoad = false;
  function observePaywall() {
    var el = $('#premium');
    if (!el) return;
    if (!('IntersectionObserver' in window)) return;
    if (paywallObserver) { try { paywallObserver.disconnect(); } catch (e) {} }
    paywallObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && !paywallSeenThisLoad) {
          paywallSeenThisLoad = true;
          track('paywall_view', { lang: state.lang });
        }
      });
    }, { threshold: 0.35 });
    paywallObserver.observe(el);
  }

  /* ------------------------------------------------------------------ */
  /*  Share card (canvas 1080 × 1920)                                      */
  /* ------------------------------------------------------------------ */
  var F_SERIF = '"Cormorant Garamond", "Gowun Batang", "Noto Serif KR", "Noto Serif CJK KR", Georgia, serif';
  var F_SANS = 'Manrope, "Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  var F_KR_SERIF = '"Gowun Batang", "Noto Serif KR", "Noto Serif CJK KR", serif';
  var F_KR_SANS = '"Noto Sans KR", Manrope, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  var F_HANJA = '"Noto Serif KR", "Noto Serif CJK KR", "Gowun Batang", serif';

  function fDisplay(size, weight) {
    return (weight || 500) + ' ' + size + 'px ' + (state.lang === 'ko' ? F_KR_SERIF : F_SERIF);
  }
  function fBody(size, weight) {
    return (weight || 500) + ' ' + size + 'px ' + (state.lang === 'ko' ? F_KR_SANS : F_SANS);
  }
  function fHanja(size, weight) {
    return (weight || 500) + ' ' + size + 'px ' + F_HANJA;
  }

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawText(ctx, str, x, y, o) {
    ctx.save();
    ctx.font = o.font;
    ctx.fillStyle = o.fill;
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = o.baseline || 'alphabetic';
    try { ctx.letterSpacing = (o.ls || 0) + 'px'; } catch (e) {}
    if (o.alpha != null) ctx.globalAlpha = o.alpha;
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  function drawMoon(ctx, x, y, r) {
    var gr = ctx.createRadialGradient(x, y, r * 0.7, x, y, r * 2.3);
    gr.addColorStop(0, 'rgba(240,213,158,.22)');
    gr.addColorStop(1, 'rgba(240,213,158,0)');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(x, y, r * 2.3, 0, Math.PI * 2); ctx.fill();

    gr = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.08, x, y, r);
    gr.addColorStop(0, '#fdf4df');
    gr.addColorStop(0.55, '#efd9ad');
    gr.addColorStop(1, '#c9a66b');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();

    ctx.save();
    ctx.globalAlpha = 0.11;
    ctx.fillStyle = '#7c6238';
    [[-0.3, 0.1, 0.2], [0.26, -0.24, 0.13], [0.12, 0.36, 0.15], [-0.42, -0.3, 0.07], [0.44, 0.2, 0.08]].forEach(function (c) {
      ctx.beginPath(); ctx.arc(x + c[0] * r, y + c[1] * r, c[2] * r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(240,213,158,.24)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r * 1.15, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(240,213,158,.11)';
    ctx.beginPath(); ctx.arc(x, y, r * 1.33, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function drawSpark(ctx, x, y, r, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha == null ? 0.8 : alpha;
    ctx.fillStyle = color || '#f0d59e';
    ctx.beginPath();
    var k = r * 0.26;
    ctx.moveTo(x, y - r); ctx.lineTo(x + k, y - k); ctx.lineTo(x + r, y); ctx.lineTo(x + k, y + k);
    ctx.lineTo(x, y + r); ctx.lineTo(x - k, y + k); ctx.lineTo(x - r, y); ctx.lineTo(x - k, y - k);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function hexToRgba(hex, a) {
    var h = String(hex || '').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    if (isNaN(n)) return 'rgba(240,213,158,' + a + ')';
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  var spiritImgCache = {};
  function loadSpiritImage(el) {
    if (spiritImgCache[el]) return Promise.resolve(spiritImgCache[el]);
    return new Promise(function (resolve) {
      var src = SPIRITS && SPIRITS.imgSrc ? SPIRITS.imgSrc(el) : '';
      if (!src) { resolve(null); return; }
      var img = new Image();
      img.decoding = 'async';
      img.onload = function () { spiritImgCache[el] = img; resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = src;
    });
  }

  async function drawSpiritMedallion(ctx, el, cx, cy, size) {
    var col = (E.ELEMENTS[el] && E.ELEMENTS[el].color) || '#f0d59e';
    var R = size * 0.50;
    ctx.save();
    var halo = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, size * 0.85);
    halo.addColorStop(0, hexToRgba(col, .34));
    halo.addColorStop(.55, hexToRgba(col, .10));
    halo.addColorStop(1, hexToRgba(col, 0));
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(cx, cy, size * 0.85, 0, Math.PI * 2); ctx.fill();

    /* dark coin backing + gold ring */
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(14,17,32,.92)'; ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(216,184,120,.72)'; ctx.stroke();

    /* dashed outer orbit ring */
    ctx.strokeStyle = 'rgba(216,184,120,.30)'; ctx.lineWidth = 1.8;
    try { ctx.setLineDash([2, 8]); } catch (e) {}
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.16, 0, Math.PI * 2); ctx.stroke();
    try { ctx.setLineDash([]); } catch (e) {}

    /* blob spirit clipped inside the gold ring */
    var img = await loadSpiritImage(el);
    if (img) {
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, R - 3, 0, Math.PI * 2); ctx.clip();
      var side = R * 2 * 0.98;
      ctx.drawImage(img, cx - side / 2, cy - side / 2, side, side);
      ctx.restore();
    }
    ctx.restore();
  }

  async function ensureFonts() {
    if (!document.fonts || !document.fonts.load) return;
    var specs = [
      '500 118px "Cormorant Garamond"', '600 64px "Cormorant Garamond"', 'italic 500 64px "Cormorant Garamond"', '600 20px Manrope', '500 26px Manrope', '400 24px Manrope', '700 26px Manrope',
      '400 60px "Gowun Batang"', '700 60px "Gowun Batang"', '400 26px "Noto Sans KR"', '500 26px "Noto Sans KR"', '700 26px "Noto Sans KR"', '500 92px "Noto Serif KR"'
    ];
    try { await Promise.all(specs.map(function (s) { return document.fonts.load(s, '가나다라마바사 甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥 AaBb 0123'); })); } catch (e) {}
    try { await document.fonts.ready; } catch (e) {}
  }

  function shareCardTexts(res) {
    var st = E.STEMS[res.dayMaster], arch = E.ARCHETYPES[res.dayMaster];
    var inp = res.input;
    var dateStr = fmtDate(inp);
    var timeStr = inp.hourKnown && inp.hour !== null ? ' · ' + pad2(inp.hour) + ':00' : '';
    var sub1, sub2;
    if (state.lang === 'ko') {
      sub1 = '일간 ' + st.ko + '(' + st.h + ') · ' + polLabel(st.polarity) + ' ' + elName(st.element);
      sub2 = dateStr + timeStr + ' · ' + animalOf(res.zodiac) + '띠';
    } else {
      sub1 = st.h + ' ' + st.rom + ' Day Master · ' + polLabel(st.polarity) + ' ' + E.ELEMENTS[st.element].en;
      sub2 = 'Born ' + dateStr + timeStr + ' · Year of the ' + animalOf(res.zodiac);
    }
    return {
      archName: L(arch.name), sub1: sub1, sub2: sub2,
      word: L(arch.forecast.word), glyph: arch.glyph,
      forecastLabel: state.lang === 'ko' ? '2027 · 붉은 양의 해 丁未' : '2027 · YEAR OF THE FIRE GOAT 丁未',
      wordLabel: state.lang === 'ko' ? '2027년의 키워드' : 'YOUR WORD FOR 2027',
      elementsLabel: state.lang === 'ko' ? '오행 밸런스' : 'FIVE ELEMENTS',
      pillarsLabel: state.lang === 'ko' ? '사주팔자 · 四柱' : 'MY FOUR PILLARS · 四柱'
    };
  }

  async function renderShareCardCanvas(res) {
    await ensureFonts();
    var W = 1080, H = 1920;
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var ctx = c.getContext('2d');
    var tx = shareCardTexts(res);

    // background
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0a0c20');
    g.addColorStop(0.48, '#121735');
    g.addColorStop(1, '#070811');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    var rg = ctx.createRadialGradient(815, 310, 0, 815, 310, 820);
    rg.addColorStop(0, 'rgba(240,213,158,.30)');
    rg.addColorStop(0.35, 'rgba(240,213,158,.08)');
    rg.addColorStop(1, 'rgba(240,213,158,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);

    rg = ctx.createRadialGradient(100, 1720, 0, 100, 1720, 760);
    rg.addColorStop(0, 'rgba(96,124,220,.16)');
    rg.addColorStop(1, 'rgba(96,124,220,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);

    // stars
    var rand = mulberry32(W + res.input.year * 31 + res.input.month * 7 + res.input.day);
    for (var i = 0; i < 230; i++) {
      var sx = rand() * W, sy = rand() * H, sr = rand() * 1.7 + 0.4;
      ctx.fillStyle = 'rgba(242,235,219,' + (rand() * 0.55 + 0.12).toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
    }
    // sparkles
    drawSpark(ctx, 150, 248, 13, '#f0d59e', 0.75);
    drawSpark(ctx, 610, 480, 9, '#f0d59e', 0.5);
    drawSpark(ctx, 985, 690, 11, '#f0d59e', 0.55);
    drawSpark(ctx, 1008, 1306, 9, '#f0d59e', 0.45);

    // moon
    drawMoon(ctx, 815, 300, 165);

    // v1.1 — Day Master guardian spirit medallion
    var spiritEl = E.STEMS[res.dayMaster].element;
    await drawSpiritMedallion(ctx, spiritEl, 188, 368, 152);
    drawText(ctx, spiritName(spiritEl).toUpperCase(), 188, 492, { font: fBody(19, 700), fill: '#d8b878', align: 'center', ls: state.lang === 'ko' ? 3 : 5 });
    drawText(ctx, t('result.spiritSub'), 188, 518, { font: fBody(17, 500), fill: '#f2ebdb', align: 'center', alpha: .55, ls: state.lang === 'ko' ? 0 : 1 });

    // top bar
    drawText(ctx, 'SAJU.', 84, 148, { font: '600 68px ' + F_SERIF, fill: '#f2ebdb', ls: 3 });
    drawText(ctx, 'K-SAJU · TAROT', 90, 196, { font: '600 19px ' + F_SANS, fill: '#d8b878', ls: 6 });
    drawText(ctx, tx.pillarsLabel, 996, 132, { font: fBody(21, 600), fill: '#d8b878', align: 'right', ls: state.lang === 'ko' ? 2 : 5 });
    drawText(ctx, fmtDate(res.input) + (res.input.hourKnown && res.input.hour !== null ? ' · ' + pad2(res.input.hour) + ':00' : ''), 996, 176, { font: fBody(24, 500), fill: '#f2ebdb', align: 'right', alpha: 0.72 });

    // headline
    drawText(ctx, tx.archName, 84, 620, { font: fDisplay(state.lang === 'ko' ? 108 : 122, 500), fill: '#f2ebdb' });
    drawText(ctx, tx.sub1, 88, 692, { font: fBody(32, 600), fill: '#f0d59e', ls: state.lang === 'ko' ? 0 : 0.5 });
    drawText(ctx, tx.sub2, 88, 742, { font: fBody(27, 500), fill: '#f2ebdb', alpha: 0.68 });

    // pillar cards
    var keys = ['year', 'month', 'day', 'hour'];
    var labels = state.lang === 'ko' ? ['년주', '월주', '일주', '시주'] : ['YEAR', 'MONTH', 'DAY', 'HOUR'];
    var hanjaLabels = ['年柱', '月柱', '日柱', '時柱'];
    var cardY = 812, cardH = 448, cardW = 218, gap = 18, x0 = 76;
    keys.forEach(function (k, idx) {
      var x = x0 + idx * (cardW + gap);
      roundRect(ctx, x, cardY, cardW, cardH, 26);
      ctx.fillStyle = 'rgba(255,255,255,.035)';
      ctx.fill();
      ctx.strokeStyle = k === 'day' ? 'rgba(240,213,158,.65)' : 'rgba(216,184,120,.28)';
      ctx.lineWidth = k === 'day' ? 3 : 2;
      ctx.stroke();

      var cx = x + cardW / 2;
      drawText(ctx, labels[idx], cx, cardY + 50, { font: fBody(19, 700), fill: '#d8b878', align: 'center', ls: state.lang === 'ko' ? 4 : 5 });
      drawText(ctx, hanjaLabels[idx], cx, cardY + 78, { font: fHanja(18, 500), fill: '#f2ebdb', align: 'center', alpha: 0.5 });

      var p = res.pillars[k];
      if (!p) {
        drawText(ctx, '?', cx, cardY + 188, { font: fHanja(92, 500), fill: '#f2ebdb', align: 'center', alpha: 0.5 });
        drawText(ctx, state.lang === 'ko' ? '시각 모름' : 'hour unknown', cx, cardY + 230, { font: fBody(20, 500), fill: '#f2ebdb', align: 'center', alpha: 0.55 });
        ctx.strokeStyle = 'rgba(242,235,219,.14)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x + 62, cardY + 258); ctx.lineTo(x + cardW - 62, cardY + 258); ctx.stroke();
        drawText(ctx, '—', cx, cardY + 352, { font: fHanja(80, 500), fill: '#f2ebdb', align: 'center', alpha: 0.35 });
        return;
      }
      var st = E.STEMS[p.stem], br = E.BRANCHES[p.branch];
      var sCol = E.ELEMENTS[st.element].color, bCol = E.ELEMENTS[br.element].color;
      drawText(ctx, st.h, cx, cardY + 186, { font: fHanja(96, 500), fill: '#f8f1e2', align: 'center' });
      drawText(ctx, stemRom(st) + ' · ' + elName(st.element), cx, cardY + 226, { font: fBody(21, 600), fill: sCol, align: 'center' });
      ctx.strokeStyle = 'rgba(242,235,219,.14)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + 62, cardY + 254); ctx.lineTo(x + cardW - 62, cardY + 254); ctx.stroke();
      drawText(ctx, br.h, cx, cardY + 352, { font: fHanja(92, 500), fill: '#f8f1e2', align: 'center' });
      drawText(ctx, branchRom(br) + ' · ' + elName(br.element), cx, cardY + 390, { font: fBody(21, 600), fill: bCol, align: 'center' });
      drawText(ctx, animalOf(p.branch), cx, cardY + 424, { font: fBody(20, 500), fill: '#f2ebdb', align: 'center', alpha: 0.55 });
    });

    // elements
    drawText(ctx, tx.elementsLabel, 84, 1320, { font: fBody(21, 700), fill: '#d8b878', ls: state.lang === 'ko' ? 3 : 5 });
    var pct = goldifyPct(res.elements);
    E.ELEMENT_ORDER.forEach(function (el, i) {
      var yy = 1378 + i * 45;
      var col = E.ELEMENTS[el].color;
      drawText(ctx, elName(el), 84, yy, { font: fBody(25, 600), fill: '#f2ebdb' });
      drawText(ctx, E.ELEMENTS[el].hanja, 190, yy, { font: fHanja(21, 500), fill: '#f2ebdb', alpha: 0.45 });
      // track
      roundRect(ctx, 252, yy - 13, 600, 12, 6);
      ctx.fillStyle = 'rgba(255,255,255,.08)';
      ctx.fill();
      var w = Math.max(pct[el] > 0 ? 10 : 0, 600 * pct[el] / 100);
      if (w > 0) {
        roundRect(ctx, 252, yy - 13, w, 12, 6);
        ctx.fillStyle = col;
        ctx.fill();
      }
      drawText(ctx, pct[el] + '%', 996, yy, { font: fBody(23, 600), fill: '#f2ebdb', align: 'right', alpha: 0.8 });
    });

    // 2027
    drawText(ctx, tx.forecastLabel, 84, 1650, { font: fBody(21, 700), fill: '#d8b878', ls: 2.5 });
    drawText(ctx, tx.wordLabel, 84, 1700, { font: fBody(21, 600), fill: '#f2ebdb', alpha: 0.6, ls: state.lang === 'ko' ? 1 : 3 });
    drawText(ctx, tx.word, 84, 1768, { font: fDisplay(state.lang === 'ko' ? 52 : 60, 600), fill: '#f8f1e2' });
    drawSpark(ctx, 1000, 1744, 14, '#f0d59e', 0.7);

    // footer
    ctx.strokeStyle = 'rgba(242,235,219,.14)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(84, 1806); ctx.lineTo(996, 1806); ctx.stroke();
    drawText(ctx, 'SAJU.', 84, 1858, { font: '600 34px ' + F_SERIF, fill: '#f2ebdb', ls: 2 });
    var foot = cfg.shareHandle ? cfg.shareHandle + ' · ' + (state.lang === 'ko' && cfg.shareFooterKo ? cfg.shareFooterKo : cfg.shareFooter)
      : (state.lang === 'ko' && cfg.shareFooterKo ? cfg.shareFooterKo : cfg.shareFooter);
    drawText(ctx, foot, 996, 1852, { font: fBody(20, 500), fill: '#f2ebdb', align: 'right', alpha: 0.55 });

    return c;
  }

  async function saveShareCard() {
    var chart = activeChart();
    if (!chart) return false;
    var isPet = state.mode === 'pet' && !!state.pet;
    try {
      var canvas = isPet ? await renderPetShareCardCanvas(state.pet) : await renderShareCardCanvas(chart);
      var blob = await new Promise(function (resolve) { canvas.toBlob(resolve, 'image/png'); });
      if (!blob) throw new Error('toBlob failed');
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      var st = E.STEMS[chart.dayMaster];
      a.href = url;
      if (isPet) {
        a.download = 'pet-saju-' + slugName(petDisplayName(state.pet), state.pet.species) + '-' + chart.input.year + pad2(chart.input.month) + pad2(chart.input.day) + '.png';
      } else {
        a.download = 'saju-' + st.rom.toLowerCase() + '-' + chart.input.year + pad2(chart.input.month) + pad2(chart.input.day) + '.png';
      }
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
      track('share_download', { lang: state.lang, dm: chart.dayMaster, mode: state.mode });
      return true;
    } catch (err) {
      return false;
    }
  }

  async function onShareClick() {
    if (!activeChart()) return;
    extTrack('saju_share_clicked');
    var btn = $('#share-btn');
    var label = btn ? btn.querySelector('span') : null;
    var idleKey = state.mode === 'pet' ? 'pet.result.shareBtn' : 'result.shareBtn';
    if (btn) btn.disabled = true;
    if (label) label.textContent = t('result.shareBusy');
    try {
      var ok = await saveShareCard();
      if (ok) {
        afterShareSuccess('share_card', state.mode === 'pet' ? 'pet.result.shareDone' : 'result.shareDone');
      } else {
        showToast(t('toast.shareFail'));
      }
    } finally {
      if (btn) btn.disabled = false;
      if (label) label.textContent = t(idleKey);
    }
  }

  /* ------------------------------------------------------------------ */
  /*  v1.1 — Share-to-unlock bonus card (4th tarot card)                   */
  /* ------------------------------------------------------------------ */
  function sajuSig(res) {
    if (!res || !res.pillars) return '';
    var p = res.pillars;
    var parts = ['year', 'month', 'day', 'hour'].map(function (k) {
      return p[k] ? p[k].stem + '.' + p[k].branch : '-';
    });
    return parts.join('_') + '_' + res.input.year + '-' + res.input.month + '-' + res.input.day + '-' + (res.input.hourKnown ? res.input.hour : 'x');
  }

  function shareUrl() {
    if (state.mode === 'pet') return location.origin + location.pathname + (cfg.petModeUrl || '?mode=pet');
    return location.origin + location.pathname;
  }

  function buildPetShareText(rec) {
    var ch = rec.chart, dom = petStrongest(ch);
    var pers = PET.persona[rec.species][dom];
    var fortune = PET.fortune2027[rec.species][dom];
    var pst = E.STEMS[ch.dayMaster], pdp = ch.pillars.day;
    var petUrl = location.origin + location.pathname + (cfg.petModeUrl || '?mode=pet');
    return t('share.pet', {
      species: petSpeciesLabel(rec.species), name: petDisplayName(rec),
      persona: L(pers.name), hanja: pst.h + E.BRANCHES[pdp.branch].h,
      stem: state.lang === 'ko' ? pst.ko : pst.rom, spirit: spiritName(dom),
      fortune: L(fortune), url: petUrl
    });
  }

  function buildShareText() {
    var url = shareUrl();
    if (state.mode === 'pet' && state.pet) return buildPetShareText(state.pet);
    if (state.saju) {
      var res = state.saju;
      var arch = E.ARCHETYPES[res.dayMaster];
      var st = E.STEMS[res.dayMaster];
      var spirit = spiritName(st.element);
      var word = L(arch.forecast.word);
      if (state.lang === 'ko') {
        return t('share.text', { arch: L(arch.name), stem: st.ko, h: st.h, rom: st.rom, spirit: spirit, word: word, url: url });
      }
      return t('share.text', { arch: L(arch.name), stem: st.h, rom: st.rom, spirit: spirit, word: word, url: url });
    }
    if (state.pet && state.pet.chart) return buildPetShareText(state.pet);
    var cards = state.tarot.picks.map(function (p) {
      var c = cardById(p.cardId);
      return state.lang === 'ko' ? c.nameKo : c.name;
    }).join(' · ') || 'SAJU.';
    return t('share.textTarot', { cards: cards, url: url });
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) { /* fall through to the legacy path */ }
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }

  function bonusState() {
    if (!state.bonus.unlocked) return 'locked';
    if (state.tarot.done && state.bonus.cardId != null) return 'revealed';
    return 'ready';
  }

  function bonusStorageKeyForMode() {
    return state.mode === 'pet' ? (cfg.petBonusStorageKey || 'saju_bonus_unlock_pet_v1') : cfg.bonusStorageKey;
  }

  function activeSig() {
    var chart = activeChart();
    if (!chart) return '';
    var sig = sajuSig(chart);
    if (state.mode === 'pet' && state.pet) sig += '|pet|' + state.pet.species + '|' + (state.pet.name || '');
    else sig += '|human';
    return sig;
  }

  function syncBonusForSaju() {
    var chart = activeChart();
    if (!chart) {
      // Nothing to read yet — just hide the bonus without touching stored records.
      state.bonus.unlocked = false;
      state.bonus.cardId = null;
      state.bonus.reversed = false;
      return;
    }
    var key = bonusStorageKeyForMode();
    var sig = activeSig();
    var rec = storeJson(key);
    if (sig && rec && rec.sig === sig) {
      state.bonus.unlocked = true;
    } else {
      state.bonus.unlocked = false;
      if (rec) { try { localStorage.removeItem(key); } catch (e) {} }
    }
    if (state.bonus.unlocked && state.tarot.done) {
      if (state.bonus.cardId == null) chooseBonus();
    } else if (!state.bonus.unlocked || !state.tarot.done) {
      state.bonus.cardId = null;
      state.bonus.reversed = false;
    }
  }

  function chooseBonus() {
    if (!state.bonus.unlocked || !state.tarot.done) return;
    if (state.bonus.cardId != null) return;
    var used = {};
    state.tarot.picks.forEach(function (p) { used[p.cardId] = true; });
    var pool = TAROT.cards.filter(function (c) { return !used[c.id]; });
    if (!pool.length) return;
    var c = pool[Math.floor(Math.random() * pool.length)];
    state.bonus.cardId = c.id;
    state.bonus.reversed = Math.random() < 0.32;
    track('bonus_reveal', { card: c.id + (state.bonus.reversed ? 'r' : 'u'), lang: state.lang });
  }

  function bonusSealHTML(isReady) {
    var lockSvg = isReady
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="10" rx="3"/><path d="M8.5 10.5V7.4a4 4 0 0 1 7.6-1.5"/><circle cx="12" cy="15.5" r="1.5" fill="currentColor" stroke="none"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="10" rx="3"/><path d="M8.5 10.5V7.2a3.7 3.7 0 0 1 7.4 0v3.3"/><circle cx="12" cy="15.5" r="1.5" fill="currentColor" stroke="none"/></svg>';
    return '<div class="bonus-seal' + (isReady ? ' is-ready' : '') + '">' +
      '<div class="bonus-seal-art" aria-hidden="true">' + TAROT.backSvg + '</div>' +
      '<span class="bonus-seal-ring" aria-hidden="true"></span>' +
      '<span class="bonus-seal-lock" aria-hidden="true">' + lockSvg + '</span>' +
      '<span class="bonus-seal-tag">' + esc(t(isReady ? 'bonus.tagReady' : 'bonus.tagLocked')) + '</span>' +
      '</div>';
  }

  function bonusInfoHTML(st) {
    if (st === 'revealed') {
      var c = cardById(state.bonus.cardId);
      var name = state.lang === 'ko' ? c.nameKo : c.name;
      var kw = state.lang === 'ko' ? c.keywordsKo : c.keywords;
      var meaning = state.bonus.reversed
        ? (state.lang === 'ko' ? c.reversedKo : c.reversed)
        : (state.lang === 'ko' ? c.uprightKo : c.upright);
      var _chart = activeChart();
      var el = _chart ? _chart.balanceElement : tarotEl(c.element).five;
      return '<p class="bonus-eyebrow"><span aria-hidden="true">✦</span>' + esc(t('bonus.revealEyebrow')) + '</p>' +
        '<div class="bonus-reveal-head">' +
          '<h3 class="bonus-title">' + esc(name) + ' <span class="bonus-roman">' + c.roman + '</span></h3>' +
          '<span class="badge ' + (state.bonus.reversed ? 'badge--rev' : 'badge--up') + '">' + esc(t(state.bonus.reversed ? 'tarot.reversed' : 'tarot.upright')) + '</span>' +
        '</div>' +
        '<p class="reading-kw bonus-kw">' + esc(kw.join(' · ')) + '</p>' +
        '<p class="bonus-text">' + esc(meaning) + '</p>' +
        '<p class="bonus-close"><span class="bonus-close-ico" aria-hidden="true">' + spiritImg(el) + '</span>' +
          '<span>' + esc(t('bonus.close', { spirit: spiritName(el), card: tarotElName(c.element) })) + '</span></p>';
    }
    if (st === 'ready') {
      return '<h3 class="bonus-title">' + esc(t('bonus.readyCopy')) + '</h3>' +
        '<p class="bonus-sub">' + esc(t('bonus.readySub')) + '</p>';
    }
    var noSaju = !activeChart();
    return '<h3 class="bonus-title">' + esc(t('bonus.lockedCopy')) + '</h3>' +
      '<p class="bonus-sub">' + esc(t('bonus.lockedSub')) + '</p>' +
      '<div class="bonus-actions">' +
        '<button type="button" id="bonus-share-btn" class="btn btn-gold"' + (noSaju ? ' disabled' : '') + '><span aria-hidden="true">↗</span><span>' + esc(t('bonus.share')) + '</span></button>' +
        '<button type="button" id="bonus-save-btn" class="btn btn-line"' + (noSaju ? ' disabled' : '') + '><span>' + esc(t('bonus.save')) + '</span></button>' +
      '</div>' +
      '<p class="bonus-hint">' + esc(t(noSaju ? 'bonus.needChart' : 'bonus.hint')) + '</p>';
  }

  function renderBonus(opts) {
    opts = opts || {};
    var box = $('#bonus');
    if (!box) return;
    var st = bonusState();
    box.setAttribute('data-state', st);

    var cardHtml;
    if (st === 'revealed') {
      var c = cardById(state.bonus.cardId);
      cardHtml = '<div class="slot-card-inner' + (state.bonus.reversed ? ' is-reversed' : '') + '">' + cardFaceHTML(c, state.bonus.reversed) + '</div>';
    } else {
      cardHtml = bonusSealHTML(st === 'ready');
    }
    if (opts.unsealing) cardHtml = bonusSealHTML(false);

    box.innerHTML =
      '<div class="bonus-card-col">' +
        '<p class="slot-label bonus-label"><span>04</span><b>' + esc(t('bonus.label')) + '</b></p>' +
        '<div class="bonus-card' + (opts.unsealing ? ' is-unsealing' : '') + '" id="bonus-card" role="img" aria-label="' + esc(st === 'revealed' ? t('bonus.cardAria') : t('bonus.sealedAria')) + '">' + cardHtml + '</div>' +
      '</div>' +
      '<div class="bonus-info">' + bonusInfoHTML(opts.unsealing ? 'locked' : st) + '</div>';
  }

  function unlockBonus(method, opts) {
    if (!activeChart()) return;
    opts = opts || {};
    if (state.bonus.unlocked) return;
    state.bonus.unlocked = true;
    try { localStorage.setItem(bonusStorageKeyForMode(), JSON.stringify({ sig: activeSig(), at: Date.now() })); } catch (e) {}
    track('bonus_unlock', { method: method, lang: state.lang });
    extTrack('saju_bonus_unlocked');
    if (opts.instant || prefersReducedMotion()) {
      if (state.tarot.done) chooseBonus();
      renderBonus();
      return;
    }
    // seal-break animation → then reveal (or wait for the 3-card draw)
    renderBonus({ unsealing: true });
    setTimeout(function () {
      if (state.tarot.done) chooseBonus();
      renderBonus();
    }, 900);
  }

  async function onBonusShare() {
    if (!activeChart()) { showToast(t('bonus.toastNeedChart')); return; }
    if (state.bonus.unlocked) return;
    track('bonus_share_click', { hasNativeShare: !!(navigator.share) });
    extTrack('saju_share_clicked');
    var method = await shareViaNativeOrCopy();
    if (method === 'aborted') return;
    if (!method) { showToast(t('toast.copyFail')); return; }
    afterShareSuccess(method, 'toast.bonusShared');
  }

  async function onBonusSave() {
    if (!activeChart()) { showToast(t('bonus.toastNeedChart')); return; }
    var btn = $('#bonus-save-btn');
    if (btn) btn.disabled = true;
    extTrack('saju_share_clicked');
    try {
      var ok = await saveShareCard();
      if (ok) {
        afterShareSuccess('share_card', 'toast.bonusUnlocked');
      } else {
        showToast(t('toast.shareFail'));
      }
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function initBonus() {
    var box = $('#bonus');
    if (!box) return;
    box.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('button') : null;
      if (!btn || btn.disabled) return;
      if (btn.id === 'bonus-share-btn') onBonusShare();
      else if (btn.id === 'bonus-save-btn') onBonusSave();
    });
    renderBonus();
  }

  /* ------------------------------------------------------------------ */
  /*  Tarot                                                                */
  /* ------------------------------------------------------------------ */
  var tarotPool = [];
  var tarotDeckBuilt = false;

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function deckCardHTML(n) {
    return '<button type="button" class="deck-card" data-deck="' + n + '" aria-label="' + esc(t('tarot.deckAria', { n: n + 1 })) + '">' +
      '<span class="deck-card-inner">' + TAROT.backSvg + '</span></button>';
  }

  function buildDeck() {
    var deck = $('#tarot-deck');
    if (!deck) return;
    deck.innerHTML = '';
    for (var i = 0; i < cfg.deckSize; i++) deck.insertAdjacentHTML('beforeend', deckCardHTML(i));
    deck.classList.remove('is-shuffling');
    void deck.offsetWidth;
    deck.classList.add('is-shuffling');
    tarotDeckBuilt = true;
  }

  function resetTarot(animate) {
    state.tarot = { picks: [], done: false };
    tarotPool = shuffle(TAROT.cards.map(function (c) { return c.id; }));
    buildDeck();
    var slots = $$('.slot');
    slots.forEach(function (slot) {
      slot.classList.remove('is-filled');
      var sc = slot.querySelector('.slot-card');
      if (sc) sc.innerHTML = '';
      var sr = slot.querySelector('.slot-reading');
      if (sr) sr.innerHTML = '';
    });
    var readings = $('#tarot-readings');
    if (readings) readings.innerHTML = '';
    var whisper = $('#tarot-whisper');
    if (whisper) whisper.innerHTML = '';
    var resetBtn = $('#tarot-reset');
    if (resetBtn) resetBtn.hidden = true;
    var hint = $('#pick-hint');
    if (hint) hint.textContent = t('tarot.pickDefault') + ' — ' + t('tarot.tapHint');
    state.bonus.cardId = null;
    state.bonus.reversed = false;
    renderBonus();
    if (animate) track('tarot_reset', {});
    initReveal();
  }

  function cardFaceHTML(card, reversed) {
    var name = state.lang === 'ko' ? card.nameKo : card.name;
    return '<div class="flip-inner">' +
      '<div class="face face-front" style="--el-c:' + tarotEl(card.element).color + '">' +
        '<span class="card-roman">' + card.roman + '</span>' +
        '<div class="card-art">' + card.art + '</div>' +
        '<span class="card-name">' + esc(name) + '</span>' +
      '</div>' +
      '<div class="face face-back">' + TAROT.backSvg + '</div>' +
      '</div>';
  }

  function onDeckPick(btn) {
    if (state.tarot.done || state.tarot.picks.length >= cfg.tarotPickCount) return;
    if (btn.disabled) return;
    btn.disabled = true;
    btn.classList.add('is-picked');

    var cardId = tarotPool[state.tarot.picks.length];
    var card = TAROT.cards.filter(function (c) { return c.id === cardId; })[0];
    var reversed = Math.random() < 0.32;
    var slotIdx = state.tarot.picks.length;
    state.tarot.picks.push({ cardId: cardId, reversed: reversed });

    var slot = $$('.slot')[slotIdx];
    var holder = slot.querySelector('.slot-card');
    holder.innerHTML = '<div class="slot-card-inner' + (reversed ? ' is-reversed' : '') + '">' + cardFaceHTML(card, reversed) + '</div>';
    holder.classList.add('flip-in');
    slot.classList.add('is-filled');

    var remaining = cfg.tarotPickCount - state.tarot.picks.length;
    if (remaining > 0) {
      updatePickHint();
    } else {
      state.tarot.done = true;
      var hint = $('#pick-hint');
      if (hint) hint.textContent = t('tarot.readEyebrow');
      setTimeout(function () {
        renderTarotReadings();
        if (state.bonus.unlocked) chooseBonus();
        renderBonus();
        var resetBtn = $('#tarot-reset');
        if (resetBtn) resetBtn.hidden = false;
        var readings = $('#tarot-readings');
        if (readings && readings.scrollIntoView) {
          setTimeout(function () { readings.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' }); }, 250);
        }
      }, prefersReducedMotion() ? 0 : 720);
      var payload = state.tarot.picks.map(function (p) { return p.cardId + (p.reversed ? 'r' : 'u'); });
      track('tarot_draw', { cards: payload.join(','), lang: state.lang, hasSaju: !!activeChart() });
    }
  }

  function updatePickHint() {
    var hint = $('#pick-hint');
    if (!hint || !state.tarot) return;
    if (!state.tarot.picks.length && !state.tarot.done) return; // default set by reset
    if (state.tarot.done) return;
    var remaining = cfg.tarotPickCount - state.tarot.picks.length;
    hint.textContent = t('tarot.pickN', { n: remaining });
  }

  function cardById(id) { return TAROT.cards.filter(function (c) { return c.id === id; })[0]; }

  function elementRelation(need, cardEl) {
    // how the card's element relates to what the chart needs
    if (need === cardEl) return 'same';
    if (E.GEN[cardEl] === need) return 'feeds';
    if (E.GEN[need] === cardEl) return 'draws';
    if (E.CTL[cardEl] === need) return 'pressure';
    if (E.CTL[need] === cardEl) return 'shapes';
    return 'same';
  }

  function whisperText() {
    var picks = state.tarot.picks;
    if (!picks.length) return '';
    var present = picks[1] || picks[0];
    var pcard = cardById(present.cardId);
    var posName = state.lang === 'ko' ? ['과거', '현재', '다음'][picks.indexOf(present)] : ['Past', 'Present', 'Next'][picks.indexOf(present)];
    var cardName = (state.lang === 'ko' ? pcard.nameKo : pcard.name);
    var cardEl = pcard.element;
    var cardElName = tarotElName(cardEl);
    var cardFive = tarotEl(cardEl).five;

    if (!activeChart()) {
      var kw = picks.map(function (p) {
        var c = cardById(p.cardId);
        var arr = state.lang === 'ko' ? c.keywordsKo : c.keywords;
        return arr[0];
      });
      var last = cardById(picks[picks.length - 1].cardId);
      var lastKw = state.lang === 'ko' ? last.keywordsKo : last.keywords;
      return t('tarot.thread', { a: kw[0], b: kw[1], c: kw[2], next: lastKw[0] }) + ' ' + t('tarot.threadEmpty');
    }
    var need = activeChart().balanceElement;
    var needName = state.lang === 'ko' ? E.ELEMENTS[need].ko : E.ELEMENTS[need].en;
    var rel = elementRelation(need, cardFive);
    return t('tarot.w.' + rel, { need: needName, card: cardElName, cardName: cardName });
  }

  function renderTarotReadings() {
    var wrap = $('#tarot-readings');
    if (!wrap) return;
    if (!state.tarot.picks.length) { wrap.innerHTML = ''; return; }
    var positions = [['tarot.past', '01'], ['tarot.present', '02'], ['tarot.next', '03']];
    var html = '<p class="eyebrow readings-eyebrow">' + esc(t('tarot.readEyebrow')) + '</p><div class="readings-grid">';
    state.tarot.picks.forEach(function (pick, i) {
      var c = cardById(pick.cardId);
      var name = state.lang === 'ko' ? c.nameKo : c.name;
      var kw = state.lang === 'ko' ? c.keywordsKo : c.keywords;
      var meaning = pick.reversed ? (state.lang === 'ko' ? c.reversedKo : c.reversed) : (state.lang === 'ko' ? c.uprightKo : c.upright);
      var elNameTxt = tarotElName(c.element);
      html += '<article class="reading reveal" style="--el-c:' + tarotEl(c.element).color + ';transition-delay:' + (i * 110) + 'ms">' +
        '<div class="reading-top"><span class="reading-pos">' + positions[i][1] + ' · ' + esc(t(positions[i][0])) + '</span>' +
        '<span class="badge ' + (pick.reversed ? 'badge--rev' : 'badge--up') + '">' + esc(t(pick.reversed ? 'tarot.reversed' : 'tarot.upright')) + '</span></div>' +
        '<div class="reading-main">' +
          '<div class="reading-art' + (pick.reversed ? ' is-reversed' : '') + '">' + c.art + '</div>' +
          '<div class="reading-body">' +
            '<h3>' + esc(name) + ' <span>' + c.roman + '</span></h3>' +
            '<p class="reading-kw">' + esc(kw.join(' · ')) + '</p>' +
            '<p class="reading-text">' + esc(meaning) + '</p>' +
            '<p class="reading-el"><i class="el-dot" style="--c:' + tarotEl(c.element).color + '"></i>' + esc(elNameTxt) + '</p>' +
          '</div>' +
        '</div>' +
      '</article>';
    });
    html += '</div>';

    var whisper = whisperText();
    if (whisper) {
      html += '<div class="whisper reveal" id="tarot-whisper"><p class="eyebrow">' + esc(t('tarot.whisperEyebrow')) + '</p><p class="whisper-line">' + esc(whisper) + '</p></div>';
    }
    wrap.innerHTML = html;
    initReveal();
    // force reveal for items already in viewport
    setTimeout(function () {
      $$('.reading.reveal', wrap).forEach(function (el) { el.classList.add('is-in'); });
      var w = $('#tarot-whisper'); if (w) w.classList.add('is-in');
    }, 80);
  }

  function initTarot() {
    var deck = $('#tarot-deck');
    if (!deck) return;
    deck.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.deck-card') : null;
      if (btn) onDeckPick(btn);
    });
    var resetBtn = $('#tarot-reset');
    if (resetBtn) resetBtn.addEventListener('click', function () { resetTarot(true); });
    resetTarot(false);
  }

  /* ------------------------------------------------------------------ */
  /*  Early-access modal + waitlist                                        */
  /* ------------------------------------------------------------------ */
  var lastFocus = null;

  function onUnlockClick() {
    track('unlock_click', { lang: state.lang, hasCheckout: !!cfg.checkoutUrl });
    if (cfg.checkoutUrl) { window.location.href = cfg.checkoutUrl; return; }
    openModal();
  }

  function openModal() {
    var m = $('#unlock-modal');
    if (!m) return;
    lastFocus = document.activeElement;
    m.hidden = false;
    state.modalOpen = true;
    document.body.classList.add('modal-open');
    // reset to form state
    var form = $('#waitlist-form');
    if (form) form.hidden = false;
    var success = $('#waitlist-success');
    if (success) success.hidden = true;
    var err = $('#waitlist-error'); if (err) err.hidden = true;
    requestAnimationFrame(function () { m.classList.add('is-open'); });
    setTimeout(function () { var em = $('#waitlist-email'); if (em) em.focus(); }, 60);
  }

  function closeModal() {
    var m = $('#unlock-modal');
    if (!m || m.hidden) return;
    m.classList.remove('is-open');
    state.modalOpen = false;
    document.body.classList.remove('modal-open');
    setTimeout(function () { m.hidden = true; }, 220);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function updateModalTexts() {
    // static texts handled by data-i18n; dynamic states here
    var st = $('#waitlist-success-text');
    if (st) st.textContent = t(cfg.waitlistEndpoint ? 'modal.successBody' : 'modal.successLocal');
    var err = $('#waitlist-error');
    if (err && !err.hidden) err.textContent = t('modal.errEmail');
  }

  function initModal() {
    var m = $('#unlock-modal');
    if (!m) return;
    var closeBtns = $$('[data-close-modal]', m);
    closeBtns.forEach(function (b) { b.addEventListener('click', closeModal); });
    m.addEventListener('click', function (e) { if (e.target === m) closeModal(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && state.modalOpen) closeModal();
    });
    var form = $('#waitlist-form');
    if (form) form.addEventListener('submit', submitWaitlist);
  }

  async function submitWaitlist(e) {
    e.preventDefault();
    var input = $('#waitlist-email');
    var err = $('#waitlist-error');
    var btn = $('#waitlist-submit');
    var email = (input.value || '').trim();
    if (err) { err.hidden = true; err.textContent = ''; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      if (err) { err.textContent = t('modal.errEmail'); err.hidden = false; }
      track('waitlist_invalid', {});
      input.focus();
      return;
    }
    var body = { email: email, source: 'k-saju-global', lang: state.lang, ts: new Date().toISOString() };
    var labelSpan = btn ? btn.querySelector('span') : null;
    if (btn) btn.disabled = true;
    if (labelSpan) labelSpan.textContent = t('modal.sending');
    var sent = false;
    if (cfg.waitlistEndpoint) {
      try {
        var r = await fetch(cfg.waitlistEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(body)
        });
        if (!r.ok) throw new Error('http ' + r.status);
        sent = true;
      } catch (ex) {
        if (err) { err.textContent = t('modal.errSend'); err.hidden = false; }
        if (btn) btn.disabled = false;
        if (labelSpan) labelSpan.textContent = t('modal.submit');
        return;
      }
    }
    // always keep a local copy for the 7-day test
    try {
      var list = storeJson(cfg.waitlistStorageKey) || [];
      if (!Array.isArray(list)) list = [];
      list.push(body);
      localStorage.setItem(cfg.waitlistStorageKey, JSON.stringify(list));
    } catch (ex) {}
    track('waitlist_submit', { endpoint: !!cfg.waitlistEndpoint, sent: sent });
    extTrack('saju_waitlist_submit');
    if (btn) btn.disabled = false;
    if (labelSpan) labelSpan.textContent = t('modal.submit');
    var form = $('#waitlist-form');
    if (form) form.hidden = true;
    var success = $('#waitlist-success');
    var st = $('#waitlist-success-text');
    if (st) st.textContent = t(cfg.waitlistEndpoint ? 'modal.successBody' : 'modal.successLocal');
    if (success) success.hidden = false;
  }

  /* ------------------------------------------------------------------ */
  /*  v1.3 — Pet Saju 🐾                                                   */
  /* ------------------------------------------------------------------ */
  var PAW_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><ellipse cx="6.2" cy="9.5" rx="1.9" ry="2.5" transform="rotate(-18 6.2 9.5)"/><ellipse cx="10" cy="5.6" rx="1.9" ry="2.6" transform="rotate(-6 10 5.6)"/><ellipse cx="14" cy="5.6" rx="1.9" ry="2.6" transform="rotate(6 14 5.6)"/><ellipse cx="17.8" cy="9.5" rx="1.9" ry="2.5" transform="rotate(18 17.8 9.5)"/><path d="M12 10.6c-3.2 0-6 2.9-6 5.9 0 1.9 1.5 3 3.2 3 1 0 1.9-.5 2.8-.5s1.8.5 2.8.5c1.7 0 3.2-1.1 3.2-3 0-3-2.8-5.9-6-5.9z"/></svg>';

  var PET_CARE_ICONS = {
    walk: '<svg viewBox="0 0 24 24" fill="currentColor">' + PAW_SVG.replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M5 10.2c3.2 1.2 5 3.6 6 8.3M19 10.2c-3.1 1.2-5.1 3.6-6 8.3M4.3 13.6h15.4"/></svg>',
    rest: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M19.5 14.8A8 8 0 0 1 9.2 4.5a8 8 0 1 0 10.3 10.3z"/></svg>',
    treat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 4a8 8 0 1 0 8 8c0-.6-.1-1-.3-1.6a3 3 0 0 1-3.6-3.6A5.6 5.6 0 0 0 12 4z"/><circle cx="9.5" cy="11" r="1" fill="currentColor" stroke="none"/><circle cx="13.5" cy="10.2" r="1" fill="currentColor" stroke="none"/><circle cx="11.5" cy="14.5" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="14.2" r="1" fill="currentColor" stroke="none"/></svg>'
  };

  /** The chart the visitor is currently reading: pet chart in Pet mode, human chart otherwise. */
  function activeChart() {
    return state.mode === 'pet' ? (state.pet ? state.pet.chart : null) : state.saju;
  }

  function petSpeciesLabel(sp) {
    var d = PET && PET.species[sp];
    if (!d) return sp;
    return state.lang === 'ko' ? d.ko : d.en;
  }

  function petDisplayName(rec) {
    if (!rec) return '';
    if (rec.name) return rec.name;
    var d = PET && PET.species[rec.species];
    if (!d) return state.lang === 'ko' ? '이름 모를 아이' : 'Mystery Pet';
    return state.lang === 'ko' ? d.defaultName.ko : d.defaultName.en;
  }

  function slugName(name, fallback) {
    var s = String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return s || fallback || 'pet';
  }

  function petPct(res) {
    var order = E.ELEMENT_ORDER, total = 0, src = res.weighted || res.elements;
    order.forEach(function (k) { total += (src[k] || 0); });
    if (!total) total = 1;
    var out = {};
    order.forEach(function (k) { out[k] = Math.round((src[k] || 0) / total * 100); });
    return out;
  }

  function petStrongest(res) {
    if (res.dominant && E.ELEMENTS[res.dominant]) return res.dominant;
    var src = res.weighted || res.elements, best = 'earth', bv = -1;
    E.ELEMENT_ORDER.forEach(function (k) { if ((src[k] || 0) > bv) { bv = src[k] || 0; best = k; } });
    return best;
  }

  /* ---------- URL · mode (?mode=pet / #pet) ---------- */
  function readModeFromUrl() {
    try {
      var q = new URLSearchParams(location.search).get('mode');
      if (q === 'pet' || location.hash === '#pet') return 'pet';
    } catch (e) {}
    return 'human';
  }

  function writeModeToUrl(mode) {
    try {
      var u = new URL(location.href);
      if (mode === 'pet') u.searchParams.set('mode', 'pet'); else u.searchParams.delete('mode');
      if (u.hash === '#pet') u.hash = '';
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (e) {}
  }

  function applyModeCopy() {
    var isPet = state.mode === 'pet';
    var ey = $('#saju-eyebrow'), ti = $('#saju-title'), su = $('#saju-sub');
    if (ey) ey.innerHTML = t(isPet ? 'saju.petEyebrow' : 'saju.eyebrow');
    if (ti) ti.innerHTML = t(isPet ? 'saju.petTitle' : 'saju.title');
    if (su) su.innerHTML = t(isPet ? 'saju.petSub' : 'saju.sub');
    document.body.classList.toggle('mode-pet', isPet);
    document.title = isPet ? t('title.pet') : (state.lang === 'ko'
      ? 'SAJU. — 한국 사주와 타로, 단 몇 초 만에'
      : 'SAJU. — Korean Four Pillars & Tarot, instantly decoded');
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', t(isPet ? 'desc.pet' : 'desc.human'));
    $$('.mode-tab').forEach(function (b) {
      var on = b.getAttribute('data-mode') === state.mode;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $$('[data-mode-link]').forEach(function (a) {
      if (a.getAttribute('data-mode-link') === state.mode) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  function clearResult() {
    var root = $('#result-root');
    if (!root) return;
    root.hidden = true;
    root.innerHTML = '';
  }

  function showPetFormError(msg) {
    var el = $('#pet-form-error');
    if (!el) return;
    if (!msg) { el.hidden = true; el.textContent = ''; return; }
    el.textContent = msg;
    el.hidden = false;
  }

  function setMode(mode, opts) {
    opts = opts || {};
    if (mode !== 'pet') mode = 'human';
    var changed = state.mode !== mode;
    state.mode = mode;
    if (!opts.skipUrl) writeModeToUrl(mode);
    var isPet = mode === 'pet';
    var hf = $('#saju-form'), pf = $('#pet-form');
    if (hf) hf.hidden = isPet;
    if (pf) pf.hidden = !isPet;
    applyModeCopy();
    showFormError('');
    showPetFormError('');
    hideDailyLimit();
    if (changed) { state.bonus.cardId = null; state.bonus.reversed = false; }
    if (isPet) {
      if (state.pet) renderPetResult(state.pet, { scroll: false });
      else clearResult();
    } else {
      if (state.saju) renderSaju(state.saju, { scroll: false });
      else clearResult();
    }
    syncBonusForSaju();
    renderBonus();
    renderQuota();
    if (state.tarot.picks.length) renderTarotReadings();
    if (!opts.initial && changed) track('mode_switch', { mode: mode });
  }

  function initMode() {
    var sw = $('#mode-switch');
    if (sw) {
      sw.addEventListener('click', function (e) {
        var btn = e.target && e.target.closest ? e.target.closest('.mode-tab') : null;
        if (btn) setMode(btn.getAttribute('data-mode'));
      });
      sw.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        var next = state.mode === 'pet' ? 'human' : 'pet';
        setMode(next);
        var tb = $('#mode-tab-' + next);
        if (tb) tb.focus();
      });
    }
    $$('[data-mode-link]').forEach(function (a) {
      a.addEventListener('click', function () { setMode(a.getAttribute('data-mode-link') || 'human'); });
    });
  }

  /* ---------- Pet form (species · name · birthday · optional hour) ---------- */
  var petFormInitDone = false;

  function fillPetYearMonth() {
    var ySel = $('#p-year'), mSel = $('#p-month');
    if (!ySel || !mSel) return;
    var cy = ySel.value, cm = mSel.value;
    var maxYear = new Date().getFullYear();
    var ys = [['', t('form.phYear')]];
    for (var y = maxYear; y >= 1990; y--) ys.push([String(y), String(y)]);
    ySel.innerHTML = ys.map(function (it) { return '<option value="' + esc(it[0]) + '">' + esc(it[1]) + '</option>'; }).join('');
    ySel.value = cy || '';
    var ms = [['', t('form.phMonth')]];
    var mNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    for (var m = 1; m <= 12; m++) ms.push([String(m), state.lang === 'ko' ? m + '월' : mNames[m - 1]]);
    mSel.innerHTML = ms.map(function (it) { return '<option value="' + esc(it[0]) + '">' + esc(it[1]) + '</option>'; }).join('');
    mSel.value = cm || '';
  }

  function populatePetDayOptions() {
    var ySel = $('#p-year'), mSel = $('#p-month'), daySel = $('#p-day');
    if (!ySel || !mSel || !daySel) return;
    var y = Number(ySel.value), m = Number(mSel.value);
    var cur = daySel.value;
    var max = (y && m) ? new Date(Date.UTC(y, m, 0)).getUTCDate() : 31;
    var items = [['', t('form.phDay')]];
    for (var d = 1; d <= max; d++) items.push([String(d), String(d)]);
    daySel.innerHTML = items.map(function (it) { return '<option value="' + esc(it[0]) + '">' + esc(it[1]) + '</option>'; }).join('');
    if (cur && Number(cur) <= max) daySel.value = cur; else daySel.value = '';
  }

  function populatePetHourOptions() {
    var sel = $('#p-hour');
    if (!sel) return;
    var cur = sel.value || 'unknown';
    var items = [['unknown', t('pet.form.hourUnknownOpt')]];
    for (var h = 0; h < 24; h++) {
      var b = E.BRANCHES[Math.floor(((h + 1) % 24) / 2)];
      var label = pad2(h) + ':00 — ' + (state.lang === 'ko' ? b.ko + '시(' + b.animalKo + ')' : b.h + ' ' + b.animal + ' hour');
      items.push([String(h), label]);
    }
    sel.innerHTML = items.map(function (it) { return '<option value="' + esc(it[0]) + '">' + esc(it[1]) + '</option>'; }).join('');
    sel.value = cur;
  }

  function initPetForm() {
    if (petFormInitDone) return;
    var form = $('#pet-form');
    if (!form) return;
    petFormInitDone = true;
    fillPetYearMonth();
    populatePetDayOptions();
    populatePetHourOptions();
    $('#p-year').addEventListener('change', populatePetDayOptions);
    $('#p-month').addEventListener('change', populatePetDayOptions);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      submitPet();
    });
  }

  function submitPet() {
    var spEl = $('input[name="pet-species"]:checked');
    var species = spEl && spEl.value === 'cat' ? 'cat' : 'dog';
    var nameEl = $('#p-name');
    var name = nameEl ? nameEl.value.replace(/\s+/g, ' ').trim().slice(0, 24) : '';
    var year = $('#p-year').value, month = $('#p-month').value, day = $('#p-day').value;
    var hourVal = $('#p-hour').value;
    showPetFormError('');
    if (!year || !month || !day) {
      showPetFormError(t('pet.form.errDate'));
      if (!year) $('#p-year').focus(); else if (!month) $('#p-month').focus(); else $('#p-day').focus();
      return;
    }
    var hourKnown = hourVal !== 'unknown' && hourVal !== '';
    var input = { year: Number(year), month: Number(month), day: Number(day), hour: hourKnown ? Number(hourVal) : 0, hourKnown: hourKnown, gender: 'none' };
    // Future check (KST date)
    var nowKst = new Date(Date.now() + E.KST_OFFSET_MS);
    var ymd = input.year * 10000 + input.month * 100 + input.day;
    var nowYmd = nowKst.getUTCFullYear() * 10000 + (nowKst.getUTCMonth() + 1) * 100 + nowKst.getUTCDate();
    if (ymd > nowYmd) { showPetFormError(t('pet.form.errFuture')); return; }
    var dim = new Date(Date.UTC(input.year, input.month, 0)).getUTCDate();
    if (input.day > dim) { showPetFormError(t('pet.form.errInvalid')); return; }

    // v1.2 quota is shared by Human and Pet readings: 1 free + 1 via share = 2/day
    var ds = dailyStatus();
    if (!ds.canRead) {
      showPetFormError('');
      track('daily_limit_hit', { used: ds.used, mode: ds.mode, lang: state.lang, reading: 'pet' });
      extTrack('saju_daily_limit_hit');
      showDailyLimit();
      return;
    }

    var res;
    try { res = E.computeSaju(input); }
    catch (err) { showPetFormError(t('pet.form.errInvalid')); return; }

    state.pet = { v: 1, chart: res, species: species, name: name };
    try { localStorage.setItem(cfg.petStorageKey, JSON.stringify(state.pet)); } catch (e) {}
    consumeReading();
    hideDailyLimit();
    state.bonus.cardId = null;
    state.bonus.reversed = false;
    syncBonusForSaju();
    renderPetResult(state.pet, { scroll: true });
    if (state.tarot.picks.length) renderTarotReadings();
    track('pet_saju_generate', { species: species, dm: res.dayMaster, dominant: res.dominant, lang: state.lang });
    extTrack('saju_pet_reading_completed');
  }

  /* ---------- Pet result renderer ---------- */
  function renderPetResult(rec, opts) {
    opts = opts || {};
    var root = $('#result-root');
    if (!root || !rec || !rec.chart) return;
    var res = rec.chart;
    var sp = rec.species === 'cat' ? 'cat' : 'dog';
    var ko = state.lang === 'ko';
    var domEl = petStrongest(res);
    var pers = PET.persona[sp][domEl];
    var fort = PET.fortune2027[sp][domEl];
    var pct = petPct(res);
    var title = petDisplayName(rec);
    var st = E.STEMS[res.dayMaster];
    var dp = res.pillars.day;
    var dayHanja = st.h + E.BRANCHES[dp.branch].h;
    var inp = res.input;
    var dateTxt = fmtDate(inp);
    var timeTxt = inp.hourKnown && inp.hour !== null ? ' ' + pad2(inp.hour) + ':00' : '';
    var sub = ko
      ? petSpeciesLabel(sp) + ' · ' + dateTxt + (timeTxt ? ' ' + timeTxt + '생' : '생') + ' · ' + animalOf(res.zodiac) + '띠 · 일주 ' + dayHanja + '(' + st.ko + ')'
      : petSpeciesLabel(sp) + ' · Born ' + dateTxt + (timeTxt ? ',' + timeTxt : '') + ' · Year of the ' + animalOf(res.zodiac) + ' · Day Pillar ' + dayHanja + ' (' + st.rom + ')';
    var hourUnknown = !res.pillars.hour;

    // Balance lead (weighted % so it always agrees with the strongest element)
    var order = E.ELEMENT_ORDER.slice().sort(function (a, b) { return (res.weighted[b] || 0) - (res.weighted[a] || 0); });
    var leadDom = order[0], second = order[1];
    var secondTxt = (res.weighted[second] || 0) > 0 ? t('result.second', { el: elName(second), pct: pct[second] }) : '';
    var lead = (res.weighted[second] || 0) > 0
      ? t('result.lead', { dom: elName(leadDom), pct: pct[leadDom], second: secondTxt })
      : t('result.leadSolo', { dom: elName(leadDom), pct: pct[leadDom] });
    var missing = E.ELEMENT_ORDER.filter(function (k) { return (res.elements[k] || 0) === 0; });
    var gap = missing.length ? t('result.gap', { list: missing.map(elName).join(', ') }) : t('result.nogap');
    var askEl = E.ELEMENTS[res.balanceElement] || E.ELEMENTS[domEl];
    var askTxt = t('pet.result.ask', {
      el: elName(res.balanceElement), color: askEl.colorName[state.lang], dir: askEl.direction[state.lang]
    });
    var luckyEl = E.ELEMENTS[res.balanceElement] || E.ELEMENTS[domEl];
    var luckySpot = ko ? luckyEl.direction.ko + ' 창가' : luckyEl.direction.en + ' window';
    var mood = PET.mood2027[domEl] || PET.mood2027[res.balanceElement];

    var careTitles = PET.careTitles[sp];
    var careTips = PET.care[sp][domEl];
    var careKeys = ['walk', 'play', 'rest', 'treat'];

    var careTiles = careKeys.map(function (k, i) {
      var tip = careTips[k], tt = careTitles[k];
      return '<article class="fc-tile pet-care-tile">' +
        '<span class="fc-ico" aria-hidden="true">' + PET_CARE_ICONS[k] + '</span>' +
        '<h4>' + esc(L(tt)) + '</h4>' +
        '<p>' + esc(L(tip)) + '</p>' +
      '</article>';
    }).join('');

    var html = '' +
      '<div class="result pet-result reveal">' +
        '<header class="result-head">' +
          '<span class="pet-species-chip">' + PAW_SVG + esc(petSpeciesLabel(sp)) + '</span>' +
          '<p class="eyebrow">' + esc(t('pet.result.eyebrow')) + '</p>' +
          '<h2 class="result-title">' + esc(title) + '</h2>' +
          '<p class="result-sub">' + esc(sub) + '</p>' +
        '</header>' +

        '<div class="quota quota--result" id="daily-quota-result" data-mode="free"></div>' +

        '<div class="pillars" role="list" aria-label="Four pillars">' +
          pillarCard('year', res.pillars.year, res, false, false) +
          pillarCard('month', res.pillars.month, res, false, false) +
          pillarCard('day', res.pillars.day, res, true, false) +
          pillarCard('hour', res.pillars.hour, res, false, hourUnknown) +
        '</div>' +

        '<div class="pet-hero glass reveal" style="--c:' + E.ELEMENTS[domEl].color + '">' +
          '<div class="pet-hero-medal">' +
            '<span class="pet-hero-halo" aria-hidden="true"></span>' +
            '<span class="pet-hero-blob" aria-hidden="true">' + spiritImg(domEl) + '</span>' +
            '<p class="pet-hero-el">' + esc(spiritName(domEl)) + '<small>' + esc(t('pet.result.dominantPct', { el: elName(domEl), pct: pct[domEl] })) + '</small></p>' +
          '</div>' +
          '<div class="pet-hero-body">' +
            '<p class="eyebrow">' + esc(t('pet.result.dominantEyebrow')) + '</p>' +
            '<h3>' + esc(L(pers.name)) + '<span class="pet-el-pill">' + esc(elFull(domEl)) + '</span></h3>' +
            '<p class="pet-tagline">“' + esc(L(pers.tagline)) + '”</p>' +
            '<p class="pet-text">' + esc(L(pers.text)) + '</p>' +
            '<ul class="chips">' + pers.keywords[state.lang].map(function (k) { return '<li>' + esc(k) + '</li>'; }).join('') + '</ul>' +
            '<p class="pet-stem-note"><b>' + esc(t('pet.result.stemLabel')) + '</b>' + esc(L(PET.stemVibe[res.dayMaster])) + '</p>' +
          '</div>' +
        '</div>' +

        '<div class="balance glass reveal">' +
          '<div class="balance-chart">' + radarSVG(res.weighted || res.elements) + '</div>' +
          '<div class="balance-info">' +
            '<p class="eyebrow">' + esc(t('result.balanceEyebrow')) + '</p>' +
            '<h3>' + esc(t('result.balanceTitle')) + '</h3>' +
            '<p class="balance-lead">' + esc(lead + gap) + '</p>' +
            '<ul class="el-bars">' +
              E.ELEMENT_ORDER.map(function (k) {
                var p = pct[k];
                return '<li class="el-row" style="--c:' + E.ELEMENTS[k].color + '">' +
                  '<span class="el-name">' + esc(elName(k)) + ' <b>' + E.ELEMENTS[k].hanja + '</b></span>' +
                  '<span class="el-track"><span class="el-fill" data-w="' + p + '" style="width:0%"></span></span>' +
                  '<span class="el-pct">' + p + '%</span>' +
                  '</li>';
              }).join('') +
            '</ul>' +
            '<p class="balance-note"><span class="str-chip">' + esc(t('pet.result.chipStrong', { el: elName(domEl) })) + '</span>' + esc(askTxt) + '</p>' +
          '</div>' +
        '</div>' +

        '<div class="forecast pet-forecast reveal">' +
          '<div class="forecast-head">' +
            '<p class="eyebrow">' + esc(t('pet.result.fcEyebrow')) + '</p>' +
            '<h3>' + esc(t('result.fcTitle')) + ' <span class="hanja">' + esc(t('result.fcHanja')) + '</span></h3>' +
            '<p class="pet-fortune">' + esc(L(fort)) + '</p>' +
            '<ul class="pet-lucky-row">' +
              '<li><span class="swatch" style="--c:' + luckyEl.swatch + '"></span>' + esc(t('pet.result.luckyColor')) + ' — <b>' + esc(luckyEl.colorName[state.lang]) + '</b></li>' +
              '<li>' + esc(t('pet.result.luckySpot')) + ' — <b>' + esc(luckySpot) + '</b></li>' +
              '<li>' + esc(t('pet.result.luckyMood')) + ' — <b>' + esc(L(mood)) + '</b></li>' +
            '</ul>' +
          '</div>' +
          '<div class="pet-care-head">' +
            '<p class="eyebrow">' + esc(t('pet.result.careEyebrow')) + '</p>' +
            '<h4>' + esc(t('pet.result.careTitle', { name: title })) + '</h4>' +
          '</div>' +
          '<div class="forecast-grid pet-care-grid">' + careTiles + '</div>' +
        '</div>' +

        '<div class="result-actions reveal">' +
          '<button type="button" id="share-btn" class="btn btn-gold btn-lg"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0l-4-4m4 4l4-4M5 19h14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg><span>' + esc(t('pet.result.shareBtn')) + '</span></button>' +
          '<a class="btn btn-line btn-lg" href="#tarot">' + esc(t('result.tarotCta')) + ' →</a>' +
        '</div>' +
        '<p class="pet-disclaimer reveal">' + esc(t('pet.result.disclaimer')) + '</p>' +

        '<div class="premium reveal" id="premium">' +
          '<div class="premium-head">' +
            '<p class="eyebrow">' + esc(t('pet.premium.eyebrow')) + '</p>' +
            '<h3>' + esc(t('pet.premium.title')) + '</h3>' +
            '<p class="premium-sub">' + esc(t('pet.premium.sub')) + '</p>' +
          '</div>' +
          '<div class="premium-grid">' +
            premiumCard('pet.premium.c1t', 'pet.premium.c1d', ['pet.premium.prev1a', 'pet.premium.prev1b', 'pet.premium.prev1c'], '') +
            premiumCard('pet.premium.c2t', 'pet.premium.c2d', ['pet.premium.prev2a', 'pet.premium.prev2b', 'pet.premium.prev2c'], '') +
            premiumCard('pet.premium.c3t', 'pet.premium.c3d', ['pet.premium.prev3a', 'pet.premium.prev3b', 'pet.premium.prev3c'], '') +
          '</div>' +
          '<div class="premium-cta">' +
            '<button type="button" id="unlock-btn" class="btn btn-gold btn-xl">' + esc(t('pet.premium.unlock')) + '</button>' +
            '<p class="premium-fine">' + esc(t('premium.fine')) + '</p>' +
            '<p class="premium-note">' + esc(t('premium.note')) + '</p>' +
          '</div>' +
        '</div>' +
      '</div>';

    root.innerHTML = html;
    root.hidden = false;

    var shareBtn = $('#share-btn', root);
    if (shareBtn) shareBtn.addEventListener('click', onShareClick);
    var unlock = $('#unlock-btn', root);
    if (unlock) unlock.addEventListener('click', onUnlockClick);

    initReveal();
    requestAnimationFrame(function () {
      setTimeout(function () {
        $$('.el-fill', root).forEach(function (f) { f.style.width = (f.getAttribute('data-w') || 0) + '%'; });
      }, 120);
    });
    observePaywall();
    renderBonus();
    renderQuota();

    if (opts.scroll) {
      setTimeout(function () {
        var target = $('#result-root');
        if (target && target.scrollIntoView) target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      }, 60);
    }
  }

  /* ---------- Pet share card (canvas 1080 × 1920, no emoji glyphs) ---------- */
  function petTextFitSize(ctx, text, weight, family, baseSize, maxWidth, minSize) {
    var size = baseSize;
    ctx.save();
    ctx.font = weight + ' ' + size + 'px ' + family;
    var w = ctx.measureText(text).width;
    if (w > maxWidth) size = Math.max(minSize || 36, Math.floor(size * maxWidth / w));
    ctx.restore();
    return size;
  }

  function wrapCanvasLines(ctx, text, maxWidth) {
    var words = String(text || '').split(/\s+/).filter(Boolean);
    var lines = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var test = cur ? cur + ' ' + words[i] : words[i];
      if (!cur || ctx.measureText(test).width <= maxWidth) cur = test;
      else { lines.push(cur); cur = words[i]; }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function drawPaw(ctx, x, y, s, rot, color, alpha) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot || 0);
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.fillStyle = color || '#f0d59e';
    ctx.beginPath(); ctx.ellipse(0, s * 0.30, s * 0.56, s * 0.44, 0, 0, Math.PI * 2); ctx.fill();
    var toes = [[-0.58, -0.10, -0.38, 0.18, 0.24], [-0.22, -0.50, -0.12, 0.18, 0.25], [0.22, -0.50, 0.12, 0.18, 0.25], [0.58, -0.10, 0.38, 0.18, 0.24]];
    toes.forEach(function (t) {
      ctx.save(); ctx.translate(t[0] * s, t[1] * s); ctx.rotate(t[2]);
      ctx.beginPath(); ctx.ellipse(0, 0, s * t[3], s * t[4], 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  }

  async function renderPetShareCardCanvas(rec) {
    await ensureFonts();
    var res = rec.chart;
    var sp = rec.species === 'cat' ? 'cat' : 'dog';
    var ko = state.lang === 'ko';
    var W = 1080, H = 1920;
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var ctx = c.getContext('2d');

    var domEl = petStrongest(res);
    var pers = PET.persona[sp][domEl];
    var fortune = PET.fortune2027[sp][domEl];
    var pct = petPct(res);
    var st = E.STEMS[res.dayMaster];
    var br = E.BRANCHES[res.pillars.day.branch];
    var dayHanja = st.h + br.h;
    var inp = res.input;
    var dateStr = fmtDate(inp);
    var hasTime = inp.hourKnown && inp.hour !== null;
    var timeStr = hasTime ? (ko ? ' ' + pad2(inp.hour) + ':00' : ' · ' + pad2(inp.hour) + ':00') : '';
    var petName = petDisplayName(rec);
    var speciesTxt = petSpeciesLabel(sp);
    var metaTxt = ko
      ? speciesTxt + ' · ' + dateStr + timeStr + '생 · ' + animalOf(res.zodiac) + '띠'
      : speciesTxt.toUpperCase() + ' · Born ' + dateStr + timeStr + ' · Year of the ' + animalOf(res.zodiac);

    /* background */
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0a0c20'); g.addColorStop(0.48, '#121735'); g.addColorStop(1, '#070811');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var rg = ctx.createRadialGradient(820, 320, 0, 820, 320, 820);
    rg.addColorStop(0, 'rgba(240,213,158,.28)'); rg.addColorStop(0.36, 'rgba(240,213,158,.08)'); rg.addColorStop(1, 'rgba(240,213,158,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    rg = ctx.createRadialGradient(110, 1740, 0, 110, 1740, 760);
    rg.addColorStop(0, 'rgba(96,124,220,.16)'); rg.addColorStop(1, 'rgba(96,124,220,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);

    /* stars seeded by the pet — the same pet always gets the same sky */
    var seed = 7, seedStr = petName + '|' + sp + '|' + inp.year + '-' + inp.month + '-' + inp.day;
    for (var si = 0; si < seedStr.length; si++) seed = (seed * 31 + seedStr.charCodeAt(si)) >>> 0;
    var rand = mulberry32(seed || 7);
    for (var i = 0; i < 240; i++) {
      var sx = rand() * W, sy = rand() * H, sr = rand() * 1.7 + 0.4;
      ctx.fillStyle = 'rgba(242,235,219,' + (rand() * 0.55 + 0.12).toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
    }
    drawSpark(ctx, 150, 248, 13, '#f0d59e', 0.75);
    drawSpark(ctx, 905, 610, 10, '#f0d59e', 0.5);
    drawSpark(ctx, 120, 700, 9, '#f0d59e', 0.45);
    drawSpark(ctx, 990, 1010, 10, '#f0d59e', 0.45);
    /* drifting paw prints (canvas-drawn, never an emoji glyph) */
    drawPaw(ctx, 190, 470, 30, -0.5, '#f0d59e', 0.16);
    drawPaw(ctx, 300, 560, 22, -0.25, '#f0d59e', 0.11);
    drawPaw(ctx, 880, 470, 28, 0.45, '#f0d59e', 0.15);
    drawPaw(ctx, 790, 580, 20, 0.2, '#f0d59e', 0.1);
    drawPaw(ctx, 130, 1570, 24, -0.4, '#f0d59e', 0.12);
    drawPaw(ctx, 975, 1596, 20, 0.4, '#f0d59e', 0.1);

    drawMoon(ctx, 830, 300, 150);

    /* top bar */
    drawText(ctx, 'SAJU.', 84, 148, { font: '600 68px ' + F_SERIF, fill: '#f2ebdb', ls: 3 });
    drawPaw(ctx, 104, 189, 15, 0.2, '#d8b878', 0.95);
    drawText(ctx, ko ? '댕냥이 사주' : 'PET SAJU', 130, 196, { font: fBody(20, 700), fill: '#d8b878', ls: ko ? 5 : 7 });
    drawText(ctx, ko ? '아이의 사주 · 四柱' : 'THEIR FOUR PILLARS · 四柱', 996, 132, { font: fBody(21, 600), fill: '#d8b878', align: 'right', ls: ko ? 2 : 5 });
    drawText(ctx, dateStr + timeStr, 996, 176, { font: fBody(24, 500), fill: '#f2ebdb', align: 'right', alpha: 0.72 });

    /* guardian flame blob medallion */
    ctx.save();
    ctx.strokeStyle = 'rgba(216,184,120,.26)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(540, 470, 204, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(216,184,120,.16)'; ctx.lineWidth = 1.6;
    try { ctx.setLineDash([2, 10]); } catch (e) {}
    ctx.beginPath(); ctx.arc(540, 470, 226, 0, Math.PI * 2); ctx.stroke();
    try { ctx.setLineDash([]); } catch (e) {}
    ctx.restore();
    await drawSpiritMedallion(ctx, domEl, 540, 470, 300);
    drawText(ctx, spiritName(domEl).toUpperCase(), 540, 700, { font: fBody(22, 700), fill: '#d8b878', align: 'center', ls: ko ? 3 : 6 });
    drawText(ctx, t('pet.result.dominantPct', { el: elName(domEl), pct: pct[domEl] }), 540, 734, { font: fBody(21, 500), fill: '#f2ebdb', align: 'center', alpha: 0.65 });

    /* pet name + meta */
    var serifFam = ko ? F_KR_SERIF : F_SERIF;
    var nameSize = petTextFitSize(ctx, petName, 500, serifFam, ko ? 108 : 124, 900, 52);
    drawText(ctx, petName, 540, 842, { font: '500 ' + nameSize + 'px ' + serifFam, fill: '#f2ebdb', align: 'center' });
    drawText(ctx, metaTxt, 540, 898, { font: fBody(27, 600), fill: '#f0d59e', align: 'center', ls: ko ? 0 : 1.5 });

    /* temperament persona + tagline */
    var persName = L(pers.name);
    var pSize = petTextFitSize(ctx, persName, 500, serifFam, ko ? 50 : 62, 880, 38);
    drawText(ctx, persName, 540, 980, { font: '500 ' + pSize + 'px ' + serifFam, fill: '#f0d59e', align: 'center' });
    var tagTxt = '“' + L(pers.tagline) + '”';
    var tagFam = ko ? F_KR_SERIF : '"Cormorant Garamond", Georgia, serif';
    var tagBase = ko ? 23 : 28;
    var tagSize = petTextFitSize(ctx, tagTxt, ko ? '400' : '500 italic', tagFam, tagBase, 900, 16);
    drawText(ctx, tagTxt, 540, 1030, { font: (ko ? '400 ' : '500 italic ') + tagSize + 'px ' + tagFam, fill: '#f2ebdb', align: 'center', alpha: 0.72 });

    /* day pillar band */
    roundRect(ctx, 90, 1070, 900, 160, 26);
    ctx.fillStyle = 'rgba(255,255,255,.035)'; ctx.fill();
    ctx.strokeStyle = 'rgba(216,184,120,.34)'; ctx.lineWidth = 2; ctx.stroke();
    drawText(ctx, t('pet.card.dayPillar'), 130, 1114, { font: fBody(19, 700), fill: '#d8b878', ls: ko ? 3 : 4 });
    drawText(ctx, dayHanja, 128, 1212, { font: fHanja(88, 500), fill: '#f8f1e2' });
    var dpL1 = ko ? (st.ko + '(' + st.h + ') · ' + br.ko + '(' + br.h + ')') : (st.rom + ' ' + st.h + ' · ' + br.rom + ' ' + br.h);
    var dpL2 = polLabel(st.polarity) + ' ' + elName(st.element) + ' · ' + animalOf(res.pillars.day.branch);
    drawText(ctx, dpL1, 950, 1176, { font: fBody(34, 600), fill: '#f2ebdb', align: 'right' });
    drawText(ctx, dpL2, 950, 1222, { font: fBody(24, 500), fill: '#f2ebdb', align: 'right', alpha: 0.68 });

    /* five-element balance bars */
    drawText(ctx, ko ? '오행 밸런스' : 'FIVE ELEMENTS', 84, 1300, { font: fBody(21, 700), fill: '#d8b878', ls: ko ? 3 : 5 });
    E.ELEMENT_ORDER.forEach(function (el, idx) {
      var yy = 1352 + idx * 42;
      var col = E.ELEMENTS[el].color;
      drawText(ctx, elName(el), 84, yy, { font: fBody(25, 600), fill: '#f2ebdb' });
      drawText(ctx, E.ELEMENTS[el].hanja, 190, yy, { font: fHanja(21, 500), fill: '#f2ebdb', alpha: 0.45 });
      roundRect(ctx, 252, yy - 13, 600, 12, 6);
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fill();
      var w = Math.max(pct[el] > 0 ? 10 : 0, 600 * pct[el] / 100);
      if (w > 0) { roundRect(ctx, 252, yy - 13, w, 12, 6); ctx.fillStyle = col; ctx.fill(); }
      drawText(ctx, pct[el] + '%', 996, yy, { font: fBody(23, 600), fill: '#f2ebdb', align: 'right', alpha: 0.8 });
    });

    /* 2027 Fire Goat one-liner */
    ctx.strokeStyle = 'rgba(242,235,219,.12)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(84, 1558); ctx.lineTo(996, 1558); ctx.stroke();
    drawText(ctx, ko ? '2027 · 붉은 양의 해 丁未' : '2027 · YEAR OF THE FIRE GOAT 丁未', 84, 1608, { font: fBody(21, 700), fill: '#d8b878', ls: 2.5 });
    var fText = L(fortune);
    var fFam = ko ? F_KR_SANS : F_SANS;
    var fSize = ko ? 29 : 31;
    var fl;
    for (;;) {
      ctx.save(); ctx.font = '600 ' + fSize + 'px ' + fFam;
      fl = wrapCanvasLines(ctx, fText, 912);
      ctx.restore();
      if (fl.length <= 3 || fSize <= 20) break;
      fSize -= 2;
    }
    if (fl.length > 3) { fl = fl.slice(0, 3); fl[2] = fl[2].replace(/\s+\S*$/, '') + ' …'; }
    var lh = Math.round(fSize * 1.42);
    fl.forEach(function (line, i) {
      drawText(ctx, line, 84, 1664 + i * lh, { font: '600 ' + fSize + 'px ' + fFam, fill: '#f8f1e2' });
    });

    /* footer */
    ctx.strokeStyle = 'rgba(242,235,219,.14)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(84, 1800); ctx.lineTo(996, 1800); ctx.stroke();
    drawText(ctx, 'SAJU.', 84, 1852, { font: '600 34px ' + F_SERIF, fill: '#f2ebdb', ls: 2 });
    drawText(ctx, cfg.petCardUrl || 'robinzx-spec.github.io/saju/?mode=pet', 996, 1846, { font: fBody(21, 600), fill: '#d8b878', align: 'right', ls: 0.5 });
    drawText(ctx, t('pet.card.disclaimer'), 540, 1894, { font: fBody(19, 500), fill: '#f2ebdb', align: 'center', alpha: 0.5 });

    return c;
  }

  /* ------------------------------------------------------------------ */
  /*  Init                                                                 */
  /* ------------------------------------------------------------------ */
  function initLangButtons() {
    $$('.lang-btn').forEach(function (b) {
      b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); });
    });
  }

  function boot() {
    applyStaticI18n();
    initAnalytics();
    initForm();
    initPetForm();
    initLangButtons();
    initMode();
    initTarot();
    initBonus();
    initQuota();
    initModal();
    initReveal();
    onScroll();
    refreshDaily();
    renderQuota();
    track('page_view', { lang: state.lang, ref: document.referrer || 'direct' });

    // restore last readings (localStorage) + share-to-unlock state for the active chart
    var saved = storeJson(cfg.resultStorageKey);
    if (saved && saved.pillars && typeof saved.dayMaster === 'number') {
      state.saju = saved;
    }
    var savedPet = storeJson(cfg.petStorageKey);
    if (savedPet && savedPet.chart && savedPet.chart.pillars && typeof savedPet.chart.dayMaster === 'number') {
      state.pet = savedPet;
    }
    // v1.3 — open directly in Pet mode via ?mode=pet (or #pet)
    state.mode = 'human';
    setMode(readModeFromUrl(), { initial: true });
    renderBonus();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  // small QA / console API
  window.sajuApp = {
    state: state,
    setLang: setLang,
    setMode: setMode,
    submitSaju: submitSaju,
    submitPet: submitPet,
    resetTarot: resetTarot,
    unlockBonus: unlockBonus,
    renderBonus: renderBonus,
    dailyStatus: dailyStatus,
    refreshDaily: refreshDaily,
    unlockDailyShare: unlockDailyShare,
    buildShareText: buildShareText,
    saveShareCard: saveShareCard,
    renderShareCardCanvas: renderShareCardCanvas,
    renderPetShareCardCanvas: renderPetShareCardCanvas,
    petShareCardDataURL: async function () {
      var c = await renderPetShareCardCanvas(state.pet);
      return c.toDataURL('image/png');
    },
    shareCardDataURL: async function () {
      var c = await renderShareCardCanvas(state.saju);
      return c.toDataURL('image/png');
    }
  };
})();
