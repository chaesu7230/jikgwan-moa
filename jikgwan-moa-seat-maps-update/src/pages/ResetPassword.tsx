import { usePageTitle } from "../lib/title";
import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { updatePassword, useAuth } from "../auth";

// 비밀번호 재설정 메일 링크 → /auth/callback → 여기. 토큰은 주소가 아니라 화면 이동 상태로만 받는다.
export default function ResetPassword() {
  usePageTitle("새 비밀번호 설정");
  const { acceptSession } = useAuth();
  const navigate = useNavigate();
  const token = (useLocation().state as { token?: string } | null)?.token;
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (password !== confirm) return setError("두 비밀번호가 같지 않아요.");
    setBusy(true);
    setError(null);
    const out = await updatePassword(token, password);
    setBusy(false);
    if (out.error) return setError(out.error);
    if (out.session) acceptSession(out.session);
    navigate("/", { replace: true });
  };

  const field = "mt-1 w-full rounded-lg border border-stone-300 px-3 py-2";
  return (
    <main className="min-h-screen bg-stone-50 px-5 py-10 text-stone-900" style={{ wordBreak: "keep-all" }}>
      <div className="mx-auto max-w-sm">
        <Link to="/login" className="inline-block py-2 text-sm text-emerald-800 underline">← 로그인</Link>
        <h1 className="mt-4 text-2xl font-bold">새 비밀번호 만들기</h1>
        {!token ? (
          <p role="alert" className="mt-4 text-sm leading-6 text-stone-700">
            재설정 링크 정보를 찾지 못했어요. 링크가 만료됐거나 페이지를 새로 고친 경우예요.{" "}
            <Link to="/login" className="text-emerald-800 underline">로그인 화면</Link>의 "비밀번호를 잊었어요"에서 메일을 다시 받아 주세요.
          </p>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl bg-white p-5 ring-1 ring-stone-200">
            <div>
              <label htmlFor="pw" className="text-sm font-semibold">새 비밀번호 * <span className="font-normal text-stone-500">(8자 이상)</span></label>
              <input id="pw" type="password" required minLength={8} maxLength={72} autoComplete="new-password"
                value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
            </div>
            <div>
              <label htmlFor="pw2" className="text-sm font-semibold">새 비밀번호 확인 *</label>
              <input id="pw2" type="password" required minLength={8} maxLength={72} autoComplete="new-password"
                value={confirm} onChange={(e) => setConfirm(e.target.value)} className={field} />
            </div>
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            <button disabled={busy} className="w-full rounded-lg bg-emerald-800 py-3 font-semibold text-white disabled:opacity-60">
              {busy ? "처리 중…" : "비밀번호 바꾸기"}
            </button>
            <p className="text-xs text-stone-500">바꾸면 이 기기에서 로그인되고, 다른 기기의 로그인은 끊어져요.</p>
          </form>
        )}
      </div>
    </main>
  );
}
