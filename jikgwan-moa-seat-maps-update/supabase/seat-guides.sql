-- 직관모아 공식 좌석 안내. Supabase SQL Editor에서 이 파일 전체를 실행하세요.
-- 구장별 안내와 guide_key가 있는 좌석만 갱신하며 기존 좌석 행은 보존합니다.
begin;

alter table public.stadiums add column if not exists seat_guides jsonb;
alter table public.zones
  add column if not exists guide_key text,
  add column if not exists section text,
  add column if not exists recommendation text,
  add column if not exists seat_order integer;

create unique index if not exists zones_stadium_guide_name_key
  on public.zones (stadium_id, guide_key, name);

update public.stadiums set seat_guides = '[{"key":"lg","team":"LG 트윈스","sourceName":"LG 트윈스 일반 티켓","sourceUrl":"https://www.lgtwins.com/ticket/general","mapUrl":"https://ep-prod-cdcqfmasbve4b4gv.a01.azurefd.net/static/images/sub/ticket/c0.png","season":2026,"note":"LG 홈경기에서는 배치도 오른쪽이 1루예요. 두산 홈경기는 상단의 구단 선택을 바꿔 예매 표기를 확인해 주세요.","mapPreviewUrl":"/data/seat-maps/jamsil-lg.png"},{"key":"doosan","team":"두산 베어스","sourceName":"두산 베어스 NOL 티켓 좌석 안내","sourceUrl":"https://nol.yanolja.com/ticket/genre/sports/bears","mapUrl":"https://ticketimage.interpark.com/TicketImage/sportsteam/editer/2026/03/24/99b1f42a.png","season":2026,"note":"두산 홈경기의 배치도 오른쪽이 1루예요. 중앙석과 NOL존처럼 LG 홈경기와 표기가 다른 구역이 있어요.","mapPreviewUrl":"/data/seat-maps/jamsil-doosan.png"}]'::jsonb where id = 'jamsil';

insert into public.zones (stadium_id, guide_key, name, section, side, feature, recommendation, tip, link, seat_order)
select s.id, v.guide_key, v.name, v.section, v.side, v.feature, v.recommendation, v.tip, v.link, v.seat_order
from public.stadiums as s
cross join (values
  ('lg', '프리미엄석', null, '중앙 내야', '홈플레이트 뒤쪽 중앙에서 투수와 타자를 정면에 가깝게 마주하는 자리예요.', '투구와 타격을 집중해서 보고 싶은 사람', null, null, 1),
  ('lg', '테이블석', '110~113, 212~215', '중앙 양옆', '프리미엄석 좌우의 탁자 좌석이에요. 중앙에 가까우면서 간식이나 음료를 올려둘 공간이 있어요.', '일행과 먹거리를 놓고 관람하려는 사람', null, null, 2),
  ('lg', '익사이팅존', null, '1루·3루 내야 하단', '양쪽 파울라인을 따라 경기장 가까이 배치돼요.', '선수의 움직임을 가까이에서 보고 싶은 사람', '구단은 안전상 초등학생 이하의 입장을 제한해요.', null, 3),
  ('lg', '블루석', '107~109, 114~116, 209~211, 216~218', '1루·3루 내야', '테이블석과 오렌지석 사이예요. 중앙에서 약간 비껴 있어 내야를 사선으로 봐요.', '내야 플레이와 벤치 쪽을 함께 보고 싶은 사람', null, null, 4),
  ('lg', '오렌지석', '205~208, 219~222', '1루·3루 내야', '내야 중간의 응원석이에요. LG 홈 응원을 하려면 1루 쪽을 확인하세요.', '함께 응원가를 부르고 싶은 사람', '응원 분위기보다 조용한 관람을 원하면 다른 구역을 비교해 보세요.', null, 5),
  ('lg', '레드석', '101~106, 117~122, 201~204, 223~226', '1루·3루 내야', '내야 양 끝에서 베이스라인과 코너 쪽을 따라 경기를 봐요.', '1루나 3루에서 벌어지는 플레이를 보고 싶은 사람', null, null, 6),
  ('lg', '네이비석', '301~334', '내야 상단', '내야 위를 한 바퀴 둘러싸는 층이에요. 중앙 블록에서는 그라운드 전체를 살피기 좋아요.', '수비 위치와 주루를 한눈에 보고 싶은 사람', '중앙과 양쪽 끝의 관람 각도가 달라요.', null, 7),
  ('lg', '그린응원석(외야)', '405~408', '1루 쪽 외야', '배치도에서 외야 그린석과 별도로 표시된 응원 블록이에요.', '외야에서 응원하고 싶은 사람', null, null, 8),
  ('lg', '그린석(외야)', '401~404, 409~422', '외야', '외야 펜스 뒤에 있어 외야수 움직임이 가까워지고 홈플레이트는 멀어져요.', '외야 타구를 따라가며 관람하려는 사람', null, null, 9),
  ('lg', '휠체어석', '101~102B, 109B, 114B, 121~122B', '1루·3루 내야', '공식 티켓 안내에서 동반인석 유무를 블록별로 구분해요.', '휠체어 이용 관람객', '101B·122B에는 동반인석이 없는 좌석도 있어요. 예매 권종을 확인하세요.', null, 10),
  ('doosan', '중앙석(VIP석)', null, '중앙 내야', '홈플레이트 뒤쪽의 하늘색 중앙 구역에서 타석을 정면에 가깝게 봐요.', '투수와 타자를 가까이 보고 싶은 사람', null, null, 11),
  ('doosan', 'NOL존(익사이팅존)', null, '1루·3루 내야 하단', '양쪽 파울라인과 바로 맞닿은 분홍색 구역이에요.', '플레이가 진행되는 높이에서 선수들을 가까이 보고 싶은 사람', '공식 예매처는 초등학생 이하의 입장을 제한해요.', null, 12),
  ('doosan', '테이블석', '110~113, 212~215', '중앙 양옆', '중앙석 좌우를 잇는 탁자 구역이에요.', '일행과 식음료를 올려두고 보기 원하는 사람', null, null, 13),
  ('doosan', '블루지정석', '107~109, 114~116, 209~211, 216~218', '1루·3루 내야', '테이블석과 오렌지지정석 사이에서 내야 쪽을 비스듬히 봐요.', '베이스 주변 플레이와 타석을 함께 보고 싶은 사람', null, null, 14),
  ('doosan', '오렌지지정석(응원석)', '205~208, 219~222', '1루·3루 내야', '두산 공식 좌석도에서 응원석으로 따로 표기되는 내야 블록이에요.', '응원가와 단체 응원을 즐기려는 사람', '두산 홈 응원은 1루 쪽 블록을 확인하세요.', null, 15),
  ('doosan', '레드지정석', '101~106, 117~122, 201~204, 223~226', '1루·3루 내야', '양쪽 내야 코너 쪽에 이어지고 블루보다 중앙에서 멀어요.', '베이스라인과 코너 쪽 플레이를 함께 보고 싶은 사람', null, null, 16),
  ('doosan', '네이비지정석', '301~334', '내야 상단', '내야 뒤쪽 상층을 길게 둘러싸는 좌석이에요.', '필드 전체와 수비 움직임을 넓게 보고 싶은 사람', '양 끝 블록과 뒤쪽 중앙 블록의 관람 각도가 달라요.', null, 17),
  ('doosan', '외야일반석', '401~404, 409~422', '외야', '외야 펜스 뒤에서 내야를 마주 보며 외야수의 동작을 가까이 볼 수 있어요.', '외야 수비와 장타를 따라가려는 사람', null, null, 18),
  ('doosan', '외야응원석', '405~408', '1루 쪽 외야', '외야일반석과 달리 좌석도에서 주황색 테두리가 그려진 블록이에요.', '외야에서 함께 응원하려는 사람', null, null, 19),
  ('doosan', '휠체어 장애인석(블루)', '109, 114 주변', '1루·3루 내야', '블루지정석에 접한 휠체어 구역이에요.', '블루 구역의 관람 각도를 원하는 휠체어 이용객', '공식 예매처에서 증빙과 동반인 좌석을 확인하세요.', null, 20),
  ('doosan', '휠체어 장애인석(레드)', '101, 122 주변', '1루·3루 내야', '레드지정석 끝쪽에서 휠체어 기호가 표시되는 구역이에요.', '내야 코너 쪽에서 관람하려는 휠체어 이용객', '1루 내야 배리어프리 발권기와 이동 경로를 확인하세요.', null, 21)
) as v(guide_key, name, section, side, feature, recommendation, tip, link, seat_order)
where s.id = 'jamsil'
on conflict (stadium_id, guide_key, name) do update set
  section = excluded.section, side = excluded.side, feature = excluded.feature,
  recommendation = excluded.recommendation, tip = excluded.tip, link = excluded.link,
  seat_order = excluded.seat_order;

