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
  list() {
    return tenantRepository.findAll();
  },

  async getById(id: string) {
    const tenant = await tenantRepository.findById(id);
    if (!tenant) {
      throw Object.assign(new Error("Inquilino no encontrado."), { status: 404 });
    }
    return tenant;
  },

  async create(input: TenantInput) {
    // Transacción: crea el inquilino y marca la propiedad como alquilada
    return prisma.$transaction(async (tx) => {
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

  async update(id: string, input: Partial<TenantInput>) {
    await this.getById(id);
    const data: any = { ...input };
    if (input.contractStart) data.contractStart = new Date(input.contractStart);
    if (input.contractEnd) data.contractEnd = new Date(input.contractEnd);
    return tenantRepository.update(id, data);
  },

  async remove(id: string) {
    await this.getById(id);
    return tenantRepository.delete(id);
  },

  getExpiringContracts(days = 30) {
    return tenantRepository.findExpiringContracts(days);
  },
};
