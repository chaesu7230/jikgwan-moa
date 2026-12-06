# 직관모아

> 야구 직관의 모든 정보, 한곳에 모아!

KBO 9개 구장의 좌석 시야와 교통·주차 정보를 한곳에서 보고, 예산과 취향에 맞는 좌석을 추천받아 직관 계획을 세우는 웹서비스입니다.

운영 사이트: https://jikgwan-moa.vercel.app

| 홈 | 구장 상세(좌석 시야) | 플래너(맞춤 좌석 추천) |
|---|---|---|
| ![홈](docs/screenshots/home.png) | ![구장 상세](docs/screenshots/stadium.png) | ![플래너](docs/screenshots/planner.png) |

## 문제 정의

처음 가는 야구장을 준비하는 팬은 필요한 정보를 여러 곳에서 따로 찾아야 합니다.

| 필요한 정보 | 지금까지 찾던 곳 |
|---|---|
| 좌석별 시야 | 팬 커뮤니티, 블로그 |
| 교통 | 지도 앱 |
| 주차 | 블로그 검색 |
| 내게 맞는 좌석 | 여러 후기를 비교하며 직접 고민 |

정보가 흩어져 있어 직관 준비에 불필요한 시간과 노력이 듭니다.

### 타깃 사용자
원정 경기나 처음 가는 야구장을 준비하는 야구 팬.

> **페르소나(가상)** · 김민지(23, 대학생)
> 좋아하는 팀의 원정 경기를 보러 처음으로 다른 지역 야구장에 가려 한다. 좌석 시야와 교통·주차를 미리 알고 싶지만 여러 사이트를 오가야 하고, 예산에 맞는 좌석을 고르기도 어렵다.

## 핵심 가치

| 핵심 가치 | 직관모아에서 |
|---|---|
| 정보의 통합 | 구장마다 좌석 시야, 교통, 주차를 한 페이지에 모음 |
| 탐색의 효율 | "좌석 정보"와 "교통·주차" 탭으로 나눠 필요한 정보만 바로 확인 |
| 준비의 편의 | 5단계 플래너로 좌석 선택부터 이동 계획까지 정리하고 저장 |

좌석 시야만 다루는 서비스와 달리, 교통·주차 정보와 예산·취향 기반 좌석 추천까지 함께 제공합니다.

## 주요 기능
- **구장 정보**: KBO 9개 구장 상세, 공식 좌석 배치도, 구역별 시야 안내
- **교통·주차**: 구장별 교통 안내, 카카오 지도로 가까운 지하철역·주차장 표시(직선거리·도보 시간)
- **맞춤 좌석 추천**: 관람 스타일, 예산, 좌석 방향, 피하고 싶은 조건을 반영한 규칙·가중치 기반 추천과 좌석 비교
- **좌석 가격**: 확인된 요금만 출처·시즌과 함께 표시. 다이내믹 프라이싱 구장(NC)은 참고 범위로 표시
- **5단계 직관 플래너**: 구장·방문 조건 → 관람 취향 → 좌석 추천 → 교통·주차 → 나의 계획
- **계정**: 이메일 회원가입·로그인(가입 확인 메일), 비밀번호 재설정, 구글·네이버 로그인
- **저장**: 구장 북마크, 직관 계획 저장·수정·삭제(로그인하면 계정별 DB, 아니면 브라우저), 구장별 준비 체크리스트
- **관리자 페이지** `/admin`: 회원·통계 조회, 경기장·좌석 구역·좌석 가격·교통/주차 수정

## 시스템 구조

```mermaid
flowchart LR
  U[사용자 브라우저<br/>React · Vite · Tailwind] -->|REST /api| V[Vercel 서버리스<br/>Express MVC]
  U -->|지도 그리기| KM[카카오 지도 JS SDK]
  V -->|조회·저장| S[(Supabase<br/>PostgreSQL)]
  V -->|JWT 검증·로그인| A[Supabase Auth<br/>이메일 · 구글 · 네이버]
  V -->|주변 역·주차장 검색| KL[카카오 로컬 API]
  V -.->|DB 조회 실패 시| J[예비 JSON 데이터]
```

- 화면(React)은 `/api`만 호출하고, 서버(Express)가 Supabase와 카카오 API를 대신 호출합니다. 서비스 키와 REST 키는 서버에만 둡니다.
- 서버는 `routes → controllers → services/models` 구조(MVC)로 나뉩니다.
- 경기장 데이터는 Supabase를 먼저 조회하고, 실패하면 `public/data/`의 예비 데이터를 씁니다.