update public.stadiums set seat_guides = '[{"key":"kiwoom","team":"키움 히어로즈","sourceName":"키움 히어로즈 입장요금·좌석 안내","sourceUrl":"https://heroesbaseball.co.kr/ticket/normal/viewCharge.do","mapUrl":"https://heroesbaseball.co.kr/html/front/web_2018/images/ticket/2025/bgDome01Large.jpg","season":2026,"note":"실내 돔이라 직사광선이나 비의 영향이 적어요. 층 높이와 내야·외야 위치에 따라 관람 거리와 각도가 달라져요.","mapPreviewUrl":"/data/seat-maps/gocheok.jpg"}]'::jsonb where id = 'gocheok';

insert into public.zones (stadium_id, guide_key, name, section, side, feature, recommendation, tip, link, seat_order)
select s.id, v.guide_key, v.name, v.section, v.side, v.feature, v.recommendation, v.tip, v.link, v.seat_order
from public.stadiums as s
cross join (values
  ('kiwoom', '요기요 R.d-club석', 'D01~D07', '중앙 내야', '홈플레이트 바로 뒤쪽 구역으로 투수와 타자 쪽을 가까이에서 볼 수 있어요.', '투구와 타격을 가까이에서 보고 싶은 사람', null, 'https://heroesbaseball.co.kr/html/front/web/images/ticket/photoSeat21.jpg', 1),
  ('kiwoom', 'LEXUS 1층 테이블석', 'T01~T07', '1루·중앙·3루 내야 하단', '1층 내야의 탁자 좌석으로 파울라인 양옆부터 중앙까지 이어져요.', '음식과 음료를 올려놓고 관람하려는 사람', null, 'https://heroesbaseball.co.kr/html/front/web/images/ticket/photoSeat23.jpg', 2),
  ('kiwoom', 'NAVER 2층 테이블석', 'T11~T13, T15~T17', '1루·3루 내야 상단', '1층 테이블석보다 뒤쪽인 2층에 놓인 탁자 좌석이에요.', '탁자를 쓰면서 시야 높이도 확보하고 싶은 사람', null, 'https://heroesbaseball.co.kr/html/front/web/images/ticket/photoSeat24.jpg', 3),
  ('kiwoom', '내야커플석', null, '1루·3루 내야', '구단 안내는 미니테이블이 달린 스탠딩 의자석으로 안내해요.', '둘이서 간단한 음료를 놓고 관람하려는 사람', '일반 등받이 의자와 형태가 달라요.', 'https://heroesbaseball.co.kr/html/front/web/images/ticket/photoSeat25.jpg', 4),
  ('kiwoom', '외야커플석', null, '외야', '미니테이블이 달린 외야 쪽 스탠딩 의자석이에요.', '내야보다 외야 쪽에서 둘이 관람하려는 사람', '구단 안내에서 좌석 형태를 확인하세요.', 'https://heroesbaseball.co.kr/html/front/web/images/ticket/photoSeat26.jpg', 5),
  ('kiwoom', '다크버건디석', '106~109, 204~207', '1루·3루 내야', '버건디석보다 홈플레이트 쪽에 가까운 내야 구역이 배치도에 별도 표시돼요.', '타석과 내야 플레이를 함께 보고 싶은 사람', null, 'https://heroesbaseball.co.kr/html/front/web/images/ticket/photoSeat27.jpg', 6),
  ('kiwoom', '버건디석', '101~105, 110~114, 201~203, 208~210', '1루·3루 내야', '양측 내야에 이어진 지정석이에요. 홈과 원정 응원 구역을 비교할 수 있어요.', '선호 구단의 응원 방향을 정해 예매하려는 사람', '응원단 위치는 해당 경기 예매 화면에서 확인하세요.', 'https://heroesbaseball.co.kr/html/front/web/images/ticket/photoSeat28.jpg', 7),
  ('kiwoom', '3층 지정석', '301~322', '내야 상단', '4층 바로 아래층에서 내야를 내려다보는 구역이에요.', '내야 전체의 움직임을 보고 싶은 사람', null, 'https://heroesbaseball.co.kr/html/front/web/images/ticket/photoSeat29.jpg', 8),
  ('kiwoom', '4층 지정석', '401~424', '내야 최상단', '내야 최상단이고 좌우 블록이 넓게 이어져요.', '경기장 전체를 위에서 보고 싶은 사람', '중앙과 끝 블록의 타석 방향이 달라요.', 'https://heroesbaseball.co.kr/html/front/web/images/ticket/photoSeat30.jpg', 9),
  ('kiwoom', '휠체어석', null, '내야', '공식 좌석 사진이 제공되는 휠체어 관람용 좌석이에요.', '휠체어 이용 관람객', '동반인과 이용할 권종은 예매 안내를 확인하세요.', 'https://heroesbaseball.co.kr/html/front/web/images/ticket/photoSeat31.png', 10),
  ('kiwoom', '외야 지정석', '115~132, 211~222, 323~334, 425~435 일부', '외야', '외야 쪽에서 필드를 마주하는 지정석이에요.', '외야 수비와 펜스 근처 타구를 보고 싶은 사람', null, 'https://heroesbaseball.co.kr/html/front/web/images/ticket/photoSeat32.jpg', 11),
  ('kiwoom', '외야 비지정석 (상단)', null, '외야 상단', '외야 높은 쪽 좌석이에요.', '외야 쪽에서 경기장 전체를 보고 싶은 사람', '해당 경기의 지정석·비지정석 운영을 확인하세요.', 'https://heroesbaseball.co.kr/html/front/web/images/ticket/photoSeat33.jpg', 12),
  ('kiwoom', '외야 패밀리석', null, '외야', '일행 단위 관람에 맞춰 외야에 배치된 구역이에요.', '가족이나 친구끼리 관람하는 사람', '예매 단위와 착석 가능 인원을 확인하세요.', 'https://heroesbaseball.co.kr/html/front/web_2018/images/ticket/photoSeat35.jpg', 13),
  ('kiwoom', '외야 유아동반석', null, '외야', '구단 안내에서 일반 외야석과 구분해 좌석 사진을 제공해요.', '유아를 동반한 보호자', '해당 경기의 이용 조건을 확인하세요.', 'https://heroesbaseball.co.kr/html/front/web_2018/images/ticket/photoSeat36.jpg', 14),
  ('kiwoom', '스카이박스', 'S01~S16', '내야 상단', '일반 관람석과 구분되는 박스형 구역이에요.', '여럿이 함께 관람하려는 사람', '구단에 예약 단위와 이용 조건을 확인하세요.', 'https://heroesbaseball.co.kr/html/front/web/images/ticket/photoSeat34.jpg', 15)
) as v(guide_key, name, section, side, feature, recommendation, tip, link, seat_order)
where s.id = 'gocheok'
on conflict (stadium_id, guide_key, name) do update set
  section = excluded.section, side = excluded.side, feature = excluded.feature,
  recommendation = excluded.recommendation, tip = excluded.tip, link = excluded.link,
  seat_order = excluded.seat_order;

