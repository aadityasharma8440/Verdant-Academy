import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminSupportView } from "@/components/admin/AdminSupportView";

export const metadata: Metadata = {
  title: "Support & Guest Inquiries | Admin | CoreCraft",
  description: "Manage customer helpdesk tickets and public guest contact inquiries.",
};

export default function AdminSupportPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-[#6B7280]">Loading support portal...</div>}>
      <AdminSupportView />
    </Suspense>
  );
}

