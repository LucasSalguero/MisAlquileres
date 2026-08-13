import { Prisma } from "@prisma/client";
import { prisma } from "../../config/database";

export const paymentRepository = {
  findAll(filters: { tenantId?: string; propertyId?: string; status?: string } = {}) {
    return prisma.payment.findMany({
      where: {
        tenantId: filters.tenantId,
        propertyId: filters.propertyId,
        status: filters.status as any,
      },
      orderBy: { correspondingMonth: "desc" },
      include: { tenant: true, property: true },
    });
  },

  findById(id: string) {
    return prisma.payment.findUnique({
      where: { id },
      include: { tenant: true, property: true },
    });
  },

  create(data: Prisma.PaymentCreateInput) {
    return prisma.payment.create({ data });
  },

  update(id: string, data: Prisma.PaymentUpdateInput) {
    return prisma.payment.update({ where: { id }, data });
  },

  delete(id: string) {
    return prisma.payment.delete({ where: { id } });
  },

  findLate() {
    return prisma.payment.findMany({
      where: { status: "LATE" },
      include: { tenant: true, property: true },
    });
  },

  sumPaidByMonth(start: Date, end: Date) {
    return prisma.payment.aggregate({
      _sum: { amount: true },
      where: { status: "PAID", correspondingMonth: { gte: start, lte: end } },
    });
  },
};