update public.stadiums set seat_guides = '[{"key":"ssg","team":"SSG 랜더스","sourceName":"SSG 랜더스 입장권 안내","sourceUrl":"https://www.ssglanders.com/game/ticket","mapUrl":"https://www.ssglanders.com/img/game/seat_2026.png","season":2026,"mapPreviewUrl":"/data/seat-maps/incheon.png"}]'::jsonb where id = 'incheon';

insert into public.zones (stadium_id, guide_key, name, section, side, feature, recommendation, tip, link, seat_order)
select s.id, v.guide_key, v.name, v.section, v.side, v.feature, v.recommendation, v.tip, v.link, v.seat_order
from public.stadiums as s
cross join (values
  ('ssg', '랜더스 라이브존', 'V1~V6', '중앙 내야 하단', '홈플레이트 뒤에서 투수와 타자를 정면에 가깝게 봐요.', '타석을 가까이 보고 싶은 사람', null, 'https://app.ssglanders.com/stadium/start', 1),
  ('ssg', '피코크 테이블석(1층)', '11B, 13B, 15B, 17B, 19B, 21B', '중앙 내야 하단', '라이브존 뒤 1층 탁자 좌석이에요.', '탁자와 가까운 내야 시야를 모두 원하는 사람', null, 'https://app.ssglanders.com/stadium/start', 2),
  ('ssg', '노브랜드 테이블석(2층)', '12B, 14B, 16B, 18B, 20B, 22B', '중앙 내야 상단', '1층 피코크석보다 높은 탁자 구역이에요.', '내야 수비와 베이스 사이를 함께 보고 싶은 사람', null, 'https://app.ssglanders.com/stadium/start', 3),
  ('ssg', '덕아웃 상단석', '7B, 9B, 23B, 25B', '1루·3루 내야', '양팀 덕아웃 위에 펼쳐진 구역이에요.', '벤치 쪽 움직임을 가까이 보고 싶은 사람', '경기 상대에 맞춰 홈과 원정 덕아웃을 구분하세요.', 'https://app.ssglanders.com/stadium/start', 4),
  ('ssg', '으쓱이존', '1B~6B, N1~N4', '1루 내야', '1루 쪽 SSG 홈 응원 구역이에요.', '랜더스 응원가와 단체 응원을 즐기려는 사람', null, 'https://app.ssglanders.com/stadium/start', 5),
  ('ssg', '원정응원석', '27B~32B', '3루 내야', '3루 측 원정 구단 쪽에 묶여 있는 응원 구역이에요.', '원정팀을 함께 응원하려는 사람', null, 'https://app.ssglanders.com/stadium/start', 6),
  ('ssg', '내야 필드석', '101B~103B, 115B~118B, 201B~203B, 207B~209B', '1루·3루 내야', '양쪽 베이스라인 끝쪽에 이어져 코너와 내야를 비스듬히 마주해요.', '응원석 바깥에서 내야를 보고 싶은 사람', null, 'https://app.ssglanders.com/stadium/start', 7),
  ('ssg', '4층 SKY뷰석', '301B~308B, 401B~418B', '내야 상단', '4층의 여러 블록에서 그라운드를 내려다봐요.', '수비 진형과 주루를 넓게 보고 싶은 사람', null, 'https://app.ssglanders.com/stadium/start', 8),
  ('ssg', 'SKY탁자석', '36B~45B', '내야 상단', '상단 층에 따로 표시된 탁자 좌석이에요.', '위에서 내려다보는 관람과 탁자를 모두 원하는 사람', null, 'https://app.ssglanders.com/stadium/start', 9),
  ('ssg', '미니스카이박스', 'R1~R14, L1~L4', '내야 상단', '상단 좌우에 분산된 박스형 공간이에요.', '소규모 일행과 함께 관람하려는 사람', '박스별 인원과 위치를 확인하세요.', 'https://app.ssglanders.com/stadium/start', 10),
  ('ssg', '스카이박스', null, '내야 상단', '내야를 따라 놓인 별도 박스 구역이에요.', '박스 단위 관람을 원하는 모임', '모집 단위와 예약 채널을 확인하세요.', null, 11),
  ('ssg', '요기요 내야패밀리존', '8B, 10B, 24B, 26B', '1루·3루 내야', '양 덕아웃 뒤의 가족 구역으로 중앙 탁자석과 위치가 달라요.', '가족 단위로 내야 관람을 원하는 사람', null, 'https://app.ssglanders.com/stadium/start', 12),
  ('ssg', '이마트 프랜들리존', '홈팀·원정팀', '1루·3루 내야', '파울라인 옆에 홈팀과 원정팀 구역이 따로 있어요.', '응원하는 팀과 가까운 쪽을 고르고 싶은 사람', '예매할 때 홈팀·원정팀 표기를 확인하세요.', 'https://app.ssglanders.com/stadium/start', 13),
  ('ssg', '외야 필드석', '104B~114B, 204B~206B', '외야', '외야 펜스 뒤쪽에 배치된 좌석이에요.', '외야수 수비와 뜬공을 보고 싶은 사람', null, 'https://app.ssglanders.com/stadium/start', 14),
  ('ssg', '몰리스 그린존', null, '3루 쪽 외야', '외야 한쪽에 펼쳐진 잔디형 관람 공간이에요.', '가족과 잔디 공간에서 관람하려는 사람', '시설 이용과 반입 조건은 경기별 안내를 확인하세요.', 'https://app.ssglanders.com/stadium/start', 15),
  ('ssg', '초가정자', null, '3루 쪽 외야', '몰리스 그린존 옆에 별도 표시된 정자 구역이에요.', '정자형 공간에서 일행과 관람하려는 사람', null, 'https://app.ssglanders.com/stadium/start', 16),
  ('ssg', '로케트배터리 외야파티덱', null, '중앙 외야', '외야 전광판과 초가정자 사이에 따로 표시된 뒤쪽 파티덱 구역이에요.', '외야에서 일행과 함께 시간을 보내고 싶은 사람', null, 'https://app.ssglanders.com/stadium/start', 17),
  ('ssg', '홈런커플존', '홈팀·원정팀', '외야 펜스 뒤', '외야 벽을 따라 좌우에 나뉘어 있어요.', '둘이 외야 타구를 가까이서 보고 싶은 사람', '홈팀과 원정팀 구역을 확인하세요.', 'https://app.ssglanders.com/stadium/start', 18),
  ('ssg', '도드람한돈 바비큐존', null, '1루 쪽 외야', '외야 배치도의 바비큐 구역 중 하나예요.', '관람과 바비큐를 함께 계획하는 일행', '현장 조리·반입 조건을 확인하세요.', 'https://app.ssglanders.com/stadium/start', 19),
  ('ssg', '이마트 바비큐존', null, '1루 쪽 외야', '도드람한돈 구역과 같은 외야 쪽에 별도로 표시돼요.', '식사와 경기를 함께 즐기려는 일행', '예매 상품별 이용 조건을 확인하세요.', 'https://app.ssglanders.com/stadium/start', 20),
  ('ssg', '외야패밀리존', null, '1루 쪽 외야', '1루 쪽 바비큐 구역의 필드 방향에 있어요.', '가족 단위 외야 관람을 원하는 사람', null, 'https://app.ssglanders.com/stadium/start', 21),
  ('ssg', '최정 400홈런 기념존', null, '외야', '구단 요금 안내에 별도로 표시된 기념 좌석이에요.', '기념 좌석을 찾아보려는 팬', '경기별 판매 여부와 위치를 예매 화면에서 확인하세요.', null, 22),
  ('ssg', '휠체어 장애인석', null, '내야', '배치도에서 휠체어 기호로 표시되는 자리예요.', '휠체어 이용 관람객', '동반인 권종과 이동 경로를 확인하세요.', null, 23)
) as v(guide_key, name, section, side, feature, recommendation, tip, link, seat_order)
where s.id = 'incheon'
on conflict (stadium_id, guide_key, name) do update set
  section = excluded.section, side = excluded.side, feature = excluded.feature,
  recommendation = excluded.recommendation, tip = excluded.tip, link = excluded.link,
  seat_order = excluded.seat_order;

