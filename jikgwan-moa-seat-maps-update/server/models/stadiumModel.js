import stadiumsJson from "../../public/data/stadiums.json" with { type: "json" };
import seating from "../../public/data/seating.json" with { type: "json" };
import { supabase } from "../config/supabase.js";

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

export async function getStadiums() {
  try {
    const list = await loadAll();
    if (list.length) return { source: "supabase", list };
  } catch (e) {
    console.warn("supabase 읽기 실패, 예비 데이터 사용:", e.message ?? e);
  }
  return { source: "fallback", list: fallback() };
}
