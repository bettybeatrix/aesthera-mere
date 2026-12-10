import type { ReactNode } from "react";
import AdminShell from "@/components/admin/AdminShell";

export const metadata = { title: "Super Admin | Aesthera Mère", robots: { index: false, follow: false } };
export const instant = false;

export default function SuperadminLayout({ children }: { children: ReactNode }) {
  return <AdminShell role="superadmin">{children}</AdminShell>;
}