## 기술 스택
React · TypeScript · Vite · Tailwind CSS / Node.js · Express / Supabase(PostgreSQL, Auth) / GitHub Actions · Vercel

## 실행
```bash
npm ci
npm run dev     # 개발 서버
npm test        # 자동 테스트 (Supabase 키 불필요)
npm run build   # 타입 검사와 빌드
npm run check   # 테스트 + 빌드
```
서버 환경 변수: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_EMAILS`(관리자 이메일, 쉼표 구분), `KAKAO_REST_API_KEY`(주변 역·주차장 검색) 등은 Vercel/로컬 환경에만 두고 저장소에 올리지 않습니다.

지도 표시: `VITE_KAKAO_JS_KEY`(카카오 JavaScript 키, 브라우저에 노출되는 키라 카카오 개발자 콘솔에 등록한 도메인에서만 동작)를 Vercel 환경 변수에 넣고 다시 배포합니다. 두 키가 없으면 지도·주변 목록 없이 기존 교통 안내만 보입니다.

## 구조
| 경로 | 역할 |
|---|---|
| `src/pages/` | 화면 (홈, 구장 상세, 로그인, 플래너, 소개, 관리자) |
| `src/admin/` | 관리자 화면 부품과 관리자 API 호출 |
| `src/planner/` | 좌석 추천(`recommend.ts`), 계획 저장(`storage.ts`) |
| `server/app.js` | Express 앱 구성 |
| `server/routes/` | URL과 컨트롤러 연결 |
| `server/controllers/` | 요청·응답 처리 |
| `server/models/` | Supabase 데이터 접근 |
| `server/services/` | 인증·OAuth, 카카오 주변 검색 |
| `server/middleware/` | 로그인·관리자 권한 확인, 요청 횟수 제한, 보안 헤더, 공통 404·오류 응답 |
| `server/config/`, `utils/`, `validators/` | 설정, 공통 응답, 입력 검증 |
| `api/index.js` | Vercel 서버리스 진입점 |
| `public/data/` | 구장·좌석 예비 데이터와 배치도 이미지 |
| `supabase/` | DB 스키마 기록과 변경 SQL |
| `scripts/` | 개발 서버 실행, 좌석·가격 이전 SQL 생성 |
| `test/` | 자동 테스트 |

## API
`GET /api/health`, `GET /api/stadiums`, `GET /api/stadiums/:id`, `GET /api/stadiums/:id/nearby`, `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout`, `POST /api/auth/password-reset`, `PUT /api/auth/password`, `GET /api/auth/:provider/start|callback`,
`GET|PUT|DELETE /api/bookmarks`, `GET|POST /api/plans`, `PUT|DELETE /api/plans/:id`, `/api/admin/*`(관리자 전용) (보호된 API는 로그인 토큰 필요)

## 개발 과정
- `main`은 운영 브랜치이고, 기능은 작업 브랜치에서 개발합니다.
- 작업 브랜치에 올리면 Vercel이 Preview 사이트를 만들고, Preview에서 확인한 뒤 Pull Request로 병합합니다. 병합하면 운영 사이트에 자동 배포됩니다.
- GitHub Actions CI(`.github/workflows/ci.yml`)가 Pull Request와 `main` 반영 때마다 `npm ci → npm test → npm run build`를 실행합니다.

## 문서
- [AGENTS.md](AGENTS.md): 개발 지침
- [DESIGN.md](DESIGN.md): UI 기준
- [SEATING.md](SEATING.md): 좌석 데이터 출처
- [docs/ERD.md](docs/ERD.md): DB 설계
- [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md): 접근성 점검 기록
- [SKILL.md](SKILL.md): AI 작업 지침

## 알려진 한계
- 이메일 회원가입은 Supabase "Confirm email" 설정을 따른다(켜져 있으면 확인 메일의 링크를 눌러야 로그인). 구글로만 가입한 계정은 "비밀번호를 잊었어요"로 비밀번호를 만들면 이메일 로그인도 쓸 수 있다. 네이버 계정은 내부용 이메일을 써서 메일을 받을 수 없다
- 좌석 가격·시야는 확인된 범위만 표시하며 예시는 화면에 표기

## 향후 계획
- 로그인 전 브라우저에 저장한 계획을 계정으로 옮기기
- 데이터베이스 스키마 최신화, 로그인·인증 보안 강화
- 사용자 테스트와 서비스 KPI 측정(플래너 완료율 등)
