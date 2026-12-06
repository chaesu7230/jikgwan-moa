// 맞춤 좌석 추천(src/planner/recommend.ts): 예산 경계, 회피 조건, 방향 선호, 가격 없는 좌석 처리를 확인한다.
// 실제 구장 데이터 대신 결과를 예측할 수 있는 시험용 좌석을 쓴다.
import test from "node:test";
import assert from "node:assert/strict";
import { rankSeats, budgetLabel, priceLabel } from "../src/planner/recommend.ts";

const price = (min, max, extra = {}) => ({ source: "https://example.com/price", basis: "시험용", season: 2026, individual: [min, max], ...extra });
const zones = [
  { guideKey: "t", name: "1루 응원석", side: "1루 내야", feature: "응원단 앞 응원석이에요.", price: price(30000, 30000) },
  { guideKey: "t", name: "중앙 테이블석", side: "중앙 내야", feature: "타석을 정면으로 보는 탁자 좌석", price: price(30001, 40000) },
  { guideKey: "t", name: "3루 지정석", side: "3루 내야", feature: "투수와 타자를 정면에 가깝게 보는 자리", tip: "난간이 시야를 가릴 수 있어요.", price: price(15000, 18000) },
  { guideKey: "t", name: "외야 잔디석", side: "외야", feature: "외야 잔디에 앉아 보는 자리", price: null },
  { guideKey: "t", name: "휠체어석", side: "1루 내야", feature: "휠체어 이용자 좌석", price: price(5000, 5000, { limited: true, note: "조건 확인" }) },
  { guideKey: "other", name: "다른 팀 좌석", side: "1루 내야", feature: "응원석이에요.", price: price(1000, 1000) },
];
const stadium = { id: "t", name: "시험 구장", team: "시험", address: "", capacity: "", color: "#000", intro: "", zones };
const prefs = (over = {}) => ({ style: "cheer", side: "상관없음", avoid: [], ...over });
const names = (list) => list.map((s) => s.zone.name);

test("예산 경계: 최고가가 예산과 같으면 포함, 1원이라도 넘으면 예산 초과로 뺀다", () => {
  const r = rankSeats(stadium, "t", "30000", prefs());
  assert.ok(names(r.allowed).includes("1루 응원석"));
  assert.ok(names(r.overBudget).includes("중앙 테이블석"));
  assert.ok(!names([...r.top, ...r.more]).includes("중앙 테이블석"));
  assert.ok(r.top.find((s) => s.zone.name === "1루 응원석").reasons.includes("확인된 요금 범위가 1인 예산 안에 들어요."));
});

test("예산 상관없음이면 예산 초과로 빠지는 좌석이 없다", () => {
  const r = rankSeats(stadium, "t", "any", prefs());
  assert.equal(r.overBudget.length, 0);
  assert.ok(names([...r.top, ...r.more]).includes("중앙 테이블석"));
});

test("다른 구단 안내(guideKey)의 좌석은 후보에 넣지 않는다", () => {
  const r = rankSeats(stadium, "t", "any", prefs());
  assert.ok(!names(r.candidates).includes("다른 팀 좌석"));
});

test("응원 스타일은 응원석을 1순위로, 시끄러운 환경을 피하면 응원석 점수를 깎고 이유를 보여 준다", () => {
  const cheer = rankSeats(stadium, "t", "any", prefs());
  assert.equal(cheer.top[0].zone.name, "1루 응원석");
  const quiet = rankSeats(stadium, "t", "any", prefs({ avoid: ["noise"] }));
  const seat = quiet.candidates.find((s) => s.zone.name === "1루 응원석");
  assert.equal(seat.score, cheer.top[0].score - 28);
  assert.ok(seat.limits.some((t) => t.includes("응원 구역")));
  assert.notEqual(quiet.top[0]?.zone.name, "1루 응원석");
});

test("시야를 가리는 구조물을 피하면, 안내에 난간이 있는 좌석의 점수가 26점 깎인다", () => {
  const base = rankSeats(stadium, "t", "any", prefs({ style: "view" })).candidates.find((s) => s.zone.name === "3루 지정석");
  const avoid = rankSeats(stadium, "t", "any", prefs({ style: "view", avoid: ["obstruction"] })).candidates.find((s) => s.zone.name === "3루 지정석");
  assert.equal(avoid.score, base.score - 26);
  assert.ok(avoid.limits.length > 0);
});

test("방향 선호: 고른 방향의 구역에 15점과 이유를 더하고, 외야 선호는 외야만 맞춘다", () => {
  const none = rankSeats(stadium, "t", "any", prefs({ style: "view" })).candidates.find((s) => s.zone.name === "3루 지정석");
  const third = rankSeats(stadium, "t", "any", prefs({ style: "view", side: "3루" })).candidates.find((s) => s.zone.name === "3루 지정석");
  assert.equal(third.score, none.score + 15);
  assert.equal(third.reasons[0], "3루 선호와 맞는 구역이에요.");
  const outfield = rankSeats(stadium, "t", "any", prefs({ side: "외야" })).candidates;
  assert.deepEqual(outfield.filter((s) => s.reasons[0] === "외야 선호와 맞는 구역이에요.").map((s) => s.zone.name), ["외야 잔디석"]);
});

test("가격이 확인되지 않은 좌석은 예산을 고르면 추천 대신 '가격 확인 필요'로 따로 보여 준다", () => {
  const withBudget = rankSeats(stadium, "t", "50000", prefs({ style: "special" }));
  assert.deepEqual(names(withBudget.unpriced), ["외야 잔디석"]);
  assert.ok(!names(withBudget.top).includes("외야 잔디석"));
  const anyBudget = rankSeats(stadium, "t", "any", prefs({ style: "special" }));
  assert.equal(anyBudget.unpriced.length, 0);
  assert.equal(priceLabel(undefined), "가격 확인 필요");
});

test("이용 조건이 있는 좌석(휠체어석 등)은 일반 추천에 넣지 않고 조건 좌석으로 분리한다", () => {
  const r = rankSeats(stadium, "t", "any", prefs());
  assert.ok(names(r.limited).includes("휠체어석"));
  assert.ok(!names([...r.top, ...r.more]).includes("휠체어석"));
});

test("추천은 최대 3개이고, 점수가 높은 순서다", () => {
  const r = rankSeats(stadium, "t", "any", prefs({ style: "view" }));
  assert.ok(r.top.length <= 3);
  for (let i = 1; i < r.top.length; i += 1) assert.ok(r.top[i - 1].score >= r.top[i].score);
});

test("예산 표시 문구", () => {
  assert.equal(budgetLabel("30000"), "30,000원 이하");
  assert.equal(budgetLabel("any"), "예산 상관없음");
  assert.equal(budgetLabel(""), "미선택");
});
