import { getStadiums } from "../models/stadiumModel.js";
import { supabase } from "../config/supabase.js";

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
