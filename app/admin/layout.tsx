import type { Metadata } from "next";
import type { ReactNode } from "react";
import AdminShell from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: "Admin | Aesthera Mère",
  description: "Clinic operations and content management for Aesthera Mère.",
  robots: { index: false, follow: false },
};
export const instant = false;

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminShell role="admin">{children}</AdminShell>;
}
