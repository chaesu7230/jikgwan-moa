---
name: jikgwan-moa
description: 직관모아(KBO 구장 정보와 직관 플래너) 프로젝트에서 기능 추가, 좌석 데이터 수정, API 변경, DB 변경, 배포 점검을 할 때 따르는 작업 절차.
---

# 직관모아 작업 스킬

먼저 `AGENTS.md`를 읽고, 화면은 `DESIGN.md`, 좌석 데이터는 `SEATING.md`를 확인한다. 앱 루트는 `jikgwan-moa-seat-maps-update/`.

## 작업 절차
1. 요청 범위를 확인하고 범위 밖 기능은 건드리지 않는다.
2. 작업 브랜치를 만든다(`feat/`, `fix/`, `docs/`). `main`에 직접 커밋하지 않는다.
3. 기존 React·TypeScript 구조와 타입(`src/stadiums.ts`)을 따른다.
4. 변경 후 `npm test`와 `npm run build`를 실행한다.
5. 커밋 메시지는 `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:` 형식으로 쓴다.
6. 작업 브랜치의 Vercel Preview에서 화면을 확인하고, PR을 열어 CI 통과를 확인한 뒤 병합한다. 병합 후 운영 배포 성공을 확인한다.
7. 실행하지 않은 검증은 성공했다고 쓰지 않는다.

## 데이터 규칙
- 확인하지 않은 가격, 좌석명, 시야, 운영 정보를 만들지 않는다. 예시는 화면에 표시한다.
- 좌석 배치도는 구단 공식 자료를 우선하고 출처를 남긴다.
- 좌석 가격은 DB `zones.price`를 우선하고, 없을 때만 `src/planner/prices.ts`를 쓴다. 출처·기준·시즌을 함께 남기고, 다이내믹 프라이싱 구장은 "참고 범위"로 표시한다.
- 주변 역·주차장(카카오 로컬)은 이름·거리·링크만 보여 주고, 주차 요금·운영 시간은 확인한 정보가 아니면 적지 않는다.
- DB 변경은 `supabase/` SQL과 타입을 함께 고치고 `docs/ERD.md`를 갱신한다.
- 운영 DB의 삭제·초기화와 `supabase/` 변경 SQL 실행은 사용자 승인 없이 하지 않는다.

## 보안 규칙
- 보호 API는 JWT를 검증하고 사용자 ID는 토큰에서만 얻는다.
- `SUPABASE_SERVICE_ROLE_KEY`, OAuth 비밀값, `KAKAO_REST_API_KEY`는 서버 환경 변수로만 쓰고 커밋하지 않는다.
- 브라우저에 노출되는 값은 `VITE_` 접두어(예: `VITE_KAKAO_JS_KEY`, 카카오에 등록한 도메인에서만 동작)만 쓴다.
- 인증 흐름(가입 확인·비밀번호 재설정 메일 → `/auth/callback`)이나 OAuth 콜백을 바꿀 때는 Supabase Redirect URLs와 운영 도메인이 맞는지 확인한다.
- 입력은 서버에서 검증한다(`server/validators/`).

## 플래너 규칙
- 5단계: 구장·방문 조건, 관람 취향, 좌석 추천·비교, 교통·주차, 나의 계획.
- 추천 점수는 `src/planner/recommend.ts`, 저장은 `src/planner/storage.ts`.
- 추천은 규칙·가중치 기반이며 머신러닝이라고 표현하지 않는다.

## 완료 기준
- 테스트와 빌드 통과, 모바일·데스크톱 확인, 로딩·오류·빈 상태 처리, 관련 문서 갱신.
