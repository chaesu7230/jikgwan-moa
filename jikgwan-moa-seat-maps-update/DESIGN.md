# DESIGN.md — 직관모아 화면 기준

이 파일은 지금 운영 중인 화면의 디자인 결정을 적는다. 화면을 고치거나 새 화면을 만들기 전에 읽고,
결정이 바뀌면 코드와 함께 이 파일을 고친다. 기준일: 2026-12-04.

## 한 줄

밝은 회백색 바탕 위에 흰 카드, 초록(emerald) 한 가지로 행동을 이끌고 구단 색은 경기장을 구분할 때만 쓴다.
정보를 빨리 찾는 도구라서 장식보다 읽기 쉬운 글과 넉넉한 터치 영역을 우선한다.

## 색

화면은 Tailwind 기본 팔레트를 직접 쓴다(`stone` 회색 계열 + `emerald` 초록 계열). 새 색을 만들지 않는다.

| 역할 | 클래스 | 쓰는 곳 |
|---|---|---|
| 페이지 바탕 | `bg-stone-50` | 모든 페이지 `main` |
| 카드·패널 | `bg-white` + `ring-1 ring-stone-200` | 경기장 카드, 플래너 단계 패널, 관리자 목록 |
| 본문 글자 | `text-stone-900`(제목) · `text-stone-700`(본문) · `text-stone-600`(보조) · `text-stone-500`(캡션) | 전체 |
| 브랜드 헤더 | `bg-emerald-900` + 흰 글자 | 플래너 상단. 홈은 아래 "홈 상단 그림" |
| 주요 행동 | `bg-emerald-800` → hover `bg-emerald-900`, 흰 글자 | 저장·다음·추가 버튼(한 화면에 주요 버튼은 되도록 하나) |
| 선택됨·강조 | `border-emerald-800 bg-emerald-50 text-emerald-950` | 플래너 선택지, 관리자 선택한 경기장 |
| 링크 | `text-emerald-800` + 밑줄 | 본문 안 링크, 출처 링크 |
| 안내 상자 | `bg-emerald-50 ring-emerald-200` | 예산 요약, 체크리스트, 저장 완료 안내 |
| 구단 색 | 경기장 데이터의 `color`(인라인 `style`) | 경기장 카드 윗부분, 경기장 상세 헤더, 북마크 칩. 이 세 곳 외에는 쓰지 않는다 |
| 관리자 헤더 | `bg-stone-900` | `/admin` 상단. 서비스 화면과 구분하려고 초록을 쓰지 않는다 |
| 위험·오류 | `text-red-700`, `bg-red-50 ring-red-200` | 삭제 버튼, 오류 메시지 |
| 주의 | `bg-amber-50 text-amber-900 ring-amber-200` | 관리자 화면의 설정 안내 |

색만으로 상태를 말하지 않는다. 선택은 `aria-pressed`·문구("선택한 좌석"), 오류는 문장으로 함께 알린다.

## 글꼴과 글자 크기

- 글꼴: Pretendard Variable 한 가지(`index.html`에서 jsDelivr로 불러옴). 제목용 두 번째 글꼴은 쓰지 않는다.
- 한글 줄바꿈: `word-break: keep-all`(body 기본값, 일부 페이지는 `main`에도 지정).
- 숫자 표: 통계 숫자는 `tabular-nums`.

| 역할 | 클래스 |
|---|---|
| 페이지 제목(h1) | `text-3xl font-bold tracking-tight`, 홈 히어로만 `sm:text-5xl` |
| 단계·섹션 제목(h2) | `text-2xl font-bold tracking-tight`(플래너 단계), `text-xl font-bold`(관리자·소개) |
| 카드 제목(h3) | `font-bold`(본문 크기) |
| 본문 | `text-sm leading-6` — 화면 대부분의 글 |
| 캡션·출처·도움말 | `text-xs text-stone-500`/`600` |
| 단계 표시 | `text-xs font-bold text-emerald-800` (예: `STEP 2 / 5`) |

## 모양과 간격

- 모서리: 카드·패널 `rounded-2xl`, 버튼·입력·작은 상자 `rounded-xl`, 칩·북마크 `rounded-full`.
- 그림자: 경기장 카드만 `shadow-md`(hover `shadow-lg` + 살짝 위로 이동), 대화상자 `shadow-xl`. 나머지는 그림자 대신 `ring-1`.
- 패널 안쪽 여백: `p-4 sm:p-5`. 패널 사이: `space-y-4`~`space-y-5`, 카드 격자 `gap-4`(lg `gap-5`).
- 터치 영역: 버튼·입력·선택지는 최소 높이 44px(`min-h-11`).

## 페이지 폭과 반응형

