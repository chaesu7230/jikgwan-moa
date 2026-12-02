import { newAuthClient } from "../config/supabase.js";

export function parseCredentials(body) {
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "이메일 형식이 올바르지 않아요." };
  if (password.length < 8) return { error: "비밀번호는 8자 이상이어야 해요." };
  return { email, password };
}

export async function issueToken(email, password) {
  const { data, error } = await newAuthClient().auth.signInWithPassword({ email, password });
  if (error || !data.session) return null;
  return { token: data.session.access_token, email: data.user.email };
}
