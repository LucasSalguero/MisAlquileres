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

      const contractStart = new Date(input.contractStart);
      const contractEnd = new Date(input.contractEnd);
      if (Number.isNaN(contractStart.getTime()) || Number.isNaN(contractEnd.getTime())) {
        throw Object.assign(new Error("Las fechas del contrato no son válidas."), { status: 400 });
      }
      if (contractStart > contractEnd) {
        throw Object.assign(new Error("La fecha de inicio no puede ser posterior a la fecha de fin."), {
          status: 400,
        });
      }

      const conflictingTenant = await tx.tenant.findFirst({
        where: {
          propertyId: input.propertyId,
          contractStart: { lte: contractEnd },
          contractEnd: { gte: contractStart },
        },
      });
      if (conflictingTenant) {
        throw Object.assign(new Error("La propiedad ya está alquilada durante esas fechas."), { status: 409 });
      }

      const tenant = await tx.tenant.create({
        data: {
          fullName: input.fullName,
          documentId: input.documentId,
          phone: input.phone,
          email: input.email,
          propertyId: input.propertyId,
          contractStart,
          contractEnd,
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
    const currentTenant = await this.getById(id, ownerId);
    const data: any = { ...input };
    const contractStart = input.contractStart
      ? new Date(input.contractStart)
      : new Date(currentTenant.contractStart);
    const contractEnd = input.contractEnd
      ? new Date(input.contractEnd)
      : new Date(currentTenant.contractEnd);
    if (Number.isNaN(contractStart.getTime()) || Number.isNaN(contractEnd.getTime())) {
      throw Object.assign(new Error("Las fechas del contrato no son válidas."), { status: 400 });
    }
    if (contractStart > contractEnd) {
      throw Object.assign(new Error("La fecha de inicio no puede ser posterior a la fecha de fin."), {
        status: 400,
      });
    }
    const conflictingTenant = await prisma.tenant.findFirst({
      where: {
        propertyId: currentTenant.propertyId,
        id: { not: id },
        contractStart: { lte: contractEnd },
        contractEnd: { gte: contractStart },
      },
    });
    if (conflictingTenant) {
      throw Object.assign(new Error("La propiedad ya está alquilada durante esas fechas."), { status: 409 });
    }
    data.contractStart = contractStart;
    data.contractEnd = contractEnd;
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
