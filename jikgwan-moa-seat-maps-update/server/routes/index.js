import { Router } from "express";
import { requireUser } from "../middleware/auth.js";
import * as stadium from "../controllers/stadiumController.js";
import * as auth from "../controllers/authController.js";
import * as bookmark from "../controllers/bookmarkController.js";
import * as plan from "../controllers/planController.js";
import * as admin from "../controllers/adminController.js";
import { requireAdmin } from "../middleware/admin.js";
import { loginLimit, signupLimit, resetLimit } from "../middleware/rateLimit.js";

const router = Router();

router.get("/stadiums", stadium.list);
router.get("/stadiums/:id", stadium.detail);
router.get("/stadiums/:id/nearby", stadium.nearby);
router.get("/health", stadium.health);

router.post("/auth/signup", signupLimit, auth.signup);
router.post("/auth/login", loginLimit, auth.login);
router.post("/auth/logout", auth.logout);
router.post("/auth/password-reset", resetLimit, auth.requestPasswordReset);
router.put("/auth/password", requireUser, auth.updatePassword);
router.get("/auth/:provider/start", auth.socialStart);
router.get("/auth/:provider/callback", auth.socialCallback);

router.get("/bookmarks", requireUser, bookmark.list);
router.put("/bookmarks/:id", requireUser, bookmark.add);
router.delete("/bookmarks/:id", requireUser, bookmark.remove);

// 개인별 응답이 공유 캐시에 저장되지 않도록 한다.
router.use("/plans", (_req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});
router.get("/plans", requireUser, plan.list);
router.post("/plans", requireUser, plan.create);
router.put("/plans/:id", requireUser, plan.update);
router.delete("/plans/:id", requireUser, plan.remove);

// 관리자 API: 로그인 토큰 확인 → ADMIN_EMAILS 확인 → DB 연결 확인 순서로 막는다.
router.use("/admin", (_req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
}, requireUser, requireAdmin);
router.get("/admin/me", admin.me);
router.use("/admin", admin.requireDatabase);
router.get("/admin/stats", admin.stats);
router.get("/admin/stadiums", admin.listStadiums);
router.get("/admin/stadiums/:id", admin.stadiumDetail);
router.patch("/admin/stadiums/:id", admin.updateStadium);
router.post("/admin/stadiums/:id/zones", admin.createZone);
router.patch("/admin/zones/:zoneId", admin.updateZone);
router.delete("/admin/zones/:zoneId", admin.removeZone);
router.post("/admin/stadiums/:id/transit", admin.createTransit);
router.patch("/admin/transit/:transitId", admin.updateTransit);
router.delete("/admin/transit/:transitId", admin.removeTransit);

export default router;
