import { Router } from "express";
import { tenantController } from "./tenant.controller";
import { authenticate, authorize } from "../../middlewares/auth.middleware";

const router = Router();

router.use(authenticate, authorize("ADMIN"));

router.get("/", tenantController.list);
router.get("/expiring", tenantController.expiringContracts);
router.get("/:id", tenantController.getById);
router.post("/", tenantController.create);
router.put("/:id", tenantController.update);
router.delete("/:id", tenantController.remove);

export default router;
