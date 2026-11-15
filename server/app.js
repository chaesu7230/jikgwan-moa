import express from "express";
import stadiumsJson from "../public/data/stadiums.json" with { type: "json" };
import { createClient } from "@supabase/supabase-js";

const app = express();
app.use(express.json());
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;

// Supabase 테이블이 아직 없거나 연결이 안 될 때 쓰는 예비 데이터
const fallback = () => stadiumsJson;

const toStadium = (s, zones, foods, transit) => ({
  id: s.id, name: s.name, team: s.team, address: s.address, capacity: s.capacity, color: s.color,
  intro: s.intro, mapUrl: s.map_url,
  zones: zones.filter((z) => z.stadium_id === s.id).map(({ name, side, feature, tip, link }) => ({ name, side, feature, tip, link })),
  foods: foods.filter((f) => f.stadium_id === s.id).map((f) => ({ name: f.name, where: f.location, note: f.note })),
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
  return s.data.map((x) => toStadium(x, z.data, f.data, t.data));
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

export default app;
