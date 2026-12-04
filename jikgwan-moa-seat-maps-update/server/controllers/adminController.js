import * as admin from "../models/adminModel.js";
import { readStadiumPatch, readTransit, readZone, rowId, stadiumId } from "../validators/admin.js";
import { supabase } from "../config/supabase.js";
import { fail } from "../utils/http.js";

// 관리자 화면은 Supabase 원본만 다룬다(예비 JSON 은 수정 대상이 아니다).
export function requireDatabase(_req, res, next) {
  if (!supabase) return fail(res, 503, "데이터베이스가 연결되지 않았어요.");
  next();
}

export const me = (req, res) => res.json({ email: req.user.email });

function dbError(res, error, message) {
  if (error?.code === "23505") return fail(res, 409, "같은 좌석 안내에 이름이 같은 구역이 이미 있어요.");
  if (error?.code === "23503") return fail(res, 404, "경기장을 찾을 수 없어요.");
  if (error?.code === "23514" || error?.code === "22P02") return fail(res, 400, "입력값이 올바르지 않아요.");
  if (error?.code === "42703" || error?.code === "PGRST204") return fail(res, 409, "DB에 좌석 가격 칸이 아직 없어요. supabase/seat-prices.sql 을 먼저 실행해 주세요.");
  return fail(res, 500, message);
}

export async function listStadiums(_req, res) {
  const { data, error } = await admin.listStadiums();
  if (error) return dbError(res, error, "경기장 목록을 불러오지 못했어요.");
  res.json(data.map(({ seat_guides: _, ...s }) => s));
}

export async function stadiumDetail(req, res) {
  if (!stadiumId.test(req.params.id)) return fail(res, 400, "경기장 ID가 올바르지 않아요.");
  let prices;
  const [s, z, t] = await Promise.all([
    admin.getStadium(req.params.id), admin.listZones(req.params.id), admin.listTransit(req.params.id),
    admin.hasPriceColumn().then((value) => { prices = value; }, () => { prices = false; }),
  ]);
  const error = s.error ?? z.error ?? t.error;
  if (error) return dbError(res, error, "경기장 정보를 불러오지 못했어요.");
  if (!s.data) return fail(res, 404, "경기장을 찾을 수 없어요.");
  const { seat_guides: _, ...stadium } = s.data;
  res.json({ stadium, guides: admin.guidesOf(s.data), zones: z.data, transit: t.data, pricesEnabled: prices });
}

export async function updateStadium(req, res) {
  if (!stadiumId.test(req.params.id)) return fail(res, 400, "경기장 ID가 올바르지 않아요.");
  const fields = readStadiumPatch(req.body);
  if (!fields) return fail(res, 400, "경기장 정보가 올바르지 않아요. 이름·구단·주소는 꼭 적어 주세요.");
  const { data, error } = await admin.updateStadium(req.params.id, fields);
  if (error) return dbError(res, error, "경기장 정보를 저장하지 못했어요.");
  if (!data) return fail(res, 404, "경기장을 찾을 수 없어요.");
  const { seat_guides: _, ...stadium } = data;
  res.json(stadium);
}

// 구역의 좌석 안내 키가 그 경기장의 안내인지 확인한다(다른 구장 안내에 붙지 않도록).
async function checkGuide(res, id, guideKey) {
  const { data, error } = await admin.getStadium(id);
  if (error) { dbError(res, error, "경기장 정보를 불러오지 못했어요."); return false; }
  if (!data) { fail(res, 404, "경기장을 찾을 수 없어요."); return false; }
  if (!admin.guidesOf(data).some((guide) => guide.key === guideKey)) {
    fail(res, 400, "이 경기장의 좌석 안내를 선택해 주세요.");
    return false;
  }
  return true;
}

export async function createZone(req, res) {
  if (!stadiumId.test(req.params.id)) return fail(res, 400, "경기장 ID가 올바르지 않아요.");
  const fields = readZone(req.body);
  if (!fields) return fail(res, 400, "좌석 구역 정보가 올바르지 않아요. 좌석 안내와 구역 이름을 적고, 가격을 넣었다면 출처·기준·시즌도 적어 주세요.");
  if (!(await checkGuide(res, req.params.id, fields.guide_key))) return;
  const { data, error } = await admin.createZone(req.params.id, fields);
  if (error) return dbError(res, error, "좌석 구역을 추가하지 못했어요.");
  res.status(201).json(data);
}

