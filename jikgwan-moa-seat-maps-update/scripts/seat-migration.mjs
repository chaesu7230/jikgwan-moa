// Regenerate the Supabase migration from the same catalog served without DB credentials.
// node scripts/seat-migration.mjs > supabase/seat-guides.sql
import catalog from "../public/data/seating.json" with { type: "json" };

const sqlValue = (value) => value == null ? "null" : "'" + value.replaceAll("'", "''") + "'";

console.log(`-- 직관모아 공식 좌석 안내. Supabase SQL Editor에서 이 파일 전체를 실행하세요.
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
`);

for (const [id, { seatGuides, zones }] of Object.entries(catalog)) {
  const stadiumId = sqlValue(id);
  console.log(`update public.stadiums set seat_guides = ${sqlValue(JSON.stringify(seatGuides))}::jsonb where id = ${stadiumId};`);
  if (!zones.length) continue;
  console.log(`
insert into public.zones (stadium_id, guide_key, name, section, side, feature, recommendation, tip, link, seat_order)
select s.id, v.guide_key, v.name, v.section, v.side, v.feature, v.recommendation, v.tip, v.link, v.seat_order
from public.stadiums as s
cross join (values`);
  console.log(zones.map((zone, index) => {
    const values = [zone.guideKey, zone.name, zone.section, zone.side, zone.feature, zone.recommendation, zone.tip, zone.link];
    return "  (" + [...values.map(sqlValue), index + 1].join(", ") + ")";
  }).join(",\n"));
  console.log(`) as v(guide_key, name, section, side, feature, recommendation, tip, link, seat_order)
where s.id = ${stadiumId}
on conflict (stadium_id, guide_key, name) do update set
  section = excluded.section, side = excluded.side, feature = excluded.feature,
  recommendation = excluded.recommendation, tip = excluded.tip, link = excluded.link,
  seat_order = excluded.seat_order;
`);
}
console.log("commit;");
