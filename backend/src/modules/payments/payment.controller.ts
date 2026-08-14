import { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { paymentService } from "./payment.service";
import { ok } from "../../utils/apiResponse";

const paymentSchema = z.object({
  amount: z.number().positive(),
  paymentDate: z.string().optional(),
  correspondingMonth: z.string(),
  method: z.enum(["CASH", "BANK_TRANSFER", "CARD", "OTHER"]),
  status: z.enum(["PAID", "PENDING", "LATE"]).optional(),
  tenantId: z.string().uuid(),
  propertyId: z.string().uuid(),
  notes: z.string().optional(),
});

export const paymentController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const { tenantId, propertyId, status } = req.query;
      const payments = await paymentService.list(req.user!.userId, {
        tenantId: tenantId as string | undefined,
        propertyId: propertyId as string | undefined,
        status: status as string | undefined,
      });
      return ok(res, payments);
    } catch (error) {
      return next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const payment = await paymentService.getById(req.params.id, req.user!.userId);
      return ok(res, payment);
    } catch (error) {
      return next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = paymentSchema.parse(req.body);
      const payment = await paymentService.create(req.user!.userId, data);
      return ok(res, payment, 201);
    } catch (error) {
      return next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const data = paymentSchema.partial().parse(req.body);
      const payment = await paymentService.update(req.params.id, req.user!.userId, data);
      return ok(res, payment);
    } catch (error) {
      return next(error);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await paymentService.remove(req.params.id, req.user!.userId);
      return ok(res, { message: "Pago eliminado correctamente." });
    } catch (error) {
      return next(error);
    }
  },
};
