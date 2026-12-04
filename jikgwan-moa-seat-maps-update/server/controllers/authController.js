import { randomBytes } from "node:crypto";
import { supabase, newAuthClient } from "../config/supabase.js";
import { parseCredentials, parseEmail, parsePassword, issueToken, registerUser, sendResetMail, changePassword } from "../services/authService.js";
import { providers } from "../services/oauthProviders.js";
import { fail } from "../utils/http.js";

const origin = (req) => process.env.APP_URL ?? `${req.get("x-forwarded-proto")?.split(",")[0] ?? req.protocol}://${req.get("x-forwarded-host") ?? req.get("host")}`;
const cookieOf = (req, name) => (req.get("cookie") ?? "").split(/;\s*/).map((c) => c.split("=")).find(([k]) => k === name)?.[1];
const backToLogin = (res, message) => res.redirect(`/login?error=${encodeURIComponent(message)}`);

const isRateLimited = ({ status, code } = {}) =>
  status === 429 || code === "over_email_send_rate_limit" || code === "over_request_rate_limit";

export async function signup(req, res) {
  const c = parseCredentials(req.body);
  if (c.error) return fail(res, 400, c.error);
  if (!supabase) return fail(res, 503, "서버 설정이 아직 끝나지 않았어요.");
  const out = await registerUser(c.email, c.password, `${origin(req)}/auth/callback`);
  if (out.error) {
    const { status, code } = out.error;
    if (isRateLimited(out.error)) {
      return fail(res, 429, "가입 요청이 많아 잠시 막혔어요. 잠시 후 다시 시도해 주세요.");
    }
    if (code === "weak_password") return fail(res, 400, "더 안전한 비밀번호를 써 주세요. 영문·숫자를 섞어 8자 이상으로 만들어 주세요.");
    if (code === "signup_disabled" || code === "email_provider_disabled") return fail(res, 403, "지금은 이메일 회원가입을 받을 수 없어요. 구글 또는 네이버 로그인을 이용해 주세요.");
    console.warn("회원가입 실패:", code ?? status, out.error.message);
    return fail(res, 400, "회원가입을 하지 못했어요. 입력한 내용을 확인해 주세요.");
  }
  // 이미 가입된 이메일이어도 같은 안내를 보내, 가입 여부가 드러나지 않게 한다.
  if (out.pending) return res.status(202).json({ pending: true, message: "가입 확인 메일을 보냈어요. 메일의 링크를 누르면 로그인돼요." });
  res.status(201).json(out);
}

export async function login(req, res) {
  const c = parseCredentials(req.body);
  if (c.error) return fail(res, 400, c.error);
  if (!supabase) return fail(res, 503, "서버 설정이 아직 끝나지 않았어요.");
  const session = await issueToken(c.email, c.password);
  if (session.error === "unconfirmed") return fail(res, 403, "이메일 인증이 아직 안 됐어요. 가입할 때 받은 메일의 링크를 눌러 주세요.");
  if (session.error) return fail(res, 401, "이메일 또는 비밀번호가 맞지 않아요.");
  res.json(session);
}

export function socialStart(req, res) {
  const p = providers[req.params.provider];
  if (!p) return fail(res, 404, "지원하지 않는 로그인 방식이에요.");
  if (!p.id() || !p.secret()) return backToLogin(res, "이 로그인은 아직 준비 중이에요.");
  const state = randomBytes(16).toString("hex");
  const q = new URLSearchParams({
    response_type: "code", client_id: p.id(), state,
    redirect_uri: `${origin(req)}/api/auth/${req.params.provider}/callback`,
  });
  if (p.scope) q.set("scope", p.scope);
  res.cookie("oauth_state", state, { httpOnly: true, sameSite: "lax", secure: req.protocol === "https" || req.get("x-forwarded-proto") === "https", maxAge: 10 * 60 * 1000 });
  res.redirect(`${p.authorize}?${q}`);
}

