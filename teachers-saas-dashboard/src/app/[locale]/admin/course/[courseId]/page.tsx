import { Suspense } from "react";
import AdminCoursePage from "@/feature/admin/admin_course_page/page/page";

export default function AdminCourseRoutePage() {
  return (
    <Suspense fallback={null}>
      <AdminCoursePage />
    </Suspense>
  );
}
