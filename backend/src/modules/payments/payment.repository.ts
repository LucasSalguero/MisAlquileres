import { Prisma } from "@prisma/client";
import { prisma } from "../../config/database";

export const paymentRepository = {
  findAll(ownerId: string, filters: { tenantId?: string; propertyId?: string; status?: string } = {}) {
    return prisma.payment.findMany({
      where: {
        property: { ownerId },
        tenantId: filters.tenantId,
        propertyId: filters.propertyId,
        status: filters.status as any,
      },
      orderBy: { correspondingMonth: "desc" },
      include: { tenant: true, property: true },
    });
  },

  findById(id: string, ownerId: string) {
    return prisma.payment.findFirst({
      where: { id, property: { ownerId } },
      include: { tenant: true, property: true },
    });
  },

  create(ownerId: string, data: Prisma.PaymentCreateInput) {
    return prisma.payment.create({ data });
  },

  async update(id: string, ownerId: string, data: Prisma.PaymentUpdateInput) {
    await prisma.payment.updateMany({ where: { id, property: { ownerId } }, data });
    return prisma.payment.findFirstOrThrow({ where: { id, property: { ownerId } } });
  },

  delete(id: string, ownerId: string) {
    return prisma.payment.deleteMany({ where: { id, property: { ownerId } } });
  },

  findLate(ownerId: string) {
    return prisma.payment.findMany({
      where: { property: { ownerId }, status: "LATE" },
      include: { tenant: true, property: true },
    });
  },

  sumPaidByMonth(ownerId: string, start: Date, end: Date) {
    return prisma.payment.aggregate({
      _sum: { amount: true },
      where: { property: { ownerId }, status: "PAID", correspondingMonth: { gte: start, lte: end } },
    });
  },
};
