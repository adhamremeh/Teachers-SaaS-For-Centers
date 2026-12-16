const { and, asc, eq, inArray, isNull, sql } = require("drizzle-orm");
const { db } = require("../../config/db");
const { levels, courses, users } = require("../../models");
const { AppError } = require("../../errors/AppError");

async function listLevels() {
  return db.select().from(levels).orderBy(asc(levels.order), asc(levels.createdAt));
}

async function findLevelOrThrow(id) {
  const [level] = await db.select().from(levels).where(eq(levels.id, id)).limit(1);
  if (!level) {
    throw new AppError("LEVEL_NOT_FOUND", "Level not found.", 404);
  }
  return level;
}

async function createLevel({ nameEn, nameAr, order = 1 }) {
  const [created] = await db
    .insert(levels)
    .values({
      nameEn: nameEn.trim(),
      nameAr: nameAr.trim(),
      order,
    })
    .returning();
  return created;
}

async function updateLevel(id, payload) {
  const existing = await findLevelOrThrow(id);
  const nextNameEn = payload.nameEn !== undefined ? payload.nameEn.trim() : existing.nameEn;
  const nextNameAr = payload.nameAr !== undefined ? payload.nameAr.trim() : existing.nameAr;
  const nextOrder = payload.order !== undefined ? payload.order : existing.order;

  const updated = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(levels)
      .set({
        nameEn: nextNameEn,
        nameAr: nextNameAr,
        order: nextOrder,
        updatedAt: new Date(),
      })
      .where(eq(levels.id, id))
      .returning();

    if (nextNameEn !== existing.nameEn) {
      const oldLower = existing.nameEn.trim().toLowerCase();
      await tx
        .update(courses)
        .set({ level: nextNameEn, updatedAt: new Date() })
        .where(sql`lower(trim(${courses.level})) = ${oldLower}`);

      await tx
        .update(users)
        .set({ level: nextNameEn, updatedAt: new Date() })
        .where(sql`lower(trim(${users.level})) = ${oldLower}`);
    }

    return row;
  });

  return updated;
}

async function deleteLevel(id) {
  const existing = await findLevelOrThrow(id);
  const candidates = [
    existing.nameEn.trim().toLowerCase(),
    existing.nameAr.trim().toLowerCase(),
  ];

  const deletedCoursesCount = await db.transaction(async (tx) => {
    const deletedCourses = await tx
      .update(courses)
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .where(
        and(
          isNull(courses.deletedAt),
          inArray(sql`lower(trim(${courses.level}))`, candidates)
        )
      )
      .returning({ id: courses.id });

    await tx.delete(levels).where(eq(levels.id, id));
    return deletedCourses.length;
  });

  return { id, deletedCoursesCount };
}

module.exports = {
  listLevels,
  createLevel,
  updateLevel,
  deleteLevel,
};
