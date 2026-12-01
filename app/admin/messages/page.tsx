import type { Metadata } from "next";
import MessagesWorkspace from "@/components/admin/MessagesWorkspace";

export const metadata: Metadata = {
  title: "Messages | Aesthera Mère Admin",
  description: "Edit message templates and manage local message history.",
};

export default function MessagesPage() {
  return <MessagesWorkspace />;
}
