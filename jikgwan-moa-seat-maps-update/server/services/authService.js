import { newAuthClient } from "../config/supabase.js";

export function parseCredentials(body) {
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "이메일 형식이 올바르지 않아요." };
  if (password.length < 8) return { error: "비밀번호는 8자 이상이어야 해요." };
  return { email, password };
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
