import express from "express";
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const app = express();
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;

// Supabase 테이블이 아직 없거나 연결이 안 될 때 쓰는 예비 데이터
const fallback = () => JSON.parse(readFileSync(new URL("../public/data/stadiums.json", import.meta.url), "utf8"));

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

const port = Number(process.env.API_PORT || 8787);
app.listen(port, "0.0.0.0", () => console.log(`Express API :${port}`));