export async function socialCallback(req, res) {
  const p = providers[req.params.provider];
  if (!p || !supabase) return backToLogin(res, "로그인에 실패했어요.");
  const { code, state } = req.query;
  if (!code || !state || state !== cookieOf(req, "oauth_state")) return backToLogin(res, "로그인이 취소됐거나 만료됐어요. 다시 시도해 주세요.");
  res.clearCookie("oauth_state");
  try {
    const tr = await fetch(p.token, {
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code", code: String(code), state: String(state), client_id: p.id(), client_secret: p.secret(),
        redirect_uri: `${origin(req)}/api/auth/${req.params.provider}/callback`,
      }),
    });
    const t = await tr.json();
    if (!t.access_token) throw new Error(`token:${t.error ?? "none"}`);
    const { email, display } = await p.profile(t.access_token);
    // 비밀번호 없이 Supabase 로그인 토큰을 만든다(없는 계정은 이때 생성된다)
    const { data: link, error } = await supabase.auth.admin.generateLink({ type: "magiclink", email });
    if (error) throw error;
    const { data, error: e2 } = await newAuthClient().auth.verifyOtp({ token_hash: link.properties.hashed_token, type: "email" });
    if (e2 || !data.session) throw e2 ?? new Error("세션 생성 실패");
    const out = new URLSearchParams({ token: data.session.access_token, email: display });
    res.redirect(`/auth/callback#${out}`);
  } catch (e) {
    console.warn("소셜 로그인 실패:", e.message ?? e);
    backToLogin(res, "로그인에 실패했어요. 잠시 후 다시 시도해 주세요.");
  }
}

// 로그아웃: 이 로그인 세션을 서버에서도 폐기한다
export async function logout(req, res) {
  const token = (req.get("authorization") ?? "").replace(/^Bearer /i, "");
  if (!supabase || !token) return fail(res, 401, "로그인이 필요해요.");
  const { error } = await supabase.auth.admin.signOut(token, "local");
  if (error) return fail(res, 401, "이미 로그아웃됐거나 만료된 로그인이에요.");
  res.json({ success: true });
}

// 비밀번호 재설정 메일 요청. 메일 링크는 /auth/callback(type=recovery) → /reset-password 로 이어진다.
export async function requestPasswordReset(req, res) {
  const e = parseEmail(req.body);
  if (e.error) return fail(res, 400, e.error);
  if (!supabase) return fail(res, 503, "서버 설정이 아직 끝나지 않았어요.");
  const out = await sendResetMail(e.email, `${origin(req)}/auth/callback`);
  if (out.error) {
    if (isRateLimited(out.error)) return fail(res, 429, "요청이 많아 잠시 막혔어요. 잠시 후 다시 시도해 주세요.");
    console.warn("재설정 메일 실패:", out.error.code ?? out.error.status, out.error.message);
  }
  // 가입하지 않은 이메일이어도 같은 안내를 보낸다.
  res.status(202).json({ message: "입력한 이메일로 가입한 계정이 있으면 비밀번호 재설정 메일을 보냈어요." });
}

// 새 비밀번호 저장(requireUser 뒤). 재설정 메일 링크로 받은 토큰으로 부른다.
export async function updatePassword(req, res) {
  const p = parsePassword(req.body);
  if (p.error) return fail(res, 400, p.error);
  const out = await changePassword(req.user, p.password);
  if (out.error) {
    if (out.error.code === "weak_password") return fail(res, 400, "더 안전한 비밀번호를 써 주세요. 영문·숫자를 섞어 8자 이상으로 만들어 주세요.");
    if (out.error.code === "same_password") return fail(res, 400, "지금 비밀번호와 다른 비밀번호를 써 주세요.");
    console.warn("비밀번호 변경 실패:", out.error.code ?? out.error.status, out.error.message);
    return fail(res, 400, "비밀번호를 바꾸지 못했어요. 재설정 메일을 다시 받아 주세요.");
  }
  res.json(out);
}
