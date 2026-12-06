// 서버 공통 보안: 보안 헤더, 서버 종류 숨김, 로그인·가입·재설정 요청 횟수 제한, 공통 404·오류 형식을 확인한다.
delete process.env.SUPABASE_URL;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
import test, { before, after } from "node:test";
import assert from "node:assert/strict";

const { default: app } = await import("../server/app.js");
let server, base;
before(() => new Promise((ok) => { server = app.listen(0, () => { base = `http://localhost:${server.address().port}`; ok(); }); }));
after(() => server.close());

const post = (path, body, ip = "203.0.113.1") => fetch(base + path, {
  method: "POST",
  headers: { "content-type": "application/json", "x-forwarded-for": ip },
  body: typeof body === "string" ? body : JSON.stringify(body),
});

test("보안 헤더가 붙고 X-Powered-By(서버 종류)는 숨긴다", async () => {
  const r = await fetch(base + "/api/health");
  assert.equal(r.headers.get("x-powered-by"), null);
  assert.equal(r.headers.get("x-content-type-options"), "nosniff");
  assert.equal(r.headers.get("x-frame-options"), "DENY");
  assert.equal(r.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
});

test("로그인: 같은 IP·같은 이메일로 10번 넘게 시도하면 429와 Retry-After", async () => {
  const body = { email: "victim@example.com", password: "wrong-pass-1" };
  for (let i = 0; i < 10; i += 1) assert.equal((await post("/api/auth/login", body)).status, 503);
  const blocked = await post("/api/auth/login", body);
  assert.equal(blocked.status, 429);
  assert.ok(Number(blocked.headers.get("retry-after")) > 0);
  assert.equal((await blocked.json()).success, false);
  // 다른 계정이나 다른 IP는 영향을 받지 않는다.
  assert.equal((await post("/api/auth/login", { ...body, email: "other@example.com" })).status, 503);
  assert.equal((await post("/api/auth/login", body, "203.0.113.2")).status, 503);
});

test("비밀번호 재설정 메일: 같은 IP에서 5번 넘게 요청하면 429", async () => {
  const ip = "203.0.113.3";
  for (let i = 0; i < 5; i += 1) assert.equal((await post("/api/auth/password-reset", { email: `a${i}@example.com` }, ip)).status, 503);
  assert.equal((await post("/api/auth/password-reset", { email: "z@example.com" }, ip)).status, 429);
});

test("회원가입: 같은 IP에서 10번 넘게 요청하면 429", async () => {
  const ip = "203.0.113.4";
  for (let i = 0; i < 10; i += 1) assert.equal((await post("/api/auth/signup", { email: `u${i}@example.com`, password: "12345678" }, ip)).status, 503);
  assert.equal((await post("/api/auth/signup", { email: "u@example.com", password: "12345678" }, ip)).status, 429);
});

test("없는 API 주소는 JSON 형식의 404", async () => {
  const r = await fetch(base + "/api/no-such-thing");
  assert.equal(r.status, 404);
  assert.match(r.headers.get("content-type"), /application\/json/);
  assert.deepEqual(await r.json(), { success: false, message: "요청한 API를 찾을 수 없어요." });
});

test("깨진 JSON 본문은 HTML 오류 페이지 대신 JSON 형식의 400", async () => {
  const r = await post("/api/auth/login", "{not json", "203.0.113.5");
  assert.equal(r.status, 400);
  const body = await r.json();
  assert.equal(body.success, false);
  assert.ok(!JSON.stringify(body).includes("SyntaxError"));
});
