import seating from "../../public/data/seating.json" with { type: "json" };
import { supabase } from "../config/supabase.js";

const stadiumFields = "id, name, team, address, capacity, color, intro, map_url, seat_guides";
// price 칸은 seat-prices.sql 을 실행한 뒤에 생기므로, 칸 이름을 적지 않고 전부 읽는다.
const zoneFields = "*";
const transitFields = "id, stadium_id, kind, title, body";

// 좌석 구역은 좌석 안내(구단별 배치도) 하나에 속한다. DB 에 없으면 앱에 포함된 안내를 쓴다.
export function guidesOf(stadium) {
  const guides = stadium.seat_guides?.length ? stadium.seat_guides : seating[stadium.id]?.seatGuides ?? [];
  return guides.map((guide) => ({ key: guide.key, team: guide.team }));
}

export const listStadiums = () => supabase.from("stadiums").select(stadiumFields).order("id");
export const getStadium = (id) => supabase.from("stadiums").select(stadiumFields).eq("id", id).maybeSingle();
export const updateStadium = (id, fields) => supabase.from("stadiums").update(fields).eq("id", id)
  .select(stadiumFields).maybeSingle();

// zones.price 칸이 있는지 확인한다(없으면 42703 오류).
export async function hasPriceColumn() {
  const { error } = await supabase.from("zones").select("price").limit(1);
  if (!error) return true;
  if (error.code === "42703" || /price/.test(error.message ?? "")) return false;
  throw error;
}

export const listZones = (stadiumId) => supabase.from("zones").select(zoneFields).eq("stadium_id", stadiumId)
  .order("guide_key").order("seat_order", { nullsFirst: false }).order("id");
export const getZone = (id) => supabase.from("zones").select(zoneFields).eq("id", id).maybeSingle();
export const createZone = (stadiumId, fields) => supabase.from("zones").insert({ ...fields, stadium_id: stadiumId })
  .select(zoneFields).single();
export const updateZone = (id, fields) => supabase.from("zones").update(fields).eq("id", id).select(zoneFields).maybeSingle();
export const removeZone = (id) => supabase.from("zones").delete().eq("id", id).select("id").maybeSingle();

export const listTransit = (stadiumId) => supabase.from("transit").select(transitFields).eq("stadium_id", stadiumId)
  .order("kind", { ascending: false }).order("id");
export const createTransit = (stadiumId, fields) => supabase.from("transit").insert({ ...fields, stadium_id: stadiumId })
  .select(transitFields).single();
export const updateTransit = (id, fields) => supabase.from("transit").update(fields).eq("id", id)
  .select(transitFields).maybeSingle();
export const removeTransit = (id) => supabase.from("transit").delete().eq("id", id).select("id").maybeSingle();

// 가입자 목록은 Supabase Auth 관리 API 로 읽는다(service_role 키 필요, 서버 전용).
export async function listUsers() {
  const users = [];
  for (let page = 1; page <= 50; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    users.push(...data.users);
    if (data.users.length < 1000) break;
  }
  return users;
}

export const listBookmarks = () => supabase.from("bookmarks").select("user_id, stadium_id");
export const listPlans = () => supabase.from("plans").select("user_id, stadium_id");
