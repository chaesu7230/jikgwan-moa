import { supabase } from "../config/supabase.js";
import { fail } from "../utils/http.js";

// 클라이언트가 보낸 사용자 정보는 믿지 않고, 토큰으로 서버가 직접 확인한다
export async function requireUser(req, res, next) {
  const token = (req.get("authorization") ?? "").replace(/^Bearer /i, "");
  if (!supabase || !token) return fail(res, 401, "로그인이 필요해요.");
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return fail(res, 401, "로그인이 만료됐어요. 다시 로그인해 주세요.");
  req.user = data.user;
  next();
}
