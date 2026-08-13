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
  list(filters: { tenantId?: string; propertyId?: string; status?: string }) {
    return paymentRepository.findAll(filters);
  },

  async getById(id: string) {
    const payment = await paymentRepository.findById(id);
    if (!payment) {
      throw Object.assign(new Error("Pago no encontrado."), { status: 404 });
    }
    return payment;
  },

  create(input: PaymentInput) {
    return paymentRepository.create({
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

  async update(id: string, input: Partial<PaymentInput>) {
    await this.getById(id);
    const data: any = { ...input };
    if (input.paymentDate) data.paymentDate = new Date(input.paymentDate);
    if (input.correspondingMonth) data.correspondingMonth = new Date(input.correspondingMonth);
    delete data.tenantId;
    delete data.propertyId;
    return paymentRepository.update(id, data);
  },

  async remove(id: string) {
    await this.getById(id);
    return paymentRepository.delete(id);
  },

  getLatePayments() {
    return paymentRepository.findLate();
  },
};
