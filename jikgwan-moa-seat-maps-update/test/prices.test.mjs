// 좌석 요금: 서버 입력 검증, 화면의 DB 요금 읽기, 이전 SQL 이 앱 요금표와 같은지 확인한다.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readPrice, readZone } from "../server/validators/admin.js";
import { bundledTariffs, readTariff, seatTariff } from "../src/planner/prices.ts";

const base = { source: "https://example.com/price", basis: "일반 주중·주말", season: 2026 };

test("readPrice: 올바른 요금과 null 은 통과한다", () => {
  assert.equal(readPrice(null), null);
  assert.deepEqual(readPrice({ ...base, individual: [10000, 12000] }), { individual: [10000, 12000], ...base });
  assert.deepEqual(readPrice({ ...base, groups: { 4: [72000, 92000] }, limited: false, note: " " }), { groups: { 4: [72000, 92000] }, ...base });
  assert.deepEqual(readPrice({ ...base, limited: true, note: "조건 확인" }), { note: "조건 확인", limited: true, ...base });
});

test("readPrice: 출처·기준·시즌 없이, 또는 잘못된 금액은 거절한다", () => {
  const bad = [
    { individual: [1, 2] },
    { ...base, source: "javascript:alert(1)", individual: [1, 2] },
    { ...base, season: 1999, individual: [1, 2] },
    { ...base, basis: "", individual: [1, 2] },
    { ...base },
    { ...base, individual: [3, 2] },
    { ...base, individual: [-1, 2] },
    { ...base, individual: [1.5, 2] },
    { ...base, groups: { 0: [1, 2] } },
    { ...base, groups: { 4: [1] } },
    { ...base, limited: "yes" },
    [],
  ];
  for (const value of bad) assert.equal(readPrice(value), undefined, JSON.stringify(value));
});

test("readZone: price 는 보낸 경우에만 다룬다", () => {
  assert.equal("price" in readZone({ guide_key: "lg", name: "블루석" }), false);
  assert.equal(readZone({ guide_key: "lg", name: "블루석", price: null }).price, null);
  assert.equal(readZone({ guide_key: "lg", name: "블루석", price: { individual: [1, 2] } }), null);
  assert.deepEqual(readZone({ price: { ...base, individual: [1, 2] } }, true), { price: { individual: [1, 2], ...base } });
});

test("readTariff: DB 값을 화면 요금으로, 틀린 값은 버린다", () => {
  assert.deepEqual(readTariff({ ...base, individual: [1, 2], groups: { 4: [4, 8], x: [1, 2] } }),
    { ...base, individual: [1, 2], groups: { 4: [4, 8] } });
  assert.equal(readTariff(null), undefined);
  assert.equal(readTariff({ individual: [1, 2] }), undefined);
});

test("이전 SQL 은 앱 요금표의 모든 좌석을 같은 값으로 옮긴다", () => {
  const sql = readFileSync(new URL("../supabase/seat-prices.sql", import.meta.url), "utf8");
  const rows = [...sql.matchAll(/SET price = '(.+?)'::jsonb WHERE guide_key = '(.+?)' AND name = '(.+?)' AND price IS NULL;/g)];
  const tariffs = bundledTariffs();
  assert.equal(rows.length, tariffs.length);
  for (const [, json, guideKey, name] of rows) {
    const tariff = seatTariff(guideKey, name.replaceAll("''", "'"));
    assert.deepEqual(JSON.parse(json.replaceAll("''", "'")), JSON.parse(JSON.stringify(tariff)), `${guideKey} ${name}`);
    // 저장된 값은 서버 검증도 통과해야 관리자 화면에서 그대로 다시 저장할 수 있다.
    assert.ok(readPrice(JSON.parse(json.replaceAll("''", "'"))), `${guideKey} ${name}`);
  }
});
