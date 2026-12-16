import assert from "node:assert";
import { lessonContentCounts } from "./lessonContent.ts";
import type { Lesson } from "../../../../core/models/types.ts";

const base = { id: "l", order: 1, name: "L", sections: {} } as Lesson;
const zero = { videos: 0, files: 0, other: 0, materials: 0, quiz: 0 };

assert.deepStrictEqual(lessonContentCounts(base), zero, "empty");
assert.deepStrictEqual(lessonContentCounts({ ...base, sections: undefined as never }), zero, "missing sections");
assert.deepStrictEqual(
  lessonContentCounts({ ...base, sections: { a: { title: "a", content: { type: "video", url: "x" } } } }),
  { ...zero, videos: 1 },
  "object content"
);
assert.deepStrictEqual(
  lessonContentCounts({
    ...base,
    miniQuiz: [{ id: "q" }, { id: "r" }] as never,
    sections: {
      a: { title: "a", content: [{ type: "video" }, { type: "file" }, { type: "material" }, { type: "summary" }], materials: [{}, {}] as never },
    },
  }),
  { videos: 1, files: 2, other: 1, materials: 2, quiz: 2 },
  "array content"
);
assert.deepStrictEqual(lessonContentCounts({ ...base, sections: { a: { title: "a", content: "text" } } }), { ...zero, other: 1 }, "string content");
assert.deepStrictEqual(
  lessonContentCounts({
    ...base,
    sections: { a: { title: "a", subsections: { b: { title: "b", content: { type: "video" }, subsections: { c: { title: "c", content: { type: "file" } } } } } } },
  }),
  { ...zero, videos: 1, files: 1 },
  "nested subsections"
);
console.log("lessonContent: all checks passed");
