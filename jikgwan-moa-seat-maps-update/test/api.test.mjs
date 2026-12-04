// Supabase 키 없이 실행한다: 예비 JSON 데이터와 입력 검증, 인증 차단을 확인한다.
delete process.env.SUPABASE_URL;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
delete process.env.KAKAO_REST_API_KEY;
import test, { before, after } from "node:test";
import assert from "node:assert/strict";

const { default: app } = await import("../server/app.js");
let server, base;
before(() => new Promise((ok) => { server = app.listen(0, () => { base = `http://localhost:${server.address().port}`; ok(); }); }));
after(() => server.close());

const call = (method, path, body, token) => fetch(base + path, {
  method, headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
  body: body && JSON.stringify(body),
});

test("GET /api/health", async () => {
  const r = await call("GET", "/api/health");
  assert.equal(r.status, 200);
  assert.equal((await r.json()).ok, true);
});

test("GET /api/stadiums: 9개 구장, 지정한 순서", async () => {
  const r = await call("GET", "/api/stadiums");
  const list = await r.json();
  assert.equal(r.status, 200);
  assert.equal(list.length, 9);
  assert.deepEqual(list.slice(0, 3).map((s) => s.id), ["jamsil", "gocheok", "incheon"]);
});

test("GET /api/stadiums/:id: 상세와 없는 구장", async () => {
  const ok = await call("GET", "/api/stadiums/suwon");
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).id, "suwon");
  assert.equal((await call("GET", "/api/stadiums/nowhere")).status, 404);
});

test("주변 장소 API: 카카오 키가 없으면 503", async () => {
  assert.equal((await call("GET", "/api/stadiums/jamsil/nearby")).status, 503);
});

test("로그인 입력 검증", async () => {
  assert.equal((await call("POST", "/api/auth/login", { email: "bad", password: "12345678" })).status, 400);
  assert.equal((await call("POST", "/api/auth/login", { email: "a@b.co", password: "short" })).status, 400);
});

test("이메일 회원가입은 입력을 검증하고, DB 설정이 없으면 503", async () => {
  assert.equal((await call("POST", "/api/auth/signup", { email: "not-an-email", password: "12345678" })).status, 400);
  assert.equal((await call("POST", "/api/auth/signup", { email: "a@b.co", password: "short" })).status, 400);
  assert.equal((await call("POST", "/api/auth/signup", { email: "a@b.co", password: "12345678" })).status, 503);
});

test("비밀번호 재설정은 입력을 검증하고, 새 비밀번호 저장은 로그인이 필요하다", async () => {
  assert.equal((await call("POST", "/api/auth/password-reset", { email: "nope" })).status, 400);
  assert.equal((await call("POST", "/api/auth/password-reset", { email: "a@b.co" })).status, 503);
  assert.equal((await call("PUT", "/api/auth/password", { password: "12345678" })).status, 401);
});

test("보호된 API는 토큰 없이 401", async () => {
  for (const [m, p] of [["GET", "/api/bookmarks"], ["PUT", "/api/bookmarks/jamsil"], ["DELETE", "/api/bookmarks/jamsil"],
    ["GET", "/api/plans"], ["POST", "/api/plans"], ["PUT", "/api/plans/x"], ["DELETE", "/api/plans/x"]]) {
    assert.equal((await call(m, p)).status, 401, `${m} ${p}`);
  }
});

test("계획 API는 개인 응답을 캐시하지 않는다", async () => {
  assert.match((await call("GET", "/api/plans")).headers.get("cache-control") ?? "", /no-store/);
});

test("지원하지 않는 소셜 로그인은 404", async () => {
  assert.equal((await call("GET", "/api/auth/kakao/start")).status, 404);
});

test("로그아웃은 토큰이 없으면 401", async () => {
  assert.equal((await call("POST", "/api/auth/logout")).status, 401);
});
