export type PropertyType = "APARTMENT" | "HOUSE" | "COMMERCIAL" | "LAND" | "OTHER";
export type PropertyStatus = "AVAILABLE" | "RENTED" | "MAINTENANCE";
export type PaymentMethod = "CASH" | "BANK_TRANSFER" | "CARD" | "OTHER";
export type PaymentStatus = "PAID" | "PENDING" | "LATE";

export interface User {
  id: string;
  name: string;
  email: string;
  role: "ADMIN";
}

export interface Property {
  id: string;
  address: string;
  type: PropertyType;
  rentAmount: number;
  status: PropertyStatus;
  description?: string | null;
}

export interface Tenant {
  id: string;
  fullName: string;
  documentId: string;
  phone: string;
  email?: string | null;
  propertyId: string;
  property?: Property;
  contractStart: string;
  contractEnd: string;
  isActive: boolean;
}

export interface Payment {
  id: string;
  amount: number;
  paymentDate?: string | null;
  correspondingMonth: string;
  method: PaymentMethod;
  status: PaymentStatus;
  tenantId: string;
  propertyId: string;
  tenant?: Tenant;
  property?: Property;
}

export interface DashboardSummary {
  totalProperties: number;
  rentedProperties: number;
  occupancyRate: number;
  monthlyIncome: number;
  latePaymentsCount: number;
  latePayments: Payment[];
  expiringContractsCount: number;
  expiringContracts: Tenant[];
}
