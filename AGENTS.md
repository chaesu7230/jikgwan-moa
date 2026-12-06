# 직관모아 프로젝트 개발 지침 (AGENTS.md)

## 1. 프로젝트 개요

직관모아는 야구 관람객이 경기장별 좌석 시야, 교통 및 주차 정보를 한곳에서 확인하고 맞춤형 직관 계획을 수립할 수 있도록 지원하는 웹서비스이다.

핵심 목표는 정보 탐색 시간 단축, 좌석 선택 편의성 향상, 체계적인 직관 준비 지원이다.

운영 사이트: https://jikgwan-moa.vercel.app

## 2. 기술 스택

- Frontend: React, TypeScript, Vite, Tailwind CSS
- Backend: Node.js, Express, REST API
- Database: Supabase, PostgreSQL
- Authentication: Supabase Auth, JWT, Google OAuth, Naver OAuth
- Deployment: GitHub, Vercel
- Package Manager: npm

## 3. 프로젝트 구조

실제 애플리케이션의 루트 디렉터리는 `jikgwan-moa-seat-maps-update/`이다.

아래 경로는 해당 디렉터리를 기준으로 한다.

- `src/pages/`: 서비스 페이지
- `src/components/`: 재사용 가능한 UI 컴포넌트
- `src/planner/`: 직관 플래너, 좌석 추천 및 저장 로직
- `src/auth.tsx`: 사용자 인증 및 북마크 상태 관리
- `src/stadiums.ts`: 경기장 데이터 타입 및 조회
- `src/admin/`: 관리자 화면 컴포넌트 및 관리자 API 호출
- `src/routes.tsx`: 페이지 라우팅
- `server/app.js`: Express 애플리케이션 및 REST API
- `server/index.js`: 로컬 서버 실행
- `api/index.js`: Vercel 서버리스 함수 진입점
- `public/data/`: 경기장 및 좌석 예비 데이터
- `public/data/seat-maps/`: 경기장 좌석 배치도
- `supabase/`: 데이터베이스 스키마 및 데이터 관리 SQL
- `test/`: 테스트 코드
- `scripts/`: 개발 및 데이터 관리 스크립트

세부 UI 지침은 `DESIGN.md`, 좌석 데이터 관련 사항은 `SEATING.md`를 참고한다.

## 4. 현재 구현된 기능

- KBO 경기장 9곳의 상세 정보 제공
- 경기장별 좌석 배치도 및 시야 정보 제공
- 교통 및 주차 정보 제공
- 이메일 회원가입 및 로그인, 비밀번호 재설정
- 구글 및 네이버 소셜 로그인
- 사용자별 경기장 북마크 등록 및 해제
- 가중치 및 규칙 기반 맞춤형 좌석 추천
- 5단계 직관 플래너
- 관리자 페이지(회원·통계 조회, 경기장·좌석 구역·좌석 가격·교통/주차 정보 수정)
- 직관 계획 및 준비 체크리스트 저장

북마크는 Supabase에 저장한다.

직관 계획은 로그인 여부에 따라 저장 위치가 다르다.

- 로그인한 경우: Supabase `plans` 테이블에 계정별로 저장한다(`/api/plans`). 서버는 JWT로 확인한 사용자 ID로만 조회·수정·삭제한다.
- 로그인하지 않은 경우: 브라우저 localStorage에 저장한다(`jikgwan-planner-v1:` 키). 로그인해도 자동으로 계정에 옮겨지지 않는다.
- 경기장 상세의 준비 체크리스트는 로그인 여부와 관계없이 브라우저 localStorage에 저장한다(`plan-<경기장 ID>` 키).

## 5. 주요 페이지

- `/`: 경기장 목록 및 메인 화면
- `/stadium/:id`: 경기장 상세 정보
- `/login`: 회원가입 및 로그인
- `/auth/callback`: 소셜 로그인, 가입 확인·비밀번호 재설정 메일 링크 처리
- `/reset-password`: 새 비밀번호 입력(재설정 메일 링크로만 들어옴)
- `/planner`: 맞춤형 직관 플래너
- `/about`: 서비스 및 프로젝트 소개
- `/admin`: 관리자 페이지. `ADMIN_EMAILS`에 등록된 계정만 접근
- 그 밖의 주소: "페이지를 찾을 수 없어요"(404) 화면

## 6. REST API

