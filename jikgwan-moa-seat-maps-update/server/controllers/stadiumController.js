import { getStadiums } from "../models/stadiumModel.js";
import { supabase } from "../config/supabase.js";
import { kakaoLocal } from "../services/kakaoLocal.js";

export async function list(_req, res) {
  const { source, list } = await getStadiums();
  res.set("X-Data-Source", source).json(list);
}

export async function detail(req, res) {
  const { source, list } = await getStadiums();
  const found = list.find((x) => x.id === req.params.id);
  if (!found) return res.status(404).json({ success: false, message: "경기장을 찾을 수 없어요." });
  res.set("X-Data-Source", source).json(found);
}

export const health = (_req, res) => res.json({ ok: true, supabase: Boolean(supabase) });

// 경기장 주변 지하철역·주차장(카카오 로컬). 키가 없으면 503 이고 화면은 기존 안내만 보여 준다.
export async function nearby(req, res) {
  if (!kakaoLocal.enabled) return res.status(503).json({ success: false, message: "지도 설정이 아직 끝나지 않았어요." });
  const { list } = await getStadiums();
  const found = list.find((x) => x.id === req.params.id);
  if (!found) return res.status(404).json({ success: false, message: "경기장을 찾을 수 없어요." });
  try {
    const result = await kakaoLocal.nearby(found);
    if (!result) return res.status(404).json({ success: false, message: "지도에서 경기장 위치를 찾지 못했어요." });
    res.set("Cache-Control", "public, max-age=3600, s-maxage=21600").json({ ...result, source: "카카오 로컬 검색" });
  } catch (error) {
    console.warn("주변 장소 조회 실패:", error.message);
    res.status(502).json({ success: false, message: "주변 장소를 불러오지 못했어요. 잠시 후 다시 시도해 주세요." });
  }
}