export async function updateZone(req, res) {
  if (!rowId.test(req.params.zoneId)) return fail(res, 400, "좌석 구역 ID가 올바르지 않아요.");
  const fields = readZone(req.body, true);
  if (!fields) return fail(res, 400, "좌석 구역 정보가 올바르지 않아요. 가격을 넣었다면 출처·기준·시즌도 적어 주세요.");
  const current = await admin.getZone(req.params.zoneId);
  if (current.error) return dbError(res, current.error, "좌석 구역을 불러오지 못했어요.");
  if (!current.data) return fail(res, 404, "좌석 구역을 찾을 수 없어요.");
  if (fields.guide_key && !(await checkGuide(res, current.data.stadium_id, fields.guide_key))) return;
  const { data, error } = await admin.updateZone(req.params.zoneId, fields);
  if (error) return dbError(res, error, "좌석 구역을 저장하지 못했어요.");
  if (!data) return fail(res, 404, "좌석 구역을 찾을 수 없어요.");
  res.json(data);
}

export async function removeZone(req, res) {
  if (!rowId.test(req.params.zoneId)) return fail(res, 400, "좌석 구역 ID가 올바르지 않아요.");
  const { data, error } = await admin.removeZone(req.params.zoneId);
  if (error) return dbError(res, error, "좌석 구역을 삭제하지 못했어요.");
  if (!data) return fail(res, 404, "좌석 구역을 찾을 수 없어요.");
  res.json({ success: true });
}

export async function createTransit(req, res) {
  if (!stadiumId.test(req.params.id)) return fail(res, 400, "경기장 ID가 올바르지 않아요.");
  const fields = readTransit(req.body);
  if (!fields) return fail(res, 400, "교통·주차 정보가 올바르지 않아요. 종류와 내용(대중교통은 제목도)을 적어 주세요.");
  const { data, error } = await admin.createTransit(req.params.id, fields);
  if (error) return dbError(res, error, "교통·주차 정보를 추가하지 못했어요.");
  res.status(201).json(data);
}

export async function updateTransit(req, res) {
  if (!rowId.test(req.params.transitId)) return fail(res, 400, "교통·주차 ID가 올바르지 않아요.");
  const fields = readTransit(req.body, true);
  if (!fields) return fail(res, 400, "교통·주차 정보가 올바르지 않아요.");
  const { data, error } = await admin.updateTransit(req.params.transitId, fields);
  if (error) return dbError(res, error, "교통·주차 정보를 저장하지 못했어요.");
  if (!data) return fail(res, 404, "교통·주차 정보를 찾을 수 없어요.");
  res.json(data);
}

export async function removeTransit(req, res) {
  if (!rowId.test(req.params.transitId)) return fail(res, 400, "교통·주차 ID가 올바르지 않아요.");
  const { data, error } = await admin.removeTransit(req.params.transitId);
  if (error) return dbError(res, error, "교통·주차 정보를 삭제하지 못했어요.");
  if (!data) return fail(res, 404, "교통·주차 정보를 찾을 수 없어요.");
  res.json({ success: true });
}

const countBy = (rows, key) => rows.reduce((map, row) => map.set(row[key], (map.get(row[key]) ?? 0) + 1), new Map());

// 회원·통계: 읽기 전용. 비밀번호나 토큰 같은 값은 내보내지 않는다.
export async function stats(_req, res) {
  try {
    const [users, b, p, s] = await Promise.all([
      admin.listUsers(), admin.listBookmarks(), admin.listPlans(), admin.listStadiums(),
    ]);
    const error = b.error ?? p.error ?? s.error;
    if (error) throw error;
    const bookmarksByUser = countBy(b.data, "user_id");
    const plansByUser = countBy(p.data, "user_id");
    const bookmarksByStadium = countBy(b.data, "stadium_id");
    const plansByStadium = countBy(p.data, "stadium_id");
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    res.json({
      totals: {
        users: users.length,
        newUsers7d: users.filter((u) => Date.parse(u.created_at) >= weekAgo).length,
        bookmarks: b.data.length,
        plans: p.data.length,
      },
      stadiums: s.data.map((x) => ({
        id: x.id, name: x.name,
        bookmarks: bookmarksByStadium.get(x.id) ?? 0, plans: plansByStadium.get(x.id) ?? 0,
      })),
      users: users
        .map((u) => ({
          id: u.id, email: u.email ?? "", provider: u.app_metadata?.provider ?? "email",
          createdAt: u.created_at, lastSignInAt: u.last_sign_in_at ?? null,
          bookmarks: bookmarksByUser.get(u.id) ?? 0, plans: plansByUser.get(u.id) ?? 0,
        }))
        .sort((a, c) => String(c.createdAt).localeCompare(String(a.createdAt))),
    });
  } catch {
    fail(res, 500, "회원·통계 정보를 불러오지 못했어요.");
  }
}