| 페이지 | 폭 | 좁은 화면 → 넓은 화면 |
|---|---|---|
| 홈 `/` | `max-w-screen-2xl`, 좌우 `px-5 lg:px-8` | STEP 1~3 안내(1열 → 3열) 아래에 경기장 카드 1열 → 2열(sm) → 3열(lg, 9개 구장이 3×3), 목록 맨 아래에 플래너 안내 배너("어느 좌석이 좋을지 모르겠다면?") |
| 경기장 상세 `/stadium/:id` | `max-w-4xl` | 탭 내용 아래 체크리스트 → 오른쪽 16rem 사이드(lg) |
| 플래너 `/planner` | `max-w-4xl` | 선택지·요약 카드 1열 → 2열(sm) |
| 소개 `/about` | `max-w-3xl` | 1열 문서 |
| 로그인 `/login` | `max-w-sm` | 가운데 폼 하나 |
| 없는 주소(404) | 가운데 정렬 | "404" + 안내 문장 + 홈·플래너 버튼 두 개 |
| 관리자 `/admin` | `max-w-screen-2xl` | 경기장 선택이 드롭다운 → 왼쪽 목록(lg). 표는 가로 스크롤 |

브레이크포인트는 Tailwind 기본값(`sm` 640px, `lg` 1024px)만 쓴다. 모바일(390px)과 데스크톱(1280px 이상)에서 모두 확인한다.

## 공통 부품

| 부품 | 위치 | 쓰는 법 |
|---|---|---|
| `panel` `primary` `secondary` | `src/planner/Steps.tsx` | 카드 상자, 주요 버튼, 보조 버튼의 클래스 문자열. 새 화면도 이것을 가져다 쓴다 |
| `Choice` | `src/planner/Steps.tsx` | 하나를 고르는 버튼형 선택지(`aria-pressed`) |
| `Notice` | `src/planner/Steps.tsx` | 회색 안내 문단(로딩·빈 데이터·권한 없음) |
| `StadiumCard` | `src/components/Cards.tsx` | 홈의 경기장 카드(구단 색 윗부분 + 소개) |
| `BookmarkButton` | `src/components/BookmarkButton.tsx` | ☆/★ 북마크. 로그인 안 했으면 로그인 화면으로 |
| `SeatingGuide` | `src/components/SeatingGuide.tsx` | 좌석 배치도(확대 대화상자)와 좌석 상세 카드 |
| `Field` `Status` `input` `danger` | `src/admin/ui.tsx` | 관리자 폼: 라벨은 입력 위, 도움말은 아래. 오류·완료 메시지 |
| `SiteFooter` | `src/components/SiteFooter.tsx` | 모든 페이지 아래(`App.tsx`). 흰 바탕 + 위쪽 테두리, 데이터 출처 안내와 소개·플래너·GitHub 링크 |
| `RecordForm` | `src/admin/RecordForm.tsx` | 칸 목록(`FieldSpec[]`)대로 그리는 관리자 입력 폼 |

대화상자는 기본 `<dialog>`를 쓰고(`showModal`), 배경은 `backdrop:bg-stone-900/60`, 확인 버튼에 `autoFocus`.

## 상태 화면

| 상태 | 표시 |
|---|---|
| 불러오는 중 | 회색 문장 하나(예: "불러오는 중이에요…"), `role="status"` |
| 오류 | 무엇이 안 됐는지 + 다음 행동(예: "다시 불러오기" 버튼), `role="alert"` |
| 빈 데이터 | 비어 있다는 문장 + 할 수 있는 일(예: "경기장 카드의 ☆ 버튼을 눌러 저장해 보세요.") |
| 처리 중 | 버튼 글자를 "처리 중…"으로 바꾸고 `disabled` |
| 완료 | 초록 안내 상자 또는 대화상자(계획 저장) |
| 삭제 | 브라우저 확인 창(`confirm`)으로 한 번 묻는다 |

## 홈 상단 그림

- `src/components/HeroArt.tsx`: 하늘에서 내려다본 내야를 직접 그린 SVG(사진·선수 그림은 저작권·초상권 때문에 쓰지 않는다).
- 크레파스 느낌은 SVG 필터(`#crayon`)로 낸다: 가장자리를 살짝 흔들고, 고운 종이 결만큼 바탕이 비치게 한다. 칠 자국 띠나 사람 모양은 넣지 않는다.
- 흰 글자를 읽을 수 있게 왼쪽(모바일은 전체)을 `green-950` 그라데이션으로 어둡게 덮는다.

## 주변 지도

