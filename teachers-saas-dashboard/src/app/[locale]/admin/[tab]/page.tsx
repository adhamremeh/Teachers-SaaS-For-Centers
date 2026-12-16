import { Suspense } from "react";
import AdminHomePage from "@/feature/admin/admin_home/page/AdminHomePage";

export default function AdminHomeTabPage() {
  return (
    <Suspense fallback={null}>
      <AdminHomePage />
    </Suspense>
  );
}
