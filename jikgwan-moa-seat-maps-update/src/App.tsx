import { Outlet, ScrollRestoration } from "react-router";
import { useRevealFallback } from "./lib/reveal";
import { AuthProvider } from "./auth";

export default function App() {
  // IntersectionObserver fallback for .reveal when the browser has no scroll-driven animations.
  useRevealFallback();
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
      <Outlet />
      <ScrollRestoration />
    </AuthProvider>
  );
}
