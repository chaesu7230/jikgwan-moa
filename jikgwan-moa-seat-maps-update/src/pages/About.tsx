
import { usePageTitle } from "../lib/title";
import { Link } from "react-router";

const mvp = [
  [
    "P1 핵심",
    "9개 경기장 정보, 좌석별 시야, 교통 및 주차 정보",
    "bg-emerald-800 text-white",
  ],
  [
    "P2 중요",
    "회원가입·로그인, 경기장 북마크, 지도 및 외부 정보 연결",
    "bg-emerald-200 text-emerald-900",
  ],
  [
    "P3 확장",
    "맞춤형 좌석 추천, 직관 플래너, 준비물 체크리스트",
    "bg-stone-200 text-stone-700",
  ],
];

const flow = [
  "경기장 및 방문 조건 선택",
  "관람 취향 선택",
  "맞춤 좌석 추천 및 비교",
  "교통 및 주차 확인",
  "나의 직관 계획 저장",
];

const plan = [
  ["기획", "사용자 문제 정의 및 서비스 설계"],
  ["화면", "React 기반 구장별 정보 제공"],
  ["서버", "Express 및 REST API 구현"],
  ["DB·인증", "Supabase 연동 및 회원 기능"],
  ["확장", "맞춤 좌석 추천 및 직관 플래너"],
];

const kpi = [
  "상세 페이지 조회수",
  "정보 탐색 성공률",
  "평균 탐색 소요 시간",
  "직관 플래너 완료율",
  "재방문율",
];

