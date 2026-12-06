import { usePageTitle } from "../lib/title";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { rememberNext, requestPasswordReset, safeNext, useAuth } from "../auth";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup" | "reset">("login");
  usePageTitle(mode === "login" ? "로그인" : mode === "signup" ? "회원가입" : "비밀번호 찾기");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [params] = useSearchParams();
  const [error, setError] = useState<string | null>(params.get("error"));
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const next = safeNext(params.get("next"));
  useEffect(() => { rememberNext(next); }, [next]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);
    if (mode === "reset") {
      const r = await requestPasswordReset(email);
      setBusy(false);
      if (r.error) setError(r.error); else { setInfo(r.message ?? null); setMode("login"); }
      return;
    }
    const out = await login(mode, email, password);
    setBusy(false);
    if (out.error) setError(out.error);
    else if (out.pending) { setInfo(out.pending); setPassword(""); setMode("login"); }
    else navigate(next);
  };

  return (
    <main className="min-h-screen bg-stone-50 px-5 py-10 text-stone-900" style={{ wordBreak: "keep-all" }}>
      <div className="mx-auto max-w-sm">
        <Link to="/" className="inline-block py-2 text-sm text-emerald-800 underline">← 직관모아 홈</Link>
        <h1 className="mt-4 text-2xl font-bold">{mode === "login" ? "로그인" : mode === "signup" ? "회원가입" : "비밀번호 재설정"}</h1>
        <p className="mt-1 text-sm text-stone-600">
          {mode === "reset" ? "가입한 이메일을 적으면 새 비밀번호를 만드는 링크를 보내 드려요." : "로그인하면 관심 경기장을 북마크로 저장해 둘 수 있어요."}
        </p>
        <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl bg-white p-5 ring-1 ring-stone-200">
          <div>
            <label htmlFor="email" className="text-sm font-semibold">이메일 *</label>
            <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2" />
          </div>
          {mode !== "reset" && <div>
            <label htmlFor="pw" className="text-sm font-semibold">비밀번호 * <span className="font-normal text-stone-500">(8자 이상)</span></label>
            <input id="pw" type="password" required minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password} onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2" />
            {mode === "login" && (
              <button type="button" onClick={() => { setMode("reset"); setError(null); setInfo(null); }}
                className="mt-1 min-h-11 text-sm text-emerald-800 underline">비밀번호를 잊었어요</button>
            )}
          </div>}
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          {info && (
            <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm leading-6 text-emerald-950 ring-1 ring-emerald-200">
              {info} 메일이 안 보이면 스팸함도 확인해 주세요.
            </p>
          )}
          <button disabled={busy} className="w-full rounded-lg bg-emerald-800 py-3 font-semibold text-white disabled:opacity-60">
            {busy ? "처리 중…" : mode === "login" ? "로그인" : mode === "signup" ? "가입하기" : "재설정 메일 받기"}
          </button>
        </form>
        <div className="mt-6">
          <p className="mb-2 text-center text-xs text-stone-500">또는</p>
          <div className="space-y-2">
            <a href="/api/auth/google/start" className="block rounded-lg border border-stone-300 bg-white py-3 text-center font-semibold">구글로 계속하기</a>
            <a href="/api/auth/naver/start" className="block rounded-lg bg-[#03a94d] py-3 text-center font-semibold text-white">네이버로 계속하기</a>
          </div>
        </div>
        <button type="button" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(null); setInfo(null); }}
          className="mt-6 text-sm text-emerald-800 underline">
          {mode === "login" ? "계정이 없어요 → 회원가입" : mode === "signup" ? "이미 계정이 있어요 → 로그인" : "← 로그인으로 돌아가기"}
        </button>
      </div>
    </main>
  );
}
