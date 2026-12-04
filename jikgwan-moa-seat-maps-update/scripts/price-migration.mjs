// 앱에 포함된 좌석 요금표(src/planner/prices.ts)로 zones.price 이전 SQL 을 만든다.
// 실행: node --experimental-strip-types scripts/price-migration.mjs > supabase/seat-prices.sql
import { bundledTariffs } from "../src/planner/prices.ts";

const text = (value) => `'${String(value).replaceAll("'", "''")}'`;
const json = (value) => text(JSON.stringify(value)) + "::jsonb";
const lines = [
  "-- ==================================================",
  "-- 좌석 요금을 DB(zones.price)로 옮긴다. scripts/price-migration.mjs 로 생성한 파일이다.",
  "--",
  "-- 1. zones.price 를 읽는 서버 코드가 배포된 뒤 실행한다(먼저 실행해도 화면은 같다).",
  "-- 2. 여러 번 실행해도 된다: 칸은 없을 때만 만들고, 가격은 비어 있는(NULL) 좌석에만 넣는다.",
  "--    관리자 화면에서 고친 가격은 덮어쓰지 않는다.",
  "-- 3. 각 요금의 출처(source), 기준(basis), 시즌(season)을 그대로 옮긴다.",
  "-- ==================================================",
  "",
  "BEGIN;",
  "",
  "ALTER TABLE public.zones ADD COLUMN IF NOT EXISTS price JSONB;",
  "ALTER TABLE public.zones DROP CONSTRAINT IF EXISTS zones_price_object;",
  "ALTER TABLE public.zones ADD CONSTRAINT zones_price_object",
  "    CHECK (price IS NULL OR jsonb_typeof(price) = 'object');",
  "",
];
for (const { guideKey, name, tariff } of bundledTariffs()) {
  lines.push(`UPDATE public.zones SET price = ${json(tariff)}`
    + ` WHERE guide_key = ${text(guideKey)} AND name = ${text(name)} AND price IS NULL;`);
}
lines.push("", "COMMIT;", "");
process.stdout.write(lines.join("\n"));
