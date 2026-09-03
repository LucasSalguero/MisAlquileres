"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import Header from "@/components/layout/Header";
import Modal from "@/components/ui/Modal";
import StatusBadge from "@/components/ui/StatusBadge";
import { api } from "@/lib/api";
import { Property } from "@/types";

const propertyTypeLabels: Record<string, string> = {
  APARTMENT: "Departamento",
  HOUSE: "Casa",
  COMMERCIAL: "Local comercial",
  LAND: "Terreno",
  OTHER: "Otro",
};

const emptyForm = {
  address: "",
  type: "APARTMENT",
  rentAmount: "",
  description: "",
  status: "AVAILABLE",
};

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);

  async function loadProperties() {
    setLoading(true);
    try {
      const data = (await api.properties.list()) as Property[];
      setProperties(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProperties();
  }, []);

  function openCreateModal() {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEditModal(property: Property) {
    setEditingId(property.id);
    setForm({
      address: property.address,
      type: property.type,
      rentAmount: String(property.rentAmount),
      description: property.description || "",
      status: property.status,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const payload = { ...form, rentAmount: Number(form.rentAmount) };
    try {
      if (editingId) {
        await api.properties.update(editingId, payload);
      } else {
        await api.properties.create(payload);
      }
      setModalOpen(false);
      loadProperties();
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Eliminar esta propiedad?")) return;
    try {
      await api.properties.remove(id);
      loadProperties();
    } catch (err: any) {
      alert(err.message);
    }
  }

  return (
    <>
      <Header title="Propiedades" subtitle="Gestioná tus inmuebles" />

      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        <div className="mb-4 flex justify-stretch sm:justify-end">
          <button
            onClick={openCreateModal}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-brand-700 sm:w-auto"
          >
            <Plus size={16} /> Nueva propiedad
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">Dirección</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3">Alquiler</th>
                <th className="px-4 py-3">Estado</th>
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
              {!loading && properties.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-gray-500">
                    No hay propiedades registradas todavía.
                  </td>
                </tr>
              )}
              {properties.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-medium text-gray-900">{p.address}</td>
                  <td className="px-4 py-3 text-gray-600">{propertyTypeLabels[p.type] || p.type}</td>
                  <td className="px-4 py-3 text-gray-600">${p.rentAmount}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openEditModal(p)}
                        className="flex min-h-11 min-w-11 items-center justify-center rounded p-1.5 text-gray-500 hover:bg-gray-100"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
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
        title={editingId ? "Editar propiedad" : "Nueva propiedad"}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            required
            placeholder="Dirección"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="min-h-11 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="min-h-11 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="APARTMENT">Departamento</option>
            <option value="HOUSE">Casa</option>
            <option value="COMMERCIAL">Local comercial</option>
            <option value="LAND">Terreno</option>
            <option value="OTHER">Otro</option>
          </select>
          <input
            required
            type="number"
            step="0.01"
            placeholder="Valor del alquiler"
            value={form.rentAmount}
            onChange={(e) => setForm({ ...form, rentAmount: e.target.value })}
            className="min-h-11 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="min-h-11 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="AVAILABLE">Libre</option>
            <option value="RENTED">Alquilado</option>
            <option value="MAINTENANCE">Mantenimiento</option>
          </select>
          <textarea
            placeholder="Descripción (opcional)"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="min-h-11 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            className="min-h-11 w-full rounded-lg bg-brand-500 py-2.5 text-sm font-medium text-gray-900 hover:bg-brand-700"
          >
            {editingId ? "Guardar cambios" : "Crear propiedad"}
          </button>
        </form>
      </Modal>
    </>
  );
}
