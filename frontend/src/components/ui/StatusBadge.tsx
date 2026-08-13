interface StatusBadgeProps {
  status: string;
}

const colorMap: Record<string, string> = {
  AVAILABLE: "bg-green-100 text-green-700",
  RENTED: "bg-brand-100 text-brand-700",
  MAINTENANCE: "bg-yellow-100 text-yellow-700",
  PAID: "bg-green-100 text-green-700",
  PENDING: "bg-yellow-100 text-yellow-700",
  LATE: "bg-red-100 text-red-700",
};

const labelMap: Record<string, string> = {
  AVAILABLE: "Libre",
  RENTED: "Alquilado",
  MAINTENANCE: "Mantenimiento",
  PAID: "Pagado",
  PENDING: "Pendiente",
  LATE: "Atrasado",
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${
        colorMap[status] || "bg-gray-100 text-gray-700"
      }`}
    >
      {labelMap[status] || status}
    </span>
  );
}
