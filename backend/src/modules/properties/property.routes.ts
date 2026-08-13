import { Router } from "express";
import { propertyController } from "./property.controller";
import { authenticate, authorize } from "../../middlewares/auth.middleware";

const router = Router();

// Todas las rutas de propiedades requieren estar autenticado como ADMIN
router.use(authenticate, authorize("ADMIN"));

router.get("/", propertyController.list);
router.get("/:id", propertyController.getById);
router.post("/", propertyController.create);
router.put("/:id", propertyController.update);
router.delete("/:id", propertyController.remove);

export default router;
