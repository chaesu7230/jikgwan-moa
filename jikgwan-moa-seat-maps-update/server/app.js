import express from "express";
import stadiumsJson from "../public/data/stadiums.json" with { type: "json" };
import seating from "../public/data/seating.json" with { type: "json" };
import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const app = express();
app.use(express.json());
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;

// Supabase 테이블이 아직 없거나 연결이 안 될 때 쓰는 예비 데이터
const fallback = () => stadiumsJson.map((stadium) => ({ ...stadium, ...getSeating(stadium.id) })).sort(byOrder);

// 화면에 보여 줄 순서(지역 순). 목록에 없는 경기장은 맨 뒤에 둔다
const ORDER = ["jamsil", "gocheok", "incheon", "suwon", "daejeon", "daegu", "sajik", "changwon", "gwangju"];
const rank = (id) => (ORDER.includes(id) ? ORDER.indexOf(id) : ORDER.length);
const byOrder = (a, b) => rank(a.id) - rank(b.id);

function getSeating(id, savedGuides, savedZones = []) {
  const bundled = seating[id];
  if (!savedGuides?.length) return bundled ?? { seatGuides: [], zones: [] };

  const zones = savedZones.filter((zone) => zone.stadium_id === id && zone.guide_key);
  const seatGuides = savedGuides.map((guide) => {
    const local = bundled?.seatGuides.find((entry) => entry.key === guide.key);
    // A guide saved before its map was added can display the bundled map.
    if (!guide.mapUrl && local?.mapUrl) {
      return {
        ...guide,
        mapUrl: local.mapUrl,
        mapPreviewUrl: local.mapPreviewUrl,
        mapSeason: local.mapSeason,
        mapCredit: local.mapCredit,
        note: local.note,
      };
    }
    return local?.mapPreviewUrl && local.mapUrl === guide.mapUrl
      ? { ...guide, mapPreviewUrl: local.mapPreviewUrl }
      : guide;
  });
  return {
    seatGuides,
    zones: seatGuides.flatMap((guide) => zones
      .filter((zone) => zone.guide_key === guide.key)
      .sort((a, b) => a.seat_order - b.seat_order)
      .map(({ name, section, side, feature, recommendation, tip, link }) => ({
        guideKey: guide.key, name, section, side, feature, recommendation, tip, link,
      }))),
  };
}

const toStadium = (s, zones, foods, transit) => ({
  id: s.id, name: s.name, team: s.team, address: s.address, capacity: s.capacity, color: s.color,
  intro: s.intro, mapUrl: s.map_url,
  ...getSeating(s.id, s.seat_guides, zones),
  foods: foods.filter((f) => f.stadium_id === s.id).map((f) => ({
    name: f.name, where: f.location, note: f.note,
    menu: f.menu, price: f.price, photoUrl: f.image_url,
  })),
  transit: transit.filter((t) => t.stadium_id === s.id && t.kind === "transit").map(({ title, body }) => ({ title, body })),
  parking: transit.filter((t) => t.stadium_id === s.id && t.kind === "parking").map((t) => t.body),
});

// Model: Supabase 에서 한 번에 읽어 온다
async function loadAll() {
  if (!supabase) throw new Error("no supabase");
  const [s, z, f, t] = await Promise.all(
    ["stadiums", "zones", "foods", "transit"].map((n) => supabase.from(n).select("*").order(n === "stadiums" ? "id" : "id")),
  );
  for (const r of [s, z, f, t]) if (r.error) throw r.error;
  return s.data.map((x) => toStadium(x, z.data, f.data, t.data)).sort(byOrder);
}

async function getStadiums() {
  try {
    const list = await loadAll();
    if (list.length) return { source: "supabase", list };
  } catch (e) {
    console.warn("supabase 읽기 실패, 예비 데이터 사용:", e.message ?? e);
  }
  return { source: "fallback", list: fallback() };
}

// Controller
app.get("/api/stadiums", async (_req, res) => {
  const { source, list } = await getStadiums();
  res.set("X-Data-Source", source).json(list);
});

app.get("/api/stadiums/:id", async (req, res) => {
  const { source, list } = await getStadiums();
  const found = list.find((x) => x.id === req.params.id);
  if (!found) return res.status(404).json({ success: false, message: "경기장을 찾을 수 없어요." });
  res.set("X-Data-Source", source).json(found);
});

