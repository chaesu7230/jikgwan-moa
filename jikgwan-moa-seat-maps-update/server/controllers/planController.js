import * as plans from "../models/planModel.js";
import { planUuid, readPlanDraft } from "../validators/plan.js";
import { fail } from "../utils/http.js";

function writeError(res, error) {
  if (error.code === "23503") return fail(res, 404, "저장할 경기장 또는 사용자를 찾을 수 없어요.");
  if (error.code === "23514" || error.code === "22P02") return fail(res, 400, "직관 계획 정보가 올바르지 않아요.");
  return fail(res, 500, "직관 계획을 저장하지 못했어요.");
}

export async function list(req, res) {
  const { data, error } = await plans.listByUser(req.user.id);
  if (error) return fail(res, 500, "직관 계획을 불러오지 못했어요.");
  res.json(data.map(plans.toSavedPlan));
}

export async function create(req, res) {
  const draft = readPlanDraft(req.body);
  if (!draft) return fail(res, 400, "직관 계획 정보가 올바르지 않아요.");
  const { data, error } = await plans.create(req.user.id, draft);
  if (error) return writeError(res, error);
  res.status(201).json(plans.toSavedPlan(data));
}

export async function update(req, res) {
  if (!planUuid.test(req.params.id)) return fail(res, 400, "직관 계획 ID가 올바르지 않아요.");
  const draft = readPlanDraft(req.body);
  if (!draft) return fail(res, 400, "직관 계획 정보가 올바르지 않아요.");
  const { data, error } = await plans.update(req.user.id, req.params.id, draft);
  if (error) return writeError(res, error);
  if (!data) return fail(res, 404, "직관 계획을 찾을 수 없어요.");
  res.json(plans.toSavedPlan(data));
}

export async function remove(req, res) {
  if (!planUuid.test(req.params.id)) return fail(res, 400, "직관 계획 ID가 올바르지 않아요.");
  const { data, error } = await plans.remove(req.user.id, req.params.id);
  if (error) return fail(res, 500, "직관 계획을 삭제하지 못했어요.");
  if (!data) return fail(res, 404, "직관 계획을 찾을 수 없어요.");
  res.json({ success: true });
}
