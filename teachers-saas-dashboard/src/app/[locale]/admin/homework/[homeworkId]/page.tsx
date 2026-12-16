"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import AssessmentPage from "@/feature/admin/admin_assessment/page/AssessmentPage";

function HomeworkRoute() {
  const { homeworkId } = useParams<{ homeworkId: string }>();
  return <AssessmentPage kind="homework" id={homeworkId} />;
}

export default function AdminHomeworkRoutePage() {
  return (
    <Suspense fallback={null}>
      <HomeworkRoute />
    </Suspense>
  );
}
