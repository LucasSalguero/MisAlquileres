import Sidebar from "@/components/layout/Sidebar";

export default function DashboardGroupLayout({ children }: { children: React.ReactNode }) {
  // Nota: aquí se debería validar la sesión (token) y redirigir a /login si no existe.
  // Se puede implementar con un middleware.ts en la raíz del proyecto, o revisando
  // el token en un componente cliente antes de renderizar children.
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden md:h-screen md:flex-row md:overflow-hidden">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">{children}</div>
    </div>
  );
}
