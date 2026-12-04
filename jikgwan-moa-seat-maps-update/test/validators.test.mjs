import test from "node:test";
import assert from "node:assert/strict";
import { readPlanDraft, planUuid } from "../server/validators/plan.js";

const draft = () => ({
  stadiumId: "jamsil", guideKey: "g", partySize: 2, budget: "30000", date: "2026-12-25",
  preferences: { style: "cheer", side: "1루", avoid: [] },
  seatKey: "s", ticketPrices: { a: 1000 }, foodKeys: ["f"], transport: "public",
});

test("올바른 계획은 통과한다", () => {
  assert.equal(readPlanDraft({ draft: draft() })?.stadiumId, "jamsil");
});

test("추가 필드(user_id 등)는 버린다", () => {
  const out = readPlanDraft({ draft: { ...draft(), user_id: "x", extra: 1 } });
  assert.ok(out);
  assert.equal("user_id" in out, false);
  assert.equal("extra" in out, false);
});

test("먹거리(foodKeys)는 없어도 되고, 보내도 저장하지 않는다", () => {
  const { foodKeys, ...withoutFoods } = draft();
  assert.ok(readPlanDraft({ draft: withoutFoods }));
  assert.equal("foodKeys" in readPlanDraft({ draft: { ...withoutFoods, foodKeys } }), false);
  assert.equal(readPlanDraft({ draft: { ...withoutFoods, foodKeys: [1] } }), null);
});

test("직접 입력한 요금(ticketPrices)은 없어도 되고, 보내도 저장하지 않는다", () => {
  const { ticketPrices, ...withoutPrices } = draft();
  assert.ok(readPlanDraft({ draft: withoutPrices }));
  assert.equal("ticketPrices" in readPlanDraft({ draft: { ...withoutPrices, ticketPrices } }), false);
});

test("잘못된 입력은 거절한다", () => {
  const bad = [
    { ...draft(), budget: "x" },
    { ...draft(), partySize: 0 },
    { ...draft(), date: "2026-02-30" },
    { ...draft(), transport: "bike" },
    { ...draft(), stadiumId: " " },
    { ...draft(), preferences: { style: "cheer", side: "하늘", avoid: [] } },
    { ...draft(), ticketPrices: { a: -1 } },
    { ...draft(), ticketPrices: JSON.parse('{"__proto__": 1}') },
  ];
  for (const d of bad) assert.equal(readPlanDraft({ draft: d }), null);
  assert.equal(readPlanDraft({}), null);
  assert.equal(readPlanDraft(null), null);
});

test("계획 ID 형식", () => {
  assert.ok(planUuid.test("123e4567-e89b-12d3-a456-426614174000"));
  assert.equal(planUuid.test("zzz"), false);
});
