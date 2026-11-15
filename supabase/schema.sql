-- 직관모아 테이블 (Supabase SQL Editor에 붙여넣고 Run)
create table if not exists stadiums (
  id text primary key, name text not null, team text not null, address text not null,
  capacity text, color text, intro text, map_url text
);
create table if not exists zones (
  id bigint generated always as identity primary key,
  stadium_id text not null references stadiums(id) on delete cascade,
  name text not null, side text, feature text, tip text, link text
);
create table if not exists foods (
  id bigint generated always as identity primary key,
  stadium_id text not null references stadiums(id) on delete cascade,
  name text not null, location text, note text
);
create table if not exists transit (
  id bigint generated always as identity primary key,
  stadium_id text not null references stadiums(id) on delete cascade,
  kind text not null check (kind in ('transit','parking')),
  title text, body text not null
);
alter table stadiums enable row level security;
alter table zones enable row level security;
alter table foods enable row level security;
alter table transit enable row level security;
-- 서버(Express)가 service_role 키로 읽기 때문에 공개 정책은 만들지 않는다.
insert into stadiums values ('jamsil','잠실야구장','LG 트윈스 · 두산 베어스','서울 송파구 올림픽로 25','약 2만 5천 석','#c30452','서울 두 팀이 함께 쓰는 국내 최대 규모 구장. 1루는 홈(두산)·3루는 원정 쪽 응원이 일반적이에요.','https://map.kakao.com/?q=%EC%9E%A0%EC%8B%A4%EC%95%BC%EA%B5%AC%EC%9E%A5') on conflict (id) do nothing;
insert into zones (stadium_id,name,side,feature,tip,link) values ('jamsil','1루 내야석','1루','경기 전체가 정면으로 보이는 구역. 가격대가 높은 편.','예시: 낮 경기는 햇빛 방향 확인','https://search.naver.com/search.naver?query=%EC%9E%A0%EC%8B%A4%EC%95%BC%EA%B5%AC%EC%9E%A5%201%EB%A3%A8%20%EB%82%B4%EC%95%BC%EC%84%9D%20%EC%8B%9C%EC%95%BC');
insert into zones (stadium_id,name,side,feature,tip,link) values ('jamsil','3루 내야석','3루','원정팀 응원 열기를 가까이 느낄 수 있는 구역.','예시: 응원단상과 가까워 소리가 커요','https://search.naver.com/search.naver?query=%EC%9E%A0%EC%8B%A4%EC%95%BC%EA%B5%AC%EC%9E%A5%203%EB%A3%A8%20%EB%82%B4%EC%95%BC%EC%84%9D%20%EC%8B%9C%EC%95%BC');
insert into zones (stadium_id,name,side,feature,tip,link) values ('jamsil','중앙 지정석','포수 뒤','투구 궤적과 스트라이크 존이 잘 보이는 구역.','예시: 그물 때문에 사진 촬영은 불편','https://search.naver.com/search.naver?query=%EC%9E%A0%EC%8B%A4%EC%95%BC%EA%B5%AC%EC%9E%A5%20%EC%A4%91%EC%95%99%20%EC%A7%80%EC%A0%95%EC%84%9D%20%EC%8B%9C%EC%95%BC');
insert into zones (stadium_id,name,side,feature,tip,link) values ('jamsil','외야석','외야','저렴하고 편하게 즐기는 구역. 홈런볼 기회가 있어요.','예시: 전광판 시야 좋음','https://search.naver.com/search.naver?query=%EC%9E%A0%EC%8B%A4%EC%95%BC%EA%B5%AC%EC%9E%A5%20%EC%99%B8%EC%95%BC%EC%84%9D%20%EC%8B%9C%EC%95%BC');
insert into foods (stadium_id,name,location,note) values ('jamsil','치킨·맥주 세트','1루 · 3루 콘코스 (예시)','경기 시작 전에 줄이 길어요');
insert into foods (stadium_id,name,location,note) values ('jamsil','컵라면·분식','외야 매점 (예시)','간단하게 먹기 좋아요');
insert into foods (stadium_id,name,location,note) values ('jamsil','구장 밖 포장','종합운동장역 주변 (예시)','반입 가능 여부는 공식 안내를 확인하세요');
insert into transit (stadium_id,kind,title,body) values ('jamsil','transit','지하철','2호선·9호선 종합운동장역에서 도보 이동');
insert into transit (stadium_id,kind,title,body) values ('jamsil','transit','버스','종합운동장 정류장 이용 (노선은 지도 앱으로 확인)');
insert into transit (stadium_id,kind,title,body) values ('jamsil','parking','주차','주차 공간이 부족해 대중교통을 권장해요.');
insert into transit (stadium_id,kind,title,body) values ('jamsil','parking','주차','경기 당일 주차 요금·만차 여부는 공식 안내를 확인하세요.');
insert into stadiums values ('gocheok','고척스카이돔','키움 히어로즈','서울 구로구 경인로 430','약 1만 6천 석','#820024','국내 유일의 돔구장. 날씨 걱정 없이 관람할 수 있어요.','https://map.kakao.com/?q=%EA%B3%A0%EC%B2%99%EC%8A%A4%EC%B9%B4%EC%9D%B4%EB%8F%94') on conflict (id) do nothing;
insert into zones (stadium_id,name,side,feature,tip,link) values ('gocheok','1루 내야석','1루','홈팀 응원 구역과 가까운 정면 시야.','예시: 돔 안이라 소리가 울려요','https://search.naver.com/search.naver?query=%EA%B3%A0%EC%B2%99%EC%8A%A4%EC%B9%B4%EC%9D%B4%EB%8F%94%201%EB%A3%A8%20%EB%82%B4%EC%95%BC%EC%84%9D%20%EC%8B%9C%EC%95%BC');
insert into zones (stadium_id,name,side,feature,tip,link) values ('gocheok','3루 내야석','3루','원정팀 응원 구역. 경기 전체가 넓게 보여요.','예시: 원정 팬에게 인기','https://search.naver.com/search.naver?query=%EA%B3%A0%EC%B2%99%EC%8A%A4%EC%B9%B4%EC%9D%B4%EB%8F%94%203%EB%A3%A8%20%EB%82%B4%EC%95%BC%EC%84%9D%20%EC%8B%9C%EC%95%BC');
insert into zones (stadium_id,name,side,feature,tip,link) values ('gocheok','중앙 테이블석','포수 뒤','가까이서 경기를 보는 구역.','예시: 파울볼 주의','https://search.naver.com/search.naver?query=%EA%B3%A0%EC%B2%99%EC%8A%A4%EC%B9%B4%EC%9D%B4%EB%8F%94%20%EC%A4%91%EC%95%99%20%ED%85%8C%EC%9D%B4%EB%B8%94%EC%84%9D%20%EC%8B%9C%EC%95%BC');
insert into zones (stadium_id,name,side,feature,tip,link) values ('gocheok','외야석','외야','합리적인 가격으로 여유롭게 관람.','예시: 전광판이 가까워요','https://search.naver.com/search.naver?query=%EA%B3%A0%EC%B2%99%EC%8A%A4%EC%B9%B4%EC%9D%B4%EB%8F%94%20%EC%99%B8%EC%95%BC%EC%84%9D%20%EC%8B%9C%EC%95%BC');
insert into foods (stadium_id,name,location,note) values ('gocheok','치킨·핫도그','내야 콘코스 (예시)','인기 메뉴는 일찍 소진될 수 있어요');
insert into foods (stadium_id,name,location,note) values ('gocheok','컵라면·간식','외야 매점 (예시)','가볍게 먹기 좋아요');
insert into foods (stadium_id,name,location,note) values ('gocheok','주변 식당','구장 인근 (예시)','경기 전 식사는 일찍 가는 게 좋아요');
insert into transit (stadium_id,kind,title,body) values ('gocheok','transit','지하철','1호선 구일역에서 도보 이동');
insert into transit (stadium_id,kind,title,body) values ('gocheok','transit','버스','고척스카이돔 인근 정류장 이용 (노선은 지도 앱으로 확인)');
insert into transit (stadium_id,kind,title,body) values ('gocheok','parking','주차','주차 면수가 제한적이에요. 대중교통을 권장해요.');
insert into transit (stadium_id,kind,title,body) values ('gocheok','parking','주차','주차 요금과 운영 시간은 공식 안내를 확인하세요.');
