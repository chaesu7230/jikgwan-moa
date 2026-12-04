import { Link } from "react-router";
import { StadiumCard } from "../components/Cards";
import BookmarkButton from "../components/BookmarkButton";
import { useAuth } from "../auth";
import { useStadiums } from "../stadiums";

export default function Home() {
  const { data: stadiums, error } = useStadiums();
  const { session, notice, bookmarks, logout } = useAuth();
  const saved = stadiums?.filter((s) => bookmarks.includes(s.id)) ?? [];
  return (
    <main className="min-h-screen bg-stone-50 text-stone-900" style={{ wordBreak: "keep-all" }}>
      <header className="bg-emerald-900 pb-14 pt-10 text-white">
        <div className="mx-auto max-w-screen-2xl px-5 lg:px-8">
          <div className="flex items-center justify-between text-sm">
            <p className="text-emerald-200">⚾ 직관모아</p>
            {session ? (
              <p className="flex items-center gap-3"><span className="text-emerald-100">{session.email}</span>
                <button onClick={logout} className="underline">로그아웃</button></p>
            ) : (
              <Link to="/login" className="rounded-full bg-white/15 px-3 py-1 font-semibold">로그인</Link>
            )}
          </div>
          {notice && <p role="status" className="mt-4 rounded-lg bg-white/15 px-3 py-2 text-sm text-emerald-50">{notice}</p>}
          <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">야구 직관의 모든 정보,<br />한곳에 모아!</h1>
          <p className="mt-4 max-w-2xl leading-7 text-emerald-100">좌석 시야, 구장 먹거리, 교통·주차까지. 처음 가는 야구장도 여러 사이트를 뒤지지 않고 준비해요.</p>
          <Link to="/planner" className="mt-5 inline-flex min-h-11 items-center rounded-full bg-white px-4 py-2 text-sm font-bold text-emerald-950 hover:bg-emerald-50">나만의 직관 플래너 시작 →</Link>
        </div>
      </header>
      <section className="mx-auto -mt-8 max-w-screen-2xl px-5 pb-16 lg:px-8">
        <h2 className="sr-only">경기장 선택</h2>
        {session && (
          <div className="mb-6 rounded-2xl bg-white p-4 ring-1 ring-stone-200">
            <h2 className="font-bold">★ 내 북마크</h2>
            {saved.length === 0 ? (
              <p className="mt-1 text-sm text-stone-500">아직 없어요. 경기장 카드의 ☆ 버튼을 눌러 저장해 보세요.</p>
            ) : (
              <ul className="mt-2 flex flex-wrap gap-2">
                {saved.map((s) => (
                  <li key={s.id}><Link to={`/stadium/${s.id}`} className="inline-block rounded-full px-4 py-2 text-sm font-semibold text-white" style={{ background: s.color }}>{s.name}</Link></li>
                ))}
              </ul>
            )}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {error && <p className="rounded-xl bg-white p-4">정보를 불러오지 못했어요. 새로고침해 주세요.</p>}
          {!stadiums && !error && <p className="rounded-xl bg-white p-4 text-stone-500">불러오는 중이에요…</p>}
          {stadiums?.map((s) => (
            <div key={s.id} className="relative">
              <Link to={`/stadium/${s.id}`} className="group block h-full overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-stone-200 transition hover:-translate-y-1 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700">
                <StadiumCard stadium={s} />
              </Link>
              <BookmarkButton id={s.id} className="absolute right-3 top-3" />
            </div>
          ))}
        </div>
        <ol className="mt-12 grid gap-3 text-sm sm:grid-cols-3">
          {[["1", "경기장 선택", "방문할 구장을 골라요"], ["2", "탭으로 탐색", "시야·먹거리·교통을 확인해요"], ["3", "계획 체크", "준비물을 체크리스트로 정리해요"]].map(([n, t, d]) => (
            <li key={n} className="rounded-xl bg-white p-4 ring-1 ring-stone-200">
              <span className="text-emerald-800 font-bold">STEP {n}</span>
              <p className="mt-1 font-semibold">{t}</p>
              <p className="text-stone-600">{d}</p>
            </li>
          ))}
        </ol>
        <p className="mt-10 text-xs text-stone-500"><Link to="/about" className="mr-2 inline-block py-2 font-semibold text-emerald-800 underline">서비스 기획 소개</Link>표시된 “예시” 정보는 공식 안내로 확인해 주세요.</p>
      </section>
    </main>
  );
}
