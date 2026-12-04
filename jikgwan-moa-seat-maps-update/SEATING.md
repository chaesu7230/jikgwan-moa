# 직관모아 좌석 안내

## 구현

- `src/pages/Stadium.tsx`의 좌석 정보 탭에 `src/components/SeatingGuide.tsx`를 연결했습니다. 공식 배치도, 100~400% 확대·스크롤, 출처와 기준 시즌, 좌석 선택과 상세 카드가 있습니다. 잠실은 LG·두산 홈경기를 전환할 수 있습니다.
- 상세 카드의 후기 검색은 구장명과 공식 좌석명을 사용하며 확인된 번호가 있으면 블록도 포함합니다. 고척과 인천의 일부 좌석은 구단의 시야 자료도 연결합니다. 시야 특징은 확인된 도면의 위치·층·시설을 근거로 설명했고, 확인하지 못한 정보는 비워뒀습니다.
- `public/data/seating.json`은 로컬과 DB 마이그레이션 전에도 사용할 수 있는 좌석 데이터입니다. `server/app.js`는 구장별 DB 안내가 있는 경우 그 항목을 우선합니다. Vercel과 로컬 Express가 같은 코드를 실행합니다.
- 확보한 8개 구장의 공식 배치도는 `public/data/seat-maps/`에 포함됩니다. 수원과 대구는 공식 안내 이미지에서 배치도와 범례를 잘라냈고, 출처 아래에서 전체 원본을 열 수 있습니다.

## Supabase 적용

기존 좌석 안내 SQL을 이미 실행했다면 코드만 배포하세요. 이전 SQL로 등록한 좌석에서도 앱이 공식 배치도의 로컬 파일을 찾아 표시합니다. 처음 좌석 DB를 등록할 경우에만 대상 프로젝트 SQL Editor에서 `supabase/seat-guides.sql`을 실행하세요. 초기 테이블과 9개 구장 행이 등록된 상태를 기준으로 합니다. 좌석 JSON을 편집한 뒤에는 `node scripts/seat-migration.mjs > supabase/seat-guides.sql`로 SQL을 다시 생성할 수 있습니다.

| 대상 | 변경 |
| --- | --- |
| `stadiums.seat_guides` | 구장별 안내 목록을 JSONB로 저장합니다. 각 안내는 홈 구단, 공식 배치도 URL, 출처 URL, 확인된 시즌을 갖습니다. |
| `zones` | `guide_key`, `section`, `recommendation`, `seat_order`를 추가합니다. 기존 `name`, `side`, `feature`, `tip`, `link`를 사용합니다. |
| 좌석 등록 | 구장 ID·홈 구단 안내 키·좌석명 기준으로 등록하거나 갱신합니다. 기존 좌석 행에는 안내 키가 없어 새 좌석 카드에서 선택되지 않습니다. |

교통·주차, 북마크, 구장 기본 정보에 대한 변경 SQL은 없습니다. 좌석 요금은 아래 「좌석 요금」을 참고하세요. 테스트 PostgreSQL에서 기존 스키마와 구장 추가 SQL을 반영하고 새 마이그레이션을 두 번 실행했습니다. 좌석 건수와 기존 행 보존을 확인했습니다.

## 좌석 요금

- 요금은 `zones.price`(JSONB)에 저장하고, 관리자 페이지(`/admin` → 좌석 구역)에서 고칩니다. 가격을 넣을 때는 요금 기준·시즌·출처 링크가 꼭 필요합니다.
- `src/planner/prices.ts`는 DB에 가격 칸이 없을 때(로컬 예비 데이터, `seat-prices.sql` 실행 전) 쓰는 요금표입니다. DB에 칸이 생기면 값이 NULL이어도 DB를 따릅니다.
- `supabase/seat-prices.sql`은 `node --experimental-strip-types scripts/price-migration.mjs > supabase/seat-prices.sql`로 만듭니다. 칸을 만들고, 비어 있는 좌석에만 앱 요금표 값을 넣으므로 여러 번 실행해도 관리자가 고친 가격은 덮어쓰지 않습니다.

## 자료 출처와 확인 범위

