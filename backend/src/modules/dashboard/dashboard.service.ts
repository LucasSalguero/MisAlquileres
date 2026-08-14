import { prisma } from "../../config/database";
import { tenantRepository } from "../tenants/tenant.repository";
import { paymentRepository } from "../payments/payment.repository";

export const dashboardService = {
  async getSummary(ownerId: string) {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    const [totalProperties, rentedProperties, monthlyIncome, latePayments, expiringContracts] =
      await Promise.all([
        prisma.property.count({ where: { ownerId } }),
        prisma.property.count({ where: { ownerId, status: "RENTED" } }),
        paymentRepository.sumPaidByMonth(ownerId, startOfMonth, endOfMonth),
        paymentRepository.findLate(ownerId),
        tenantRepository.findExpiringContracts(ownerId, 30),
      ]);

    const occupancyRate =
      totalProperties > 0 ? Number(((rentedProperties / totalProperties) * 100).toFixed(1)) : 0;

    return {
      totalProperties,
      rentedProperties,
      occupancyRate, // porcentaje de ocupación
      monthlyIncome: monthlyIncome._sum.amount ?? 0, // ingresos del mes actual (pagos con status PAID)
      latePaymentsCount: latePayments.length,
      latePayments, // detalle de inquilinos morosos
      expiringContractsCount: expiringContracts.length,
      expiringContracts, // contratos que vencen en los próximos 30 días
    };
  },
};
