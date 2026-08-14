import { prisma } from "../../config/database";
import { tenantRepository } from "./tenant.repository";

interface TenantInput {
  fullName: string;
  documentId: string;
  phone: string;
  email?: string;
  propertyId: string;
  contractStart: string; // ISO date
  contractEnd: string; // ISO date
}

export const tenantService = {
  list(ownerId: string) {
    return tenantRepository.findAll(ownerId);
  },

  async getById(id: string, ownerId: string) {
    const tenant = await tenantRepository.findById(id, ownerId);
    if (!tenant) {
      throw Object.assign(new Error("Inquilino no encontrado."), { status: 404 });
    }
    return tenant;
  },

  async create(ownerId: string, input: TenantInput) {
    // Transacción: crea el inquilino y marca la propiedad como alquilada
    return prisma.$transaction(async (tx) => {
      const property = await tx.property.findFirst({ where: { id: input.propertyId, ownerId } });
      if (!property) {
        throw Object.assign(new Error("Propiedad no encontrada."), { status: 404 });
      }

      const tenant = await tx.tenant.create({
        data: {
          fullName: input.fullName,
          documentId: input.documentId,
          phone: input.phone,
          email: input.email,
          propertyId: input.propertyId,
          contractStart: new Date(input.contractStart),
          contractEnd: new Date(input.contractEnd),
        },
      });

      await tx.property.update({
        where: { id: input.propertyId },
        data: { status: "RENTED" },
      });

      return tenant;
    });
  },

  async update(id: string, ownerId: string, input: Partial<TenantInput>) {
    await this.getById(id, ownerId);
    const data: any = { ...input };
    if (input.contractStart) data.contractStart = new Date(input.contractStart);
    if (input.contractEnd) data.contractEnd = new Date(input.contractEnd);
    delete data.propertyId;
    return tenantRepository.update(id, ownerId, data);
  },

  async remove(id: string, ownerId: string) {
    await this.getById(id, ownerId);
    return tenantRepository.delete(id, ownerId);
  },

  getExpiringContracts(ownerId: string, days = 30) {
    return tenantRepository.findExpiringContracts(ownerId, days);
  },
};
