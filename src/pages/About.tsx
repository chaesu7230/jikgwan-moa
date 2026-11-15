import { Link } from "react-router";

const mvp = [
  ["P1 핵심", "경기장 목록·상세, 좌석 구역별 시야, 구장 먹거리, 주차·교통", "bg-emerald-800 text-white"],
  ["P2 중요", "주변 맛집, 카카오맵 연동, 북마크", "bg-emerald-200 text-emerald-900"],
  ["P3 보완", "팬 후기·커뮤니티, 좌석 추천, 초보 직관 가이드", "bg-stone-200 text-stone-700"],
];
const flow = ["홈", "경기장 선택", "상세 페이지", "탭 탐색(시야·먹거리·교통)", "직관 계획 체크"];
const plan = [["1주차", "웹 기초 학습·화면 설계"], ["2주차", "홈·상세 페이지"], ["3주차", "시야·먹거리"], ["4주차", "교통·반응형"], ["5주차", "테스트·배포"]];
const kpi = ["상세 페이지 조회수", "탭별 클릭률", "정보 탐색 성공률", "탐색 소요 시간", "재방문율"];

function Section({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <p className="text-sm font-bold text-emerald-800">{n}</p>
      <h2 className="mt-1 text-xl font-bold">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export default function About() {
  return (
    <main className="min-h-screen bg-stone-50 text-stone-900" style={{ wordBreak: "keep-all" }}>
      <div className="mx-auto max-w-3xl px-5 py-8">
        <Link to="/" className="text-sm text-emerald-800 underline">← 직관모아 홈</Link>
        <h1 className="mt-4 text-3xl font-bold tracking-tight">직관모아 서비스 기획 소개</h1>
        <p className="mt-2 text-stone-600">문제 → 해결 → 기능 → 사용 흐름 → 개발 계획·기대효과</p>

        <Section n="01 문제" title="누구의 어떤 불편인가요?">
          <p className="leading-7">처음 가는 야구장을 준비하는 팬은 시야는 커뮤니티, 먹거리는 SNS, 교통은 지도 앱으로 <b>여러 곳을 오가며</b> 검색해야 해요.</p>
          <p className="mt-3 rounded-xl bg-white p-4 text-sm leading-6 ring-1 ring-stone-200">페르소나(가상) · 김민지(23, 대학생): 원정 직관을 위해 처음 다른 지역 구장을 방문하려 해요. 좌석 시야·먹거리·교통을 미리 알고 싶지만 정보가 흩어져 있어요.</p>
        </Section>

        <Section n="02 해결" title="핵심 가치">
          <ul className="grid gap-3 sm:grid-cols-3">
            {[["정보의 통합성", "시야·먹거리·교통을 경기장별로 한곳에"], ["탐색의 효율성", "탭으로 나눠 필요한 정보만 빠르게"], ["준비의 편의성", "좌석부터 식사·이동까지 한 번에"]].map(([t, d]) => (
              <li key={t} className="rounded-xl bg-white p-4 ring-1 ring-stone-200"><p className="font-bold">{t}</p><p className="mt-1 text-sm text-stone-600">{d}</p></li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-stone-600">차별점: 좌석 시야 전문 서비스와 달리 먹거리·교통까지 함께 제공해요.</p>
        </Section>

        <Section n="03 기능" title="우선순위와 MVP 범위">
          <ul className="space-y-2">
            {mvp.map(([l, d, c]) => (
              <li key={l} className="flex items-center gap-3 rounded-xl bg-white p-3 ring-1 ring-stone-200">
                <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${c}`}>{l}</span><span className="text-sm">{d}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-stone-600">MVP: 잠실야구장·고척스카이돔 2곳, 홈 + 상세 2개 화면. 로그인·후기·사진 업로드는 제외했어요.</p>
        </Section>

        <Section n="04 구조" title="화면·데이터가 이어지는 방식">
          <p className="text-sm leading-7">화면(React) → 경기장 정보 JSON 파일을 <code>fetch</code>로 읽기 → 컴포넌트로 표시. 외부 지도·후기는 링크로 연결해요. 확장 시 카카오맵 API와 Supabase(후기·북마크)를 붙일 계획이에요.</p>
        </Section>

        <Section n="05 흐름" title="사용자 행동 흐름">
          <ol className="flex flex-wrap items-center gap-2 text-sm">
            {flow.map((f, i) => (<li key={f} className="flex items-center gap-2"><span className="rounded-lg bg-emerald-800 px-3 py-2 text-white">{f}</span>{i < flow.length - 1 && <span aria-hidden>→</span>}</li>))}
          </ol>
          <p className="mt-3 text-sm text-stone-600">분기: 경기장을 못 찾으면 안내 화면, 시야 사진이 없는 구역은 후기 링크로 대체해요.</p>
        </Section>

        <Section n="06 계획" title="5주 개발 계획과 기대효과">
          <ol className="grid gap-2 sm:grid-cols-5">
            {plan.map(([w, d]) => (<li key={w} className="rounded-xl bg-white p-3 text-sm ring-1 ring-stone-200"><b className="text-emerald-800">{w}</b><p className="mt-1 text-stone-600">{d}</p></li>))}
          </ol>
          <p className="mt-4 text-sm leading-7">기대효과: 정보 탐색 시간 감소 · 직관 준비 편의성 향상 · 후기/북마크로 확장 가능.</p>
          <p className="mt-2 text-sm text-stone-600">KPI: {kpi.join(" · ")}</p>
        </Section>
      </div>
    </main>
  );
}