update public.stadiums set seat_guides = '[{"key":"nc","team":"NC 다이노스","sourceName":"NC 다이노스 창원NC파크 안내","sourceUrl":"https://www.ncdinos.com/dinos/stadium.do","mapUrl":"https://www.ncdinos.com/assets/images/sub/img_map.jpg","note":"구단 구장 안내에 게시된 좌석 배치도를 기준으로 정리했어요. 경기별 판매 명칭과 운영 여부는 예매 화면에서 확인해 주세요.","ticketUrl":"https://www.ncdinos.com/auth/ticket.do","mapPreviewUrl":"/data/seat-maps/changwon.jpg"}]'::jsonb where id = 'changwon';

insert into public.zones (stadium_id, guide_key, name, section, side, feature, recommendation, tip, link, seat_order)
select s.id, v.guide_key, v.name, v.section, v.side, v.feature, v.recommendation, v.tip, v.link, v.seat_order
from public.stadiums as s
cross join (values
  ('nc', '프리미엄석', '112~114', '중앙 내야 하단', '홈플레이트 뒤쪽의 타석과 가까운 중앙 좌석이에요.', '투구와 타격을 가까이서 보는 사람', null, null, 1),
  ('nc', '프리미엄 테이블석', '112~114 일부', '중앙 내야', '프리미엄석 바로 뒤편에 붙은 탁자 구역이에요.', '중앙에서 간식이나 음료를 놓고 관람하려는 사람', null, null, 2),
  ('nc', '테이블석', '112~114 일부', '중앙 내야', '중앙 스탠드 뒤쪽에 별도 색으로 표시되는 탁자 좌석이에요.', '테이블이 있는 내야 관람을 원하는 사람', null, null, 3),
  ('nc', '미니 테이블석', '111, 118', '1루·3루 내야', '중앙과 양측 내야 사이에 하나씩 배치돼요.', '둘이 간단한 음료를 두고 관람하려는 사람', null, null, 4),
  ('nc', '내야석', '101~125, 201~223 및 3·4층 일부', '1루·중앙·3루 내야', '여러 층에 분산돼 있어 같은 이름에서도 선수 거리와 내려다보는 각도가 달라요.', '선수와의 거리와 필드 전체 시야 중 선택하려는 사람', '예매 전 층과 블록을 함께 확인하세요.', null, 5),
  ('nc', '오픈박스', null, '내야 1층 뒤', '공식 배치도에서 1층 일반 내야석 뒤쪽에 표시되는 구역이에요.', '일행과 내야에서 관람하려는 사람', null, null, 6),
  ('nc', '피크닉 테이블석', '122~125 일부', '3루 내야', '3루 코너에 인접한 1층 탁자 좌석이에요.', '식음료를 탁자에 놓고 함께 관람하려는 일행', null, null, 7),
  ('nc', '바베큐석', '126~127', '3루 코너', '3루 내야가 외야로 이어지는 끝에 놓인 별도 구역이에요.', '바베큐 관람을 계획한 일행', '조리 방식과 이용 인원을 확인하세요.', null, 8),
  ('nc', '불펜석', '128', '좌측 외야', '외야 잔디석 옆 불펜 쪽에 따로 표시돼요.', '불펜 주변에 관심 있는 사람', null, null, 9),
  ('nc', '불펜 가족석', '128 일부', '좌측 외야', '좌측 외야 불펜과 닿는 쪽의 가족석이에요.', '불펜 쪽에서 일행과 관람하려는 사람', null, null, 10),
  ('nc', '외야석', '130~138', '우측 외야', '우측 펜스를 따라 이어지며 타석까지는 내야석보다 멀어요.', '외야수의 수비를 가까이서 보고 싶은 사람', null, null, 11),
  ('nc', '외야 잔디석', '129', '좌측 외야', '좌측 외야의 잔디 관람 구역이에요.', '가족과 편하게 바깥에서 관람하려는 사람', '우천 시 운영과 돗자리 반입은 경기 안내를 확인하세요.', null, 12),
  ('nc', '외야 카운터석', '131~133, 135~137 일부', '우측 외야', '우측 외야 지정석 뒤쪽의 좁은 띠로 표시되는 좌석이에요.', '외야 뒤쪽에서 먹거리를 두고 관람하려는 사람', null, null, 13),
  ('nc', '외야 가족석', '130~138 측 상단 일부', '우측 외야', '일반 외야석 쪽 끝에 별도로 표시되는 가족 구역이에요.', '가족과 외야에서 관람하려는 사람', '예매 단위를 확인하세요.', null, 14),
  ('nc', '라운드 테이블석', '200번대 일부', '내야 2층', '2층 내야 배치에 포함되는 테이블 좌석이에요.', '1층보다 높은 눈높이에서 탁자 관람을 원하는 사람', null, null, 15),
  ('nc', '가족석', null, '내야 2층', '외야 가족석과 별도로 2층 범례에 표시돼요.', '내야에서 가족 단위로 관람하려는 사람', null, null, 16),
  ('nc', '스카이박스', '300·400번대 일부', '내야 3·4층', '3·4층에 별도 표시되는 박스 구역이에요.', '여럿이 박스형 공간에서 관람하려는 사람', '박스별 안내 인원과 예약 방식을 확인하세요.', null, 17),
  ('nc', '하이뷰 테이블석', '300·400번대 일부', '내야 3·4층', '내야 높은 층의 테이블 좌석이에요.', '탁자를 이용하면서 전체 필드를 살피려는 사람', null, null, 18),
  ('nc', '스카이 테이블석', '300·400번대 일부', '내야 3·4층', '하이뷰 테이블석과 별도로 범례에 표시돼요.', '상층 테이블석을 비교하려는 사람', '경기별 상세 좌석 위치를 확인하세요.', null, 19),
  ('nc', '카운터석', '300·400번대 일부', '내야 3·4층', '외야 카운터석과 달리 내야 높은 층에 배치돼요.', '높은 시점에서 경기 흐름을 보고 싶은 사람', null, null, 20),
  ('nc', '휠체어석', null, '내야·외야 일부', '공식 도면의 휠체어 기호로 위치를 확인할 수 있어요.', '휠체어 이용 관람객', '예매 전에 동반인과 접근 경로를 확인하세요.', null, 21)
) as v(guide_key, name, section, side, feature, recommendation, tip, link, seat_order)
where s.id = 'changwon'
on conflict (stadium_id, guide_key, name) do update set
  section = excluded.section, side = excluded.side, feature = excluded.feature,
  recommendation = excluded.recommendation, tip = excluded.tip, link = excluded.link,
  seat_order = excluded.seat_order;

