import { fail } from "../utils/http.js";

// 같은 사용자가 짧은 시간에 요청을 너무 많이 보내면 429로 막는다(비밀번호 무작위 대입·메일 폭탄 방지).
// 메모리에 세는 방식이라 서버리스(Vercel)에서는 인스턴스마다 따로 센다: 완벽한 차단이 아니라 연속 시도를 늦추는 1차 방어선이다.
const buckets = new Map();

// Vercel은 X-Forwarded-For를 실제 요청자 IP로 덮어써서 보내므로 그 첫 값을 쓴다.
export const clientIp = (req) => req.get("x-forwarded-for")?.split(",")[0].trim() || req.ip || "unknown";

export function rateLimit({ name, limit, windowMs, key = clientIp, message }) {
  return (req, res, next) => {
    const now = Date.now();
    if (buckets.size > 5000) for (const [k, b] of buckets) if (b.reset <= now) buckets.delete(k);
    const id = `${name}:${key(req)}`;
    let bucket = buckets.get(id);
    if (!bucket || bucket.reset <= now) {
      bucket = { count: 0, reset: now + windowMs };
      buckets.set(id, bucket);
    }
    bucket.count += 1;
    if (bucket.count > limit) {
      res.set("Retry-After", String(Math.ceil((bucket.reset - now) / 1000)));
      return fail(res, 429, message);
    }
    next();
  };
}

// 로그인은 IP + 이메일 기준(한 계정에 대한 연속 시도), 가입·재설정 메일은 IP 기준으로 센다.
const emailOf = (req) => (typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase().slice(0, 254) : "");
export const loginLimit = rateLimit({
  name: "login", limit: 10, windowMs: 10 * 60 * 1000,
  key: (req) => `${clientIp(req)}:${emailOf(req)}`,
  message: "로그인 시도가 너무 많아요. 10분 뒤에 다시 시도해 주세요.",
});
export const signupLimit = rateLimit({
  name: "signup", limit: 10, windowMs: 60 * 60 * 1000,
  message: "가입 요청이 너무 많아요. 잠시 후 다시 시도해 주세요.",
});
export const resetLimit = rateLimit({
  name: "password-reset", limit: 5, windowMs: 60 * 60 * 1000,
  message: "재설정 메일 요청이 너무 많아요. 1시간 뒤에 다시 시도해 주세요.",
});