| 구장 | 기준과 남은 확인 항목 |
| --- | --- |
| 잠실 | 2026 LG 배치도와 두산 예매처 2026 배치도. 각각의 범례로 구분했습니다. [LG 트윈스](https://www.lgtwins.com/ticket/general), [두산 NOL 티켓](https://nol.yanolja.com/ticket/genre/sports/bears), [두산 배치도 원본](https://ticketimage.interpark.com/TicketImage/sportsteam/editer/2026/03/24/99b1f42a.png) |
| 고척 | 구단의 2026 입장요금 안내가 연결하는 배치도와 좌석 사진을 사용했습니다. 구단 이미지 경로에는 2025 폴더명이 남아 있습니다. 경기별 외야 상단 운영은 예매 화면 확인이 필요합니다. [키움 히어로즈](https://heroesbaseball.co.kr/ticket/normal/viewCharge.do) |
| 인천 | 구단 2026 좌석도와 상세 시야 안내. 단체형 구역은 블록 번호나 세부 이용 조건이 안내에 없는 경우가 있습니다. [SSG 랜더스 입장권](https://www.ssglanders.com/game/ticket), [구단 시야 안내](https://app.ssglanders.com/stadium/start) |
| 수원 | 2026년 3월 구단 배치도와 범례. 블록 번호가 없는 구역은 좌석명과 방향으로 표시했습니다. [kt wiz 좌석 배치도](https://www.ktwiz.co.kr/ticket/seatmap) |
| 대전 | 2025년에 개장한 볼파크의 구단 배치도. 공식 지도에는 시즌이 적혀 있지 않고, 일부 좌석 이름은 2026 구단 티켓 안내의 정리본과 대조했습니다. 지정석 A·B 경계와 일부 특수석 블록은 공식 예매 화면에서 추가 확인이 필요합니다. [한화 이글스 구장 안내](https://www.hanwhaeagles.co.kr/MN/EP/MNEPPI01.do), [공식 배치도](https://www.hanwhaeagles.co.kr/images/pages/eagles/img_eagles_park_map.png), [2026 티켓 자료 정리](https://sports.factnows.com/guide/daejeon-ballpark-seats/) |
| 대구 | 2026 구단 티켓 운영 안내에 실린 범례와 요금표. 협찬 좌석명은 도면에 표시된 명칭을 따랐습니다. [삼성 라이온즈 티켓 운영 안내](https://www.samsunglions.com/intro/intro05_4.asp) |
| 광주 | 구단 입장권 페이지의 2025 게시 배치도와 2026 입장권 자료. 예매 등급은 2026 입장권 자료를 우선했습니다. 변경된 이름과 판매 블록은 예매 화면과 대조가 필요합니다. [KIA 타이거즈 입장권](https://tigers.co.kr/ticket/reservation), [2026 입장권 자료](https://tigers.co.kr/files/resource/2026/02/24/260224_ticket.png) |
| 사직 | 구단 웹 페이지가 점검 화면으로 연결되어 최신 공식 배치도를 직접 확보하지 못했습니다. 공식 앱·예매 링크와 일부 확인된 좌석을 연결했습니다. 2026 증설 이후 전체 좌석명과 블록은 공식 앱에서 추가 확인이 필요합니다. [롯데 자이언츠 공식 앱](https://play.google.com/store/apps/details?id=com.giantsclub.gifan), [롯데 구단 자료](https://blog.lotte.co.kr/47988), [KBO에 게재된 2026 개편 보도](https://www.koreabaseball.com/MediaNews/News/KboPhoto/View.aspx?bdSe=518033) |
| 창원 | 구단 창원NC파크 공식 배치도. 도면에 발행 시즌이 없어서 표기 미확인으로 표시했습니다. 경기별 판매명과 상층 세부 블록은 예매 화면 확인이 필요합니다. [NC 다이노스 구장 안내](https://www.ncdinos.com/dinos/stadium.do) <br>좌석 요금은 경기·좌석마다 바뀌는 다이내믹 프라이싱이라 구단 고정 요금표가 없습니다. 2026 시즌 예매 화면 가격을 모은 참고 범위(운영자 제공)를 "참고 범위"로 표시합니다. [다이내믹 프라이싱 공지](https://www.ncdinos.com/dinos/notice/view.do?seq=541800) |
