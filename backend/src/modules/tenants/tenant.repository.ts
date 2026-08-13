import { Prisma } from "@prisma/client";
import { prisma } from "../../config/database";

export const tenantRepository = {
  findAll() {
    return prisma.tenant.findMany({
      orderBy: { createdAt: "desc" },
      include: { property: true },
    });
  },

  findById(id: string) {
    return prisma.tenant.findUnique({
      where: { id },
      include: { property: true, payments: true },
    });
  },

  create(data: Prisma.TenantCreateInput) {
    return prisma.tenant.create({ data });
  },

  update(id: string, data: Prisma.TenantUpdateInput) {
    return prisma.tenant.update({ where: { id }, data });
  },

  delete(id: string) {
    return prisma.tenant.delete({ where: { id } });
  },

  // Contratos que vencen dentro de N días (para alertas del dashboard)
  findExpiringContracts(days: number) {
    const today = new Date();
    const limit = new Date();
    limit.setDate(today.getDate() + days);

    return prisma.tenant.findMany({
      where: { isActive: true, contractEnd: { gte: today, lte: limit } },
      include: { property: true },
      orderBy: { contractEnd: "asc" },
    });
  },
};