update public.stadiums set seat_guides = '[{"key":"kt","team":"kt wiz","sourceName":"kt wiz 좌석 배치도","sourceUrl":"https://www.ktwiz.co.kr/ticket/seatmap","mapUrl":"https://wizzap.ktwiz.co.kr/files/resource/2026/03/26/20260326181209.37f-36a98fb780d7.jpg","season":2026,"mapPreviewUrl":"/data/seat-maps/suwon.webp"}]'::jsonb where id = 'suwon';

insert into public.zones (stadium_id, guide_key, name, section, side, feature, recommendation, tip, link, seat_order)
select s.id, v.guide_key, v.name, v.section, v.side, v.feature, v.recommendation, v.tip, v.link, v.seat_order
from public.stadiums as s
cross join (values
  ('kt', '비씨카드존', '116~118', '중앙 내야 하단', '홈플레이트 바로 뒤 첫 번째 중앙 구역이에요.', '투구와 타격을 정면 가까이서 보고 싶은 사람', null, null, 1),
  ('kt', '네이버클립존', '216~218', '중앙 내야', '비씨카드존 뒤쪽에서 홈플레이트를 향하는 중앙 구역이에요.', '타석과 양쪽 베이스 방향을 함께 보고 싶은 사람', null, null, 2),
  ('kt', 'KT존', '313~316', '중앙 내야 상단', '네이버클립존보다 뒤와 위에 있는 중앙 네 블록이에요.', '중앙 시점에서 내야 전체를 내려다보고 싶은 사람', null, null, 3),
  ('kt', '응원지정석', '101~115, 119~133, 201~215, 219~233, 301~312, 317~328', '1루·3루 내야', '양쪽 베이스라인에 걸쳐 있어요. 1루가 홈팀, 3루가 원정팀 쪽이에요.', '응원하는 팀 방향을 정해서 보고 싶은 사람', '같은 응원지정석도 단상과의 거리가 블록별로 달라요.', null, 4),
  ('kt', '티빙테이블석', '501~505', '1루 쪽 외야 상단', '1루 방향 외야의 5층 탁자 구역이에요.', '외야 쪽 높은 자리에서 먹거리를 놓고 관람하려는 사람', null, null, 5),
  ('kt', '휠체어석(장애인)', null, '1루·3루 내야 일부', '배치도에서 양쪽 내야에 보라색 휠체어 구역이 별도로 표시돼요.', '휠체어 이용 관람객', '동반인 권종과 엘리베이터 경로를 확인하세요.', null, 6),
  ('kt', '외야 잔디 자유석', null, '좌·우 외야', '전광판 부근을 사이에 두고 양쪽에 잔디 구역이 있어요.', '가족과 잔디 공간에서 편하게 관람하려는 사람', '자유석 운영이며 경기별 반입 조건을 확인하세요.', null, 7),
  ('kt', '스카이박스', '01~35', '내야 상단', '스카이존 아래의 박스 공간으로 중앙 통로 양쪽에 이어져요.', '별도 공간에서 여럿이 관람하려는 모임', '외야 BOX 1·2와 구분해 확인하세요.', null, 8),
  ('kt', '스카이존(5F)', '401~432', '1루·중앙·3루 내야 상단', '5층에서 내야를 둘러싸는 상층 구역이에요.', '그라운드와 수비 진형을 넓게 보고 싶은 사람', null, null, 9),
  ('kt', '하이파이브존(1루)', null, '1루 내야 하단', '1루 더그아웃과 불펜 사이의 파울라인 가까이에 놓여 있어요.', 'kt wiz 쪽 선수들의 동작을 가까이 보고 싶은 사람', null, null, 10),
  ('kt', '익사이팅석(3루)', null, '3루 내야 하단', '3루 더그아웃과 불펜 사이에서 라인을 따라 배치돼요.', '원정팀 쪽에서 그라운드 가까이 관람하려는 사람', null, null, 11),
  ('kt', '위즈 캠핑존', null, '1루 쪽 외야', '티빙테이블석이 있는 외야 쪽에 캠핑 구역이 따로 표시돼요.', '일행과 캠핑형 관람 공간을 이용하고 싶은 사람', '예매 단위와 반입·조리 조건을 확인하세요.', null, 12)
) as v(guide_key, name, section, side, feature, recommendation, tip, link, seat_order)
where s.id = 'suwon'
on conflict (stadium_id, guide_key, name) do update set
  section = excluded.section, side = excluded.side, feature = excluded.feature,
  recommendation = excluded.recommendation, tip = excluded.tip, link = excluded.link,
  seat_order = excluded.seat_order;

update public.stadiums set seat_guides = '[{"key":"hanwha","team":"한화 이글스","sourceName":"한화 이글스 대전 한화생명볼파크 안내","sourceUrl":"https://www.hanwhaeagles.co.kr/MN/EP/MNEPPI01.do","mapUrl":"https://www.hanwhaeagles.co.kr/images/pages/eagles/img_eagles_park_map.png","note":"2025년 개장한 볼파크 도면이에요. 도면은 구역 번호의 기준이며 경기별 좌석 등급과 판매는 구단 티켓 안내에서 확인해 주세요.","ticketUrl":"https://www.hanwhaeagles.co.kr/ticketInfo.do","mapPreviewUrl":"/data/seat-maps/daejeon.png"}]'::jsonb where id = 'daejeon';

