/*!
 * SAJU. — config.js
 * ---------------------------------------------------------------------------
 * The single place to change anything that leaves this page.
 * Everything else (engine, copy, design) is self-contained and costs $0.
 *
 * Live in 30 seconds:
 *   • checkoutUrl     — paste a Lemon Squeezy / Gumroad / Polar checkout link
 *                       and the "$2.99 Unlock" button sends people there.
 *   • waitlistEndpoint — paste a Formspree (or any POST JSON) endpoint and
 *                       waitlist emails are sent there instead of only
 *                       being kept in this browser's localStorage.
 * ---------------------------------------------------------------------------
 */
window.SAJU_CONFIG = {
  brand: 'SAJU.',
  siteLabel: 'SAJU. · K-Saju & Tarot',

  /* ---- pricing ---------------------------------------------------------- */
  price: '$2.99',
  priceNote: 'One-time · No subscription',
  unlockLabel: {
    en: 'Unlock Full Report — $2.99',
    ko: '전체 리포트 열기 — $2.99'
  },

  /* ---- payments (currently OFF — early-access waitlist mode) ------------- */
  // Examples:
  //   Lemon Squeezy  https://your-store.lemonsqueezy.com/checkout/buy/<uuid>
  //   Gumroad        https://yourname.gumroad.com/l/saju-full
  //   Polar          https://buy.polar.sh/polar_cl_xxxxxxxxxxxx
  checkoutUrl: '',

  /* ---- waitlist --------------------------------------------------------- */
  // Formspree: 'https://formspree.io/f/xxxxxxxx' (accepts JSON POST)
  waitlistEndpoint: '',
  contactEmail: '',

  /* ---- localStorage keys ------------------------------------------------ */
  metricsKey: 'saju_metrics_v1',
  resultStorageKey: 'saju_last_result_v1',
  langStorageKey: 'saju_lang_v1',
  waitlistStorageKey: 'saju_waitlist_v1',
  bonusStorageKey: 'saju_bonus_unlock_v1',

  /* ---- 7-day experiment ------------------------------------------------- */
  experimentStartedAt: '2026-12-29',
  experimentDays: 7,

  /* ---- share card ------------------------------------------------------- */
  shareFooter: 'Korean Four Pillars + Tarot · For reflection & fun',
  shareFooterKo: '한국 사주 + 타로 · 재미와 성찰을 위해',
  shareHandle: '', // e.g. '@saju' if you want a handle printed on the card

  /* ---- tarot ------------------------------------------------------------ */
  tarotPickCount: 3,
  deckSize: 6,

  /* ---- viral loop: share your chart to unseal the 4th (bonus) tarot card - */
  bonusUnlockEnabled: true,

  /* ---- internal --------------------------------------------------------- */
  maxEventLog: 600
};
