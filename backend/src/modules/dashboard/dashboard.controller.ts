import { NextFunction, Request, Response } from "express";
import { dashboardService } from "./dashboard.service";
import { ok } from "../../utils/apiResponse";

export const dashboardController = {
  async getSummary(req: Request, res: Response, next: NextFunction) {
    try {
      const summary = await dashboardService.getSummary(req.user!.userId);
      return ok(res, summary);
    } catch (error) {
      return next(error);
    }
  },
};
