import { prisma } from "../../config/database";
import { paymentRepository } from "./payment.repository";

interface PaymentInput {
  amount: number;
  paymentDate?: string;
  correspondingMonth: string;
  method: "CASH" | "BANK_TRANSFER" | "CARD" | "OTHER";
  status?: "PAID" | "PENDING" | "LATE";
  tenantId: string;
  propertyId: string;
  notes?: string;
}

export const paymentService = {
  list(ownerId: string, filters: { tenantId?: string; propertyId?: string; status?: string }) {
    return paymentRepository.findAll(ownerId, filters);
  },

  async getById(id: string, ownerId: string) {
    const payment = await paymentRepository.findById(id, ownerId);
    if (!payment) {
      throw Object.assign(new Error("Pago no encontrado."), { status: 404 });
    }
    return payment;
  },

  async create(ownerId: string, input: PaymentInput) {
    const [property, tenant] = await Promise.all([
      prisma.property.findFirst({ where: { id: input.propertyId, ownerId } }),
      prisma.tenant.findFirst({ where: { id: input.tenantId, property: { ownerId } } }),
    ]);
    if (!property || !tenant || tenant.propertyId !== input.propertyId) {
      throw Object.assign(new Error("Inquilino o propiedad no encontrados."), { status: 404 });
    }

    return paymentRepository.create(ownerId, {
      amount: input.amount,
      paymentDate: input.paymentDate ? new Date(input.paymentDate) : undefined,
      correspondingMonth: new Date(input.correspondingMonth),
      method: input.method,
      status: input.status ?? "PENDING",
      notes: input.notes,
      tenant: { connect: { id: input.tenantId } },
      property: { connect: { id: input.propertyId } },
    });
  },

  async update(id: string, ownerId: string, input: Partial<PaymentInput>) {
    await this.getById(id, ownerId);
    const data: any = { ...input };
    if (input.paymentDate) data.paymentDate = new Date(input.paymentDate);
    if (input.correspondingMonth) data.correspondingMonth = new Date(input.correspondingMonth);
    delete data.tenantId;
    delete data.propertyId;
    return paymentRepository.update(id, ownerId, data);
  },

  async remove(id: string, ownerId: string) {
    await this.getById(id, ownerId);
    return paymentRepository.delete(id, ownerId);
  },

  getLatePayments(ownerId: string) {
    return paymentRepository.findLate(ownerId);
  },
};
