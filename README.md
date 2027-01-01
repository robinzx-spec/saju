# SAJU. — 글로벌 K-사주 · 타로 영문 웹 (v1.3 · Pet Saju 🐾)

> **"Your birth, written in four pillars."**
> 한국 사주팔자(四柱八字) + 타로 3장을 브라우저에서 즉시 해독하는 0원 실험작.
> **v1.1**: 공유-해금 바이럴 루프(4번째 보너스 카드 *Secret 2027 Signal*) + 귀여운 오행 수호 정령 5종(목·화·토·금·수 “불꽃 블롭 5남매” — 투명 PNG 256×256, 5종 합계 약 230KB).
> **v1.2**: 하루 사주 **1회 무료 + 결과 공유 시 1회 추가(최대 2회/일, 자정 리셋)** + **GoatCounter 방문자 집계**(0원·쿠키 없음·공개 대시보드 https://sajureading.goatcounter.com/).
> **v1.3**: **Pet Saju 🐾** — 같은 만세력 엔진으로 강아지·고양이 사주를 읽는 모드 추가(`Human` / `Pet 🐾` 탭, `?mode=pet` 또는 `#pet` 직접 열기, 강아지·고양이×오행별 기질 번역, 2027 정미년 한 줄 운세 + 집사 케어 노트 4종, 1080×1920 펫 공유 카드 PNG, 무료 2회/일 쿼타·공유 해금·보너스 4번째 타로 카드는 사람 사주와 공유).
> 서버 없음 · 유료 API 없음 · 가입 없음 · 빌드 없음. `experiments/k-saju-global/` 폴더 하나가 곧 사이트입니다.

---

## 1. 파일 구성

```
experiments/k-saju-global/
├── index.html          마크업 (랜딩 · 모드 탭 · 사주/펫 폼 · 결과 · 타로 · 모달 · 지표 드로어)
├── styles.css          디자인 시스템 전체 (달빛·먹빛·금장, 모바일 390px 대응, v1.3 펫 모드 스타일 포함)
├── app.js              UI · i18n(EN/KO) · 결과 렌더 · Canvas 공유 카드 · 타로 · 모달 · 로컬 지표 · Pet Saju 모드/렌더/공유 카드
├── saju-engine.js      만세력 계산 엔진 + 일간 10종 아키타입/2027 운세 콘텐츠 (의존성 0)
├── pet-data.js         ★ v1.3 Pet Saju 콘텐츠 EN/KO — 강아지·고양이×오행별 기질(persona) · 2027 Fire Goat 한 줄 운세 · 집사 케어 팁 4종 · 일간 10종 한 줄
├── tarot-data.js       메이저 아르카나 22장 (직접 그린 SVG 아트 + 정/역방향 의미 EN/KO)
├── element-spirits.js  ★ v1.1 오행 수호 정령 5종 (불꽃 블롭 PNG 태그 · 공유 카드용 경로 · 인라인 SVG 폴백)
├── assets/spirits/     ★ v1.1 불꽃 블롭 5남매 투명 PNG 256×256 (wood · fire · earth · metal · water, 합계 약 230KB)
├── config.js           ★ 바깥과 통하는 모든 설정 한 곳 (가격 · 결제 링크 · 웨이트리스트 폼 · 문구 · v1.3 펫 저장 키/URL)
├── fonts/              셀프 호스팅 폰트 (OFL) — Cormorant Garamond · Manrope · Gowun Batang · Noto Sans/Serif KR
└── qa/                 실제 브라우저 QA 스크린샷 + 공유 카드 PNG + 재현 스크립트(run_qa_v13_pet.py, run_live_qa_v13_pet.py) + pet-saju-qa-report.json
```

전체 용량(폰트 포함) **약 1.3MB**, 외부 요청 0건(폰트·이미지 전부 로컬, 22장 카드 아트는 인라인 SVG, 오행 정령은 `assets/spirits/`의 256×256 PNG).

> **배포 규칙**: GitHub Pages(`robinzx-spec/saju`)에는 사이트 파일 + `assets/spirits/`만 올립니다. `qa/`, `assets/spirits-blob/`(1024px 원본), `assets/spirits-3d/`는 배포에서 제외합니다.

---

## 2. 실행 방법

```bash
cd experiments/k-saju-global
python3 -m http.server 8080
# 브라우저에서 http://localhost:8080 열기
```

- 파일을 더블클릭(`file://`)해도 대부분 동작하지만, 폰트·localStorage가 안정적으로 동작하려면 위처럼 로컬 서버로 여는 걸 권장합니다.
- Node·빌드 도구 필요 없음. `index.html`을 열면 끝.
- 언어: 우측 상단 **EN | KR** 토글 (선택은 localStorage에 기억됨).

### QA 다시 돌려보기 (선택)

```bash
pip install playwright && playwright install chromium
python3 experiments/k-saju-global/qa/run_qa.py
```

- 로컬 서버를 직접 띄워 데스크톱(1280px) → 모바일(390px, 2x) 순서로 실제 UI를 조작하고
  스크린샷을 다시 찍습니다. 결과 요약은 `qa/qa-report.json`.
- 이 환경(리눅스 헤드리스)에서 실행한 최신 결과: **콘솔 에러 0 · 페이지 에러 0 · 실패 요청 0 · 가로 넘침 0**.

---

## 3. 무엇이 들어 있나 (기능 요약)

| 영역 | 내용 |
| --- | --- |
| 브랜드 | **SAJU.** — 서브 "K-SAJU · TAROT". 먹빛 밤하늘 + 보름달의 四柱 + 금장 타이포(부티크 감성) |
| 랜딩 | 히어로(달·구름·오행 타일 4개 플로팅), 마퀴 티커, 3단계 "How it works" |
| 사주 입력 | 양력 년/월/일 셀렉트(윤년·월별 일수 자동), 태어난 시각 24개(+시각 모름), 성별(선택) |
| 사주 결과 | 4 Pillars 카드(한자·로마자·오행 컬러·동물 띠, 일주 강조, 시각 모름은 3기둥), 오행 밸런스 레이더+막대, 일간 10종 아키타입, 2027 정미(丁未) 운세 티저, 공유 카드 PNG 저장 |
| 타로 | 메이저 아르카나 22장(정/역방향, 32% 확률 역방향), 6장 중 3장 탭 → 3D 플립 → 과거·현재·다음 해석 → 사주 오행과 연결한 "Element whisper" |
| **공유-해금 보너스 카드 (v1.1)** | 3장 아래 **04 · Secret 2027 Signal / 2027 숨은 시그널** 잠긴 슬롯 → **Share & Unlock**(`navigator.share` 또는 결과 URL+요약 텍스트 클립보드 복사 + `Copied! Bonus card unlocked ✦` 토스트) 또는 **Save Share Card**(1080×1920 PNG 저장) → 봉인 해제 애니메이션 → 3장과 중복 없는 4번째 카드가 3D 플립으로 공개. 해금 상태는 `localStorage['saju_bonus_unlock_v1']`에 사주 서명과 함께 저장 → 같은 사주는 재방문 시 유지, 새 사주를 넣으면 다시 잠김 |
| **오행 수호 정령 5종 (v1.1)** | “불꽃 블롭 5남매” — 목(새싹)·화(불꽃)·토(새싹 머리)·금(별 왕관)·수(물방울) 투명 PNG 256×256(원본 1024px `assets/spirits-blob/`에서 배경 `#0E1120` 제거·256px 최적화). 일간 아키타입 카드의 정령 메달리온(`Fire Spirit` / `화 정령`), 부족한 오행 강조 문구 옆 미니 아이콘, 해금된 4번째 보너스 타로 카드 문구 옆 미니 아이콘, 1080×1920 공유 카드 캔버스 원형 골드 링 메달리온에 표시(EN/KR) |
| 프리미엄 | 블러 잠금 카드 3종(Full 2027 Report · Love Compatibility · 12-Month Timeline) → "Unlock Full Report — $2.99" → **결제 없이** Early Access 웨이트리스트 모달(이메일) |
| **하루 2회 제한 + 공유 해금 (v1.2)** | 로컬 날짜(`YYYY-MM-DD`) 기준 하루 **기본 1회 무료**, 결과 공유(공유 카드 PNG 저장 · 네이티브 공유 · 링크 복사 중 아무거나) 시 **오늘 1회 추가 해금 = 최대 2회**. 입력 폼과 결과 상단에 `1/2 used · Share to unlock 1 more reading today · 2/2 done for today` 쿼타 칩(불꽃 블롭 + 2구슬) 표시, 2회 소진 후 시도하면 자정 리셋 안내 + `Unlock unlimited — $2.99` 웨이트리스트 모달 연결. 저장: `localStorage['saju_daily_v1']` (`{ date, used, shareUnlocked }`). 같은 공유 동작으로 v1.1 보너스 4번째 타로 카드도 함께 해금 |
| **방문자 집계 (v1.2)** | GoatCounter 무료 호스팅(`sajureading.goatcounter.com`) — 쿠키 없음·배너 불필요·0원. `config.js`의 `analyticsEndpoint` / `analyticsScript`로 관리하며 비워 두면 꺼짐. 자동 페이지뷰 + 커스텀 이벤트 `saju_reading_completed`, `saju_share_clicked`, `saju_bonus_unlocked`, `saju_waitlist_submit`, `saju_daily_limit_hit`. 공개 대시보드: https://sajureading.goatcounter.com/ (푸터 Local metrics 드로어에도 링크) |
| i18n | 영문 기본 + 한국어 전환 (정적 UI + 결과 콘텐츠 + 공유 카드 + 모달 전부 번역) |
| 측정 | localStorage에 이벤트 카운트(방문·생성·타로·공유·페이월 노출·언락 클릭·웨이트리스트) → 푸터 **Local metrics** 또는 콘솔 `sajuMetrics()` |
| 접근성/모션 | 시맨틱 폼·라벨, `aria-live`, 키보드 Esc로 모달 닫기, `prefers-reduced-motion` 대응 |

---

## 4. 만세력 계산 방식 & 검증

`saju-engine.js` — 외부 라이브러리 없이 순수 JS로 계산합니다.

| 기둥 | 규칙 |
| --- | --- |
| **년주** | 입춘(황경 315°) 순간에 교체. `(연도-4) mod 10 / mod 12` |
| **월주** | 12개의 "절"(입춘·경칩·청명…) 순간에 교체. 월간은 오호둔(五虎遁): 甲/己년 → 丙寅월… |
| **일주** | 율리우스일 번호(JDN) + 49 → mod 60. **23:00(子時)부터 다음 날 일주** 적용 |
| **시주** | 2시간 단위 12지시, 시간은 오서둔(五鼠遁): 甲/己일 → 甲子시… |
| **절기 시각** | Meeus 저정밀 태양 황경식 + 뉴턴 근해(±약 7분 오차). KST(UTC+9) 변환 |
| **오행** | 천간·지지 8글자(시각 모름 시 6글자)를 색 그대로 세고, 지장간(정기·중기·여기) 가중치로 신강/약 판단 |
| **2027(丁未)** | 일간 기준 십신(丁·己)과 未의 합·충·형·삼합을 실제로 계산해 운세 문구에 반영 |

### 검증 샘플 (공개 만세력과 대조)

| 입력 (KST) | 년주 | 월주 | 일주 | 시주 | 비고 |
| --- | --- | --- | --- | --- | --- |
| 1998-02-16 14:00 | 戊寅 | 甲寅 | 甲午 | 辛未 | 입춘(2/4 09:56) 이후 · 임의진 님 샘플 |
| 1998-02-16 시각 모름 | 戊寅 | 甲寅 | 甲午 | — | 3기둥 모드 |
| 2024-01-01 12:00 | 癸卯 | 甲子 | 甲子 | 庚午 | 입춘 전이므로 계묘년 |
| 2024-02-04 12:00 | 癸卯 | 乙丑 | 戊戌 | 戊午 | 그날 **17:27 입춘 전** → 여전히 계묘년·축월 |
| 2024-02-10 00:00 | 甲辰 | 丙寅 | 甲辰 | 甲子 | 설날 · 입춘 후 갑진년 인월 |
| 1998-02-16 23:30 | 戊寅 | 甲寅 | 乙未 | 丙子 | 23시 이후 → 다음 날 일주(후자시설) |

- 대조 출처: 밑줄사주(mitjulsaju.com/manse/…), 사주프레소(sajupresso.com/calendar/…), DateDB, 한국천문연구원 월력요항(2024 절기 시각: 입춘 17:27, 경칩 11:23 등)
- 1998-02-16 = 戊寅년 갑인월 갑오일, 2024-01-01 = 계묘년 갑자월 갑자일, 2024-02-04 = 계묘년 을축월 무술일, 2024-02-10 = 갑진년 병인월 갑진일과 일치.
- 엔진을 다시 검증하려면: 브라우저 콘솔에서 `SajuEngine.computeSaju({year:1998,month:2,day:16,hour:14,hourKnown:true})` 또는 `qa/qa-report.json`의 `samples` 참고.

### 알려진 한계 (MVP 수준에서 의도적으로 둔 것)

1. **절기 시각 오차 ±약 7분** (예: 2024 입춘 계산 17:21 vs 공식 17:27). 절입 경계 ±10분 이내 출생은 결과가 달라질 수 있어, "경계 출생은 공식 만세력 확인" 안내가 필요.
2. **한국 표준시(동경 135°) 기준** — 진태양시(서울 ≈ -32분) 보정 없음. 서머타임(1948~60, 1987~88) 미보정.
3. **음력 입력 미지원** — 양력(그레고리력) 전용.
4. 일주 경계는 관례적인 **23:00(후자시설)** 기준. 자정 기준 만세력과 밤 11시대 출생이 1일 차이 날 수 있음.
5. 오행 보완 요소(밸런스 엘리먼트)는 지장간 가중 합계로 판단하는 **간이 휴리스틱**이며 정통 용신/격국 분석이 아님. 2027 운세는 템플릿 콘텐츠(엔터테인먼트 목적).
6. 타로 아트·의미는 자체 창작(정통 덱/길덴 체계 아님)이며 오행 매핑(air→metal 등)도 단순화한 자체 규칙.

---

## 5. 로컬 지표 & 7일 검증 체크리스트

### 방문자 집계 (v1.2 — GoatCounter)
- 공개 대시보드: **https://sajureading.goatcounter.com/** (누구나 열람 가능, 로그인 불필요 — 2026-12-31 설정).
- 사이트에는 `app.js`가 `config.js`의 `analyticsScript`(`https://gc.zgo.at/count.js`)를 `data-goatcounter=analyticsEndpoint`로 동적 삽입 — 쿠키·동의 배너 없음.
- 이벤트: `saju_reading_completed`(사주 1회 완료) · `saju_share_clicked`(공유 클릭) · `saju_bonus_unlocked`(보너스 카드 해금) · `saju_waitlist_submit`(웨이트리스트 등록) · `saju_daily_limit_hit`(하루 한도 도달).
- GoatCounter는 봇/클라우드 IP(AWS 등)·헤드리스 브라우저를 통계에서 제외하므로, QA 자동화의 테스트 핑은 200 응답은 받지만 대시보드 숫자에는 잡히지 않는다. 실제 방문자는 일반 브라우저에서 자동 집계됨.

### 지표 보는 법
- 푸터 **Local metrics** 클릭 → 카운트 + 전환율(언락 클릭률 = 언락 클릭 ÷ 페이월 노출, 웨이트리스트 전환율 = 등록 ÷ 사주 생성) 표시.
- 콘솔에서 `sajuMetrics()` → `{ counts: {...}, events: [...] }` JSON (최근 600개 이벤트에 타임스탬프·언어·일간·카드 포함).
- 저장 위치: `localStorage['saju_metrics_v1']`. 웨이트리스트 이메일: `localStorage['saju_waitlist_v1']` (엔드포인트 미설정 시 이 기기에만 저장). 보너스 카드 해금 기록: `localStorage['saju_bonus_unlock_v1']` (`{ sig, at }`). 초기화: 드로어의 "Reset counters".

| 이벤트 | 의미 |
| --- | --- |
| `page_view` | 페이지 로드 |
| `saju_generate` | 사주 결과 생성 (일간·시각 유무·언어·출생연도) |
| `tarot_draw` / `tarot_reset` | 타로 3장 완료 / 다시 뽑기 |
| `share_download` | 공유 카드 PNG 저장 |
| `bonus_share_click` | "Share & Unlock" 클릭 (네이티브 공유 지원 여부 기록) |
| `bonus_unlock` | 보너스 카드 해금 (`method`: `share` / `clipboard` / `share_card`) |
| `bonus_reveal` | 4번째 보너스 카드 공개 (카드 id·방향) |
| `paywall_view` | 프리미엄 섹션이 화면에 35% 이상 노출 |
| `unlock_click` | $2.99 버튼 클릭 |
| `waitlist_submit` / `waitlist_invalid` | 웨이트리스트 제출 성공 / 이메일 형식 오류 |
| `lang_toggle` | EN↔KR 전환 |

### 7일 운영안 (Day 0 = 배포일)

| 날 | 할 일 | 볼 숫자 |
| --- | --- | --- |
| Day 0 | 무료 호스팅 배포(Cloudflare Pages/GitHub Pages/Netlify) + X·Threads·레딧(r/Saju, r/tarot, r/korea 등 — 홍보 규칙 확인)·틱톡/릴스 1편 | 오류 없는지 실기기 1회 확인 |
| Day 1–2 | 각 커뮤니티 1편씩, "free Korean saju + tarot" 카드 이미지로 유입 | `page_view`, `saju_generate`/방문 비율 |
| Day 3–4 | 반응 좋은 게시물에 댓글 응대, 결과 스크린샷 리포스트 | `share_download` 수, `tarot_draw` 수 |
| Day 5–6 | "full 2027 report soon" 티저 + 링크 재공유 | `paywall_view` → `unlock_click` → `waitlist_submit` |
| Day 7 | 판단 | 아래 기준 |

### Go / No-go 기준 (초안 — 임의진 님이 조정)

| 지표 | 계산 | 최소 합격선(KEEP) | 강한 신호(SCALE) |
| --- | --- | --- | --- |
| 방문 | `page_view` | 150+ | 500+ |
| 생성 완료율 | `saju_generate` ÷ `page_view` | 30% | 50% |
| 타로 참여율 | `tarot_draw` ÷ `saju_generate` | 35% | 60% |
| 공유 저장률 | `share_download` ÷ `saju_generate` | 5% | 12% |
| 언락 클릭률 | `unlock_click` ÷ `paywall_view` | 3% | 8% |
| 웨이트리스트 | `waitlist_submit` | 10명+ | 30명+ |

- **KEEP**(생성 30%+ & 웨이트리스트 10명+): $2.99 결제 연결 → 광고/릴스 확대.
- **PIVOT**(유입은 있는데 생성 완료율 < 20%): 입력 폼/카피/첫 화면 문제 → 카피·폼 개선 1주.
- **KILL**(3일 지나도 방문 50 미만·저장 0): 다른 실험으로 전환. (비용 0이라 손실 없음)

---

## 6. 추후 $2.99 실제 결제 붙이는 방법

결제 로직은 전부 `config.js` 한 파일로 빠져 있습니다. **코드 수정 없이 값만 채우면** 버튼 동작이 바뀝니다.

### A. Lemon Squeezy (추천: 글로벌 · 세금 처리 대행)
1. lemonsqueezy.com 가입 → Store 생성 → Products → **New product**
   - Name: `SAJU. Full Report`, Price: `$2.99`, Type: **Single payment (one-time)**
   - "Generate a license key"는 꺼도 됨(정적 사이트라 검증 없이 링크 이동만 하는 MVP 구조).
2. 제품의 **Share → Checkout link** 복사 (`https://your-store.lemonsqueezy.com/checkout/buy/<uuid>`).
3. `config.js`에 붙여넣기:
   ```js
   checkoutUrl: 'https://your-store.lemonsqueezy.com/checkout/buy/<uuid>',
   ```
4. 끝. 이제 `$2.99 Unlock` 버튼은 `unlock_click` 이벤트를 기록한 뒤 그 링크로 이동합니다. (모달은 뜨지 않음)
- 구매 후 "무엇을 받나?" — MVP에서는 **이메일로 받는 PDF/Notion 리포트** 또는 **Thank-you 페이지 링크**가 가장 간단(추가 서버 0원). Lemon Squeezy의 *Thank you page* 설정에 결과 리포트 링크를 걸어 두면 됩니다.

### B. Gumroad (가장 빠름)
- 상품 생성 → **Checkout URL** 복사 (`https://<name>.gumroad.com/l/saju-full`) → `checkoutUrl`에 붙여넣기. 수수료가 조금 더 높지만 설정이 5분.

### C. Polar (개발자 친화 · Merchant of Record)
- polar.sh에서 Organization/Product 생성 → Checkout link (`https://buy.polar.sh/polar_cl_…`) → `checkoutUrl`.

### D. 웨이트리스트 이메일 받기 (Formspree, 무료 50건/월)
1. formspree.io 가입 → New form → 만든 폼의 endpoint 복사 (`https://formspree.io/f/xxxxxxxx`).
2. `config.js`:
   ```js
   waitlistEndpoint: 'https://formspree.io/f/xxxxxxxx',
   ```
3. 끝. 제출 시 `{ email, source, lang, ts }` JSON을 POST하고, 성공하면 "We'll write to you…" 문구로 바뀝니다. 실패해도 제출값은 이 브라우저 localStorage에 남으니 7일 테스트 데이터는 잃지 않습니다.
- 대안: Google Forms 링크를 모달 안에 걸거나, `contactEmail`에 메일 주소를 적어 두고 폼 메일을 안내.

### E. 유료 콘텐츠 잠금 해제를 자동화하려면 (2단계, 추후)
정적 사이트에서 진짜 "결제자만 내용 열람"을 하려면 서버 측 검증이 하나 필요합니다.
- 가장 싼 길: Lemon Squeezy/Polar의 **License key** 발급 ON → 결과 화면에 "Enter license key" 입력칸 → `POST https://api.lemonsqueezy.com/v1/licenses/validate` (또는 Polar의 license key API)로 검증 후 `localStorage`에 `unlocked=true` 저장 → 블러 해제.
- 서버비 0원 유지: Cloudflare Worker 무료 한도 안에서 검증 API 프록시 가능.

---

## 7. 배포 (승인 후)

1. 이 폴더를 그대로 정적 호스팅에 올리면 끝 (빌드 없음):
   - **Cloudflare Pages**: `wrangler pages deploy experiments/k-saju-global` 또는 대시보드 업로드 (무료)
   - **GitHub Pages**: 저장소 push 후 Settings → Pages → root 지정 (기존 GitHub 권한 사용, **임의진 님 승인 후에만**)
   - **Netlify Drop**: 폴더 드래그&드롭 (가장 빠르지만 계정/도메인은 기본 서브도메인)
2. 배포 후 할 일: `index.html`의 `og:title/og:description`에 실제 URL·OG 이미지(공유 카드 PNG 재활용 가능) 추가, `config.js`의 `shareHandle`(원하면) 입력.
3. 0원 유지 팁: 커스텀 도메인 구입(연 1~2만 원)은 반응 확인 후에. 그전까지는 `*.pages.dev` / `*.github.io` 사용.

---

## 8. 배포 전 임의진 님이 결정할 것

- [ ] **브랜드명**: `SAJU.` 그대로 갈지 (대안: `SAJU & TAROT`, `FOUR PILLARS.` 등) — 카피·공유 카드·타이틀 전부 여기서 파생됨.
- [ ] **호스팅**: Cloudflare Pages / GitHub Pages / Netlify 중 어디로 (0원 유지, 계정 1개만 필요).
- [ ] **가격·구성**: $2.99 1회 결제 유지? 프리미엄에 들어갈 실제 내용(리포트 PDF/Notion 템플릿 — 생성형 AI로 10종 × 12개월 콘텐츠 미리 만들어 둬야 함).
- [ ] **결제 채널**: Lemon Squeezy(세금 대행, 가입 심사) vs Gumroad(간단) vs Polar(개발자용) — 가입 전 신분/정산 정보 필요 여부 확인.
- [ ] **웨이트리스트 수집처**: Formspree 무료 vs Google Forms vs 이메일 없이 운영.
- [ ] **타로 운영 규칙**: 역방향 비율(현재 32%), "하루 1회" 제한을 둘지(현재 무제한·기록만).
- [ ] **콘텐츠 검수**: 2027 운세·아키타입 문구를 그대로 쓸지, 일부 톤 조정할지 (영문/한글 모두 `saju-engine.js`와 `tarot-data.js`에 모여 있음).
- [ ] **법적 문구**: 푸터 면책은 현재 "재미·성찰용" 한 줄. 개인정보 처리방침/이용약관 링크가 필요한지 (이메일을 실제로 받으면 필요할 수 있음).
- [ ] **배포 시점**: 7일 테스트 시작일(현재 `config.experimentStartedAt = 2026-12-29`).

---

## 9. QA 산출물 (`qa/`)

| 파일 | 내용 |
| --- | --- |
| `01-desktop-landing.png`, `01b-desktop-landing-full.png` | 데스크톱 1280 히어로 / 전체 랜딩 |
| `02-desktop-result.png`, `02b-desktop-result-full.png` | 사주 결과(상단) / 결과 전체 |
| `03a-desktop-balance.png`, `03b-desktop-archetype.png`, `03c-desktop-forecast.png` | 오행 밸런스 · 아키타입 · 2027 예보 (섹션별 원본 크기) |
| `04-desktop-premium.png` | 블러 잠금 프리미엄 섹션 |
| `05-desktop-modal.png`, `06-desktop-modal-success.png` | Early Access 모달 / 웨이트리스트 제출 성공 |
| `07-desktop-tarot.png`, `08-desktop-tarot-readings.png`, `08b-desktop-full.png` | 타로 3장 뒤집힘 / 해석+오행 한 줄 / 전체 |
| `10-mobile-landing.png`, `10b-mobile-landing-full.png`, `10c-mobile-form.png` | 모바일 390 랜딩 · 폼 |
| `11-mobile-result.png`, `11b-mobile-result-full.png` | 모바일 사주 결과 |
| `12-mobile-premium.png`, `13-mobile-modal.png` | 모바일 프리미엄 / 모달 |
| `14-mobile-tarot.png`, `14b-mobile-tarot-full.png`, `14c-mobile-tarot-readings.png` | 모바일 타로 |
| `15-mobile-kr-landing.png`, `16-mobile-kr-result.png`, `16b-mobile-kr-result-full.png`, `17-mobile-kr-tarot.png` | 한국어 전환 화면 |
| `18-mobile-metrics.png` | 로컬 지표 드로어 |
| `19-mobile-result-unknown-hour.png` | 시각 모름(3기둥) 결과 |
| `share-card-sample.png`, `share-card-sample-ko.png` | Canvas 공유 카드 실제 다운로드 (1080×1920, EN/KR) |
| `qa-report.json`, `run_qa.py` | v1.0 검증 리포트(콘솔 에러 0 등) · 재현 스크립트 |
| **`v11-element-spirits-sheet.png`**, `spirits-sheet.html` | v1.1 오행 정령 5종 대형 시트 (목·화·토·금·수 나란히, EN/KR/한자 표기) |
| **`v11-desktop-result.png`**, `v11-desktop-balance.png`, `v11-desktop-archetype.png` | v1.1 데스크톱 결과 · 부족 오행 정령 · 일간 정령 배지 |
| **`v11-desktop-bonus-locked.png`**, `v11-desktop-bonus-unsealing.png`, `v11-desktop-bonus-revealed.png` | 잠긴 보너스 카드 → 봉인 해제 → 4번째 카드 공개 |
| **`v11-desktop-bonus-revealed-kr.png`**, `v11-desktop-archetype-kr.png`, `v11-desktop-balance-kr.png` | 한국어 전환 화면 |
| **`v11-mobile-tarot-bonus.png`**, `v11-mobile-bonus-toast.png`, `v11-mobile-bonus-locked.png` | 모바일 보너스 카드 해금(클립보드 경로) · 토스트 |
| **`v11-blob-share-card.png`**, `v11-blob-share-card-ko.png` | v1.1.1 공유 카드 PNG (1080×1920, 불꽃 블롭 메달리온 포함 EN/KR) |
| **`v11-blob-desktop-archetype.png`**, `v11-blob-desktop-balance.png`, `v11-blob-desktop-bonus-revealed.png`, `v11-blob-mobile.png` | 불꽃 블롭 적용 후 데스크톱(일간 메달리온·부족 오행 콜아웃·보너스 카드) / 모바일 |
| `v11-blob-qa-report.json`, `run_qa_v11_blob.py`, `make_spirits_opt.py` | 블롭 v1.1 QA 리포트 · 재현 스크립트 · 이미지 최적화 스크립트 |
| `v11-qa-report.json`, `run_qa_v11.py` | v1.1(SVG 정령) 검증 리포트 · 재현 스크립트 (데모 생일 1995-05-15 10:00만 사용) |
| `v12-qa-report.json`, `run_qa_v12_quota.py` | v1.2 로컬 QA(53개 항목: 1회차→차단→공유 해금→2회차→차단→자정 리셋, EN/KR, GoatCounter 핑) · 재현 스크립트 |
| `v12-desktop-*.png`, `v12-mobile-*.png`, `v12-live-*.png` | v1.2 검수 스크린샷 (쿼타 칩 4상태 · 한도 안내 · 웨이트리스트 모달 · KR · 데스크톱/모바일/라이브) |

### v1.1.1 불꽃 블롭 QA (`run_qa_v11_blob.py`, 데모 생일 `1995-05-15 10:00`만 사용)

- **콘솔 에러 0 · 페이지 에러 0 · 실패 요청 0 · 가로 넘침 0** (데스크톱 1280px 5개 지점 + 모바일 390px 7개 지점).
- **블롭 이미지**: 5종 PNG 모두 naturalWidth 256×256 · `<img class="spirit-img">`로 로드(일간 메달리온 66px / 부족 오행 38px / 보너스 카드 32px, 모바일 52px·33px) · `assets/spirits/<element>.png` 경로 · 부유 애니메이션 `spiritFloat` 유지 · 기존 SVG 0개.
- **공유-해금**: 3장 뽑기 → Share & Unlock → 4번째 카드 공개(`revealed`) · 3장+보너스 4장 중복 없음 · `Save Share Card` 다운로드(saju-byeong-19950515.png, 1080×1920)로도 해금 · 모바일 해금 정상.
- **공유 카드 PNG**: EN/KR 모두 1080×1920 · 같은 출처 상대경로 `drawImage`로 CORS taint 없음 · 원형 골드 링 안에 블롭 정령 표시.
- **EN/KR**: `FIRE SPIRIT` ↔ `화 정령`, `Earth Spirit — missing from your chart…` ↔ `토 정령 — 사주에 없는 오행입니다…`, 보너스 닫힘 문구 EN/KR 정상.

`run_qa.py`가 실제로 확인한 것: 콘솔 에러 0 · 페이지 에러 0 · 실패 요청 0 · 390px 가로 넘침 0(랜딩·폼·결과·프리미엄·타로·KR 전환·시각 모름 전 구간), 폰트 로드 4종 true, 빈 제출 에러, 이메일 형식 에러, 웨이트리스트 성공, 6장 덱 중 3장 뽑기 → 해석 3장, 공유 카드 다운로드 파일명, 지표 카운트, KR 전환/복원, 시각 모름 카드.

### v1.1 QA (`run_qa_v11.py`, 데모 생일 `1995-05-15 10:00`만 사용)

- **콘솔 에러 0 · 페이지 에러 0 · 실패 요청 0 · 가로 넘침 0** (데스크톱 1280px 9개 지점 + 모바일 390px 8개 지점 + 정령 시트 1800px).
- **잠금**: 사주 전 버튼 disabled · 문구 `Share your chart to unlock 1 bonus card` · `LOCKED` 봉인 · 3장 뽑기 후에도 `locked`.
- **해금 ① Share & Unlock**: 네이티브 공유 스텁 → 토스트 `Shared! Bonus card unlocked ✦` · 공유 텍스트에 요약+URL 포함 / 모바일(클립보드 경로) → `Copied! Bonus card unlocked ✦` + 클립보드 실제 내용 확인 → 봉인 해제 애니메이션 → `revealed` · 3장 + 보너스 4장 중복 없음 · 플립 transform 확인.
- **해금 ② Save Share Card**: 보너스 패널 저장 버튼 · 결과 화면 `Save share card (PNG)` 둘 다 PNG(1080×1920) 저장 + 자동 해금(`method: share_card`). 3장 뽑기 전에 해금하면 3장 완료 시 자동으로 보너스 카드가 열림.
- **상태 유지**: 새로고침 → 사주 복원 + 해금 유지(`ready`) → 3장 뽑으면 자동 공개. 같은 사주 `Shuffle & draw again` → `ready` 유지. **새 사주 입력 → 다시 `locked`** → 다시 공유하면 정상 해금.
- **오행 정령**: 일간 정령 이름이 원소와 일치(EN `Fire Spirit` / KR `화 정령`) · 부족 오행 정령 문구(EN `Earth Spirit — missing from your chart…` / KR `토 정령 — 사주에 없는 오행입니다…`) · 공유 카드 메달리온 EN/KR 정상.

---

## 10. 디자인 노트

- **팔레트**: midnight ink `#070811` · moonlight cream `#f2ebdb` · antique gold `#d8b878` / `#f0d59e` · 오행 컬러(Wood `#93d3a7`, Fire `#f28c6f`, Earth `#e2b673`, Metal `#e3e7f0`, Water `#88b7ea`).
- **타이포**: Cormorant Garamond(디스플레이/이탤릭) · Manrope(본문) · Gowun Batang(한글 제목) · Noto Sans KR(한글 본문) · Noto Serif KR(한자) — 전부 로컬 서브셋(OFL).
- **모티프**: 보름달 안의 "四柱", 흐르는 구름 선, 반짝이는 별, 세로 오행 컬러 바가 달린 네 기둥 카드, 점선 회전 인장.
- **v1.1 오행 정령**: 럭셔리 다크·골드 베이스는 그대로 두고, 정령은 작은 메달리온/아이콘 포인트로만 얹음(파스텔 리브랜딩 아님). 정령은 **불꽃 블롭 5남매** 투명 PNG(`assets/spirits/*.png`, 원본 1024px에서 배경 제거 후 256px로 최적화, 5종 230KB). 메달리온·아이콘·보너스 문구 옆은 `<img class="spirit-img">`, 1080×1920 공유 카드는 같은 출처 PNG를 원형 클립 후 `drawImage`. 부유 `spiritFloat` 미세 애니메이션 유지(`prefers-reduced-motion` 시 정지). `element-spirits.js`의 기존 인라인 SVG는 폴백으로 남겨 둠.
- **마이크로 인터랙션**: 스크롤 리빌(IntersectionObserver), 히어로 타일 부유, 티커 마퀴, 카드 3D 플립(`rotateY` 180→0), 오행 막대 성장 애니메이션, 버튼 글로우 리프트, 모달 스케일 인.
- **모바일**: 390px에서 4기둥 카드 4열 유지(한자 34px), 슬롯 3장 가로 배치, 덱 6장은 겹쳐서 팬처럼, 타로 해석 1열 스택.
- **한글 문구를 고칠 때**: `fonts/`의 한글 폰트는 이 사이트에 실제로 쓰인 글자만 서브셋해 둔 것이라, **새 한글 글자를 추가하면 그 글자만 시스템 폰트로 대체**됩니다. 다시 서브셋하려면 Google Fonts CSS API를 `&text=<사이트에 쓰인 모든 한글/한자>` 로 호출해 woff2를 다시 받아 `fonts/`를 교체하면 됩니다(한자 52자 + 한글 595자 기준 파일 5개 ≈ 290KB).

---

## 11. 라이선스 / 면책

- 코드·콘텐츠·SVG 아트: 이 프로젝트 전용으로 새로 작성.
- 폰트: Cormorant Garamond, Manrope, Gowun Batang, Noto Sans KR, Noto Serif KR — 모두 **SIL Open Font License 1.1**.
- 사주·타로 해석은 **재미와 성찰용**이며 의학·법률·재무 자문이 아닙니다. 푸터에도 동일 문구가 표시됩니다.
