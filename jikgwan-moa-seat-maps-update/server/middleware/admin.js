import { fail } from "../utils/http.js";

// 관리자 이메일 목록은 서버 환경 변수(ADMIN_EMAILS, 쉼표 구분)에서만 읽는다.
export const adminEmails = (value = process.env.ADMIN_EMAILS) => new Set(
  String(value ?? "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean),
);

// requireUser 뒤에 둔다: 토큰으로 확인한 사용자의 이메일만 보고, 클라이언트가 보낸 값은 쓰지 않는다.
export function requireAdmin(req, res, next) {
  const email = String(req.user?.email ?? "").toLowerCase();
  if (!email || !adminEmails().has(email)) return fail(res, 403, "관리자 권한이 없어요.");
  next();
}
