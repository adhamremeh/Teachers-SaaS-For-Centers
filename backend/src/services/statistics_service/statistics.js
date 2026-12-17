const { sql } = require("drizzle-orm");
const { db } = require("../../config/db");
const { teachersByStudent } = require("../student_service/student");

// A student is "at risk" below this graded average, or after this many missed closed assessments.
const AT_RISK_AVG_BELOW = 50;
const AT_RISK_MISSED_AT_LEAST = 2;
const AT_RISK_LIST_LIMIT = 10;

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
 * Assessment statistics of one teacher's courses (teacherId null = whole center).
 * - completion: submissions by enrolled students / (enrolled students x closed visible assessments)
 * - pendingGrading: submitted attempts whose totalGrade is still null (manual grading needed)
 */
async function getPlatformStatistics(teacherId) {
  const ownCourses = teacherId ? sql`AND c.teacher_id = ${teacherId}` : sql``;
  const { rows } = await db.execute(sql`
    WITH a AS (${ASSESSMENTS}), t AS (${ATTEMPTS}),
    live_a AS (
      SELECT a.* FROM a JOIN courses c ON c.id = a.course_id AND c.deleted_at IS NULL ${ownCourses}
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

/**
 * Students at risk across the center: graded average below AT_RISK_AVG_BELOW %, or at least
 * AT_RISK_MISSED_AT_LEAST closed visible assessments of their courses never submitted.
 * Grades count whether or not the teacher shows them to the student.
 */
async function getAtRiskStudents() {
  const { rows } = await db.execute(sql`
    WITH a AS (${STUDENT_ASSESSMENTS}), t AS (${ATTEMPTS}),
    enrolled AS (
      SELECT cs.course_id, cs.student_id FROM course_students cs
      JOIN courses c ON c.id = cs.course_id AND c.deleted_at IS NULL
    ),
    missed AS (
      SELECT e.student_id, count(*) AS n
      FROM a
      JOIN enrolled e ON e.course_id = a.course_id
      LEFT JOIN t ON t.assessment_id = a.id AND t.student_id = e.student_id
      WHERE a.is_visible AND a.close_at IS NOT NULL AND a.close_at < now() AND t.submitted_at IS NULL
      GROUP BY e.student_id
    ),
    graded AS (
      SELECT t.student_id, sum(t.total_grade) AS earned, sum(a.max_total) AS max_total
      FROM t
      JOIN a ON a.id = t.assessment_id
      JOIN enrolled e ON e.course_id = a.course_id AND e.student_id = t.student_id
      WHERE t.submitted_at IS NOT NULL AND t.total_grade IS NOT NULL AND a.max_total > 0
      GROUP BY t.student_id
    ),
    scored AS (
      SELECT u.id, u.name, u.phone,
        COALESCE(m.n, 0) AS missed,
        CASE WHEN g.max_total > 0 THEN round(100 * g.earned / g.max_total) END AS average
      FROM users u
      LEFT JOIN missed m ON m.student_id = u.id
      LEFT JOIN graded g ON g.student_id = u.id
      WHERE u.role = 'student' AND u.deleted_at IS NULL
    )
    SELECT *, count(*) OVER () AS total FROM scored
    WHERE missed >= ${AT_RISK_MISSED_AT_LEAST} OR average < ${AT_RISK_AVG_BELOW}
    ORDER BY missed DESC, average ASC NULLS LAST, name ASC
    LIMIT ${AT_RISK_LIST_LIMIT}
  `);
  const teachers = await teachersByStudent(rows.map((r) => r.id));
  return {
    avgBelow: AT_RISK_AVG_BELOW,
    missedAtLeast: AT_RISK_MISSED_AT_LEAST,
    total: rows.length ? Number(rows[0].total) : 0,
    students: rows.map((r) => ({
      id: r.id,
      name: r.name,
      phone: r.phone,
      missed: Number(r.missed),
      average: r.average === null || r.average === undefined ? null : Number(r.average),
      teachers: teachers.get(r.id) || [],
    })),
  };
}

/**
 * Center overview: headline counts, center-wide assessment stats, and one row per teacher.
 */
async function getCenterOverview() {
  const { rows } = await db.execute(sql`
    SELECT
      (SELECT count(*) FROM users WHERE role = 'teacher' AND deleted_at IS NULL) AS teachers,
      (SELECT count(*) FROM users WHERE role = 'assistant' AND deleted_at IS NULL) AS assistants,
      (SELECT count(*) FROM users WHERE role = 'student' AND deleted_at IS NULL) AS students,
      (SELECT count(*) FROM users WHERE role = 'student' AND deleted_at IS NULL AND blocked_at IS NOT NULL) AS blocked_students,
      (SELECT count(*) FROM users u WHERE u.role = 'student' AND u.deleted_at IS NULL
         AND NOT EXISTS (SELECT 1 FROM teacher_students ts WHERE ts.student_id = u.id)) AS unassigned_students,
      (SELECT count(*) FROM courses WHERE deleted_at IS NULL) AS courses,
      (SELECT count(*) FROM lessons l JOIN courses c ON c.id = l.course_id AND c.deleted_at IS NULL) AS lessons,
      (SELECT count(*) FROM users WHERE role = 'student' AND deleted_at IS NULL
         AND created_at >= date_trunc('month', now())) AS new_this_month,
      (SELECT count(*) FROM users WHERE role = 'student' AND deleted_at IS NULL
         AND created_at >= date_trunc('month', now()) - interval '1 month'
         AND created_at < date_trunc('month', now())) AS new_last_month,
      (SELECT students_max_number FROM app_settings WHERE id = 1) AS students_max
  `);
  const { rows: teacherRows } = await db.execute(sql`
    SELECT u.id, u.name, u.phone, u.blocked_at, u.last_login_at,
      (SELECT count(*) FROM teacher_students ts JOIN users s ON s.id = ts.student_id AND s.deleted_at IS NULL
         WHERE ts.teacher_id = u.id) AS students,
      (SELECT count(*) FROM courses c WHERE c.teacher_id = u.id AND c.deleted_at IS NULL) AS courses,
      (SELECT count(*) FROM teacher_assistants ta JOIN users a ON a.id = ta.assistant_id AND a.deleted_at IS NULL
         WHERE ta.teacher_id = u.id) AS assistants
    FROM users u
    WHERE u.role = 'teacher' AND u.deleted_at IS NULL
    ORDER BY u.created_at ASC
  `);

  // shortcut: one stats query per teacher; fine for a center's handful of teachers, batch it if that grows to hundreds.
  const perTeacher = await Promise.all(teacherRows.map((t) => getPlatformStatistics(t.id)));
  const r = rows[0];
  return {
    totals: {
      teachers: Number(r.teachers),
      assistants: Number(r.assistants),
      students: Number(r.students),
      blockedStudents: Number(r.blocked_students),
      unassignedStudents: Number(r.unassigned_students),
      courses: Number(r.courses),
      lessons: Number(r.lessons),
      studentsMax: r.students_max === null || r.students_max === undefined ? null : Number(r.students_max),
    },
    newStudents: { thisMonth: Number(r.new_this_month), lastMonth: Number(r.new_last_month) },
    atRisk: await getAtRiskStudents(),
    ...(await getPlatformStatistics(null)),
    teachers: teacherRows.map((t, i) => ({
      id: t.id,
      name: t.name,
      phone: t.phone,
      blockedAt: t.blocked_at,
      lastLoginAt: t.last_login_at,
      studentsCount: Number(t.students),
      coursesCount: Number(t.courses),
      assistantsCount: Number(t.assistants),
      ...perTeacher[i],
    })),
  };
}

module.exports = { getPlatformStatistics, getStudentStatistics, getCenterOverview };
