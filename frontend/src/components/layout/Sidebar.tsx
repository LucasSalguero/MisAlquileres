"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Users,
  Wallet,
  LogOut,
} from "lucide-react";
import { clearToken } from "@/lib/auth";
import { useRouter } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "Panel", icon: LayoutDashboard },
  { href: "/properties", label: "Propiedades", icon: Building2 },
  { href: "/tenants", label: "Inquilinos", icon: Users },
  { href: "/payments", label: "Pagos", icon: Wallet },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  function handleLogout() {
    clearToken();
    router.push("/login");
  }

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-gray-200 bg-white md:h-screen md:w-64 md:justify-between md:border-b-0 md:border-r">
      <div className="min-w-0">
        <div className="flex items-center gap-2 px-4 py-4 sm:px-6 md:py-5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-500 font-bold text-gray-900">
            R
          </div>
          <span className="truncate text-base font-semibold text-gray-900 sm:text-lg">Rental Manager</span>
        </div>

        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:mt-4 md:flex-col md:overflow-visible md:pb-0">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = pathname?.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors sm:text-sm md:gap-3 md:py-2.5 ${
                  isActive
                    ? "bg-brand-50 text-brand-700"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <Icon size={18} className="shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-gray-200 p-3">
        <button
          onClick={handleLogout}
          className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-red-600"
        >
          <LogOut size={18} />
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
