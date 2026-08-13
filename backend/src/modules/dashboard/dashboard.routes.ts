import { Router } from "express";
import { dashboardController } from "./dashboard.controller";
import { authenticate, authorize } from "../../middlewares/auth.middleware";

const router = Router();

router.use(authenticate, authorize("ADMIN"));
router.get("/summary", dashboardController.getSummary);

export default router;
