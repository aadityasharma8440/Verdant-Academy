import type { Metadata } from "next";
import { AdminPaymentsView } from "@/components/admin/AdminPaymentsView";

export const metadata: Metadata = {
  title: "Payment Transactions | Admin | CoreCraft",
  description: "View processor transaction records, gateway references, and capture statuses.",
};

export default function AdminPaymentsPage() {
  return <AdminPaymentsView />;
}

