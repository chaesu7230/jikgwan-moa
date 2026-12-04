import { supabase, newAuthClient } from "../config/supabase.js";

export function parseEmail(body) {
  const email = String(body?.email ?? "").trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "이메일 형식이 올바르지 않아요." };
  return { email };
}

export function parsePassword(body) {
  const password = String(body?.password ?? "");
  if (password.length < 8) return { error: "비밀번호는 8자 이상이어야 해요." };
  if (password.length > 72) return { error: "비밀번호는 72자 이하로 만들어 주세요." };
  return { password };
}

export function parseCredentials(body) {
  const e = parseEmail(body);
  if (e.error) return e;
  const p = parsePassword(body);
  if (p.error) return p;
  return { email: e.email, password: p.password };
}

// 로그인 토큰 발급. 실패하면 { error: "unconfirmed" | "invalid" }.
export async function issueToken(email, password) {
  const { data, error } = await newAuthClient().auth.signInWithPassword({ email, password });
  if (error?.code === "email_not_confirmed") return { error: "unconfirmed" };
  if (error || !data.session) return { error: "invalid" };
  return { token: data.session.access_token, email: data.user.email };
}

// 이메일 회원가입. Supabase 의 "이메일 확인" 설정을 따른다:
// 켜져 있으면 확인 메일을 보내고(세션 없음), 꺼져 있으면 바로 로그인 토큰을 준다.
// 확인 메일을 거치므로 남의 이메일로 계정을 먼저 만들어 두는 일을 막는다.
export async function registerUser(email, password, redirectTo) {
  const { data, error } = await newAuthClient().auth.signUp({ email, password, options: { emailRedirectTo: redirectTo } });
  if (error) return { error };
  if (data.session) return { token: data.session.access_token, email: data.user.email };
  return { pending: true };
}

// 비밀번호 재설정 메일. 가입하지 않은 이메일이어도 오류를 내지 않는다(가입 여부를 숨긴다).
export async function sendResetMail(email, redirectTo) {
  const { error } = await newAuthClient().auth.resetPasswordForEmail(email, { redirectTo });
  return error ? { error } : {};
}

// 새 비밀번호를 저장하고 새 로그인 토큰을 준다. 다른 기기의 로그인은 모두 끊는다.
export async function changePassword(user, password) {
  const { error } = await supabase.auth.admin.updateUserById(user.id, { password });
  if (error) return { error };
  const session = await issueToken(user.email, password);
  if (session.error) return { error: { code: session.error } };
  await supabase.auth.admin.signOut(session.token, "others");
  return session;
}
