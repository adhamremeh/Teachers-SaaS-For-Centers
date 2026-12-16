const { sql } = require("drizzle-orm");
const { db } = require("../../config/db");

// Quizzes and homeworks share the same shape, so both stats run over a UNION of the two.
const ASSESSMENTS = sql`
  SELECT q.id, q.course_id, q.is_visible, q.close_at, 'quiz' AS kind FROM quizzes q
  UNION ALL
  SELECT h.id, h.course_id, h.is_visible, h.close_at, 'homework' AS kind FROM homeworks h
`;
const ATTEMPTS = sql`
  SELECT quiz_id AS assessment_id, student_id, submitted_at, total_grade FROM quiz_students
  UNION ALL
  SELECT homework_id, student_id, submitted_at, total_grade FROM homework_students
`;

/**
 * Platform-wide assessment statistics for the teacher dashboard.
 * - completion: submissions by enrolled students / (enrolled students x closed visible assessments)
 * - pendingGrading: submitted attempts whose totalGrade is still null (manual grading needed)
 */
async function getPlatformStatistics() {
  const { rows } = await db.execute(sql`
    WITH a AS (${ASSESSMENTS}), t AS (${ATTEMPTS}),
    live_a AS (
      SELECT a.* FROM a JOIN courses c ON c.id = a.course_id AND c.deleted_at IS NULL
    ),
    closed AS (
      SELECT * FROM live_a WHERE is_visible AND close_at IS NOT NULL AND close_at < now()
    ),
    enrolled AS (
      SELECT cs.course_id, cs.student_id FROM course_students cs
      JOIN users u ON u.id = cs.student_id AND u.deleted_at IS NULL
    )
    SELECT
      (SELECT count(*) FROM closed JOIN enrolled e ON e.course_id = closed.course_id) AS expected,
      (SELECT count(*) FROM closed
         JOIN enrolled e ON e.course_id = closed.course_id
         JOIN t ON t.assessment_id = closed.id AND t.student_id = e.student_id
         WHERE t.submitted_at IS NOT NULL) AS submitted,
      (SELECT count(*) FROM live_a JOIN t ON t.assessment_id = live_a.id
         WHERE t.submitted_at IS NOT NULL AND t.total_grade IS NULL) AS pending_total,
      (SELECT count(*) FROM live_a JOIN t ON t.assessment_id = live_a.id
         WHERE live_a.kind = 'quiz' AND t.submitted_at IS NOT NULL AND t.total_grade IS NULL) AS pending_quizzes
  `);

  const r = rows[0];
  const expected = Number(r.expected);
  const submitted = Number(r.submitted);
  const pendingTotal = Number(r.pending_total);
  const pendingQuizzes = Number(r.pending_quizzes);

  return {
    completion: {
      submitted,
      expected,
      percent: expected > 0 ? Math.round((submitted / expected) * 100) : 0,
    },
    pendingGrading: {
      total: pendingTotal,
      quizzes: pendingQuizzes,
      homeworks: pendingTotal - pendingQuizzes,
    },
  };
}

// Per-student view: adds the columns the student cards need.
const STUDENT_ASSESSMENTS = sql`
  SELECT q.id, q.course_id, q.name, q.is_visible, q.show_grades, q.open_at, q.close_at,
         false AS allow_late_submission, 'quiz' AS kind,
         (SELECT COALESCE(sum(max_points), 0) FROM quiz_questions WHERE quiz_id = q.id) AS max_total
  FROM quizzes q
  UNION ALL
  SELECT h.id, h.course_id, h.name, h.is_visible, h.show_grades, NULL, h.close_at,
         h.allow_late_submission, 'homework' AS kind,
         (SELECT COALESCE(sum(max_points), 0) FROM homework_questions WHERE homework_id = h.id)
  FROM homeworks h
`;
const pct = (num, den) => (den > 0 ? Math.round((num / den) * 100) : 0);

/**
 * Statistics for the logged-in student (enrolled, non-deleted courses only).
 * Grades only count when the student could see them on the result page
 * (submitted, graded, assessment visible and showGrades).
 */
