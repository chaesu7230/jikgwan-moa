## 이 앱
직관모아: 야구 직관 정보 통합 가이드(수업 기획안 기반 MVP). 로그인·후기·사진 업로드 없음, 정적 데이터.
- 홈(/): 경기장 2곳(잠실, 고척) 선택. 데이터는 src/stadiums.ts.
- /stadium/:id: 시야·먹거리·교통주차 탭 + 직관 계획 체크리스트(브라우저 localStorage).
- "예시" 표기 데이터는 실제 사진·메뉴로 교체 필요. 향후: 지도 API, 북마크, 후기.
- 구조: 경기장 데이터는 public/data/stadiums.json 을 fetch(useStadiums), 카드는 src/components/Cards.tsx(props). /about 은 교수님 안내(문제→해결→기능→흐름→계획) 순서의 기획 소개 페이지.
- 백엔드: Express(server/index.js, 8787)가 /api/stadiums, /api/stadiums/:id 제공(Model/Controller 구분). 데이터는 Supabase(stadiums, zones, foods, transit; 스키마·시드 supabase/schema.sql). 테이블이 없으면 public/data/stadiums.json 으로 대체. 키는 SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY(서버 전용).
- 주의: Express 라 BAZE 호스팅 배포는 불가. 배포는 사용자가 Vercel 에서(서버리스 변환 필요).
- Vercel 배포용: server/app.js(Express 앱), api/index.js(Vercel 함수 진입), vercel.json(rewrites), .env.example. 로컬은 server/index.js 가 listen.
- 북마크/로그인: 이메일+비밀번호. 서버가 Supabase Auth 로 가입·로그인 후 토큰(JWT)을 주고, 화면은 Bearer 로 보낸다(서버가 토큰 검증). 테이블 bookmarks(supabase/bookmarks.sql). 화면: /login, 홈의 '내 북마크', 카드·상세의 북마크 버튼. 경기장 순서(고척이 먼저)는 사용자가 그대로 두기로 함.
- 소셜 로그인: 구글·네이버(서버가 OAuth 처리, /api/auth/:provider/start·callback, 화면 /auth/callback). 키는 GOOGLE_CLIENT_ID/SECRET, NAVER_CLIENT_ID/SECRET(Vercel 환경 변수에도 필요). 네이버는 이메일을 합치지 않고 별도 계정. 키가 없으면 '준비 중' 안내.
- 구장 9곳(KBO 전체). 추가 7곳은 supabase/stadiums-7.sql 을 SQL Editor 에서 실행해야 반영. 구장별 좌석·먹거리·교통은 사용자가 준 표 기준(후기 기반 표시 포함). 정보 갱신은 supabase/stadiums-7-update.sql 실행.
