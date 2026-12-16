"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import GradingPage from "@/feature/admin/admin_assessment/page/GradingPage";

function HomeworkGradingRoute() {
  const { homeworkId, attemptId } = useParams<{ homeworkId: string; attemptId: string }>();
  return <GradingPage kind="homework" id={homeworkId} attemptId={attemptId} />;
}

export default function AdminHomeworkSubmissionRoutePage() {
  return (
    <Suspense fallback={null}>
      <HomeworkGradingRoute />
    </Suspense>
  );
}