async function getStudentStatistics(studentId) {
  const [lessonRes, gradedRes, upcomingRes] = await Promise.all([
    db.execute(sql`
      SELECT l.id, cs.completed_lessons
      FROM course_students cs
      JOIN courses c ON c.id = cs.course_id AND c.deleted_at IS NULL
      JOIN lessons l ON l.course_id = c.id AND l.is_visible
      WHERE cs.student_id = ${studentId}
    `),
    db.execute(sql`
      WITH a AS (${STUDENT_ASSESSMENTS}), t AS (${ATTEMPTS})
      SELECT a.id, a.kind, a.name, c.name AS course_name, t.submitted_at, t.total_grade, a.max_total
      FROM a
      JOIN courses c ON c.id = a.course_id AND c.deleted_at IS NULL
      JOIN course_students cs ON cs.course_id = a.course_id AND cs.student_id = ${studentId}
      JOIN t ON t.assessment_id = a.id AND t.student_id = ${studentId}
      WHERE a.is_visible AND a.show_grades AND t.submitted_at IS NOT NULL AND t.total_grade IS NOT NULL
      ORDER BY t.submitted_at DESC
    `),
    db.execute(sql`
      WITH a AS (${STUDENT_ASSESSMENTS}), t AS (${ATTEMPTS})
      SELECT a.id, a.kind, a.name, c.name AS course_name, a.open_at, a.close_at,
             CASE WHEN a.open_at > now() THEN 'upcoming'
                  WHEN t.submitted_at IS NULL AND t.student_id IS NOT NULL THEN 'in_progress'
                  ELSE 'open' END AS status
      FROM a
      JOIN courses c ON c.id = a.course_id AND c.deleted_at IS NULL
      JOIN course_students cs ON cs.course_id = a.course_id AND cs.student_id = ${studentId}
      LEFT JOIN t ON t.assessment_id = a.id AND t.student_id = ${studentId}
      WHERE a.is_visible
        AND (t.student_id IS NULL OR t.submitted_at IS NULL)
        AND (a.close_at IS NULL OR a.close_at > now())
      ORDER BY a.close_at ASC NULLS LAST, a.name ASC
      LIMIT 6
    `),
  ]);

  // Lessons: ignore stale ids in completedLessons (only visible lessons count).
  let total = 0;
  let completed = 0;
  for (const row of lessonRes.rows) {
    total += 1;
    const done = Array.isArray(row.completed_lessons) ? row.completed_lessons : [];
    if (done.includes(row.id)) completed += 1;
  }

  const graded = gradedRes.rows.map((r) => ({
    id: r.id,
    kind: r.kind,
    name: r.name,
    courseName: r.course_name,
    submittedAt: new Date(r.submitted_at).toISOString(),
    totalGrade: Number(r.total_grade),
    maxTotal: Number(r.max_total),
  }));
  const average = (kind) => {
    const rows = graded.filter((g) => g.kind === kind);
    if (rows.length === 0) return { percent: null, gradedCount: 0 };
    const earned = rows.reduce((s, g) => s + g.totalGrade, 0);
    const max = rows.reduce((s, g) => s + g.maxTotal, 0);
    return { percent: pct(earned, max), gradedCount: rows.length };
  };

  return {
    lessons: { completed, total, percent: pct(completed, total) },
    homework: average("homework"),
    quizzes: average("quiz"),
    recentResults: graded.slice(0, 6).map((g) => ({ ...g, percent: pct(g.totalGrade, g.maxTotal) })),
    upcoming: upcomingRes.rows.map((r) => ({
      id: r.id,
      kind: r.kind,
      name: r.name,
      courseName: r.course_name,
      openAt: r.open_at ? new Date(r.open_at).toISOString() : null,
      closeAt: r.close_at ? new Date(r.close_at).toISOString() : null,
      status: r.status,
    })),
  };
}

module.exports = { getPlatformStatistics, getStudentStatistics };