insert into public.zones (stadium_id, guide_key, name, section, side, feature, recommendation, tip, link, seat_order)
select s.id, v.guide_key, v.name, v.section, v.side, v.feature, v.recommendation, v.tip, v.link, v.seat_order
from public.stadiums as s
cross join (values
  ('hanwha', '포수후면석', '100A~100C 앞쪽', '중앙 내야 하단', '홈플레이트 뒤 가장 앞쪽에서 배터리와 타석을 바라보는 자리예요.', '투구와 타격을 가까이 보고 싶은 사람', null, null, 1),
  ('hanwha', '중앙지정석', '100A~100C 일부', '중앙 내야', '포수후면석 뒤쪽에서 양쪽 파울라인 방향이 비교적 고르게 펼쳐져요.', '경기 내용에 집중하고 싶은 사람', null, null, 2),
  ('hanwha', '중앙탁자석', '100A~100C 뒤쪽', '중앙 내야', '중앙의 지정석 뒤편에 놓인 탁자 구역이에요.', '중앙 시야와 탁자 이용을 원하는 사람', null, null, 3),
  ('hanwha', '응원단석', '105~108', '1루 내야', '배치도에서 홈팀 1루 더그아웃 쪽에 이어지는 구역이에요.', '한화 홈 응원을 가까이서 즐기려는 사람', '경기별로 추가 응원단석이나 원정 응원 운영이 달라질 수 있어요.', null, 4),
  ('hanwha', '내야지정석A', null, '1루·3루 내야', '1루와 3루 내야 지정석에 적용되는 등급이에요.', '응원단석과 다른 각도에서 내야를 보고 싶은 사람', 'A와 B의 구분은 시즌 예매 좌석도에서 확인하세요.', null, 5),
  ('hanwha', '내야지정석B', null, '1루·3루 내야', '구단 티켓 안내가 A와 구분해 판매하는 내야 지정석이에요.', '내야 여러 구역을 비교해 예매하려는 사람', '배치도의 색상만으로 A·B 판매 블록을 단정할 수 없어요.', null, 6),
  ('hanwha', '내야박스석', '200', '1루 내야 상단', '1루 내야가 외야로 이어지는 쪽의 박스 구역이에요.', '일행과 박스 단위로 관람하려는 사람', '경기별 판매 단위를 확인하세요.', null, 7),
  ('hanwha', '내야탁자석(1층)', null, '내야 1층', '외야탁자석보다 타석 쪽으로 가까운 내야의 탁자 구역이에요.', '그라운드 가까이에서 탁자를 쓰려는 사람', null, null, 8),
  ('hanwha', '내야탁자석(4층)', '400번대 일부', '내야 4층', '높은 층에서 내야 전체를 내려다보는 탁자 구역이에요.', '한눈에 넓게 보면서 테이블을 이용하려는 사람', null, null, 9),
  ('hanwha', '이닝스 VIP 라운지', '301', '1루 내야 상단', '실내 라운지 이용과 301블록 야외 관람을 결합한 상품이에요.', '실내 휴식 공간도 원하는 사람', '라운지 이용 조건과 예매 가능 경기를 확인하세요.', null, 10),
  ('hanwha', '이닝스 VIP 테라스', null, '내야 상단', '테라스형 지정석 이용이 포함된 상품이에요.', '일행과 테라스형 좌석을 이용하려는 사람', '식음 상품과 운영 안내를 확인하세요.', null, 11),
  ('hanwha', '스플래쉬 일반', '423', '3루 쪽 내야 상단', '수영장 이용이 포함된 일반석 상품으로, 일반 내야석과 이용 조건이 달라요.', '야구와 물놀이를 함께 계획하는 사람', '수영장 운영 기간과 이용 조건을 확인하세요.', null, 12),
  ('hanwha', '스플래쉬 자쿠지', null, '3루 쪽 내야 상단', '자쿠지와 수영장 이용을 포함하는 구역이에요.', '일행과 별도 물놀이 공간을 이용하려는 사람', '인원 제한과 운영 기간을 확인하세요.', null, 13),
  ('hanwha', '스플래쉬 탁자', null, '3루 쪽 내야 상단', '탁자 좌석과 수영장 이용을 결합한 구역이에요.', '물놀이와 탁자 좌석을 함께 원하는 사람', '수영장 이용 수칙을 확인하세요.', null, 14),
  ('hanwha', '외야지정석', '501~508 일부', '외야', '외야 펜스 뒤에서 외야수 쪽을 직접 마주하는 좌석이에요.', '외야로 향하는 타구를 가까이 보고 싶은 사람', null, null, 15),
  ('hanwha', '잔디석', '500', '3루 쪽 외야', '3루 쪽 외야를 따라 펼쳐진 잔디 구역이에요.', '가족이나 친구와 잔디에서 관람하려는 사람', '3인·4인 등 예매 단위와 현장 이용 규정을 확인하세요.', null, 16),
  ('hanwha', '외야커플석', null, '외야', '외야에서 일행 단위로 이용하는 별도 구역이에요.', '일행과 외야 쪽에서 나란히 관람하려는 사람', '이름과 별개로 경기별 판매 단위를 확인하세요.', null, 17),
  ('hanwha', '외야탁자석', null, '외야', '외야 방향에서 탁자를 이용할 수 있는 좌석이에요.', '외야 관람 중 간식과 음료를 올려두고 싶은 사람', null, null, 18),
  ('hanwha', '중앙휠체어석', '100B·100C 부근 일부', '중앙 내야', '중앙 내야에서 휠체어 기호로 표시되는 구역이에요.', '중앙 방향을 원하는 휠체어 이용 관람객', '동반인 권종과 중앙 접근 경로를 확인하세요.', null, 19),
  ('hanwha', '내야휠체어석', null, '1루·3루 내야 일부', '양쪽 내야에 분산된 휠체어 관람 구역이에요.', '내야 쪽 응원 방향을 고르려는 휠체어 이용 관람객', '블록별 접근 경로를 확인하세요.', null, 20),
  ('hanwha', '외야휠체어석', null, '외야 일부', '공식 지도에서 501 등 외야 블록 근처에 휠체어 기호가 따로 표시돼요.', '외야 관람을 원하는 휠체어 이용 관람객', '외야 출입구와 동반인 좌석을 확인하세요.', null, 21)
) as v(guide_key, name, section, side, feature, recommendation, tip, link, seat_order)
where s.id = 'daejeon'
on conflict (stadium_id, guide_key, name) do update set
  section = excluded.section, side = excluded.side, feature = excluded.feature,
  recommendation = excluded.recommendation, tip = excluded.tip, link = excluded.link,
  seat_order = excluded.seat_order;

update public.stadiums set seat_guides = '[{"key":"samsung","team":"삼성 라이온즈","sourceName":"삼성 라이온즈 GO! 라팍 티켓 운영 안내","sourceUrl":"https://www.samsunglions.com/intro/intro05_4.asp","mapUrl":"https://www.samsunglions.com/img/intro/2026ticket_07.png","season":2026,"note":"삼성 홈 응원은 3루 쪽이고 원정응원석은 1루 쪽이에요. 협찬 명칭은 공식 도면 범례를 따랐어요.","mapPreviewUrl":"/data/seat-maps/daegu.webp"}]'::jsonb where id = 'daegu';

