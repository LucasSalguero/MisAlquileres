"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import Header from "@/components/layout/Header";
import Modal from "@/components/ui/Modal";
import StatusBadge from "@/components/ui/StatusBadge";
import { api } from "@/lib/api";
import { Payment, Tenant } from "@/types";

const paymentMethodLabels: Record<string, string> = {
  CASH: "Efectivo",
  BANK_TRANSFER: "Transferencia bancaria",
  CARD: "Tarjeta",
  OTHER: "Otro",
};

const emptyForm = {
  amount: "",
  correspondingMonth: "",
  paymentDate: "",
  method: "CASH",
  status: "PENDING",
  tenantId: "",
  propertyId: "",
  notes: "",
};

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);
    try {
      const [paymentsData, tenantsData] = await Promise.all([
        api.payments.list() as Promise<Payment[]>,
        api.tenants.list() as Promise<Tenant[]>,
      ]);
      setPayments(paymentsData);
      setTenants(tenantsData);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openCreateModal() {
    setForm(emptyForm);
    setModalOpen(true);
  }

  // Al elegir inquilino, autocompletamos la propiedad asociada
  function handleTenantChange(tenantId: string) {
    const tenant = tenants.find((t) => t.id === tenantId);
    setForm({ ...form, tenantId, propertyId: tenant?.propertyId || "" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const payload = {
      ...form,
      amount: Number(form.amount),
      correspondingMonth: `${form.correspondingMonth}-01`,
    };
    try {
      await api.payments.create(payload);
      setModalOpen(false);
      loadData();
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <>
      <Header title="Pagos" subtitle="Registro manual de pagos de alquiler" />

      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        <div className="mb-4 flex justify-stretch sm:justify-end">
          <button
            onClick={openCreateModal}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-brand-700 sm:w-auto"
          >
            <Plus size={16} /> Registrar pago
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">Inquilino</th>
                <th className="px-4 py-3">Mes correspondiente</th>
                <th className="px-4 py-3">Monto</th>
                <th className="px-4 py-3">Método</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-gray-500">
                    Cargando...
                  </td>
                </tr>
              )}
              {!loading && payments.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-gray-500">
                    No hay pagos registrados todavía.
                  </td>
                </tr>
              )}
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-medium text-gray-900">{p.tenant?.fullName}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {new Date(p.correspondingMonth).toLocaleDateString("es-AR", {
                      month: "long",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-3 text-gray-600">${p.amount}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {paymentMethodLabels[p.method] || p.method}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={p.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      <Modal title="Registrar pago" isOpen={modalOpen} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-3">
          <select
            required
            value={form.tenantId}
            onChange={(e) => handleTenantChange(e.target.value)}
            className="min-h-11 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">Seleccioná un inquilino</option>
            {tenants.map((t) => (
              <option key={t.id} value={t.id}>
                {t.fullName} — {t.property?.address}
              </option>
            ))}
          </select>

          <input
            required
            type="number"
            step="0.01"
            placeholder="Monto"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            className="min-h-11 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />

          <div>
            <label className="mb-1 block text-xs text-gray-500">Mes correspondiente</label>
            <input
              required
              type="month"
              value={form.correspondingMonth}
              onChange={(e) => setForm({ ...form, correspondingMonth: e.target.value })}
              className="min-h-11 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
          </div>

          <select
            value={form.method}
            onChange={(e) => setForm({ ...form, method: e.target.value })}
            className="min-h-11 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="CASH">Efectivo</option>
            <option value="BANK_TRANSFER">Transferencia</option>
            <option value="CARD">Tarjeta</option>
            <option value="OTHER">Otro</option>
          </select>

          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="min-h-11 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="PENDING">Pendiente</option>
            <option value="PAID">Pagado</option>
            <option value="LATE">Atrasado</option>
          </select>

          <textarea
            placeholder="Notas (opcional)"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            className="min-h-11 w-full rounded-lg bg-brand-500 py-2.5 text-sm font-medium text-gray-900 hover:bg-brand-700"
          >
            Registrar pago
          </button>
        </form>
      </Modal>
    </>
  );
}