- GET `/api/health`: 서버 상태 확인
- GET `/api/stadiums`: 경기장 목록 조회
- GET `/api/stadiums/:id`: 경기장 상세 조회
- GET `/api/stadiums/:id/nearby`: 경기장 주변 지하철역·주차장(카카오 로컬 검색, 서버 키 `KAKAO_REST_API_KEY` 없으면 503)
- POST `/api/auth/signup`: 회원가입
- POST `/api/auth/login`: 로그인
- POST `/api/auth/logout`: 로그아웃(서버에서 세션 폐기)
- POST `/api/auth/password-reset`: 비밀번호 재설정 메일 요청(가입 여부와 관계없이 같은 응답)
- PUT `/api/auth/password`: 새 비밀번호 저장(재설정 링크 토큰 필요, 다른 기기 로그인 해제)
- GET `/api/auth/:provider/start`: 소셜 로그인 시작
- GET `/api/auth/:provider/callback`: 소셜 로그인 콜백
- GET `/api/bookmarks`: 사용자 북마크 조회
- PUT `/api/bookmarks/:id`: 북마크 등록
- DELETE `/api/bookmarks/:id`: 북마크 삭제
- GET `/api/plans`: 내 직관 계획 목록 조회
- POST `/api/plans`: 직관 계획 저장
- PUT `/api/plans/:id`: 직관 계획 수정
- DELETE `/api/plans/:id`: 직관 계획 삭제
- GET `/api/admin/me`: 관리자 권한 확인
- GET `/api/admin/stats`: 회원·북마크·계획 통계(읽기 전용)
- GET `/api/admin/stadiums`, GET/PATCH `/api/admin/stadiums/:id`: 경기장 조회 및 수정
- POST `/api/admin/stadiums/:id/zones`, PATCH/DELETE `/api/admin/zones/:zoneId`: 좌석 구역 관리
- POST `/api/admin/stadiums/:id/transit`, PATCH/DELETE `/api/admin/transit/:transitId`: 교통·주차 관리

API 변경 시 기존 응답 형식과 프론트엔드의 호환성을 확인한다.

## 7. 데이터베이스 및 데이터 관리

현재 주요 테이블은 다음과 같다.

- `stadiums`: 경기장 기본 정보
- `zones`: 좌석 구역 정보. 좌석 요금은 `zones.price`(JSONB)
- `transit`: 교통 및 주차 정보
- `bookmarks`: 사용자별 북마크 정보
- `plans`: 사용자별 직관 계획(`draft` JSONB)

경기장 데이터는 Supabase 조회를 우선하며, 조회 실패 또는 데이터가 없는 경우 예비 JSON 데이터를 사용한다.

- DB 구조 변경 시 관련 SQL 파일과 데이터 타입을 함께 수정한다.
- 경기장 ID와 테이블 간 참조 관계를 유지한다.
- 운영 데이터의 삭제 및 초기화는 사용자 승인 없이 수행하지 않는다.
- 실제로 확인하지 않은 가격, 좌석 시야, 운영 정보를 임의로 생성하지 않는다.
- 데이터 출처와 예시 여부를 명확하게 표시한다.

## 8. 인증 및 보안 규칙

- 사용자 인증은 Supabase Auth를 사용한다.
- 관리자 API는 JWT 검증 후 서버 환경 변수 `ADMIN_EMAILS`(쉼표 구분)에 있는 이메일만 허용한다.
- 보호된 API는 JWT를 검증한 후 실행한다.
- 사용자별 데이터 접근 시 인증된 사용자 ID를 기준으로 조회한다.
- 클라이언트가 전달한 사용자 ID를 그대로 신뢰하지 않는다.
- 북마크 테이블의 RLS 설정을 유지하고 사용자 간 데이터 접근을 차단한다.
- `SUPABASE_SERVICE_ROLE_KEY`는 서버에서만 사용한다.
- OAuth Client Secret, 비밀번호, 토큰 등 민감 정보를 프론트엔드 코드나 GitHub에 노출하지 않는다.
- 실제 환경 변수 파일은 커밋하지 않는다.
- 소셜 로그인 변경 시 운영 도메인과 OAuth 콜백 주소의 일치 여부를 확인한다.
- 사용자 입력값을 서버에서 검증한다.
- 로그인(IP+이메일 10분 10회)·회원가입(IP 1시간 10회)·비밀번호 재설정 메일(IP 1시간 5회)은 횟수를 넘으면 429로 막는다(`server/middleware/rateLimit.js`). 메모리 방식이라 서버리스 인스턴스마다 따로 센다.
- API 응답에는 보안 헤더를 붙이고 `X-Powered-By`를 숨긴다(`server/middleware/security.js`). 화면 페이지의 보안 헤더는 `vercel.json`의 `headers`에서 설정한다.
- 없는 API 주소와 처리 중 오류는 `{ success: false, message }` JSON으로 응답하고, 내부 오류 내용은 응답에 넣지 않는다(`server/middleware/errors.js`).

