import * as bookmarks from "../models/bookmarkModel.js";
import { fail } from "../utils/http.js";

export async function list(req, res) {
  const { data, error } = await bookmarks.listByUser(req.user.id);
  if (error) return fail(res, 500, "북마크를 불러오지 못했어요.");
  res.json(data.map((r) => r.stadium_id));
}

export async function add(req, res) {
  const { error } = await bookmarks.add(req.user.id, req.params.id);
  if (error) return fail(res, error.code === "23503" ? 404 : 500, "북마크를 저장하지 못했어요.");
  res.json({ success: true });
}

export async function remove(req, res) {
  const { error } = await bookmarks.remove(req.user.id, req.params.id);
  if (error) return fail(res, 500, "북마크를 삭제하지 못했어요.");
  res.json({ success: true });
}
