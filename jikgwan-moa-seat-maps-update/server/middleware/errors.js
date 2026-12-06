import { fail } from "../utils/http.js";

// 정의되지 않은 API 주소: 다른 API와 같은 JSON 형식으로 404를 돌려준다.
export function apiNotFound(_req, res) {
  fail(res, 404, "요청한 API를 찾을 수 없어요.");
}

// 처리 중 생긴 오류를 한곳에서 JSON으로 바꾼다. 내부 오류 내용(스택 등)은 응답에 넣지 않고 서버 로그에만 남긴다.
export function errorHandler(err, req, res, _next) {
  if (err?.type === "entity.parse.failed") return fail(res, 400, "요청 형식(JSON)이 올바르지 않아요.");
  if (err?.type === "entity.too.large") return fail(res, 413, "요청 내용이 너무 커요.");
  console.error(`${req.method} ${req.originalUrl} 처리 중 오류:`, err);
  if (res.headersSent) return;
  fail(res, 500, "서버에서 문제가 생겼어요. 잠시 후 다시 시도해 주세요.");
}
