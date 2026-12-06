import { usePageTitle } from "../lib/title";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../auth";
import { adminFetch, type AdminStadium } from "../admin/api";
import { StadiumEditor, type Section } from "../admin/StadiumEditor";
import { StatsPanel } from "../admin/StatsPanel";
import { Status } from "../admin/ui";
import { Notice, primary } from "../planner/Steps";

type Tab = "stats" | Section;
const tabs: [Tab, string][] = [["stats", "회원·통계"], ["stadium", "경기장 정보"], ["zones", "좌석 구역"], ["transit", "교통·주차"]];

// 관리자 화면: 서버가 ADMIN_EMAILS 로 지정한 계정만 들어올 수 있다.
export default function Admin() {
  usePageTitle("관리자");
  const { session, logout } = useAuth();
  const token = session?.token;
  const [access, setAccess] = useState<"checking" | "ok" | "denied" | "error">("checking");
  const [accessError, setAccessError] = useState("");

  useEffect(() => {
    if (!token) return;
    let active = true;
    setAccess("checking");
    adminFetch(token, "GET", "/me")
      .then(() => { if (active) setAccess("ok"); })
      .catch((e) => {
        if (!active) return;
        if (e.status === 401) logout();
        setAccess(e.status === 403 ? "denied" : "error");
        setAccessError(e.message);
      });
    return () => { active = false; };
  }, [token, logout]);
  const onAuthError = useCallback((status: number) => {
    if (status === 401) logout();
    if (status === 403) setAccess("denied");
  }, [logout]);

  return <main className="min-h-screen bg-stone-50 text-stone-900 [word-break:keep-all]">
    <header className="bg-stone-900 pb-6 pt-6 text-white">
      <div className="mx-auto flex max-w-screen-2xl flex-wrap items-end justify-between gap-3 px-5 lg:px-8">
        <div>
          <Link to="/" className="inline-block py-2 text-sm font-semibold text-stone-300 hover:underline">← 경기장 목록</Link>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">직관모아 관리자</h1>
        </div>
        {session && <p className="text-sm text-stone-300">{session.email}</p>}
      </div>
    </header>
    <div className="mx-auto max-w-screen-2xl px-5 pb-16 pt-6 lg:px-8">
      {!token ? <div className="space-y-3"><Notice>관리자 계정으로 로그인해 주세요. 로그인하면 이 페이지로 돌아와요.</Notice>
          <Link to="/login?next=/admin" className={primary}>로그인하기</Link></div>
        : access === "checking" ? <p role="status" className="text-sm text-stone-600">관리자 권한을 확인하는 중이에요…</p>
        : access === "denied" ? <Notice>이 계정에는 관리자 권한이 없어요. 관리자 계정으로 다시 로그인해 주세요.</Notice>
        : access === "error" ? <Status error={accessError} />
        : <Dashboard token={token} onAuthError={onAuthError} />}
    </div>
  </main>;
}

function Dashboard({ token, onAuthError }: { token: string; onAuthError: (status: number) => void }) {
  const [tab, setTab] = useState<Tab>(() => {
    const saved = new URLSearchParams(location.search).get("tab");
    return tabs.some(([id]) => id === saved) ? saved as Tab : "stats";
  });
  const [stadiums, setStadiums] = useState<AdminStadium[] | null>(null);
  const [stadiumId, setStadiumId] = useState("");
  const [error, setError] = useState("");
  const onError = onAuthError;

  const loadStadiums = useCallback(() => adminFetch<AdminStadium[]>(token, "GET", "/stadiums")
    .then((list) => { setStadiums(list); setStadiumId((id) => (list.some((s) => s.id === id) ? id : list[0]?.id ?? "")); })
    .catch((e) => { setError(e.message); onError(e.status); }), [token, onError]);
  useEffect(() => { void loadStadiums(); }, [loadStadiums]);

  const go = (id: Tab) => { setTab(id); history.replaceState(null, "", id === "stats" ? location.pathname : `?tab=${id}`); };

  return <div className="space-y-5">
    <nav aria-label="관리 메뉴" className="flex gap-1 overflow-x-auto border-b border-stone-300">
      {tabs.map(([id, label]) => <button key={id} type="button" aria-current={tab === id ? "page" : undefined} onClick={() => go(id)}
        className={`shrink-0 px-4 py-3 text-sm font-semibold ${tab === id ? "border-b-4 border-emerald-800 text-emerald-900" : "text-stone-500 hover:text-stone-800"}`}>{label}</button>)}
    </nav>
    {tab === "stats" ? <StatsPanel token={token} onError={onError} />
      : error ? <Status error={error} />
      : !stadiums ? <p role="status" className="text-sm text-stone-600">경기장 목록을 불러오는 중이에요…</p>
      : !stadiums.length ? <Notice>데이터베이스에 등록된 경기장이 없어요.</Notice>
      : <div className="grid gap-5 lg:grid-cols-[16rem_minmax(0,1fr)]">
          <label className="block text-sm font-semibold lg:hidden">경기장
            <select value={stadiumId} onChange={(e) => setStadiumId(e.target.value)} className="mt-1 min-h-11 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm">
              {stadiums.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
          <ul aria-label="경기장" className="hidden h-fit space-y-1 rounded-2xl bg-white p-2 ring-1 ring-stone-200 lg:block">
            {stadiums.map((s) => <li key={s.id}><button type="button" aria-current={s.id === stadiumId ? "true" : undefined} onClick={() => setStadiumId(s.id)}
              className={`flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm font-semibold ${s.id === stadiumId ? "bg-emerald-50 text-emerald-900" : "hover:bg-stone-100"}`}>
              <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full" style={{ background: s.color ?? "#999" }} />{s.name}</button></li>)}
          </ul>
          <div className="min-w-0">
            <h2 className="mb-3 text-xl font-bold">{stadiums.find((s) => s.id === stadiumId)?.name} · {tabs.find(([id]) => id === tab)?.[1]}</h2>
            {stadiumId && <StadiumEditor key={`${stadiumId}-${tab}`} token={token} stadiumId={stadiumId} section={tab} onError={onError} onSaved={() => void loadStadiums()} />}
          </div>
        </div>}
    <p className="text-xs text-stone-500">수정한 내용은 바로 서비스 화면에 반영돼요. 확인하지 않은 가격·시야·운영 정보는 적지 말고, 예시라면 “예시”라고 표시해 주세요.</p>
  </div>;
}
