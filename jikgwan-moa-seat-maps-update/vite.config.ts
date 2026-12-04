import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// 개발 서버(npm run dev): 화면은 5173, /api 는 같은 기기의 Express 서버(8787, server/index.js)로 넘긴다.
// 배포(Vercel)에서는 /api 를 api/index.js 서버리스 함수가 받는다.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { host: "0.0.0.0", port: 5173, allowedHosts: true, proxy: { "/api": "http://127.0.0.1:8787" } },
});
