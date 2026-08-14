import { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { propertyService } from "./property.service";
import { ok } from "../../utils/apiResponse";

const propertySchema = z.object({
  address: z.string().min(3),
  type: z.enum(["APARTMENT", "HOUSE", "COMMERCIAL", "LAND", "OTHER"]),
  rentAmount: z.number().positive(),
  description: z.string().optional(),
  status: z.enum(["AVAILABLE", "RENTED", "MAINTENANCE"]).optional(),
});

export const propertyController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const properties = await propertyService.list(req.user!.userId);
      return ok(res, properties);
    } catch (error) {
      return next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const property = await propertyService.getById(req.params.id, req.user!.userId);
      return ok(res, property);
    } catch (error) {
      return next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = propertySchema.parse(req.body);
      const property = await propertyService.create(req.user!.userId, data);
      return ok(res, property, 201);
    } catch (error) {
      return next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const data = propertySchema.partial().parse(req.body);
      const property = await propertyService.update(req.params.id, req.user!.userId, data);
      return ok(res, property);
    } catch (error) {
      return next(error);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await propertyService.remove(req.params.id, req.user!.userId);
      return ok(res, { message: "Propiedad eliminada correctamente." });
    } catch (error) {
      return next(error);
    }
  },
};
