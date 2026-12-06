import { Suspense, useEffect } from "react";
import { Outlet, ScrollRestoration, useLocation, useNavigate } from "react-router";
import { useRevealFallback } from "./lib/reveal";
import { AuthProvider } from "./auth";
import SiteFooter from "./components/SiteFooter";
import SiteAnalytics from "./components/SiteAnalytics";

export default function App() {
  // IntersectionObserver fallback for .reveal when the browser has no scroll-driven animations.
  useRevealFallback();
  // Supabase 메일 링크(가입 확인·비밀번호 재설정)는 돌아올 주소가 허용 목록에 없으면 Site URL(홈)로 온다.
  // 그때도 주소 뒤(#)의 로그인 정보를 놓치지 않도록 /auth/callback 으로 넘긴다.
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (pathname !== "/auth/callback" && /(^#|&)(access_token|error_code)=/.test(hash)) {
      navigate(`/auth/callback${hash}`, { replace: true });
    }
  }, [pathname, hash, navigate]);
  return (
    <AuthProvider>
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          const main = document.querySelector("main");
          main?.setAttribute("tabindex", "-1");
          main?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-emerald-900 focus:shadow-lg"
      >
        본문 바로가기
      </a>
      {/* 페이지 코드는 필요할 때 나눠 받는다(routes.tsx의 lazy). 받는 동안 보여 줄 화면 */}
      <Suspense fallback={<main className="min-h-screen bg-stone-50 p-8 text-center text-stone-500" role="status">불러오는 중이에요…</main>}>
        <Outlet />
      </Suspense>
      <SiteFooter />
      <SiteAnalytics />
      <ScrollRestoration />
    </AuthProvider>
  );
}
