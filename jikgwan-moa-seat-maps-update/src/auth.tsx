import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

type Session = { token: string; email: string };
type AuthValue = {
  session: Session | null;
  bookmarks: string[];
  login: (mode: "login" | "signup", email: string, password: string) => Promise<string | null>;
  logout: () => void;
  acceptSession: (s: Session) => void;
  toggleBookmark: (id: string) => Promise<boolean>;
};

const AuthContext = createContext<AuthValue | null>(null);
const KEY = "jikgwan-session";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; }
  });
  const [bookmarks, setBookmarks] = useState<string[]>([]);

  const logout = useCallback(() => {
    localStorage.removeItem(KEY);
    setSession(null);
    setBookmarks([]);
  }, []);

  const call = useCallback(async (method: string, path: string, s: Session) => {
    const res = await fetch(path, { method, headers: { Authorization: `Bearer ${s.token}` } });
    if (res.status === 401) logout();
    return res;
  }, [logout]);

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
      if (!res.ok) return data.message ?? "문제가 생겼어요. 다시 시도해 주세요.";
      localStorage.setItem(KEY, JSON.stringify(data));
      setSession(data);
      return null;
    } catch {
      return "서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.";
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

  const value = useMemo(() => ({ session, bookmarks, login, logout, acceptSession, toggleBookmark }), [session, bookmarks]); // eslint-disable-line react-hooks/exhaustive-deps
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const v = use(AuthContext);
  if (!v) throw new Error("AuthProvider 안에서 써야 해요.");
  return v;
}
