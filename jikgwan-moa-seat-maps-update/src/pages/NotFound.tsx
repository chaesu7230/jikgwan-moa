import { Link, useLocation } from "react-router";
import { usePageTitle } from "../lib/title";

// 정의되지 않은 주소로 들어왔을 때 보여 주는 화면
export default function NotFound() {
  usePageTitle("페이지를 찾을 수 없어요");
  const { pathname } = useLocation();
  return (
    <main className="min-h-screen bg-stone-50 px-5 py-16 text-center text-stone-900" style={{ wordBreak: "keep-all" }}>
      <p className="text-5xl font-bold text-emerald-800">404</p>
      <h1 className="mt-4 text-2xl font-bold">페이지를 찾을 수 없어요</h1>
      <p className="mt-2 break-all text-stone-600"><code className="rounded bg-stone-200 px-1.5 py-0.5 text-sm">{pathname}</code> 주소에는 페이지가 없어요.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="inline-flex min-h-11 items-center rounded-full bg-emerald-800 px-5 font-semibold text-white hover:bg-emerald-900">경기장 목록으로</Link>
        <Link to="/planner" className="inline-flex min-h-11 items-center rounded-full bg-white px-5 font-semibold text-emerald-900 ring-1 ring-emerald-800 hover:bg-emerald-50">직관 플래너 시작</Link>
      </div>
    </main>
  );
}