app.get("/api/health", (_req, res) => res.json({ ok: true, supabase: Boolean(supabase) }));

// ---- 인증 (8강): 비밀번호 해시·JWT 는 Supabase Auth 가 맡고, 서버는 토큰을 검증한다 ----
const newAuthClient = () => createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const fail = (res, code, message) => res.status(code).json({ success: false, message });

function readCredentials(req, res) {
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const password = String(req.body?.password ?? "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(res, 400, "이메일 형식이 올바르지 않아요.");
  if (password.length < 8) return fail(res, 400, "비밀번호는 8자 이상이어야 해요.");
  return { email, password };
}

async function issueToken(email, password) {
  const { data, error } = await newAuthClient().auth.signInWithPassword({ email, password });
  if (error || !data.session) return null;
  return { token: data.session.access_token, email: data.user.email };
}

app.post("/api/auth/signup", async (req, res) => {
  if (!supabase) return fail(res, 503, "서버 설정이 아직 끝나지 않았어요.");
  const c = readCredentials(req, res);
  if (!c.email) return;
  const { error } = await supabase.auth.admin.createUser({ email: c.email, password: c.password, email_confirm: true });
  if (error) return fail(res, 409, "이미 가입된 이메일이거나 가입할 수 없는 이메일이에요.");
  const session = await issueToken(c.email, c.password);
  if (!session) return fail(res, 500, "가입은 됐지만 로그인에 실패했어요. 다시 로그인해 주세요.");
  res.status(201).json(session);
});

app.post("/api/auth/login", async (req, res) => {
  if (!supabase) return fail(res, 503, "서버 설정이 아직 끝나지 않았어요.");
  const c = readCredentials(req, res);
  if (!c.email) return;
  const session = await issueToken(c.email, c.password);
  if (!session) return fail(res, 401, "이메일 또는 비밀번호가 맞지 않아요.");
  res.json(session);
});

// ---- 소셜 로그인 (구글·네이버): 서버가 OAuth 코드 흐름을 처리하고, 확인된 사용자에게 같은 토큰을 준다 ----
const providers = {
  google: {
    authorize: "https://accounts.google.com/o/oauth2/v2/auth",
    token: "https://oauth2.googleapis.com/token",
    scope: "openid email",
    id: () => process.env.GOOGLE_CLIENT_ID, secret: () => process.env.GOOGLE_CLIENT_SECRET,
    async profile(accessToken) {
      const r = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${accessToken}` } });
      const u = await r.json();
      if (!u.email || !u.email_verified) throw new Error("인증된 구글 이메일이 없어요.");
      return { email: u.email.toLowerCase(), display: u.email };
    },
  },
  naver: {
    authorize: "https://nid.naver.com/oauth2.0/authorize",
    token: "https://nid.naver.com/oauth2.0/token",
    scope: "",
    id: () => process.env.NAVER_CLIENT_ID, secret: () => process.env.NAVER_CLIENT_SECRET,
    async profile(accessToken) {
      const r = await fetch("https://openapi.naver.com/v1/nid/me", { headers: { Authorization: `Bearer ${accessToken}` } });
      const u = (await r.json()).response;
      if (!u?.id) throw new Error("네이버 사용자 정보를 받지 못했어요.");
      // 네이버 이메일은 다른 계정과 합치지 않고, 네이버 고유 번호로 별도 계정을 만든다
      return { email: `naver_${u.id}@naver-login.jikgwan.app`, display: u.email ?? "네이버 사용자" };
    },
  },
};

const origin = (req) => process.env.APP_URL ?? `${req.get("x-forwarded-proto")?.split(",")[0] ?? req.protocol}://${req.get("x-forwarded-host") ?? req.get("host")}`;
const cookieOf = (req, name) => (req.get("cookie") ?? "").split(/;\s*/).map((c) => c.split("=")).find(([k]) => k === name)?.[1];
const backToLogin = (res, message) => res.redirect(`/login?error=${encodeURIComponent(message)}`);

app.get("/api/auth/:provider/start", (req, res) => {
  const p = providers[req.params.provider];
  if (!p) return fail(res, 404, "지원하지 않는 로그인 방식이에요.");
  if (!p.id() || !p.secret()) return backToLogin(res, "이 로그인은 아직 준비 중이에요.");
  const state = randomBytes(16).toString("hex");
  const q = new URLSearchParams({
    response_type: "code", client_id: p.id(), state,
    redirect_uri: `${origin(req)}/api/auth/${req.params.provider}/callback`,
  });
  if (p.scope) q.set("scope", p.scope);
  res.cookie("oauth_state", state, { httpOnly: true, sameSite: "lax", secure: req.protocol === "https" || req.get("x-forwarded-proto") === "https", maxAge: 10 * 60 * 1000 });
  res.redirect(`${p.authorize}?${q}`);
});

app.get("/api/auth/:provider/callback", async (req, res) => {
  const p = providers[req.params.provider];
  if (!p || !supabase) return backToLogin(res, "로그인에 실패했어요.");
  const { code, state } = req.query;
  if (!code || !state || state !== cookieOf(req, "oauth_state")) return backToLogin(res, "로그인이 취소됐거나 만료됐어요. 다시 시도해 주세요.");
  res.clearCookie("oauth_state");
  try {
    const tr = await fetch(p.token, {
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code", code: String(code), state: String(state), client_id: p.id(), client_secret: p.secret(),
        redirect_uri: `${origin(req)}/api/auth/${req.params.provider}/callback`,
      }),
    });
    const t = await tr.json();
    if (!t.access_token) throw new Error(`token:${t.error ?? "none"}`);
    const { email, display } = await p.profile(t.access_token);
    // 비밀번호 없이 Supabase 로그인 토큰을 만든다(없는 계정은 이때 생성된다)
    const { data: link, error } = await supabase.auth.admin.generateLink({ type: "magiclink", email });
    if (error) throw error;
    const { data, error: e2 } = await newAuthClient().auth.verifyOtp({ token_hash: link.properties.hashed_token, type: "email" });
    if (e2 || !data.session) throw e2 ?? new Error("세션 생성 실패");
    const out = new URLSearchParams({ token: data.session.access_token, email: display });
    res.redirect(`/auth/callback#${out}`);
  } catch (e) {
    console.warn("소셜 로그인 실패:", e.message ?? e);
    backToLogin(res, "로그인에 실패했어요. 잠시 후 다시 시도해 주세요.");
  }
});

// 클라이언트가 보낸 사용자 정보는 믿지 않고, 토큰으로 서버가 직접 확인한다
async function requireUser(req, res, next) {
  const token = (req.get("authorization") ?? "").replace(/^Bearer /i, "");
  if (!supabase || !token) return fail(res, 401, "로그인이 필요해요.");
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return fail(res, 401, "로그인이 만료됐어요. 다시 로그인해 주세요.");
  req.user = data.user;
  next();
}

app.get("/api/bookmarks", requireUser, async (req, res) => {
  const { data, error } = await supabase.from("bookmarks").select("stadium_id").eq("user_id", req.user.id);
  if (error) return fail(res, 500, "북마크를 불러오지 못했어요.");
  res.json(data.map((r) => r.stadium_id));
});

app.put("/api/bookmarks/:id", requireUser, async (req, res) => {
  const { error } = await supabase.from("bookmarks").upsert({ user_id: req.user.id, stadium_id: req.params.id });
  if (error) return fail(res, error.code === "23503" ? 404 : 500, "북마크를 저장하지 못했어요.");
  res.json({ success: true });
});

app.delete("/api/bookmarks/:id", requireUser, async (req, res) => {
  const { error } = await supabase.from("bookmarks").delete().eq("user_id", req.user.id).eq("stadium_id", req.params.id);
  if (error) return fail(res, 500, "북마크를 삭제하지 못했어요.");
  res.json({ success: true });
});

// ---- 직관 계획 CRUD: 인증된 사용자 본인의 데이터만 처리한다 ----
const planFields = "id, stadium_id, draft, created_at, updated_at";
const planUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const planObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const planText = (value) => typeof value === "string" && value.length <= 512;
const planTextList = (value) => Array.isArray(value) && value.length <= 500 && value.every(planText);

function validPlanDate(value) {
  if (value === "") return true;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function readPlanDraft(body) {
  const d = body?.draft;
  if (!planObject(d) || !planText(d.stadiumId) || !d.stadiumId.trim()
    || !planText(d.guideKey) || !planText(d.seatKey)
    || !Number.isSafeInteger(d.partySize) || d.partySize < 1
    || !["", "20000", "30000", "50000", "any"].includes(d.budget)
    || !validPlanDate(d.date)
    || !["", "public", "car"].includes(d.transport)
    || !planTextList(d.foodKeys) || !planObject(d.ticketPrices)) return null;

  const p = d.preferences;
  if (!planObject(p) || !["", "cheer", "view", "comfort", "special"].includes(p.style)
    || !["상관없음", "1루", "3루", "중앙", "외야"].includes(p.side)
    || !Array.isArray(p.avoid) || p.avoid.length > 4
    || !p.avoid.every((v) => ["obstruction", "noise", "distance", "price"].includes(v))) return null;

  const prices = Object.entries(d.ticketPrices);
  if (prices.length > 500 || !prices.every(([k, v]) => planText(k)
    && !["__proto__", "prototype", "constructor"].includes(k)
    && Number.isSafeInteger(v) && v >= 0)) return null;

  // 허용된 필드만 저장하며 user_id 등 클라이언트의 추가 필드는 무시한다.
  return {
    stadiumId: d.stadiumId, guideKey: d.guideKey, partySize: d.partySize,
    budget: d.budget, date: d.date,
    preferences: { style: p.style, side: p.side, avoid: p.avoid },
    seatKey: d.seatKey, ticketPrices: Object.fromEntries(prices),
    foodKeys: d.foodKeys, transport: d.transport,
  };
}

const toSavedPlan = (row) => ({
  id: row.id, createdAt: row.created_at, updatedAt: row.updated_at, draft: row.draft,
});

function planWriteError(res, error) {
  if (error.code === "23503") return fail(res, 404, "저장할 경기장 또는 사용자를 찾을 수 없어요.");
  if (error.code === "23514" || error.code === "22P02") return fail(res, 400, "직관 계획 정보가 올바르지 않아요.");
  return fail(res, 500, "직관 계획을 저장하지 못했어요.");
}

// 개인별 응답이 공유 캐시에 저장되지 않도록 한다.
app.use("/api/plans", (_req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});

// Read: 내 직관 계획 목록
app.get("/api/plans", requireUser, async (req, res) => {
  const { data, error } = await supabase.from("plans").select(planFields)
    .eq("user_id", req.user.id).order("updated_at", { ascending: false });
  if (error) return fail(res, 500, "직관 계획을 불러오지 못했어요.");
  res.json(data.map(toSavedPlan));
});

// Create: 새로운 직관 계획 저장
app.post("/api/plans", requireUser, async (req, res) => {
  const draft = readPlanDraft(req.body);
  if (!draft) return fail(res, 400, "직관 계획 정보가 올바르지 않아요.");
  const { data, error } = await supabase.from("plans").insert({
    user_id: req.user.id, stadium_id: draft.stadiumId, draft,
  }).select(planFields).single();
  if (error) return planWriteError(res, error);
  res.status(201).json(toSavedPlan(data));
});

// Update: 내 직관 계획 수정
app.put("/api/plans/:id", requireUser, async (req, res) => {
  if (!planUuid.test(req.params.id)) return fail(res, 400, "직관 계획 ID가 올바르지 않아요.");
  const draft = readPlanDraft(req.body);
  if (!draft) return fail(res, 400, "직관 계획 정보가 올바르지 않아요.");
  const { data, error } = await supabase.from("plans").update({
    stadium_id: draft.stadiumId, draft, updated_at: new Date().toISOString(),
  }).eq("id", req.params.id).eq("user_id", req.user.id).select(planFields).maybeSingle();
  if (error) return planWriteError(res, error);
  if (!data) return fail(res, 404, "직관 계획을 찾을 수 없어요.");
  res.json(toSavedPlan(data));
});

// Delete: 내 직관 계획 삭제
app.delete("/api/plans/:id", requireUser, async (req, res) => {
  if (!planUuid.test(req.params.id)) return fail(res, 400, "직관 계획 ID가 올바르지 않아요.");
  const { data, error } = await supabase.from("plans").delete()
    .eq("id", req.params.id).eq("user_id", req.user.id).select("id").maybeSingle();
  if (error) return fail(res, 500, "직관 계획을 삭제하지 못했어요.");
  if (!data) return fail(res, 404, "직관 계획을 찾을 수 없어요.");
  res.json({ success: true });
});

export default app;
