import { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { tenantService } from "./tenant.service";
import { ok } from "../../utils/apiResponse";

const tenantSchema = z.object({
  fullName: z.string().min(2),
  documentId: z.string().min(3),
  phone: z.string().min(6),
  email: z.string().email().optional(),
  propertyId: z.string().uuid(),
  contractStart: z.string(),
  contractEnd: z.string(),
});

export const tenantController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const tenants = await tenantService.list(req.user!.userId);
      return ok(res, tenants);
    } catch (error) {
      return next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const tenant = await tenantService.getById(req.params.id, req.user!.userId);
      return ok(res, tenant);
    } catch (error) {
      return next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = tenantSchema.parse(req.body);
      const tenant = await tenantService.create(req.user!.userId, data);
      return ok(res, tenant, 201);
    } catch (error) {
      return next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const data = tenantSchema.partial().parse(req.body);
      const tenant = await tenantService.update(req.params.id, req.user!.userId, data);
      return ok(res, tenant);
    } catch (error) {
      return next(error);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await tenantService.remove(req.params.id, req.user!.userId);
      return ok(res, { message: "Inquilino eliminado correctamente." });
    } catch (error) {
      return next(error);
    }
  },

  async expiringContracts(req: Request, res: Response, next: NextFunction) {
    try {
      const days = req.query.days ? Number(req.query.days) : 30;
      const tenants = await tenantService.getExpiringContracts(req.user!.userId, days);
      return ok(res, tenants);
    } catch (error) {
      return next(error);
    }
  },
};
