
import type { RouteObject } from "react-router";
import App from "./App";
import Home from "./pages/Home";
import Login from "./pages/Login";
import AuthCallback from "./pages/AuthCallback";
import ResetPassword from "./pages/ResetPassword";
import About from "./pages/About";
import Stadium from "./pages/Stadium";
import Planner from "./pages/Planner";
import Admin from "./pages/Admin";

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
      { path: "*", element: <Home /> },
    ],
  },
];
