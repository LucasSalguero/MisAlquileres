import { Prisma } from "@prisma/client";
import { prisma } from "../../config/database";

export const propertyRepository = {
  findAll(ownerId: string) {
    return prisma.property.findMany({
      where: { ownerId },
      orderBy: { createdAt: "desc" },
      include: { tenants: { where: { isActive: true } } },
    });
  },

  findById(id: string, ownerId: string) {
    return prisma.property.findFirst({
      where: { id, ownerId },
      include: { tenants: true, payments: true },
    });
  },

  create(ownerId: string, data: Omit<Prisma.PropertyCreateInput, "owner">) {
    return prisma.property.create({ data: { ...data, owner: { connect: { id: ownerId } } } });
  },

  async update(id: string, ownerId: string, data: Prisma.PropertyUpdateInput) {
    await prisma.property.updateMany({ where: { id, ownerId }, data });
    return prisma.property.findFirstOrThrow({ where: { id, ownerId } });
  },

  delete(id: string, ownerId: string) {
    return prisma.property.deleteMany({ where: { id, ownerId } });
  },
};
