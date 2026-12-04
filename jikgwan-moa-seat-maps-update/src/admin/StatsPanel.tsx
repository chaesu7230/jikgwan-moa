import { useEffect, useState } from "react";
import { panel } from "../planner/Steps";
import { adminFetch, type AdminStats } from "./api";
import { Status } from "./ui";

const date = (value: string | null) => value ? new Date(value).toLocaleString("ko-KR", { dateStyle: "medium", timeStyle: "short" }) : "—";
const providers: Record<string, string> = { email: "이메일", google: "구글", naver: "네이버" };

// 회원·통계(읽기 전용)
export function StatsPanel({ token, onError }: { token: string; onError: (status: number) => void }) {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    adminFetch<AdminStats>(token, "GET", "/stats")
      .then((data) => { if (active) setStats(data); })
      .catch((e) => { if (active) { setError(e.message); onError(e.status); } });
    return () => { active = false; };
  }, [token, onError]);

  if (error) return <Status error={error} />;
  if (!stats) return <p role="status" className="text-sm text-stone-600">회원·통계를 불러오는 중이에요…</p>;
  const tiles = [["전체 회원", stats.totals.users], ["최근 7일 가입", stats.totals.newUsers7d], ["북마크", stats.totals.bookmarks], ["저장된 계획", stats.totals.plans]] as const;
  return <div className="space-y-5">
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map(([label, value]) => <div key={label} className={panel}>
        <dt className="text-sm text-stone-600">{label}</dt>
        <dd className="mt-1 text-3xl font-bold tabular-nums text-emerald-900">{value.toLocaleString("ko-KR")}</dd>
      </div>)}
    </dl>
    <section className={panel}>
      <h3 className="font-bold">경기장별 현황</h3>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[22rem] text-left text-sm">
          <thead className="text-stone-600"><tr><th className="py-2 pr-3 font-semibold">경기장</th><th className="py-2 pr-3 text-right font-semibold">북마크</th><th className="py-2 text-right font-semibold">저장된 계획</th></tr></thead>
          <tbody>{stats.stadiums.map((s) => <tr key={s.id} className="border-t border-stone-100">
            <td className="py-2 pr-3">{s.name}</td><td className="py-2 pr-3 text-right tabular-nums">{s.bookmarks}</td><td className="py-2 text-right tabular-nums">{s.plans}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </section>
    <section className={panel}>
      <h3 className="font-bold">회원 목록 <span className="text-sm font-normal text-stone-600">최근 가입 순 · 읽기 전용</span></h3>
      {stats.users.length ? <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="text-stone-600"><tr>
            <th className="py-2 pr-3 font-semibold">이메일</th><th className="py-2 pr-3 font-semibold">가입 방법</th>
            <th className="py-2 pr-3 font-semibold">가입일</th><th className="py-2 pr-3 font-semibold">최근 로그인</th>
            <th className="py-2 pr-3 text-right font-semibold">북마크</th><th className="py-2 text-right font-semibold">계획</th>
          </tr></thead>
          <tbody>{stats.users.map((u) => <tr key={u.id} className="border-t border-stone-100">
            <td className="break-all py-2 pr-3">{u.email || "—"}</td><td className="py-2 pr-3">{providers[u.provider] ?? u.provider}</td>
            <td className="whitespace-nowrap py-2 pr-3">{date(u.createdAt)}</td><td className="whitespace-nowrap py-2 pr-3">{date(u.lastSignInAt)}</td>
            <td className="py-2 pr-3 text-right tabular-nums">{u.bookmarks}</td><td className="py-2 text-right tabular-nums">{u.plans}</td>
          </tr>)}</tbody>
        </table>
      </div> : <p className="mt-2 text-sm text-stone-600">아직 가입한 회원이 없어요.</p>}
    </section>
  </div>;
}
