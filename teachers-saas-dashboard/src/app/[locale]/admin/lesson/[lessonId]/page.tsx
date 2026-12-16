import { Suspense } from "react";
import AdminLessonPage from "@/feature/admin/admin_lesson_page/page/page";

export default function AdminLessonRoutePage() {
  return (
    <Suspense fallback={null}>
      <AdminLessonPage />
    </Suspense>
  );
}
