"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import AssessmentPage from "@/feature/admin/admin_assessment/page/AssessmentPage";

function QuizRoute() {
  const { quizId } = useParams<{ quizId: string }>();
  return <AssessmentPage kind="quiz" id={quizId} />;
}

export default function AdminQuizRoutePage() {
  return (
    <Suspense fallback={null}>
      <QuizRoute />
    </Suspense>
  );
}
