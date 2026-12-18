import type { Metadata } from "next";
import { AdminStudentsView } from "@/components/admin/AdminStudentsView";

export const metadata: Metadata = {
  title: "Students Directory | Admin | CoreCraft",
  description: "View enrolled learners, track lifetime spending, and manage account statuses.",
};

export default function AdminStudentsPage() {
  return <AdminStudentsView />;
}

