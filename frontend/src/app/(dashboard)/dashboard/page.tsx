"use client";

import { useEffect, useState } from "react";
import { Building2, TrendingUp, AlertCircle, CalendarClock } from "lucide-react";
import Header from "@/components/layout/Header";
import MetricCard from "@/components/ui/MetricCard";
import { api } from "@/lib/api";
import { DashboardSummary } from "@/types";

export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.dashboard
      .summary()
      .then((data) => setSummary(data as DashboardSummary))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Header title="Panel" subtitle="Resumen general de tu cartera de alquileres" />

      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        {loading && <p className="text-sm text-gray-500">Cargando métricas...</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}

        {summary && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <MetricCard
                label="Ingresos del mes"
                value={`$${summary.monthlyIncome}`}
                icon={TrendingUp}
                accent="green"
              />
              <MetricCard
                label="Ocupación"
                value={`${summary.occupancyRate}%`}
                icon={Building2}
                accent="brand"
              />
              <MetricCard
                label="Pagos atrasados"
                value={summary.latePaymentsCount}
                icon={AlertCircle}
                accent="red"
              />
              <MetricCard
                label="Contratos por vencer"
                value={summary.expiringContractsCount}
                icon={CalendarClock}
                accent="yellow"
              />
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <section className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
                <h2 className="mb-4 text-sm font-semibold text-gray-900">Inquilinos morosos</h2>
                <ul className="divide-y divide-gray-100">
                  {summary.latePayments.length === 0 && (
                    <li className="py-3 text-sm text-gray-500">No hay pagos atrasados 🎉</li>
                  )}
                  {summary.latePayments.map((p) => (
                    <li key={p.id} className="py-3 text-sm text-gray-700">
                      {p.tenant?.fullName} — ${p.amount}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
                <h2 className="mb-4 text-sm font-semibold text-gray-900">
                  Contratos por vencer (próx. 30 días)
                </h2>
                <ul className="divide-y divide-gray-100">
                  {summary.expiringContracts.length === 0 && (
                    <li className="py-3 text-sm text-gray-500">Sin vencimientos próximos.</li>
                  )}
                  {summary.expiringContracts.map((t) => (
                    <li key={t.id} className="py-3 text-sm text-gray-700">
                      {t.fullName} — vence {new Date(t.contractEnd).toLocaleDateString()}
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </>
        )}
      </main>
    </>
  );
}
