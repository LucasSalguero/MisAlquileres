"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import Header from "@/components/layout/Header";
import Modal from "@/components/ui/Modal";
import { api } from "@/lib/api";
import { Property, Tenant } from "@/types";

const emptyForm = {
  fullName: "",
  documentId: "",
  phone: "",
  email: "",
  propertyId: "",
  contractStart: "",
  contractEnd: "",
};

export default function TenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);
    try {
      const [tenantsData, propertiesData] = await Promise.all([
        api.tenants.list() as Promise<Tenant[]>,
        api.properties.list() as Promise<Property[]>,
      ]);
      setTenants(tenantsData);
      setProperties(propertiesData);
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
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEditModal(tenant: Tenant) {
    setEditingId(tenant.id);
    setForm({
      fullName: tenant.fullName,
      documentId: tenant.documentId,
      phone: tenant.phone,
      email: tenant.email || "",
      propertyId: tenant.propertyId,
      contractStart: tenant.contractStart.slice(0, 10),
      contractEnd: tenant.contractEnd.slice(0, 10),
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      if (editingId) {
        await api.tenants.update(editingId, form);
      } else {
        await api.tenants.create(form);
      }
      setModalOpen(false);
      loadData();
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Eliminar este inquilino?")) return;
    try {
      await api.tenants.remove(id);
      loadData();
    } catch (err: any) {
      alert(err.message);
    }
  }

  return (
    <>
      <Header title="Inquilinos" subtitle="Administrá tus inquilinos y contratos" />

      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        <div className="mb-4 flex justify-stretch sm:justify-end">
          <button
            onClick={openCreateModal}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-brand-700 sm:w-auto"
          >
            <Plus size={16} /> Nuevo inquilino
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">Nombre</th>
                <th className="px-4 py-3">DNI</th>
                <th className="px-4 py-3">Propiedad</th>
                <th className="px-4 py-3">Contrato</th>
                <th className="px-4 py-3 text-right">Acciones</th>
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
              {!loading && tenants.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-gray-500">
                    No hay inquilinos registrados todavía.
                  </td>
                </tr>
              )}
              {tenants.map((t) => (
                <tr key={t.id}>
                  <td className="px-4 py-3 font-medium text-gray-900">{t.fullName}</td>
                  <td className="px-4 py-3 text-gray-600">{t.documentId}</td>
                  <td className="px-4 py-3 text-gray-600">{t.property?.address}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {new Date(t.contractStart).toLocaleDateString()} —{" "}
                    {new Date(t.contractEnd).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openEditModal(t)}
                        className="flex min-h-11 min-w-11 items-center justify-center rounded p-1.5 text-gray-500 hover:bg-gray-100"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(t.id)}
                        className="flex min-h-11 min-w-11 items-center justify-center rounded p-1.5 text-red-500 hover:bg-red-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      <Modal
        title={editingId ? "Editar inquilino" : "Nuevo inquilino"}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            required
            placeholder="Nombre completo"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className="min-h-11 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
          <input
            required
            placeholder="DNI / Identificación"
            value={form.documentId}
            onChange={(e) => setForm({ ...form, documentId: e.target.value })}
            className="min-h-11 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
          <input
            required
            placeholder="Teléfono"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="min-h-11 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
          <input
            type="email"
            placeholder="Correo (opcional)"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="min-h-11 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
          <select
            required
            value={form.propertyId}
            onChange={(e) => setForm({ ...form, propertyId: e.target.value })}
            className="min-h-11 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">Seleccioná una propiedad</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.address}
              </option>
            ))}
          </select>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex-1">
              <label className="mb-1 block text-xs text-gray-500">Inicio de contrato</label>
              <input
                required
                type="date"
                value={form.contractStart}
                onChange={(e) => setForm({ ...form, contractStart: e.target.value })}
                className="min-h-11 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex-1">
              <label className="mb-1 block text-xs text-gray-500">Fin de contrato</label>
              <input
                required
                type="date"
                value={form.contractEnd}
                onChange={(e) => setForm({ ...form, contractEnd: e.target.value })}
                className="min-h-11 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            className="min-h-11 w-full rounded-lg bg-brand-500 py-2.5 text-sm font-medium text-gray-900 hover:bg-brand-700"
          >
            {editingId ? "Guardar cambios" : "Registrar inquilino"}
          </button>
        </form>
      </Modal>
    </>
  );
}
