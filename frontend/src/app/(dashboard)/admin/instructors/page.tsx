import type { Metadata } from "next";
import { AdminInstructorsView } from "@/components/admin/AdminInstructorsView";

export const metadata: Metadata = {
  title: "Instructors Directory | Admin | CoreCraft",
  description: "Monitor instructor masterclasses, total enrolled students, earnings, and ratings.",
};

export default function AdminInstructorsPage() {
  return <AdminInstructorsView />;
}

