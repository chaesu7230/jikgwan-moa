import express from "express";
import routes from "./routes/index.js";
import { securityHeaders } from "./middleware/security.js";
import { apiNotFound, errorHandler } from "./middleware/errors.js";

const app = express();
app.disable("x-powered-by"); // 응답에 서버 종류(Express)를 드러내지 않는다
app.use(securityHeaders);
app.use(express.json({ limit: "100kb" }));
app.use("/api", routes);
app.use("/api", apiNotFound);
app.use(errorHandler);

export default app;