insert into public.zones (stadium_id, guide_key, name, section, side, feature, recommendation, tip, link, seat_order)
select s.id, v.guide_key, v.name, v.section, v.side, v.feature, v.recommendation, v.tip, v.link, v.seat_order
from public.stadiums as s
cross join (values
  ('samsung', 'VIP석', 'V1~V3', '중앙 내야 3층', '홈플레이트 바로 둘레에 붙은 중앙 구역이에요.', '타석과 투구를 가까이에서 보고 싶은 사람', null, null, 1),
  ('samsung', '으뜸병원 중앙테이블석', 'TC-1~TC-3', '중앙 내야 3층', 'VIP석 뒤편에서 타석을 마주 보는 중앙 탁자석이에요.', '타석 관람과 탁자 이용을 모두 원하는 사람', null, null, 2),
  ('samsung', '이수그룹 3루 테이블석', 'T3-1~T3-4', '3루 내야 3층', '중앙테이블석과 블루존 사이에 놓인 3루 쪽 탁자예요.', '홈 쪽 분위기를 느끼면서 탁자에서 관람하려는 사람', null, null, 3),
  ('samsung', '이수페타시스 1루 테이블석', 'T1-1~T1-4', '1루 내야 3층', '중앙테이블석과 원정응원석 사이에 놓인 1루 쪽 탁자예요.', '1루 방향의 경기 관람과 탁자 이용을 원하는 사람', null, null, 4),
  ('samsung', '3루 익사이팅석', '3E-1~3E-3', '3루 내야 하단', '3루 파울라인 가까이에 놓인 별도 구역이에요.', '삼성 벤치 쪽 플레이를 가까이에서 보고 싶은 사람', '예매처의 연령과 입장 규정을 확인하세요.', null, 5),
  ('samsung', '1루 익사이팅석', '1E-1~1E-3', '1루 내야 하단', '1루 파울라인 쪽에서 그라운드에 가까운 구역이에요.', '1루 쪽 선수 움직임을 가까이서 보고 싶은 사람', '예매처의 연령과 입장 규정을 확인하세요.', null, 6),
  ('samsung', '블루존', '3-1~3-6', '3루 내야 3층', '삼성 응원석이 표시되는 3루 내야 구역이에요.', '삼성 응원가와 단체 응원을 즐기려는 사람', null, null, 7),
  ('samsung', '3루 내야지정석', '3-7~3-11', '3루 내야 3층', '블루존 바깥쪽으로 이어져 코너 쪽에 가까운 구역이에요.', '홈팀 쪽 내야에서 응원과 경기 관람을 함께 원하는 사람', null, null, 8),
  ('samsung', '원정응원석', '1-1~1-5', '1루 내야 3층', '1루 내야의 원정 구단 응원 구역이에요.', '삼성의 상대팀을 응원하려는 사람', null, null, 9),
  ('samsung', '1루 내야지정석', '1-6~1-12', '1루 내야 3층', '원정응원석 바깥에서 1루 코너까지 이어져요.', '1루 내야와 파울라인 쪽 플레이를 보고 싶은 사람', null, null, 10),
  ('samsung', 'SKY 요기보 패밀리존', null, '중앙 쪽 SKY 5층', '중앙 SKY 상단에 인접해 배치도에 표시된 가족 구역이에요.', '4인 가족이나 일행', '4인 단위 예매를 확인하세요.', null, 11),
  ('samsung', 'SKY 블루존', 'U20~U24', '3루 내야 상단', '3루 상층의 별도 삼성 응원 구역이에요.', '상층에서 필드 전체를 보면서 삼성 응원을 즐기려는 사람', null, null, 12),
  ('samsung', 'SKY 하단 지정석', 'U1~U31 일부', '내야 5층 하단', '같은 SKY 층에서도 그라운드를 향한 앞쪽에 놓인 구역이에요.', '상층의 넓은 시야에서 앞쪽을 선호하는 사람', null, null, 13),
  ('samsung', '1루 SKY 상단 지정석', '01~05 쪽', '1루 내야 5층 상단', '1루 베이스라인 위로 길게 이어져요.', '1루 방향을 위에서 살피고 싶은 사람', null, null, 14),
  ('samsung', '중앙 SKY 상단 지정석', '06~07 쪽', '중앙 내야 5층 상단', '홈플레이트 방향의 상층 중앙 구역이에요.', '수비 배치와 양쪽 베이스를 넓게 살피고 싶은 사람', null, null, 15),
  ('samsung', '3루 SKY 상단 지정석', '08~16 쪽 일부', '3루 내야 5층 상단', '3루 쪽 상층에서 SKY 블루존 양편에 이어져요.', '3루 방향에서 높은 시점으로 경기를 보고 싶은 사람', null, null, 16),
  ('samsung', '스윗박스', 'S1~S31', '내야 4층', '3층 내야와 5층 SKY 사이를 둘러싼 박스 구역이에요.', '별도 관람 공간을 찾는 모임', '공식 예약 조건과 박스별 인원을 확인하세요.', null, 17),
  ('samsung', '파티플로어 라이브석', null, '3루 쪽 내야 4층', '3루 SKY 진입 구역과 인접한 4층의 별도 라운지형 구역이에요.', '일행과 4층 관람 공간을 이용하고 싶은 사람', null, null, 18),
  ('samsung', '외야지정석', 'LF·RF 블록', '외야', '외야 펜스를 따라 지정 블록이 이어져요.', '펜스 근처에서 뜬공과 외야수 움직임을 보고 싶은 사람', null, null, 19),
  ('samsung', '한국해비타트 외야패밀리석', null, '중앙 외야', '외야 뒤쪽 중앙의 좌우에 따로 표시된 가족석이에요.', '가족과 외야에서 관람하려는 사람', null, null, 20),
  ('samsung', '외야테이블석', null, '외야', '외야지정석 뒤편의 탁자 좌석이에요.', '4인 또는 8인 일행', '탁자 크기와 예매 단위를 확인하세요.', null, 21),
  ('samsung', '외야커플테이블석', null, '외야', '외야 펜스 쪽을 따라 배치된 2인 탁자예요.', '둘이 외야에서 가볍게 식음료를 즐기려는 사람', null, null, 22),
  ('samsung', '루프탑테이블석', null, '좌측 외야 상단', '좌측 외야 뒤편 루프탑에 위치한 탁자 구역이에요.', '외야를 높은 쪽에서 바라보며 탁자를 쓰려는 사람', null, null, 23),
  ('samsung', '잔디그린존', null, '1루 쪽 외야', '캠핑존의 필드 방향에 접한 잔디 구역이에요.', '가족과 잔디에서 관람하고 싶은 사람', '운영 및 반입 조건을 확인하세요.', null, 24),
  ('samsung', 'iM뱅크 캠핑존', null, '1루 쪽 외야', '잔디그린존 뒤쪽에 놓인 캠핑형 구역이에요.', '6인 일행과 캠핑형 관람을 계획하는 사람', '예약 단위와 현장 이용 조건을 확인하세요.', null, 25),
  ('samsung', '휠체어 장애인석', null, '1루·3루 내야 3층 일부', '내야 뒤쪽에 연보라색으로 구분된 관람 위치예요.', '휠체어 이용 관람객', '이동 동선과 동반인 좌석을 예매 전에 확인하세요.', null, 26)
) as v(guide_key, name, section, side, feature, recommendation, tip, link, seat_order)
where s.id = 'daegu'
on conflict (stadium_id, guide_key, name) do update set
  section = excluded.section, side = excluded.side, feature = excluded.feature,
  recommendation = excluded.recommendation, tip = excluded.tip, link = excluded.link,
  seat_order = excluded.seat_order;

update public.stadiums set seat_guides = '[{"key":"kia","team":"KIA 타이거즈","sourceName":"KIA 타이거즈 입장권 안내","sourceUrl":"https://tigers.co.kr/ticket/reservation","mapUrl":"https://tigers.co.kr/files/resource/2025/03/07/stadium_20250307.png","season":2026,"note":"좌석명·블록은 2026 입장권 안내를 우선했어요. 배치도 범례의 5층 테이블석은 2026 요금표에서 메디힐 테이블석으로 안내돼요.","mapSeason":2025,"mapPreviewUrl":"/data/seat-maps/gwangju.png"}]'::jsonb where id = 'gwangju';

