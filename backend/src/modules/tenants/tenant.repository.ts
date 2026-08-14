import { Prisma } from "@prisma/client";
import { prisma } from "../../config/database";

export const tenantRepository = {
  findAll(ownerId: string) {
    return prisma.tenant.findMany({
      where: { property: { ownerId } },
      orderBy: { createdAt: "desc" },
      include: { property: true },
    });
  },

  findById(id: string, ownerId: string) {
    return prisma.tenant.findFirst({
      where: { id, property: { ownerId } },
      include: { property: true, payments: true },
    });
  },

  create(ownerId: string, data: Prisma.TenantCreateInput) {
    return prisma.tenant.create({
      data: { ...data, property: { connect: { id: (data.property as { connect: { id: string } }).connect.id } } },
    });
  },

  async update(id: string, ownerId: string, data: Prisma.TenantUpdateInput) {
    await prisma.tenant.updateMany({ where: { id, property: { ownerId } }, data });
    return prisma.tenant.findFirstOrThrow({ where: { id, property: { ownerId } } });
  },

  delete(id: string, ownerId: string) {
    return prisma.tenant.deleteMany({ where: { id, property: { ownerId } } });
  },

  // Contratos que vencen dentro de N días (para alertas del dashboard)
  findExpiringContracts(ownerId: string, days: number) {
    const today = new Date();
    const limit = new Date();
    limit.setDate(today.getDate() + days);

    return prisma.tenant.findMany({
      where: { property: { ownerId }, isActive: true, contractEnd: { gte: today, lte: limit } },
      include: { property: true },
      orderBy: { contractEnd: "asc" },
    });
  },
};
