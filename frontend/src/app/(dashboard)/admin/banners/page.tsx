import type { Metadata } from "next";
import { AdminBannersView } from "@/components/admin/AdminBannersView";

export const metadata: Metadata = {
  title: "Promotional Banners | Admin | CoreCraft",
  description: "Configure marketing hero banners, seasonal sale announcements, and promotional copy.",
};

export default function AdminBannersPage() {
  return <AdminBannersView />;
}