insert into public.zones (stadium_id, guide_key, name, section, side, feature, recommendation, tip, link, seat_order)
select s.id, v.guide_key, v.name, v.section, v.side, v.feature, v.recommendation, v.tip, v.link, v.seat_order
from public.stadiums as s
cross join (values
  ('kia', '챔피언석', null, '중앙 내야 하단', '홈플레이트 바로 뒤쪽에서 투수와 타자를 가까이 보는 구역이에요.', '투구와 타격에 집중하려는 사람', null, null, 1),
  ('kia', '중앙 테이블석', null, '중앙 내야', '챔피언석 뒤에 이어진 중앙 탁자 좌석이에요.', '2~3인 일행과 탁자를 사용하려는 사람', '공식 요금표의 2인석·3인석을 확인하세요.', null, 2),
  ('kia', 'K9', '1루 112B·113B, 3루 116B·117B', '1루·3루 내야 중앙 쪽', '중앙 좌석의 양옆에서 베이스와 타석을 비스듬히 바라봐요.', '타석과 내야 플레이를 모두 가까이 보고 싶은 사람', null, null, 3),
  ('kia', 'K8', '1루 107~111B, 3루 118B·119B·123B', '1루·3루 내야', 'K9보다 베이스라인을 따라 바깥에 놓여 양쪽 응원 구역이 가까워져요.', '내야와 응원 분위기를 함께 즐기려는 사람', '3루 120~122B는 응원특별석으로 따로 안내돼요.', null, 4),
  ('kia', 'K5', '1루 101~106B, 3루 124~127B', '1루·3루 내야 코너', '내야가 외야와 이어지는 코너 쪽에 있어 파울라인 방향이 두드러져요.', '베이스라인과 외야 방향까지 함께 보고 싶은 사람', null, null, 5),
  ('kia', '응원특별석', '120~122B', '3루 내야', 'KIA 홈 응원단상 앞의 세 블록이에요.', '타이거즈 응원가와 단체 응원을 가까이 즐기려는 사람', '응원단상 바로 앞의 관람 환경을 원할 때 선택하세요.', null, 6),
  ('kia', 'EV석', '501~535 일부', '내야 5층', '5층 일반석으로 내야를 높은 각도에서 내려다봐요.', '경기장 전체와 수비 위치를 보고 싶은 사람', null, null, 7),
  ('kia', '외야석', null, '외야', '외야 펜스 너머를 따라 배치된 일반석이에요.', '외야수의 동작과 외야 타구를 가까이 보고 싶은 사람', null, null, 8),
  ('kia', '서프라이즈석', null, '1루·3루 내야 하단', '양쪽 파울라인을 따라 필드 가까이 이어지는 구역이에요.', '선수 움직임을 가까이에서 보고 싶은 사람', '구단 안내상 초등학생 이하 입장은 제한돼요.', null, 9),
  ('kia', '스카이박스', null, '내야 상단', '구단 안내에 10인실·14인실·18인실로 나온 박스 구역이에요.', '여럿이 별도 관람 공간을 쓰려는 모임', '경기별 박스 이용 가능 인원을 확인하세요.', null, 10),
  ('kia', '메디힐 테이블석', null, '내야 5층', '공식 도면에 표시된 5층 테이블 구역이에요.', '상층에서 음식물을 놓고 경기 전체를 보고 싶은 일행', '2인석과 3인석으로 판매돼요.', null, 11),
  ('kia', '파티석', null, '내야 4층', '4층에 위치한 4인 테이블 구역이에요.', '4인 일행과 내야를 보고 싶은 사람', null, null, 12),
  ('kia', '타이거즈 가족석', null, '1루·3루 내야 코너', '양쪽 내야 끝의 가족 단위 관람 구역이에요.', '4인 또는 6인 가족·일행', '공식 안내에서 인원 단위를 확인하세요.', null, 13),
  ('kia', '외야 가족석', null, '외야', '2026 티켓 안내에 6인 가족 좌석으로 올라와 있어요.', '6인 일행과 외야에서 관람하려는 사람', '경기별 예매 좌석도에서 배치도 표기와 대조하세요.', null, 14),
  ('kia', '휠체어석', null, '1루·3루 내야 일부', '도면에 분홍색 기호로 구분되는 관람석이에요.', '휠체어 이용 관람객', '동반 1인과 입장 동선을 확인하세요.', null, 15),
  ('kia', 'K9 중증 장애인석', null, '중앙 양옆 내야', 'K9 옆 장애인 지정 구역에 해당해요.', '중증 장애인 관람객과 동반인', '구단 안내상 현장 판매 한정이에요.', null, 16)
) as v(guide_key, name, section, side, feature, recommendation, tip, link, seat_order)
where s.id = 'gwangju'
on conflict (stadium_id, guide_key, name) do update set
  section = excluded.section, side = excluded.side, feature = excluded.feature,
  recommendation = excluded.recommendation, tip = excluded.tip, link = excluded.link,
  seat_order = excluded.seat_order;

update public.stadiums set seat_guides = '[{"key":"lotte","team":"롯데 자이언츠","sourceName":"롯데 자이언츠 공식 앱 · 사직구장 안내","sourceUrl":"https://play.google.com/store/apps/details?id=com.giantsclub.gifan","note":"공식 앱의 사직구장 안내에서 2026 개편 배치도를 확인해 주세요. 아래 카드는 공개 자료에서 명칭을 확인할 수 있는 좌석을 먼저 보여줘요.","ticketUrl":"https://ticket.giantsclub.com/"}]'::jsonb where id = 'sajik';

insert into public.zones (stadium_id, guide_key, name, section, side, feature, recommendation, tip, link, seat_order)
select s.id, v.guide_key, v.name, v.section, v.side, v.feature, v.recommendation, v.tip, v.link, v.seat_order
from public.stadiums as s
cross join (values
  ('lotte', '그라운드[G-라운드]석', null, '1루 쪽 그라운드 가까이', '롯데 공식 안내에서 1루 쪽 확장을 확인할 수 있는 필드 인접 좌석이에요.', '선수들의 플레이를 가까이 보고 싶은 사람', '경기별 전용 입장 방법을 확인하세요.', null, 1),
  ('lotte', '중앙상단석', null, '중앙 내야 상단', '2026 시즌 증설이 발표된 중앙 상단 구역이에요.', '위에서 내야 플레이 전체를 보고 싶은 사람', '개편 전 블록 번호로 예매하지 않도록 앱에서 확인하세요.', null, 2),
  ('lotte', '내야상단석', null, '내야 상단', '양쪽 베이스라인 위에서 필드 전체를 내려다볼 수 있는 내야 좌석이에요.', '선수 거리보다 경기 전체 시야가 중요한 사람', null, null, 3),
  ('lotte', '외야석', null, '외야', '외야 펜스 쪽에서 경기장을 마주 보는 구역이에요.', '외야로 향하는 타구를 가까이 보고 싶은 사람', '2026 시즌에 1루 외야 응원단상 위치가 바뀌었어요.', null, 4),
  ('lotte', '휠체어석', null, '구장 내 휠체어 구역', '2026 시즌 휠체어 관람 좌석이 증설됐어요.', '휠체어 이용 관람객', '동반인권과 출입구 위치는 현재 배치도에서 확인하세요.', null, 5)
) as v(guide_key, name, section, side, feature, recommendation, tip, link, seat_order)
where s.id = 'sajik'
on conflict (stadium_id, guide_key, name) do update set
  section = excluded.section, side = excluded.side, feature = excluded.feature,
  recommendation = excluded.recommendation, tip = excluded.tip, link = excluded.link,
  seat_order = excluded.seat_order;

commit;
