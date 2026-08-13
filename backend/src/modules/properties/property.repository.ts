import { Prisma } from "@prisma/client";
import { prisma } from "../../config/database";

export const propertyRepository = {
  findAll() {
    return prisma.property.findMany({
      orderBy: { createdAt: "desc" },
      include: { tenants: { where: { isActive: true } } },
    });
  },

  findById(id: string) {
    return prisma.property.findUnique({
      where: { id },
      include: { tenants: true, payments: true },
    });
  },

  create(data: Prisma.PropertyCreateInput) {
    return prisma.property.create({ data });
  },

  update(id: string, data: Prisma.PropertyUpdateInput) {
    return prisma.property.update({ where: { id }, data });
  },

  delete(id: string) {
    return prisma.property.delete({ where: { id } });
  },
};
