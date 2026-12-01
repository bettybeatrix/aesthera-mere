import type { Metadata } from "next";
import AuditLogsWorkspace from "@/components/admin/AuditLogsWorkspace";

export const metadata: Metadata = {
  title: "Audit Logs | Aesthera Mère Admin",
  description: "Browser-local administrative activity for Aesthera Mère.",
};

export default function AuditLogsPage() {
  return <AuditLogsWorkspace />;
}
