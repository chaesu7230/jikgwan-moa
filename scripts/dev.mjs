// 미리보기: 화면(vite, 5173)과 Express API(8787, /api)를 함께 띄운다.
import { spawn } from "node:child_process";

const procs = [];
const run = (args) => procs.push(spawn(process.execPath, args, { stdio: "inherit" }));
run(["node_modules/vite/bin/vite.js", "--strictPort"]);
run(["--watch", "server/index.js"]);
const stop = () => { for (const p of procs) p.kill("SIGTERM"); process.exit(0); };
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
