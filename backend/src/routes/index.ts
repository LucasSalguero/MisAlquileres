import { Router } from "express";
import authRoutes from "../modules/auth/auth.routes";
import propertyRoutes from "../modules/properties/property.routes";
import tenantRoutes from "../modules/tenants/tenant.routes";
import paymentRoutes from "../modules/payments/payment.routes";
import dashboardRoutes from "../modules/dashboard/dashboard.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/properties", propertyRoutes);
router.use("/tenants", tenantRoutes);
router.use("/payments", paymentRoutes);
router.use("/dashboard", dashboardRoutes);

export default router;
