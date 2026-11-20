import { Outlet, ScrollRestoration } from "react-router";
import { useRevealFallback } from "./lib/reveal";
import { AuthProvider } from "./auth";

export default function App() {
  // IntersectionObserver fallback for .reveal when the browser has no scroll-driven animations.
  useRevealFallback();
  return (
    <AuthProvider>
      <Outlet />
      <ScrollRestoration />
    </AuthProvider>
  );
}
