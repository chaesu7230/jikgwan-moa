// 관리자 API: 권한 확인과 입력 검증(Supabase 없이 실행).
delete process.env.SUPABASE_URL;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { adminEmails, requireAdmin } from "../server/middleware/admin.js";
import { readStadiumPatch, readTransit, readZone, rowId, stadiumId } from "../server/validators/admin.js";

const { default: app } = await import("../server/app.js");
let server, base;
before(() => new Promise((ok) => { server = app.listen(0, () => { base = `http://localhost:${server.address().port}`; ok(); }); }));
after(() => server.close());

test("관리자 API는 토큰 없이 401, 개인 응답은 캐시하지 않는다", async () => {
  for (const [m, p] of [["GET", "/api/admin/me"], ["GET", "/api/admin/stats"], ["GET", "/api/admin/stadiums"],
    ["PATCH", "/api/admin/stadiums/jamsil"], ["POST", "/api/admin/stadiums/jamsil/zones"], ["DELETE", "/api/admin/zones/1"],
    ["POST", "/api/admin/stadiums/jamsil/transit"], ["PATCH", "/api/admin/transit/1"]]) {
    const r = await fetch(base + p, { method: m, headers: { authorization: "Bearer fake" } });
    assert.equal(r.status, 401, `${m} ${p}`);
    assert.match(r.headers.get("cache-control") ?? "", /no-store/);
  }
});

function runAdmin(email, list) {
  const saved = process.env.ADMIN_EMAILS;
  process.env.ADMIN_EMAILS = list;
  let status = 0, passed = false;
  const res = { status(code) { status = code; return this; }, json() { return this; } };
  requireAdmin({ user: { email } }, res, () => { passed = true; });
  process.env.ADMIN_EMAILS = saved ?? "";
  if (saved === undefined) delete process.env.ADMIN_EMAILS;
  return passed ? 200 : status;
}

test("ADMIN_EMAILS 에 있는 계정만 통과한다(대소문자·공백 무시)", () => {
  assert.deepEqual([...adminEmails(" A@x.com, b@y.com ,,")], ["a@x.com", "b@y.com"]);
  assert.equal(runAdmin("a@X.com", "a@x.com, b@y.com"), 200);
  assert.equal(runAdmin("c@z.com", "a@x.com"), 403);
  assert.equal(runAdmin("a@x.com", ""), 403);
  assert.equal(runAdmin("", ""), 403);
});

test("경기장 수정: 허용된 필드만, 형식 검사", () => {
  assert.deepEqual(readStadiumPatch({ name: " 잠실 ", color: "#AABBCC", id: "hack", seat_guides: [] }), { name: "잠실", color: "#AABBCC" });
  assert.deepEqual(readStadiumPatch({ intro: "  " }), { intro: null });
  for (const bad of [{}, null, [], { name: "" }, { name: 1 }, { color: "red" }, { map_url: "javascript:alert(1)" }, { intro: "x".repeat(1001) }]) {
    assert.equal(readStadiumPatch(bad), null, JSON.stringify(bad));
  }
});

test("좌석 구역: 등록은 안내·이름 필수, 수정은 보낸 필드만", () => {
  const zone = readZone({ guide_key: "lg", name: "블루석", seat_order: 3, stadium_id: "other" });
  assert.equal(zone.name, "블루석");
  assert.equal(zone.section, null);
  assert.equal("stadium_id" in zone, false);
  assert.equal(readZone({ name: "블루석" }), null);
  assert.equal(readZone({ guide_key: "lg", name: "a", seat_order: -1 }), null);
  assert.equal(readZone({ guide_key: "lg", name: "a", seat_order: 1.5 }), null);
  assert.deepEqual(readZone({ tip: "팁" }, true), { tip: "팁" });
  assert.equal(readZone({}, true), null);
});

test("교통·주차: 종류 검사, 대중교통은 제목 필요", () => {
  assert.ok(readTransit({ kind: "parking", body: "주차장 혼잡" }));
  assert.equal(readTransit({ kind: "transit", body: "지하철" }), null);
  assert.ok(readTransit({ kind: "transit", title: "지하철", body: "2호선" }));
  assert.equal(readTransit({ kind: "bike", body: "x" }), null);
  assert.equal(readTransit({ kind: "parking", body: " " }), null);
});

test("ID 형식", () => {
  assert.ok(stadiumId.test("jamsil"));
  assert.equal(stadiumId.test("../x"), false);
  assert.ok(rowId.test("12"));
  assert.equal(rowId.test("0"), false);
  assert.equal(rowId.test("1;drop"), false);
});