로그아웃 시 서버에서 세션을 폐기하고, 토큰 만료 시 자동 로그아웃과 안내를 한다. 토큰 자동 갱신은 구현하지 않았고(만료되면 다시 로그인), 토큰은 localStorage에 저장한다. 이메일 회원가입은 Supabase의 이메일 확인 설정을 따른다: 켜져 있으면 확인 메일 링크(`/auth/callback`)로 로그인되고, 이미 가입된 이메일인지는 응답으로 드러내지 않는다. 비밀번호 재설정 메일도 `/auth/callback`(`type=recovery`)으로 돌아오고, 토큰은 주소에 남기지 않고 `/reset-password`로 넘긴다.

## 9. 코드 작성 규칙

- 기존 React 및 TypeScript 구조를 유지한다.
- 재사용 가능한 UI는 컴포넌트로 분리한다.
- 화면 표시, 비즈니스 로직, 데이터 접근의 책임을 구분한다.
- 향후 서버 코드는 MVC 또는 MVCS 구조를 고려하여 개선한다.
- 기존 API와 데이터 타입을 우선 활용한다.
- 불필요한 라이브러리와 중복 코드를 추가하지 않는다.
- 기존 디자인 시스템과 모바일 반응형 UI를 유지한다.
- 로딩, 오류, 빈 데이터 상태를 고려한다.
- 요청받은 범위 외의 기능을 임의로 수정하지 않는다.

## 10. 직관 플래너 개발 규칙

직관 플래너는 다음 5단계로 구성한다.

1. 구장 및 방문 조건 선택
2. 관람 취향 선택
3. 맞춤 좌석 추천 및 비교
4. 교통 및 주차 확인
5. 나의 직관 계획

좌석 추천은 관람 스타일, 예산, 좌석 방향 및 회피 조건을 반영한다.

- 추천 점수 계산은 `src/planner/recommend.ts`에서 관리한다.
- 계획 저장 로직은 `src/planner/storage.ts`에서 관리한다.
- 확인되지 않은 좌석 가격은 확정 가격으로 표시하지 않는다.
- 좌석 가격은 DB(`zones.price`)를 우선하고, DB에 가격 칸이 없을 때만 `src/planner/prices.ts`를 쓴다. 가격에는 출처·기준·시즌을 함께 저장한다.
- 현재 추천 방식은 규칙 및 가중치 기반이며 머신러닝 모델로 표현하지 않는다.
- DB 연동 개선 시 기존 계획의 호환성과 사용자별 접근 권한을 고려한다.

## 11. 빌드 및 테스트

애플리케이션 루트에서 다음 명령을 사용한다.

- `npm ci`: 의존성 설치
- `npm run dev`: 개발 환경 실행
- `npm run build`: TypeScript 검사 및 빌드
- `npm test`: 자동 테스트(`test/*.test.mjs`, Supabase 키 없이 실행)
- `npm run check`: 테스트와 빌드를 함께 실행

DB 구조 변경 SQL(`supabase/`)은 Supabase SQL Editor에서 실행하며, 운영 DB에는 사용자 승인 없이 실행하지 않는다.

변경 후 다음 사항을 검증한다.

- 경기장 목록 및 상세 정보 조회
- 좌석 배치도와 시야 정보 표시
- 이메일 및 소셜 로그인
- 로그인 사용자별 북마크 접근
- 좌석 추천과 직관 플래너 저장
- 모바일 및 데스크톱 화면
- API 오류 및 비정상 입력 처리

실행하지 않은 테스트를 성공했다고 보고하지 않는다.

## 12. GitHub 및 Vercel 배포 규칙

- `main`은 운영 브랜치로 관리한다.
- 주요 기능 변경은 별도의 작업 브랜치에서 진행한다.
- 커밋 메시지는 feat, fix, docs, refactor, test, chore 등의 유형을 사용한다.
- Preview 배포에서 빌드 및 주요 기능을 검증한 후 Pull Request를 병합한다.
- Vercel Root Directory는 `jikgwan-moa-seat-maps-update`를 유지한다.
- 배포 루트와 인증 설정은 사용자 승인 없이 변경하지 않는다.
- Production 배포 후 주요 기능과 인증 기능을 다시 확인한다.
- 기존에 정리한 중복 프로젝트 폴더를 다시 생성하지 않는다.

## 13. 향후 개선 사항

- 데이터베이스 스키마 최신화
- 로그인 및 인증 보안 강화
- 로그인 전 브라우저에 저장한 계획을 계정으로 옮기기
- MVC 또는 MVCS 구조 개선
- 프로젝트 전용 SKILL.md 작성
- 자동화 테스트 및 GitHub Actions CI 구축
- README 및 시스템 아키텍처 문서 작성
- 사용자 테스트 및 서비스 KPI 측정

완료된 기능과 향후 구현 예정인 기능을 명확하게 구분한다.
