"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import GradingPage from "@/feature/admin/admin_assessment/page/GradingPage";

function QuizGradingRoute() {
  const { quizId, attemptId } = useParams<{ quizId: string; attemptId: string }>();
  return <GradingPage kind="quiz" id={quizId} attemptId={attemptId} />;
}

export default function AdminQuizSubmissionRoutePage() {
  return (
    <Suspense fallback={null}>
      <QuizGradingRoute />
    </Suspense>
  );
}
