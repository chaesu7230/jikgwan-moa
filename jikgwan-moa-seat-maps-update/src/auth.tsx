import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

type Session = { token: string; email: string };
type AuthValue = {
  session: Session | null;
  notice: string | null;
  bookmarks: string[];
  // 결과: {} 로그인됨, { error } 실패, { pending } 가입 확인 메일을 보냄(아직 로그인 전).
  login: (mode: "login" | "signup", email: string, password: string) => Promise<{ error?: string; pending?: string }>;
  logout: () => void;
  acceptSession: (s: Session) => void;
  toggleBookmark: (id: string) => Promise<boolean>;
};

const AuthContext = createContext<AuthValue | null>(null);

// 로그인 후 돌아갈 페이지. 소셜 로그인은 외부를 거쳐 오므로 탭 저장소에 잠시 둔다.
// 다른 사이트로 보내지 않도록 이 사이트 안의 경로("/..." 이고 "//..." 가 아닌 것)만 받는다.
const NEXT_KEY = "jikgwan-next";
export const safeNext = (value: string | null) => (value && value.startsWith("/") && !value.startsWith("//") ? value : "/");
export function rememberNext(value: string | null) {
  try { sessionStorage.setItem(NEXT_KEY, safeNext(value)); } catch { /* 저장소를 못 쓰면 홈으로 */ }
}
export function takeNext() {
  try { const next = sessionStorage.getItem(NEXT_KEY); sessionStorage.removeItem(NEXT_KEY); return safeNext(next); } catch { return "/"; }
}
const KEY = "jikgwan-session";

async function postJson(method: string, url: string, body: unknown, token?: string) {
  try {
    const res = await fetch(url, {
      method, body: JSON.stringify(body),
      headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    });
    const data = await res.json().catch(() => ({}));
    return res.ok ? { data } : { error: String(data.message ?? "문제가 생겼어요. 다시 시도해 주세요.") };
  } catch {
    return { error: "서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
}

// 비밀번호 재설정 메일 요청. 결과: { message } 또는 { error }.
export async function requestPasswordReset(email: string) {
  const out = await postJson("POST", "/api/auth/password-reset", { email });
  return out.error ? { error: out.error } : { message: String(out.data.message ?? "재설정 메일을 보냈어요.") };
}

// 재설정 메일 링크의 토큰으로 새 비밀번호 저장. 성공하면 새 로그인 정보를 준다.
export async function updatePassword(token: string, password: string) {
  const out = await postJson("PUT", "/api/auth/password", { password }, token);
  return out.error ? { error: out.error } : { session: out.data as Session };
}

// 토큰의 만료 시각(ms). 읽을 수 없으면 null
function expiryOf(token: string): number | null {
  try {
    const b = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const exp = JSON.parse(atob(b)).exp;
    return typeof exp === "number" ? exp * 1000 : null;
  } catch { return null; }
}
const isExpired = (s: Session | null) => {
  const at = s ? expiryOf(s.token) : null;
  return at !== null && at <= Date.now();
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (isExpired(saved)) { localStorage.removeItem(KEY); return null; }
      return saved;
    } catch { return null; }
  });
  const [notice, setNotice] = useState<string | null>(null);
  const [bookmarks, setBookmarks] = useState<string[]>([]);

  const clear = useCallback((message: string | null) => {
    localStorage.removeItem(KEY);
    setSession(null);
    setBookmarks([]);
    setNotice(message);
  }, []);

  const logout = useCallback(() => {
    const token = session?.token;
    clear(null);
    if (token) fetch("/api/auth/logout", { method: "POST", headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
  }, [session, clear]);

  // 만료 시각이 되면 자동으로 로그아웃하고 안내한다
  useEffect(() => {
    const at = session ? expiryOf(session.token) : null;
    if (!at) return;
    const id = window.setTimeout(() => clear("로그인이 만료됐어요. 다시 로그인해 주세요."), Math.max(at - Date.now(), 0));
    return () => window.clearTimeout(id);
  }, [session, clear]);

  const call = useCallback(async (method: string, path: string, s: Session) => {
    const res = await fetch(path, { method, headers: { Authorization: `Bearer ${s.token}` } });
    if (res.status === 401) clear("로그인이 만료됐어요. 다시 로그인해 주세요.");
    return res;
  }, [clear]);

  useEffect(() => {
    if (!session) return;
    call("GET", "/api/bookmarks", session).then((r) => (r.ok ? r.json() : [])).then(setBookmarks).catch(() => {});
  }, [session, call]);

  const login: AuthValue["login"] = async (mode, email, password) => {
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) return { error: data.message ?? "문제가 생겼어요. 다시 시도해 주세요." };
      if (data.pending) return { pending: data.message ?? "가입 확인 메일을 보냈어요." };
      localStorage.setItem(KEY, JSON.stringify(data));
      setNotice(null);
      setSession(data);
      return {};
    } catch {
      return { error: "서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요." };
    }
  };

  const acceptSession = (s: Session) => {
    localStorage.setItem(KEY, JSON.stringify(s));
    setSession(s);
  };

  const toggleBookmark = async (id: string) => {
    if (!session) return false;
    const on = bookmarks.includes(id);
    setBookmarks(on ? bookmarks.filter((x) => x !== id) : [...bookmarks, id]);
    const res = await call(on ? "DELETE" : "PUT", `/api/bookmarks/${id}`, session);
    if (!res.ok) setBookmarks(bookmarks);
    return res.ok;
  };

  const value = useMemo(() => ({ session, notice, bookmarks, login, logout, acceptSession, toggleBookmark }), [session, notice, bookmarks]); // eslint-disable-line react-hooks/exhaustive-deps
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const v = use(AuthContext);
  if (!v) throw new Error("AuthProvider 안에서 써야 해요.");
  return v;
}
