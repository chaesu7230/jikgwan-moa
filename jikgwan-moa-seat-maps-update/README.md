# 직관모아

야구 관람객이 KBO 9개 구장의 좌석 시야, 교통·주차 정보를 한곳에서 보고 맞춤형 직관 계획을 세울 수 있는 웹서비스입니다.

운영 사이트: https://jikgwan-moa.vercel.app

## 주요 기능
- 구장 9곳 상세 정보, 좌석 배치도, 교통·주차
- 구글·네이버 소셜 로그인, 구장 북마크
- 규칙·가중치 기반 좌석 추천과 5단계 직관 플래너
- 직관 계획 저장·수정·삭제 (로그인하면 계정별 DB, 아니면 브라우저에 저장)
- 관리자 페이지 `/admin` (회원·통계, 경기장·좌석 구역·좌석 가격·교통/주차 수정)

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
| `server/services/` | 인증·OAuth 로직 |
| `server/middleware/` | 로그인·관리자 권한 확인 |
| `server/config/`, `utils/`, `validators/` | 설정, 공통 응답, 입력 검증 |
| `api/index.js` | Vercel 서버리스 진입점 |
| `public/data/` | 구장·좌석 예비 데이터와 배치도 이미지 |
| `supabase/` | DB 스키마 기록과 변경 SQL |
| `scripts/` | 개발 서버 실행, 좌석·가격 이전 SQL 생성 |
| `test/` | 자동 테스트 |

## API
`GET /api/health`, `GET /api/stadiums`, `GET /api/stadiums/:id`, `GET /api/stadiums/:id/nearby`, `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout`, `POST /api/auth/password-reset`, `PUT /api/auth/password`, `GET /api/auth/:provider/start|callback`,
`GET|PUT|DELETE /api/bookmarks`, `GET|POST /api/plans`, `PUT|DELETE /api/plans/:id`, `/api/admin/*`(관리자 전용) (보호된 API는 로그인 토큰 필요)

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
