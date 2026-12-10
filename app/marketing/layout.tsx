import type { ReactNode } from "react";
import AdminShell from "@/components/admin/AdminShell";

export const metadata = { title: "Marketing | Aesthera Mère", robots: { index: false, follow: false } };
export const instant = false;

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return <AdminShell role="marketing">{children}</AdminShell>;
}
