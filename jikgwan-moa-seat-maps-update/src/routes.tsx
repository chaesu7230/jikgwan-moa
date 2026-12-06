import { lazy } from "react";
import type { RouteObject } from "react-router";
import App from "./App";
import Home from "./pages/Home";

// 첫 화면(홈)만 처음부터 받고, 나머지 페이지 코드는 그 페이지로 갈 때 나눠 받는다.
const Login = lazy(() => import("./pages/Login"));
const AuthCallback = lazy(() => import("./pages/AuthCallback"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const About = lazy(() => import("./pages/About"));
const Stadium = lazy(() => import("./pages/Stadium"));
const Planner = lazy(() => import("./pages/Planner"));
const Admin = lazy(() => import("./pages/Admin"));
const NotFound = lazy(() => import("./pages/NotFound"));

// 직관모아 서비스의 페이지 라우팅을 관리한다.
export const routes: RouteObject[] = [
  {
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      { path: "/login", element: <Login /> },
      { path: "/auth/callback", element: <AuthCallback /> },
      { path: "/reset-password", element: <ResetPassword /> },
      { path: "/about", element: <About /> },
      { path: "/stadium/:id", element: <Stadium /> },
      { path: "/planner", element: <Planner /> },
      { path: "/admin", element: <Admin /> },
      { path: "*", element: <NotFound /> },
    ],
  },
];
