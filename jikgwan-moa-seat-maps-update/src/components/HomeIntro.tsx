import { Fragment } from "react";
import { Link } from "react-router";

// 홈 첫 화면에서 "직관모아에서 무엇을 얻는지"를 보여 주는 부분 (후보 A·B·C)
const features = [
  { key: "seat", icon: "🎯", title: "좌석 시야", desc: "구역별 배치도와 시야 정보를 구장마다 모아 봐요." },
  { key: "map", icon: "🚇", title: "교통·주차", desc: "가까운 역과 주차장을 지도에서 바로 확인해요." },
  { key: "plan", icon: "📝", title: "맞춤 좌석 추천·플래너", desc: "예산과 취향으로 좌석을 고르고 계획을 저장해요." },
] as const;

function Preview({ kind }: { kind: (typeof features)[number]["key"] }) {
  if (kind === "seat") return (
    <svg viewBox="0 0 160 80" className="h-full w-full" aria-hidden>
      <path d="M80 74 L20 30 A70 70 0 0 1 140 30 Z" fill="#d1fae5" />
      {[0, 1, 2, 3, 4].map((i) => {
        const a0 = Math.PI * (1.18 + i * 0.128), a1 = a0 + 0.115, r0 = 34, r1 = 62;
        const p = (r: number, a: number) => `${80 + r * Math.cos(a)} ${74 + r * Math.sin(a)}`;
        return <path key={i} d={`M${p(r0, a0)} L${p(r1, a0)} A${r1} ${r1} 0 0 1 ${p(r1, a1)} L${p(r0, a1)} A${r0} ${r0} 0 0 0 ${p(r0, a0)}Z`} fill={i === 2 ? "#047857" : "#6ee7b7"} />;
      })}
      <path d="M80 74 L64 58 L80 44 L96 58 Z" fill="#d9844a" />
    </svg>
  );
  if (kind === "map") return (
    <svg viewBox="0 0 160 80" className="h-full w-full" aria-hidden>
      <rect width="160" height="80" fill="#f5f5f4" />
      <path d="M0 52 L160 34 M48 0 L62 80 M110 0 L100 80" stroke="#fff" strokeWidth="7" />
      <circle cx="80" cy="42" r="13" fill="#4fa03c" stroke="#fff" strokeWidth="3" />
      <text x="80" y="46" fontSize="11" textAnchor="middle" fill="#fff">⚾</text>
      <rect x="18" y="16" width="34" height="13" rx="6.5" fill="#1d4ed8" /><text x="35" y="25.5" fontSize="8" textAnchor="middle" fill="#fff">🚇 역</text>
      <rect x="112" y="50" width="34" height="13" rx="6.5" fill="#047857" /><text x="129" y="59.5" fontSize="8" textAnchor="middle" fill="#fff">P 주차</text>
    </svg>
  );
  return (
    <svg viewBox="0 0 160 80" className="h-full w-full" aria-hidden>
      {[["1루 내야", 92], ["중앙 테이블", 74], ["외야 응원", 58]].map(([t, w], i) => (
        <g key={i} transform={`translate(14 ${12 + i * 21})`}>
          <text y="10" fontSize="9" fill="#44403c">{t}</text>
          <rect x="52" y="2" width="88" height="9" rx="4.5" fill="#e7e5e4" />
          <rect x="52" y="2" width={Number(w) * 0.88} height="9" rx="4.5" fill={i === 0 ? "#047857" : "#6ee7b7"} />
        </g>
      ))}
    </svg>
  );
}

// 후보 A: 미리보기 그림이 있는 기능 카드 3장
export function IntroCards() {
  return <ul className="mb-8 grid gap-3 sm:grid-cols-3" aria-label="직관모아에서 볼 수 있는 정보">
    {features.map((f) => (
      <li key={f.key} className="overflow-hidden rounded-xl bg-white shadow-md ring-1 ring-stone-200">
        <div className="h-24 bg-emerald-50 p-2"><Preview kind={f.key} /></div>
        <div className="p-4 text-sm">
          <p className="font-bold">{f.icon} {f.title}</p>
          <p className="mt-1 text-stone-600">{f.desc}</p>
        </div>
      </li>
    ))}
  </ul>;
}

// 후보 B: 따로 찾던 정보 → 직관모아 한곳
export function IntroCompare() {
  const rows = [["좌석 시야", "팬 커뮤니티·블로그", "구장별 좌석 시야 탭"], ["교통", "지도 앱", "가까운 역 지도"], ["주차", "블로그 검색", "주변 주차장 지도"], ["좌석 고르기", "후기 비교하며 고민", "예산·취향 맞춤 추천"]];
  return <section className="mb-8 rounded-2xl bg-white p-5 shadow-md ring-1 ring-stone-200" aria-label="직관모아로 바뀌는 점">
    <div className="mx-auto grid max-w-3xl grid-cols-[auto_1fr_1fr] gap-x-3 gap-y-2 text-sm sm:gap-x-6">
      <span />
      <p className="text-xs font-semibold text-stone-500">따로 찾던 곳</p>
      <p className="text-xs font-semibold text-emerald-800">⚾ 직관모아에서는</p>
      {rows.map(([k, before, after]) => (<Fragment key={k}>
        <p className="font-semibold">{k}</p>
        <p className="text-stone-400 line-through decoration-stone-300">{before}</p>
        <p className="font-semibold text-emerald-900">✓ {after}</p>
      </Fragment>))}
    </div>
  </section>;
}

// 후보 C: 히어로 안에 기능 세 줄
export function IntroHeroList() {
  return <ul className="mt-6 grid max-w-2xl gap-2 text-sm sm:grid-cols-3" aria-label="직관모아에서 볼 수 있는 정보">
    {features.map((f) => (
      <li key={f.key} className="rounded-xl bg-white/12 p-3 ring-1 ring-white/25 backdrop-blur-sm">
        <p className="font-bold text-white">{f.icon} {f.title}</p>
        <p className="mt-1 text-emerald-50/90">{f.desc}</p>
      </li>
    ))}
  </ul>;
}

export const PlannerLink = () => <Link to="/planner" className="mt-5 inline-flex min-h-11 items-center rounded-full bg-white px-4 py-2 text-sm font-bold text-emerald-950 hover:bg-emerald-50">나만의 직관 플래너 시작 →</Link>;