function Section({
  n,
  title,
  children,
}: {
  n: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-10">
      <p className="text-sm font-bold text-emerald-800">
        {n}
      </p>
      <h2 className="mt-1 text-xl font-bold">
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export default function About() {
  usePageTitle("서비스 소개");
  return (
    <main
      className="min-h-screen bg-stone-50 text-stone-900"
      style={{ wordBreak: "keep-all" }}
    >
      <div className="mx-auto max-w-3xl px-5 py-8">
        <Link
          to="/"
          className="inline-block py-2 text-sm text-emerald-800 underline"
        >
          ← 직관모아 홈
        </Link>

        <h1 className="mt-4 text-3xl font-bold tracking-tight">
          직관모아 서비스 기획 소개
        </h1>

        <p className="mt-2 text-stone-600">
          문제 → 해결 → 기능 → 기술 구조 → 사용 흐름 → 개발 성과
        </p>

        <Section n="01 문제" title="누구의 어떤 불편인가요?">
          <p className="leading-7">
            처음 가는 야구장을 준비하는 팬은 좌석 시야는
            커뮤니티, 교통은 지도 앱, 주차는 블로그로
            <b> 여러 곳을 오가며 </b>
            검색해야 해요. 특히 자신의 관람 취향과 예산에
            맞는 좌석을 선택하고 직관 일정을 계획하는 데
            많은 시간과 노력이 필요해요.
          </p>

          <p className="mt-3 rounded-xl bg-white p-4 text-sm leading-6 ring-1 ring-stone-200">
            페르소나(가상) · 김민지(23, 대학생):
            원정 직관을 위해 처음 다른 지역 구장을 방문하려
            해요. 좌석 시야·교통·주차를 미리 알고 싶지만
            정보가 흩어져 있고, 자신의 예산에 적합한 좌석을
            선택하기 어려워요.
          </p>
        </Section>

        <Section n="02 해결" title="핵심 가치">
          <ul className="grid gap-3 sm:grid-cols-3">
            {[
              [
                "정보의 통합성",
                "시야·교통·주차를 경기장별로 한곳에",
              ],
              [
                "탐색의 효율성",
                "필요한 정보를 빠르게 확인하고 비교",
              ],
              [
                "맞춤형 직관 준비",
                "관람 취향과 예산에 맞는 좌석 추천 및 일정 계획",
              ],
            ].map(([t, d]) => (
              <li
                key={t}
                className="rounded-xl bg-white p-4 ring-1 ring-stone-200"
              >
                <p className="font-bold">{t}</p>
                <p className="mt-1 text-sm text-stone-600">
                  {d}
                </p>
              </li>
            ))}
          </ul>

          <p className="mt-3 text-sm text-stone-600">
            차별점: 경기장 정보를 제공하는 데 그치지 않고,
            사용자 선호도와 예산을 반영한 좌석 추천부터
            교통 확인까지 하나의 직관 계획으로
            연결해요.
          </p>
        </Section>

        <Section n="03 기능" title="핵심 기능과 구현 범위">
          <ul className="space-y-2">
            {mvp.map(([l, d, c]) => (
              <li
                key={l}
                className="flex items-center gap-3 rounded-xl bg-white p-3 ring-1 ring-stone-200"
              >
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${c}`}
                >
                  {l}
                </span>
                <span className="text-sm">{d}</span>
              </li>
            ))}
          </ul>

          <p className="mt-3 text-sm leading-7 text-stone-600">
            초기 MVP는 잠실야구장과 고척스카이돔을
            중심으로 구성했으며, 현재는 KBO 주요 경기장
            9곳의 정보를 제공하도록 확장했어요.
            회원 기능, 북마크, 맞춤 좌석 추천,
            5단계 직관 플래너, 카카오 지도 기반 주변
            역·주차장 안내와 관리자 페이지도 추가했어요.
          </p>

          <Link
            to="/planner"
            className="mt-4 inline-block rounded-xl bg-emerald-800 px-4 py-3 text-sm font-bold text-white"
          >
            나만의 직관 플래너 시작 →
          </Link>
        </Section>

        <Section n="04 구조" title="서비스 기술 구조">
          <div className="space-y-3">
            {[
              [
                "Frontend",
                "React · TypeScript · Vite · Tailwind CSS",
                "컴포넌트 기반 화면 구성, 상태 관리 및 반응형 UI",
              ],
              [
                "Backend",
                "Node.js · Express · REST API",
                "경기장 정보 조회, 사용자 인증 및 북마크 처리",
              ],
              [
                "Database",
                "Supabase · PostgreSQL",
                "경기장, 좌석, 교통, 북마크 및 직관 계획 데이터 관리",
              ],
              [
                "Authentication",
                "Supabase Auth · JWT · Google·Naver OAuth",
                "회원 인증 및 사용자별 데이터 접근 제어",
              ],
              [
                "External API",
                "카카오 지도 · 카카오 로컬",
                "경기장 주변 지하철역·주차장 검색과 지도 표시",
              ],
              [
                "Deployment",
                "GitHub · Vercel",
                "소스코드 버전 관리 및 웹서비스 배포",
              ],
            ].map(([title, stack, desc]) => (
              <div
                key={title}
                className="rounded-xl bg-white p-4 ring-1 ring-stone-200"
              >
                <p className="text-sm font-bold text-emerald-800">
                  {title}
                </p>
                <p className="mt-1 font-semibold">{stack}</p>
                <p className="mt-1 text-sm text-stone-600">
                  {desc}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm leading-7">
            <b>데이터 처리 흐름</b>
            <p className="mt-1">
              사용자 → React → REST API → Express →
              Supabase·카카오 API → JSON 응답 → 화면 갱신
            </p>
          </div>

          <p className="mt-3 text-sm leading-7 text-stone-600">
            경기장 정보는 서버 API를 통해 조회하며,
            데이터베이스 조회에 실패할 경우 예비 JSON
            데이터를 사용해 정보 조회를 지원해요.
            북마크는 데이터베이스에 저장해요. 직관 계획은
            로그인하면 계정별 데이터베이스에, 로그인하지
            않으면 브라우저에 저장하고, 준비 체크리스트는
            브라우저에 저장해요.
          </p>
        </Section>

        <Section n="05 흐름" title="사용자 행동 흐름">
          <ol className="flex flex-wrap items-center gap-2 text-sm">
            {flow.map((f, i) => (
              <li key={f} className="flex items-center gap-2">
                <span className="rounded-lg bg-emerald-800 px-3 py-2 text-white">
                  {f}
                </span>
                {i < flow.length - 1 && (
                  <span aria-hidden="true">→</span>
                )}
              </li>
            ))}
          </ol>

          <div className="mt-4 rounded-xl bg-white p-4 ring-1 ring-stone-200">
            <p className="font-bold">
              맞춤형 좌석 추천 방식
            </p>
            <p className="mt-2 text-sm leading-7 text-stone-600">
              응원, 시야, 편의성, 특별한 관람 경험 등
              사용자가 선택한 관람 스타일에 따라
              평가 항목별 가중치를 다르게 적용해요.
              예산과 선호 좌석 방향, 피하고 싶은 조건을
              함께 고려하는 규칙 및 가중치 기반 추천
              방식으로 적합한 좌석을 제안해요.
            </p>
          </div>
        </Section>

        <Section n="06 성과" title="개발 성과 및 기대효과">
          <ol className="grid gap-2 sm:grid-cols-5">
            {plan.map(([w, d]) => (
              <li
                key={w}
                className="rounded-xl bg-white p-3 text-sm ring-1 ring-stone-200"
              >
                <b className="text-emerald-800">{w}</b>
                <p className="mt-1 text-stone-600">{d}</p>
              </li>
            ))}
          </ol>

          <p className="mt-4 text-sm leading-7">
            <b>기대효과:</b> 정보 탐색 시간 감소,
            좌석 선택의 편의성 향상, 개인의 관람 취향을
            반영한 체계적인 직관 준비를 지원해요.
          </p>

          <p className="mt-3 text-sm leading-7">
            <b>향후 개선 방향:</b> 로그인 전에 저장한
            계획을 계정으로 옮기는 기능, 로그인·인증
            보안 강화, 사용자 테스트를 통한 서비스 품질
            검증을 진행할 예정이에요.
          </p>

          <div className="mt-4 rounded-xl bg-white p-4 ring-1 ring-stone-200">
            <p className="font-bold">
              서비스 성과 측정 지표 (KPI)
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-stone-600">
              {kpi.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-stone-500">
              위 지표는 향후 사용자 테스트와 서비스 운영을
              통해 측정할 평가 지표예요.
            </p>
          </div>
        </Section>

        <div className="mt-10 border-t border-stone-200 pt-5 text-center">
          <Link
            to="/"
            className="inline-block rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white"
          >
            직관모아 이용하기 →
          </Link>
        </div>
      </div>
    </main>
  );
}
