import { fetchAdminCourses } from "@/feature/admin/admin_home/services/adminHomeService";
import { fetchCourseAssessments, fetchSubmissions, type AssessmentKind } from "./assessmentService";

export type QueueItem = {
  kind: AssessmentKind;
  assessmentId: string;
  assessmentName: string;
  courseName: string;
  attemptId: string;
  studentName: string;
};

const KEY = "gradingQueue";

export const submissionHref = (locale: string, kind: AssessmentKind, assessmentId: string, attemptId: string, queue = false) =>
  `/${locale}/admin/${kind}/${assessmentId}/submission/${attemptId}${queue ? "?queue=1" : ""}`;

/** Every submission waiting for a grade, oldest first, across all courses and both kinds. */
export async function buildGradingQueue(): Promise<QueueItem[]> {
  const courses = (await fetchAdminCourses({ limit: 100 })).data || [];
  const kinds: AssessmentKind[] = ["quiz", "homework"];
  // shortcut: N+1 requests per course/assessment, replace with a backend queue endpoint when courses grow
  const lists = await Promise.all(
    courses.flatMap((course) =>
      kinds.map(async (kind) => {
        const list = ((await fetchCourseAssessments(kind, course.id)).data || []).filter((x) => x.pendingGradingCount > 0);
        return list.map((assessment) => ({ kind, course, assessment }));
      })
    )
  );
  const pending = await Promise.all(
    lists.flat().map(async ({ kind, course, assessment }) => {
      const rows = ((await fetchSubmissions(kind, assessment.id)).data || []).filter((r) => r.status === "pending_grading");
      return rows.map((r) => ({
        at: r.submittedAt ?? r.startedAt,
        item: {
          kind,
          assessmentId: assessment.id,
          assessmentName: assessment.name,
          courseName: course.name,
          attemptId: r.attemptId,
          studentName: r.studentName,
        } satisfies QueueItem,
      }));
    })
  );
  return pending
    .flat()
    .sort((x, y) => Date.parse(x.at) - Date.parse(y.at))
    .map((x) => x.item);
}

export function saveQueue(items: QueueItem[]) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* storage unavailable: queue mode just won't persist */
  }
}

export function loadQueue(): QueueItem[] {
  try {
    const raw = sessionStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function clearQueue() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
