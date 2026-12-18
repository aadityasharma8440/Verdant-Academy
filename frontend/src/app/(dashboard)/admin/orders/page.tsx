import type { Metadata } from "next";
import { AdminOrdersView } from "@/components/admin/AdminOrdersView";

export const metadata: Metadata = {
  title: "Order Management | Admin | CoreCraft",
  description: "Track student orders, inspect receipts, and manage fulfillment status.",
};

export default function AdminOrdersPage() {
  return <AdminOrdersView />;
}