- `src/components/NearbyMap.tsx`: 경기장 상세 "교통·주차" 탭(역·주차장 모두)과 플래너 4단계(대중교통이면 역, 자가용이면 주차장)에 쓴다.
- 카카오 지도(`VITE_KAKAO_JS_KEY` 있을 때) 위에 경기장 마커, 역은 파란 이름표, 주차장은 초록 이름표를 얹는다. 지도 높이 `h-64 sm:h-80`, `rounded-xl`.
- 목록에는 이름, 직선거리, 대략의 도보 시간(분당 67m), 카카오맵 링크만 보여 준다. 주차 요금·운영 시간은 확인한 정보가 아니므로 적지 않고 카카오맵에서 확인하라고 안내한다. 출처 "카카오 로컬 검색"을 표시한다.
- 서버 키가 없으면(503) 아무것도 그리지 않고 기존 교통 안내만 보인다.

## 플래너 버튼

- 홈 상단의 "나만의 직관 플래너 시작" 버튼은 흰색(`bg-white`) 큰 알약 버튼(`min-h-12 px-6 text-base`)으로 둔다. 옆에 설명 문구는 붙이지 않는다.
- 목록을 다 보고도 못 고른 사람을 위해 경기장 목록 아래에 흰 배너(`ring-2 ring-emerald-700`)로 플래너를 한 번 더 안내한다.

## 아이콘

- 대부분 이모지와 글자 기호를 쓴다: ⚾(브랜드), 📍(주소), 🚇(대중교통), 🅿️(주차), ☆★(북마크), →←↗(이동·외부 링크).
- 아이콘 라이브러리는 `lucide-react`만, 꼭 필요한 곳에만 쓴다(플래너 관람 취향·좌석 근거 `Megaphone` `Eye` `Armchair` `Sparkles` `MapPin`, 저장 완료 `CircleCheck`). 장식용 아이콘에는 `aria-hidden`.

## 문구

- 해요체로 짧게 쓴다. 부탁은 "~해 주세요".
- 확인되지 않은 정보는 단정하지 않는다: 가격이 없으면 "가격 확인 필요", 임시 정보는 "예시"라고 표시하고 출처 링크를 단다.
- 좌석 추천은 "규칙·가중치 기반"으로 설명하고, AI나 머신러닝으로 표현하지 않는다.

## 접근성

- 페이지마다 `main` 하나와 `h1` 하나. 첫 Tab에 "본문 바로가기" 링크(`src/App.tsx`).
- 포커스 표시는 `src/styles.css`의 `:focus-visible` 외곽선을 지우지 않는다.
- 버튼에는 보이는 글자 또는 `aria-label`, 이미지에는 `alt`, 입력에는 연결된 라벨.
- 움직임은 카드 hover 이동 정도로만 쓰고, `prefers-reduced-motion`에서는 `src/styles.css`가 꺼 준다.
- 점검 기록은 `docs/ACCESSIBILITY.md`.

## `src/styles.css`

- 이전 템플릿에서 온 디자인 토큰(`--step-*`, `--color-ink`, `data-ground="dark"` 등)이 남아 있다. 지금 화면이 실제로
  쓰는 것은 body 기본 글꼴·크기·색, 입력 칸 기본 모양, `:focus-visible` 외곽선, reduced-motion 처리다.
- 화면의 색과 크기는 위 표의 Tailwind 클래스로 정한다. 토큰 클래스(`text-ink`, `text-step-3` 등)를 새로 섞어 쓰지 않는다.

## 바꾸면 안 되는 것

- 주요 행동 색은 emerald 하나. 구단 색을 버튼이나 본문 강조에 쓰지 않는다.
- 터치 영역 44px, 포커스 외곽선, 한글 `keep-all` 줄바꿈.
- 확인되지 않은 가격·시야·운영 정보를 확정처럼 보이게 하는 표현.
- 페이지는 `src/routes.tsx` 한 곳에서만 등록한다.

## 탭 제목·아이콘

- 페이지마다 `usePageTitle`(`src/lib/title.ts`)로 탭 제목을 "페이지 이름 | 직관모아"로 바꾼다. 홈만 "직관모아 — 야구 직관 정보 통합 가이드".
- 탭 아이콘 `public/favicon.svg`(초록 바탕 위 내야 다이아몬드), 홈 화면 아이콘 `public/apple-touch-icon.png`, 링크 공유 미리보기 `public/og-image.png`(1200×630). 셋 다 같은 다이아몬드 모양을 쓴다.

## 방문 통계

- `src/components/SiteAnalytics.tsx`: Vercel Web Analytics(쿠키 없음). 대시보드 Analytics 탭에서 방문자·페이지 조회를 본다.
- 로그인 토큰이 오가는 `/auth/callback`, `/reset-password`와 관리자 화면 `/admin`은 기록하지 않고, 보내는 주소에서 쿼리(?)·해시(#)를 지운다.
